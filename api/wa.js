// The WhatsApp agent: a couple orders an invitation entirely in WhatsApp, with menus and buttons.
// Meta calls this address (Webhook URL https://<domain>/api/wa): GET once to verify, POST for every message.
// Each chat's progress is kept in Redis (Upstash) for 7 days under wa:<number>.
import crypto from 'node:crypto';
import { put } from '@vercel/blob';
import { ENV, redis, redisOn, slugOk, slugTaken, slugNext, STATUS_VIDEO, startOrder, priceFor, emailOk, money, ZONES } from './_lib.js';
import { WA, waOn, signatureOk, waText, waButtons, waList, waLink, waMedia } from './_wa.js';
import { TPL } from './_tpl.js';

export const maxDuration = 60;
const ok = () => new Response('ok', { status: 200 });

/* ---------- the chat's memory ---------- */
const KEY = n => `wa:${n}`;
async function load(n) { const [v] = await redis([['GET', KEY(n)]]); try { return v ? JSON.parse(v) : {}; } catch { return {}; } }
const save = (n, s) => redis([['SET', KEY(n), JSON.stringify(s), 'EX', 604800]]);
async function firstTime(id) { const [r] = await redis([['SET', `wa:m:${id}`, '1', 'NX', 'EX', 86400]]); return r === 'OK'; }

/* ---------- words and helpers ---------- */
const SITE = () => `https://${ENV.domain}`;
const tpl = id => TPL.find(t => t.id === id);
const isStd = id => /^std-/.test(id || '');
/* price by the chat's number: +91 India (₹), +971 UAE (AED), anywhere else US dollars */
const Z = n => /^91/.test(String(n)) ? 'IN' : /^971/.test(String(n)) ? 'AE' : 'XX';
const zp = to => money(ZONES[Z(to)].price, Z(to));
const first = s => String(s || '').trim().split(/\s+/)[0] || '';
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pretty = iso => { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(Date.UTC(y, m - 1, d)); return `${DAYS[dt.getUTCDay()]}, ${d} ${MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1)} ${y}`; };
const ampm = t => { const [h, m] = t.split(':').map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

function parseDate(s) {
  s = String(s || '').trim().toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, '$1').replace(/,/g, ' ');
  let y, m, d, x;
  if ((x = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) [y, m, d] = [+x[1], +x[2], +x[3]];
  else if ((x = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/))) [d, m, y] = [+x[1], +x[2], +x[3]];
  else if ((x = s.match(/^(\d{1,2})\s+([a-z]{3,})\s*(\d{2,4})?$/))) [d, m, y] = [+x[1], MONTHS.findIndex(n => n.startsWith(x[2].slice(0, 3))) + 1, x[3] ? +x[3] : 0];
  else if ((x = s.match(/^([a-z]{3,})\s+(\d{1,2})\s*(\d{2,4})?$/))) [m, d, y] = [MONTHS.findIndex(n => n.startsWith(x[1].slice(0, 3))) + 1, +x[2], x[3] ? +x[3] : 0];
  else return null;
  const now = new Date(Date.now() + 19800000);
  if (!y) { y = now.getUTCFullYear(); if (new Date(Date.UTC(y, m - 1, d)) < now) y++; }
  if (y < 100) y += 2000;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (!m || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  if (dt < new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())) || y > now.getUTCFullYear() + 3) return null;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
function parseTime(s) {
  const x = String(s || '').trim().toLowerCase().replace(/\./g, ':').match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm|a|p)?$/);
  if (!x) return null;
  let h = +x[1], m = +(x[2] || 0);
  if (m > 59 || h > 23) return null;
  if (x[3]) { const pm = x[3][0] === 'p'; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
  else if (h >= 1 && h <= 7) h += 12;                     // "4" for a wedding means 4 PM
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
const slugFrom = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
const parentsLine = (v, kind) => !v ? ' ' : /^(son|daughter|s\/o|d\/o)\b/i.test(v) ? v : `${kind} of ${v}`;

/* the questions, in order */
const STEPS = ['g', 'b', 'gp', 'bp', 'label', 'date', 'start', 'end', 'venue', 'town', 'song', 'photos', 'email', 'slug'];
const LABEL = { g: "Groom's name", b: "Bride's name", gp: "Groom's parents", bp: "Bride's parents", label: 'Event', date: 'Date', start: 'Start time', venue: 'Venue', town: 'Town / place', slug: 'Your link' };
const nextStep = (s, from) => { for (let i = STEPS.indexOf(from) + 1; i < STEPS.length; i++) { const k = STEPS[i]; if (k === 'photos' && s.tpl !== 'std-tidal') continue; if (s.f[k] === undefined || s.back !== 'summary') return k; } return 'summary'; };

function cfgOf(s) {
  const f = s.f, c = {
    template: s.tpl,
    groom: { name: f.g, short: first(f.g), parents: parentsLine(f.gp, 'son') },
    bride: { name: f.b, short: first(f.b), parents: parentsLine(f.bp, 'daughter') },
    event: { label: f.label || 'Nikah', date: f.date, start: f.start || '16:00', ...(f.end ? { end: f.end } : {}), tz: '+05:30' },
    venue: { name: f.venue || '', place: f.town || '' },
    music: f.song ? { file: f.song, startAt: 0 } : {},
  };
  if (s.tpl === 'std-tidal' && f.photos && f.photos.length) { c.beach = {}; f.photos.forEach((u, i) => { c.beach['c' + i] = { photo: u }; }); }
  return c;
}
function previewUrl(s) {
  const t = tpl(s.tpl), [path, hash] = String(t.engine || 'i/index.html').split('#');
  return `${SITE()}/${path}?p=${Buffer.from(JSON.stringify(cfgOf(s))).toString('base64url')}${hash ? '#' + hash : ''}`;
}

/* ---------- what the agent says ---------- */
const menu = to => waButtons(to, `Assalamu alaikum! 🌙 Welcome to Inshallah Invites.\n\nWe make animated wedding invitations you share as one link on WhatsApp${STATUS_VIDEO ? ', with a free 1080p video for your Status and Story' : ''}.\n\nWhat would you like to make?`,
  [['k:inv', 'Wedding invitation'], ['k:std', 'Save the Date'], ['k:faq', 'Questions']]);
const ANIM = new Set(['letter', 'typewriter', 'boarding', 'cafe']);
const invKinds = to => waButtons(to, 'Two kinds of invitation:\n\n• *Animated*: The Letter, Typewriter, Boarding Pass and the 3D Café\n• *Simple*: ten 2D designs on velvet', [['g:anim', `Animated ${zp(to)}`], ['g:2d', `Simple 2D ${zp(to)}`]]);
const stdMenu = to => waList(to, `Save the Date cards are ${zp(to)} each. Choose a style, or type the name of a design you saw on our website.`, 'Choose a style', [
  ['t:std-tidal', 'Tidal Mirror', 'Ten beach cards with your own photos'],
  ['s:floral:0', 'Floral & botanical'], ['s:luxury:0', 'Luxury gold & velvet'], ['s:heritage:0', 'Islamic & heritage'],
  ['s:classic:0', 'Classic letterpress'], ['s:modern:0', 'Modern & minimal']], 'Save the Date');
function styleList(to, style, page) {
  const all = TPL.filter(t => isStd(t.id) && t.id !== 'std-tidal' && (t.tags || []).some(x => x === style || (style === 'modern' && x === 'minimal')));
  const rows = all.slice(page * 9, page * 9 + 9).map(t => [`t:${t.id}`, t.name, t.sub]);
  if (all.length > (page + 1) * 9) rows.push([`s:${style}:${page + 1}`, 'More designs…', `${all.length - (page + 1) * 9} more in this style`]);
  return waList(to, `Here are ${style === 'modern' ? 'modern and minimal' : style} designs. Tap one to see it.`, 'See designs', rows, 'Save the Date');
}
const faq = to => waList(to, 'What would you like to know?', 'Questions', [
  ['q:price', 'Prices'], ['q:how', 'How it works'], ['q:live', 'How long it stays live'], ...(STATUS_VIDEO ? [['q:video', 'The Status video']] : []), ['q:person', 'Talk to a person']]);
const ANSWER = {
  'q:price': 'Every design is {P}: Save the Date cards, the ten simple 2D invitations, The Letter, Typewriter, Boarding Pass and the 3D Café.' + (STATUS_VIDEO ? ' The Status video is included free.' : ''),
  'q:how': 'Choose a design here, answer a few questions (names, date, venue), see a preview, pay securely with UPI or card, and your invitation goes live at your own link, like zayd-amira.inshallahinvites.com. Share that link with everyone.',
  'q:live': 'Your link stays live for 30 days from the day you pay.',
  'q:video': !STATUS_VIDEO ? 'The Status video is not available for now.' : 'After you pay we make a 1080×1920, 60 fps video of your invitation with your song, ready for WhatsApp Status and Instagram Story. It arrives here and by email in about 20 minutes.',
};

async function chose(to, s, id) {
  const t = tpl(id);
  if (!t) return menu(to);
  s.tpl = id; s.step = 'confirmTpl';
  const [path, hash] = String(t.engine).split('#');
  await waLink(to, `*${t.name}* · ${money(priceFor(id, Z(to)), Z(to))}\n${t.sub}`, 'Watch the sample', `${SITE()}/${path}${hash ? '#' + hash : ''}`);
  return waButtons(to, 'Would you like this design?', [['y:tpl', 'Use this design'], ['n:tpl', 'See others']]);
}

async function ask(to, s, step) {
  s.step = step;
  const f = s.f;
  switch (step) {
    case 'g': return waText(to, "Lovely choice! Let's add your details. You can type *menu* any time to start again.\n\nWhat is the *groom's full name*?");
    case 'b': return waText(to, "What is the *bride's full name*?");
    case 'gp': return waButtons(to, `The groom's parents, as they should appear (for example: Yusuf & Khadija).`, [['skip', 'Skip']]);
    case 'bp': return waButtons(to, `The bride's parents (for example: Ibrahim & Safiya).`, [['skip', 'Skip']]);
    case 'label': return waButtons(to, 'Which event is this for?', [['e:Nikah', 'Nikah'], ['e:Walima', 'Walima'], ['e:Reception', 'Reception']]);
    case 'date': return waText(to, `On what *date*? (for example: 15 Jan 2027)`);
    case 'start': return waText(to, `${pretty(f.date)} ✓\n\nWhat time does it *start*? (for example: 4 PM)`);
    case 'end': return waButtons(to, `Starts at ${ampm(f.start)} ✓\n\nWhat time does it *end*?`, [['skip', 'Skip']]);
    case 'venue': return waText(to, 'What is the *venue* called? (for example: Al Noor Convention Centre)');
    case 'town': return waText(to, 'Which *town or place*? (for example: Calicut)');
    case 'song': return waButtons(to, 'Would you like a *song*? Send an MP3 or audio file here now, or tap Skip.', [['skip', 'Skip']]);
    case 'photos': return waButtons(to, `Tidal Mirror shows your photos. Send up to 11 photos, one by one: the first is the cover, then cards 1 to 10. Tap Done when you have sent them, or Skip to use our beach pictures.`, [['done', 'Done'], ['skip', 'Skip']]);
    case 'email': return waButtons(to, 'Your *email*, to receive the link' + (STATUS_VIDEO ? ' and the video' : '') + ' there too?', [['skip', 'Skip']]);
    case 'slug': {
      const want = slugFrom(`${first(f.g)}-${first(f.b)}`);
      const g = slugFrom(first(f.g)), b = slugFrom(first(f.b)); s.suggest = '';
      if (g && b) for (const x of slugNext(want, f.date, [g, b])) if (!(await slugTaken(x))) { s.suggest = x; break; }
      if (s.suggest) return waButtons(to, `Your invitation's own link will be:\n\n*${s.suggest}.${ENV.domain}*`, [['y:slug', 'Use this'], ['n:slug', 'Choose another']]);
      return waText(to, `Type the name for your link, for example *zayd-amira* (letters, numbers and hyphens). It becomes name.${ENV.domain}`);
    }
    case 'summary': return summary(to, s);
  }
}

async function summary(to, s) {
  s.step = 'summary'; s.back = 'summary';
  const f = s.f, t = tpl(s.tpl), price = priceFor(s.tpl, Z(to));
  const lines = [`*${t.name}* · ${money(price, Z(to))}`, '', `Groom: ${f.g}${f.gp ? ` (${parentsLine(f.gp, 'son')})` : ''}`, `Bride: ${f.b}${f.bp ? ` (${parentsLine(f.bp, 'daughter')})` : ''}`,
    `${f.label}: ${pretty(f.date)}, ${ampm(f.start)}${f.end ? ' – ' + ampm(f.end) : ''}`, `Venue: ${f.venue}${f.town ? ', ' + f.town : ''}`,
    `Song: ${f.song ? 'yes' : 'none'}`, ...(s.tpl === 'std-tidal' ? [`Photos: ${(f.photos || []).length || 'our beach pictures'}`] : []), `Email: ${f.email || '-'}`, `Link: ${f.slug}.${ENV.domain}`];
  await waLink(to, lines.join('\n'), 'See your preview', previewUrl(s));
  return waButtons(to, 'Is everything right?', [['pay', `Pay ${money(price, Z(to))}`], ['edit', 'Change something'], ['restart', 'Start over']]);
}

const editList = to => waList(to, 'What would you like to change?', 'Choose', Object.entries(LABEL).map(([k, v]) => [`f:${k}`, v]));

/* the photo or song the customer sent, kept in Blob */
async function keepMedia(id, kind, n) {
  const { buf, type } = await waMedia(id);
  if (kind === 'photo') {
    if (!/^image\/(jpeg|png|webp)/.test(type) || buf.length > 10 * 1024 * 1024) throw new Error('photo');
    return (await put(`photos/wa-${n}.jpg`, buf, { access: 'public', addRandomSuffix: true, contentType: type })).url;
  }
  if (!/^audio\//.test(type) || buf.length > 16 * 1024 * 1024) throw new Error('song');
  return (await put(`songs/wa-${n}.${/mp4|m4a|aac/.test(type) ? 'm4a' : 'mp3'}`, buf, { access: 'public', addRandomSuffix: true, contentType: type })).url;
}

/* ---------- one message ---------- */
async function handle(to, msg, name) {
  const s = await load(to);
  s.f = s.f || {};
  const text = msg.type === 'text' ? String(msg.text.body || '').trim() : '';
  const reply = msg.type === 'interactive' ? (msg.interactive.button_reply || msg.interactive.list_reply || {}).id || '' : msg.type === 'button' ? msg.button.payload || '' : '';
  const low = text.toLowerCase();

  if (!s.step || /^(hi|hello|hey|salam|salaam|assalamu|menu|start|restart)\b/.test(low) || reply === 'restart') {
    const keep = s.f.email; Object.assign(s, { step: 'menu', tpl: '', f: {}, back: '' }); if (keep) s.f.email = keep;
    await menu(to); return save(to, s);
  }
  if (/^(help|human|agent|person|call)\b/.test(low) || reply === 'q:person') {
    await waText(to, `Of course. Write to us at https://wa.me/${WA.owner} or ${ENV.ownerEmail || 'hello@' + ENV.domain} and we'll help you personally.`);
    return save(to, s);
  }

  /* choosing a design */
  if (reply === 'k:inv') { await invKinds(to); return save(to, s); }
  if (reply === 'k:std') { s.step = 'pickStd'; await stdMenu(to); return save(to, s); }
  if (reply === 'k:faq') { await faq(to); return save(to, s); }
  if (ANSWER[reply]) { await waText(to, ANSWER[reply].replace('{P}', zp(to))); await waButtons(to, 'Shall we make yours?', [['k:inv', 'Wedding invitation'], ['k:std', 'Save the Date']]); return save(to, s); }
  if (reply === 'g:anim' || reply === 'g:2d') {
    const rows = TPL.filter(t => !isStd(t.id) && (reply === 'g:anim') === ANIM.has(t.id)).slice(0, 10).map(t => [`t:${t.id}`, t.name, `${money(priceFor(t.id, Z(to)), Z(to))} · ${t.sub}`]);
    s.step = 'pickInv'; await waList(to, 'Tap a design to see it.', 'See designs', rows, reply === 'g:anim' ? 'Animated' : 'Simple 2D'); return save(to, s);
  }
  if (reply.startsWith('s:')) { const [, st, pg] = reply.split(':'); await styleList(to, st, +pg || 0); return save(to, s); }
  if (reply.startsWith('t:')) { await chose(to, s, reply.slice(2)); return save(to, s); }
  if (reply === 'n:tpl') { await menu(to); s.step = 'menu'; return save(to, s); }
  if (reply === 'y:tpl') { s.back = ''; await ask(to, s, 'g'); return save(to, s); }
  if (['menu', 'pickStd', 'pickInv', 'confirmTpl'].includes(s.step) && text) {
    const q = low.replace(/[^a-z0-9 ]/g, ' ').trim(), hit = q && TPL.find(t => t.name.toLowerCase() === q) || TPL.find(t => q.length > 2 && t.name.toLowerCase().includes(q));
    if (hit) { await chose(to, s, hit.id); return save(to, s); }
    await waText(to, "I couldn't find that design. Here are the choices again:"); await menu(to); return save(to, s);
  }

  /* changing an answer from the summary */
  if (reply === 'edit') { await editList(to); return save(to, s); }
  if (reply.startsWith('f:')) { await ask(to, s, reply.slice(2)); return save(to, s); }

  /* paying */
  if (reply === 'pay' && s.step === 'summary') {
    if (await slugTaken(s.f.slug)) { await waText(to, 'Sorry, that link was just taken by someone else.'); await ask(to, s, 'slug'); return save(to, s); }
    try {
      const o = await startOrder({ slug: s.f.slug, phone: to, email: s.f.email || '', cfg: cfgOf(s), songUrl: s.f.song || '', via: 'whatsapp', zone: Z(to) });
      s.order = o.orderId; s.step = 'paying';
      await waLink(to, `Tap below to pay ${money(o.price, Z(to))} securely with ${Z(to) === 'IN' ? 'UPI, card or net banking' : 'your card'}.\n\nAs soon as it's paid, your invitation goes live at *${s.f.slug}.${ENV.domain}* and I'll send you the link here.${STATUS_VIDEO ? ' Your Status video follows in about 20 minutes.' : ''}`, `Pay ${money(o.price, Z(to))}`, `${SITE()}/pay.html?o=${o.orderId}`);
    } catch (e) {
      console.error('wa order failed', String(e.message || e).slice(0, 200));
      await waText(to, `Sorry, payment could not start just now. Please try again in a minute, or write to us at https://wa.me/${WA.owner}.`);
    }
    return save(to, s);
  }
  if (s.step === 'paying') { await waLink(to, 'Your payment link is below. Once it is paid your invitation goes live by itself.', 'Pay now', `${SITE()}/pay.html?o=${s.order}`); return save(to, s); }

  /* answering the questions */
  const step = s.step, f = s.f, skip = reply === 'skip' || /^skip$/i.test(text);
  const go = async () => { await ask(to, s, s.back === 'summary' ? 'summary' : nextStep(s, step)); return save(to, s); };
  switch (step) {
    case 'g': case 'b': case 'venue': case 'town':
      if (text.length < 2 || text.length > 80) { await waText(to, 'Please type it as a short line of text.'); return save(to, s); }
      f[step] = text; return go();
    case 'gp': case 'bp':
      if (!skip && (text.length < 2 || text.length > 90)) { await waText(to, 'Please type their names, or tap Skip.'); return save(to, s); }
      f[step] = skip ? '' : text; return go();
    case 'label': {
      const v = reply.startsWith('e:') ? reply.slice(2) : text.slice(0, 30);
      if (!v) { await ask(to, s, 'label'); return save(to, s); }
      f.label = v; return go();
    }
    case 'date': { const v = parseDate(text); if (!v) { await waText(to, 'Please send a date from today on, like *15 Jan 2027* or *15/01/2027*.'); return save(to, s); } f.date = v; return go(); }
    case 'start': case 'end': {
      if (step === 'end' && skip) { f.end = ''; return go(); }
      let v = parseTime(text); if (!v) { await waText(to, 'Please send a time like *4 PM* or *16:30*.'); return save(to, s); }
      if (step === 'end' && f.start && v <= f.start && +v.slice(0, 2) < 12) v = `${String(+v.slice(0, 2) + 12).padStart(2, '0')}${v.slice(2)}`;   // "9" after a 4 PM start is 9 PM
      f[step] = v; return go();
    }
    case 'song':
      if (skip) { f.song = ''; return go(); }
      if (msg.type === 'audio' || (msg.type === 'document' && /^audio\//.test(msg.document.mime_type || ''))) {
        try { f.song = await keepMedia((msg.audio || msg.document).id, 'song', to.slice(-4) + Date.now().toString(36)); await waText(to, 'Song saved ✓'); return go(); }
        catch { await waText(to, 'That song could not be saved. Please send an MP3 under 16 MB, or tap Skip.'); return save(to, s); }
      }
      await ask(to, s, 'song'); return save(to, s);
    case 'photos':
      f.photos = f.photos || [];
      if (skip) { f.photos = []; return go(); }
      if (reply === 'done' || /^done$/i.test(text)) return go();
      if (msg.type === 'image') {
        if (f.photos.length >= 11) { await waText(to, 'That is all 11. Tap Done to continue.'); return save(to, s); }
        try { f.photos.push(await keepMedia(msg.image.id, 'photo', to.slice(-4) + Date.now().toString(36))); }
        catch { await waText(to, 'That photo could not be saved. Please send it again as a photo (JPG or PNG).'); return save(to, s); }
        const n = f.photos.length;
        if (n >= 11) return go();
        await save(to, s);
        await waText(to, `${n === 1 ? 'Cover' : 'Card ' + (n - 1)} photo saved ✓ (${n} of 11). Send the next one, or type *done*.`);
        return;
      }
      await ask(to, s, 'photos'); return save(to, s);
    case 'email':
      if (skip) { f.email = ''; return go(); }
      if (!emailOk(text) || !text) { await waText(to, 'Please check the email address, or tap Skip.'); return save(to, s); }
      f.email = text; return go();
    case 'slug': {
      if (reply === 'y:slug' && s.suggest) { f.slug = s.suggest; return go(); }
      if (reply === 'n:slug') { await waText(to, `Type the name for your link, for example *zayd-amira*. It becomes name.${ENV.domain}`); return save(to, s); }
      const want = slugFrom(text);
      if (!slugOk(want)) { await waText(to, 'Please use 3 to 40 letters, numbers or hyphens, like *zayd-amira*.'); return save(to, s); }
      if (await slugTaken(want)) { s.suggest = ''; for (const x of slugNext(want, f.date)) if (!(await slugTaken(x))) { s.suggest = x; break; }
        if (s.suggest) await waButtons(to, `*${want}* is already taken. This one is free:\n\n*${s.suggest}.${ENV.domain}*`, [['y:slug', 'Use this'], ['n:slug', 'Choose another']]); else await waText(to, `*${want}* is already taken. Please try another.`);
        return save(to, s); }
      f.slug = want; return go();
    }
    case 'summary': await summary(to, s); return save(to, s);
  }
  await menu(to); s.step = 'menu'; return save(to, s);
}

/* ---------- Meta's calls ---------- */
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  if (q.get('hub.mode') === 'subscribe' && WA.verify && q.get('hub.verify_token') === WA.verify) return new Response(q.get('hub.challenge') || '', { status: 200 });
  return new Response('forbidden', { status: 403 });
}

export async function POST(request) {
  const raw = await request.text();
  if (!signatureOk(raw, request.headers.get('x-hub-signature-256'))) return new Response('bad signature', { status: 401 });
  if (!waOn() || !redisOn()) { console.error('whatsapp agent not set up', { wa: waOn(), redis: redisOn() }); return ok(); }
  let body; try { body = JSON.parse(raw); } catch { return ok(); }
  const value = body?.entry?.[0]?.changes?.[0]?.value || {};
  const msg = (value.messages || [])[0];
  if (!msg) return ok();                                  // delivery and read receipts
  const to = String(msg.from || '').replace(/\D/g, '');
  try {
    if (!(await firstTime(msg.id))) return ok();          // Meta sometimes sends a message twice
    await handle(to, msg, value.contacts?.[0]?.profile?.name || '');
  } catch (e) {
    console.error('wa handle failed', String(e.stack || e).slice(0, 400));
    try { await waText(to, `Sorry, something went wrong on our side. Please type *menu* to try again, or write to https://wa.me/${WA.owner}.`); } catch {}
  }
  return ok();
}
