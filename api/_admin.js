// Owner sign-in helpers (files starting with _ are not endpoints).
import crypto from 'node:crypto';
import { peekStore, writeStore } from './_lib.js';

export const ADMIN_USER = (process.env.ADMIN_USER || 'inshallahadmin').trim().toLowerCase();
const HASH = () => process.env.ADMIN_PASS_HASH || '';
const key = () => crypto.createHash('sha256').update('insights-session:' + HASH()).digest();
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);

/* The admin password can be changed in the admin panel: its scrypt hash is kept in Blob (admin/auth-*.json) and wins
   over ADMIN_PASS_HASH. Setting a new ADMIN_PASS_HASH in Vercel still works as a way back in: the stored one is
   used only while the Vercel value is the one it was saved alongside (envSeen). */
const envSeen = () => crypto.createHash('sha256').update('env:' + HASH()).digest('hex').slice(0, 24);
async function auth() { const a = await peekStore('auth', {}); return a && a.hash && a.envSeen === envSeen() ? a : {}; }
export async function passOk(pass) {
  const [kind, salt, hex] = ((await auth()).hash || HASH()).split('$');
  if (kind !== 'scrypt' || !salt || !hex || typeof pass !== 'string') return false;
  const got = crypto.scryptSync(pass, salt, 32, { N: 16384, r: 8, p: 1 });
  return same(got, Buffer.from(hex, 'hex'));
}
/* save a new admin password; signOut makes every token issued before now stop working */
export async function setAdminPass(pass, signOut) {
  const salt = crypto.randomBytes(16).toString('hex');
  const now = Date.now(), old = await auth();
  await writeStore('auth', { hash: `scrypt$${salt}$${crypto.scryptSync(pass, salt, 32, { N: 16384, r: 8, p: 1 }).toString('hex')}`, envSeen: envSeen(), since: signOut ? now - 1000 : (old.since || 0), at: new Date(now).toISOString() });
}
export function makeToken(days = 7) {
  const body = Buffer.from(JSON.stringify({ u: ADMIN_USER, exp: Date.now() + days * 864e5, iat: Date.now() })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', key()).update(body).digest('base64url');
}
/* collaborator accounts (partner.html): their own password hash is kept in the collaborators store, never the password */
export function hashPass(pass) {
  const salt = crypto.randomBytes(16).toString('hex');
  return `scrypt$${salt}$${crypto.scryptSync(pass, salt, 32, { N: 16384, r: 8, p: 1 }).toString('hex')}`;
}
export function hashOk(pass, stored) {
  const [kind, salt, hex] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !salt || !hex || typeof pass !== 'string') return false;
  return same(crypto.scryptSync(pass, salt, 32, { N: 16384, r: 8, p: 1 }), Buffer.from(hex, 'hex'));
}
const pkey = () => crypto.createHash('sha256').update('partner-session:' + HASH()).digest();
export function makePartnerToken(id, days = 30) {
  const body = Buffer.from(JSON.stringify({ p: id, exp: Date.now() + days * 864e5 })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', pkey()).update(body).digest('base64url');
}
/* the collaborator id inside a valid token, or '' */
export function partnerOf(token) {
  if (!HASH() || typeof token !== 'string' || !token.includes('.')) return '';
  const [body, sig] = token.split('.');
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return ''; }
  if (!same(got, crypto.createHmac('sha256', pkey()).update(body).digest())) return '';
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.exp > Date.now() && typeof d.p === 'string' ? d.p : ''; } catch { return ''; }
}
/* staff of a lodge account (lodge.html): { p: account, m: staff member, v: raised to end their old sign-ins }. Signed with its own
   key, so it is never taken for the account's own sign-in. */
const skey = () => crypto.createHash('sha256').update('stay-staff-session:' + HASH()).digest();
export function makeStaffToken(p, m, v, days = 30) {
  const body = Buffer.from(JSON.stringify({ p, m, v, exp: Date.now() + days * 864e5 })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', skey()).update(body).digest('base64url');
}
export function staffOf(token) {
  if (!HASH() || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return null; }
  if (!same(got, crypto.createHmac('sha256', skey()).update(body).digest())) return null;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.exp > Date.now() && typeof d.p === 'string' && typeof d.m === 'string' ? d : null; } catch { return null; }
}
export async function tokenOk(token) {
  if (!HASH() || typeof token !== 'string' || !token.includes('.')) return false;
  const [body, sig] = token.split('.');
  const want = crypto.createHmac('sha256', key()).update(body).digest();
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return false; }
  if (!same(got, want)) return false;
  let d; try { d = JSON.parse(Buffer.from(body, 'base64url').toString()); } catch { return false; }
  if (d.u !== ADMIN_USER || !(d.exp > Date.now())) return false;
  const { since } = await auth();
  return !since || (d.iat || 0) >= since;
}
