// A code that covers the whole price: keep the design and publish it straight away, with no payment step.
import crypto from 'node:crypto';
import { ENV, needs, send, slugOk, phoneOk, emailOk, slugTaken, cleanConfig, blobUrlOk, quote, finish, markUsed, ordersOpen, CLOSED, partnerFrom, zoneReq } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!needs(res, ['ghToken', 'ghRepo', 'domain'])) return;
  const { slug, phone, email, cfg, songUrl, code, vid, ptok } = req.body || {};
  if (!slugOk(slug)) return send(res, 400, { error: 'Please choose another address.' });
  if (!phoneOk(phone)) return send(res, 400, { error: 'Please enter your WhatsApp number.' });
  if (!emailOk(email)) return send(res, 400, { error: 'Please check your email address.' });
  if (!cleanConfig(cfg)) return send(res, 400, { error: 'Your design could not be read. Please try again.' });
  try {
    if (!(await ordersOpen())) return send(res, 403, { error: CLOSED });
    const partner = ptok ? await partnerFrom(ptok) : null;
    if (ptok && !partner) return send(res, 401, { error: 'Please sign in to your collaborator account again.' });
    const q = await quote(partner ? '' : code, cfg.template, partner, zoneReq(req), cfg.occ);
    if (q.error) return send(res, 400, { error: q.error });
    if (q.price > 0) return send(res, 400, { error: partner ? 'Your free pages are used up. Please pay your collaborator price.' : 'This code does not cover the full price. Please pay the rest.' });
    if (await slugTaken(slug)) return send(res, 409, { error: 'That address was just taken. Please choose another.' });
    const ref = partner ? `partner-${partner.id}-${crypto.randomBytes(4).toString('hex')}` : `code-${q.code}-${crypto.randomBytes(4).toString('hex')}`;
    const out = await finish({ ref, slug, phone, email, partner: partner ? partner.id : '', amount: 0, saved: { cfg, songUrl: blobUrlOk(songUrl) ? songUrl : '' }, note: partner ? `free page for collaborator ${partner.id}` : `redeemed with code ${q.code}` });
    if (out.code === 200 && !out.already && !partner) await markUsed(q.code, ref, slug, { phone, email, tpl: cfg.template, vid: String(vid || '').replace(/[^\w-]/g, '').slice(0, 24) });
    const { code: status, ...body } = out;
    send(res, status, body);
  } catch (e) {
    console.error('redeem failed', String(e.message || e).slice(0, 300));
    send(res, 500, { error: 'Something went wrong. Please try again.' });
  }
}
