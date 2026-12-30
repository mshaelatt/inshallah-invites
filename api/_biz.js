// Business accounts (business.html): venues, auditoriums, convention centres, banquet halls and event teams.
// A business account is a collaborator account (admin/partners-*.json) with kind: 'business'. It adds:
//   - a calendar of bookings by session (morning, evening or full day) for each hall or team,
//   - the money for each booking (total, advance and every later payment, each into a cash, bank or UPI account, with a receipt number),
//   - full accounts: other income, expenses and vendor bills (paid or still owed), transfers between accounts, GST and tax invoices,
//   - a public availability page (venue.html?v=<id>) that shows only which sessions are free,
//   - a monthly allowance of Save the Date cards made while signed in (cardsPerMonth, see partnerQuote in _lib.js),
//   - a 30-day trial, then a Razorpay subscription of BIZ_FEE rupees a month (plan made once and kept in admin/bizplan).
// Each business's data is one JSON file in Blob under bizdata/<id>/ (the newest copy wins).
// Reached through api/stats.js: partnerControl() hands every "biz.*" and "sub.*" action here, and the public
// availability read (?a=avail) needs no sign-in.
import crypto from 'node:crypto';
import { list, put, del } from '@vercel/blob';
import { ENV, send, rzp, readStore, writeStore, newestJson, saveNewest, boxList, boxFull, istDay, ledgerOf, redis, redisOn } from './_lib.js';

export const BIZ_FEE = 1000;                       // rupees a month after the trial
export const TRIAL_DAYS = 30;
const GRACE = 3 * 864e5;                           // days a failed renewal keeps the account open
const DAY = 864e5;
export const BIZ_TYPES = { venue: 'Venue', auditorium: 'Auditorium', convention: 'Convention centre', banquet: 'Banquet hall', events: 'Event management', team: 'Event team', other: 'Other' };
const STATUSES = ['enquiry', 'hold', 'confirmed', 'blocked', 'cancelled'];
const BLOCKS = new Set(['hold', 'confirmed', 'blocked']);      // these take the session off the public calendar
const METHODS = ['cash', 'upi', 'card', 'bank', 'cheque', 'other'];
const KINDS = ['advance', 'part', 'final', 'refund'];
const SESSIONS = ['am', 'pm', 'full'];

/* ---------- the business's data ---------- */
const s = (v, n = 120) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const sl = (v, n = 2000) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').trim().slice(0, n);
const dOk = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) && !isNaN(Date.parse(v + 'T00:00:00Z'));
const tOk = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || ''));
const amt = v => Math.max(0, Math.min(1e9, Math.round((+v || 0) * 100) / 100));
const rid = () => crypto.randomBytes(5).toString('hex');

export const defaultSettings = p => ({
  venueName: p.name || '', bizType: BIZ_TYPES[p.bizType] ? p.bizType : 'venue', city: p.city || '', address: '', phone: p.phone || '', email: p.email || '', about: '',
  spaces: ['Main hall'],
  sessions: { am: { label: 'Morning', from: '08:00', to: '15:00' }, pm: { label: 'Evening', from: '16:00', to: '23:00' } },
  eventTypes: ['Wedding', 'Nikah', 'Walima', 'Reception', 'Engagement', 'Birthday', 'Conference', 'Other'],
  publicOn: true, showHolds: true,
  /* accounts */
  accounts: [{ id: 'cash', name: 'Cash', type: 'cash', opening: 0 }, { id: 'bank', name: 'Bank account', type: 'bank', opening: 0 }],
  openingDate: '',
  incomeCats: ['Shop rent', 'Parking', 'Catering', 'Decoration', 'Sound & lights', 'Other income'],
  expenseCats: ['Staff wages', 'Electricity', 'Water', 'Generator & fuel', 'Cleaning', 'Decoration', 'Catering', 'Repairs', 'Rent', 'Marketing', 'Bank charges', 'Tax', 'Other'],
  budgets: {},
  gst: { on: false, gstin: '', rate: 18, legalName: '', state: '', sac: '997212' },
  invPrefix: 'INV', rcptPrefix: 'RCPT', invNote: '',
});
export const ACC_TYPES = { cash: 'Cash', bank: 'Bank', upi: 'UPI / wallet', card: 'Card', other: 'Other' };
export const MAX_PHOTOS = 12;
const PHOTO = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/bizphotos\/[A-Za-z0-9._/-]+$/;
const cleanGeo = g => {
  const la = g && g.lat != null && g.lat !== '' ? +g.lat : NaN, ln = g && g.lng != null && g.lng !== '' ? +g.lng : NaN;
  return Math.abs(la) <= 90 && Math.abs(ln) <= 180 && (la || ln) ? { lat: Math.round(la * 1e5) / 1e5, lng: Math.round(ln * 1e5) / 1e5, by: g.by === 'pin' ? 'pin' : 'map' } : null;
};
/* the place a Google Maps address points at, when the address says it */
function geoIn(u) {
  let t = String(u || ''); try { t = decodeURIComponent(t); } catch { /* as it is */ }
  const m = [...t.matchAll(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/g)].pop() || t.match(/[?&](?:q|query|ll|destination|center)=(?:loc:)?\s*(-?\d{1,2}\.\d+),[\s+]*(-?\d{1,3}\.\d+)/) || t.match(/\/(?:search|place|dir)\/(-?\d{1,2}\.\d+),[\s+]*(-?\d{1,3}\.\d+)/) || t.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/);
  return m ? cleanGeo({ lat: m[1], lng: m[2] }) : null;
}
/* short links (maps.app.goo.gl) are followed, only from one Google Maps address to the next, to read the place from the full address */
async function geoOf(link) {
  let u = mapLink(link);
  for (let i = 0; u && i < 5; i++) {
    const g = geoIn(u);
    if (g) return g;
    let to = '';
    try { const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(4000) }); to = r.headers.get('location') || ''; if (to) to = new URL(to, u).href; } catch { return null; }
    if (/^https:\/\/consent\.google\./.test(to)) { try { to = new URL(to).searchParams.get('continue') || ''; } catch { to = ''; } }
    u = mapLink(to);
  }
  return null;
}
/* after the settings change: a place set by hand counts; a new Google Maps link moves the venue when the link says where it is */
async function placeVenue(set, old, sent) {
  if (sent && sent.geo !== undefined) { set.geo = sent.geo ? cleanGeo({ ...sent.geo, by: 'pin' }) : null; if (set.geo) return; }
  if (set.mapUrl === old.mapUrl && set.geo) return;
  const g = set.mapUrl ? await geoOf(set.mapUrl) : null;
  if (g) set.geo = g; else if (set.geo && set.geo.by === 'map') set.geo = null;
}
function cleanSettings(raw, p) {
  const d = defaultSettings(p), r = raw && typeof raw === 'object' ? raw : {};
  const ses = k => { const x = (r.sessions || {})[k] || {}; return { label: s(x.label, 30) || d.sessions[k].label, from: tOk(x.from) ? x.from : d.sessions[k].from, to: tOk(x.to) ? x.to : d.sessions[k].to }; };
  const spaces = [...new Set((Array.isArray(r.spaces) ? r.spaces : d.spaces).map(x => s(x, 50)).filter(Boolean))].slice(0, 20);
  const types = [...new Set((Array.isArray(r.eventTypes) ? r.eventTypes : d.eventTypes).map(x => s(x, 40)).filter(Boolean))].slice(0, 40);
  return {
    venueName: s(r.venueName ?? d.venueName, 80) || d.venueName, bizType: BIZ_TYPES[r.bizType] ? r.bizType : d.bizType, city: s(r.city ?? d.city, 60),
    address: s(r.address, 200), phone: s(r.phone ?? d.phone, 20), email: s(r.email ?? d.email, 120), about: sl(r.about, 1500),
    spaces: spaces.length ? spaces : d.spaces, sessions: { am: ses('am'), pm: ses('pm') }, eventTypes: types.length ? types : d.eventTypes,
    publicOn: r.publicOn !== false, showHolds: r.showHolds !== false,
    /* Find a venue (venues.html): shown in the list or not, and where the venue is ({ lat, lng, by: 'map' from its Google Maps link, 'pin' set by hand }) */
    listed: r.listed !== false, geo: cleanGeo(r.geo),
    /* the venue details added to every WhatsApp message to a customer */
    msgVenue: r.msgVenue !== false, mapUrl: /^https?:\/\/\S+$/i.test(s(r.mapUrl, 1000)) ? s(r.mapUrl, 1000) : '',
    custPhone: s(r.custPhone, 20), custNote: sl(r.custNote, 800),
    /* how customers pay the balance (UPI ID, bank details), kept from the last balance reminder */
    payInfo: sl(r.payInfo, 400),
    /* the customer page (venue.html): logo, one line under the name, pictures (first one is the cover), details and links */
    logo: PHOTO.test(String(r.logo || '')) ? String(r.logo) : '', tagline: s(r.tagline, 120),
    photos: [...new Set((Array.isArray(r.photos) ? r.photos : []).map(String).filter(u => PHOTO.test(u)))].slice(0, MAX_PHOTOS),
    facilities: [...new Set((Array.isArray(r.facilities) ? r.facilities : []).map(x => s(x, 40)).filter(Boolean))].slice(0, 30),
    capacity: Math.max(0, Math.min(100000, Math.round(+r.capacity || 0))), hours: s(r.hours, 80), showEmail: !!r.showEmail,
    insta: s(r.insta, 60).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[^A-Za-z0-9._].*$/, '').slice(0, 30),
    website: /^https?:\/\/[^\s"'<>]+$/i.test(s(r.website, 200)) ? s(r.website, 200) : '',
    ...cleanMoney(r, d),
  };
}
function cleanMoney(r, d) {
  const accs = [], seen = new Set();
  for (const a of (Array.isArray(r.accounts) && r.accounts.length ? r.accounts : d.accounts).slice(0, 20)) {
    const id = s(a.id, 20).toLowerCase().replace(/[^a-z0-9-]/g, '') || rid();
    if (seen.has(id)) continue; seen.add(id);
    accs.push({ id, name: s(a.name, 40) || 'Account', type: ACC_TYPES[a.type] ? a.type : 'other', opening: Math.round((+a.opening || 0) * 100) / 100, ...(a.closed ? { closed: true } : {}) });
  }
  const cats = (v, def) => { const L = [...new Set((Array.isArray(v) ? v : def).map(x => s(x, 40)).filter(Boolean))].slice(0, 60); return L.length ? L : def; };
  const g = r.gst || {}, budgets = {};
  for (const [k, v] of Object.entries(r.budgets || {})) if (+v > 0) budgets[s(k, 40)] = amt(v);
  return {
    accounts: accs.length ? accs : d.accounts, openingDate: dOk(r.openingDate) ? r.openingDate : '',
    incomeCats: cats(r.incomeCats, d.incomeCats), expenseCats: cats(r.expenseCats, d.expenseCats), budgets,
    gst: { on: !!g.on, gstin: s(g.gstin, 15).toUpperCase().replace(/[^0-9A-Z]/g, ''), rate: [0, 5, 12, 18, 28].includes(+g.rate) ? +g.rate : 18,
      legalName: s(g.legalName, 100), state: s(g.state, 40), sac: s(g.sac, 10).replace(/[^0-9]/g, '') || '997212' },
    invPrefix: s(r.invPrefix, 10).replace(/[^A-Za-z0-9-]/g, '') || 'INV', rcptPrefix: s(r.rcptPrefix, 10).replace(/[^A-Za-z0-9-]/g, '') || 'RCPT', invNote: sl(r.invNote, 400),
  };
}
/* Indian financial year of a date: 2026-27 runs 1 April 2026 to 31 March 2027 */
const fyOf = d => { const y = +d.slice(0, 4), m = +d.slice(5, 7); return m >= 4 ? `${y}-${String(y + 1).slice(2)}` : `${y - 1}-${String(y).slice(2)}`; };
function nextNo(data, kind, date) {
  const fy = fyOf(date), k = `${kind}${fy}`;
  data.seq = data.seq || {};
  data.seq[k] = (+data.seq[k] || 0) + 1;
  return `${kind === 'inv' ? data.settings.invPrefix : data.settings.rcptPrefix}/${fy}/${String(data.seq[k]).padStart(4, '0')}`;
}
/* where a payment went when the venue did not say: cash to the first cash account, anything else to the first other one */
const accFor = (set, method) => { const A = set.accounts.filter(a => !a.closed); return ((method === 'cash' ? A.find(a => a.type === 'cash') : A.find(a => a.type !== 'cash')) || A[0] || {}).id || 'cash'; };
/* a discount on a booking: ₹ or % off its price. total stays the amount to pay (price less discount), so everything
   that reads total is right by itself. If total was changed on its own, that total wins and the discount goes. */
function discountOf(b) {
  const x = b.disc || {}, price = amt(b.price), t = x.t === 'p' ? 'p' : 'r', v = t === 'p' ? Math.min(100, amt(x.v)) : amt(x.v);
  const off = Math.min(price, t === 'p' ? amt(price * v / 100) : v);
  return off > 0 && Math.abs(amt(price - off) - amt(b.total)) < 0.02 ? { price, disc: { t, v, amt: off } } : {};
}
function cleanBooking(b, set, old) {
  const accIds = set.accounts.map(a => a.id), was = Object.fromEntries(((old && old.payments) || []).map(x => [x.id, x]));
  const pays = (Array.isArray(b.payments) ? b.payments : []).slice(0, 200).map(x => {
    const method = METHODS.includes(x.method) ? x.method : 'cash', id = s(x.id, 12).replace(/[^a-f0-9]/g, '') || rid();
    return { id, date: dOk(x.date) ? x.date : istDay(), amount: amt(x.amount), method, kind: KINDS.includes(x.kind) ? x.kind : 'part', note: s(x.note, 120),
      acc: accIds.includes(x.acc) ? x.acc : accFor(set, method), no: (was[id] && was[id].no) || '' };
  }).filter(x => x.amount > 0);
  const inv = old && old.invoice ? old.invoice : null, iv = b.invoice || {};
  const c = b.customer || {};
  return {
    id: s(b.id, 12).replace(/[^a-f0-9]/g, '') || rid(),
    date: b.date, session: SESSIONS.includes(b.session) ? b.session : 'full',
    space: set.spaces.includes(b.space) ? b.space : set.spaces[0],
    status: STATUSES.includes(b.status) ? b.status : 'confirmed',
    holdUntil: dOk(b.holdUntil) ? b.holdUntil : '',
    customer: { name: s(c.name, 80), phone: s(c.phone, 20), email: s(c.email, 120) },
    event: s(b.event, 40), guests: Math.max(0, Math.min(100000, Math.round(+b.guests || 0))),
    total: amt(b.total), ...discountOf(b), notes: sl(b.notes, 1000), payments: pays,
    /* the GST rate is kept on the booking, so changing the rate later does not change old invoices */
    tax: inv ? +inv.rate || 0 : set.gst.on ? set.gst.rate : 0,
    bill: { gstin: s((b.bill || {}).gstin, 15).toUpperCase().replace(/[^0-9A-Z]/g, ''), address: s((b.bill || {}).address, 200), inter: !!(b.bill || {}).inter },
    ...(inv ? { invoice: { ...inv, note: iv.note != null ? sl(iv.note, 300) : inv.note || '' } } : {}),
    /* filled in by the customer on the form they were sent (booking-form.html) */
    ...(old && old.via ? { via: old.via } : {}),
    /* balance reminders sent on WhatsApp: how many, and the day of the last one */
    ...(old && old.reminded ? { reminded: old.reminded } : {}),
    /* review requests sent on WhatsApp: how many, and the day of the last one */
    ...(old && old.asked ? { asked: old.asked } : {}),
    /* the secret part of the customer's invoice link (invoice.html?v=<business>&k=<key>), made once and kept */
    ...(old && old.key ? { key: old.key } : {}),
    createdAt: s(b.createdAt, 30) || new Date().toISOString(), updatedAt: new Date().toISOString(),
  };
}
/* one entry in the books that is not a booking payment:
   income (shop rent, parking…), expense (a bill or a purchase) or transfer (between the business's own accounts).
   An income or expense can still be owed: status 'unpaid' with a due date; paying it sets status 'paid', paidOn and acc. */
function cleanTxn(x, set) {
  const type = ['income', 'expense', 'transfer'].includes(x.type) ? x.type : 'expense', accIds = set.accounts.map(a => a.id);
  const method = METHODS.includes(x.method) ? x.method : 'cash';
  const unpaid = type !== 'transfer' && x.status === 'unpaid';
  const o = {
    id: s(x.id, 12).replace(/[^a-f0-9]/g, '') || rid(), type, date: dOk(x.date) ? x.date : istDay(), amount: amt(x.amount),
    acc: accIds.includes(x.acc) ? x.acc : accFor(set, method), method,
    category: type === 'transfer' ? '' : s(x.category, 40) || 'Other', party: s(x.party, 80), note: s(x.note, 200), ref: s(x.ref, 40),
    gst: type === 'transfer' ? 0 : Math.min(amt(x.gst), amt(x.amount)),
    status: unpaid ? 'unpaid' : 'paid', due: unpaid && dOk(x.due) ? x.due : '', paidOn: unpaid ? '' : dOk(x.paidOn) ? x.paidOn : '',
  };
  /* an expense or income that belongs to one booking (the Expenses box inside the booking) */
  if (type !== 'transfer' && x.booking) { const k = s(x.booking, 12).replace(/[^a-f0-9]/g, ''); if (k) o.booking = k; }
  /* an event that is not a booking here, by its name (past functions from a venue's old records) */
  if (type === 'expense' && !o.booking && s(x.event, 80)) o.event = s(x.event, 80);
  /* the import this entry came with (adminBooks), so a whole import can be taken back */
  if (x.imp) { const k = s(x.imp, 16).replace(/[^a-f0-9]/g, ''); if (k) o.imp = k; }
  if (type === 'transfer') { o.toAcc = accIds.includes(x.toAcc) && x.toAcc !== o.acc ? x.toAcc : ''; }
  return o;
}
/* the old expense list becomes expense entries */
const fromOldExpense = (x, set) => cleanTxn({ ...x, type: 'expense', status: 'paid' }, set);

const prefix = id => `bizdata/${String(id).replace(/[^a-z0-9-]/g, '')}/`;
export async function bizRead(p) {
  const got = await newestJson(prefix(p.id));
  if (!got) return { settings: cleanSettings({}, p), bookings: [], txns: [], seq: {}, forms: [], leads: [], reviews: [], imports: [], v: 0 };
  const d = got.data, settings = cleanSettings(d.settings, p), txns = Array.isArray(d.txns) ? d.txns : [];
  if (Array.isArray(d.expenses) && d.expenses.length) txns.push(...d.expenses.map(x => fromOldExpense(x, settings)));
  return { settings, bookings: Array.isArray(d.bookings) ? d.bookings : [], txns, seq: d.seq && typeof d.seq === 'object' ? d.seq : {}, forms: Array.isArray(d.forms) ? d.forms : [], leads: Array.isArray(d.leads) ? d.leads : [], reviews: Array.isArray(d.reviews) ? d.reviews : [], imports: Array.isArray(d.imports) ? d.imports : [], v: +d.v || 0 };
}
async function bizWrite(p, data) {
  data.v = (+data.v || 0) + 1;
  /* the newest copies stay as a safety net; older ones go at every tenth save */
  await saveNewest(prefix(p.id), `${prefix(p.id)}data.json`, data, 3, data.v % 10 === 0);
  return data;
}

/* two bookings clash when they are on the same day, in the same hall, and one is a full day or both are the same session */
const clash = (a, b) => a.date === b.date && a.space === b.space && (a.session === 'full' || b.session === 'full' || a.session === b.session);
const sesName = (set, k) => k === 'full' ? 'Full day' : (set.sessions[k] || {}).label || k;
const dayName = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/* a hold past its hold-until date no longer keeps the session */
const holding = (b, today) => BLOCKS.has(b.status) && !(b.status === 'hold' && b.holdUntil && b.holdUntil < today);

/* ---------- the plan: trial, subscription, open or locked ---------- */
export function planOf(p) {
  const now = Date.now(), sub = p.sub || {};
  const trialEnd = Date.parse(`${dOk(p.trialEnd) ? p.trialEnd : istDay(Date.parse((p.since || istDay()) + 'T00:00:00+05:30') + TRIAL_DAYS * DAY)}T23:59:59+05:30`);
  const paidTill = (+sub.currentEnd || 0) * 1000;
  const mandate = ['authenticated', 'active'].includes(sub.status);                 // card or UPI autopay is set up
  const byHand = dOk(p.paidUntil) ? Date.parse(`${p.paidUntil}T23:59:59+05:30`) : 0;   // paid by UPI or cash, written down by the admin
  const must = p.planOverride === 'pay';                                              // the admin asks for the payment first: no free days
  const inTrial = !must && now <= trialEnd;
  let state;
  if (p.planOverride === 'free') state = 'free';                                      // the owner gives this account away
  else if (inTrial) state = 'trial';
  else if (mandate || paidTill > now || byHand > now) state = 'active';
  else if (sub.status === 'pending' || (paidTill && now < paidTill + GRACE) || (byHand && now < byHand + GRACE)) state = 'due';
  else state = 'locked';
  return {
    state, open: state !== 'locked', must, paidUntil: byHand ? p.paidUntil : '', trialEnd: istDay(trialEnd), daysLeft: Math.max(0, Math.ceil((trialEnd - now) / DAY)),
    fee: BIZ_FEE, cardsPerMonth: Math.max(0, Math.round(+p.cardsPerMonth || 0)),
    sub: sub.id ? { status: sub.status || '', paidTill: paidTill ? istDay(paidTill) : '', nextCharge: sub.chargeAt ? istDay(sub.chargeAt * 1000) : '', cancelAtEnd: !!sub.cancelAtEnd } : null,
    canPay: !!(ENV.rzpId && ENV.rzpSecret),
  };
}
/* Save the Date cards made this month (India time) from the business's own account, included in the plan */
/* (codes made for customers this month count too, used or not, until they are cancelled) */
export async function cardsUsed(p, ledger, codes) {
  const month = istDay().slice(0, 7), L = ledger || await ledgerOf(p.id), C = codes || await bizCodes(p);
  return L.filter(e => e.free && String(e.tpl || '').startsWith('std-') && istDay(Date.parse(e.at)).slice(0, 7) === month).length
    + C.filter(c => String(c.issued || '').slice(0, 7) === month).length;
}

/* ---------- Save the Date codes for a confirmed booking's customer ----------
   One code per booking, in Blob admin/bizcodes: 100% off, one use, any Save the Date design (tpl std-*), valid until the
   event day. The customer gets a link (choose.html?code=…); theme.js keeps the code and the designer fills it in.
   When it is used, pushCodeSale (in _lib.js) calls bizCodeUsed, which records the card's address and tells the business. */
export async function bizCodes(p) {
  const all = await readStore('bizcodes', {});
  return Object.entries(all).filter(([, c]) => c.biz === p.id).map(([code, c]) => ({ code, ...c }));
}
const SAFE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode(set, taken) {
  const word = String(set.venueName || 'VENUE').toUpperCase().normalize('NFKD').replace(/[^A-Z0-9 ]/g, '').split(/\s+/).filter(w => !['THE', 'AL', 'EL'].includes(w))[0] || 'VENUE';
  for (let i = 0; i < 20; i++) {
    const c = `${word.slice(0, 8)}-${Array.from({ length: 5 }, () => SAFE[crypto.randomInt(SAFE.length)]).join('')}`;
    if (!taken[c]) return c;
  }
  return `STD-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
}
async function revokeCodes(p, bookingIds) {
  const all = await readStore('bizcodes', {});
  let n = 0;
  for (const [k, c] of Object.entries(all)) if (c.biz === p.id && bookingIds.includes(c.booking) && !c.used) { delete all[k]; n++; }
  if (n) await writeStore('bizcodes', all);
  return n;
}
export async function bizCodeUsed(code, slug) {
  const all = await readStore('bizcodes', {}), c = all[code];
  if (!c || c.used) return;
  c.used = { slug, at: new Date().toISOString() };
  await writeStore('bizcodes', all);
  const { notifyPartner } = await import('./_push.js');
  await notifyPartner(c.biz, { title: `${c.customer || 'Your customer'} made their Save the Date`, body: `${slug}.${ENV.domain}`, url: '/business.html#cards', tag: `code-${slug}` }).catch(() => {});
}

/* ---------- Razorpay subscription ---------- */
async function planId() {
  if (process.env.RAZORPAY_BIZ_PLAN) return process.env.RAZORPAY_BIZ_PLAN;
  const have = await readStore('bizplan', {});
  if (have.id && +have.amount === BIZ_FEE) return have.id;
  const r = await rzp('plans', { method: 'POST', body: JSON.stringify({ period: 'monthly', interval: 1, item: { name: 'Inshallah Invites Business', amount: BIZ_FEE * 100, currency: 'INR', description: 'Monthly plan for venues and event teams' }, notes: { kind: 'business' } }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.id) { console.error('plan', r.status, JSON.stringify(j).slice(0, 300)); throw new Error('Monthly payments are not ready yet. Please contact us.'); }
  await writeStore('bizplan', { id: j.id, amount: BIZ_FEE, at: new Date().toISOString() });
  return j.id;
}
async function savePartner(id, fn) {
  const all = await readStore('partners', []), me = all.find(x => x.id === id);
  if (!me) return null;
  fn(me); await writeStore('partners', all); return me;
}
const subFields = e => ({ id: e.id, status: e.status, currentEnd: e.current_end || 0, chargeAt: e.charge_at || 0, at: new Date().toISOString() });
/* ask Razorpay for the subscription's state (also used when the dashboard opens, so a missed webhook does no harm) */
export async function refreshSub(p, force) {
  const sub = p.sub || {};
  if (!sub.id || !ENV.rzpId || !ENV.rzpSecret) return p;
  if (!force && sub.at && Date.now() - Date.parse(sub.at) < 6 * 3600e3) return p;
  try {
    const r = await rzp(`subscriptions/${encodeURIComponent(sub.id)}`);
    if (!r.ok) return p;
    const e = await r.json(), f = subFields(e);
    const me = await savePartner(p.id, x => { x.sub = { ...(x.sub || {}), ...f, cancelAtEnd: (x.sub || {}).cancelAtEnd && e.status === 'active' }; });
    return me || p;
  } catch { return p; }
}
/* the webhook (api/webhook.js) passes subscription.* events here */
export async function subscriptionEvent(ev) {
  const e = ev && ev.payload && ev.payload.subscription && ev.payload.subscription.entity;
  const pid = e && e.notes && e.notes.pid;
  if (!e || !pid) return { ignored: true };
  const me = await savePartner(String(pid), x => {
    if (x.sub && x.sub.id && x.sub.id !== e.id && ['active', 'authenticated'].includes(x.sub.status) && !['active', 'authenticated'].includes(e.status)) return;   // an old one ending does not undo a newer one
    x.sub = { ...(x.sub || {}), ...subFields(e), cancelAtEnd: (x.sub || {}).cancelAtEnd && e.status === 'active' };
  });
  if (me && ['subscription.halted', 'subscription.pending'].includes(ev.event)) {
    const { notifyPartner } = await import('./_push.js');
    await notifyPartner(me.id, { title: 'Your monthly payment did not go through', body: 'Please check your card or UPI autopay so your calendar stays open.', url: me.kind === 'stay' ? '/lodge.html#settings' : '/business.html#settings', tag: 'sub-due' }).catch(() => {});
  }
  return { ok: !!me };
}

/* ---------- the admin's payment choices for a business (control.html, Business plan card) ----------
   mode: '' free first month, then pay; 'pay' payment needed now; 'free' never pays. A payment taken by UPI, cash or bank is
   written down here (planPays, newest last) and moves paidUntil on by its months; only the newest one can be taken back. */
const PAY_BY = ['UPI', 'Cash', 'Bank transfer', 'Card', 'Other'];
const addMonths = (day, n) => {
  const [y, m, d] = day.split('-').map(Number), last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10);
};
export async function adminPlan(id, body) {
  const bad = m => Object.assign(new Error(m), { code: 400 }), today = istDay();
  const me = await savePartner(id, p => {
    if (p.kind !== 'business' && p.kind !== 'stay') throw bad('This account has no monthly plan.');
    if (body.do === 'mode') { if (!['', 'pay', 'free'].includes(body.mode)) throw bad('Choose how they pay.'); p.planOverride = body.mode; return; }
    const L = p.planPays = Array.isArray(p.planPays) ? p.planPays : [];
    if (body.do === 'paid') {
      const amount = Math.round(+body.amount || 0), months = Math.round(+body.months || 0);
      if (amount < 1 || amount > 1000000) throw bad('Please write the amount they paid.');
      if (months < 1 || months > 24) throw bad('Choose 1 to 24 months.');
      const date = dOk(body.date) && body.date <= today ? body.date : today, plan = planOf(p);
      /* it starts after what is already free or paid, so they never lose days */
      const from = [today, dOk(p.paidUntil) ? p.paidUntil : '', plan.state === 'trial' ? plan.trialEnd : ''].sort().pop();
      const until = addMonths(from, months);
      L.push({ date, amount, months, by: PAY_BY.includes(body.by) ? body.by : 'Other', until, was: p.paidUntil || '' });
      p.paidUntil = until; return;
    }
    if (body.do === 'undo') { const x = L.pop(); if (!x) throw bad('There is no payment to take back.'); p.paidUntil = x.was || ''; return; }
    throw bad('Unknown action.');
  });
  if (!me) throw Object.assign(new Error('No such business.'), { code: 404 });
  return me;
}

/* ---------- made by themselves when a booking is confirmed ---------- */
function makeInvoice(d, b, date) {
  b.invoice = { no: nextNo(d, 'inv', date), date, rate: d.settings.gst.on ? d.settings.gst.rate : 0, gst: !!d.settings.gst.on, total: +b.total, inter: !!(b.bill || {}).inter, note: '', ...(b.disc ? { disc: b.disc } : {}) };
  b.tax = b.invoice.rate;
}
function autoInvoice(d, b, today) {
  if (b.invoice) return { invoice: true };
  if (!(+b.total > 0)) return { invoice: false, invoiceWhy: 'Add the total amount to make the invoice.' };
  makeInvoice(d, b, today); return { invoice: true };
}
/* the customer's free Save the Date code, if the plan still has cards this month (the same rules as biz.code) */
async function autoCode(p, d, b, today) {
  const codes = await bizCodes(p), have = codes.find(c => c.booking === b.id);
  if (have) return { code: have.code };
  const plan = planOf(p);
  if (b.date < today) return { codeWhy: 'The event date has passed, so no Save the Date code was made.' };
  if (!plan.cardsPerMonth) return { codeWhy: '' };
  if (await cardsUsed(p, null, codes) >= plan.cardsPerMonth) return { codeWhy: `All ${plan.cardsPerMonth} Save the Date cards in your plan are used this month, so no code was made.` };
  const all = await readStore('bizcodes', {}), code = newCode(d.settings, all);
  all[code] = { pct: 100, max: 1, tpl: ['std-*'], until: b.date, biz: p.id, partner: p.id, booking: b.id, customer: b.customer.name, from: d.settings.venueName, issued: today, note: `Save the Date for ${b.customer.name}, ${b.date}`, auto: true };
  await writeStore('bizcodes', all);
  return { code };
}

/* ---------- the event a venue's Save the Date code belongs to (read by api/quote.js for the designer) ----------
   Only what goes on the card: the date, the session's times, the venue's name, address, city and map link. */
export async function bizEvent(bizId, bookingId) {
  const p = (await readStore('partners', [])).find(x => x.id === bizId);
  if (!p || p.kind !== 'business') return null;
  const d = await bizRead(p), b = d.bookings.find(x => x.id === bookingId);
  if (!b || b.status !== 'confirmed') return null;
  const S = d.settings, se = S.sessions, t = b.session === 'full' ? { from: se.am.from, to: se.pm.to } : se[b.session] || {};
  return { date: b.date, from: t.from || '', to: t.to || '', venue: S.venueName, address: S.address || '', city: S.city || '', map: S.mapUrl || '' };
}

/* ---------- the customer's invoice (invoice.html?v=<business>&k=<key>), no sign-in ----------
   Only the booking with that secret key, and only what its invoice shows. */
export async function publicInvoice(req, res) {
  const q = req.query || {}, id = String(q.v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40), key = String(q.k || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const nope = () => send(res, 404, { error: 'This invoice is not available. Please ask the venue for a new link.' });
  if (!id || key.length < 12) return nope();
  const p = (await readStore('partners', [])).find(x => x.id === id);
  if (!p || p.kind !== 'business' || p.status === 'ended') return nope();
  const d = await bizRead(p), b = d.bookings.find(x => x.key && x.key === key);
  if (!b || !b.invoice || b.status === 'cancelled') return nope();
  const S = d.settings;
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  return send(res, 200, {
    settings: { venueName: S.venueName, address: S.address, city: S.city, phone: S.phone, email: S.email, invNote: S.invNote || '', spaces: S.spaces, sessions: S.sessions,
      gst: { on: !!S.gst.on, gstin: S.gst.gstin, legalName: S.gst.legalName, state: S.gst.state, sac: S.gst.sac } },
    booking: { customer: { name: b.customer.name, phone: b.customer.phone }, event: b.event, date: b.date, session: b.session, space: b.space, guests: b.guests,
      total: b.total, tax: b.tax, bill: b.bill, invoice: b.invoice, payments: b.payments.map(x => ({ date: x.date, amount: x.amount, kind: x.kind })) },
  });
}

/* ---------- booking forms the customer fills in (booking-form.html?v=<business>&k=<key>), no sign-in ----------
   The business makes a form (biz.form); it is kept in its data as forms: [{ key, name, phone, date, session, space, at }] and works
   once, for FORM_DAYS days. What the customer sends is written on its own to Blob bizinbox/<id>/<key>.json, never into the
   business's data, so it cannot overwrite something being saved there. takeInbox() turns it into an enquiry when the dashboard loads. */
export const FORM_DAYS = 30;
const formOpen = (f, today) => String(f.at || '').slice(0, 10) >= istDay(Date.parse(today + 'T12:00:00+05:30') - FORM_DAYS * DAY);
const inbox = id => `bizinbox/${String(id).replace(/[^a-z0-9-]/g, '')}/`;
const takenOf = (d, today) => { const S = d.settings, last = istDay(Date.now() + 730 * DAY);
  return d.bookings.filter(b => b.date >= today && b.date <= last && holding(b, today))
    .map(b => [b.date, S.spaces.indexOf(b.space), b.session, b.status === 'confirmed' || b.status === 'blocked' || !S.showHolds ? 'b' : 'h']); };
export async function takeInbox(p) {
  let blobs = [];
  try { blobs = await boxList(inbox(p.id)); } catch (e) { console.error('inbox', p.id, String(e.message || e).slice(0, 200)); }
  const d = await bizRead(p);
  if (!blobs.length) return d;
  const done = [];
  for (const x of blobs) {
    try {
      const r = await fetch(x.url, { cache: 'no-store' });
      if (!r.ok) continue;
      const f = await r.json(), b = f.booking;
      if (f.review) { if (!d.reviews.some(y => y.booking === f.review.booking)) d.reviews = [f.review, ...d.reviews].slice(0, 2000); done.push(x.url); continue; }
      if (f.lead) { if (!d.leads.some(y => y.id === f.lead.id)) d.leads = [f.lead, ...d.leads].slice(0, 2000); done.push(x.url); continue; }
      if (!d.bookings.some(y => y.id === b.id)) d.bookings = [b, ...d.bookings].slice(0, 6000);
      d.forms = d.forms.filter(y => y.key !== f.key);
      done.push(x.url);
    } catch (e) { console.error('inbox item', p.id, String(e.message || e).slice(0, 200)); }
  }
  /* the copies in the inbox go only after the booking is safely saved */
  if (done.length) { await bizWrite(p, d); await del(done).catch(() => {}); }
  return d;
}
export async function publicForm(req, res) {
  const post = req.method === 'POST', q = post ? req.body || {} : req.query || {};
  const id = String(q.v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40), key = String(q.k || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const nope = () => send(res, 404, { error: 'It has already been sent, or the link has ended. If you still need it, please ask the venue for a new link.' });
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  if (!id || key.length < 12) return nope();
  const p = (await readStore('partners', [])).find(x => x.id === id);
  if (!p || p.kind !== 'business' || !p.loginOn || p.status === 'ended' || !planOf(p).open) return nope();
  const today = istDay(), d = await bizRead(p), S = d.settings, f = d.forms.find(x => x.key === key);
  if (!f || !formOpen(f, today)) return nope();
  const path = `${inbox(id)}${key}.json`, sent = (await list({ prefix: path })).blobs.length > 0;
  const head = { name: S.venueName, type: BIZ_TYPES[S.bizType], city: S.city, address: S.address, phone: S.custPhone || S.phone };
  if (sent) return post ? send(res, 409, { error: 'You have already sent this form.' }) : send(res, 200, { ...head, sent: true });
  if (!post) return send(res, 200, { ...head, spaces: S.spaces, sessions: S.sessions, eventTypes: S.eventTypes, today, taken: takenOf(d, today),
    form: { name: f.name, phone: f.phone, date: f.date, session: f.session, space: f.space } });
  const raw = q.booking || {}, c = raw.customer || {}, date = f.date || raw.date;
  if (!s(c.name, 80)) return send(res, 400, { error: 'Please add your name.' });
  if (s(c.phone, 20).replace(/\D/g, '').length < 7) return send(res, 400, { error: 'Please add your phone number.' });
  if (!dOk(date) || date < today || date > istDay(Date.now() + 730 * DAY)) return send(res, 400, { error: 'Please choose a date.' });
  /* only what a customer may set; the money and the status stay with the business */
  const b = cleanBooking({ date, session: f.date ? f.session : raw.session, space: f.space || raw.space, status: 'enquiry', customer: c, event: raw.event, guests: raw.guests, notes: raw.notes }, S);
  b.via = 'form';
  if (d.bookings.some(x => holding(x, today) && clash(x, b))) return send(res, 409, { error: f.date ? 'This date has just been taken. Please ask the venue for another one.' : 'That session is already taken. Please choose another date or session.' });
  try { await put(path, JSON.stringify({ key, booking: b }), { access: 'public', addRandomSuffix: false, contentType: 'application/json' }); await boxFull(inbox(id)); }
  catch (e) { console.error('form', id, String(e.message || e).slice(0, 200)); return send(res, 500, { error: 'Could not send the form just now. Please try again.' }); }
  const { notifyPartner } = await import('./_push.js');
  await notifyPartner(id, { title: `${b.customer.name} filled in your booking form`, body: `${b.event || 'Booking'} · ${dayName(b.date)} · ${sesName(S, b.session)}`, url: '/business.html#bookings', tag: `form-${b.id}` }).catch(() => {});
  return send(res, 200, { ok: true });
}

/* ---------- a quote or a question from the customer page (venue.html), no sign-in ----------
   Written to the same inbox as the booking forms; it becomes a lead: { id, at, kind: quote|question, name, phone, email, event, date,
   session, space, guests, msg, status: new|quoted|done|booked, quote } when the dashboard loads. */
const askSeen = new Map();
export async function askTooMany(ip) {
  const hour = Math.floor(Date.now() / 3600e3), k = `ask:${crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24)}:${hour}`;
  if (redisOn()) { try { const [n] = await redis([['INCR', k], ['EXPIRE', k, 3700]]); return +n > 8; } catch { /* count here instead */ } }
  if (askSeen.size > 5000) askSeen.clear();
  askSeen.set(k, (askSeen.get(k) || 0) + 1); return askSeen.get(k) > 8;
}
export async function publicAsk(req, res) {
  const q = req.body || {}, r = q.ask || {}, id = String(q.v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  res.setHeader('Cache-Control', 'private, no-store');
  if (r.web) return send(res, 200, { ok: true });                    // a hidden field people never see; only robots fill it in
  const p = id && (await readStore('partners', [])).find(x => x.id === id);
  if (!p || p.kind !== 'business' || !p.loginOn || p.status === 'ended' || !planOf(p).open) return send(res, 404, { error: 'This page is not taking messages just now.' });
  if (!s(r.name, 80)) return send(res, 400, { error: 'Please add your name.' });
  if (s(r.phone, 20).replace(/\D/g, '').length < 7) return send(res, 400, { error: 'Please add your phone number.' });
  const kind = r.kind === 'question' ? 'question' : 'quote', today = istDay();
  if (kind === 'question' && !sl(r.msg, 1000)) return send(res, 400, { error: 'Please write your question.' });
  const S = (await bizRead(p)).settings;
  if (!S.publicOn) return send(res, 404, { error: 'This page is not taking messages just now.' });
  if (await askTooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'none')) return send(res, 429, { error: 'You have sent several messages already. Please call or use WhatsApp.' });
  if ((await list({ prefix: `${inbox(id)}ask-` })).blobs.length >= 200) return send(res, 429, { error: 'Please call or use WhatsApp just now.' });
  const date = dOk(r.date) && r.date >= today && r.date <= istDay(Date.now() + 730 * DAY) ? r.date : '';
  const lead = { id: rid(), at: new Date().toISOString(), kind, name: s(r.name, 80), phone: s(r.phone, 20), email: s(r.email, 120), event: kind === 'quote' ? s(r.event, 40) : '',
    date, session: date && SESSIONS.includes(r.session) ? r.session : '', space: S.spaces.includes(r.space) ? r.space : '',
    guests: Math.max(0, Math.min(100000, Math.round(+r.guests || 0))), msg: sl(r.msg, 1000), status: 'new' };
  try { await put(`${inbox(id)}ask-${lead.id}.json`, JSON.stringify({ lead }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }); await boxFull(inbox(id)); }
  catch (e) { console.error('ask', id, String(e.message || e).slice(0, 200)); return send(res, 500, { error: 'Could not send just now. Please try again.' }); }
  const { notifyPartner } = await import('./_push.js');
  await notifyPartner(id, { title: kind === 'quote' ? `${lead.name} asks for a quote` : `${lead.name} has a question`, body: [lead.event, date && dayName(date), lead.msg].filter(Boolean).join(' · ').slice(0, 120), url: '/business.html#leads', tag: `ask-${lead.id}` }).catch(() => {});
  return send(res, 200, { ok: true });
}

/* ---------- wedding services asking to join (join.html), no sign-in ----------
   Each form is written on its own to joinbox/<id>-*.json; the admin panel's Collaborators tab reads them in (takeJoins) and keeps them
   in the store `joins`: { id, at, service, other, name, contact, phone, email, city, insta, website, about, status: new|invited|declined, pid }. */
export const SERVICES = { photo: 'Photographer', video: 'Videographer', food: 'Catering', makeup: 'Makeup artist', mehndi: 'Mehndi artist', decor: 'Stage and decoration', cars: 'Cars and travel', dress: 'Wedding clothes', planner: 'Event planner', sound: 'Sound and lights', hall: 'Hall or auditorium', lodge: 'Lodge or rooms', other: 'Other' };
/* a lodge owner's form (join-lodge.html) also says what they have: { kinds: [lodge, apartment...], props, units } */
const LODGE_KINDS = ['lodge', 'hotel', 'apartment', 'homestay', 'villa', 'hostel', 'rental', 'other'];
export async function publicJoin(req, res) {
  const r = (req.body || {}).join || {};
  res.setHeader('Cache-Control', 'private, no-store');
  if (r.web) return send(res, 200, { ok: true });                    // the hidden field only robots fill in
  const service = Object.hasOwn(SERVICES, String(r.service)) ? String(r.service) : '';
  if (!service) return send(res, 400, { error: 'Please choose your service.' });
  if (service === 'other' && !s(r.other, 40)) return send(res, 400, { error: 'Please write what your service is.' });
  if (!s(r.name, 80)) return send(res, 400, { error: 'Please add your business name.' });
  if (s(r.phone, 20).replace(/\D/g, '').length < 7) return send(res, 400, { error: 'Please add your WhatsApp number.' });
  if (!s(r.city, 60)) return send(res, 400, { error: 'Please add your town.' });
  if (await askTooMany(String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'none')) return send(res, 429, { error: 'Several forms were sent from here already. Please try again in an hour.' });
  let website = s(r.website, 200); if (website && !/^https?:\/\//i.test(website)) website = 'https://' + website;
  try { const u = new URL(website); website = /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : ''; } catch { website = ''; }
  const join = { id: rid(), at: new Date().toISOString(), service, other: service === 'other' ? s(r.other, 40) : '', name: s(r.name, 80), contact: s(r.contact, 80), phone: /^[6-9]\d{9}$/.test(s(r.phone, 20).replace(/\D/g, '')) ? '+91 ' + s(r.phone, 20).replace(/\D/g, '') : s(r.phone, 20), email: s(r.email, 120), city: s(r.city, 60),
    insta: s(r.insta, 200).replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').split(/[/?#]/)[0].replace(/[^A-Za-z0-9._]/g, '').slice(0, 30), website, about: sl(r.about, 600), status: 'new',
    ...(service === 'lodge' ? { kinds: LODGE_KINDS.filter(k => Array.isArray(r.kinds) && r.kinds.includes(k)), props: Math.max(1, Math.min(500, Math.round(+r.props || 1))), units: Math.max(0, Math.min(20000, Math.round(+r.units || 0))) } : {}) };
  try {
    if ((await list({ prefix: 'joinbox/' })).blobs.length >= 300) return send(res, 429, { error: 'We have many forms to read just now. Please try again tomorrow.' });
    await put(`joinbox/${join.id}.json`, JSON.stringify({ join }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }); await boxFull('joinbox/');
  } catch (e) { console.error('join', String(e.message || e).slice(0, 200)); return send(res, 500, { error: 'Could not send just now. Please try again.' }); }
  const { notifyAdmin } = await import('./_push.js');
  await notifyAdmin({ title: `${join.name} wants to join`, body: [join.other || SERVICES[service], join.city].join(' · '), url: '/control.html#requests', tag: `join-${join.id}` }).catch(() => {});
  return send(res, 200, { ok: true });
}
export async function takeJoins() {
  const all = await readStore('joins', []), blobs = await boxList('joinbox/');
  if (!blobs.length) return all;
  const got = await Promise.all(blobs.map(b => fetch(b.url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)));
  const read = blobs.filter((b, i) => got[i] && got[i].join);
  for (const x of got) if (x && x.join && !all.some(y => y.id === x.join.id)) all.push(x.join);
  all.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const kept = [...all.filter(x => x.status === 'new'), ...all.filter(x => x.status !== 'new').slice(0, 1000)];
  await writeStore('joins', kept);
  if (read.length) await del(read.map(b => b.url)).catch(() => {});
  return kept;
}

/* ---------- reviews on the customer page ----------
   Only a customer with a confirmed booking can write one, once, from the day of the event, on the link the venue sends:
   venue.html?v=<business>&r=<the booking's key>. Kept as reviews: { id, booking, name, event, date, stars, text, at, reply, replyAt, hidden }.
   It is written to the inbox like the forms, shows on the page at once, and joins the business's data when the dashboard loads.
   The venue can answer a review but not remove it; only the admin can hide one. */
async function reviewsOf(p, d) {
  const out = [...d.reviews];
  try {
    const blobs = await boxList(`${inbox(p.id)}rev-`);
    for (const x of await Promise.all(blobs.slice(0, 100).map(b => fetch(b.url, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)))) if (x && x.review && !out.some(y => y.booking === x.review.booking)) out.push(x.review);
  } catch (e) { console.error('reviews', p.id, String(e.message || e).slice(0, 200)); }
  return out.sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
export async function publicReview(req, res) {
  const post = req.method === 'POST', q = post ? req.body || {} : req.query || {};
  const id = String(q.v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40), key = String(q.k || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
  const nope = () => send(res, 404, { error: 'This review link is not working. Please ask the venue for a new one.' });
  res.setHeader('Cache-Control', 'private, no-store');
  if (!id || key.length < 12) return nope();
  const p = (await readStore('partners', [])).find(x => x.id === id);
  if (!p || p.kind !== 'business' || !p.loginOn || p.status === 'ended' || !planOf(p).open) return nope();
  const d = await bizRead(p), b = d.bookings.find(x => x.key && x.key === key), today = istDay();
  if (!b || b.status !== 'confirmed' || !d.settings.publicOn) return nope();
  const path = `${inbox(id)}rev-${b.id}.json`, sent = d.reviews.some(x => x.booking === b.id) || (await list({ prefix: path })).blobs.length > 0;
  if (!post) return send(res, 200, { name: b.customer.name, event: b.event, date: b.date, sent, early: b.date > today });
  if (sent) return send(res, 409, { error: 'You have already sent your review. Thank you!' });
  if (b.date > today) return send(res, 400, { error: 'You can write your review from the day of the event.' });
  const r = q.review || {}, stars = Math.round(+r.stars || 0);
  if (stars < 1 || stars > 5) return send(res, 400, { error: 'Please choose the stars.' });
  if (!s(r.name, 60)) return send(res, 400, { error: 'Please add your name.' });
  const review = { id: rid(), booking: b.id, name: s(r.name, 60), event: b.event, date: b.date, stars, text: sl(r.text, 1000), at: new Date().toISOString(), reply: '', replyAt: '', hidden: false };
  try { await put(path, JSON.stringify({ review }), { access: 'public', addRandomSuffix: false, contentType: 'application/json' }); await boxFull(inbox(id), `${inbox(id)}rev-`); }
  catch (e) { console.error('review', id, String(e.message || e).slice(0, 200)); return send(res, 500, { error: 'Could not send your review just now. Please try again.' }); }
  const { notifyPartner } = await import('./_push.js');
  await notifyPartner(id, { title: `${review.name} gave you ${stars} star${stars > 1 ? 's' : ''}`, body: review.text.slice(0, 120) || review.event || 'New review', url: '/business.html#page', tag: `rev-${review.id}` }).catch(() => {});
  return send(res, 200, { ok: true });
}

/* ---------- public availability (venue.html), no sign-in ---------- */
export async function publicAvail(req, res) {
  const id = String((req.query || {}).v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  const p = id && (await readStore('partners', [])).find(x => x.id === id);
  const plan = p && planOf(p);
  if (!p || p.kind !== 'business' || !p.loginOn || p.status === 'ended' || !plan.open) return send(res, 404, { error: 'This calendar is not available.' });
  const d = await bizRead(p);
  if (!d.settings.publicOn) return send(res, 404, { error: 'This calendar is not shared.' });
  const today = istDay(), S = d.settings, taken = takenOf(d, today), R = (await reviewsOf(p, d)).filter(x => !x.hidden);
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return send(res, 200, {
    name: S.venueName, type: BIZ_TYPES[S.bizType], city: S.city, address: S.address, about: S.about,
    phone: S.custPhone || S.phone, email: S.showEmail ? S.email : '', map: S.mapUrl, hours: S.hours, insta: S.insta, website: S.website,
    photos: S.photos, facilities: S.facilities, capacity: S.capacity, eventTypes: S.eventTypes,
    spaces: S.spaces, sessions: S.sessions, today, taken, logo: S.logo, tagline: S.tagline,
    /* the month of the event, never the day; the newest 100, with the average of all of them */
    rating: { n: R.length, avg: R.length ? Math.round(R.reduce((t, x) => t + x.stars, 0) / R.length * 10) / 10 : 0, by: [5, 4, 3, 2, 1].map(k => R.filter(x => x.stars === k).length) },
    reviews: R.slice(0, 100).map(x => ({ id: x.id, name: x.name, event: x.event, month: String(x.date).slice(0, 7), stars: x.stars, text: x.text, at: String(x.at).slice(0, 10), reply: x.reply || '' })),
  });
}

/* ---------- Find a venue (venues.html), no sign-in ----------
   Every venue whose customer page is on and who did not switch the list off: what its own page shows already, in short, with its
   taken sessions for a year, so the page can search by date by itself. Where the customer is never comes here. */
const LISTED = new Set(['venue', 'auditorium', 'convention', 'banquet', 'other']);
const geoSeen = new Map();
export async function publicVenues(req, res) {
  const P = (await readStore('partners', [])).filter(p => p.kind === 'business' && p.loginOn && p.status !== 'ended' && planOf(p).open), today = istDay(), last = istDay(Date.now() + 366 * DAY), out = [];
  const one = async p => {
    const d = await bizRead(p), S = d.settings;
    if (!S.publicOn || !S.listed || !LISTED.has(S.bizType)) return;
    /* a venue that had its map link before this list existed */
    if (!S.geo && S.mapUrl) { if (!geoSeen.has(S.mapUrl)) geoSeen.set(S.mapUrl, await geoOf(S.mapUrl)); S.geo = geoSeen.get(S.mapUrl); }
    const R = d.reviews.filter(x => !x.hidden);
    out.push({ id: p.id, name: S.venueName, type: BIZ_TYPES[S.bizType], city: S.city, address: S.address, tagline: S.tagline, photo: S.photos[0] || '', logo: S.logo, capacity: S.capacity,
      geo: S.geo ? [S.geo.lat, S.geo.lng] : null, halls: S.spaces.length, am: S.sessions.am.label, pm: S.sessions.pm.label,
      rating: R.length ? [Math.round(R.reduce((t, x) => t + x.stars, 0) / R.length * 10) / 10, R.length] : null, taken: takenOf(d, today).filter(x => x[0] <= last) });
  };
  for (let i = 0; i < P.length; i += 12) await Promise.all(P.slice(i, i + 12).map(p => one(p).catch(e => console.error('venues', p.id, String(e.message || e).slice(0, 200)))));
  out.sort((a, b) => a.name.localeCompare(b.name));
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=600');
  return send(res, 200, { today, last, venues: out });
}

/* ---------- the customer page, edited by the admin (control.html, Collaborators, Open, Customer page) ---------- */
/* a Google Maps link, also picked out of the text the Maps app shares ("Name https://maps.app.goo.gl/...") */
export function mapLink(v) {
  const m = String(v || '').match(/https?:\/\/[^\s"'<>]+/i);
  if (!m || m[0].length > 1000) return '';
  try {
    const u = new URL(m[0]), h = u.hostname.toLowerCase();
    const google = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h) && u.pathname.startsWith('/maps') || /^maps\.google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(h) || h === 'maps.app.goo.gl' || (h === 'goo.gl' && u.pathname.startsWith('/maps'));
    return google ? m[0].replace(/^http:/i, 'https:') : '';
  } catch { return ''; }
}
export const pageOf = (p, d) => {
  const S = d.settings;
  return { logo: S.logo, tagline: S.tagline, reviews: d.reviews.map(x => ({ id: x.id, name: x.name, event: x.event, date: x.date, stars: x.stars, text: x.text, at: x.at, reply: x.reply, hidden: !!x.hidden })),
    venueName: S.venueName, bizType: S.bizType, city: S.city, address: S.address, mapUrl: S.mapUrl, phone: S.custPhone || S.phone, email: S.email, showEmail: S.showEmail, about: S.about,
    capacity: S.capacity, hours: S.hours, facilities: S.facilities, insta: S.insta, website: S.website, photos: S.photos, publicOn: S.publicOn, listed: S.listed, geo: S.geo,
    open: !!(p.loginOn && p.status !== 'ended' && planOf(p).open) };
};
export async function adminPage(p, a, body) {
  const bad = (error, code = 400) => { const e = new Error(error); e.code = code; throw e; };
  const d = a === 'partner.page.review' ? await takeInbox(p) : await bizRead(p), S = d.settings;
  if (a === 'partner.page.review') {
    const x = d.reviews.find(y => y.id === String(body.review || ''));
    if (!x) bad('That review is not there any more.', 404);
    x.hidden = !!body.hidden;
  } else if (a === 'partner.page.logo') { await setLogo(p, d, body.data, bad); return pageOf(p, d); }
  else if (a === 'partner.page.photo') S.photos = [...S.photos, await savePhoto(p, S, body.data, bad)];
  else if (a === 'partner.page.photo.del') {
    const u = String(body.url || '');
    if (!S.photos.includes(u)) bad('That picture is not there any more.', 404);
    S.photos = S.photos.filter(x => x !== u);
    await bizWrite(p, d); await del(u).catch(() => {}); return pageOf(p, d);
  } else if (a === 'partner.page.first') {
    const u = String(body.url || '');
    if (!S.photos.includes(u)) bad('That picture is not there any more.', 404);
    S.photos = [u, ...S.photos.filter(x => x !== u)];
  } else {
    const r = body.page && typeof body.page === 'object' ? body.page : {}, set = {};
    for (const k of ['venueName', 'tagline', 'bizType', 'city', 'address', 'email', 'showEmail', 'about', 'capacity', 'hours', 'facilities', 'insta', 'website', 'publicOn', 'listed']) if (r[k] !== undefined) set[k] = r[k];
    if (r.venueName !== undefined && !s(r.venueName, 80)) bad('Add the name shown to customers.');
    if (r.mapUrl !== undefined && r.mapUrl !== S.mapUrl) {
      set.mapUrl = mapLink(r.mapUrl);
      if (String(r.mapUrl || '').trim() && !set.mapUrl) bad('That is not a Google Maps link. In Google Maps open the place, tap Share and copy the link.');
    }
    if (String(r.website || '').trim() && !/^https?:\/\/[^\s"'<>]+$/i.test(s(r.website, 200))) bad('The website should start with https://');
    /* the page shows the customer number when the venue has set one, otherwise its own phone */
    if (r.phone !== undefined) set[S.custPhone ? 'custPhone' : 'phone'] = r.phone;
    d.settings = cleanSettings({ ...S, ...set }, p);
    await placeVenue(d.settings, S, r);
  }
  await bizWrite(p, d);
  return pageOf(p, d);
}
/* the logo or profile picture: data is a JPEG, or empty to take it away; the old one goes after the new one is saved */
async function setLogo(p, d, data, bad) {
  const old = d.settings.logo;
  d.settings.logo = data ? await saveJpg(p, data, bad) : '';
  await bizWrite(p, d);
  if (old) await del(old).catch(() => {});
}
async function savePhoto(p, S, data, bad) {
  if (S.photos.length >= MAX_PHOTOS) bad(`There can be ${MAX_PHOTOS} pictures. Remove one first.`);
  return saveJpg(p, data, bad);
}
export async function saveJpg(p, data, bad) {
  const buf = Buffer.from(String(data || '').replace(/^data:image\/jpeg;base64,/, ''), 'base64');
  if (buf.length < 1000 || buf.length > 3 * 1024 * 1024 || buf[0] !== 0xff || buf[1] !== 0xd8) bad('That picture could not be read. Please try another one.');
  return (await put(`bizphotos/${p.id}/${rid()}.jpg`, buf, { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg', cacheControlMaxAge: 31536000 })).url;
}

/* ---------- a venue's accounts, kept by the admin (control.html, books.js) ----------
   For bringing a new venue's past records in, and for adding entries on its behalf. The entries are ordinary
   txns, so the venue sees and can change them in its own Accounts. */
export const booksOf = d => ({
  accounts: d.settings.accounts, openingDate: d.settings.openingDate, incomeCats: d.settings.incomeCats, expenseCats: d.settings.expenseCats,
  txns: d.txns, imports: d.imports.map(x => ({ key: x.key, at: x.at, n: x.n, name: x.name, from: x.from, to: x.to })),
  events: d.bookings.filter(b => d.txns.some(t => t.booking === b.id)).map(b => ({ id: b.id, name: (b.customer || {}).name || 'Booking', date: b.date })),
  /* booking payments move money too: shown, but changed only in the booking */
  payments: d.bookings.flatMap(b => (b.payments || []).map(x => ({ date: x.date, amount: x.kind === 'refund' ? -x.amount : x.amount, acc: x.acc || accFor(d.settings, x.method), who: (b.customer || {}).name || 'Booking', event: b.event || '', day: b.date }))),
});
const MAX_TXNS = 20000, MAX_IMPORT = 3000;
export async function adminBooks(p, a, body) {
  const bad = (error, code = 400) => { const e = new Error(error); e.code = code; throw e; };
  const d = await bizRead(p), S = d.settings, isAcc = id => S.accounts.some(x => x.id === id);
  if (a === 'partner.books') return booksOf(d);
  if (a === 'partner.books.txn') {
    const raw = body.txn && typeof body.txn === 'object' ? body.txn : {};
    if (!dOk(raw.date)) bad('Choose the date.');
    if (!isAcc(raw.acc)) bad('Choose the account.');
    const x = cleanTxn(raw, S), was = d.txns.some(t => t.id === x.id);
    if (!(x.amount > 0)) bad('Enter the amount.');
    if (x.type === 'transfer' && !x.toAcc) bad('Choose the account the money went to.');
    if (!was && d.txns.length >= MAX_TXNS) bad('These accounts are full. Please contact support.');
    d.txns = was ? d.txns.map(t => t.id === x.id ? x : t) : [x, ...d.txns];
  } else if (a === 'partner.books.txn.del') {
    const n = d.txns.length; d.txns = d.txns.filter(t => t.id !== String(body.txnId || ''));
    if (n === d.txns.length) bad('That entry is not there any more.', 404);
  } else if (a === 'partner.books.accounts') {
    const sent = Array.isArray(body.accounts) ? body.accounts : [];
    if (sent.some(x => !s(x.name, 40))) bad('Every account needs a name.');
    if (S.accounts.some(x => !sent.some(y => y.id === x.id))) bad('An account cannot be removed here. Reload and try again.', 409);
    d.settings = cleanSettings({ ...S, accounts: sent, openingDate: body.openingDate }, p);
  } else if (a === 'partner.books.import') {
    const key = s(body.key, 16).replace(/[^a-f0-9]/g, ''), rows = Array.isArray(body.rows) ? body.rows : [];
    if (key.length < 8) bad('Reload the page and try again.');
    /* the same import sent twice (a slow line, a second tap) is saved once */
    if (d.imports.some(x => x.key === key)) return booksOf(d);
    if (!rows.length && !body.opening) bad('There is nothing to add.');
    if (rows.length > MAX_IMPORT) bad(`Add at most ${MAX_IMPORT} entries at a time.`);
    if (d.txns.length + rows.length > MAX_TXNS) bad('These entries do not fit in the accounts.');
    const accounts = S.accounts.map(x => ({ ...x })), made = [];
    const byName = v => {
      const name = s(v, 40), low = name.toLowerCase();
      if (!name) return '';
      let x = accounts.find(y => y.id === v) || accounts.find(y => y.name.toLowerCase() === low);
      if (!x) {
        if (accounts.length >= 20) bad('There can be 20 accounts at most.');
        x = { id: rid(), name, type: /bank/i.test(name) ? 'bank' : /upi|gpay|phonepe|paytm/i.test(name) ? 'upi' : 'other', opening: 0 }; accounts.push(x); made.push(x.id);
      }
      return x.id;
    };
    const set = { ...S, accounts }, out = rows.map((r, i) => {
      const no = `Entry ${i + 1}`;
      if (!r || !dOk(r.date)) bad(`${no}: the date is missing.`);
      if (!(amt(r.amount) > 0)) bad(`${no}: the amount is missing.`);
      if (!['income', 'expense', 'transfer'].includes(r.type)) bad(`${no}: choose income, expense or transfer.`);
      const acc = byName(r.acc), toAcc = r.type === 'transfer' ? byName(r.toAcc) : '';
      if (!acc) bad(`${no}: choose the account.`);
      if (r.type === 'transfer' && (!toAcc || toAcc === acc)) bad(`${no}: choose the account the money went to.`);
      /* the event is a booking of that name on that day, when there is one; otherwise its name is kept */
      const ev = s(r.event, 80).toLowerCase(), b = ev && d.bookings.find(y => y.date === r.date && y.status !== 'cancelled' && s((y.customer || {}).name, 80).toLowerCase() === ev);
      return cleanTxn({ ...r, id: '', acc, toAcc, status: 'paid', paidOn: r.date, booking: b ? b.id : '', imp: key }, set);
    });
    const days = out.map(x => x.date).sort(), log = { key, at: new Date().toISOString(), n: out.length, name: s(body.name, 80), from: days[0] || '', to: days[days.length - 1] || '', made };
    if (body.opening) {
      const o = body.opening, x = accounts.find(y => y.id === byName(o.acc));
      if (!x || !dOk(o.date) || !isFinite(+o.amount)) bad('The opening balance needs an account, a date and an amount.');
      log.opening = { acc: x.id, was: x.opening, set: Math.round(+o.amount * 100) / 100, dateWas: S.openingDate, dateSet: o.date };
      x.opening = log.opening.set; set.openingDate = o.date;
    }
    d.settings = cleanSettings(set, p);
    /* newest first, like entries added one by one */
    d.txns = [...out.reverse(), ...d.txns];
    d.imports = [log, ...d.imports].slice(0, 50);
  } else if (a === 'partner.books.undo') {
    const log = d.imports.find(x => x.key === String(body.key || ''));
    if (!log) bad('That import is not there any more.', 404);
    d.txns = d.txns.filter(t => t.imp !== log.key);
    d.imports = d.imports.filter(x => x !== log);
    const o = log.opening, x = o && S.accounts.find(y => y.id === o.acc);
    /* the opening balance goes back only when nobody changed it since */
    if (x && x.opening === o.set) { x.opening = o.was; if (S.openingDate === o.dateSet) S.openingDate = o.dateWas; }
    const used = id => d.txns.some(t => t.acc === id || t.toAcc === id) || d.bookings.some(b => (b.payments || []).some(y => y.acc === id));
    S.accounts = S.accounts.filter(y => !(log.made || []).includes(y.id) || used(y.id) || y.opening);
  } else bad('Unknown action.');
  await bizWrite(p, d);
  return booksOf(d);
}

/* ---------- the business dashboard's actions ---------- */
export async function bizControl(req, res, p, a, body) {
  if (p.kind !== 'business') return send(res, 403, { error: 'This is not a business account.' });
  if (a === 'biz') {
    p = await refreshSub(p);
    const [d, ledger, codes] = await Promise.all([takeInbox(p), ledgerOf(p.id), bizCodes(p)]);
    const plan = planOf(p);
    return send(res, 200, {
      me: { id: p.id, name: p.name, city: p.city }, plan, cardsUsed: await cardsUsed(p, ledger, codes), codes,
      cards: ledger.filter(e => String(e.tpl || '').startsWith('std-')).map(e => ({ slug: e.slug, couple: e.couple || '', tpl: e.tpl, at: e.at, free: !!e.free, amount: +e.amount || 0 })),
      data: d, types: BIZ_TYPES, publicUrl: `https://${ENV.domain}/venue.html?v=${p.id}`, domain: ENV.domain,
    });
  }
  if (a === 'sub.start' || a === 'sub.verify' || a === 'sub.cancel') return subAction(req, res, p, a, body);
  /* everything below changes data, which needs an open plan */
  if (!planOf(p).open) return send(res, 402, { error: `${planOf(p).must ? 'Payment is needed to use your account.' : 'Your free trial has ended.'} Start your monthly plan to keep adding bookings. Your data is safe.` });
  const d = await bizRead(p), today = istDay();
  if (a === 'biz.code') {
    const b = d.bookings.find(x => x.id === String(body.id || ''));
    if (!b) return send(res, 404, { error: 'That booking is not there any more.' });
    const codes = await bizCodes(p), have = codes.find(c => c.booking === b.id);
    if (have) return send(res, 200, { ok: true, code: have, codes });
    if (b.status !== 'confirmed') return send(res, 400, { error: 'Confirm the booking first. Save the Date codes are for confirmed bookings.' });
    if (b.date < today) return send(res, 400, { error: 'This event has already happened.' });
    const plan = planOf(p), used = await cardsUsed(p, null, codes);
    if (!plan.cardsPerMonth) return send(res, 400, { error: 'Your plan has no Save the Date cards. Ask us to add them.' });
    if (used >= plan.cardsPerMonth) return send(res, 400, { error: `You have used all ${plan.cardsPerMonth} Save the Date cards in your plan this month. They start again on the 1st.` });
    const all = await readStore('bizcodes', {}), code = newCode(d.settings, all);
    all[code] = { pct: 100, max: 1, tpl: ['std-*'], until: b.date, biz: p.id, partner: p.id, booking: b.id, customer: b.customer.name, from: d.settings.venueName, issued: today, note: `Save the Date for ${b.customer.name}, ${b.date}` };
    await writeStore('bizcodes', all);
    const mine = Object.entries(all).filter(([, c]) => c.biz === p.id).map(([k, c]) => ({ code: k, ...c }));
    return send(res, 200, { ok: true, code: { code, ...all[code] }, codes: mine, cardsUsed: used + 1 });
  }
  if (a === 'biz.code.del') {
    const all = await readStore('bizcodes', {}), c = all[String(body.code || '')];
    if (!c || c.biz !== p.id) return send(res, 404, { error: 'That code is not there any more.' });
    if (c.used) return send(res, 400, { error: 'This code has been used, so it stays.' });
    delete all[String(body.code)]; await writeStore('bizcodes', all);
    const codes = await bizCodes(p);
    return send(res, 200, { ok: true, codes, cardsUsed: await cardsUsed(p, null, codes) });
  }
  if (a === 'biz.booking') {
    const raw = body.booking || {};
    if (!dOk(raw.date)) return send(res, 400, { error: 'Choose a date for this booking.' });
    const old = d.bookings.find(b => b.id === raw.id);
    const b = cleanBooking({ ...raw, createdAt: old ? old.createdAt : '' }, d.settings, old);
    /* every payment taken (not a refund) gets the next receipt number of its financial year */
    b.payments.forEach(x => { if (!x.no && x.kind !== 'refund') x.no = nextNo(d, 'rcpt', x.date); });
    if (b.status !== 'blocked' && !b.customer.name) return send(res, 400, { error: 'Add the customer\'s name.' });
    if (holding(b, today)) {
      const other = d.bookings.find(x => x.id !== b.id && holding(x, today) && clash(x, b));
      if (other) return send(res, 409, { error: `${sesName(d.settings, other.session)} on ${dayName(other.date)}${d.settings.spaces.length > 1 ? ' in ' + other.space : ''} is already ${other.status === 'blocked' ? 'blocked' : other.status === 'hold' ? 'on hold' : 'booked'}${other.customer && other.customer.name ? ' for ' + other.customer.name : ''}.`, clash: other.id });
    }
    /* the amount changed after the invoice was made: the invoice follows only when the venue asks for it */
    if (body.updateInvoice === true && b.invoice && +b.total > 0 && (+b.invoice.total !== +b.total || JSON.stringify(b.invoice.disc || null) !== JSON.stringify(b.disc || null))) {
      const { disc, ...inv } = b.invoice;
      b.invoice = { ...inv, total: +b.total, revised: today, ...(b.disc ? { disc: b.disc } : {}) };
    }
    /* when a booking becomes confirmed, its invoice and the customer's Save the Date code are made by themselves */
    const confirmedNow = b.status === 'confirmed' && (!old || old.status !== 'confirmed');
    const auto = confirmedNow ? autoInvoice(d, b, today) : null;
    if (b.status === 'confirmed' && !b.key) b.key = crypto.randomBytes(12).toString('base64url');
    d.bookings = [b, ...d.bookings.filter(x => x.id !== b.id)].slice(0, 6000);
    if (raw.lead) d.leads.forEach(x => { if (x.id === raw.lead) { x.status = 'booked'; x.booking = b.id; } });
    await bizWrite(p, d);
    if (b.status !== 'confirmed') await revokeCodes(p, [b.id]);
    if (auto) Object.assign(auto, await autoCode(p, d, b, today));
    const out = { ok: true, booking: b, data: d, ...(auto ? { auto } : {}) };
    if (auto) { out.codes = await bizCodes(p); out.cardsUsed = await cardsUsed(p, null, out.codes); }
    return send(res, 200, out);
  }
  if (a === 'biz.lead' || a === 'biz.lead.del') {
    const x = d.leads.find(y => y.id === String(body.id || ''));
    if (!x) return send(res, 404, { error: 'That enquiry is not there any more.' });
    if (a === 'biz.lead.del') d.leads = d.leads.filter(y => y !== x);
    else {
      if (['new', 'quoted', 'done'].includes(body.status)) x.status = body.status;
      if (body.quote) x.quote = { amount: amt(body.quote.amount), note: sl(body.quote.note, 600), at: today };
    }
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.logo') {
    try { await setLogo(p, d, body.data, m => { const e = new Error(m); e.code = 400; throw e; }); } catch (e) { if (e.code === 400) return send(res, 400, { error: e.message }); throw e; }
    return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.remind') {
    const b = d.bookings.find(x => x.id === String(body.id || ''));
    if (!b) return send(res, 404, { error: 'That booking is not there any more.' });
    b.reminded = { n: Math.min(999, ((b.reminded && +b.reminded.n) || 0) + 1), last: today };
    if (body.payInfo !== undefined) d.settings.payInfo = sl(body.payInfo, 400);
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.askrev') {
    /* the customer's review link needs the booking's key (older bookings get one here); mark notes that the link was sent */
    const b = d.bookings.find(x => x.id === String(body.id || ''));
    if (!b) return send(res, 404, { error: 'That booking is not there any more.' });
    if (b.status !== 'confirmed' || b.date > today) return send(res, 400, { error: 'You can ask for a review from the day of the event.' });
    if (!b.key) b.key = crypto.randomBytes(12).toString('base64url');
    if (body.mark) b.asked = { n: Math.min(999, ((b.asked && +b.asked.n) || 0) + 1), last: today };
    await bizWrite(p, d); return send(res, 200, { ok: true, booking: b, data: d });
  }
  if (a === 'biz.review') {
    const x = d.reviews.find(y => y.id === String(body.id || ''));
    if (!x) return send(res, 404, { error: 'That review is not there any more.' });
    x.reply = sl(body.reply, 600); x.replyAt = x.reply ? today : '';
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.photo') {
    /* a picture for the customer page: a JPEG the browser has already made smaller, as base64 */
    if (d.settings.photos.length >= MAX_PHOTOS) return send(res, 400, { error: `You can have ${MAX_PHOTOS} pictures. Remove one first.` });
    const buf = Buffer.from(String(body.data || '').replace(/^data:image\/jpeg;base64,/, ''), 'base64');
    if (buf.length < 1000 || buf.length > 3 * 1024 * 1024 || buf[0] !== 0xff || buf[1] !== 0xd8) return send(res, 400, { error: 'That picture could not be read. Please try another one.' });
    const up = await put(`bizphotos/${p.id}/${rid()}.jpg`, buf, { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg', cacheControlMaxAge: 31536000 });
    d.settings.photos = [...d.settings.photos, up.url];
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.photo.del') {
    const u = String(body.url || '');
    if (!d.settings.photos.includes(u)) return send(res, 404, { error: 'That picture is not there any more.' });
    d.settings.photos = d.settings.photos.filter(x => x !== u);
    await bizWrite(p, d); await del(u).catch(() => {}); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.form') {
    const r = body.form || {}, date = r.date ? String(r.date) : '';
    if (date && (!dOk(date) || date < today)) return send(res, 400, { error: 'Choose a date from today onwards.' });
    const f = { key: crypto.randomBytes(12).toString('base64url'), name: s(r.name, 80), phone: s(r.phone, 20), date,
      session: date && SESSIONS.includes(r.session) ? r.session : date ? 'full' : '', space: date && d.settings.spaces.includes(r.space) ? r.space : date ? d.settings.spaces[0] : '', at: today };
    if (date) {
      const other = d.bookings.find(x => holding(x, today) && clash(x, f));
      if (other) return send(res, 409, { error: `${sesName(d.settings, other.session)} on ${dayName(date)} is already taken.` });
    }
    d.forms = [f, ...d.forms.filter(x => formOpen(x, today))].slice(0, 300);
    await bizWrite(p, d); return send(res, 200, { ok: true, form: f, data: d });
  }
  if (a === 'biz.form.del') {
    d.forms = d.forms.filter(x => x.key !== String(body.key || ''));
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.booking.del') {
    const n = d.bookings.length; d.bookings = d.bookings.filter(x => x.id !== String(body.id || ''));
    if (n === d.bookings.length) return send(res, 404, { error: 'That booking is not there any more.' });
    await bizWrite(p, d); await revokeCodes(p, [String(body.id || '')]); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.txn' || a === 'biz.expense') {
    const raw = a === 'biz.expense' ? { ...(body.expense || {}), type: 'expense' } : body.txn || {};
    const x = cleanTxn(raw, d.settings);
    if (!(x.amount > 0)) return send(res, 400, { error: 'Enter the amount.' });
    if (x.type === 'transfer' && !x.toAcc) return send(res, 400, { error: 'Choose the account the money went to.' });
    d.txns = [x, ...d.txns.filter(e => e.id !== x.id)].slice(0, 20000);
    await bizWrite(p, d); return send(res, 200, { ok: true, txn: x, data: d });
  }
  if (a === 'biz.txn.del' || a === 'biz.expense.del') {
    const n = d.txns.length; d.txns = d.txns.filter(e => e.id !== String(body.id || ''));
    if (n === d.txns.length) return send(res, 404, { error: 'That entry is not there any more.' });
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  if (a === 'biz.invoice') {
    /* a booking's tax invoice gets its number once, from the invoice series of its financial year */
    const b = d.bookings.find(x => x.id === String(body.id || ''));
    if (!b) return send(res, 404, { error: 'That booking is not there any more.' });
    if (b.status === 'blocked' || b.status === 'enquiry') return send(res, 400, { error: 'Confirm the booking before making its invoice.' });
    if (!(+b.total > 0)) return send(res, 400, { error: 'Add the total amount first.' });
    if (!b.invoice || !b.key) { if (!b.invoice) makeInvoice(d, b, dOk(body.date) ? body.date : today); if (!b.key) b.key = crypto.randomBytes(12).toString('base64url'); await bizWrite(p, d); }
    return send(res, 200, { ok: true, booking: b, data: d });
  }
  if (a === 'biz.settings') {
    const set = cleanSettings({ ...d.settings, ...(body.settings || {}) }, p), had = d.settings.photos;
    /* settings may put the pictures in another order; adding and removing them is biz.photo and biz.photo.del */
    set.photos = [...set.photos.filter(u => had.includes(u)), ...had.filter(u => !set.photos.includes(u))];
    set.logo = d.settings.logo;                                   // changed only by biz.logo
    /* a hall that still has bookings cannot disappear: its bookings would lose their place on the calendar */
    const gone = d.settings.spaces.filter(x => !set.spaces.includes(x));
    const used = gone.filter(x => d.bookings.some(b => b.space === x && b.status !== 'cancelled' && b.date >= today));
    if (used.length) return send(res, 409, { error: `${used.join(', ')} still ${used.length > 1 ? 'have' : 'has'} upcoming bookings. Move or cancel them first, or rename it instead.` });
    const goneAcc = d.settings.accounts.filter(x => !set.accounts.some(y => y.id === x.id));
    const usedAcc = goneAcc.filter(x => d.txns.some(t => t.acc === x.id || t.toAcc === x.id) || d.bookings.some(b => (b.payments || []).some(y => y.acc === x.id)));
    if (usedAcc.length) return send(res, 409, { error: `${usedAcc.map(x => x.name).join(', ')} already ${usedAcc.length > 1 ? 'have' : 'has'} entries. Close it instead of removing it.` });
    const renamed = body.rename && typeof body.rename === 'object' ? body.rename : {};
    for (const [from, to] of Object.entries(renamed)) if (set.spaces.includes(to)) d.bookings.forEach(b => { if (b.space === from) b.space = to; });
    await placeVenue(set, d.settings, body.settings);
    d.settings = set;
    await bizWrite(p, d); return send(res, 200, { ok: true, data: d });
  }
  return send(res, 400, { error: 'Unknown action.' });
}

export async function subAction(req, res, p, a, body) {
  if (!ENV.rzpId || !ENV.rzpSecret) return send(res, 503, { error: 'Monthly payments are not set up yet. Please contact us.' });
  try {
    if (a === 'sub.start') {
      const plan = planOf(p);
      if (plan.state === 'free') return send(res, 400, { error: 'Your account is free, there is nothing to pay.' });
      /* days that are free or already paid come first: autopay takes its first payment after them */
      const from = plan.state === 'trial' ? plan.trialEnd : plan.state === 'active' && plan.paidUntil >= istDay() ? plan.paidUntil : '';
      let sub = p.sub || {};
      if (sub.id && ['active', 'authenticated'].includes(sub.status)) return send(res, 409, { error: 'Your monthly plan is already on.' });
      /* a subscription made earlier but never paid is reused */
      if (sub.id && sub.status === 'created') {
        const r = await rzp(`subscriptions/${encodeURIComponent(sub.id)}`), e = r.ok ? await r.json() : null;
        if (e && e.status === 'created' && (from || !(+e.start_at > Date.now() / 1000 + 600))) return send(res, 200, { key: ENV.rzpId, subscription: e.id, name: p.name, email: p.email || '', phone: p.phone || '', fee: BIZ_FEE, startsOn: from });
      }
      const start = from ? Math.floor(Date.parse(from + 'T23:59:59+05:30') / 1000) + 60 : 0;
      const r = await rzp('subscriptions', { method: 'POST', body: JSON.stringify({ plan_id: await planId(), total_count: 120, quantity: 1, customer_notify: 1, ...(start > Date.now() / 1000 + 600 ? { start_at: start } : {}), notes: { pid: p.id, kind: 'business' } }) });
      const e = await r.json().catch(() => ({}));
      if (!r.ok || !e.id) { console.error('sub create', r.status, JSON.stringify(e).slice(0, 300)); return send(res, 502, { error: (e.error && e.error.description) || 'Could not start the monthly plan just now. Please try again.' }); }
      await savePartner(p.id, x => { x.sub = subFields(e); });
      return send(res, 200, { key: ENV.rzpId, subscription: e.id, name: p.name, email: p.email || '', phone: p.phone || '', fee: BIZ_FEE, startsOn: start ? from : '' });
    }
    if (a === 'sub.verify') {
      const sid = String(body.subscription || ''), pay = String(body.payment || ''), sig = String(body.signature || '');
      if (!p.sub || p.sub.id !== sid) return send(res, 400, { error: 'This payment is not for your plan.' });
      const want = crypto.createHmac('sha256', ENV.rzpSecret).update(`${pay}|${sid}`).digest('hex');
      if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return send(res, 400, { error: 'The payment could not be checked. If money left your account, contact us.' });
      const me = await refreshSub(p, true);
      return send(res, 200, { ok: true, plan: planOf(me) });
    }
    if (a === 'sub.cancel') {
      const sub = p.sub || {};
      if (!sub.id || !['active', 'authenticated'].includes(sub.status)) return send(res, 400, { error: 'There is no monthly plan to stop.' });
      const r = await rzp(`subscriptions/${encodeURIComponent(sub.id)}/cancel`, { method: 'POST', body: JSON.stringify({ cancel_at_cycle_end: sub.status === 'active' ? 1 : 0 }) });
      if (!r.ok) { const e = await r.json().catch(() => ({})); return send(res, 502, { error: (e.error && e.error.description) || 'Could not stop the plan just now.' }); }
      await savePartner(p.id, x => { x.sub = { ...(x.sub || {}), cancelAtEnd: true, at: '' }; });
      const me = await refreshSub({ ...p, sub: { ...sub, at: '' } }, true);
      return send(res, 200, { ok: true, plan: planOf(me) });
    }
  } catch (e) { console.error('sub', a, String(e.message || e).slice(0, 300)); return send(res, 500, { error: String(e.message || 'Something went wrong.') }); }
}
