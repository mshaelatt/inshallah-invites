// Counts a visit or a step towards buying. Anonymous: a random visitor id kept in the browser, the page, where the visit
// came from, the device type and the country. Stored per day in Redis for the private insights page.
import { send, redisOn, redis, istDay } from './_lib.js';

const EVENTS = ['view', 'design', 'checkout', 'code', 'paid', 'invite'];
const clip = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n);

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!redisOn()) { res.statusCode = 204; return res.end(); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  const ua = String(req.headers['user-agent'] || '');
  if (!b || !EVENTS.includes(b.e) || /bot|crawl|spider|slurp|preview|headless|lighthouse/i.test(ua)) { res.statusCode = 204; return res.end(); }
  const ev = {
    t: Date.now(), e: b.e, p: clip(b.p, 80), v: clip(b.v, 24), s: clip(b.s, 24),
    src: clip(b.src, 30), fs: clip(b.fs, 30), ref: clip(b.ref, 60), cmp: clip(b.cmp, 40),
    d: /iPad|Tablet/i.test(ua) ? 'tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop',
    cc: clip(req.headers['x-vercel-ip-country'], 3), city: clip(decodeURIComponent(String(req.headers['x-vercel-ip-city'] || '')), 40),
  };
  for (const k of ['tpl', 'slug', 'code', 'oid']) if (b[k]) ev[k] = clip(b[k], 40);
  if (b.amt) ev.amt = Math.max(0, Math.min(100000, +b.amt || 0));
  try { await redis([['RPUSH', `ev:${istDay(ev.t)}`, JSON.stringify(ev)], ['EXPIRE', `ev:${istDay(ev.t)}`, 60 * 60 * 24 * 800]]); }
  catch (e) { console.error('track failed', String(e.message || e).slice(0, 200)); }
  res.statusCode = 204; res.end();
}
