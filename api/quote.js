// Check a discount or redeem code for the designer's pay step. The final price is always worked out again on the server.
import { send, cleanConfig, quote } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const { code, template } = req.body || {};
  if (!String(code || '').trim()) return send(res, 400, { error: 'Please enter a code.' });
  try {
    const q = await quote(code, typeof template === 'string' ? template.slice(0, 20) : 'letter');
    if (q.error) return send(res, 400, { error: q.error });
    send(res, 200, { price: q.price, base: q.base, off: q.off, code: q.code, label: q.label });
  } catch (e) {
    console.error('quote failed', String(e.message || e).slice(0, 300));
    send(res, 500, { error: 'Could not check the code. Please try again.' });
  }
}
