// Lodge owners (lodge.html): lodges, hotels, apartments, homestays, villas, hostels and other places with rooms by the night.
// A lodge owner's account is a collaborator account (admin/partners-*.json) with kind: 'stay'. One account can hold many
// properties, each with its own rooms (every room has a number or name). It adds:
//   - bookings by night for one or more rooms of a property; a room can never be given twice for the same night,
//   - check in, check out, cleaning and repair for each room,
//   - the money for each booking (total, advance and later payments, each with a receipt number) and each property's expenses,
//   - a guest page (rooms.html?v=<id>, or &p=<property> for one of them) that shows what is free for the dates asked,
//   - staff sign-ins (team): owner, supervisor and reception, each for all or some properties. What each may do is checked here,
//     on the server (may, propOf, bookingOf), and what they may not see is left out of what is sent (view),
//   - a log of who did what, and the name of whoever took each payment,
//   - links between separate accounts of one owner (links, linkedBy), so one sign-in can look after them all,
//   - the same free first month and monthly plan as the venues (planOf and subAction in _biz.js).
// Each account's data is one JSON file in Blob under staydata/<id>/ (the newest copy wins).
// Reached through api/stats.js: partnerControl() hands every "stay" and "stay.*" action here.
import crypto from 'node:crypto';
import { put, del, list } from '@vercel/blob';
import { ENV, send, newestJson, saveNewest, readStore, boxList, boxFull, istDay, redis, redisOn } from './_lib.js';
import { hashPass, hashOk, makeStaffToken, staffOf } from './_admin.js';
import { planOf, refreshSub, subAction, mapLink, saveJpg, askTooMany } from './_biz.js';

export const STAY_TYPES = { lodge: 'Lodge', hotel: 'Hotel', apartment: 'Apartments', homestay: 'Homestay', villa: 'Villa or resort', hostel: 'Hostel', rental: 'Rental items', other: 'Other' };
export const ROLES = { owner: 'Owner', supervisor: 'Supervisor', reception: 'Reception' };
const STATUSES = ['enquiry', 'hold', 'confirmed', 'in', 'out', 'blocked', 'cancelled'];
const KEEPS = new Set(['hold', 'confirmed', 'in', 'blocked']);           // these keep the room for their nights
const METHODS = ['cash', 'upi', 'card', 'bank', 'other'];
const KINDS = ['advance', 'part', 'final', 'refund'];
const DAY = 864e5, MAX_PROPS = 50, MAX_ROOMS = 300, MAX_PICS = 10, MAX_NIGHTS = 730, MAX_TEAM = 40, MAX_LINKS = 30, MAX_LOG = 3000;

const s = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const sl = (v, n = 2000) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
const dOk = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(Date.parse(v + 'T00:00:00Z')) && new Date(v + 'T00:00:00Z').toISOString().slice(0, 10) === v;
const tOk = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ''));
const amt = v => Math.max(0, Math.min(1e9, Math.round((+v || 0) * 100) / 100));
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(+v || 0)));
const rid = () => crypto.randomBytes(5).toString('hex');
const hex = v => s(v, 12).replace(/[^a-f0-9]/g, '');
const accId = v => String(v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
const addDay = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
const nightsOf = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const dayName = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const PHOTO = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/bizphotos\/[A-Za-z0-9._/-]+$/;
const bad = (error, code = 400) => { throw Object.assign(new Error(error), { code, mine: true }); };

/* ---------- the data ---------- */
/* a room: no is what is on the door (101, G2, Flat 4B); per says whether the price is for a night or a month */
function cleanRoom(r, old) {
  return { id: hex(r.id) || rid(), no: s(r.no, 20), type: s(r.type, 40), floor: s(r.floor, 20), cap: int(r.cap, 0, 100), rate: amt(r.rate), per: r.per === 'month' ? 'month' : 'night',
    state: ['ready', 'cleaning', 'repair'].includes(r.state) ? r.state : (old && old.state) || 'ready' };
}
function cleanProp(r, old) {
  const was = Object.fromEntries(((old && old.rooms) || []).map(x => [x.id, x])), web = s(r.website, 200);
  return {
    id: (old && old.id) || rid(), type: STAY_TYPES[r.type] ? r.type : 'lodge', name: s(r.name, 80), city: s(r.city, 60), address: s(r.address, 200), mapUrl: mapLink(r.mapUrl),
    phone: s(r.phone, 20), about: sl(r.about, 1500), checkIn: tOk(r.checkIn) ? r.checkIn : '12:00', checkOut: tOk(r.checkOut) ? r.checkOut : '11:00',
    amenities: [...new Set((Array.isArray(r.amenities) ? r.amenities : []).map(x => s(x, 40)).filter(Boolean))].slice(0, 30),
    rules: sl(r.rules, 800), payInfo: sl(r.payInfo, 400), website: /^https?:\/\/[^\s"'<>]+$/i.test(web) ? web : '',
    publicOn: r.publicOn !== false, showRates: r.showRates !== false, photos: (old && old.photos) || [],
    rooms: (Array.isArray(r.rooms) ? r.rooms : (old && old.rooms) || []).slice(0, MAX_ROOMS).map(x => cleanRoom(x, was[hex(x.id)])).filter(x => x.no),
  };
}
const fyOf = d => { const y = +d.slice(0, 4); return +d.slice(5, 7) >= 4 ? `${y}-${String(y + 1).slice(2)}` : `${y - 1}-${String(y).slice(2)}`; };
function receiptNo(d, date) { const fy = fyOf(date); d.seq[fy] = (+d.seq[fy] || 0) + 1; return `RCPT/${fy}/${String(d.seq[fy]).padStart(4, '0')}`; }
function cleanBooking(b, prop, old, by = '') {
  const ids = new Set(prop.rooms.map(r => r.id)), was = Object.fromEntries(((old && old.payments) || []).map(x => [x.id, x])), g = b.guest || {};
  return {
    id: (old && old.id) || rid(), prop: prop.id, rooms: [...new Set((Array.isArray(b.rooms) ? b.rooms : []).map(hex))].filter(x => ids.has(x)),
    from: b.from, to: b.to, status: STATUSES.includes(b.status) ? b.status : 'confirmed', holdUntil: b.status === 'hold' && dOk(b.holdUntil) ? b.holdUntil : '',
    /* only whether an ID was seen is kept, never its number or a picture */
    guest: { name: s(g.name, 80), phone: s(g.phone, 20), email: s(g.email, 120), from: s(g.from, 60), idSeen: !!g.idSeen },
    adults: int(b.adults, 0, 500), children: int(b.children, 0, 500), total: amt(b.total), notes: sl(b.notes, 1000),
    payments: (Array.isArray(b.payments) ? b.payments : []).slice(0, 200).map(x => { const id = hex(x.id) || rid();
      return { id, date: dOk(x.date) ? x.date : istDay(), amount: amt(x.amount), method: METHODS.includes(x.method) ? x.method : 'cash', kind: KINDS.includes(x.kind) ? x.kind : 'part', note: s(x.note, 120), no: (was[id] && was[id].no) || '', by: was[id] ? was[id].by || '' : by }; }).filter(x => x.amount > 0),
    ...(old && old.via ? { via: old.via } : {}), ...(old && old.want ? { want: old.want } : {}),
    ...(old && old.inAt ? { inAt: old.inAt } : {}), ...(old && old.outAt ? { outAt: old.outAt } : {}),
    by: old ? old.by || by : by, createdAt: (old && old.createdAt) || new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}
const cleanExpense = (x, d, by) => ({ by: (d.expenses.find(e => e.id === x.id) || { by }).by || '', id: hex(x.id) || rid(), prop: d.props.some(p => p.id === x.prop) ? x.prop : '', date: dOk(x.date) ? x.date : istDay(), amount: amt(x.amount), category: s(x.category, 40) || 'Other', method: METHODS.includes(x.method) ? x.method : 'cash', note: s(x.note, 200) });

const prefix = id => `staydata/${accId(id)}/`, inbox = id => `stayinbox/${accId(id)}/`;
export async function stayRead(p) {
  const got = await newestJson(prefix(p.id)), d = (got && got.data) || {}, L = k => Array.isArray(d[k]) ? d[k] : [];
  return { props: L('props'), bookings: L('bookings'), expenses: L('expenses'), team: L('team'), log: L('log'), links: L('links'), linkedBy: L('linkedBy'), seq: d.seq && typeof d.seq === 'object' ? d.seq : {}, v: +d.v || 0 };
}
async function stayWrite(p, d) {
  d.v = (+d.v || 0) + 1;
  await saveNewest(prefix(p.id), `${prefix(p.id)}data.json`, d, 3, d.v % 10 === 0);
  return d;
}
/* one change at a time for each account, so two people at the desk cannot give away the same room or undo each other's work */
async function oneAtATime(p, fn) {
  if (!redisOn()) return fn();
  const k = `staylock:${accId(p.id)}`, me = rid();
  let got = false;
  for (let i = 0; i < 20 && !got; i++) {
    try { got = (await redis([['SET', k, me, 'NX', 'EX', 20]]))[0] === 'OK'; } catch { bad('Could not save just now. Please try again.', 503); }
    if (!got) await new Promise(r => setTimeout(r, 250));
  }
  if (!got) bad('Someone else is saving just now. Please try again.', 409);
  try { return await fn(); } finally { try { if ((await redis([['GET', k]]))[0] === me) await redis([['DEL', k]]); } catch { /* it ends by itself */ } }
}

/* ---------- which rooms are free ---------- */
/* a hold past its hold-until date no longer keeps the room */
const keeps = (b, today) => KEEPS.has(b.status) && !(b.status === 'hold' && b.holdUntil && b.holdUntil < today);
/* the day of leaving is free again, so one guest can leave and the next arrive on the same day */
const overlap = (b, from, to) => b.from < to && from < b.to;
const takenRooms = (d, propId, from, to, today, not) => { const T = new Map(); for (const b of d.bookings) if (b.id !== not && b.prop === propId && keeps(b, today) && overlap(b, from, to)) for (const r of b.rooms) T.set(r, b); return T; };
const roomNo = (prop, id) => (prop.rooms.find(r => r.id === id) || {}).no || '?';

/* requests from the guest page wait in the inbox; they become enquiries when the owner's app loads */
export async function takeStay(p) {
  let blobs = [];
  try { blobs = await boxList(inbox(p.id)); } catch (e) { console.error('stay inbox', p.id, String(e.message || e).slice(0, 200)); }
  if (!blobs.length) return stayRead(p);
  return oneAtATime(p, async () => {
    const d = await stayRead(p), done = [];
    for (const x of blobs) {
      try {
        const r = await fetch(x.url, { cache: 'no-store' });
        if (!r.ok) continue;
        const b = (await r.json()).booking;
        if (b && b.id && !d.bookings.some(y => y.id === b.id)) d.bookings.unshift(b);
        done.push(x.url);
      } catch (e) { console.error('stay inbox item', p.id, String(e.message || e).slice(0, 200)); }
    }
    if (done.length) { await stayWrite(p, d); await del(done).catch(() => {}); }
    return d;
  });
}

/* ---------- what the admin panel shows about an account ---------- */
export async function staySummary(p) {
  const d = await takeStay(p), today = istDay(), month = today.slice(0, 7), L = d.bookings.filter(b => !['cancelled', 'blocked', 'enquiry'].includes(b.status));
  return { plan: planOf(p), props: d.props.map(x => ({ name: x.name, type: STAY_TYPES[x.type], city: x.city, rooms: x.rooms.length })), rooms: d.props.reduce((n, x) => n + x.rooms.length, 0), team: d.team.map(m => ({ name: m.name, role: ROLES[m.role], on: m.on })), links: d.links.length,
    bookings: L.length, upcoming: L.filter(b => b.from >= today && b.status !== 'out').length,
    collectedMonth: d.bookings.reduce((t, b) => t + b.payments.filter(x => x.date.startsWith(month)).reduce((n, x) => n + (x.kind === 'refund' ? -x.amount : x.amount), 0), 0),
    publicUrl: `https://${ENV.domain}/rooms.html?v=${p.id}` };
}

/* ---------- who is asking ----------
   who: { id: '' for the account itself or the staff member's id, name, role, props: [] = all, main: the account's own sign-in } */
const isOwner = who => who.role === 'owner';
const allowed = (who, propId) => isOwner(who) || !who.props.length || who.props.includes(propId);
const staffId = (p, m) => `${p.id}.${m.id}`;
const NEEDS = {                                                            // which roles may do what; anything not here is for owners
  'stay.booking': ['supervisor', 'reception'], 'stay.move': ['supervisor', 'reception'], 'stay.room': ['supervisor', 'reception'],
  'stay.booking.del': ['supervisor'], 'stay.expense': ['supervisor'], 'stay.expense.del': ['supervisor'], 'stay.prop': ['supervisor'], 'stay.photo': ['supervisor'], 'stay.photo.del': ['supervisor'],
};
/* what one person is sent: only their properties; expenses are not for reception; staff, log and links are for owners */
function view(d, who) {
  const own = isOwner(who), ok = x => allowed(who, x.prop);
  return { props: d.props.filter(x => allowed(who, x.id)), bookings: own ? d.bookings : d.bookings.filter(ok), expenses: own ? d.expenses : who.role === 'supervisor' ? d.expenses.filter(e => e.prop && ok(e)) : [],
    ...(own ? { team: d.team.map(({ hash, v, ...m }) => m), log: d.log, linkedBy: d.linkedBy.map(x => ({ id: x.id, name: x.name })) } : {}), v: d.v };
}
/* { p, who, d } for a staff token, or null when it was ended, switched off or removed */
async function staffFrom(tok) {
  const c = staffOf(tok);
  if (!c) return null;
  const p = (await readStore('partners', [])).find(x => x.id === c.p);
  if (!p || p.kind !== 'stay' || !p.loginOn || p.status === 'ended') return null;
  const m = (await stayRead(p)).team.find(x => x.id === c.m);
  return m && m.on && (m.v || 1) === c.v ? { p, who: { id: m.id, name: m.name, role: ROLES[m.role] ? m.role : 'reception', props: m.props || [], main: false } } : null;
}
export async function staffLogin(req, res, partners, id, pass) {
  const [acc, user] = id.split('.'), p = partners.find(x => x.id === acc);
  const m = p && p.kind === 'stay' && p.loginOn && p.status !== 'ended' ? (await stayRead(p)).team.find(x => x.id === user) : null;
  if (!m || !m.on || !hashOk(pass, m.hash)) { await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: 'Wrong account id or password.' }); }
  await oneAtATime(p, async () => { const d = await stayRead(p), x = d.team.find(y => y.id === user); if (x) { x.last = new Date().toISOString(); note(d, { name: x.name, role: x.role }, 'Signed in'); await stayWrite(p, d); } }).catch(() => {});
  return send(res, 200, { token: makeStaffToken(p.id, m.id, m.v || 1), name: m.name, id, days: 30, kind: 'stay' });
}
/* everything a staff sign-in may reach; the rest of the account (its password, plan, codes) is not here */
export async function staffControl(req, res) {
  const s0 = await staffFrom(req.headers['x-partner-key']);
  if (!s0) return send(res, 401, { error: 'Please sign in again.' });
  const { p, who } = s0, body = req.method === 'POST' ? (req.body || {}) : {}, a = String((req.query || {}).a || body.a || 'stay');
  if (a === 'password') {
    const nw = String(body.new || '');
    if (nw.length < 8) return send(res, 400, { error: 'Use at least 8 characters for the new password.' });
    try {
      let token = '';
      await oneAtATime(p, async () => { const d = await stayRead(p), m = d.team.find(x => x.id === who.id); if (!m || !hashOk(String(body.old || ''), m.hash)) bad('Your current password is not right.'); m.hash = hashPass(nw); m.v = (m.v || 1) + 1; token = makeStaffToken(p.id, m.id, m.v); note(d, who, 'Changed their password'); await stayWrite(p, d); });
      return send(res, 200, { ok: true, token });
    } catch (e) { if (e.mine) return send(res, e.code, { error: e.message }); throw e; }
  }
  if (a.startsWith('push.')) {
    const { publicKey, subscribe, notifyPartner } = await import('./_push.js');
    if (a === 'push.key') return send(res, 200, { key: await publicKey() });
    if (a === 'push.sub') { if (!(await subscribe(staffId(p, who), body.sub, body.on !== false))) return send(res, 400, { error: 'This browser did not give a usable subscription.' }); return send(res, 200, { ok: true }); }
    if (a === 'push.test') { const n = await notifyPartner(staffId(p, who), { title: 'Alerts are on', body: 'You will hear about new room requests here.', url: '/lodge.html', tag: 'test' }); return send(res, 200, { ok: true, sent: n }); }
  }
  if (a !== 'stay' && !a.startsWith('stay.')) return send(res, 403, { error: 'Only the main owner sign-in can do that.' });
  return stayControl(req, res, p, a, body, who);
}
/* the log of who did what, newest first */
function note(d, who, text, x = {}) { d.log.unshift({ at: new Date().toISOString(), by: who.name, role: who.role, text: s(text, 300), ...x }); if (d.log.length > MAX_LOG) d.log.length = MAX_LOG; }

/* ---------- the owner's app ---------- */
const NAMES = async ids => { if (!ids.length) return []; const all = await readStore('partners', []); return ids.map(id => all.find(x => x.id === id)).filter(x => x && x.kind === 'stay'); };
/* another account this owner has linked: both sides must still agree */
async function linkedAccount(p, id) {
  const [me, [q]] = await Promise.all([stayRead(p), NAMES([id])]);
  if (!q || !q.loginOn || q.status === 'ended' || !me.links.includes(id) || !(await stayRead(q)).linkedBy.some(x => x.id === p.id)) return null;
  return q;
}
export async function stayControl(req, res, p, a, body, who = { id: '', name: 'Owner', role: 'owner', props: [], main: true }) {
  if (p.kind !== 'stay') return send(res, 403, { error: 'This is not a lodge account.' });
  const home = p, other = accId(req.headers['x-stay-for']);
  if (other && other !== p.id) {
    if (!isOwner(who)) return send(res, 403, { error: 'Only an owner can open a linked business.' });
    if (a === 'stay.link' || a === 'stay.all') return send(res, 400, { error: 'Go back to your own business first.' });
    p = await linkedAccount(p, other);
    if (!p) return send(res, 404, { error: 'That business is not linked to yours any more.', unlinked: true });
    who = { ...who, id: '', name: `${who.name} (${home.name})`, main: false };
  }
  if (a.startsWith('sub.')) return who.main ? subAction(req, res, p, a, body) : send(res, 403, { error: "Please sign in with that business's own owner id to change its plan." });
  if (a === 'stay') {
    p = await refreshSub(p);
    const d = await takeStay(p), plan = planOf(p), links = isOwner(who) ? await NAMES((p === home || p.id === home.id ? d : await stayRead(home)).links) : [];
    return send(res, 200, { me: { id: p.id, name: p.name, city: p.city, phone: p.phone, sign: who.id ? `${p.id}.${who.id}` : p.id, who: who.name, role: who.role, main: !!who.main, away: p.id !== home.id },
      home: { id: home.id, name: home.name }, links: links.map(x => ({ id: x.id, name: x.name, city: x.city })), plan: who.main ? plan : { ...plan, canPay: false }, data: view(d, who), types: STAY_TYPES, publicUrl: `https://${ENV.domain}/rooms.html?v=${p.id}` });
  }
  if (a === 'stay.all') {
    if (!isOwner(who)) return send(res, 403, { error: 'This is for owners.' });
    const d = await takeStay(p), out = [{ id: p.id, name: p.name, mine: true, props: overview(d) }];
    for (const id of d.links) {
      const [q] = await NAMES([id]);
      try { const e = q && await linkedAccount(p, id) ? await takeStay(q) : null; out.push({ id, name: q ? q.name : id, ...(e ? { props: overview(e), open: planOf(q).open } : { gone: true }) }); }
      catch (e) { console.error('stay overview', id, String(e.message || e).slice(0, 200)); out.push({ id, name: q ? q.name : id, failed: true }); }
    }
    return send(res, 200, { list: out, today: istDay() });
  }
  if (!isOwner(who) && !(NEEDS[a] || []).includes(who.role)) return send(res, 403, { error: `This is not open for ${ROLES[who.role].toLowerCase()}. Please ask the owner.` });
  try {
    if (a === 'stay.link' || a === 'stay.unlink') return await linking(req, res, p, a, body, who);
    const plan = planOf(p);
    if (!plan.open) return send(res, 402, { error: `${plan.must ? 'Payment is needed to use your account.' : 'Your free month has ended.'} Start your monthly plan to keep adding bookings. Your data is safe.` });
    const out = await oneAtATime(p, async () => { const d = await stayRead(p), extra = await change(p, d, a, body, who); await stayWrite(p, d); return { ok: true, ...(extra || {}), data: view(d, who) }; });
    if (out.drop) { await del(out.drop).catch(() => {}); delete out.drop; }
    if (out.tell) { const t = out.tell; delete out.tell; if (!who.main) { const { notifyPartner } = await import('./_push.js'); await notifyPartner(p.id, { ...t, url: '/lodge.html#activity' }).catch(() => {}); } }
    return send(res, 200, out);
  } catch (e) { if (e.mine) return send(res, e.code, { error: e.message }); throw e; }
}
/* today and this month for each property, for the owner's All businesses page */
function overview(d) {
  const today = istDay(), next = addDay(today, 1), month = today.slice(0, 7), sum = (L, f) => L.reduce((n, x) => n + f(x), 0);
  return d.props.map(p => {
    const B = d.bookings.filter(b => b.prop === p.id), T = takenRooms(d, p.id, today, next, today), staying = new Set(B.filter(b => b.status === 'in').flatMap(b => b.rooms)), full = p.rooms.filter(r => T.has(r.id) || staying.has(r.id)).length;
    const got = f => sum(B, b => sum(b.payments.filter(x => x.date.startsWith(f)), x => x.kind === 'refund' ? -x.amount : x.amount)), paid = b => sum(b.payments, x => x.kind === 'refund' ? -x.amount : x.amount);
    return { id: p.id, name: p.name, type: p.type, city: p.city, rooms: p.rooms.length, taken: full, free: p.rooms.filter(r => r.state !== 'repair' && !T.has(r.id) && !staying.has(r.id)).length,
      arriving: B.filter(b => ['confirmed', 'hold'].includes(b.status) && keeps(b, today) && b.from <= today && b.to > today).length, leaving: B.filter(b => b.status === 'in' && b.to <= today).length, asks: B.filter(b => b.status === 'enquiry').length,
      today: got(today), month: got(month), spent: sum(d.expenses.filter(e => e.prop === p.id && e.date.startsWith(month)), e => e.amount), owed: sum(B.filter(b => ['confirmed', 'in', 'out'].includes(b.status)), b => Math.max(0, b.total - paid(b))) };
  });
}
/* linking needs the other business's own owner id and password once; either side can end it */
async function linking(req, res, p, a, body, who) {
  const id = accId(body.id);
  if (a === 'stay.unlink') {
    const [q] = await NAMES([id]);
    const data = await oneAtATime(p, async () => { const d = await stayRead(p); d.links = d.links.filter(x => x !== id); d.linkedBy = d.linkedBy.filter(x => x.id !== id); note(d, who, `Ended the link with ${q ? q.name : id}`); return stayWrite(p, d); });
    if (q) await oneAtATime(q, async () => { const d = await stayRead(q); d.links = d.links.filter(x => x !== p.id); d.linkedBy = d.linkedBy.filter(x => x.id !== p.id); note(d, { name: p.name, role: 'owner' }, 'Ended the link with this business'); await stayWrite(q, d); });
    return send(res, 200, { ok: true, data: view(data, who) });
  }
  if (!who.main) bad('Please sign in with the main owner id to link a business.', 403);
  if (await askTooMany(`link-${p.id}`)) bad('Too many tries. Please wait an hour.', 429);
  const [q] = await NAMES([id]);
  if (!q || !q.loginOn || q.status === 'ended' || !hashOk(String(body.pass || ''), q.passHash)) { await new Promise(r => setTimeout(r, 900)); bad('Wrong account id or password for that business.'); }
  if (q.id === p.id) bad('That is this business.');
  const mine = await stayRead(p);
  if (mine.links.length >= MAX_LINKS) bad(`There can be ${MAX_LINKS} linked businesses.`);
  await oneAtATime(q, async () => { const d = await stayRead(q); d.linkedBy = [...d.linkedBy.filter(x => x.id !== p.id), { id: p.id, name: p.name, at: new Date().toISOString() }]; note(d, { name: p.name, role: 'owner' }, `${p.name} linked this business`); await stayWrite(q, d); });
  const data = await oneAtATime(p, async () => { const d = await stayRead(p); if (!d.links.includes(q.id)) d.links.push(q.id); note(d, who, `Linked ${q.name}`); return stayWrite(p, d); });
  return send(res, 200, { ok: true, linked: { id: q.id, name: q.name }, data: view(data, who) });
}
const paidOf = b => b.payments.reduce((n, x) => n + (x.kind === 'refund' ? -x.amount : x.amount), 0);
const money = n => 'Rs ' + Math.round(n).toLocaleString('en-IN');
/* what changed in a booking, in words, for the log */
function told(d, prop, b, old) {
  const nos = (x, q) => x.rooms.map(r => roomNo(q, r)).join(', '), span = x => `${dayName(x.from)} to ${dayName(x.to)}`, name = b.guest.name || 'Closed', pay = x => `${x.kind === 'refund' ? 'refund' : 'payment'} of ${money(x.amount)} (${x.method})`;
  if (!old) return `${b.status === 'blocked' ? 'Closed' : 'New booking:'} ${b.status === 'blocked' ? nos(b, prop) : `${name}, ${nos(b, prop)}`}, ${span(b)}${b.total ? `, ${money(b.total)}` : ''}${b.payments.length ? `, ${b.payments.map(pay).join(', ')}` : ''}`;
  const L = [], was = d.props.find(x => x.id === old.prop) || prop, words = { enquiry: 'request', hold: 'on hold', confirmed: 'confirmed', in: 'checked in', out: 'checked out', blocked: 'closed', cancelled: 'cancelled' };
  if (old.status !== b.status) L.push(words[b.status]);
  if (old.prop !== b.prop || nos(old, was) !== nos(b, prop)) L.push(`moved from ${nos(old, was) || 'no room'} to ${nos(b, prop) || 'no room'}`);
  if (span(old) !== span(b)) L.push(`dates ${span(old)} changed to ${span(b)}`);
  if (old.total !== b.total) L.push(`total ${money(old.total)} changed to ${money(b.total)}`);
  for (const x of b.payments) { const o = old.payments.find(y => y.id === x.id); if (!o) L.push(pay(x)); else if (o.amount !== x.amount || o.kind !== x.kind || o.method !== x.method) L.push(`${pay(o)} changed to ${pay(x)}`); }
  for (const o of old.payments) if (!b.payments.some(x => x.id === o.id)) L.push(`removed ${pay(o)}`);
  return `${name}, ${nos(b, prop)}: ${L.join('; ') || 'details changed'}`;
}
/* the front desk adds money but never takes any away: that needs a supervisor or an owner */
function deskRules(b, old) {
  if (b.status === 'blocked' || (old && old.status === 'blocked')) bad('Closing rooms for some days is for a supervisor or the owner.', 403);
  const paid = old ? old.payments : [], ask = 'Please ask a supervisor or the owner.';
  if (b.payments.some(x => x.kind === 'refund' && !paid.some(o => o.id === x.id))) bad(`Reception cannot give refunds. ${ask}`, 403);
  for (const o of paid) { const x = b.payments.find(y => y.id === o.id); if (!x || x.amount !== o.amount || x.kind !== o.kind || x.method !== o.method || x.date !== o.date) bad(`Reception cannot change a saved payment. ${ask}`, 403); }
  if (old && old.status !== 'enquiry' && b.total < old.total) bad(`Reception cannot lower the total. ${ask}`, 403);
  if (old && b.status === 'cancelled' && old.status !== 'cancelled' && paid.length) bad(`This booking has payments, so reception cannot cancel it. ${ask}`, 403);
  if (old && ['out', 'cancelled'].includes(old.status) && b.status !== old.status) bad(`This booking is finished. ${ask}`, 403);
  for (const x of b.payments) if (!paid.some(o => o.id === x.id)) x.date = istDay();
}
const slug = v => String(v || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24);
const newPass = () => { const A = 'abcdefghjkmnpqrstuvwxyz23456789'; return Array.from({ length: 10 }, () => A[crypto.randomInt(A.length)]).join(''); };
async function change(p, d, a, body, who) {
  const today = istDay(), gone = 'That property is not there any more.';
  const propOf = id => { const x = d.props.find(y => y.id === String(id || '')); return x && allowed(who, x.id) ? x : bad(gone, 404); };
  const bookingOf = id => { const x = d.bookings.find(y => y.id === String(id || '')); return x && allowed(who, x.prop) ? x : bad('That booking is not there any more.', 404); };
  const now = b => KEEPS.has(b.status) && b.to >= today;

  if (a === 'stay.team') {                                                   // add or change a staff sign-in; a new password is shown once
    const r = body.member && typeof body.member === 'object' ? body.member : {}, old = r.id ? d.team.find(x => x.id === String(r.id)) || bad('That person is not there any more.', 404) : null;
    const id = old ? old.id : slug(r.user || r.name), name = s(r.name, 60), props = [...new Set((Array.isArray(r.props) ? r.props : []).map(String))].filter(x => d.props.some(y => y.id === x));
    if (!name) bad('Please add their name.');
    if (!old && id.length < 2) bad('Use at least 2 English letters or numbers for the sign-in name.');
    if (!old && d.team.some(x => x.id === id)) bad(`${id} is already used. Choose another sign-in name.`, 409);
    if (!old && d.team.length >= MAX_TEAM) bad(`There can be ${MAX_TEAM} staff sign-ins.`);
    if (!ROLES[r.role]) bad('Please choose what they do.');
    if (r.role !== 'owner' && Array.isArray(r.props) && r.props.length && !props.length) bad('Please choose their properties again.');
    if (old && who.id === old.id && (r.role !== 'owner' || r.on === false)) bad('You cannot take away your own owner sign-in.');
    const pass = !old || r.reset ? newPass() : '', on = r.on !== false;
    const m = { id, name, role: r.role, props: r.role === 'owner' ? [] : props, on, hash: pass ? hashPass(pass) : old.hash, v: ((old && old.v) || 1) + (old && (r.reset || on !== old.on) ? 1 : 0), made: old ? old.made : new Date().toISOString(), last: old ? old.last || '' : '' };
    if (old) d.team[d.team.indexOf(old)] = m; else d.team.push(m);
    note(d, who, old ? `${name}: ${r.reset ? 'new password' : !on && old.on ? 'sign-in switched off' : on && !old.on ? 'sign-in switched on' : 'sign-in changed'}` : `Added ${name} as ${ROLES[m.role].toLowerCase()}`);
    return { member: { id, name, role: m.role, sign: `${p.id}.${id}` }, pass };
  }
  if (a === 'stay.team.del') {
    const m = d.team.find(x => x.id === String(body.id || '')) || bad('That person is not there any more.', 404);
    if (who.id === m.id) bad('You cannot remove your own sign-in.');
    d.team = d.team.filter(x => x !== m); note(d, who, `Removed the sign-in of ${m.name}`); return;
  }
  if (a === 'stay.prop') {
    const r = body.prop && typeof body.prop === 'object' ? body.prop : {}, old = r.id ? propOf(r.id) : null;
    if (!old && !isOwner(who)) bad('Only an owner can add a property.', 403);
    if (!old && d.props.length >= MAX_PROPS) bad(`There can be ${MAX_PROPS} properties in one account.`);
    if (!s(r.name, 80)) bad('Please add the name of the property.');
    if (s(r.mapUrl, 1000) && !mapLink(r.mapUrl)) bad('That is not a Google Maps link. In Google Maps open the place, tap Share and copy the link.');
    const x = cleanProp(r, old), seen = new Set();
    for (const q of x.rooms) { const k = q.no.toLowerCase(); if (seen.has(k)) bad(`Number ${q.no} is there twice. Every room needs its own number.`); seen.add(k); }
    if (old) for (const q of old.rooms) if (!x.rooms.some(y => y.id === q.id)) {
      const b = d.bookings.find(y => y.prop === old.id && now(y) && y.rooms.includes(q.id));
      if (b) bad(`${q.no} has a booking (${b.guest.name || 'blocked'}, ${dayName(b.from)}). Move or cancel it before you remove the room.`, 409);
    }
    if (old) d.props[d.props.indexOf(old)] = x; else d.props.push(x);
    const cost = L => L.map(y => `${y.no}:${y.rate}/${y.per}`).join();
    note(d, who, !old ? `Added ${x.name}` : cost(old.rooms) === cost(x.rooms) ? `Changed the details of ${x.name}` : `Changed rooms or prices of ${x.name}${priceNote(old, x)}`, { prop: x.id });
    return { prop: x.id };
  }
  if (a === 'stay.prop.del') {
    const x = propOf(body.id);
    if (d.bookings.some(b => b.prop === x.id && now(b))) bad('This property still has guests or coming bookings. Finish or cancel them first.', 409);
    d.props = d.props.filter(y => y !== x); d.bookings = d.bookings.filter(b => b.prop !== x.id);
    d.expenses = d.expenses.map(e => e.prop === x.id ? { ...e, prop: '' } : e);
    d.team.forEach(m => { if (m.props.includes(x.id)) { m.props = m.props.filter(y => y !== x.id); if (!m.props.length) { m.on = false; m.v = (m.v || 1) + 1; } } });
    note(d, who, `Deleted ${x.name}`);
    return { drop: x.photos.length ? x.photos : undefined };
  }
  if (a === 'stay.room') {                                                   // cleaning, ready or closed for repair
    const x = propOf(body.prop), r = x.rooms.find(y => y.id === body.id) || bad('That room is not there any more.', 404);
    if (!['ready', 'cleaning', 'repair'].includes(body.state)) bad('Choose how the room is.');
    if (r.state !== body.state) note(d, who, `${r.no} is now ${{ ready: 'ready', cleaning: 'to clean', repair: 'in repair' }[body.state]}`, { prop: x.id });
    r.state = body.state; return;
  }
  if (a === 'stay.photo') {
    const x = propOf(body.prop);
    if (x.photos.length >= MAX_PICS) bad(`There can be ${MAX_PICS} pictures. Remove one first.`);
    const u = await saveJpg(p, body.data, bad);
    x.photos = [...x.photos, u]; return;
  }
  if (a === 'stay.photo.del') {
    const x = propOf(body.prop), u = String(body.url || '');
    if (!x.photos.includes(u)) bad('That picture is not there any more.', 404);
    x.photos = x.photos.filter(y => y !== u); return { drop: PHOTO.test(u) ? [u] : undefined };
  }
  if (a === 'stay.booking') {
    const r = body.booking && typeof body.booking === 'object' ? body.booking : {}, old = r.id ? bookingOf(r.id) : null, prop = propOf(r.prop);
    if (!dOk(r.from) || !dOk(r.to)) bad('Please choose the arrival and leaving dates.');
    if (r.to <= r.from) bad('The leaving date must be after the arrival date.');
    if (nightsOf(r.from, r.to) > MAX_NIGHTS) bad('One booking can be up to 2 years long.');
    const b = cleanBooking(r, prop, old, who.name);
    if (who.role === 'reception') deskRules(b, old);
    if (b.status !== 'enquiry' && b.status !== 'cancelled' && !b.rooms.length) bad('Please choose at least one room.');
    if (b.status !== 'blocked' && !b.guest.name) bad("Please add the guest's name.");
    if (keeps(b, today)) {
      const T = takenRooms(d, prop.id, b.from, b.to, today, b.id), hit = b.rooms.find(x => T.has(x));
      if (hit) { const o = T.get(hit); bad(`${roomNo(prop, hit)} is already taken from ${dayName(o.from)} to ${dayName(o.to)}${o.guest.name ? ` (${o.guest.name})` : ''}.`, 409); }
      const shut = b.status !== 'blocked' && b.rooms.find(x => (prop.rooms.find(y => y.id === x) || {}).state === 'repair' && !(old && old.rooms.includes(x)));
      if (shut) bad(`${roomNo(prop, shut)} is closed for repair. Mark it ready first.`, 409);
    }
    if (b.status === 'in' && !(old && old.status === 'in')) checkIn(d, prop, b, today);
    if (b.status === 'out' && !(old && old.status === 'out')) checkOut(prop, b, today);
    for (const x of b.payments) if (!x.no && x.kind !== 'refund') x.no = receiptNo(d, x.date);
    const text = told(d, prop, b, old);
    note(d, who, text, { prop: prop.id, booking: b.id });
    if (old) d.bookings[d.bookings.indexOf(old)] = b; else d.bookings.unshift(b);
    return { booking: b, ...(!old && b.status !== 'blocked' ? { tell: { title: `${who.name}: new booking`, body: `${prop.name}: ${text}`, tag: `new-${b.id}` } } : {}) };
  }
  if (a === 'stay.move') {                                                   // the Check in and Check out buttons
    const b = bookingOf(body.id), prop = propOf(b.prop);
    if (body.to === 'in') {
      if (!['confirmed', 'hold'].includes(b.status)) bad('Only a confirmed booking can be checked in.');
      /* an expired hold may have been given to someone else since */
      const T = takenRooms(d, prop.id, b.from, b.to, today, b.id), hit = b.rooms.find(x => T.has(x));
      if (hit) bad(`${roomNo(prop, hit)} has been given to ${T.get(hit).guest.name || 'someone else'}. Choose another room first.`, 409);
      checkIn(d, prop, b, today);
    } else if (body.to === 'out') { if (b.status !== 'in') bad('This guest is not checked in.'); checkOut(prop, b, today); }
    else bad('Choose check in or check out.');
    note(d, who, `${b.guest.name}, ${b.rooms.map(x => roomNo(prop, x)).join(', ')}: ${body.to === 'in' ? 'checked in' : 'checked out'}${body.to === 'out' && b.total > paidOf(b) ? ` with ${money(b.total - paidOf(b))} still to pay` : ''}`, { prop: prop.id, booking: b.id });
    b.updatedAt = new Date().toISOString(); return { booking: b };
  }
  if (a === 'stay.booking.del') { const b = bookingOf(body.id); d.bookings = d.bookings.filter(x => x !== b); note(d, who, b.status === 'blocked' ? 'Opened closed days again' : `Deleted the booking of ${b.guest.name} (${dayName(b.from)} to ${dayName(b.to)}, total ${money(b.total)}, payments ${money(paidOf(b))})`, { prop: b.prop }); return; }
  if (a === 'stay.expense') {
    const x = cleanExpense(body.expense || {}, d, who.name), i = d.expenses.findIndex(y => y.id === x.id);
    if (!isOwner(who)) { propOf(x.prop); if (i >= 0) propOf(d.expenses[i].prop); }
    if (!(x.amount > 0)) bad('Please add the amount.');
    if (i >= 0) d.expenses[i] = x; else d.expenses.unshift(x);
    note(d, who, `${i >= 0 ? 'Changed' : 'Added'} an expense: ${x.category}, ${money(x.amount)}`, { prop: x.prop }); return;
  }
  if (a === 'stay.expense.del') {
    const x = d.expenses.find(y => y.id === String(body.id || '')) || bad('That expense is not there any more.', 404);
    if (!isOwner(who)) propOf(x.prop);
    d.expenses = d.expenses.filter(y => y !== x); note(d, who, `Deleted an expense: ${x.category}, ${money(x.amount)}`, { prop: x.prop }); return;
  }
  bad('Unknown action.');
}
/* the first few prices that changed, for the log */
function priceNote(old, x) {
  const L = x.rooms.map(r => [old.rooms.find(o => o.id === r.id), r]).filter(([o, r]) => o && (o.rate !== r.rate || o.per !== r.per)).map(([o, r]) => `${r.no} ${money(o.rate)} to ${money(r.rate)}`);
  return L.length ? `: ${L.slice(0, 5).join(', ')}${L.length > 5 ? ` and ${L.length - 5} more` : ''}` : '';
}
function checkIn(d, prop, b, today) {
  if (b.from > today) bad(`This booking starts on ${dayName(b.from)}. Change the arrival date if they came early.`);
  if (b.to <= today && b.from < today) bad('The dates of this booking have passed. Change them first.');
  for (const id of b.rooms) {
    const o = d.bookings.find(x => x.id !== b.id && x.prop === prop.id && x.status === 'in' && x.rooms.includes(id));
    if (o) bad(`${o.guest.name} is still in ${roomNo(prop, id)}. Check them out first.`, 409);
    if ((prop.rooms.find(r => r.id === id) || {}).state === 'repair') bad(`${roomNo(prop, id)} is closed for repair.`, 409);
  }
  b.status = 'in'; b.inAt = new Date().toISOString(); b.holdUntil = '';
}
/* after a guest leaves, their rooms wait for cleaning */
function checkOut(prop, b, today) {
  b.status = 'out'; b.outAt = today;
  for (const r of prop.rooms) if (b.rooms.includes(r.id) && r.state === 'ready') r.state = 'cleaning';
}

/* ---------- the guest page (rooms.html), no sign-in ----------
   Shows the properties and, for the dates asked, the rooms that are free. Never who is staying or what else is booked. */
async function openAccount(id) {
  const p = id && (await readStore('partners', [])).find(x => x.id === id);
  return p && p.kind === 'stay' && p.loginOn && p.status !== 'ended' && planOf(p).open ? p : null;
}
const datesOf = (q, today) => dOk(q.from) && dOk(q.to) && q.from >= today && q.to > q.from && nightsOf(q.from, q.to) <= 365 && q.from <= addDay(today, 730) ? [q.from, q.to] : null;
export async function publicRooms(req, res) {
  const q = req.query || {}, p = await openAccount(accId(q.v)), today = istDay();
  if (!p) return send(res, 404, { error: 'This page is not available.' });
  const d = await stayRead(p), one = hex(q.p), P = d.props.filter(x => x.publicOn && x.rooms.length && (!one || x.id === one)), when = datesOf(q, today);
  if (!P.length) return send(res, 404, { error: 'This page is not available.' });
  return send(res, 200, { owner: p.name, today, from: when ? when[0] : '', to: when ? when[1] : '', more: !!one && d.props.filter(x => x.publicOn && x.rooms.length).length > 1,
    props: P.map(x => {
      const T = when && takenRooms(d, x.id, when[0], when[1], today), open = x.rooms.filter(r => r.state !== 'repair');
      const show = r => ({ id: r.id, no: r.no, type: r.type, floor: r.floor, cap: r.cap, ...(x.showRates ? { rate: r.rate, per: r.per } : {}) });
      return { id: x.id, name: x.name, type: STAY_TYPES[x.type], kind: x.type, city: x.city, address: x.address, map: x.mapUrl, phone: x.phone || p.phone, about: x.about, checkIn: x.checkIn, checkOut: x.checkOut, amenities: x.amenities, rules: x.rules, website: x.website, rental: x.type === 'rental', photos: x.photos,
        count: x.rooms.length, kinds: [...new Set(x.rooms.map(r => r.type).filter(Boolean))], low: x.showRates ? Math.min(...open.filter(r => r.rate && r.per === 'night').map(r => r.rate), Infinity) : null, free: when ? open.filter(r => !T.has(r.id)).map(show) : null };
    }).map(x => ({ ...x, low: Number.isFinite(x.low) ? x.low : 0 })) });
}
export async function publicRoomAsk(req, res) {
  const q = req.body || {}, r = q.ask || {}, id = accId(q.v), today = istDay();
  if (r.web) return send(res, 200, { ok: true });                    // the hidden field only robots fill in
  const p = await openAccount(id), when = datesOf(r, today);
  if (!p) return send(res, 404, { error: 'This page is not taking bookings just now.' });
  const d = await stayRead(p), prop = d.props.find(x => x.id === hex(r.prop) && x.publicOn);
  if (!prop) return send(res, 404, { error: 'This property is not taking bookings just now.' });
  if (!when) return send(res, 400, { error: 'Please choose your arrival and leaving dates.' });
  if (!s(r.name, 80)) return send(res, 400, { error: 'Please add your name.' });
  if (s(r.phone, 20).replace(/\D/g, '').length < 7) return send(res, 400, { error: 'Please add your phone number.' });
  const T = takenRooms(d, prop.id, when[0], when[1], today), rooms = [...new Set((Array.isArray(r.rooms) ? r.rooms : []).map(hex))].filter(x => prop.rooms.some(y => y.id === x));
  if (!rooms.length) return send(res, 400, { error: 'Please choose a room.' });
  const gone = rooms.find(x => T.has(x) || prop.rooms.find(y => y.id === x).state === 'repair');
  if (gone) return send(res, 409, { error: `${roomNo(prop, gone)} has just been taken. Please choose another one.` });
  if (await askTooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'none')) return send(res, 429, { error: 'You have sent several requests already. Please call or use WhatsApp.' });
  if ((await list({ prefix: inbox(id) })).blobs.length >= 200) return send(res, 429, { error: 'Please call or use WhatsApp just now.' });
  const b = { ...cleanBooking({ rooms, from: when[0], to: when[1], status: 'enquiry', guest: { name: r.name, phone: r.phone, email: r.email }, adults: r.adults, children: r.children, notes: r.msg }, prop), via: 'web' };
  try { await put(`${inbox(id)}${b.id}.json`, JSON.stringify({ booking: b }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }); await boxFull(inbox(id)); }
  catch (e) { console.error('room ask', id, String(e.message || e).slice(0, 200)); return send(res, 500, { error: 'Could not send just now. Please try again.' }); }
  const { notifyPartner } = await import('./_push.js');
const msg = { title: `${b.guest.name} asks for a booking`, body: `${prop.name} · ${rooms.map(x => roomNo(prop, x)).join(', ')} · ${dayName(b.from)} to ${dayName(b.to)}`, url: '/lodge.html#bookings', tag: `room-${b.id}` };
  for (const to of [id, ...d.team.filter(m => m.on && allowed({ role: m.role, props: m.props || [] }, prop.id)).map(m => staffId(p, m))]) await notifyPartner(to, msg).catch(() => {});
  return send(res, 200, { ok: true });
}
