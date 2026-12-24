// Lets the designer upload the couple's MP3, and the photos of the Tidal Mirror cards, straight to Vercel Blob.
import { handleUpload } from '@vercel/blob/client';
import { send } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async pathname => {
        /* the photos of the Tidal Mirror cards come through here too (one function less on the free plan) */
        if (/^photos\/[a-z0-9-]{3,40}-(10|[0-9])\.jpg$/.test(pathname)) return { allowedContentTypes: ['image/jpeg'], maximumSizeInBytes: 10 * 1024 * 1024, addRandomSuffix: true };
        /* the Save the Date picture made by share-card.js: -p is sent on WhatsApp, -w is the link's preview */
        if (/^cards\/[a-z0-9-]{3,40}-[pw]\.jpg$/.test(pathname)) return { allowedContentTypes: ['image/jpeg'], maximumSizeInBytes: 3 * 1024 * 1024, addRandomSuffix: true };
        if (!/^songs\/[a-z0-9-]{3,40}\.(mp3|m4a)$/.test(pathname)) throw new Error('Bad file name');
        return { allowedContentTypes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac'], maximumSizeInBytes: 20 * 1024 * 1024, addRandomSuffix: true };
      },
    });
    send(res, 200, json);
  } catch (e) {
    send(res, 400, { error: String(e.message || e) });
  }
}
