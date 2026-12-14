// Owner sign-in helpers (files starting with _ are not endpoints).
import crypto from 'node:crypto';

export const ADMIN_USER = (process.env.ADMIN_USER || 'inshallahadmin').trim().toLowerCase();
const HASH = () => process.env.ADMIN_PASS_HASH || '';
const key = () => crypto.createHash('sha256').update('insights-session:' + HASH()).digest();
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);

export function passOk(pass) {
  const [kind, salt, hex] = HASH().split('$');
  if (kind !== 'scrypt' || !salt || !hex) return false;
  const got = crypto.scryptSync(pass, salt, 32, { N: 16384, r: 8, p: 1 });
  return same(got, Buffer.from(hex, 'hex'));
}
export function makeToken(days = 7) {
  const body = Buffer.from(JSON.stringify({ u: ADMIN_USER, exp: Date.now() + days * 864e5 })).toString('base64url');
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
export function tokenOk(token) {
  if (!HASH() || typeof token !== 'string' || !token.includes('.')) return false;
  const [body, sig] = token.split('.');
  const want = crypto.createHmac('sha256', key()).update(body).digest();
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return false; }
  if (!same(got, want)) return false;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.u === ADMIN_USER && d.exp > Date.now(); } catch { return false; }
}
