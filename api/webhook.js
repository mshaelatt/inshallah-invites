// Razorpay webhook (events: order.paid). Publishes the invitation even if the customer closed the page after paying.
import crypto from 'node:crypto';
import { ENV, publish } from './_lib.js';

const json = (code, obj) => new Response(JSON.stringify(obj), { status: code, headers: { 'Content-Type': 'application/json' } });

export async function POST(request) {
  if (!ENV.hookSecret || !ENV.rzpId || !ENV.rzpSecret || !ENV.ghToken || !ENV.ghRepo) return json(503, { error: 'not set up' });
  const raw = await request.text();
  const sig = request.headers.get('x-razorpay-signature') || '';
  const want = crypto.createHmac('sha256', ENV.hookSecret).update(raw).digest('hex');
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return json(400, { error: 'bad signature' });
  let ev; try { ev = JSON.parse(raw); } catch (_) { return json(400, { error: 'bad body' }); }
  const orderId = ev && ev.payload && ((ev.payload.order && ev.payload.order.entity && ev.payload.order.entity.id) || (ev.payload.payment && ev.payload.payment.entity && ev.payload.payment.entity.order_id));
  if (!orderId || !['order.paid', 'payment.captured'].includes(ev.event)) return json(200, { ignored: true });
  try { const out = await publish(orderId); return json(200, { code: out.code, link: out.link || '' }); }
  catch (e) { return json(500, { error: String(e.message || e) }); }
}
