// A code that covers the whole price: keep the design and publish it straight away, with no payment step.
import crypto from 'node:crypto';
import { ENV, needs, send, slugOk, phoneOk, emailOk, slugTaken, cleanConfig, blobUrlOk, quote, finish, markUsed, ordersOpen, CLOSED } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!needs(res, ['ghToken', 'ghRepo', 'domain'])) return;
  const { slug, phone, email, cfg, songUrl, code, vid } = req.body || {};
  if (!slugOk(slug)) return send(res, 400, { error: 'Please choose another address.' });
  if (!phoneOk(phone)) return send(res, 400, { error: 'Please enter your WhatsApp number.' });
  if (!emailOk(email)) return send(res, 400, { error: 'Please check your email address.' });
  if (!cleanConfig(cfg)) return send(res, 400, { error: 'Your design could not be read. Please try again.' });
  try {
    if (!(await ordersOpen())) return send(res, 403, { error: CLOSED });
    const q = await quote(code, cfg.template);
    if (q.error) return send(res, 400, { error: q.error });
    if (q.price > 0) return send(res, 400, { error: 'This code does not cover the full price. Please pay the rest.' });
    if (await slugTaken(slug)) return send(res, 409, { error: 'That address was just taken. Please choose another.' });
    const ref = `code-${q.code}-${crypto.randomBytes(4).toString('hex')}`;
    const out = await finish({ ref, slug, phone, email, saved: { cfg, songUrl: blobUrlOk(songUrl) ? songUrl : '' }, note: `redeemed with code ${q.code}` });
    if (out.code === 200 && !out.already) await markUsed(q.code, ref, slug, { phone, email, tpl: cfg.template, vid: String(vid || '').replace(/[^\w-]/g, '').slice(0, 24) });
    const { code: status, ...body } = out;
    send(res, status, body);
  } catch (e) {
    console.error('redeem failed', String(e.message || e).slice(0, 300));
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
}
