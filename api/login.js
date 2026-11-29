// Sign-in for insights.html. The password itself is never stored: ADMIN_PASS_HASH holds "scrypt$<salt>$<hash>".
// A correct username and password returns a signed token that lasts 7 days.
import { send } from './_lib.js';
import { passOk, makeToken, ADMIN_USER } from './_admin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!process.env.ADMIN_PASS_HASH) return send(res, 503, { error: 'Sign-in is not set up yet.' });
  const { user, pass } = req.body || {};
  const ok = typeof user === 'string' && typeof pass === 'string' && user.trim().toLowerCase() === ADMIN_USER && passOk(pass);
  if (!ok) { await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: 'Wrong username or password.' }); }
  send(res, 200, { token: makeToken(), days: 7 });
}
