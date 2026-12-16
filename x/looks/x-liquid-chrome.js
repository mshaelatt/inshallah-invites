/* Liquid Chrome (any occasion): a graphite studio with a long softbox. A pool of mercury lies along the floor and
   ripples; with each part of the invitation drops pull out of it and rise, mirror-bright, up past the card, meeting
   and merging as they go and gathering above it. At the end they let go and run back down into the pool.
   The metal is computed live as a liquid surface that reflects the studio, so drops neck and join like the real thing. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const PARTS = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse'];

export default {
  name: 'Liquid Chrome', theme: '#0c0d10',
  fn: "'Syne','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#0c0d10', '#1b1d22', '#8a909c'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700&family=Inter:wght@300;400;500&display=swap');
body.x-liquid-chrome{--bg:#0c0d10;--ink:#eef0f4;--soft:#a4a9b4;--name:#ffffff;--acc:#c8ccd6;--door:#16181c;--seal:#c8ccd6;--seal2:#ffffff;--sealInk:#16181c;--uiSoft:#e2e5ea;
 --mk:linear-gradient(180deg,#ffffff,#9aa0ab 45%,#3a3e46 52%,#d8dce4 70%,#ffffff)}
body.x-liquid-chrome #card{width:min(84vw,440px);height:min(70svh,640px)}
body.x-liquid-chrome #card:before{content:"";position:absolute;inset:0;border-radius:22px;background:${grainCSS(.06, 1.4)},linear-gradient(165deg,rgba(30,32,38,.72),rgba(12,13,16,.8));
 -webkit-backdrop-filter:blur(10px) saturate(1.2);backdrop-filter:blur(10px) saturate(1.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(255,255,255,.1),0 30px 70px rgba(0,0,0,.55)}
body.x-liquid-chrome .door{background:linear-gradient(165deg,#22252b,#101114);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 18px 40px rgba(0,0,0,.5)}
body.x-liquid-chrome .door.l{border-radius:22px 0 0 22px}body.x-liquid-chrome .door.r{border-radius:0 22px 22px 0}
body.x-liquid-chrome .k{font-family:'Inter',sans-serif;font-weight:500;letter-spacing:.34em;color:var(--acc)}
body.x-liquid-chrome .nm{font-weight:600;background:linear-gradient(180deg,#ffffff 10%,#a8aeb9 46%,#40444c 52%,#cdd2db 68%,#ffffff 92%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.4))}
body.x-liquid-chrome .day,body.x-liquid-chrome .tm{font-family:'Syne',sans-serif;font-weight:600}
body.x-liquid-chrome .l1,body.x-liquid-chrome .en,body.x-liquid-chrome .msg,body.x-liquid-chrome .par{font-weight:300}
body.x-liquid-chrome .rule{height:1px;background:linear-gradient(90deg,transparent,#c8ccd6,transparent)}
body.x-liquid-chrome .orn{color:var(--acc)}
body.x-liquid-chrome .btn{background:rgba(22,24,28,.9);color:#eef0f4;border-color:rgba(200,204,214,.35)}body.x-liquid-chrome .btn.solid{background:#eef0f4;color:#16181c;border-color:#eef0f4}`,

  draw(api) {
    const R = rng(12), DR = PARTS.map(() => Array.from({ length: 3 }, () => ({ x: R(), s: .7 + R() * .6, w: R() * TAU, v: .8 + R() * .5 })));
    const POOL = Array.from({ length: 9 }, (_, i) => ({ x: (i + .5) / 9, p: R() * TAU, s: .9 + R() * .3 }));
    /* the studio seen in the metal: dark floor, bright horizon, softbox overhead, cool sides */
    const env = (rx, ry) => { const r2 = rx * rx + ry * ry, sb = Math.exp(-Math.pow((ry + .6) / .22, 2)) * Math.exp(-rx * rx * 2), hz = Math.exp(-Math.pow((ry - .32) / .2, 2)) * .55,
      sd = Math.exp(-Math.pow((Math.abs(rx) - .8) / .12, 2)) * .5, fl = ry > .3 ? 40 + ry * 30 : 0;
      return Math.min(255, 18 + r2 * 40 + fl + sb * 235 + hz * 150 + sd * 120); };
    const buf = () => cached(api, 'buf', () => { const k = api.mobile ? 1 / 4 : 1 / 3.2, w = Math.ceil(api.W * k), h = Math.ceil(api.H * k), [c, g] = canvas(w, h); return { c, g, w, h, k, im: g.createImageData(w, h) }; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), B = buf(), k = B.k;
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#15171b'); bg.addColorStop(.75, '#0b0c0e'); bg.addColorStop(1, '#16181b'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.save(); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(235,240,250,.85)'; g.fillRect(W * .2, -30, W * .6, 36); g.restore(); glow(g, W / 2, 0, Math.max(W, H) * .55, '#8f9bb5', .14);
      /* the balls of metal, in screen pixels */
      const balls = [], u0 = Math.min(W, H), side = W > C.w * 1.7, endT = (api.seg('end') || { a: 99 }).a, fall = smooth(0, 1, (T.raw - endT - 1) / 3);
      for (const p of POOL) balls.push([p.x * W, H + u0 * .06 + Math.sin(t * .9 + p.p) * u0 * .02, u0 * .1 * p.s]);
      PARTS.forEach((pk, i) => { const s = api.seg(pk); if (!s) return; const d = T.raw - s.a; if (d < 0) return;
        for (const q of DR[i]) { const lx = side ? (q.x < .5 ? C.x * (.25 + q.x) : C.x + C.w + (W - C.x - C.w) * (q.x - .25)) : W * (.12 + q.x * .76),
            back = smooth(7.5, 11, d * q.v), rise = smooth(0, 1, d / (4 * q.v)) * (1 - back), top = side ? H * (.14 + q.s * .35) : Math.max(u0 * .08, C.y * (.25 + q.s * .3)),
            y0 = H + u0 * .02, y = y0 + (top - y0) * rise * (1 - fall) + Math.sin(t * .7 + q.w) * u0 * .01, r = u0 * .045 * q.s * (1 - .2 * rise) * (1 - fall * .5);
          balls.push([lx + Math.sin(t * .5 + q.w) * u0 * .015, y, r]);
          if (rise < .9) balls.push([lx, y + (y0 - y) * .45, r * .55 * (1 - rise)]); } });
      /* the field and its slope, per pixel of a small buffer, then lit by the studio */
      const { w, h, im } = B, D = im.data, n = balls.length, bx = new Float32Array(n), by = new Float32Array(n), br = new Float32Array(n);
      balls.forEach((b, i) => { bx[i] = b[0] * k; by[i] = b[1] * k; br[i] = b[2] * k * b[2] * k; });
      const RR = u0 * .06 * k * 1.7;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let f = 0, gx = 0, gy = 0;
        for (let i = 0; i < n; i++) { const dx = x - bx[i], dy = y - by[i], d2 = dx * dx + dy * dy + 1, q = br[i] / d2; f += q; const q2 = q / d2; gx -= q2 * dx; gy -= q2 * dy; }
        const o = (y * w + x) * 4; if (f < .55) { D[o + 3] = 0; continue; }
        const mx = -gx / f * RR, my = -gy / f * RR, il = 1 / Math.sqrt(1 + mx * mx + my * my), nx = mx * il, ny = my * il, nz = il;
        /* reflect the view ray off the surface and look the studio up */
        const rx = 2 * nz * nx, ry = 2 * nz * ny, v = env(rx, Math.max(-1, Math.min(1, ry)));
        const spec = Math.pow(Math.max(0, -ny * .55 - nx * .25 + nz * .8), 30) * 140, val = Math.min(255, v + spec);
        D[o] = val * .96; D[o + 1] = val * .98; D[o + 2] = Math.min(255, val * 1.04 + 6); D[o + 3] = Math.min(255, (f - .55) * 2600); }
      B.g.putImageData(im, 0, 0);
      g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(B.c, 0, 0, W, H); g.restore();
      /* glints that run along the surface */
      for (let i = 0; i < 5; i++) { const b = balls[(i * 7 + Math.floor(t * .3)) % balls.length]; if (!b) continue; glow(g, b[0] - b[2] * .35, b[1] - b[2] * .45, b[2] * .5, '#ffffff', .12 + .1 * Math.sin(t * 2 + i)); }
      vignette(api, .55, '0,0,0', .4); grain(api, .05, t);
    };
  }
};
