// Check a discount or redeem code for the designer's pay step. The final price is always worked out again on the server.
import { send, cleanConfig, quote, partnerFrom, zoneReq, ZONES } from './_lib.js';
import { bizEvent } from './_biz.js';

export default async function handler(req, res) {
  /* GET: which price the visitor sees (India, UAE or elsewhere), read by site.js */
  if (req.method === 'GET') { const zone = zoneReq(req); return send(res, 200, { zone, ...ZONES[zone] }); }
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const { code, template, ptok, occ } = req.body || {};
  let partner = null;
  if (ptok) { try { partner = await partnerFrom(ptok); } catch (e) { return send(res, 503, { error: e.message }); } }
  if (ptok && !partner) return send(res, 401, { error: 'Please sign in to your collaborator account again.' });
  if (!partner && !String(code || '').trim()) return send(res, 400, { error: 'Please enter a code.' });
  try {
    const q = await quote(code, typeof template === 'string' ? template.slice(0, 40) : 'letter', partner, zoneReq(req), typeof occ === 'string' ? occ.slice(0, 20) : '');
    if (q.error) return send(res, 400, { error: q.error });
    /* a venue's Save the Date code brings its booking's date, time and venue, so the designer can fill them in */
    const ev = q.biz ? await bizEvent(q.biz, q.booking).catch(() => null) : null;
    send(res, 200, { price: q.price, base: q.base, off: q.off, code: q.code, label: q.label, currency: q.currency, partner: partner ? { id: partner.id, name: partner.name } : undefined, ...(ev ? { ev } : {}) });
  } catch (e) {
    console.error('quote failed', String(e.message || e).slice(0, 300));
    send(res, 500, { error: 'Could not check the code. Please try again.' });
  }
}
