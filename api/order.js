// Step 1 of automatic payment: check the address is free, keep the design, and create a Razorpay order for it.
import { put } from '@vercel/blob';
import { ENV, needs, send, slugOk, phoneOk, emailOk, slugTaken, rzp, cleanConfig, blobUrlOk, quote, ordersOpen, CLOSED, partnerFrom, zoneReq } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!needs(res, ['rzpId', 'rzpSecret', 'ghToken', 'ghRepo', 'domain'])) return;
  const { slug, phone, email, cfg, songUrl, code, vid, ptok } = req.body || {};
  if (!slugOk(slug)) return send(res, 400, { error: 'Please choose another address.' });
  if (!phoneOk(phone)) return send(res, 400, { error: 'Please enter your WhatsApp number.' });
  if (!emailOk(email)) return send(res, 400, { error: 'Please check your email address.' });
  if (!cleanConfig(cfg)) return send(res, 400, { error: 'Your design could not be read. Please try again.' });
  try {
    if (!(await ordersOpen())) return send(res, 403, { error: CLOSED });
    if (await slugTaken(slug)) return send(res, 409, { error: 'That address was just taken. Please choose another.' });
    const partner = ptok ? await partnerFrom(ptok) : null;
    if (ptok && !partner) return send(res, 401, { error: 'Please sign in to your collaborator account again.' });
    const q = await quote(partner ? '' : code, cfg.template, partner, zoneReq(req), cfg.occ);
    if (q.error) return send(res, 400, { error: q.error });
    if (q.price < 1) return send(res, 400, { error: 'This code makes your invitation free. Please press the button again.', free: true });
    const kept = await put(`pending/${slug}.json`, JSON.stringify({ slug, cfg, songUrl: blobUrlOk(songUrl) ? songUrl : '' }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
    const r = await rzp('orders', {
      method: 'POST',
      body: JSON.stringify({ amount: Math.round(q.price * 100), currency: q.currency, receipt: `inv-${slug}`.slice(0, 40), notes: { vid: String(vid || '').replace(/[^\w-]/g, '').slice(0, 24), tpl: String(cfg.template || 'letter').slice(0, 20), occ: String(cfg.occ || '').slice(0, 20), amt: Math.round(q.price * 100), code: q.code, pid: partner ? partner.id : '', slug, phone: String(phone).slice(0, 20), email: String(email || '').slice(0, 120), pending: kept.url } }),
    });
    const o = await r.json();
    if (!r.ok) { console.error('razorpay order failed', r.status, JSON.stringify(o.error || o).slice(0, 300)); return send(res, 502, { error: 'Payment could not start. Please try again.', detail: o.error && o.error.description }); }
    send(res, 200, { orderId: o.id, amount: o.amount, currency: o.currency, key: ENV.rzpId });
  } catch (e) {
    console.error('order failed', String(e.message || e).slice(0, 300));
    send(res, 500, { error: 'Something went wrong. Please try again.', detail: String(e.message || e) });
  }
}
