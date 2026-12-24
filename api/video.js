// The Status / Story video.
//  POST { slug, job, video, poster, seconds, mb, sig } from the GitHub workflow when a film is ready: sends it to the couple
//    by email (attached, with a download link) and on WhatsApp (the approved video template).
//  POST { slug, phone, email } with the owner's sign-in (x-admin-key, as insights.html): makes the video again and sends it.
import crypto from 'node:crypto';
import { ENV, send, esc, mail, readInvite, readJob, videoSig, videoJob, blobUrlOk, STATUS_VIDEO } from './_lib.js';
import { tokenOk } from './_admin.js';
import { waOn, waNumber, waVideoTemplate, waVideo } from './_wa.js';

const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  const b = req.body || {};
  try {
    /* the owner asks for a video again (from admin.html) */
    if (req.headers['x-admin-key'] !== undefined) {
      if (!(await tokenOk(req.headers['x-admin-key']))) return send(res, 401, { error: 'Please sign in again.' });
      if (!STATUS_VIDEO) return send(res, 403, { error: 'Status videos are turned off for now.' });
      const slug = String(b.slug || '').toLowerCase();
      if (!/^[a-z0-9-]{3,40}$/.test(slug) || !(await readInvite(slug))) return send(res, 404, { error: 'That address is not live yet.' });
      if (!waNumber(b.phone) && !b.email) return send(res, 400, { error: 'Add their WhatsApp number or email.' });
      const ok = await videoJob({ slug, phone: b.phone || '', email: b.email || '' });
      return send(res, ok ? 200 : 502, ok ? { started: true } : { error: 'The video could not be started. Check the GitHub token.' });
    }
    /* the workflow reports a finished film */
    const { slug, job, video, poster } = b;
    if (!ENV.videoSecret || !b.sig || !same(String(b.sig), videoSig(slug, job, video))) return send(res, 401, { error: 'bad signature' });
    if (!blobUrlOk(video)) return send(res, 400, { error: 'bad video' });
    const who = await readJob(job);
    if (!who || who.slug !== slug) return send(res, 404, { error: 'job not found' });
    const inv = await readInvite(slug) || {};
    const names = `${(inv.groom && (inv.groom.short || inv.groom.name)) || ''} & ${(inv.bride && (inv.bride.short || inv.bride.name)) || ''}`;
    const link = `https://${slug}.${ENV.domain}`;
    let wa = false, mailed = false;
    const to = waNumber(who.phone);
    if (waOn() && to) {
      wa = await waVideoTemplate(to, video, names, link);
      if (!wa) wa = await waVideo(to, video, `Your invitation video for WhatsApp Status and Instagram Story 🎬\n${names}\n${link}`);
    }
    if (who.email) {
      const small = +b.mb > 0 && +b.mb < 24;
      mailed = await mail(who.email, 'Your invitation video for Status and Story',
        `<p>Assalamu alaikum,</p><p>Here is the video of your invitation for <b>${esc(names)}</b>, made for WhatsApp Status and Instagram Story (1080×1920, 60 fps).</p>` +
        (blobUrlOk(poster) ? `<p><a href="${esc(video)}"><img src="${esc(poster)}" alt="" width="270" style="border-radius:12px;max-width:100%"></a></p>` : '') +
        `<p><a href="${esc(video)}" style="font-size:17px">Download the video</a>${small ? ' (also attached)' : ''}</p><p>Your invitation: <a href="${esc(link)}">${esc(link)}</a></p>`,
        small ? [{ path: video, filename: `${slug}-status.mp4` }] : undefined);
    }
    send(res, 200, { wa, mailed });
  } catch (e) {
    console.error('video', String(e.message || e).slice(0, 300));
    send(res, 500, { error: String(e.message || e) });
  }
}
