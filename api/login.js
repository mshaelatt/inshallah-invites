// Sign-in for insights.html. The password itself is never stored: ADMIN_PASS_HASH holds "scrypt$<salt>$<hash>".
// A correct username and password returns a signed token that lasts 7 days.
import { send, readStore, loginLog } from './_lib.js';
import { passOk, makeToken, ADMIN_USER, hashOk, makePartnerToken } from './_admin.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!process.env.ADMIN_PASS_HASH) return send(res, 503, { error: 'Sign-in is not set up yet.' });
  const { user, pass, partner } = req.body || {};
  /* a collaborator's own account (partner.html) */
  if (partner !== undefined) {
    const id = String(partner || '').trim().toLowerCase();
    let all; try { all = await readStore('partners', []); } catch { return send(res, 503, { error: 'Sign-in is not working just now. Your account is safe. Please try again later.' }); }
    /* a lodge's reception, supervisor or another owner signs in as <account>.<name> */
    if (id.includes('.')) { const { staffLogin } = await import('./_stay.js'); return staffLogin(req, res, all, id, String(pass || '')); }
    const p = all.find(x => x.id === id);
    if (!p || !p.loginOn || p.status === 'ended' || !hashOk(String(pass || ''), p.passHash)) { if (p) await loginLog(p.id, req, false); await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: 'Wrong collaborator id or password.' }); }
    await loginLog(p.id, req, true);
    return send(res, 200, { token: makePartnerToken(p.id), name: p.name, id: p.id, days: 30, kind: ['business', 'stay'].includes(p.kind) ? p.kind : 'creator' });
  }
  const ok = typeof user === 'string' && typeof pass === 'string' && user.trim().toLowerCase() === ADMIN_USER && await passOk(pass);
  if (!ok) { await new Promise(r => setTimeout(r, 900)); return send(res, 401, { error: 'Wrong username or password.' }); }
  send(res, 200, { token: makeToken(), days: 7 });
}
