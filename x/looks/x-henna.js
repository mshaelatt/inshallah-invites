/* Henna Stain (Mehndi): kraft paper with a henna mandala round the invitation. The cone draws the pattern line by
   line as raised dark-green paste; as the evening goes on the paste flakes away and the stain deepens from bright
   orange to rich maroon-brown. */
import { TAU, rng, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, mix, grainCSS, deckle } from '../lib.js';

const CARD = deckle(31, 40, .7);
export default {
  name: 'Henna Stain', theme: '#c49a6c',
  fn: "'Kaushan Script',cursive", ft: "'Lora',Georgia,serif",
  vcol: ['#8a6440', '#c49a6c', '#ecd6b4'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Kaushan+Script&family=Lora:ital,wght@0,500;1,500&family=Cormorant+SC:wght@600&display=swap');
body.x-henna{--bg:#c49a6c;--ink:#3e2214;--soft:#6e4630;--name:#7a2a14;--acc:#a8501e;--door:#f1e2c8;--seal:#7a2a14;--seal2:#b4502a;--sealInk:#f6e6cc;--uiSoft:#3e2214;
 --mk:linear-gradient(160deg,#5a1a0c,#a8501e 45%,#6a2410 70%,#c0642a)}
body.x-henna #card:before{content:"";position:absolute;inset:0;background:${grainCSS(.22,1.1)},linear-gradient(165deg,#f6ead4,#ecdcbf);clip-path:${CARD};filter:drop-shadow(0 16px 26px rgba(60,30,10,.35))}
body.x-henna .door{background:${grainCSS(.22,1.1)},#f1e2c8;box-shadow:0 14px 28px rgba(60,30,10,.3)}
body.x-henna .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.22em;color:var(--acc)}
body.x-henna .nm{font-size:calc(clamp(34px,11cqw,62px)*var(--fs,1));line-height:1.2}
body.x-henna .rule{background:linear-gradient(90deg,transparent,#a8501e,transparent)}
body.x-henna .btn.solid{background:#7a2a14;border-color:#7a2a14;color:#f6e6cc}`,

  draw(api) {
    /* the design as a list of strokes, in drawing order, worked out once for the screen */
    const design = () => cached(api, 'design', () => { const W = api.W, H = api.H, C = api.CR, cx = C.x + C.w / 2, cy = C.y + C.h / 2, r0 = Math.hypot(C.w, C.h) * .52, S = [];
      const push = (pts, w) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); S.push({ pts, L: Math.max(L, .5), w }); };
      const pol = (a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const ring = (r, n = 160) => push(Array.from({ length: n + 1 }, (_, i) => pol(i / n * TAU, r)), 1.6);
      const dot = (x, y, w = 4) => push([[x, y], [x + .4, y + .4]], w);
      /* a teardrop petal from radius r1 to r2 at angle a, half-width w (radians) */
      const petal = (a, r1, r2, w, lw = 1.8) => { const pts = []; for (let k = 0; k <= 24; k++) { const f = k / 24; pts.push(pol(a - w * Math.pow(Math.sin(Math.PI * f), .7) * (1 - f * .35), r1 + (r2 - r1) * f)); }
        for (let k = 24; k >= 0; k--) { const f = k / 24; pts.push(pol(a + w * Math.pow(Math.sin(Math.PI * f), .7) * (1 - f * .35), r1 + (r2 - r1) * f)); } push(pts, lw); };
      ring(r0); for (let i = 0; i < 90; i++) { const [x, y] = pol(i / 90 * TAU, r0 * 1.04); dot(x, y, 3.2); } ring(r0 * 1.08);
      /* first ring of petals, each with a vein */
      const P = 24; for (let i = 0; i < P; i++) { const a = i / P * TAU; petal(a, r0 * 1.08, r0 * 1.3, .1); push([pol(a, r0 * 1.11), pol(a, r0 * 1.24)], 1.1); }
      /* scalloped ring */
      const Q = 48; { const pts = []; for (let i = 0; i <= Q * 12; i++) { const a = i / (Q * 12) * TAU, f = (i % 12) / 12; pts.push(pol(a, r0 * 1.34 + Math.sin(f * Math.PI) * r0 * .035)); } push(pts, 1.6); }
      for (let i = 0; i < Q; i++) { const [x, y] = pol((i + .5) / Q * TAU, r0 * 1.42); dot(x, y, 4.5); }
      /* big lotus petals, double outlined, a dot and a curl at each tip */
      const B = 16; for (let i = 0; i < B; i++) { const a = (i + .5) / B * TAU; petal(a, r0 * 1.46, r0 * 1.86, .16, 2); petal(a, r0 * 1.5, r0 * 1.76, .09, 1.3);
        push([pol(a, r0 * 1.53), pol(a, r0 * 1.7)], 1); const [x, y] = pol(a, r0 * 1.93); dot(x, y, 5);
        const sw = []; for (let k = 0; k <= 30; k++) { const f = k / 30, aa = a + TAU / B / 2 + Math.cos(f * 5) * .035 * (1 - f), rr = r0 * 1.5 + f * r0 * .28; sw.push(pol(aa + Math.sin(f * 9) * .02 * f, rr)); } push(sw, 1.2); }
      /* paisleys in the corners: a teardrop with a curled tail, a smaller one inside, and dots */
      const bez = (p0, p1, p2, p3, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]; });
      const pais = (x, y, s, rot) => { const T2 = ([px, py]) => [x + (px * Math.cos(rot) - py * Math.sin(rot)) * s, y + (px * Math.sin(rot) + py * Math.cos(rot)) * s];
        for (const k of [1, .62]) { const pts = [...bez([0, k], [-1.1 * k, k], [-1.1 * k, -.4 * k], [0, -.6 * k]), ...bez([0, -.6 * k], [.5 * k, -.75 * k], [.9 * k, -1.4 * k], [.3 * k, -1.8 * k]), ...bez([.3 * k, -1.8 * k], [.8 * k, -1.1 * k], [1.1 * k, .2 * k], [0, k])].map(T2); push(pts, k === 1 ? 2 : 1.4); }
        for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; dot(...T2([Math.cos(a) * .25, Math.sin(a) * .25 + .2]), 3.5); } dot(...T2([0, .2]), 6); };
      const ps = Math.min(W, H) * .085; [[ps * 1.3, ps * 1.7, -.5], [W - ps * 1.3, ps * 1.7, .5], [ps * 1.3, H - ps * 1.1, 2.6], [W - ps * 1.3, H - ps * 1.1, -2.6]].forEach(([x, y, r]) => pais(x, y, ps, r));
      return S; });
    const kraft = () => cached(api, 'kraft', () => paperTile('#c49a6c', 77, 1, 320));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, T = at(api, u);
      fillTile(g, kraft(), 0, 0, W, H); glow(g, W * .35, H * .25, Math.max(W, H) * .7, '#fff0d0', .3, 'soft-light');
      /* how much is drawn, how long since, and the colour of the stain */
      const S = design(), total = S.length, drawn = smooth(0, 1, prog(api, u, 'open', -2.5, 16)) * total, flake = smooth(.35, .7, T.P), stain = mix(mix('#e8862a', '#b4501e', smooth(.3, .6, T.P)), '#6a2410', smooth(.6, .95, T.P));
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < total && i < drawn; i++) { const s = S[i], part = Math.min(1, drawn - i), path = new Path2D(); path.moveTo(s.pts[0][0], s.pts[0][1]); for (let k = 1; k < s.pts.length; k++) path.lineTo(s.pts[k][0], s.pts[k][1]);
        g.setLineDash(part < 1 ? [s.L * part, s.L] : []);
        /* the stain underneath */
        g.strokeStyle = stain; g.globalAlpha = .9; g.lineWidth = s.w * 1.15; g.stroke(path);
        /* the raised paste on top, which flakes off later: dark olive with a light ridge */
        const keep = 1 - flake * (.6 + .4 * ((i * .618) % 1)); if (keep > 0) { g.globalAlpha = keep; g.strokeStyle = '#3a3018'; g.lineWidth = s.w * 1.5; g.stroke(path); g.strokeStyle = 'rgba(160,150,100,.55)'; g.lineWidth = s.w * .45; g.save(); g.translate(-.6, -.6); g.stroke(path); g.restore(); } }
      g.setLineDash([]); g.globalAlpha = 1;
      vignette(api, .35, '60,30,10', .45); grain(api, .05, t);
    };
  }
};
