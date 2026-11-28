// Shared helpers for the automatic-payment functions (Vercel). Settings come from Vercel environment variables.
import crypto from 'node:crypto';

export const ENV = {
  rzpId: process.env.RAZORPAY_KEY_ID || '',
  rzpSecret: process.env.RAZORPAY_KEY_SECRET || '',
  hookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
  ghToken: process.env.GITHUB_TOKEN || '',
  ghRepo: process.env.GITHUB_REPO || '',            // owner/name
  ghBranch: process.env.GITHUB_BRANCH || 'main',
  resend: process.env.RESEND_API_KEY || '',
  mailFrom: process.env.MAIL_FROM || '',            // e.g. "Inshallah Invites <hello@yourdomain.com>"
  ownerEmail: process.env.OWNER_EMAIL || '',
  domain: process.env.SITE_DOMAIN || '',            // e.g. inshallahinvites.com
  price: +(process.env.PRICE || 199),                // rupees
  days: +(process.env.DAYS || 30),
};

export const RESERVED = ['www', 'admin', 'studio', 'mail', 'api', 'app', 'i', 't', 'invites', 'create', 'demo', 'help', 'support', 'shop', 'letter', 'typewriter', 'boarding', 'b'];
export const slugOk = s => typeof s === 'string' && /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(s) && !RESERVED.includes(s);
export const phoneOk = p => typeof p === 'string' && /^\+?[0-9 ]{10,16}$/.test(p.trim());
export const emailOk = e => !e || (typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length < 120);

export function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

export function needs(res, keys) {
  const missing = keys.filter(k => !ENV[k]);
  if (missing.length) { console.error('missing settings', missing.join(',')); send(res, 503, { error: 'Automatic payments are not set up yet. Please use UPI or contact us.', missing }); return false; }
  return true;
}

const gh = (path, init = {}) => fetch(`https://api.github.com/repos/${ENV.ghRepo}/contents/${path}`, {
  ...init,
  headers: { Authorization: `Bearer ${ENV.ghToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(init.headers || {}) },
});

/* the couple's published file, or null when the address is free */
export async function readInvite(slug) {
  const r = await gh(`invites/${slug}.json?ref=${encodeURIComponent(ENV.ghBranch)}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('GitHub check failed: ' + r.status);
  const j = await r.json();
  try { return JSON.parse(Buffer.from(j.content || '', 'base64').toString('utf8')); } catch (_) { return {}; }
}
export const slugTaken = async slug => (await readInvite(slug)) !== null;

export async function writeInvite(slug, data, message) {
  const content = Buffer.from(JSON.stringify(data, null, 2) + '\n', 'utf8').toString('base64');
  const r = await gh(`invites/${slug}.json`, { method: 'PUT', body: JSON.stringify({ message, content, branch: ENV.ghBranch }) });
  if (!r.ok) throw new Error('GitHub write failed: ' + r.status + ' ' + (await r.text()).slice(0, 200));
}

export const rzp = (path, init = {}) => fetch(`https://api.razorpay.com/v1/${path}`, {
  ...init,
  headers: { Authorization: 'Basic ' + Buffer.from(`${ENV.rzpId}:${ENV.rzpSecret}`).toString('base64'), 'Content-Type': 'application/json', ...(init.headers || {}) },
});

export function signatureOk(orderId, paymentId, signature) {
  const want = crypto.createHmac('sha256', ENV.rzpSecret).update(`${orderId}|${paymentId}`).digest('hex');
  return typeof signature === 'string' && signature.length === want.length && crypto.timingSafeEqual(Buffer.from(want), Buffer.from(signature));
}

/* keep only the fields an invitation uses, so nothing unexpected is published */
export function cleanConfig(c) {
  if (!c || typeof c !== 'object') return null;
  const s = JSON.stringify(c);
  if (s.length > 20000) return null;
  const out = JSON.parse(s);
  delete out.activeFrom; delete out.activeUntil; delete out.contact;
  if (!['letter', 'typewriter', 'boarding'].includes(out.template)) out.template = 'letter';
  return out;
}

export async function mail(to, subject, html) {
  if (!ENV.resend || !ENV.mailFrom || !to) { console.error('mail skipped', { resend: !!ENV.resend, from: !!ENV.mailFrom, to: !!to }); return false; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ENV.resend}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: ENV.mailFrom, to: [to], subject, html }),
  });
  if (!r.ok) console.error('mail failed', r.status, (await r.text().catch(() => '')).slice(0, 300));
  return r.ok;
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const blobUrlOk = u => typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\//.test(u);

/* Publish a paid order. Called by /api/confirm (the customer's browser) and by /api/webhook (Razorpay), whichever comes
   first; the second call finds the file already written for the same order and simply returns the link. */
/* templates that cost more than the standard price (keep in step with templates.js) */
export const PRICES = { cafe: 299 };
export const priceFor = t => PRICES[t] || ENV.price;

export async function publish(orderId) {
  const r = await rzp(`orders/${encodeURIComponent(orderId)}`);
  const order = await r.json();
  if (!r.ok || order.status !== 'paid' || order.amount < Math.round(priceFor((order.notes || {}).tpl) * 100)) return { code: 402, error: 'Payment is not complete yet.' };
  const { slug, phone, email, pending } = order.notes || {};
  const link = `https://${slug}.${ENV.domain}`;
  const have = await readInvite(slug);
  if (have) return have.orderId === orderId ? { code: 200, link, until: have.activeUntil, mailed: false, already: true } : { code: 409, error: 'This address is already live. If it is not yours, contact us with your payment ID.' };
  if (!blobUrlOk(pending)) return { code: 400, error: 'Your design could not be found. Contact us with your payment ID.' };
  const pr = await fetch(pending);
  if (!pr.ok) return { code: 400, error: 'Your design could not be found. Contact us with your payment ID.' };
  const saved = await pr.json();
  const data = cleanConfig(saved.cfg);
  if (!data) return { code: 400, error: 'Your design could not be read. Contact us with your payment ID.' };
  const from = new Date(), until = new Date(from.getTime() + ENV.days * 864e5), d = x => x.toISOString().slice(0, 10);
  data.activeFrom = d(from); data.activeUntil = d(until); data.orderId = orderId;
  data.music = data.music || {};
  if (blobUrlOk(saved.songUrl)) data.music.file = saved.songUrl;
  delete data.music.fileName;
  try { await writeInvite(slug, data, `Invitation ${slug} (order ${orderId})`); }
  catch (e) { const again = await readInvite(slug); if (again && again.orderId === orderId) return { code: 200, link, until: again.activeUntil, mailed: false, already: true }; throw e; }
  const names = `${esc(data.groom && (data.groom.short || data.groom.name))} & ${esc(data.bride && (data.bride.short || data.bride.name))}`;
  const html = `<p>Assalamu alaikum,</p><p>Your invitation for <b>${names}</b> is ready. It goes live within a couple of minutes at:</p><p style="font-size:18px"><a href="${esc(link)}">${esc(link)}</a></p><p>It stays live until ${esc(d(until))}. Share it on WhatsApp with everyone you love.</p><p>Order: ${esc(orderId)}</p>`;
  const mailed = await mail(email, 'Your invitation is ready', html);
  if (ENV.ownerEmail) await mail(ENV.ownerEmail, `New order: ${slug}`, `<p>${names} · ${esc(link)}</p><p>WhatsApp: ${esc(phone)} · Email: ${esc(email || '-')}</p><p>Order ${esc(orderId)}, live until ${esc(d(until))}</p>`);
  return { code: 200, link, until: d(until), mailed };
}
