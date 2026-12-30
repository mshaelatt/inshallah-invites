// Private numbers for insights.html (and, with ?a= or POST, the admin panel's actions in _control.js): sales from Razorpay, free redeems and code uses from Blob, visits from Redis.
// Needs a signed-in owner: the page sends the token from api/login.js in the x-admin-key header.
import { list } from '@vercel/blob';
import { ENV, send, rzp, priceFor, redisOn, redis, istDay, zoneOfCurrency } from './_lib.js';
import { tokenOk } from './_admin.js';
import { control, partnerControl } from './_control.js';
import { partnerFrom } from './_lib.js';
import { publicRooms, publicRoomAsk, staffControl } from './_stay.js';
import { publicAvail, publicVenues, publicInvoice, publicForm, publicAsk, publicReview, publicJoin } from './_biz.js';

const IST = 19800000, DAY = 864e5;
const dayStart = d => Date.parse(`${d}T00:00:00+05:30`);
function bucketOf(t, g) {
  const d = istDay(t);
  if (g === 'year') return d.slice(0, 4);
  if (g === 'month') return d.slice(0, 7);
  if (g === 'week') { const x = new Date(dayStart(d) + IST), wd = (x.getUTCDay() + 6) % 7; return istDay(dayStart(d) - wd * DAY); }
  return d;
}
async function rzpAll(kind, from, to) {
  const out = [];
  for (let skip = 0; skip < 5000; skip += 100) {
    const r = await rzp(`${kind}?from=${Math.floor(from / 1000)}&to=${Math.floor(to / 1000)}&count=100&skip=${skip}`);
    if (!r.ok) throw new Error(`razorpay ${kind} ${r.status}`);
    const j = await r.json(), items = j.items || [];
    out.push(...items);
    if (items.length < 100) break;
  }
  return out;
}

export default async function handler(req, res) {
  try { return await run(req, res); }
  catch (e) {
    console.error('stats', String(e.message || e).slice(0, 300));
    return send(res, e.code === 503 ? 503 : 500, { error: e.code === 503 ? e.message : 'Something went wrong. Please try again.' });
  }
}
async function run(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return send(res, 405, { error: 'GET or POST only' });
  /* a business's public availability calendar (venue.html): free and taken sessions only, no sign-in */
  if (req.method === 'GET' && req.query && req.query.a === 'avail') return publicAvail(req, res);
  /* the list of venues for customers (venues.html) */
  if (req.method === 'GET' && req.query && req.query.a === 'venues') return publicVenues(req, res);
  /* a customer's invoice from the link their venue sent them (invoice.html) */
  if (req.method === 'GET' && req.query && req.query.a === 'inv') return publicInvoice(req, res);
  /* the booking form a venue sent its customer (booking-form.html): read it, then send it once */
  if (((req.method === 'GET' ? req.query : req.body) || {}).a === 'form') return publicForm(req, res);
  /* a customer's review of their venue (venue.html?r=...): read their booking, then send it once */
  if (((req.method === 'GET' ? req.query : req.body) || {}).a === 'review') return publicReview(req, res);
  /* a quote or a question from a venue's customer page (venue.html) */
  if (req.method === 'POST' && (req.body || {}).a === 'ask') return publicAsk(req, res);
  /* a lodge owner's guest page (rooms.html): what is free for the dates asked, and a request for a room */
  if (req.method === 'GET' && req.query && req.query.a === 'rooms') return publicRooms(req, res);
  if (req.method === 'POST' && (req.body || {}).a === 'roomask') return publicRoomAsk(req, res);
  /* a photographer, caterer or other wedding service asking to join (join.html) */
  if (req.method === 'POST' && (req.body || {}).a === 'join') return publicJoin(req, res);
  if (!process.env.ADMIN_PASS_HASH) return send(res, 503, { error: 'Sign-in is not set up yet.' });
  /* a collaborator's own dashboard (partner.html) */
  if (req.headers['x-partner-key']) { const p = await partnerFrom(req.headers['x-partner-key']); return p ? partnerControl(req, res, p) : staffControl(req, res); }
  if (!(await tokenOk(req.headers['x-admin-key']))) return send(res, 401, { error: 'Please sign in again.' });
  /* the admin panel (control.html): invitations, site settings, templates, codes, collaborators */
  if (req.method === 'POST' || (req.query && req.query.a)) return control(req, res);
  const q = req.query || {};
  const today = istDay(), re = /^\d{4}-\d{2}-\d{2}$/;
  const to = re.test(q.to) ? q.to : today, from = re.test(q.from) ? q.from : istDay(Date.now() - 29 * DAY);
  const g = ['day', 'week', 'month', 'year'].includes(q.g) ? q.g : 'day';
  const t0 = dayStart(from), t1 = dayStart(to) + DAY - 1;
  if (t1 < t0 || t1 - t0 > 800 * DAY) return send(res, 400, { error: 'Choose a range of up to 800 days.' });
  const notes = [];

  /* ---- sales ---- */
  let orders = [];
  try {
    if (ENV.rzpId && ENV.rzpSecret) {
      const [os, ps] = await Promise.all([rzpAll('orders', t0, t1), rzpAll('payments', t0, t1 + 7 * DAY)]);
      const byOrder = {};
      for (const p of ps.sort((a, b) => a.created_at - b.created_at)) (byOrder[p.order_id] = byOrder[p.order_id] || []).push(p);
      orders = os.map(o => {
        const n = o.notes || {}, pays = byOrder[o.id] || [], ok = pays.find(p => p.status === 'captured' || p.status === 'authorized'), last = pays[pays.length - 1];
        const status = o.status === 'paid' || ok ? 'paid' : pays.some(p => p.status === 'failed') ? 'failed' : o.status === 'attempted' ? 'pending' : 'left';
        const base = priceFor(n.tpl, zoneOfCurrency(o.currency), n.occ);
        return {
          id: o.id, at: o.created_at * 1000, slug: n.slug || '', tpl: n.tpl || 'letter', occ: n.occ || '', code: n.code || '', vid: n.vid || '',
          phone: n.phone || (last && last.contact) || '', email: n.email || (last && last.email) || '',
          currency: o.currency || 'INR', amount: o.amount / 100, paid: status === 'paid' ? (o.amount_paid || o.amount) / 100 : 0, fee: ok && ok.fee ? ok.fee / 100 : 0,
          discount: status === 'paid' ? Math.max(0, base - o.amount / 100) : 0, status, attempts: pays.length,
          method: (ok || last || {}).method || '', reason: status === 'failed' ? ((pays.filter(p => p.status === 'failed').pop() || {}).error_description || '') : '',
        };
      });
    } else notes.push('Razorpay keys are not set, so paid orders are not shown.');
  } catch (e) { console.error('stats orders', String(e.message || e).slice(0, 200)); notes.push('Could not read orders from Razorpay just now.'); }

  /* ---- codes: free redeems and every recorded use ---- */
  const uses = [];
  try {
    let cursor;
    do {
      const r = await list({ prefix: 'codes/', limit: 1000, cursor });
      for (const b of r.blobs) {
        const at = new Date(b.uploadedAt).getTime();
        if (at < t0 || at > t1) continue;
        const [, code, file] = b.pathname.split('/');
        uses.push({ code, at, ref: (file || '').replace(/-[A-Za-z0-9]+\.json$|\.json$/, ''), url: b.url });
      }
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor);
    const free = uses.filter(u => u.ref.startsWith('code-'));
    const got = await Promise.all(free.slice(0, 300).map(u => fetch(u.url).then(r => r.ok ? r.json() : {}).catch(() => ({}))));
    free.slice(0, 300).forEach((u, i) => {
      const d = got[i] || {};
      orders.push({ id: u.ref, at: u.at, slug: d.slug || '', tpl: d.tpl || '', code: u.code, vid: d.vid || '', phone: d.phone || '', email: d.email || '',
        amount: 0, paid: 0, fee: 0, discount: priceFor(d.tpl), status: 'free', attempts: 0, method: 'code', reason: '' });
    });
  } catch (e) { console.error('stats codes', String(e.message || e).slice(0, 200)); notes.push('Could not read code uses just now.'); }
  orders.sort((a, b) => b.at - a.at);

  /* ---- visits ---- */
  let traffic = null;
  const vidSource = {};
  if (redisOn()) {
    try {
      const days = [];
      for (let t = t0; t <= t1; t += DAY) days.push(istDay(t));
      const evs = [];
      for (let i = 0; i < days.length; i += 50) {
        const got = await redis(days.slice(i, i + 50).map(d => ['LRANGE', `ev:${d}`, '0', '-1']));
        for (const arr of got) for (const s of arr || []) { try { evs.push(JSON.parse(s)); } catch {} }
      }
      const B = {}, S = {}, pages = {}, dev = {}, cc = {}, city = {}, inv = {}, applied = {}, all = { v: new Set(), design: new Set(), checkout: new Set(), paid: new Set() };
      const bucket = k => B[k] = B[k] || { views: 0, invites: 0, v: new Set(), design: new Set(), checkout: new Set(), paid: new Set() };
      const src = k => S[k] = S[k] || { v: new Set(), design: new Set(), checkout: new Set(), paid: new Set() };
      for (const e of evs.sort((a, b) => a.t - b.t)) {
        if (e.e === 'invite') { const x = inv[e.slug || '?'] = inv[e.slug || '?'] || { views: 0, v: new Set() }; x.views++; x.v.add(e.v); bucket(bucketOf(e.t, g)).invites++; continue; }
        const b = bucket(bucketOf(e.t, g)), so = e.fs || e.src || 'direct';
        if (e.v && !vidSource[e.v]) vidSource[e.v] = so;
        const s = src(vidSource[e.v] || so);
        if (e.e === 'view') {
          b.views++; b.v.add(e.v); all.v.add(e.v); s.v.add(e.v);
          const p = pages[e.p] = pages[e.p] || { views: 0, v: new Set() }; p.views++; p.v.add(e.v);
          (dev[e.d] = dev[e.d] || new Set()).add(e.v); if (e.cc) (cc[e.cc] = cc[e.cc] || new Set()).add(e.v); if (e.city) (city[e.city] = city[e.city] || new Set()).add(e.v);
        } else if (e.e === 'code') { (applied[e.code] = applied[e.code] || new Set()).add(e.v); }
        else if (b[e.e]) { b[e.e].add(e.v); all[e.e].add(e.v); s[e.e].add(e.v); all.v.add(e.v); s.v.add(e.v); b.v.add(e.v); }
      }
      const sz = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v instanceof Set ? v.size : v]));
      const top = (o, n = 20) => Object.entries(o).map(([k, v]) => ({ k, n: v instanceof Set ? v.size : v.v.size, views: v.views })).sort((a, b) => b.n - a.n).slice(0, n);
      traffic = {
        events: evs.length,
        buckets: Object.entries(B).map(([k, b]) => ({ k, views: b.views, invites: b.invites, visitors: b.v.size, design: b.design.size, checkout: b.checkout.size, paid: b.paid.size })).sort((a, b) => a.k < b.k ? -1 : 1),
        funnel: { visitors: all.v.size, design: all.design.size, checkout: all.checkout.size, paid: all.paid.size },
        sources: Object.entries(S).map(([k, s]) => ({ k, visitors: s.v.size, design: s.design.size, checkout: s.checkout.size, paid: s.paid.size })).sort((a, b) => b.visitors - a.visitors),
        pages: top(pages, 25), devices: sz(dev), countries: top(cc, 15), cities: top(city, 15),
        invites: top(inv, 30), applied: sz(applied),
      };
    } catch (e) { console.error('stats traffic', String(e.message || e).slice(0, 200)); notes.push('Could not read visits just now.'); }
  } else notes.push('Visit counting is off: connect an Upstash Redis store to the Vercel project.');
  for (const o of orders) o.source = vidSource[o.vid] || '';

  /* ---- sales by period ---- */
  const SB = {};
  for (const o of orders) {
    if (o.status !== 'paid' && o.status !== 'free') continue;
    const k = bucketOf(o.at, g), b = SB[k] = SB[k] || { k, revenue: 0, orders: 0, free: 0, fees: 0, discount: 0 };
    if (o.status === 'paid') { b.revenue += o.paid; b.orders++; b.fees += o.fee; } else b.free++;
    b.discount += o.discount;
  }
  send(res, 200, { from, to, g, today, currency: '₹', sales: Object.values(SB).sort((a, b) => a.k < b.k ? -1 : 1), orders, traffic, notes });
}
