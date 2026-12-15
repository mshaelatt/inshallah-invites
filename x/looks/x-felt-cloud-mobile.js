/* Felt Cloud Mobile (Baby shower): a nursery wall in soft chalk paint. A cot mobile turns slowly on its beech hoop:
   puffy wool-felt clouds, a crescent moon and stars, each hand-stitched, swinging on their threads and throwing soft
   shadows on the wall. As the evening comes the room dims to a night-light glow and the moon brightens. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, mix, grainCSS } from '../lib.js';

export default {
  name: 'Felt Cloud Mobile', theme: '#f3e6dc',
  fn: "'Fredoka','Nunito',sans-serif", ft: "'Nunito','Helvetica Neue',Arial,sans-serif",
  vcol: ['#d9c7bb', '#f3e6dc', '#bcd3e6'],
  demo: { groom: { name: 'Amira Zayd', short: 'Amira', parents: 'and the little one on the way' }, solo: true, event: { label: 'Baby shower' },
    intro: { line1: 'With gratitude to Almighty Allah', line2: 'Join us for a baby shower in honour of' }, closing: { english: 'Bring your love and your du’as for mother and baby.' },
    blessing: { label: 'A verse on children', ayah: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ', ayahMeaning: 'My Lord, grant me from Yourself a good offspring. You hear every prayer.', ayahRef: 'Surah Aal-Imran · 3:38', short: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً', shortMeaning: 'My Lord, grant me from Yourself a good offspring.', dua: 'بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ', duaMeaning: 'May Allah bless you in the gift He has given you. May you thank the Giver, may the child grow strong, and may you be granted its goodness.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:ital,wght@0,400;0,600;1,400&display=swap');
body.x-felt-cloud-mobile{--bg:#f3e6dc;--ink:#4a4058;--soft:#786d86;--name:#5f7fa8;--acc:#d48a9c;--door:#fffaf5;--seal:#8fb0d4;--seal2:#bcd3e6;--sealInk:#fffaf5;--uiSoft:#4a4058;
 --mk:linear-gradient(160deg,#8fb0d4,#d48a9c 50%,#f0c86a)}
body.x-felt-cloud-mobile #card:before{content:"";position:absolute;inset:0;border-radius:22px;background:${grainCSS(.1, 1.3)},linear-gradient(175deg,#fffdf9,#fbf3ec);box-shadow:0 14px 34px rgba(110,80,70,.22),0 3px 8px rgba(110,80,70,.12)}
body.x-felt-cloud-mobile #card:after{content:"";position:absolute;inset:10px;border-radius:15px;border:2px dashed rgba(212,138,156,.55);pointer-events:none}
body.x-felt-cloud-mobile .nm{font-family:'Fredoka',sans-serif;font-weight:600;line-height:1.08;letter-spacing:.005em}
body.x-felt-cloud-mobile .amp{color:#d48a9c}
body.x-felt-cloud-mobile .k{font-family:'Nunito',sans-serif;font-weight:600;letter-spacing:.24em;color:var(--acc);font-size:calc(clamp(10px,2.6cqw,13px)*var(--fs,1))}
body.x-felt-cloud-mobile .day,body.x-felt-cloud-mobile .tm,body.x-felt-cloud-mobile .vn{font-family:'Fredoka',sans-serif;font-weight:500;color:#5f7fa8}
body.x-felt-cloud-mobile .rule{background:radial-gradient(circle,#f0c86a 0 2px,transparent 2.5px) 0 50%/12px 6px repeat-x;height:6px}
body.x-felt-cloud-mobile .door{background:${grainCSS(.1, 1.3)},#fffaf5;border-radius:22px;box-shadow:0 14px 34px rgba(110,80,70,.22)}
body.x-felt-cloud-mobile .door.l{border-radius:22px 0 0 22px}body.x-felt-cloud-mobile .door.r{border-radius:0 22px 22px 0}
body.x-felt-cloud-mobile .btn{background:rgba(255,250,245,.95);color:#4a4058}body.x-felt-cloud-mobile .btn.solid{background:#5f7fa8;border-color:#5f7fa8;color:#fffaf5}`,

  draw(api) {
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(2), n2 = noise(7); return field(w, h, (x, y) => { const m = fbm(n, x * 3, y * 3, 4), p = fbm(n2, x * 70, y * 12, 2), k = .94 + m * .07 + (p - .5) * .035; return [243 * k, 230 * k, 220 * k]; }); });
    /* wool felt: matted fibres as a tile, laid over each piece */
    const felt = () => cached(api, 'felt', () => { const n = noise(31), r = rng(4), c = field(128, 128, (x, y) => { const v = fbm(n, x * 12, y * 12, 4); return [255 - v * 34, 255 - v * 34, 255 - v * 34]; }); const q = c.getContext('2d');
      q.globalAlpha = .12; for (let i = 0; i < 260; i++) { const x = r() * 128, y = r() * 128, a = r() * TAU, l = 2 + r() * 5; q.strokeStyle = r() < .5 ? '#8a8a8a' : '#ffffff'; q.lineWidth = .5; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a + 1) * l, y + Math.sin(a + 1) * l, x + Math.cos(a) * l * 1.6, y + Math.sin(a) * l * 1.6); q.stroke(); } return c; });
    const shapes = {
      cloud: (q, s) => { q.beginPath(); for (const [x, y, r] of [[-.45, .1, .3], [-.15, -.1, .38], [.2, -.05, .33], [.45, .12, .26], [0, .15, .32]]) { q.moveTo(x * s + r * s, y * s); q.arc(x * s, y * s, r * s, 0, TAU); } },
      moon: (q, s) => { q.beginPath(); q.arc(0, 0, s * .5, Math.PI * .35, Math.PI * 1.65, false); q.arc(s * .22, -s * .05, s * .42, Math.PI * 1.5, Math.PI * .55, true); q.closePath(); },
      star: (q, s) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .22 : s * .5; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); },
      ball: (q, s) => { q.beginPath(); q.arc(0, 0, s * .22, 0, TAU); } };
    /* one felt piece: puffy shading, fibre texture, a fuzzy edge and a running stitch in contrasting thread */
    const piece = (kind, col, thread, s) => cached(api, 'pc' + kind + col + Math.round(s), () => { const [c, q] = canvas(s * 1.8, s * 1.4), o = [c.width / 2, c.height / 2]; q.translate(...o);
      q.save(); q.shadowColor = col; q.shadowBlur = 2.5; shapes[kind](q, s); q.fillStyle = col; q.fill(); q.restore(); q.save(); shapes[kind](q, s); q.clip();
      const sh = q.createRadialGradient(-s * .2, -s * .25, s * .05, 0, 0, s * .7); sh.addColorStop(0, 'rgba(255,255,255,.45)'); sh.addColorStop(.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(90,60,70,.28)'); q.fillStyle = sh; q.fillRect(-s, -s, s * 2, s * 2);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = q.createPattern(felt(), 'repeat'); q.fillRect(-s, -s, s * 2, s * 2); q.restore();
      if (kind !== 'ball') { q.save(); q.scale(.86, .86); shapes[kind](q, s); q.restore(); q.setLineDash([s * .045, s * .035]); q.strokeStyle = thread; q.lineWidth = Math.max(1, s * .014); q.stroke(); q.setLineDash([]); }
      return c; });
    /* a blurred silhouette of a piece, for its shadow: drawn tiny and scaled up */
    const shade = (im, key) => cached(api, 'sh' + key + im.width, () => { const [c, q] = canvas(im.width / 7, im.height / 7); q.drawImage(im, c.width * .1, c.height * .1, c.width * .8, c.height * .8); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#463036'; q.fillRect(0, 0, c.width, c.height); return c; });
    const PAL = [['cloud', '#ffffff', '#8fb0d4'], ['star', '#f0c86a', '#ffffff'], ['cloud', '#cfe0f0', '#ffffff'], ['moon', '#f6dc8e', '#d48a9c'], ['star', '#e9b3c0', '#ffffff'], ['cloud', '#ffffff', '#e9b3c0'], ['star', '#b9dcc8', '#ffffff'], ['cloud', '#f6d6dc', '#ffffff'], ['ball', '#bcd3e6', '#fff'], ['star', '#f0c86a', '#ffffff']];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), cx = C.x + C.w / 2, night = smooth(.55, .95, T.P);
      g.drawImage(wall(), 0, 0, W, H);
      /* the hoop up top, the mobile turning on it */
      const hy = Math.max(10, Math.min(C.y * .35, H * .08)), rx = Math.min(W * .47, Math.max(C.w * .78, C.w / 2 + 90)), ry = rx * .12, spin = t * .06 + smooth(0, 1, prog(api, u, 'open', 0, 6)) * .8, s0 = Math.max(58, Math.min(W, H) * .15);
      const live = smooth(0, 1, prog(api, u, 'card', .5, 3));
      g.strokeStyle = 'rgba(120,100,90,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, hy); g.stroke();
      const items = PAL.map(([kind, col, th], i) => { const a = i / PAL.length * TAU + spin, z = Math.sin(a), x = cx + Math.cos(a) * rx, y0 = hy + z * ry, L = (C.y + C.h * (.18 + ((i * 37) % 10) / 10 * .55) - hy) * (.75 + .25 * live) * (kind === 'ball' ? .55 : 1);
        const sw = Math.sin(t * (.9 + (i % 4) * .13) + i * 1.7) * .06 * (.4 + .6 * live), px = x + Math.sin(sw) * L, py = y0 + Math.cos(sw) * L, sc = .82 + .18 * (z + 1) / 2;
        return { kind, col, th, x, y0, px, py, z, sc, sw, i }; }).sort((a, b) => a.z - b.z);
      /* back half of the hoop, the pieces in depth order, then the front half */
      const hoop = (front) => { g.save(); g.lineWidth = Math.max(4, rx * .022); const hg = g.createLinearGradient(0, hy - ry, 0, hy + ry); hg.addColorStop(0, '#e2c49a'); hg.addColorStop(1, '#b08a5a'); g.strokeStyle = hg; g.beginPath(); g.ellipse(cx, hy, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke(); g.restore(); };
      hoop(false);
      for (const p of items) { const s = s0 * p.sc * (p.kind === 'cloud' ? 1.05 : p.kind === 'moon' ? 1.1 : .78), im = piece(p.kind, p.col, p.th, s0 * (p.kind === 'cloud' ? 1.05 : p.kind === 'moon' ? 1.1 : .78)), k = s / (s0 * (p.kind === 'cloud' ? 1.05 : p.kind === 'moon' ? 1.1 : .78));
        g.strokeStyle = 'rgba(140,120,110,.55)'; g.lineWidth = .8; g.beginPath(); g.moveTo(p.x, p.y0); g.lineTo(p.px, p.py - s * .3); g.stroke();
        /* soft shadow on the wall, further off for the pieces nearer us */
        g.save(); g.globalAlpha = .16 * (1 - night * .5); g.translate(p.px + 14 + p.z * 8, p.py + 18 + p.z * 6); g.rotate(p.sw * .6); g.scale(k, k); const sh = shade(im, p.kind + p.col); g.imageSmoothingQuality = 'high'; g.drawImage(sh, -im.width / 2, -im.height / 2, im.width, im.height); g.restore();
        g.save(); g.translate(p.px, p.py); g.rotate(p.sw * .6 + Math.sin(t * .4 + p.i) * .05); g.scale(k, k); g.globalAlpha = 1; g.drawImage(im, -im.width / 2, -im.height / 2); g.restore();
        if (p.kind === 'moon' && night > 0) glow(g, p.px, p.py, s * 2.4, '#ffe7a0', .35 * night); }
      hoop(true);
      /* night: the room dims round a warm night-light low on one side */
      if (night > 0) { g.fillStyle = `rgba(40,42,80,${.38 * night})`; g.fillRect(0, 0, W, H); glow(g, W * .1, H * .95, Math.max(W, H) * .6, '#ffc98a', .32 * night, 'lighter');
        const r = rng(4); for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H * .7, f = .5 + .5 * Math.sin(t * (1 + r()) + i); g.fillStyle = `rgba(255,240,200,${.5 * night * f})`; g.beginPath(); g.arc(x, y, 1 + r() * 1.2, 0, TAU); g.fill(); } }
      vignette(api, .22 + night * .3, '80,60,70', .45); grain(api, .035, t);
    };
  }
};
