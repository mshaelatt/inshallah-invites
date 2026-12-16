/* Origami Unfold (any occasion): one square of rose and cream paper on a linen table in soft daylight. Part by part
   it turns over and folds into a new shape, a crane, a heart, a star, a kite, each face lit by the window light with
   crisp creases and a shadow that lifts and settles. At the end it opens back out to a flat sheet that keeps its creases. */
import { TAU, cached, glow, grain, vignette, at, smooth, weave, paperTile, fillTile, grainCSS } from '../lib.js';

const N = 14;
const square = () => { const P = []; for (let i = 0; i < N; i++) { const s = i / N * 4, e = Math.floor(s), f = s - e, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]], a = c[e], b = c[(e + 1) % 4]; P.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, .02 * Math.sin(i)]); } return { c: [0, 0, .02], p: P.map(([x, y, z]) => [x * .78, y * .78, z]) }; };
const SHAPES = {
  square: square(),
  crane: { c: [0, .05, .55], p: [[-1, -.6, .4], [-.55, .02, .35], [-.32, -.14, .45], [-.2, -.6, .75], [-.05, -1.02, .95], [.1, -.6, .75], [.22, -.14, .45], [.6, -.12, .35], [1, -.62, .4], [.74, .1, .3], [.42, .32, .2], [.04, .5, .12], [-.32, .3, .2], [-.62, .14, .3]] },
  heart: { c: [0, -.05, .45], p: Array.from({ length: N }, (_, i) => { const a = i / N * TAU, x = Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; return [x * .95, y * .95 + .05, .05]; }) },
  star: { c: [0, 0, .5], p: Array.from({ length: N }, (_, i) => { const a = i / N * TAU - Math.PI / 2, r = i % 2 ? .42 : 1; return [Math.cos(a) * r * .95, Math.sin(a) * r * .95, i % 2 ? .22 : .02]; }) },
  kite: { c: [0, -.2, .35], p: Array.from({ length: N }, (_, i) => { const t = i / N * 4, e = Math.floor(t), f = t - e, c = [[0, -1], [.62, -.25], [0, 1], [-.62, -.25]], a = c[e], b = c[(e + 1) % 4]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, e % 2 ? .05 : .1]; }) },
};
const PLAN = { card: 'square', open: 'crane', invite: 'crane', couple: 'heart', date: 'star', time: 'kite', venue: 'crane', verse: 'heart', end: 'square' };

export default {
  name: 'Origami Unfold', theme: '#efe9e1',
  fn: "'Playfair Display',Georgia,serif", ft: "'Jost','Helvetica Neue',Arial,sans-serif",
  vcol: ['#d9d0c4', '#efe9e1', '#ffffff'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Jost:wght@300;400;500&display=swap');
body.x-origami-unfold{--bg:#efe9e1;--ink:#3a2e2c;--soft:#6f625e;--name:#8a3f3f;--acc:#b0605a;--door:#fbf8f3;--seal:#c97b74;--seal2:#efc2b8;--sealInk:#fff;--uiSoft:#3a2e2c;
 --mk:linear-gradient(120deg,#b0605a,#e3a89c 50%,#b0605a)}
@media(max-width:600px){body.x-origami-unfold #card{top:62%;height:min(62svh,540px)}}
body.x-origami-unfold #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(135deg,rgba(0,0,0,0) 49.85%,rgba(120,90,80,.12) 50%,rgba(255,255,255,.5) 50.15%,rgba(0,0,0,0) 50.4%),linear-gradient(45deg,rgba(0,0,0,0) 49.85%,rgba(120,90,80,.1) 50%,rgba(255,255,255,.5) 50.15%,rgba(0,0,0,0) 50.4%),${grainCSS(.12, 1.2)},linear-gradient(160deg,#fdfbf7,#f3eee6);
 box-shadow:0 1px 1px rgba(0,0,0,.06),0 20px 40px rgba(80,60,40,.18)}
body.x-origami-unfold .door{background:${grainCSS(.12, 1.2)},#fbf8f3;box-shadow:0 12px 28px rgba(80,60,40,.16)}
body.x-origami-unfold .k{font-family:'Jost',sans-serif;font-weight:400;letter-spacing:.32em;color:var(--acc)}
body.x-origami-unfold .nm{font-weight:400;color:var(--name)}
body.x-origami-unfold .l1,body.x-origami-unfold .en,body.x-origami-unfold .msg,body.x-origami-unfold .par{font-weight:300}
body.x-origami-unfold .rule{height:1px;background:linear-gradient(90deg,transparent,#c97b74,transparent)}
body.x-origami-unfold .orn{color:var(--acc)}
body.x-origami-unfold .btn{background:#fff;color:#3a2e2c}body.x-origami-unfold .btn.solid{background:#8a3f3f;border-color:#8a3f3f;color:#fff}`,

  draw(api) {
    const linen = () => cached(api, 'linen', () => weave('#e7dfd4', 256, 2, 8));
    const pp = () => cached(api, 'pp', () => paperTile('#ffffff', 3, .4, 256));
    const L = [-.45, -.6, .66], LN = Math.hypot(...L), LD = L.map(v => v / LN);
    const FRONT = [201, 123, 116], BACK = [246, 240, 230];
    const lerp3 = (a, b, m) => a.map((v, i) => v + (b[i] - v) * m);
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      fillTile(g, linen(), 0, 0, W, H); const sl = g.createLinearGradient(0, 0, W, H); sl.addColorStop(0, 'rgba(255,252,245,.35)'); sl.addColorStop(1, 'rgba(120,100,80,.18)'); g.fillStyle = sl; g.fillRect(0, 0, W, H);
      glow(g, W * .15, H * .1, Math.max(W, H) * .7, '#fff8ea', .35, 'source-over');
      /* where the paper sits: to the left of the card on wide screens, above it on phones */
      const side = W > C.w * 1.9, sw = C.x, S = side ? Math.min(sw * .36, H * .28) : Math.min(C.y * .4, W * .26), ox = side ? sw / 2 : W / 2, oy = side ? H * .47 : C.y * .5;
      /* the shape for this part, and how far the fold from the last one has come */
      const ks = api.segs.map(s => s.k), i = Math.max(0, ks.indexOf(T.k)), prev = i ? PLAN[ks[i - 1]] || 'square' : 'square', cur = PLAN[T.k] || 'square';
      let nf = 0; for (let j = 1; j < i; j++) if (PLAN[ks[j]] !== PLAN[ks[j - 1]]) nf++; const s0 = nf % 2 ? -1 : 1;
      const m = prev === cur ? 1 : smooth(0, 1, T.f / .45), A = SHAPES[prev], B = SHAPES[cur], flip = prev === cur ? s0 : s0 * Math.cos(m * Math.PI), lift = prev === cur ? 0 : Math.sin(m * Math.PI);
      const pts = A.p.map((p, j) => lerp3(p, B.p[j], m)), c = lerp3(A.c, B.c, m);
      const rot = Math.sin(t * .35) * .05 + (side ? -.08 : 0), bob = Math.sin(t * .8) * .02 + lift * .25;
      const P3 = ([x, y, z]) => { const X = x * flip, Z = z * (.4 + .6 * Math.abs(flip)) + lift * .3; return [X * Math.cos(rot) - y * Math.sin(rot), X * Math.sin(rot) + y * Math.cos(rot), Z]; };
      const Q = pts.map(P3), Cc = P3(c), scr = ([x, y, z]) => [ox + x * S, oy + y * S - z * S * .18 - bob * S];
      /* the shadow on the linen, softer and further off as the paper lifts */
      const hz = .06 + lift * .25 + bob; g.save(); g.filter = `blur(${4 + hz * 26}px)`; g.fillStyle = `rgba(70,50,35,${.32 - hz * .3})`; g.beginPath();
      Q.forEach((p, j) => { const x = ox + p[0] * S + hz * S * .5, y = oy + p[1] * S + hz * S * .7; j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fill(); g.restore();
      /* faces: a fan of triangles from the centre, each lit by its own slope; the back of the sheet is cream */
      const tris = []; for (let j = 0; j < N; j++) { const a = Q[j], b = Q[(j + 1) % N]; tris.push([Cc, a, b, (a[2] + b[2] + Cc[2]) / 3]); }
      tris.sort((x, y) => x[3] - y[3]);
      for (const [p0, p1, p2] of tris) { const u1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], v1 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
        let n = [u1[1] * v1[2] - u1[2] * v1[1], u1[2] * v1[0] - u1[0] * v1[2], u1[0] * v1[1] - u1[1] * v1[0]]; const nl = Math.hypot(...n) || 1; n = n.map(v => v / nl); if (n[2] < 0) n = n.map(v => -v);
        const lam = Math.max(0, n[0] * LD[0] + n[1] * LD[1] + n[2] * LD[2]), k = .62 + lam * .45, col = (flip >= 0 ? FRONT : BACK).map(v => Math.min(255, Math.round(v * k)));
        const s0 = scr(p0), s1 = scr(p1), s2 = scr(p2); g.beginPath(); g.moveTo(...s0); g.lineTo(...s1); g.lineTo(...s2); g.closePath(); g.fillStyle = `rgb(${col})`; g.fill();
        g.save(); g.clip(); g.globalAlpha = .22; g.globalCompositeOperation = 'multiply'; fillTile(g, pp(), ox - S * 1.5, oy - S * 1.5, S * 3, S * 3); g.restore();
        g.strokeStyle = `rgba(${lam > .7 ? '255,250,245,.45' : '90,50,45,.25'})`; g.lineWidth = .8; g.beginPath(); g.moveTo(...s0); g.lineTo(...s1); g.stroke(); }
      /* the outer edge catches the light */
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); Q.forEach((p, j) => j ? g.lineTo(...scr(p)) : g.moveTo(...scr(p))); g.closePath(); g.stroke();
      vignette(api, .22, '70,50,35', .45); grain(api, .03, t);
    };
  }
};
