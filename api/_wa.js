// WhatsApp Business (Cloud API) helpers: sending text, buttons, lists, links, videos and templates, and reading media.
import crypto from 'node:crypto';

export const WA = {
  token: process.env.WA_TOKEN || '',                 // permanent access token of the system user
  phoneId: process.env.WA_PHONE_ID || '',            // the agent number's Phone number ID
  verify: process.env.WA_VERIFY_TOKEN || '',         // any string; the same one is typed in the Meta webhook setup
  appSecret: process.env.WA_APP_SECRET || '',        // Meta app secret, to check that messages really come from Meta
  template: process.env.WA_VIDEO_TEMPLATE || 'invitation_video',   // approved template with a VIDEO header
  lang: process.env.WA_TEMPLATE_LANG || 'en',
  owner: (process.env.OWNER_WHATSAPP || '917012182827').replace(/\D/g, ''),
  v: process.env.WA_GRAPH_VERSION || 'v21.0',
};
export const waOn = () => !!(WA.token && WA.phoneId);

/* +91 98765 43210, 098765 43210 or 9876543210 -> 919876543210 */
export function waNumber(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}

export function signatureOk(raw, header) {
  if (!WA.appSecret) return false;
  const want = 'sha256=' + crypto.createHmac('sha256', WA.appSecret).update(raw).digest('hex');
  const got = String(header || '');
  return got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

async function post(to, body) {
  const r = await fetch(`https://graph.facebook.com/${WA.v}/${WA.phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${WA.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', recipient_type: 'individual', to, ...body }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) console.error('whatsapp send failed', r.status, JSON.stringify(j.error || j).slice(0, 300));
  return r.ok;
}
const cut = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

export const waText = (to, text) => post(to, { type: 'text', text: { body: cut(text, 4096), preview_url: true } });

/* up to three reply buttons: [[id, title], ...] */
export const waButtons = (to, text, buttons, header) => post(to, {
  type: 'interactive',
  interactive: {
    type: 'button', ...(header ? { header: { type: 'text', text: cut(header, 60) } } : {}), body: { text: cut(text, 1024) },
    action: { buttons: buttons.slice(0, 3).map(([id, title]) => ({ type: 'reply', reply: { id, title: cut(title, 20) } })) },
  },
});

/* a list of up to ten rows: rows = [[id, title, description?], ...] */
export const waList = (to, text, button, rows, header) => post(to, {
  type: 'interactive',
  interactive: {
    type: 'list', ...(header ? { header: { type: 'text', text: cut(header, 60) } } : {}), body: { text: cut(text, 1024) },
    action: { button: cut(button, 20), sections: [{ title: cut(header || 'Choose', 24), rows: rows.slice(0, 10).map(([id, title, d]) => ({ id, title: cut(title, 24), ...(d ? { description: cut(d, 72) } : {}) })) }] },
  },
});

/* a message with one link button */
export const waLink = (to, text, label, url) => post(to, {
  type: 'interactive',
  interactive: { type: 'cta_url', body: { text: cut(text, 1024) }, action: { name: 'cta_url', parameters: { display_text: cut(label, 20), url } } },
});

export const waVideo = (to, link, caption) => post(to, { type: 'video', video: { link, caption: cut(caption, 1024) } });

/* the approved template (works even when the customer has not written in the last 24 hours):
   header: the video; body: {{1}} the couple's names, {{2}} their invitation link */
export const waVideoTemplate = (to, link, names, url) => post(to, {
  type: 'template',
  template: {
    name: WA.template, language: { code: WA.lang },
    components: [
      { type: 'header', parameters: [{ type: 'video', video: { link } }] },
      { type: 'body', parameters: [{ type: 'text', text: cut(names, 60) }, { type: 'text', text: url }] },
    ],
  },
});

/* a photo or song the customer sent: returns { buf, type } */
export async function waMedia(id) {
  const r = await fetch(`https://graph.facebook.com/${WA.v}/${id}`, { headers: { Authorization: `Bearer ${WA.token}` } });
  const j = await r.json();
  if (!r.ok || !j.url) throw new Error('media not found');
  const f = await fetch(j.url, { headers: { Authorization: `Bearer ${WA.token}` } });
  if (!f.ok) throw new Error('media download failed');
  return { buf: Buffer.from(await f.arrayBuffer()), type: j.mime_type || f.headers.get('content-type') || '' };
}
