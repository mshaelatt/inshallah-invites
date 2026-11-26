// Step 2 of automatic payment: the customer's browser reports the payment; check it with Razorpay and publish.
import { needs, send, signatureOk, publish } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (!needs(res, ['rzpId', 'rzpSecret', 'ghToken', 'ghRepo', 'domain'])) return;
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: sig } = req.body || {};
  if (!orderId || !paymentId || !signatureOk(orderId, paymentId, sig)) return send(res, 400, { error: 'We could not verify this payment. If money was taken, contact us with your payment ID.', paymentId });
  try {
    const out = await publish(orderId);
    if (out.code !== 200) return send(res, out.code, { error: out.error, paymentId });
    send(res, 200, { link: out.link, until: out.until, mailed: out.mailed, paymentId });
  } catch (e) {
    send(res, 500, { error: 'Payment received, but publishing failed. We will fix it quickly; contact us with your payment ID.', paymentId, detail: String(e.message || e) });
  }
}
