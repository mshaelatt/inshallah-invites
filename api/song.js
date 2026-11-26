// Lets the designer upload the couple's MP3 straight to Vercel Blob (needs a Blob store linked to the project).
import { handleUpload } from '@vercel/blob/client';
import { send } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async pathname => {
        if (!/^songs\/[a-z0-9-]{3,40}\.(mp3|m4a)$/.test(pathname)) throw new Error('Bad file name');
        return { allowedContentTypes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac'], maximumSizeInBytes: 20 * 1024 * 1024, addRandomSuffix: true };
      },
    });
    send(res, 200, json);
  } catch (e) {
    send(res, 400, { error: String(e.message || e) });
  }
}
