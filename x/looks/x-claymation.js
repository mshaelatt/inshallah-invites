/* Claymation (any occasion): plasticine on a pastel modelling board, shot in stop-motion at twelve frames a second.
   With each part of the invitation a new piece hops in beside the card, squashes as it lands and settles: a ball,
   a coil, a heart, a flower, a star, a little clock, a house, a leaf. Every frame the clay boils a little, as
   hand-moved clay does, with thumbprints, soft matte light and contact shadows. The card is a rolled-out slab. */
import { TAU, rng, noise, cached, canvas, glow, grain, vignette, at, smooth, paperTile, fillTile, grainCSS } from '../lib.js';

const PIECES = [['card', 'ball', '#ef7f6a'], ['open', 'coil', '#f4c542'], ['invite', 'heart', '#e5484d'], ['couple', 'flower', '#b48cf0'], ['couple', 'ball', '#6fb7f0'],
  ['date', 'star', '#f59a3c'], ['time', 'clock', '#f6efe2'], ['venue', 'house', '#7fc8a9'], ['verse', 'leaf', '#5fae63'], ['end', 'heart', '#ff8fb1']];

export default {
  name: 'Claymation', theme: '#d6ebe4',
  fn: "'Fredoka','Trebuchet MS',Arial,sans-serif", ft: "'Nunito','Trebuchet MS',Arial,sans-serif",
  vcol: ['#bcd9cf', '#d6ebe4', '#f2faf6'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600&family=Nunito:ital,wght@0,400;0,600;1,400&display=swap');
body.x-claymation{--bg:#d6ebe4;--ink:#3a3330;--soft:#6e625c;--name:#d0473c;--acc:#e8873a;--door:#f6ecdb;--seal:#e5484d;--seal2:#ff8f86;--sealInk:#fff;--uiSoft:#3a3330;
 --mk:linear-gradient(120deg,#e5484d,#f59a3c 50%,#e5484d)}
body.x-claymation #card{width:min(82vw,420px);height:min(68svh,620px)}
@media(max-width:600px){body.x-claymation #card{height:min(64svh,560px)}}
body.x-claymation #card:before{content:"";position:absolute;inset:0;border-radius:34px 30px 36px 28px/30px 36px 28px 34px;background:radial-gradient(18px 14px at 22% 80%,rgba(140,100,60,.12),transparent),radial-gradient(14px 12px at 82% 16%,rgba(140,100,60,.1),transparent),${grainCSS(.16, 1.3)},radial-gradient(120% 90% at 30% 20%,#fbf3e6,#f1e3cc 70%,#e8d6b9);
 box-shadow:inset 6px 8px 14px rgba(255,255,255,.7),inset -8px -10px 18px rgba(150,110,70,.28),0 4px 0 rgba(150,110,70,.25),0 18px 30px rgba(60,80,70,.25)}
body.x-claymation .door{background:radial-gradient(120% 90% at 30% 20%,#fbf3e6,#efdfc4);box-shadow:inset 5px 6px 12px rgba(255,255,255,.7),inset -6px -8px 14px rgba(150,110,70,.25),0 14px 26px rgba(60,80,70,.22)}
body.x-claymation .door.l{border-radius:34px 0 0 28px}body.x-claymation .door.r{border-radius:0 30px 36px 0}
body.x-claymation .k{font-family:'Fredoka',sans-serif;font-weight:500;letter-spacing:.2em;color:var(--acc)}
body.x-claymation .nm{font-weight:600;color:var(--name);text-shadow:0 2px 0 rgba(140,40,30,.18)}
body.x-claymation .day,body.x-claymation .tm{font-family:'Fredoka',sans-serif;font-weight:500}
body.x-claymation .rule{height:4px;border-radius:4px;background:#f4c542;box-shadow:inset 0 -1px 1px rgba(0,0,0,.15)}
body.x-claymation .orn{color:var(--acc)}
body.x-claymation .btn{background:#fbf3e6;color:#3a3330;border-radius:18px}body.x-claymation .btn.solid{background:#e5484d;border-color:#e5484d;color:#fff}`,

  draw(api) {
    const N2 = noise(5);
    const board = () => cached(api, 'board', () => paperTile('#d3e8e0', 12, .3, 384));
    const thumb = () => cached(api, 'thumb', () => { const s = 96, [c, q] = canvas(s, s), r = rng(3); q.strokeStyle = 'rgba(0,0,0,.07)'; q.lineWidth = .8;
      for (let k = 0; k < 4; k++) { const x = r() * s, y = r() * s; for (let i = 2; i < 14; i++) { q.beginPath(); q.ellipse(x, y, i * 1.6, i * 1.2, r(), 0, TAU); q.stroke(); } } return c; });
    /* lumpy outline: a closed shape with a little hand-made wobble that changes every frame */
    const lump = (g, pts, f) => { const n = pts.length; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = pts[i], [x2, y2] = pts[(i + 1) % n], w = (N2(i * .7 + f * .37, f * .11) - .5) * 1.6; i ? 0 : g.moveTo((x + x2) / 2, (y + y2) / 2); g.quadraticCurveTo(x2 + w, y2 - w, (x2 + pts[(i + 2) % n][0]) / 2, (y2 + pts[(i + 2) % n][1]) / 2); } g.closePath(); };
    const outline = (type, s) => { const P = [];
      if (type === 'ball') for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P.push([Math.cos(a) * s * .5, Math.sin(a) * s * .48]); }
      if (type === 'heart') for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; P.push([Math.pow(Math.sin(a), 3) * s * .52, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 * s * .5]); }
      if (type === 'star') for (let i = 0; i < 20; i++) { const a = i / 20 * TAU - Math.PI / 2, r = i % 4 < 2 ? .55 : .3; P.push([Math.cos(a) * s * r, Math.sin(a) * s * r]); }
      if (type === 'leaf') for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; P.push([Math.cos(a) * s * .55, Math.sin(a) * s * .26 * (1 - .4 * Math.cos(a))]); }
      if (type === 'clock') for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; P.push([Math.cos(a) * s * .5, Math.sin(a) * s * .5]); }
      if (type === 'house') [[-.4, .35], [-.4, -.05], [0, -.45], [.4, -.05], [.4, .35], [0, .38]].forEach(([x, y]) => P.push([x * s, y * s]));
      return P; };
    const clay = (g, type, col, s, f) => {
      const sh = (pts, c) => { lump(g, pts, f); const gr = g.createRadialGradient(-s * .2, -s * .25, s * .05, 0, 0, s * .7); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.12, c); gr.addColorStop(1, c); g.fillStyle = gr; g.fill();
        g.save(); g.clip(); const dk = g.createRadialGradient(-s * .15, -s * .2, s * .2, 0, 0, s * .62); dk.addColorStop(0, 'rgba(0,0,0,0)'); dk.addColorStop(1, 'rgba(40,20,10,.35)'); g.fillStyle = dk; g.fillRect(-s, -s, s * 2, s * 2);
          g.globalAlpha = .9; fillTile(g, thumb(), -s, -s, s * 2, s * 2, (f % 3) * 3, 0); g.restore(); };
      if (type === 'coil') { const pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU * 1.6; pts.push([Math.cos(a) * s * (.08 + i / 26 * .38), Math.sin(a) * s * (.08 + i / 26 * .34)]); }
        g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, c, o] of [[s * .2, 'rgba(40,20,10,.25)', 2], [s * .18, col, 0], [s * .06, 'rgba(255,255,255,.35)', -s * .04]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + o * .3, y + o) : g.moveTo(x + o * .3, y + o)); g.stroke(); } return; }
      if (type === 'flower') { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.save(); g.translate(Math.cos(a) * s * .3, Math.sin(a) * s * .3); sh(outline('ball', s * .5), col); g.restore(); } sh(outline('ball', s * .38), '#f4c542'); return; }
      sh(outline(type, s), col);
      if (type === 'clock') { const E = api.EV(); g.lineCap = 'round'; g.strokeStyle = '#3a3330'; g.lineWidth = s * .07; for (const [m, l] of [[(E.S % 720) / 720 * TAU, .2], [(E.S % 60) / 60 * TAU, .32]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(m) * s * l, -Math.cos(m) * s * l); g.stroke(); }
        g.fillStyle = '#e5484d'; g.beginPath(); g.arc(0, 0, s * .06, 0, TAU); g.fill(); }
      if (type === 'house') { g.fillStyle = '#e5484d'; lump(g, [[-.48 * s, -.02 * s], [0, -.52 * s], [.48 * s, -.02 * s], [0, .04 * s]], f + 9); g.fill(); g.fillStyle = '#6a4a3a'; g.beginPath(); g.roundRect(-s * .09, s * .08, s * .18, s * .26, s * .06); g.fill(); g.fillStyle = '#f4c542'; g.beginPath(); g.roundRect(s * .16, s * .02, s * .13, s * .12, s * .03); g.fill(); }
      if (type === 'leaf') { g.strokeStyle = 'rgba(30,60,30,.45)'; g.lineWidth = s * .03; g.beginPath(); g.moveTo(-s * .45, 0); g.quadraticCurveTo(0, -s * .05, s * .45, 0); g.stroke(); }
      if (type === 'ball' || type === 'heart' || type === 'star') { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-s * .15, -s * .18, s * .09, s * .05, -.6, 0, TAU); g.fill(); } };
    /* resting places round the card: two columns on wide screens, a band above and below on phones */
    const spots = () => { const W = api.W, H = api.H, C = api.CR, out = []; if (W > C.w * 1.8) { const s = Math.min(C.x * .32, 110);
        const L = [[.5, .18], [.32, .4], [.62, .55], [.38, .76], [.6, .92]]; L.forEach(([x, y]) => out.push([C.x * x, H * y, s])); L.forEach(([x, y]) => out.push([W - C.x * x, H * (1.1 - y), s])); }
      else { const top = C.y, bot = H - C.y - C.h, s = Math.min(Math.max(top, bot) * .55, W * .16, 62); [.12, .32, .52, .72, .9].forEach((x, i) => out.push([W * x, top * (i % 2 ? .62 : .45), Math.min(s, top * .75)])); [.1, .3, .5, .7, .9].forEach((x, i) => out.push([W * x, C.y + C.h + bot * (i % 2 ? .45 : .55), Math.min(s, bot * .75)])); }
      return out; };
    const ORD = [0, 5, 1, 6, 2, 7, 3, 8, 4, 9];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      /* twelve frames a second for everything, as if moved by hand between shots */
      const fq = Math.floor(T.raw * 12), tq = fq / 12, idle = Math.floor(t * 12);
      fillTile(g, board(), 0, 0, W, H); const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,255,250,.35)'); lt.addColorStop(1, 'rgba(40,70,60,.14)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const SP = spots(), r = rng(idle * 13 + 7);
      PIECES.forEach(([part, type, col], i) => { const s0 = api.seg(part) || api.seg('invite'), st = s0.a + .4 + (i === 4 ? .6 : 0), e = (tq - st) / .9; if (e < 0) return;
        const [x, y, s] = SP[ORD[i]], hop = e < 1 ? Math.abs(Math.sin(e * Math.PI * 1.5)) * (1 - e) : 0, land = e < 1 ? Math.max(0, Math.sin(e * Math.PI * 3)) * (1 - e) : 0;
        const jx = (r() - .5) * 1.6, jy = (r() - .5) * 1.6, rot = (r() - .5) * .04 + (i % 3 - 1) * .15, dy = -hop * s * 1.6 - (e < .25 ? (1 - e * 4) * s * 2 : 0);
        /* contact shadow, smaller while it is in the air */
        g.save(); g.filter = 'blur(5px)'; g.fillStyle = `rgba(40,60,50,${.35 - hop * .2})`; g.beginPath(); g.ellipse(x + s * .08, y + s * .42, s * .5 * (1 - hop * .3), s * .12, 0, 0, TAU); g.fill(); g.restore();
        g.save(); g.translate(x + jx, y + jy + dy); g.rotate(rot); g.scale(1 + land * .28, 1 - land * .24); clay(g, type, col, s, fq + i * 31); g.restore(); });
      /* crumbs of clay on the board */
      const cr = rng(19); for (let i = 0; i < 26; i++) { const x = cr() * W, y = cr() * H; if (x > C.x - 6 && x < C.x + C.w + 6 && y > C.y - 6 && y < C.y + C.h + 6) continue; g.fillStyle = PIECES[i % 10][2]; g.globalAlpha = .8; g.beginPath(); g.arc(x, y, 1.5 + cr() * 2.5, 0, TAU); g.fill(); }
      g.globalAlpha = 1; vignette(api, .2, '30,50,40', .45); grain(api, .035, idle / 12);
    };
  }
};
