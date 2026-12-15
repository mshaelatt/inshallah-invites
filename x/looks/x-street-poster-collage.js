/* Street Poster Collage (Cultural Fest): a city wall of rough concrete layered with wheat-pasted posters in
   fluorescent inks: big condensed words, halftone suns, stripes. The old ones are sun-faded and ripped at the corners;
   as the invitation goes on new posters are slapped on over them one by one, dark and wet with paste at first and
   drying in seconds, wrinkles catching the light. The card itself is the freshest poster on the wall. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, prog, smooth } from '../lib.js';

const INKS = ['#ff2f92', '#ffe324', '#3bff7c', '#ff7a1a', '#28d8ff', '#f2eee4', '#b06bff', '#ff2f92', '#f2eee4', '#ffe324'];
const WORDS = ['FEST', 'LIVE', 'MUSIC', 'FOOD', 'DANCE', 'ART', '2027', 'TONIGHT', 'STREET', 'POETRY', 'DRUMS', 'FILM', 'GHAZAL', 'COLOUR', 'STAGE', 'CRAFT'];
export default {
  name: 'Street Poster Collage', theme: '#8d8a83',
  fn: "'Anton','Impact','Arial Narrow',sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#8d8a83', '#6f6c66', '#151515'],
  demo: { groom: { name: 'Malabar Cultural Fest', short: 'MCF', parents: 'by Al Noor Arts Club' }, solo: true, event: { label: 'Cultural fest' },
    bismillah: false, arabic: false, ending: 'See you on the street.', blessing: { show: false },
    intro: { line1: 'Music, food and friends', line2: 'You are invited to' }, closing: { english: 'Bring the whole family.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@300;400;500;700;900&display=swap');
body.x-street-poster-collage{--bg:#8d8a83;--ink:#151515;--soft:#4a4744;--name:#e0137a;--acc:#e0137a;--door:#f4f1e9;--seal:#151515;--seal2:#333;--sealInk:#ffe324;--uiSoft:#151515;
 --mk:linear-gradient(90deg,#e0137a,#e0137a)}
body.x-street-poster-collage #card:before{content:"";position:absolute;inset:0;border-radius:0;background:linear-gradient(180deg,#ffe324 0 12px,transparent 12px),#f4f1e9;
 box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 3px 6px rgba(0,0,0,.25),0 18px 30px rgba(0,0,0,.25)}
body.x-street-poster-collage #card:after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.55;mix-blend-mode:multiply;
 background:linear-gradient(115deg,transparent 30%,rgba(0,0,0,.06) 31%,transparent 33%,transparent 62%,rgba(0,0,0,.05) 63%,transparent 65%),linear-gradient(70deg,transparent 45%,rgba(0,0,0,.05) 46%,transparent 48%)}
body.x-street-poster-collage .nm{font-weight:400;text-transform:uppercase;letter-spacing:.005em;line-height:.98;font-size:calc(clamp(32px,10.5cqw,64px)*var(--fs,1))}
body.x-street-poster-collage .k{font-family:'Inter',sans-serif;font-weight:900;letter-spacing:.22em;color:#151515;background:#ffe324;padding:2px 8px}
body.x-street-poster-collage .day{font-family:'Anton',sans-serif;font-weight:400;color:#151515}
body.x-street-poster-collage .tm,body.x-street-poster-collage .vn{font-family:'Inter',sans-serif;font-weight:700;letter-spacing:-.02em}
body.x-street-poster-collage .l1,body.x-street-poster-collage .par,body.x-street-poster-collage .wd,body.x-street-poster-collage .pl,body.x-street-poster-collage .en,body.x-street-poster-collage .msg{font-style:normal;font-weight:500}
body.x-street-poster-collage .mkt{font-family:'Anton',sans-serif;font-weight:400;text-transform:uppercase;color:#e0137a}
body.x-street-poster-collage .rule{height:4px;background:#151515}
body.x-street-poster-collage .orn{color:#e0137a}
body.x-street-poster-collage .door{background:#f4f1e9;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
body.x-street-poster-collage #seal{font-family:'Anton',sans-serif;border-radius:0}
body.x-street-poster-collage .btn{background:#f4f1e9;color:#151515;border-color:#151515;border-radius:0}body.x-street-poster-collage .btn.solid{background:#151515;color:#ffe324;border-color:#151515}`,

  draw(api) {
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(13), n2 = noise(29);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, x * 8, y * 8 * h / w, 5), pit = fbm(n2, px * .3, py * .3, 2), drip = fbm(n2, x * 30, y * 1.5, 3) > .62 ? .9 : 1, k = (.72 + v * .4) * (pit > .7 ? .82 : 1) * drip; return [148 * k, 144 * k, 136 * k]; }); });
    /* the posters: laid out once to cover the wall, each drawn once with its torn edge, print and wrinkles */
    const plan = () => cached(api, 'plan', () => { const W = api.W, H = api.H, mob = api.mobile, r = rng(21), L = [], n = mob ? 14 : 22;
      for (let i = 0; i < n; i++) { const w = (mob ? 90 : 150) + r() * (mob ? 80 : 150), h = w * (1.3 + r() * .2), x = (i % (mob ? 3 : 6) + r() * .6) / (mob ? 3 : 6) * W - w * .3, y = (Math.floor(i / (mob ? 3 : 6)) / Math.ceil(n / (mob ? 3 : 6))) * H + (r() - .5) * h * .4 - h * .1;
        L.push({ i, x, y, w, h, rot: (r() - .5) * .14, ink: INKS[i % INKS.length], word: WORDS[i % WORDS.length], old: i < n * .45, kind: Math.floor(r() * 3), seed: 100 + i }); }
      for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); if (L[i].old === L[j].old) [L[i], L[j]] = [L[j], L[i]]; }
      return L; });
    const poster = p => cached(api, 'p' + p.i + (document.fonts.status === 'loaded' ? 'f' : ''), () => {
      const w = Math.ceil(p.w), h = Math.ceil(p.h), [c, g] = canvas(w, h), r = rng(p.seed), n = noise(p.seed), dark = p.ink === '#f2eee4';
      /* torn outline */
      g.beginPath(); const pts = []; const per = 60;
      for (let k = 0; k < per; k++) { const f = k / per, e = 2 + r() * 4; if (f < .25) pts.push([f * 4 * w, e]); else if (f < .5) pts.push([w - e, (f - .25) * 4 * h]); else if (f < .75) pts.push([w - (f - .5) * 4 * w, h - e]); else pts.push([e, h - (f - .75) * 4 * h]); }
      if (p.old) { const cut = Math.floor(r() * 4), cx2 = cut % 2 ? w : 0, cy2 = cut > 1 ? h : 0; /* a ripped corner */ pts.forEach(q => { const d = Math.hypot(q[0] - cx2, q[1] - cy2), lim = w * (.35 + r() * .08); if (d < lim) { const k = lim / Math.max(1, d); q[0] = cx2 + (q[0] - cx2) * k; q[1] = cy2 + (q[1] - cy2) * k; } }); }
      pts.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](...q)); g.closePath(); g.save(); g.clip();
      g.fillStyle = p.ink; g.fillRect(0, 0, w, h);
      const ink2 = dark ? '#151515' : (p.ink === '#ffe324' ? '#e0137a' : '#151515');
      /* the print: a halftone sun, stripes or a big circle, then the word */
      g.fillStyle = ink2; g.globalAlpha = .9;
      if (p.kind === 0) { const R = w * .32, cx = w * .5, cy = h * .36; for (let y = -R; y < R; y += 5) for (let x = -R; x < R; x += 5) { const d = Math.hypot(x, y) / R; if (d < 1) { g.beginPath(); g.arc(cx + x, cy + y, 2.4 * (1 - d * .8), 0, TAU); g.fill(); } } }
      else if (p.kind === 1) { for (let k = 0; k < 7; k++) g.fillRect(0, h * .12 + k * h * .07, w, h * .035); }
      else { g.beginPath(); g.arc(w * .62, h * .34, w * .3, 0, TAU); g.fill(); g.fillStyle = p.ink; g.beginPath(); g.arc(w * .62, h * .34, w * .16, 0, TAU); g.fill(); g.fillStyle = ink2; }
      g.globalAlpha = 1; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      let fs = w * .42; g.font = `${fs}px 'Anton','Impact',sans-serif`; const tw = g.measureText(p.word).width; if (tw > w * .9) fs *= w * .9 / tw; g.font = `${fs}px 'Anton','Impact',sans-serif`;
      g.fillText(p.word, w * .06, h * .82);
      g.fillRect(w * .06, h * .87, w * .5, 2.5); for (let k = 0; k < 3; k++) g.fillRect(w * .06, h * .905 + k * 5, w * (.3 + r() * .5), 1.6);
      /* wrinkles from the paste and a little fading */
      for (let k = 0; k < 5; k++) { const x = r() * w, a = (r() - .5) * .8, l = h * (.3 + r() * .6); const wg = g.createLinearGradient(x - 6, 0, x + 6, 0); wg.addColorStop(0, 'rgba(0,0,0,0)'); wg.addColorStop(.45, 'rgba(0,0,0,.12)'); wg.addColorStop(.55, 'rgba(255,255,255,.22)'); wg.addColorStop(1, 'rgba(255,255,255,0)');
        g.save(); g.translate(x, r() * h); g.rotate(a); g.fillStyle = wg; g.fillRect(-x - 6 + x, -l / 2, 12, l); g.restore(); }
      for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = fbm(n, x * .02, y * .02, 3); if (v > .58) { g.fillStyle = `rgba(255,255,255,${(v - .58) * (p.old ? 1.4 : .5)})`; g.fillRect(x, y, 4, 4); } }
      if (p.old) { g.fillStyle = 'rgba(200,195,180,.28)'; g.fillRect(0, 0, w, h); }
      g.restore(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile;
      g.drawImage(wall(), 0, 0, W, H);
      const L = plan(), fresh = L.filter(p => !p.old), raw = T.raw, s0 = api.seg('open'), end = api.seg('end'), a0 = s0 ? s0.a : 1, a1 = end ? end.a : 30;
      for (const p of L) {
        let k = 1, wet = 0; if (!p.old) { const at0 = a0 + (fresh.indexOf(p) / fresh.length) * (a1 - a0); k = smooth(0, 1, (raw - at0) / .35); wet = 1 - smooth(0, 1, (raw - at0 - .2) / 2.5); if (k <= 0) continue; }
        const im = poster(p), sc = 1 + (1 - k) * .08;
        g.save(); g.translate(p.x + p.w / 2, p.y + p.h / 2); g.rotate(p.rot); g.scale(sc, sc); g.globalAlpha = k;
        g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; g.drawImage(im, -p.w / 2, -p.h / 2, p.w, p.h); g.shadowColor = 'transparent';
        if (wet > 0) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = .35 * wet * k; g.fillStyle = '#4a4033'; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = .18 * wet * k; const sh = g.createLinearGradient(-p.w / 2, -p.h / 2, p.w / 2, p.h / 2); sh.addColorStop(.3, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,1)'); sh.addColorStop(.7, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        g.restore(); }
      /* raking street light from one side */
      const lt = g.createLinearGradient(0, 0, W, H * .4); lt.addColorStop(0, 'rgba(255,240,210,.14)'); lt.addColorStop(1, 'rgba(20,20,30,.18)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      vignette(api, .45, '15,12,10', .4); grain(api, .06, t);
    };
  }
};
