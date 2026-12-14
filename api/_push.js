// Web push notifications for the admin panel (control.html) and collaborator accounts (partner.html).
// Standard Web Push (RFC 8291 payload encryption, RFC 8292 VAPID), built on node:crypto, so no extra package.
// Keys: VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY in Vercel if set (base64url, raw P-256), otherwise a pair made once
// and kept in the Blob store admin/pushkeys-*.json. Subscriptions are the Blob store admin/push-*.json:
// { admin: [sub, ...], partners: { <id>: [sub, ...] } }. A subscription the push service says is gone (404/410) is dropped.
import crypto from 'node:crypto';
import { ENV, readStore, writeStore } from './_lib.js';

const b64u = b => Buffer.from(b).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');

let KEYS = null;
async function keys() {
  if (KEYS) return KEYS;
  const pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (pub && priv) {
    const raw = unb64u(pub);
    KEYS = { pub, jwk: { kty: 'EC', crv: 'P-256', x: b64u(raw.subarray(1, 33)), y: b64u(raw.subarray(33, 65)), d: priv } };
    return KEYS;
  }
  let k = await readStore('pushkeys', null);
  if (!k || !k.jwk) {
    const { privateKey } = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
    const jwk = privateKey.export({ format: 'jwk' });
    k = { jwk: { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, d: jwk.d } };
    k.pub = b64u(Buffer.concat([Buffer.from([4]), unb64u(jwk.x), unb64u(jwk.y)]));
    await writeStore('pushkeys', k);
  }
  KEYS = k;
  return KEYS;
}
export const publicKey = async () => (await keys()).pub;

function vapidAuth(endpoint, k) {
  const aud = new URL(endpoint).origin;
  const head = b64u(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const body = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: `mailto:${process.env.OWNER_EMAIL || 'hello@' + (ENV.domain || 'inshallahinvites.com')}` }));
  const key = crypto.createPrivateKey({ key: k.jwk, format: 'jwk' });
  const sig = crypto.sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' });
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${k.pub}`;
}

function encrypt(sub, text) {
  const uaPub = unb64u(sub.keys.p256dh), auth = unb64u(sub.keys.auth);
  const ecdh = crypto.createECDH('prime256v1');
  const asPub = ecdh.generateKeys();
  const shared = ecdh.computeSecret(uaPub);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', shared, auth, Buffer.concat([Buffer.from('WebPush: info\0'), uaPub, asPub]), 32));
  const salt = crypto.randomBytes(16);
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: aes128gcm\0'), 16));
  const nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, Buffer.from('Content-Encoding: nonce\0'), 12));
  const c = crypto.createCipheriv('aes-128-gcm', cek, nonce);
  const ct = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
  const rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([asPub.length]), asPub, ct]);
}

/* send one notification to one subscription: true sent, false gone (drop it), null failed for now */
async function sendOne(sub, msg) {
  try {
    const k = await keys();
    const r = await fetch(sub.endpoint, {
      method: 'POST',
      headers: { Authorization: vapidAuth(sub.endpoint, k), TTL: '86400', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream' },
      body: encrypt(sub, JSON.stringify(msg)),
    });
    if (r.status === 404 || r.status === 410) return false;
    if (!r.ok) { console.error('push', r.status, (await r.text()).slice(0, 200)); return null; }
    return true;
  } catch (e) { console.error('push failed', String(e.message || e).slice(0, 200)); return null; }
}

export const subOk = s => s && typeof s.endpoint === 'string' && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 1000 && s.keys && typeof s.keys.p256dh === 'string' && typeof s.keys.auth === 'string';
const clean = s => ({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth }, at: new Date().toISOString() });

/* who: 'admin' or a collaborator id. on: true to add, false to remove. */
export async function subscribe(who, sub, on) {
  if (!subOk(sub)) return false;
  const st = await readStore('push', { admin: [], partners: {} });
  st.admin = st.admin || []; st.partners = st.partners || {};
  const list = who === 'admin' ? st.admin : (st.partners[who] = st.partners[who] || []);
  const i = list.findIndex(x => x.endpoint === sub.endpoint);
  if (i >= 0) list.splice(i, 1);
  if (on) list.unshift(clean(sub));
  if (list.length > 20) list.length = 20;
  if (who !== 'admin' && !list.length) delete st.partners[who];
  await writeStore('push', st);
  return true;
}

async function notify(who, msg) {
  try {
    const st = await readStore('push', { admin: [], partners: {} });
    const list = (who === 'admin' ? st.admin : (st.partners || {})[who]) || [];
    if (!list.length) return 0;
    const got = await Promise.all(list.map(s => sendOne(s, msg)));
    if (got.includes(false)) {
      const gone = new Set(list.filter((s, i) => got[i] === false).map(s => s.endpoint));
      const now = await readStore('push', { admin: [], partners: {} });
      if (who === 'admin') now.admin = (now.admin || []).filter(s => !gone.has(s.endpoint));
      else if (now.partners && now.partners[who]) now.partners[who] = now.partners[who].filter(s => !gone.has(s.endpoint));
      await writeStore('push', now);
    }
    return got.filter(x => x === true).length;
  } catch (e) { console.error('notify', who, String(e.message || e).slice(0, 200)); return 0; }
}
export const notifyAdmin = msg => notify('admin', { url: '/control.html', ...msg });
export const notifyPartner = (id, msg) => id ? notify(String(id), { url: '/partner.html', ...msg }) : 0;
