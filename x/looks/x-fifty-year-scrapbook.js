/* Fifty-Year Scrapbook (Golden anniversary): a honey-coloured album page. Old sepia photographs with scalloped
   edges are pressed in with black photo corners as the invitation goes on (a dhow at sea, a tiled house among palms,
   a garden swing, hills, a dome at dusk, roses), strips of washi tape hold some down, and pressed flowers and ferns
   lie between them. */
import { TAU, rng, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const D = '#3b2614', M = '#86653f', L = '#e6d2aa';
const SCN = [
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#d9c49c'); s.addColorStop(.55, L); s.addColorStop(.56, '#9c7d55'); s.addColorStop(1, '#5e4528'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) { q.fillStyle = `rgba(240,225,190,${.4 - i * .01})`; q.fillRect(r() * w, h * (.58 + r() * .4), w * (.05 + r() * .15), 1); }
    q.fillStyle = D; q.beginPath(); q.moveTo(w * .3, h * .6); q.lineTo(w * .62, h * .6); q.lineTo(w * .56, h * .66); q.lineTo(w * .36, h * .66); q.fill(); q.beginPath(); q.moveTo(w * .46, h * .6); q.lineTo(w * .47, h * .22); q.quadraticCurveTo(w * .62, h * .34, w * .64, h * .56); q.closePath(); q.fillStyle = '#c9b086'; q.fill(); q.strokeStyle = D; q.lineWidth = 1.5; q.stroke(); },
  (q, w, h, r) => { q.fillStyle = '#d8c49e'; q.fillRect(0, 0, w, h); q.fillStyle = '#7a5c38'; q.fillRect(0, h * .78, w, h * .22);
    q.fillStyle = '#efe2c4'; q.fillRect(w * .22, h * .48, w * .5, h * .32); q.fillStyle = '#5a3e22'; q.beginPath(); q.moveTo(w * .14, h * .5); q.lineTo(w * .47, h * .3); q.lineTo(w * .8, h * .5); q.fill();
    for (let i = 0; i < 6; i++) { q.strokeStyle = 'rgba(40,25,10,.35)'; q.beginPath(); q.moveTo(w * (.18 + i * .1), h * .49); q.lineTo(w * .47, h * .31); q.stroke(); } q.fillStyle = D; q.fillRect(w * .42, h * .6, w * .08, h * .2); q.fillRect(w * .28, h * .56, w * .07, h * .08); q.fillRect(w * .58, h * .56, w * .07, h * .08);
    for (const x of [.08, .9]) { q.strokeStyle = D; q.lineWidth = w * .02; q.beginPath(); q.moveTo(w * x, h * .8); q.quadraticCurveTo(w * (x + .03), h * .4, w * (x - .02), h * .14); q.stroke(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; q.lineWidth = w * .01; q.beginPath(); q.moveTo(w * (x - .02), h * .14); q.quadraticCurveTo(w * (x - .02) + Math.cos(a) * w * .09, h * .14 + Math.sin(a) * h * .03 - h * .04, w * (x - .02) + Math.cos(a) * w * .16, h * .14 + Math.sin(a) * h * .1); q.stroke(); } } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#e3d1aa'); s.addColorStop(1, '#a8885c'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    q.fillStyle = '#4a3219'; q.beginPath(); q.ellipse(w * .5, h * .2, w * .55, h * .24, 0, 0, TAU); q.fill(); for (let i = 0; i < 120; i++) { q.fillStyle = `rgba(${60 + r() * 60},${40 + r() * 40},20,.6)`; q.beginPath(); q.arc(w * (.5 + (r() - .5) * 1.1), h * (.2 + (r() - .5) * .45), 2 + r() * 5, 0, TAU); q.fill(); }
    q.fillStyle = D; q.fillRect(w * .46, h * .3, w * .06, h * .7); q.strokeStyle = '#3b2614'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(w * .3, h * .38); q.lineTo(w * .32, h * .7); q.moveTo(w * .44, h * .38); q.lineTo(w * .42, h * .7); q.stroke(); q.fillStyle = '#5e4528'; q.fillRect(w * .29, h * .7, w * .15, h * .025); },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#efe2c2'); s.addColorStop(1, '#c9b086'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    const hill = (y, a, col) => { q.fillStyle = col; q.beginPath(); q.moveTo(0, h); for (let x = 0; x <= w; x += 4) q.lineTo(x, h * y + Math.sin(x / w * 5 + a) * h * .06 + Math.sin(x / w * 13 + a) * h * .02); q.lineTo(w, h); q.fill(); };
    hill(.45, 1, '#b89c70'); hill(.58, 3, '#8a6a44'); hill(.72, 5, '#5e4528'); q.strokeStyle = 'rgba(240,225,190,.7)'; q.lineWidth = 2; q.beginPath(); q.moveTo(w * .55, h); q.bezierCurveTo(w * .4, h * .85, w * .7, h * .78, w * .5, h * .7); q.stroke(); },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#9c7d55'); s.addColorStop(.7, '#ecd9b2'); s.addColorStop(1, '#c9b086'); q.fillStyle = s; q.fillRect(0, 0, w, h);
    q.fillStyle = D; q.beginPath(); q.arc(w * .45, h * .6, w * .16, Math.PI, 0); q.fill(); q.fillRect(w * .26, h * .6, w * .38, h * .4); q.fillRect(w * .74, h * .25, w * .05, h * .75); q.beginPath(); q.moveTo(w * .735, h * .25); q.lineTo(w * .765, h * .16); q.lineTo(w * .795, h * .25); q.fill();
    q.fillRect(w * .448, h * .4, w * .004, h * .05); q.fillStyle = '#f4e8cc'; q.beginPath(); q.arc(w * .2, h * .3, w * .035, 0, TAU); q.fill(); q.fillStyle = '#c4a77a'; q.beginPath(); q.arc(w * .212, h * .292, w * .03, 0, TAU); q.fill(); },
  (q, w, h, r) => { q.fillStyle = '#d6c29a'; q.fillRect(0, 0, w, h); q.fillStyle = '#9c7d55'; q.fillRect(0, h * .7, w, h * .3);
    q.fillStyle = '#5e4528'; q.beginPath(); q.moveTo(w * .38, h * .9); q.quadraticCurveTo(w * .3, h * .6, w * .4, h * .5); q.lineTo(w * .6, h * .5); q.quadraticCurveTo(w * .7, h * .6, w * .62, h * .9); q.fill();
    for (let i = 0; i < 7; i++) { const x = w * (.32 + r() * .36), y = h * (.18 + r() * .3), s2 = w * (.05 + r() * .04); q.strokeStyle = D; q.lineWidth = 1; q.beginPath(); q.moveTo(x, y + s2); q.lineTo(w * .5, h * .5); q.stroke();
      for (let k = 0; k < 3; k++) { q.fillStyle = k ? '#e8d6b0' : '#4a3219'; q.beginPath(); q.arc(x, y, s2 * (1 - k * .3), 0, TAU); q.fill(); } q.strokeStyle = 'rgba(60,40,20,.6)'; q.beginPath(); q.arc(x, y, s2 * .5, 0, TAU * .8); q.stroke(); } }
];
export default {
  name: 'Fifty-Year Scrapbook', theme: '#d9b77a',
  fn: "'Pinyon Script',cursive", ft: "'Libre Baskerville',Georgia,serif",
  vcol: ['#8a6a3a', '#d9b77a', '#f3e2bd'],
  demo: { groom: { name: 'Ibrahim Khalil', short: 'Ibrahim', parents: ' ' }, bride: { name: 'Safiya Ibrahim', short: 'Safiya', parents: ' ' }, event: { label: '50th Anniversary' },
    intro: { line1: 'By the grace of Almighty Allah', line2: 'Please join us to celebrate fifty years together of' }, closing: { english: 'Thank you for being part of our years together.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');
body.x-fifty-year-scrapbook{--bg:#d9b77a;--ink:#3b2614;--soft:#6b4d2c;--name:#5a3414;--acc:#9a6a2a;--door:#f6ead0;--seal:#9a6a2a;--seal2:#d4a050;--sealInk:#fbf2de;--uiSoft:#3b2614;
 --mk:linear-gradient(160deg,#7a4e1a,#d4a050 45%,#8a5a20 70%,#e8c078)}
body.x-fifty-year-scrapbook #card:before{content:"";position:absolute;inset:0;background:${grainCSS(.18, 1)},linear-gradient(170deg,#fbf3e0,#f2e4c4);
 box-shadow:0 1px 0 #e2cfa6,0 10px 22px rgba(80,50,15,.3),0 2px 5px rgba(80,50,15,.2);transform:rotate(.6deg)}
body.x-fifty-year-scrapbook #card:after{content:"";position:absolute;inset:-3px;pointer-events:none;transform:rotate(.6deg);
 background:linear-gradient(135deg,#1e1712 0 26px,transparent 26px) top left/40px 40px no-repeat,linear-gradient(225deg,#1e1712 0 26px,transparent 26px) top right/40px 40px no-repeat,linear-gradient(45deg,#1e1712 0 26px,transparent 26px) bottom left/40px 40px no-repeat,linear-gradient(315deg,#1e1712 0 26px,transparent 26px) bottom right/40px 40px no-repeat;
 filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}
body.x-fifty-year-scrapbook .nm{font-family:'Pinyon Script',cursive;font-weight:400;font-size:calc(clamp(36px,12cqw,70px)*var(--fs,1));line-height:1.15}
body.x-fifty-year-scrapbook .amp{font-family:'Pinyon Script',cursive}
body.x-fifty-year-scrapbook .k{font-family:'Libre Baskerville',serif;font-style:italic;letter-spacing:.14em;color:var(--acc);font-size:calc(clamp(10px,2.6cqw,13px)*var(--fs,1))}
body.x-fifty-year-scrapbook .day,body.x-fifty-year-scrapbook .tm,body.x-fifty-year-scrapbook .vn{font-family:'Libre Baskerville',serif;font-weight:700}
body.x-fifty-year-scrapbook .rule{background:linear-gradient(90deg,transparent,#9a6a2a,transparent)}
body.x-fifty-year-scrapbook .door{background:${grainCSS(.18, 1)},#f6ead0;box-shadow:0 10px 22px rgba(80,50,15,.3)}
body.x-fifty-year-scrapbook .btn{background:rgba(251,242,222,.95);color:#3b2614}body.x-fifty-year-scrapbook .btn.solid{background:#7a4e1a;border-color:#7a4e1a;color:#fbf2de}`,

  draw(api) {
    const page = () => cached(api, 'page', () => paperTile('#e7cf9c', 61, 1, 384));
    /* an old print: the scene in sepia, a white scalloped border, faded corners and fine silver grain */
    const photo = (i, s) => cached(api, 'ph' + i + ':' + Math.round(s), () => { const w = s, h = s * (i % 2 ? 1.22 : .8), [c, q] = canvas(w + 8, h + 8), b = s * .07, r = rng(i * 5 + 2);
      q.save(); q.translate(4, 4); q.beginPath(); q.moveTo(0, 0); const sc = s * .022; for (const [x0, y0, x1, y1] of [[0, 0, w, 0], [w, 0, w, h], [w, h, 0, h], [0, h, 0, 0]]) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / (sc * 2));
        for (let k = 0; k < n; k++) { const f0 = k / n, f1 = (k + 1) / n, mx = x0 + (x1 - x0) * (f0 + f1) / 2, my = y0 + (y1 - y0) * (f0 + f1) / 2, nx = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0), ny = -(x1 - x0) / Math.hypot(x1 - x0, y1 - y0);
          q.quadraticCurveTo(mx - nx * sc, my - ny * sc, x0 + (x1 - x0) * f1, y0 + (y1 - y0) * f1); } }
      q.closePath(); q.fillStyle = '#f3ead6'; q.fill(); const [pc, pq] = canvas(w - b * 2, h - b * 2); SCN[i % SCN.length](pq, pc.width, pc.height, r);
      const v = pq.createRadialGradient(pc.width / 2, pc.height / 2, Math.min(pc.width, pc.height) * .3, pc.width / 2, pc.height / 2, Math.hypot(pc.width, pc.height) * .6); v.addColorStop(0, 'rgba(60,40,20,0)'); v.addColorStop(1, 'rgba(60,40,20,.45)'); pq.fillStyle = v; pq.fillRect(0, 0, pc.width, pc.height);
      for (let k = 0; k < pc.width * pc.height / 30; k++) { pq.fillStyle = r() < .5 ? 'rgba(40,25,10,.12)' : 'rgba(255,245,220,.12)'; pq.fillRect(r() * pc.width, r() * pc.height, 1, 1); }
      q.drawImage(pc, b, b); q.fillStyle = 'rgba(255,240,200,.12)'; q.fillRect(b, b, pc.width, pc.height); q.restore(); return { c, w, h }; });
    /* black paper photo corners */
    const corner = (g, x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 2; g.shadowOffsetY = 1; g.fillStyle = '#1e1712'; g.beginPath(); g.moveTo(-s * .15, -s * .15); g.lineTo(s, -s * .15); g.lineTo(-s * .15, s); g.closePath(); g.fill();
      g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(s * .9, -s * .1); g.lineTo(-s * .1, s * .9); g.stroke(); g.restore(); };
    /* washi tape: translucent paper with a printed pattern and torn ends */
    const tape = (g, x, y, w, a, kind) => { const h = w * .26; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-w / 2, -h / 2); for (let i = 0; i <= 6; i++) g.lineTo(-w / 2 + (i % 2 ? 2 : -1), -h / 2 + h * i / 6); g.lineTo(w / 2, h / 2);
      for (let i = 6; i >= 0; i--) g.lineTo(w / 2 + (i % 2 ? -2 : 1), -h / 2 + h * i / 6); g.closePath(); g.fillStyle = kind ? 'rgba(196,140,90,.62)' : 'rgba(150,170,140,.6)'; g.fill(); g.clip();
      g.fillStyle = 'rgba(255,250,235,.45)'; if (kind) for (let x2 = -w / 2; x2 < w / 2; x2 += h * .55) { g.beginPath(); g.arc(x2, 0, h * .12, 0, TAU); g.fill(); } else for (let x2 = -w; x2 < w; x2 += h * .5) g.fillRect(x2, -h / 2, h * .18, h);
      g.restore(); };
    /* pressed flowers: a flattened daisy and a fern frond, faded to tea colours */
    const flower = (g, x, y, s, a, kind) => { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .85; g.shadowColor = 'rgba(80,50,15,.25)'; g.shadowBlur = 2; g.shadowOffsetY = 1;
      if (kind) { g.strokeStyle = '#7a6a3a'; g.lineWidth = s * .03; g.beginPath(); g.moveTo(0, s); g.quadraticCurveTo(s * .1, 0, 0, -s); g.stroke(); for (let i = 0; i < 16; i++) { const f = i / 16, yy = s - f * s * 2, l = s * .45 * Math.sin(f * Math.PI) + s * .05;
          for (const d of [-1, 1]) { g.fillStyle = i % 2 ? '#8a7a44' : '#9c8a50'; g.beginPath(); g.ellipse(d * l * .5, yy - l * .2, l * .5, s * .045, d * -.5, 0, TAU); g.fill(); } } }
      else { g.strokeStyle = '#6a5a30'; g.lineWidth = s * .04; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .2, s * .8, s * .1, s * 1.5); g.stroke(); for (let i = 0; i < 14; i++) { g.save(); g.rotate(i / 14 * TAU); g.fillStyle = i % 2 ? '#ecdcb6' : '#e2cfa0'; g.beginPath(); g.ellipse(s * .3, 0, s * .3, s * .07, 0, 0, TAU); g.fill(); g.restore(); }
        g.fillStyle = '#b07a2a'; g.beginPath(); g.arc(0, 0, s * .12, 0, TAU); g.fill(); }
      g.restore(); };
    /* where each photo goes (as a share of the card), which part brings it, its turn */
    const SLOT = [['open', -.68, .05, -.06], ['couple', 1.62, .12, .05], ['date', -.62, .62, .04], ['time', 1.66, .66, -.07], ['venue', .5, -.33, .03], ['verse', .5, 1.2, -.03]];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw;
      fillTile(g, page(), 0, 0, W, H); glow(g, W * .4, H * .3, Math.max(W, H) * .75, '#fff3d0', .3, 'soft-light');
      /* the page's punched holes and gutter on the left */
      g.fillStyle = 'rgba(80,55,20,.12)'; g.fillRect(0, 0, Math.min(36, W * .04), H); const hs = Math.min(36, W * .04);
      for (let y = 40; y < H; y += 90) { g.fillStyle = '#5b4426'; g.beginPath(); g.arc(hs * .5, y, hs * .18, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,210,.35)'; g.beginPath(); g.arc(hs * .5, y + 1.2, hs * .18, 0, Math.PI); g.fill(); }
      const s = Math.max(84, Math.min(C.w * .52, W * .21, 240));
      /* pressed flowers lie under the photos */
      const fl = smooth(0, 1, (raw - 2) / 2); if (fl > 0) { g.globalAlpha = fl; flower(g, C.x - s * .3, C.y + C.h * .38, s * .35, .4, 0); flower(g, C.x + C.w + s * .35, C.y + C.h * .45, s * .5, -.3, 1);
        flower(g, C.x + C.w * .15, C.y - s * .15, s * .28, 1.2, 0); flower(g, C.x + C.w * .85, C.y + C.h + s * .2, s * .42, 2.6, 1); g.globalAlpha = 1; }
      SLOT.forEach(([k, fx, fy, rot], i) => { const sg = api.seg(k); if (!sg) return; const d = raw - sg.a - .2; if (d <= 0) return; const P = photo(i, s), a = smooth(0, .9, d), z = 1 + (1 - a) * .06;
        const x = C.x + C.w * fx - P.w / 2, y = fy > 1 ? C.y + C.h - P.h * .2 : fy < 0 ? C.y - P.h * .8 : C.y + C.h * fy - P.h * .3;
        g.save(); g.globalAlpha = a; g.translate(x + P.w / 2, y + P.h / 2); g.rotate(rot); g.scale(z, z); g.shadowColor = 'rgba(70,45,15,.35)'; g.shadowBlur = 4 + (1 - a) * 14; g.shadowOffsetY = 2 + (1 - a) * 8;
        g.drawImage(P.c, -P.w / 2 - 4, -P.h / 2 - 4); g.shadowColor = 'transparent'; const cs = s * .14;
        if (i % 3 === 1) { tape(g, -P.w * .36, -P.h / 2, s * .45, -.6, i % 2); tape(g, P.w * .36, P.h / 2, s * .45, -.6, i % 2); }
        else { corner(g, -P.w / 2, -P.h / 2, 0, cs); corner(g, P.w / 2, -P.h / 2, Math.PI / 2, cs); corner(g, P.w / 2, P.h / 2, Math.PI, cs); corner(g, -P.w / 2, P.h / 2, -Math.PI / 2, cs); }
        g.restore(); });
      vignette(api, .4, '70,45,15', .4); grain(api, .06, t);
    };
  }
};
