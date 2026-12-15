/* Polaroid Develop (Save the Date video): a walnut table under a warm tungsten lamp. As each part of the
   invitation arrives a new instant photo drops onto the table beside it and slowly develops: sea at dusk,
   lanterns, palms, a city at night, a field of flowers, a sky of stars. Film grain over everything. */
import { TAU, rng, cached, canvas, lowres, wood, glow, grain, vignette, shadow, at, grainCSS, smooth } from '../lib.js';

const SCENES = [
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2b3a6b'); s.addColorStop(.45, '#e9866a'); s.addColorStop(.62, '#f6c48a'); s.addColorStop(.63, '#3a4f72'); s.addColorStop(1, '#1d2740'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    q.fillStyle = 'rgba(255,220,170,.9)'; q.beginPath(); q.arc(w * .55, h * .6, w * .09, Math.PI, 0); q.fill(); for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(255,200,150,${.5 - i * .015})`; q.fillRect(w * (.45 + r() * .2), h * (.64 + i * .013), w * (.04 + r() * .1), 1.2); } },
  (q, w, h, r) => { q.fillStyle = '#1a1210'; q.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = r() * w, y = r() * h * .8, s = 4 + r() * 14, c = ['#ffb347', '#ff7f50', '#ffd27a'][i % 3]; const g = q.createRadialGradient(x, y, 0, x, y, s * 2.4); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(x - s * 3, y - s * 3, s * 6, s * 6); } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#87b6d8'); s.addColorStop(.7, '#f2d9b0'); s.addColorStop(.71, '#d9b98a'); s.addColorStop(1, '#c9a46e'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    for (const [x, hh] of [[.25, .55], [.7, .65]]) { q.strokeStyle = '#2a2a1e'; q.lineWidth = w * .02; q.beginPath(); q.moveTo(w * x, h * .72); q.quadraticCurveTo(w * (x + .05), h * .5, w * (x + .02), h * (.72 - hh * .8)); q.stroke();
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; q.beginPath(); q.moveTo(w * (x + .02), h * (.72 - hh * .8)); q.quadraticCurveTo(w * (x + .02) + Math.cos(a) * w * .12, h * (.72 - hh * .8) + Math.sin(a) * w * .04 - w * .04, w * (x + .02) + Math.cos(a) * w * .2, h * (.72 - hh * .8) + Math.sin(a) * w * .1); q.lineWidth = w * .012; q.stroke(); } } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#0c1024'); s.addColorStop(1, '#2a1a3a'); q.fillStyle = s; q.fillRect(0, 0, w, h); for (let i = 0; i < 18; i++) { const bw = w * (.04 + r() * .07), bh = h * (.2 + r() * .45), x = r() * w; q.fillStyle = '#0a0c18'; q.fillRect(x, h - bh, bw, bh);
      for (let j = 0; j < 20; j++) if (r() < .5) { q.fillStyle = `rgba(255,${200 + r() * 40},${120 + r() * 60},.9)`; q.fillRect(x + r() * bw, h - bh + r() * bh, 1.6, 1.6); } } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#bcd6ea'); s.addColorStop(.45, '#eef0e4'); s.addColorStop(.46, '#7fa25a'); s.addColorStop(1, '#3d6a2a'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) { const y = h * (.48 + Math.pow(r(), 1.6) * .52), x = r() * w, s2 = 1 + (y / h - .45) * 9; q.fillStyle = ['#f5d24a', '#f6f2e8', '#e8735a', '#c96ad8'][i % 4]; q.beginPath(); q.arc(x, y, s2, 0, TAU); q.fill(); } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#05071a'); s.addColorStop(1, '#1b2350'); q.fillStyle = s; q.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { q.fillStyle = `rgba(255,255,255,${r() * .9})`; q.beginPath(); q.arc(r() * w, r() * h * .85, r() * 1.3, 0, TAU); q.fill(); }
    q.fillStyle = '#05060c'; q.beginPath(); q.moveTo(0, h); q.lineTo(0, h * .82); q.quadraticCurveTo(w * .3, h * .72, w * .55, h * .84); q.quadraticCurveTo(w * .8, h * .78, w, h * .86); q.lineTo(w, h); q.fill(); }
];

export default {
  name: 'Polaroid Develop', theme: '#3a2416',
  fn: "'Caveat',cursive", ft: "'Courier Prime','Courier New',monospace",
  vcol: ['#3a2416', '#6a4426', '#c99a6a'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Courier+Prime:ital@0;1&display=swap');
body.x-polaroid{--bg:#3a2416;--ink:#23201c;--soft:#5a534a;--name:#1f2a44;--acc:#b0442c;--door:#f7f5ef;--seal:#b0442c;--seal2:#e07050;--sealInk:#fff5ea;--uiSoft:#f0e2cf;
 --mk:linear-gradient(160deg,#1f2a44,#3a4f7a 45%,#1f2a44 70%,#4a6094)}
body.x-polaroid #card:before{content:"";position:absolute;inset:0;background:${grainCSS(.1,1.2)},#f7f5ef;border-radius:3px;box-shadow:0 1px 0 #e6e2d8,0 24px 46px rgba(0,0,0,.45),0 4px 10px rgba(0,0,0,.25);transform:rotate(-1.2deg)}
body.x-polaroid #card:after{content:"";position:absolute;left:7%;right:7%;top:5.5%;bottom:24%;background:linear-gradient(160deg,#fbf6ea,#f1e6d0);box-shadow:inset 0 0 0 1px rgba(0,0,0,.06),inset 0 6px 20px rgba(120,90,50,.12);transform:rotate(-1.2deg);pointer-events:none}
body.x-polaroid .sc{z-index:1;padding-bottom:22cqh}
body.x-polaroid .nm{font-weight:700;font-size:calc(clamp(40px,13cqw,76px)*var(--fs,1));line-height:1}
body.x-polaroid .amp{font-family:'Caveat',cursive;font-weight:700}
body.x-polaroid .k{font-family:'Courier Prime',monospace;letter-spacing:.18em;color:var(--acc)}
body.x-polaroid .day,body.x-polaroid .tm,body.x-polaroid .vn{font-family:'Caveat',cursive;font-weight:700}
body.x-polaroid .rule{background:#b0442c;height:2px}
body.x-polaroid .door{background:#f7f5ef;box-shadow:0 20px 40px rgba(0,0,0,.4)}
body.x-polaroid .btn.solid{background:#b0442c;border-color:#b0442c;color:#fff5ea}`,

  draw(api) {
    const R = rng(90);
    /* where the photos land round the card, and which part of the invitation brings each one */
    const SLOT = [['open', -.62, .22, -.12], ['couple', 1.58, .14, .14], ['date', -.55, .72, .08], ['time', 1.62, .66, -.1], ['venue', -.7, -.18, .2], ['verse', 1.5, -.22, -.18]];
    const photo = (i, s) => cached(api, 'ph' + i + ':' + Math.round(s), () => { const fw = s, fh = s * 1.2, [c, q] = canvas(fw, fh), b = fw * .06, iw = fw - b * 2, ih = iw;
      q.fillStyle = '#f6f4ee'; q.fillRect(0, 0, fw, fh); const [pc, pq] = canvas(iw, ih); SCENES[i % SCENES.length](pq, iw, ih, rng(i * 7 + 1)); q.drawImage(pc, b, b);
      return { c, img: pc, b, iw, ih }; });
    const table = () => cached(api, 'tbl', () => { const [w, h] = lowres(api, .5); return wood(w, h, ['#7a4a26', '#3a2010'], 19); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw;
      g.drawImage(table(), 0, 0, W, H);
      /* a warm lamp above the table */
      glow(g, W * .45, H * .3, Math.max(W, H) * .7, '#ffb86a', .35, 'soft-light'); glow(g, W * .45, H * .25, Math.max(W, H) * .35, '#ffd9a0', .18);
      const s = Math.max(90, Math.min(C.w * .48, W * .2, 230));
      for (let i = 0; i < SLOT.length; i++) { const [k, fx, fy, rot] = SLOT[i], sg = api.seg(k); if (!sg) continue; const t0 = sg.a + .3, d = raw - t0; if (d <= 0) continue;
        /* drop: falls from a little above, lands with a small bounce; then the picture develops over a few seconds */
        const fall = Math.min(1, d / .6), land = 1 + (1 - fall) * .25 + (fall >= 1 ? Math.sin(Math.min(1, (d - .6) / .3) * Math.PI) * .015 : 0), dev = smooth(.5, 5.5, d);
        const P = photo(i, s), x = C.x + C.w * fx - s / 2, y = C.y + C.h * fy, lift = (1 - fall) * 26;
        g.save(); g.translate(x + s / 2, y + s * .6 - lift); g.rotate(rot + (1 - fall) * .2); g.scale(land, land); g.translate(-s / 2, -s * .6);
        g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 10 + lift; g.shadowOffsetY = 4 + lift * .8; g.drawImage(P.c, 0, 0); g.shadowColor = 'transparent';
        /* still developing: the image comes up through a murky blue-grey */
        g.fillStyle = `rgba(52,62,58,${1 - dev})`; g.fillRect(P.b, P.b, P.iw, P.ih); g.fillStyle = `rgba(230,200,150,${(1 - dev) * .25 * Math.sin(dev * Math.PI)})`; g.fillRect(P.b, P.b, P.iw, P.ih);
        g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(P.b, P.b, P.iw * .5, P.ih); g.restore(); }
      vignette(api, .55, '20,10,4', .35); grain(api, .09, t);
    };
  }
};
