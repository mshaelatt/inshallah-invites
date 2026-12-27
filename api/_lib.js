// Shared helpers for the automatic-payment functions (Vercel). Settings come from Vercel environment variables.
import crypto from 'node:crypto';
import { put, list, del } from '@vercel/blob';
import { waOn, waNumber, waText } from './_wa.js';

/* the free Status / Story video is on hold: true starts it again after every order (with statusVideo in site.js, which shows it on the pages) */
export const STATUS_VIDEO = false;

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
  price: +(process.env.PRICE || 199),                // rupees (letter, typewriter and boarding are fixed in PRICES)
  days: +(process.env.DAYS || 30),
  videoSecret: process.env.VIDEO_SECRET || '',     // shared with the GitHub workflow that renders the Status video
};

export const RESERVED = ['www', 'admin', 'studio', 'mail', 'api', 'app', 'i', 't', 'invites', 'create', 'demo', 'help', 'support', 'shop', 'letter', 'typewriter', 'boarding', 'b', 'cafe', 'k', 'garden', 'g', 'moonlit', 'm', 'ivory', 'v', 'minimal', 'n', 'calligraphy', 'c', 'jaali', 'j', 'jasmine', 'r', 'velvet', 'w', 'ebru', 'e', 'sheesh', 'h'];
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
/* two couples with the same names: the addresses to try, in order (the designer does the same in slugIdeas, create.html).
   names = [groom, bride] adds groom-weds-bride; tail (part of the order number) always ends in an address that is free */
export const slugNext = (slug, date = '', names = null, tail = '') => {
  const k = slug.slice(0, 31).replace(/-$/, ''), y = /^\d{4}-\d\d-\d\d/.test(date) ? date.slice(0, 4) : '', m = y && ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'][+date.slice(5, 7) - 1];
  return [...new Set([slug, names && names[0] && names[1] ? `${names[0]}-weds-${names[1]}` : '', y && !k.endsWith(y) ? `${k}-${y}` : '', m ? `${k}-${+date.slice(8, 10)}-${m}` : '', ...[2, 3, 4, 5, 6, 7, 8, 9].map(n => `${k}-${n}`), tail ? `${k}-${tail}` : ''])].filter(slugOk);
};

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
  delete out.activeFrom; delete out.activeUntil; delete out.contact; delete out.partner; delete out.pausedUntil; delete out.adminNote;
  /* the Save the Date picture (share-card.js): only from our own Blob store */
  if (out.share) { const { img, wide } = out.share, sh = {}; if (blobUrlOk(img)) sh.img = img; if (blobUrlOk(wide)) sh.wide = wide; if (sh.img || sh.wide) out.share = sh; else delete out.share; }
  /* photos on the beach cards: only ones stored in our Blob store are published */
  if (out.beach && typeof out.beach === 'object') for (const v of Object.values(out.beach)) if (v && typeof v === 'object' && 'photo' in v && !blobUrlOk(v.photo)) delete v.photo;
  if (!['letter', 'typewriter', 'boarding', 'cafe', 'garden', 'moonlit', 'ivory', 'minimal', 'calligraphy', 'jaali', 'jasmine', 'velvet', 'ebru', 'sheesh', 'ivory-arch'].includes(out.template) && !/^(std|x|arch)-[a-z0-9-]{2,30}$/.test(String(out.template))) out.template = 'letter';
  return out;
}

export async function mail(to, subject, html, attachments) {
  if (!ENV.resend || !ENV.mailFrom || !to) { console.error('mail skipped', { resend: !!ENV.resend, from: !!ENV.mailFrom, to: !!to }); return false; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ENV.resend}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: ENV.mailFrom, to: [to], subject, html, ...(attachments ? { attachments } : {}) }),
  });
  if (!r.ok) console.error('mail failed', r.status, (await r.text().catch(() => '')).slice(0, 300));
  return r.ok;
}

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- visit counting (Upstash Redis on Vercel; off until its env vars exist) ---------- */
const RURL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '', RTOK = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
export const redisOn = () => !!(RURL && RTOK);
export async function redis(cmds) {
  const r = await fetch(`${RURL}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${RTOK}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).map(x => x.result);
}
export const istDay = (t = Date.now()) => new Date(t + 19800000).toISOString().slice(0, 10);   // the day in India

export const blobUrlOk = u => typeof u === 'string' && /^https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\//.test(u);

/* Publish a paid order. Called by /api/confirm (the customer's browser) and by /api/webhook (Razorpay), whichever comes
   first; the second call finds the file already written for the same order and simply returns the link. */
/* templates that cost more or less than the standard price (keep in step with templates.js) */
export const PRICES = { letter: 199, typewriter: 199, boarding: 199, cafe: 199, garden: 199, moonlit: 199, ivory: 199, minimal: 199, calligraphy: 199, jaali: 199, jasmine: 199, velvet: 199, ebru: 199, sheesh: 199, 'ivory-arch': 299, 'arch-emerald': 299, 'arch-blush': 299, 'arch-navy': 299, 'arch-crimson': 299, 'arch-lavender': 299, 'arch-peach': 299, 'arch-blackgold': 299, 'arch-pearl': 299, 'arch-marigold': 299, 'arch-plum': 299 };
/* save the date cards (std-…) are 199 */
const inrFor = t => PRICES[t] || (/^(std|x)-[a-z0-9-]{2,30}$/.test(String(t)) ? 199 : ENV.price);
/* price by country: India pays in rupees, the UAE in dirhams, everyone else in US dollars. Keep in step with ZONES in site.js. */
export const ZONES = { IN: { code: 'INR', sym: '₹', price: 199, biz: 499, premium: 299 }, AE: { code: 'AED', sym: 'AED ', price: 19, biz: 49, premium: 39 }, XX: { code: 'USD', sym: '$', price: 8, biz: 15, premium: 15 } };
/* premium templates pay the premium price in every country (keep in step with premium: true in templates.js) */
export const PREMIUM = new Set(['ivory-arch', 'arch-emerald', 'arch-blush', 'arch-navy', 'arch-crimson', 'arch-lavender', 'arch-peach', 'arch-blackgold', 'arch-pearl', 'arch-marigold', 'arch-plum']);
/* business events pay the biz price: the occasions with tier 'biz' in occasions.js (keep in step) */
export const BIZ = new Set(['conference', 'meetup', 'hackathon', 'workshop', 'launch', 'opening', 'gala', 'expo']);
export const zoneOf = cc => { cc = String(cc || '').toUpperCase(); return cc === 'IN' ? 'IN' : cc === 'AE' ? 'AE' : 'XX'; };
/* the visitor's country from Vercel; without the header (local runs) it is India */
export const zoneReq = req => req.headers['x-vercel-ip-country'] ? zoneOf(req.headers['x-vercel-ip-country']) : 'IN';
export const zoneOfCurrency = c => ({ INR: 'IN', AED: 'AE', USD: 'XX' })[String(c || 'INR').toUpperCase()] || 'IN';
export const priceFor = (t, zone = 'IN', occ = '') => PREMIUM.has(String(t)) ? (z => BIZ.has(String(occ)) ? Math.max(z.biz, z.premium) : z.premium)(ZONES[zone] || ZONES.IN) : BIZ.has(String(occ)) ? (ZONES[zone] || ZONES.IN).biz : zone === 'IN' || !ZONES[zone] ? inrFor(t) : ZONES[zone].price;
export const money = (n, zone = 'IN') => (ZONES[zone] || ZONES.IN).sym + n;

/* ---------- small owner stores in Blob (admin/<name>.json, the newest copy wins) ----------
   list() and put() are counted by Vercel and the free plan stops the whole store when they run out, so where the newest copy is
   is remembered in Redis (at:<prefix>) and list() is only used when that is missing. The mark is taken away before a save and set
   again after it, so it never points at an older copy. A list that cannot be read is an error, never an empty list: saving an
   empty list over the real one would lose it. */
export const UNREAD = 'The saved data cannot be read just now. Nothing was changed. Please try again later.';
export const unread = () => Object.assign(new Error(UNREAD), { code: 503 });
const MARK = 86400;
const red1 = async cmd => { if (!redisOn()) return null; try { return (await redis([cmd]))[0]; } catch (e) { console.error('redis', cmd[0], String(e.message || e).slice(0, 100)); return null; } };
const newest = blobs => blobs.slice().sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
/* the newest JSON under a prefix: { data } or null when nothing was ever saved */
export async function newestJson(prefix) {
  const url = await red1(['GET', `at:${prefix}`]);
  if (url === 'none') return null;                                  // looked a moment ago: nothing saved here yet
  if (url) { try { const r = await fetch(url, { cache: 'no-store' }); if (r.ok) return { data: await r.json() }; } catch {} }
  try {
    const { blobs } = await list({ prefix });
    if (!blobs.length) { await red1(['SET', `at:${prefix}`, 'none', 'EX', 900, 'NX']); return null; }
    const b = newest(blobs)[0], r = await fetch(b.url, { cache: 'no-store' });
    if (!r.ok) throw new Error('status ' + r.status);
    const data = await r.json();
    await red1(url ? ['SET', `at:${prefix}`, b.url, 'EX', MARK] : ['SET', `at:${prefix}`, b.url, 'EX', MARK, 'NX']);
    return { data };
  } catch (e) { console.error('store read', prefix, String(e.message || e).slice(0, 200)); throw unread(); }
}
/* save a new copy under a prefix and keep the newest `keep` copies */
export async function saveNewest(prefix, path, data, keep = 1, tidy = true) {
  let was = '';
  if (redisOn()) { try { was = (await redis([['GET', `at:${prefix}`], ['DEL', `at:${prefix}`]]))[0] || ''; } catch { throw unread(); } }
  const up = await put(path, JSON.stringify(data), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
  await red1(['SET', `at:${prefix}`, up.url, 'EX', MARK]);
  if (keep === 1 && was.startsWith('http')) await del(was).catch(() => {});
  else if (tidy) try {
    const drop = newest((await list({ prefix })).blobs).filter(b => b.url !== up.url).slice(keep - 1).map(b => b.url);
    if (drop.length) await del(drop);
  } catch (e) { console.error('store tidy', prefix, String(e.message || e).slice(0, 200)); }
}
export async function readStore(name, def) { const x = await newestJson(`admin/${name}-`); return x ? x.data : def; }
/* the same, for small settings the site can do without for a moment; never use it before a save */
export const peekStore = (name, def) => readStore(name, def).catch(() => def);
export const writeStore = (name, data) => saveNewest(`admin/${name}-`, `admin/${name}.json`, data);
/* files that visitors leave to be read later (forms, reviews, questions). An empty box is remembered for 15 minutes. */
export async function boxList(prefix) {
  if (await red1(['GET', `empty:${prefix}`])) return [];
  const { blobs } = await list({ prefix });
  if (!blobs.length) await red1(['SET', `empty:${prefix}`, '1', 'EX', 900]);
  return blobs;
}
export const boxFull = (...prefixes) => red1(['DEL', ...prefixes.map(p => `empty:${p}`)]);
/* the "Take new orders" switch in the admin panel */
export const ordersOpen = async () => (await peekStore('flags', {})).ordersOpen !== false;
export const CLOSED = 'We are not taking new orders just now. Please message us on WhatsApp.';

/* ---------- collaborator accounts ----------
   A signed-in collaborator (token from api/login.js) gets their own price: freePages free pages, then discountPct % off.
   Every page they publish is written to their ledger in Blob (pledger/<id>/...), which keeps their full record
   even after an invitation is removed. */
export async function partnerFrom(tok) {
  const { partnerOf } = await import('./_admin.js');
  const id = partnerOf(tok);
  if (!id) return null;
  const p = (await readStore('partners', [])).find(x => x.id === id);
  return p && p.loginOn && p.status !== 'ended' ? p : null;
}
export async function ledgerOf(id) {
  if (!/^[a-z0-9-]{1,40}$/.test(String(id))) return [];
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix: `pledger/${id}/`, limit: 1000, cursor });
    out.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const got = await Promise.all(out.slice(0, 2000).map(b => fetch(b.url).then(r => r.ok ? r.json() : null).catch(() => null)));
  return got.filter(Boolean).sort((a, b) => (b.at || '').localeCompare(a.at || ''));
}
export const ledgerAdd = (id, entry) => put(`pledger/${id}/${Date.now()}.json`, JSON.stringify({ ...entry, at: new Date().toISOString() }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }).catch(e => console.error('ledger not written', id, String(e.message || e).slice(0, 200)));
/* what a collaborator may do; the admin switches each one on or off on their page */
export const PERMS = { create: true, sales: true, password: true, activity: true, codes: false, domains: true };
export const permsOf = p => ({ ...PERMS, ...((p && p.perms) || {}) });
export const loginLog = (id, req, ok) => put(`plogins/${String(id).replace(/[^a-z0-9-]/g, '').slice(0, 40) || 'unknown'}/${Date.now()}.json`, JSON.stringify({
  at: new Date().toISOString(), ok: !!ok, ip: String((req.headers['x-forwarded-for'] || '').split(',')[0]).trim().slice(0, 45),
  city: decodeURIComponent(String(req.headers['x-vercel-ip-city'] || '')).slice(0, 60), country: String(req.headers['x-vercel-ip-country'] || '').slice(0, 4),
  device: /mobile|android|iphone|ipad/i.test(req.headers['user-agent'] || '') ? 'Phone' : 'Computer', ua: String(req.headers['user-agent'] || '').slice(0, 160),
}), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }).catch(() => {});
export async function loginsOf(id, n = 60) {
  const { blobs } = await list({ prefix: `plogins/${id}/`, limit: 1000 });
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const got = await Promise.all(blobs.slice(0, n).map(b => fetch(b.url).then(r => r.ok ? r.json() : null).catch(() => null)));
  return got.filter(Boolean);
}
export async function partnerQuote(p, tpl, zone = 'IN', occ = '') {
  if (!permsOf(p).create) return { error: 'Your collaborator account cannot make pages just now. Please contact us.' };
  const base = priceFor(tpl, zone, occ), currency = (ZONES[zone] || ZONES.IN).code;
  /* a business account: Save the Date cards are included up to its monthly allowance while its plan is open */
  if (p.kind === 'business' && String(tpl).startsWith('std-') && +p.cardsPerMonth > 0) {
    const { planOf, cardsUsed } = await import('./_biz.js');
    const plan = planOf(p), used = await cardsUsed(p);
    if (plan.open && used < plan.cardsPerMonth) return { price: 0, base, off: base, code: '', label: `Included in your plan (${plan.cardsPerMonth - used} of ${plan.cardsPerMonth} left this month)`, partner: p.id, currency };
  }
  const used = p.freePages > 0 ? (await ledgerOf(p.id)).filter(e => e.free).length : 0;
  if (p.freePages > 0 && used < p.freePages) return { price: 0, base, off: base, code: '', label: `Free page (${p.freePages - used} of ${p.freePages} left)`, partner: p.id, currency };
  const pct = Math.max(0, Math.min(100, +p.discountPct || 0)), price = Math.max(0, base - Math.round(base * pct / 100));
  return { price, base, off: base - price, code: '', label: p.kind === 'business' ? (pct ? `Your business price, ${pct}% off` : 'Usual price') : pct ? `Collaborator price, ${pct}% off` : 'Collaborator price', partner: p.id, currency };
}

/* ---------- discount and redeem codes ----------
   Kept in the Vercel environment variable DISCOUNT_CODES as JSON, so they never appear in the public pages. Example:
   {"EID20":{"pct":20,"max":50,"until":"2027-03-31"},"FRIENDS":{"off":50},"GIFT":{"pct":100,"max":5,"tpl":["cafe"]}}
   pct = percent off, off = rupees off, max = how many paid orders may use it, until = last day (IST), tpl = only these templates.
   Each use is recorded in Blob under codes/<CODE>/ once the invitation is published. */
/* Codes made in the admin panel (control.html) are kept in Blob (admin/codes.json) and override these; disabled ones are left out. */
export const codeList = async () => {
  const out = {};
  try { const o = JSON.parse(process.env.DISCOUNT_CODES || '{}'); for (const k in o) out[k.trim().toUpperCase()] = o[k]; } catch {}
  const saved = await readStore('codes', {});
  for (const k in saved) out[k.trim().toUpperCase()] = saved[k];
  /* codes a business made for one of its customers' Save the Date (api/_biz.js), kept apart so neither store overwrites the other */
  const biz = await readStore('bizcodes', {});
  for (const k in biz) if (!out[k]) out[k] = biz[k];
  for (const k in out) if (out[k] && out[k].disabled) delete out[k];
  return out;
};
const usesOf = async code => (await list({ prefix: `codes/${code}/`, limit: 1000 })).blobs.length;
export async function quote(raw, tpl, partner, zone = 'IN', occ = '') {
  if (!ZONES[zone]) zone = 'IN';
  if (partner) return partnerQuote(partner, tpl, zone, occ);
  const base = priceFor(tpl, zone, occ), currency = ZONES[zone].code;
  const code = String(raw || '').trim().toUpperCase().slice(0, 30);
  if (!code) return { price: base, base, off: 0, code: '', currency };
  const c = (await codeList())[code];
  if (!c) return { error: 'This code is not valid.' };
  if (c.until && Date.now() > new Date(`${c.until}T23:59:59+05:30`).getTime()) return { error: 'This code has expired.' };
  if (Array.isArray(c.tpl) && c.tpl.length && !c.tpl.some(t => t === tpl || (t.endsWith('*') && String(tpl).startsWith(t.slice(0, -1))))) return { error: c.tpl.length === 1 && c.tpl[0] === 'std-*' ? 'This code is for a Save the Date card. Please pick a Save the Date design.' : 'This code does not work for this template.' };
  if (c.max && await usesOf(code) >= c.max) return { error: c.biz ? 'This code has already been used for a card.' : 'This code has been fully used.' };
  /* a rupee amount off (off) is scaled to the visitor's currency */
  const flat = zone === 'IN' && !BIZ.has(String(occ)) ? +c.off || 0 : Math.round((+c.off || 0) * base / inrFor(tpl));
  let price = base - (c.pct ? Math.round(base * Math.min(100, +c.pct) / 100) : Math.min(base, flat));
  price = Math.max(0, Math.round(price));
  return { price, base, off: base - price, code, label: c.biz && price === 0 ? `a gift from ${c.from || 'your venue'}` : c.pct ? `${+c.pct}% off` : `${money(base - price, zone)} off`, currency, ...(c.biz && c.booking ? { biz: c.biz, booking: c.booking } : {}) };
}
export const markUsed = (code, ref, slug, more = {}) => code ? Promise.all([put(`codes/${code}/${String(ref).replace(/[^\w-]/g, '')}.json`, JSON.stringify({ code, ref, slug, at: new Date().toISOString(), ...more }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' }).catch(e => console.error('code use not recorded', code, String(e.message || e).slice(0, 200))), pushCodeSale(code, slug, more.amount, more.currency)]) : null;
/* tell the collaborator who owns a code that it was just used (push notification on partner.html) */
async function pushCodeSale(code, slug, amount, cur) {
  try {
    const bc = (await readStore('bizcodes', {}))[code];
    if (bc && bc.biz) { const { bizCodeUsed } = await import('./_biz.js'); return bizCodeUsed(code, slug); }
    let c = (await readStore('codes', {}))[code];
    if (!c) { try { c = JSON.parse(process.env.DISCOUNT_CODES || '{}')[code] || Object.entries(JSON.parse(process.env.DISCOUNT_CODES || '{}')).find(([k]) => k.toUpperCase() === code)?.[1]; } catch {} }
    if (!c || !c.partner) return;
    const { notifyPartner } = await import('./_push.js');
    await notifyPartner(c.partner, { title: `Your code ${code} was used`, body: `${slug}.${ENV.domain}${+amount > 0 ? ` · ${money(+amount, zoneOfCurrency(cur))} paid` : ' · free with the code'}`, tag: `code-${slug}` });
  } catch (e) { console.error('code push', String(e.message || e).slice(0, 200)); }
}

export async function publish(orderId) {
  const r = await rzp(`orders/${encodeURIComponent(orderId)}`);
  const order = await r.json();
  const nt = order.notes || {}, due = +nt.amt || Math.round(priceFor(nt.tpl, zoneOfCurrency(order.currency), nt.occ) * 100);
  if (!r.ok || order.status !== 'paid' || order.amount < due) return { code: 402, error: 'Payment is not complete yet.' };
  const { slug, phone, email, pending } = nt;
  const have = await readInvite(slug);
  if (have && have.orderId === orderId) return { code: 200, link: `https://${slug}.${ENV.domain}`, until: have.activeUntil, mailed: false, already: true };
  if (!blobUrlOk(pending)) return { code: 400, error: 'Your design could not be found. Contact us with your payment ID.' };
  const pr = await fetch(pending);
  if (!pr.ok) return { code: 400, error: 'Your design could not be found. Contact us with your payment ID.' };
  const saved = await pr.json();
  const paid = (order.amount_paid || order.amount) / 100, zone = zoneOfCurrency(order.currency);
  /* the address was free when the order was made; if another couple's payment took it since, this paid page gets the next free one */
  let out = null, at = slug;
  for (at of slugNext(slug, String((saved.cfg && saved.cfg.event && saved.cfg.event.date) || ''), null, orderId.slice(-6).toLowerCase())) {
    const h = at === slug ? have : await readInvite(at);
    if (h && h.orderId === orderId) return { code: 200, link: `https://${at}.${ENV.domain}`, until: h.activeUntil, mailed: false, already: true };
    if (h) continue;
    if (at !== slug && saved.cfg) delete saved.cfg.share; /* that picture shows the first address */
    try { out = await finish({ ref: orderId, slug: at, phone, email, saved, partner: nt.pid || '', amount: paid, zone, note: `order ${orderId}${nt.code ? ', code ' + nt.code : ''}${nt.pid ? ', collaborator ' + nt.pid : ''}` }); break; }
    catch (e) { const now = await readInvite(at); if (!now) throw e; if (now.orderId === orderId) return { code: 200, link: `https://${at}.${ENV.domain}`, until: now.activeUntil, mailed: false, already: true }; }
  }
  if (!out) return { code: 409, error: 'This address is already live. Contact us with your payment ID and we will publish yours.' };
  if (out.code === 200 && !out.already && nt.code) await markUsed(nt.code, orderId, at, { amount: paid, currency: order.currency || 'INR', tpl: nt.tpl || '' });
  return out;
}

/* Write a paid (or fully redeemed) design as invitations/<slug>.json and email the link. */
export async function finish({ ref, slug, phone, email, saved, note, partner = '', amount = 0, zone = 'IN' }) {
  const link = `https://${slug}.${ENV.domain}`, orderId = ref;
  const data = cleanConfig(saved.cfg);
  if (!data) return { code: 400, error: 'Your design could not be read. Contact us with your payment ID.' };
  const from = new Date(), until = new Date(from.getTime() + ENV.days * 864e5), d = x => x.toISOString().slice(0, 10);
  data.activeFrom = d(from); data.activeUntil = d(until); data.orderId = orderId;
  if (partner) data.partner = partner;
  data.music = data.music || {};
  if (blobUrlOk(saved.songUrl)) data.music.file = saved.songUrl;
  delete data.music.fileName;
  try { await writeInvite(slug, data, `Invitation ${slug} (${note})`); }
  catch (e) { const again = await readInvite(slug); if (again && again.orderId === orderId) return { code: 200, link, until: again.activeUntil, mailed: false, already: true }; throw e; }
  const names = `${esc(data.groom && (data.groom.short || data.groom.name))} & ${esc(data.bride && (data.bride.short || data.bride.name))}`;
  if (partner) await ledgerAdd(partner, { slug, tpl: data.template || '', ref: orderId, amount: +amount || 0, currency: (ZONES[zone] || ZONES.IN).code, free: !(+amount > 0), couple: [data.groom && (data.groom.short || data.groom.name), data.bride && (data.bride.short || data.bride.name)].filter(Boolean).join(' & '), until: d(until) });
  const html = `<p>Assalamu alaikum,</p><p>Your invitation for <b>${names}</b> is ready. It goes live within a couple of minutes at:</p><p style="font-size:18px"><a href="${esc(link)}">${esc(link)}</a></p><p>It stays live until ${esc(d(until))}. Share it on WhatsApp with everyone you love.</p><p>Order: ${esc(orderId)}</p>`;
  const mailed = await mail(email, 'Your invitation is ready', html);
  if (ENV.ownerEmail) await mail(ENV.ownerEmail, `New order: ${slug}`, `<p>${names} · ${esc(link)}</p><p>WhatsApp: ${esc(phone)} · Email: ${esc(email || '-')}</p><p>${esc(note)}, live until ${esc(d(until))}</p>`);
  try {
    const { notifyAdmin, notifyPartner } = await import('./_push.js');
    const who = [data.groom && (data.groom.short || data.groom.name), data.bride && (data.bride.short || data.bride.name)].filter(Boolean).join(' & ');
    await Promise.all([
      notifyAdmin({ title: +amount > 0 ? `New order · ${money(+amount, zone)}` : 'New page published', body: `${who ? who + ' · ' : ''}${slug}.${ENV.domain}${partner ? ' · by ' + partner : ''}`, tag: `order-${slug}` }),
      partner ? notifyPartner(partner, { title: 'Your page is live', body: `${who ? who + ' · ' : ''}${slug}.${ENV.domain}`, tag: `page-${slug}` }) : 0,
    ]);
  } catch (e) { console.error('order push', String(e.message || e).slice(0, 200)); }
  if (waOn() && waNumber(phone)) await waText(waNumber(phone), `Alhamdulillah, your invitation is ready! 🎉\n\n${link}\n\nIt stays live until ${d(until)}.${STATUS_VIDEO ? ' Your 1080p video for WhatsApp Status and Instagram Story will arrive here in about 20 minutes.' : ''}`).catch(() => {});
  await videoJob({ slug, phone, email }).catch(e => console.error('video job failed', String(e.message || e).slice(0, 200)));
  return { code: 200, link, until: d(until), mailed };
}

/* ---------- the Status / Story video ----------
   A paid invitation is rendered by the GitHub workflow "Invitation video" (.github/workflows/video.yml). The couple's
   contact details never go to GitHub (the repository is public): they wait in Blob under jobs/<job>.json, and the
   workflow only gets the address and the job number. When the film is ready it calls /api/deliver, which sends it. */
export async function videoJob({ slug, phone, email }) {
  if (!STATUS_VIDEO || !ENV.ghToken || !ENV.ghRepo) return false;
  const job = crypto.randomBytes(9).toString('hex');
  await put(`jobs/${job}.json`, JSON.stringify({ slug, phone: String(phone || ''), email: String(email || ''), at: new Date().toISOString() }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
  const r = await fetch(`https://api.github.com/repos/${ENV.ghRepo}/actions/workflows/video.yml/dispatches`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${ENV.ghToken}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    body: JSON.stringify({ ref: ENV.ghBranch, inputs: { slug, job } }),
  });
  if (!r.ok) console.error('video workflow not started', r.status, (await r.text().catch(() => '')).slice(0, 200));
  return r.ok;
}
export async function readJob(job) {
  if (!/^[a-f0-9]{18}$/.test(String(job))) return null;
  const { blobs } = await list({ prefix: `jobs/${job}` });
  if (!blobs.length) return null;
  const r = await fetch(blobs[0].url, { cache: 'no-store' });
  return r.ok ? r.json() : null;
}
export const videoSig = (slug, job, url) => crypto.createHmac('sha256', ENV.videoSecret).update(`${slug}|${job}|${url}`).digest('hex');

/* ---------- an order started from WhatsApp: keep the design and open a Razorpay order for it (as order.js does) ---------- */
export async function startOrder({ slug, phone, email, cfg, songUrl, via, zone = 'IN' }) {
  if (!(await ordersOpen())) throw new Error(CLOSED);
  const q = await quote('', cfg.template, null, zone, cfg.occ);
  const kept = await put(`pending/${slug}.json`, JSON.stringify({ slug, cfg, songUrl: blobUrlOk(songUrl) ? songUrl : '' }), { access: 'public', addRandomSuffix: true, contentType: 'application/json' });
  const r = await rzp('orders', {
    method: 'POST',
    body: JSON.stringify({ amount: Math.round(q.price * 100), currency: q.currency, receipt: `inv-${slug}`.slice(0, 40), notes: { vid: String(via || 'wa').slice(0, 24), tpl: String(cfg.template || 'letter').slice(0, 20), occ: String(cfg.occ || '').slice(0, 20), amt: Math.round(q.price * 100), code: '', slug, phone: String(phone).slice(0, 20), email: String(email || '').slice(0, 120), pending: kept.url } }),
  });
  const o = await r.json();
  if (!r.ok) throw new Error('razorpay ' + r.status + ' ' + JSON.stringify(o.error || o).slice(0, 200));
  return { orderId: o.id, amount: o.amount, price: q.price, currency: q.currency };
}
