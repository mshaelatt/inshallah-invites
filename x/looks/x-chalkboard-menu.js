/* Chalkboard Menu (Culinary Festival): a big slate board in an oak frame, still clouded with the ghosts of last
   week's menu. Through the invitation spices are drawn on it in chalk, one for each part: star anise, a curling
   chilli, a bundle of cinnamon quills, cardamom pods, a mortar and pestle and a sprig of curry leaves. A stub of chalk
   moves with each drawing and leaves a little dust on the frame's ledge. The card is a smaller slate, chalked by hand. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, grain, vignette, at, prog, smooth, wood, grainCSS } from '../lib.js';

/* each drawing is a list of strokes in a 0..1 box; s() makes a smooth curve through points */
const s = (...p) => p;
const circ = (cx, cy, r, n = 18, a0 = 0, a1 = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const ell = (cx, cy, rx, ry, rot, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
const DRAW = {
  anise: () => { const o = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8, c = Math.cos(a), d = Math.sin(a), q = Math.cos(a + .35), w = Math.sin(a + .35), p = Math.cos(a - .35), v = Math.sin(a - .35);
    o.push(s([.5 + p * .08, .5 + v * .08], [.5 + c * .3 + p * .06, .5 + d * .3 + v * .06], [.5 + c * .42, .5 + d * .42], [.5 + c * .3 + q * .06, .5 + d * .3 + w * .06], [.5 + q * .08, .5 + w * .08]));
    o.push(ell(.5 + c * .25, .5 + d * .25, .045, .03, a, 10)); } o.push(circ(.5, .5, .06, 12)); return o; },
  chilli: () => [s([.2, .2], [.25, .45], [.4, .7], [.62, .84], [.86, .82], [.66, .72], [.48, .52], [.36, .3], [.3, .18]), s([.3, .18], [.24, .12], [.26, .05], [.33, .03]), s([.18, .2], [.3, .22], [.36, .18]), s([.3, .4], [.42, .6], [.6, .74])],
  cinnamon: () => { const o = []; for (let i = 0; i < 3; i++) { const y = .3 + i * .16, x0 = .12 + i * .04, x1 = .86 - i * .03; o.push(s([x0, y - .05], [x1, y - .06]), s([x0, y + .05], [x1, y + .04]), ell(x0, y, .03, .05, 0, 12), circ(x0, y, .025, 10, 0, TAU * .8)); }
    o.push(s([.4, .18], [.36, .5], [.42, .78]), s([.5, .18], [.54, .5], [.48, .78])); return o; },
  cardamom: () => { const o = []; [[.3, .35, .5], [.62, .42, -.4], [.45, .7, .1]].forEach(([x, y, r]) => { o.push(ell(x, y, .16, .08, r, 22), s([x - Math.cos(r) * .15, y - Math.sin(r) * .15], [x + Math.cos(r) * .15, y + Math.sin(r) * .15]));
    o.push(s([x + Math.cos(r) * .16, y + Math.sin(r) * .16], [x + Math.cos(r) * .21, y + Math.sin(r) * .19])); }); return o; },
  mortar: () => [s([.15, .45], [.2, .75], [.35, .88], [.65, .88], [.8, .75], [.85, .45]), ell(.5, .45, .35, .06, 0, 26), s([.35, .9], [.38, .96], [.62, .96], [.65, .9]), s([.55, .48], [.7, .12], [.78, .06], [.84, .1], [.62, .5]), s([.22, .62], [.3, .7]), s([.7, .7], [.76, .62])],
  leaves: () => { const o = [s([.1, .85], [.35, .6], [.6, .38], [.9, .15])]; for (let i = 0; i < 7; i++) { const t = .12 + i * .11, x = .1 + t * .8, y = .85 - t * .7, sd = i % 2 ? 1 : -1;
    o.push(s([x, y], [x + .06 + sd * .07, y - .02 + sd * .08], [x + .16 + sd * .02, y - .06 + sd * .12], [x + .1 - sd * .02, y + sd * .03], [x, y]), s([x, y], [x + .12 + sd * .01, y - .04 + sd * .09])); } return o; }
};
const ORDER = [['invite', 'anise'], ['couple', 'chilli'], ['date', 'cinnamon'], ['time', 'cardamom'], ['venue', 'mortar'], ['verse', 'leaves']];
const TINT = { chilli: '#f4b2a6', leaves: '#cfe6b0', cinnamon: '#f0d6b0' };

export default {
  name: 'Chalkboard Menu', theme: '#1f2523',
  fn: "'Cabin Sketch','Kalam',cursive", ft: "'Kalam','Comic Neue',cursive",
  vcol: ['#1f2523', '#2c3431', '#e9e6dc'],
  demo: { groom: { name: 'Malabar Food Festival', short: 'MFF', parents: 'by Al Noor Kitchens' }, solo: true, event: { label: 'Food festival' },
    bismillah: false, arabic: false, ending: 'Come hungry.', blessing: { show: false },
    intro: { line1: 'Come hungry', line2: 'You are invited to' }, closing: { english: 'Forty stalls, one long table. Bring the family.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cabin+Sketch:wght@400;700&family=Kalam:wght@300;400;700&display=swap');
body.x-chalkboard-menu{--bg:#1f2523;--ink:#f1eee6;--soft:#c9c6bd;--name:#ffffff;--acc:#f3d27a;--door:#2a302d;--seal:#f1eee6;--seal2:#d6d2c6;--sealInk:#2a302d;--uiSoft:#f1eee6;
 --mk:linear-gradient(90deg,#f3d27a,#fff3c8)}
body.x-chalkboard-menu #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:${grainCSS(.35, .8)},radial-gradient(120% 90% at 40% 30%,#38403c,#262c29 70%,#1f2421);
 box-shadow:inset 0 0 0 10px #6b4a2c,inset 0 0 0 12px #3e2914,inset 0 0 30px 14px rgba(0,0,0,.35),0 26px 60px rgba(0,0,0,.6)}
body.x-chalkboard-menu #card:after{content:"";position:absolute;inset:22px;border:2px solid rgba(241,238,230,.55);border-radius:3px;
 box-shadow:0 0 0 4px rgba(0,0,0,0),inset 0 0 0 5px rgba(0,0,0,0),inset 0 0 0 6.5px rgba(241,238,230,.3);pointer-events:none}
body.x-chalkboard-menu .sc{text-shadow:0 0 1px rgba(255,255,255,.4),0 0 8px rgba(255,255,255,.08)}
body.x-chalkboard-menu .nm{font-weight:700;line-height:1.06;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-chalkboard-menu .amp{color:var(--acc)}
body.x-chalkboard-menu .k{font-family:'Kalam',cursive;font-weight:700;letter-spacing:.14em;color:var(--acc)}
body.x-chalkboard-menu .day{font-family:'Cabin Sketch',cursive;font-weight:700}
body.x-chalkboard-menu .tm,body.x-chalkboard-menu .vn{font-family:'Cabin Sketch',cursive;font-weight:700}
body.x-chalkboard-menu .l1,body.x-chalkboard-menu .en,body.x-chalkboard-menu .msg,body.x-chalkboard-menu .par,body.x-chalkboard-menu .pl,body.x-chalkboard-menu .wd{font-style:normal}
body.x-chalkboard-menu .rule{height:2px;background:linear-gradient(90deg,transparent,rgba(241,238,230,.7),transparent)}
body.x-chalkboard-menu .orn{color:var(--acc)}
body.x-chalkboard-menu .door{background:radial-gradient(140% 90% at 30% 30%,#38403c,#232926);box-shadow:inset 0 0 0 6px #6b4a2c}
body.x-chalkboard-menu #seal{font-family:'Cabin Sketch',cursive}
body.x-chalkboard-menu .btn{background:#2a302d;color:#f1eee6;border-color:rgba(241,238,230,.35)}body.x-chalkboard-menu .btn.solid{background:#f1eee6;color:#232926;border-color:#f1eee6}`,

  draw(api) {
    const slate = () => cached(api, 'slate', () => { const [w, h] = lowres(api, .5), n = noise(5), n2 = noise(14), n3 = noise(31);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, x * 4, y * 4, 4), sm = Math.max(0, fbm(n2, x * 2.2, y * 3.4, 4) - .5) * 2, sw = Math.pow(Math.abs(Math.sin((x * 9 + fbm(n3, x * 3, y * 3, 3) * 5) * Math.PI)), 6) * sm, sp = fbm(n3, px * .6, py * .6, 1) > .78 ? 8 : 0;
        const k = .9 + (v - .5) * .14, l = sm * 14 + sw * 6 + sp; return [36 * k + l, 42 * k + l, 40 * k + l]; }); });
    const frame = () => cached(api, 'frame', () => { const [w, h] = lowres(api, .5); return [wood(w, 60, ['#8a6038', '#4a2e16'], 7), wood(60, h, ['#8a6038', '#4a2e16'], 8, true)]; });
    /* chalk strokes: many fine broken lines with skips where the chalk misses the grain */
    const chalk = (key, w, h, col) => cached(api, 'ch' + key + Math.round(w), () => { const [c, g] = canvas(w + 20, h + 20), r = rng(key.length * 13), strokes = DRAW[key]();
      g.translate(10, 10); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const st of strokes) for (let pass = 0; pass < 4; pass++) { g.beginPath(); st.forEach(([x, y], i) => { const X = x * w + (r() - .5) * 1.6, Y = y * h + (r() - .5) * 1.6; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
        g.strokeStyle = col; g.globalAlpha = .22 + r() * .2; g.lineWidth = Math.max(1, w * .012) * (.6 + r() * .8); g.setLineDash([2 + r() * 10, r() * 2.5]); g.stroke(); }
      g.setLineDash([]); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < w * h / 40; i++) { g.fillStyle = `rgba(0,0,0,${r() * .7})`; g.fillRect(r() * w, r() * h, 1.3, 1.3); }
      return c; });
    const spots = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600;
      if (mob) { const s1 = Math.min(C.y - 10, 74), s2 = Math.min(H - C.y - C.h - 8, 74); return [[10, 6, s1], [W / 2 - s1 / 2, 4, s1], [W - s1 - 10, 6, s1], [12, C.y + C.h + 4, s2], [W / 2 - s2 / 2, C.y + C.h + 6, s2], [W - s2 - 12, C.y + C.h + 4, s2]]; }
      const lw = C.x, rw = W - C.x - C.w, sz = Math.min(lw * .62, H * .26, 260), sr = Math.min(rw * .62, H * .26, 260);
      return [[(lw - sz) / 2, H * .08, sz], [C.x + C.w + (rw - sr) / 2, H * .1, sr], [(lw - sz) / 2 + 10, H * .38, sz], [C.x + C.w + (rw - sr) / 2, H * .4, sr], [(lw - sz) / 2, H * .66, sz], [C.x + C.w + (rw - sr) / 2 - 10, H * .68, sr]]; };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = W < 600, T = at(api, u), fw = mob ? 8 : 22;
      g.drawImage(slate(), 0, 0, W, H);
      /* the drawings, each wiped in from the top as the chalk moves */
      const S = spots(); let tip = null;
      ORDER.forEach(([k, d], i) => { const [x, y, sz] = S[i]; if (sz < 24) return; const f = smooth(0, 1, prog(api, u, k, .2, 2.4)); if (f <= 0) return; const img = chalk(d, Math.round(sz), Math.round(sz), TINT[d] || '#f1eee6');
        g.save(); g.beginPath(); g.rect(x - 10, y - 10, sz + 20, (sz + 20) * f); g.clip(); g.drawImage(img, x - 10, y - 10); g.restore(); if (f < 1) tip = [x + sz * (.3 + .4 * Math.sin(f * 40)), y + sz * f]; });
      /* the stub of chalk follows the drawing being made */
      if (tip) { g.save(); g.translate(tip[0], tip[1]); g.rotate(-.7); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(4, 4, mob ? 18 : 30, mob ? 6 : 9); const cg = g.createLinearGradient(0, 0, 0, mob ? 6 : 9); cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, '#cfcac0');
        g.fillStyle = cg; g.beginPath(); g.roundRect(0, 0, mob ? 18 : 30, mob ? 6 : 9, 3); g.fill(); g.restore(); }
      /* soft light from above, shadow from the frame */
      const lt = g.createLinearGradient(0, 0, 0, H); lt.addColorStop(0, 'rgba(255,245,225,.06)'); lt.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      /* the oak frame */
      const [fh, fv] = frame(); g.drawImage(fh, 0, 0, W, fw); g.drawImage(fh, 0, H - fw * 1.4, W, fw * 1.4); g.drawImage(fv, 0, 0, fw, H); g.drawImage(fv, W - fw, 0, fw, H);
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(fw, fw, W - fw * 2, H - fw * 2.4); g.strokeStyle = 'rgba(255,220,170,.15)'; g.lineWidth = 1; g.strokeRect(1, 1, W - 2, H - 2);
      const sh = g.createLinearGradient(0, fw, 0, fw + 16); sh.addColorStop(0, 'rgba(0,0,0,.4)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(fw, fw, W - fw * 2, 16);
      /* dust on the ledge grows through the evening */
      const r = rng(9), dust = Math.floor(T.P * (mob ? 60 : 160)); g.fillStyle = 'rgba(240,236,226,.5)'; for (let i = 0; i < dust; i++) g.fillRect(r() * W, H - fw * 1.4 + r() * 4, 1 + r() * 2, 1);
      vignette(api, .45, '0,0,0', .45); grain(api, .05, t);
    };
  }
};
