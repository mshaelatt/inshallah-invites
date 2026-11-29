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
export function tokenOk(token) {
  if (!HASH() || typeof token !== 'string' || !token.includes('.')) return false;
  const [body, sig] = token.split('.');
  const want = crypto.createHmac('sha256', key()).update(body).digest();
  let got; try { got = Buffer.from(sig, 'base64url'); } catch { return false; }
  if (!same(got, want)) return false;
  try { const d = JSON.parse(Buffer.from(body, 'base64url').toString()); return d.u === ADMIN_USER && d.exp > Date.now(); } catch { return false; }
}
