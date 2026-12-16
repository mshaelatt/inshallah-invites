/* Coffee Ring Receipt (Café Launch): the walnut counter of a new café, seen from above under a warm pendant lamp.
   The card is a long thermal receipt, its torn ends zigzagged, already marked by one faint coffee ring. Beside it a
   cup of coffee on its saucer is slid into place as the invitation opens, crema turning slowly, steam curling up;
   roasted beans lie scattered across the wood. At the ending the cup is lifted away and a fresh ring is left on the
   counter, drying from the edge in. */
const WORK = { label: 'A verse on provision', ayah: 'وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', ayahMeaning: 'Whoever is mindful of Allah, He will make a way out for them and provide for them from where they do not expect.', ayahRef: 'Surah At-Talaq · 65:2–3', short: 'وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', shortMeaning: 'He provides from where one does not expect.', dua: 'اللَّهُمَّ بَارِكْ لَنَا فِيهِ', duaMeaning: 'O Allah, bless it for us.' };
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, wood, grainCSS } from '../lib.js';

const zig = (() => { const P = [], n = 40; for (let i = 0; i <= n; i++) P.push(`${(i / n * 100).toFixed(2)}% ${i % 2 ? 1.1 : 0}%`); for (let i = n; i >= 0; i--) P.push(`${(i / n * 100).toFixed(2)}% ${i % 2 ? 98.9 : 100}%`); return `polygon(${P.join(',')})`; })();

export default {
  name: 'Coffee Ring Receipt', theme: '#2a1a10',
  fn: "'Space Mono','Courier New',monospace", ft: "'IBM Plex Mono','Courier New',monospace",
  vcol: ['#2a1a10', '#3a2416', '#f4f2ec'],
  demo: { groom: { name: 'Noor Coffee House', short: 'Noor Coffee', parents: 'our first café opens its doors' }, solo: true, event: { label: 'Grand opening' },
    intro: { line1: 'With the blessings of Almighty Allah', line2: 'You are invited to the grand opening of' }, closing: { english: 'The first cup is on us.' }, blessing: WORK },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Mono:ital,wght@0,400;0,700;1,400&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&display=swap');
body.x-coffee-ring-receipt{--bg:#2a1a10;--ink:#1d1b19;--soft:#5e5a54;--name:#141210;--acc:#7a4a26;--door:#f6f5f1;--seal:#1d1b19;--seal2:#3e3a35;--sealInk:#f6f5f1;--uiSoft:#f4f2ec;
 --mk:linear-gradient(90deg,#1d1b19,#5e5a54)}
body.x-coffee-ring-receipt #card{filter:drop-shadow(0 20px 26px rgba(10,4,0,.5))}
body.x-coffee-ring-receipt #card:before{content:"";position:absolute;inset:0;clip-path:${zig};
 background:radial-gradient(circle at 84% 14%,transparent 15.5%,rgba(122,74,38,.13) 16.2%,rgba(122,74,38,.05) 17%,transparent 17.6%),${grainCSS(.12, 1.1)},linear-gradient(90deg,#ecebe6,#f8f7f3 12%,#fbfaf7 50%,#f6f5f1 88%,#e9e8e2)}
body.x-coffee-ring-receipt .nm{font-family:'Space Mono',monospace;font-weight:700;text-transform:uppercase;letter-spacing:-.02em;line-height:1.08;font-size:calc(clamp(24px,8cqw,46px)*var(--fs,1))}
body.x-coffee-ring-receipt .amp{color:var(--acc)}
body.x-coffee-ring-receipt .k{font-weight:600;letter-spacing:.2em;color:#1d1b19}
body.x-coffee-ring-receipt .k:before{content:"** "}body.x-coffee-ring-receipt .k:after{content:" **"}
body.x-coffee-ring-receipt .day{font-family:'Space Mono',monospace;font-weight:700;letter-spacing:-.06em}
body.x-coffee-ring-receipt .tm,body.x-coffee-ring-receipt .vn{font-family:'Space Mono',monospace;font-weight:700;text-transform:uppercase}
body.x-coffee-ring-receipt .l1,body.x-coffee-ring-receipt .en,body.x-coffee-ring-receipt .msg,body.x-coffee-ring-receipt .par,body.x-coffee-ring-receipt .wd,body.x-coffee-ring-receipt .pl{font-style:normal}
body.x-coffee-ring-receipt .rule{height:0;width:70%;border-top:2px dashed #1d1b19;background:none}
body.x-coffee-ring-receipt .orn{color:#1d1b19}
body.x-coffee-ring-receipt .door{background:linear-gradient(90deg,#efeee9,#fbfaf7 50%,#efeee9)}
body.x-coffee-ring-receipt #seal{font-family:'Space Mono',monospace;font-weight:700}
body.x-coffee-ring-receipt .btn{background:#fbfaf7;color:#1d1b19;border-color:rgba(0,0,0,.15)}body.x-coffee-ring-receipt .btn.solid{background:#1d1b19;color:#fbfaf7;border-color:#1d1b19}`,

  draw(api) {
    const counter = () => cached(api, 'counter', () => { const [w, h] = lowres(api, .45), c = wood(w, h, ['#7a4c2c', '#3a2214'], 19), g = c.getContext('2d'), r = rng(4), pl = h / (api.W < 600 ? 5 : 7);
      for (let y = pl; y < h; y += pl) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y, w, 1.2); g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(0, y + 1.2, w, 1); }
      /* old rings, long dried */
      for (let i = 0; i < 4; i++) { const x = r() * w, y = r() * h, R = w * (.03 + r() * .02); g.strokeStyle = 'rgba(40,20,8,.25)'; g.lineWidth = R * .12; g.beginPath(); g.arc(x, y, R, r(), r() + TAU * (.6 + r() * .4)); g.stroke(); }
      return c; });
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600, R = mob ? Math.min(54, (H - C.y - C.h) * .9) : Math.min(130, (W - C.x - C.w) * .32, H * .17);
      return { W, H, C, mob, R, x: mob ? W - R * 1.25 : C.x + C.w + (W - C.x - C.w) * .48, y: mob ? C.y + C.h + R * .95 : C.y + C.h * .62 }; };
    const beans = () => cached(api, 'beans', () => { const G = geo(), [c, g] = canvas(G.W, G.H), r = rng(23), n = G.mob ? 18 : 46, b = G.mob ? 5 : 8;
      for (let i = 0; i < n; i++) { let x, y; do { x = r() * G.W; y = r() * G.H; } while (x > G.C.x - 14 && x < G.C.x + G.C.w + 14 && y > G.C.y - 14 && y < G.C.y + G.C.h + 14);
        if (!G.mob && x > G.C.x + G.C.w && r() < .4) { x = G.x + (r() - .5) * G.R * 4; y = G.y + G.R * 1.8 + r() * G.R; }
        const a = r() * TAU; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(1.5, 2, b, b * .7, 0, 0, TAU); g.fill();
        const bg = g.createRadialGradient(-b * .3, -b * .3, 0, 0, 0, b); bg.addColorStop(0, '#8a5530'); bg.addColorStop(.6, '#4e2a14'); bg.addColorStop(1, '#2a150a'); g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, b, b * .7, 0, 0, TAU); g.fill();
        g.strokeStyle = '#1e0e06'; g.lineWidth = b * .14; g.beginPath(); g.moveTo(-b * .8, 0); g.bezierCurveTo(-b * .3, -b * .2, b * .3, b * .2, b * .8, 0); g.stroke();
        g.fillStyle = 'rgba(255,230,200,.25)'; g.beginPath(); g.ellipse(-b * .35, -b * .3, b * .3, b * .12, -.3, 0, TAU); g.fill(); g.restore(); }
      return c; });
    /* the cup and saucer from above, drawn once at its size */
    const cup = () => cached(api, 'cup', () => { const R = geo().R, S = R * 2.6, [c, g] = canvas(S * 2, S * 2), o = S;
      const sc = g.createRadialGradient(o - R * .3, o - R * .4, R * .2, o, o, R * 1.25); sc.addColorStop(0, '#ffffff'); sc.addColorStop(.75, '#efede8'); sc.addColorStop(.92, '#d6d3cc'); sc.addColorStop(1, '#f7f6f2');
      g.fillStyle = sc; g.beginPath(); g.arc(o, o, R * 1.25, 0, TAU); g.fill(); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1.5; g.beginPath(); g.arc(o, o, R * .95, 0, TAU); g.stroke();
      g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = R * .15; g.shadowOffsetY = R * .06; g.fillStyle = '#fbfaf7'; g.beginPath(); g.arc(o, o, R * .78, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(o + R * .92, o, R * .26, R * .12, 0, 0, TAU); g.lineWidth = R * .1; g.strokeStyle = '#f3f1ec'; g.stroke(); g.restore();
      const rim = g.createRadialGradient(o, o, R * .6, o, o, R * .78); rim.addColorStop(0, 'rgba(0,0,0,.18)'); rim.addColorStop(.7, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,.08)'); g.fillStyle = rim; g.beginPath(); g.arc(o, o, R * .78, 0, TAU); g.fill();
      return c; });
    const crema = () => cached(api, 'crema', () => { const R = geo().R * .64, n = noise(8), s = Math.ceil(R * 2);
      return field(s, s, (x, y) => { const dx = x - .5, dy = y - .5, d = Math.hypot(dx, dy) * 2; if (d > 1) return [0, 0, 0, 0]; const a = Math.atan2(dy, dx), sw = fbm(n, Math.cos(a + d * 3) * 2 + 5, Math.sin(a + d * 3) * 2 + 5, 4);
        const k = .55 + sw * .5 - Math.pow(d, 6) * .35, heart = Math.max(0, 1 - Math.hypot(dx * 2.2, (dy + .05) * 2.6 - Math.abs(dx) * 1.4) * 2.2);
        return [Math.min(255, 150 * k + heart * 110), Math.min(255, 96 * k + heart * 120), Math.min(255, 52 * k + heart * 120), 255]; }); });

    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw;
      g.drawImage(counter(), 0, 0, W, H); g.drawImage(beans(), 0, 0);
      /* the pendant lamp above */
      const L = g.createRadialGradient(C.x + C.w * .6, C.y + C.h * .3, 0, C.x + C.w * .6, C.y + C.h * .3, Math.max(W, H) * .8); L.addColorStop(0, 'rgba(255,200,130,.22)'); L.addColorStop(1, 'rgba(10,4,0,.5)'); g.fillStyle = L; g.fillRect(0, 0, W, H);
      const s0 = (api.seg('open') || api.seg('invite')).a, se = api.seg('end'), slide = smooth(0, 1, (raw - s0 - .3) / 1.6), lift = se ? smooth(0, 1, (raw - se.a - .8) / 1.4) : 0, R = G.R;
      /* the fresh ring where the cup stood, drying from the edge in */
      if (lift > 0) { const dry = se ? smooth(0, 1, (raw - se.a - 2.2) / 3) : 0; g.save(); g.lineWidth = R * .07; g.strokeStyle = `rgba(70,34,12,${.55 * lift})`; g.beginPath(); g.arc(G.x, G.y, R * 1.2, 0, TAU); g.stroke();
        g.fillStyle = `rgba(60,28,10,${.22 * lift * (1 - dry * .8)})`; g.beginPath(); g.arc(G.x, G.y, R * 1.18, 0, TAU); g.fill(); g.restore(); }
      /* the cup slides in, sits, and at the end is lifted away (bigger and softer shadow as it rises) */
      if (slide > 0 && lift < 1) { const cx = G.x + (1 - slide) * (W - G.x + R * 3), cy = G.y - lift * R * .6, sc = 1 + lift * .25, sh = 6 + lift * 40, cp = cup();
        g.save(); g.globalAlpha = 1 - smooth(.6, 1, lift); g.shadowColor = `rgba(0,0,0,${.5 - lift * .25})`; g.shadowBlur = R * .25 + sh; g.shadowOffsetX = R * .08 + lift * R * .4; g.shadowOffsetY = R * .14 + lift * R * .6;
        g.translate(cx, cy); g.scale(sc, sc); g.rotate(-.25); g.drawImage(cp, -cp.width / 2, -cp.height / 2); g.shadowColor = 'transparent';
        const cr = crema(); g.rotate(t * .05); g.drawImage(cr, -cr.width / 2, -cr.height / 2); g.rotate(-t * .05);
        const li = g.createRadialGradient(-R * .25, -R * .3, 0, 0, 0, R * .64); li.addColorStop(0, 'rgba(255,240,210,.35)'); li.addColorStop(.4, 'rgba(255,240,210,0)'); g.fillStyle = li; g.beginPath(); g.arc(0, 0, R * .64, 0, TAU); g.fill();
        g.restore();
        /* steam: soft wisps curling up from the cup */
        if (lift < .5) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const ph = t * .6 + i * 1.7, a = (Math.sin(ph) * .5 + .5) * .1 * slide * (1 - lift * 2);
          g.strokeStyle = `rgba(255,250,240,${a})`; g.lineWidth = R * .25; g.lineCap = 'round'; g.filter = 'blur(6px)'; g.beginPath(); g.moveTo(cx + Math.sin(ph) * R * .2, cy);
          g.bezierCurveTo(cx + R * .5 * Math.sin(ph * 1.3), cy - R * .6, cx - R * .4 * Math.cos(ph), cy - R * 1.1, cx + R * .3 * Math.sin(ph * .7 + i), cy - R * 1.6); g.stroke(); } g.filter = 'none'; g.restore(); } }
      glow(g, C.x + C.w * .5, C.y + C.h * .4, Math.max(C.w, C.h) * .9, '#ffcf96', .05);
      vignette(api, .5, '12,5,0', .45); grain(api, .045, t);
    };
  }
};
