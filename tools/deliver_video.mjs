// Used by .github/workflows/video.yml: puts the finished video (and its poster) in Vercel Blob, then asks the site to
// send it to the couple (api/video.js), signed with VIDEO_SECRET so nobody else can.
import { put } from '@vercel/blob';
import crypto from 'node:crypto';
import fs from 'node:fs';

const { SLUG: slug, JOB: job, VIDEO_SECRET: secret, SITE: site = 'https://inshallahinvites.com' } = process.env;
if (!secret || !process.env.BLOB_READ_WRITE_TOKEN) { console.error('VIDEO_SECRET and BLOB_READ_WRITE_TOKEN are needed (repository secrets)'); process.exit(1); }
const file = 'out/video.mp4', size = fs.statSync(file).size;
const video = (await put(`videos/${slug}-status.mp4`, fs.readFileSync(file), { access: 'public', addRandomSuffix: true, contentType: 'video/mp4' })).url;
let poster = '';
if (fs.existsSync('out/poster.jpg')) poster = (await put(`videos/${slug}-poster.jpg`, fs.readFileSync('out/poster.jpg'), { access: 'public', addRandomSuffix: true, contentType: 'image/jpeg' })).url;
const sig = crypto.createHmac('sha256', secret).update(`${slug}|${job}|${video}`).digest('hex');
const r = await fetch(`${site}/api/video`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ slug, job, video, poster, mb: +(size / 1048576).toFixed(1), sig }) });
const out = await r.text();
console.log(`video ${(size / 1048576).toFixed(1)} MB uploaded; site replied ${r.status} ${out.slice(0, 200)}`);
if (!r.ok) process.exit(1);
