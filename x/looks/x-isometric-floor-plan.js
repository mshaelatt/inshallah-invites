/* Isometric Floor Plan (B2B Trade Expo): the exhibition hall seen as an isometric plan on a pale drafting sheet.
   When the card opens the booths rise out of the grid from the middle outwards: carpet tiles, back walls in teal,
   orange, sand and slate, white counters, each with its soft shadow. A red "You are here" pin drops in with the name,
   a dashed route walks itself along the aisles to the featured stand with the date and time, and the stand lights up
   at the venue. */
import { TAU, rng, cached, canvas, grain, vignette, at, prog, smooth } from '../lib.js';

const TEAL = '#1f8f94', ORNG = '#ee7a2c', COLS = [TEAL, ORNG, '#e8dfcf', '#f4f1ea', '#e8dfcf', '#36546a', '#f4f1ea', TEAL, '#e8dfcf', ORNG];
const shade = (h, k) => { const n = parseInt(h.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c * k))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
export default {
  name: 'Isometric Floor Plan', theme: '#f1efea',
  fn: "'Space Grotesk','Helvetica Neue',Arial,sans-serif", ft: "'Space Grotesk','Helvetica Neue',Arial,sans-serif",
  vcol: ['#f1efea', '#e2ded6', '#1b2b34'],
  demo: { groom: { name: 'Malabar Home Expo', short: 'MHE', parents: 'organised by Al Noor Events' }, solo: true, event: { label: 'Expo' },
    bismillah: false, arabic: false, ending: 'See you at the stand.', blessing: { show: false },
    intro: { line1: 'See it, try it, take it home', line2: 'You are invited to visit' }, closing: { english: 'Entry is free. See you there.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
body.x-isometric-floor-plan{--bg:#f1efea;--ink:#1b2b34;--soft:#5b6b74;--name:#10202a;--acc:${ORNG};--door:#ffffff;--seal:${ORNG};--seal2:#f59a52;--sealInk:#ffffff;--uiSoft:#1b2b34;
 --mk:linear-gradient(90deg,${TEAL},${TEAL})}
body.x-isometric-floor-plan #card:before{content:"";position:absolute;inset:0;border-radius:10px;background:#ffffff;box-shadow:0 0 0 1px rgba(27,43,52,.08),0 24px 50px rgba(27,43,52,.16)}
body.x-isometric-floor-plan #card:after{content:"";position:absolute;left:0;right:0;top:0;height:8px;border-radius:10px 10px 0 0;pointer-events:none;background:linear-gradient(90deg,${TEAL} 0 62%,${ORNG} 62%)}
body.x-isometric-floor-plan .nm{font-weight:700;letter-spacing:-.035em;line-height:1}
body.x-isometric-floor-plan .k{font-weight:600;letter-spacing:.24em;color:${TEAL}}
body.x-isometric-floor-plan .day{font-weight:300;letter-spacing:-.05em}
body.x-isometric-floor-plan .tm,body.x-isometric-floor-plan .vn{font-weight:500;letter-spacing:-.02em}
body.x-isometric-floor-plan .l1,body.x-isometric-floor-plan .par,body.x-isometric-floor-plan .wd,body.x-isometric-floor-plan .pl,body.x-isometric-floor-plan .en,body.x-isometric-floor-plan .msg{font-style:normal;font-weight:400}
body.x-isometric-floor-plan .mkt{font-weight:600;color:${ORNG}}
body.x-isometric-floor-plan .rule{height:3px;border-radius:2px;background:linear-gradient(90deg,${TEAL} 0 60%,${ORNG} 60%)}
body.x-isometric-floor-plan .orn{color:${ORNG}}
body.x-isometric-floor-plan .door{background:#fff;box-shadow:inset 0 0 0 1px rgba(27,43,52,.08)}
body.x-isometric-floor-plan .door.l{border-radius:10px 0 0 10px}body.x-isometric-floor-plan .door.r{border-radius:0 10px 10px 0}
body.x-isometric-floor-plan #seal{font-weight:700}
body.x-isometric-floor-plan .btn{background:#fff;color:#1b2b34;border-color:rgba(27,43,52,.16)}body.x-isometric-floor-plan .btn.solid{background:${TEAL};color:#fff;border-color:${TEAL}}`,

  draw(api) {
    const geo = () => cached(api, 'geo', () => {
      const W = api.W, H = api.H, s = api.mobile ? 30 : 44, ox = W / 2, oy = H / 2 - 4 * s, n = Math.ceil((W / (s * .866) + H / (s * .5)) / 4) + 4, r = rng(9), B = [];
      for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) { if (((i % 4) + 4) % 4 === 0 || ((j % 3) + 3) % 3 === 0 || r() < .12) continue;
        const X = ox + (i - j + 0) * s * .866, Y = oy + (i + j + 1) * s * .5; if (X < -s * 2 || X > W + s * 2 || Y < -s * 2 || Y > H + s * 2) continue;
        B.push({ i, j, c: COLS[Math.floor(r() * COLS.length)], h: .45 + r() * .4, ctr: r() < .75, d: Math.hypot(i, j) }); }
      B.sort((a, b) => (a.i + a.j) - (b.i + b.j) || a.i - b.i);
      const P = (i, j, z = 0) => [ox + (i - j) * s * .866, oy + (i + j) * s * .5 - z * s], inv = (X, Y) => { const a = (X - ox) / (s * .866), b = (Y - oy) / (s * .5); return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)]; };
      return { s, ox, oy, n, B, P, inv };
    });
    const poly = (g, pts, f) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = f; g.fill(); };
    const box = (g, P, x0, x1, y0, y1, z, col) => {
      poly(g, [P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, z), P(x1, y0, z)], shade(col, .78));  /* face toward +i */
      poly(g, [P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, z), P(x0, y1, z)], shade(col, .9));  /* face toward +j */
      poly(g, [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)], shade(col, 1.06)); };
    const scene = (g, G, rise, hi) => { const { P, s } = G;
      for (const b of G.B) { const k = rise(b); if (k <= 0) continue; const { i, j } = b, lift = (1 - k) * .6;
        g.globalAlpha = Math.min(1, k * 2);
        poly(g, [P(i + .07, j + .07), P(i + .93, j + .07), P(i + .93, j + .93), P(i + .07, j + .93)], shade(b.c, .55 + .02) .replace('rgb', 'rgba').replace(')', ',.22)'));
        /* the wall's shadow falling toward +i */
        poly(g, [P(i + .07, j + .15), P(i + .93, j + .15), P(i + .93 + .35 * k, j + .5), P(i + .07 + .35 * k, j + .5)], 'rgba(20,35,45,.10)');
        box(g, P, i + .07, i + .93, j + .07, j + .15, b.h * k - lift * 0, b.c);
        if (b.ctr) box(g, P, i + .3, i + .72, j + .58, j + .8, .34 * k, '#fbfaf7');
        if (hi === b) { g.globalAlpha = 1; } }
      g.globalAlpha = 1; };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile, G = geo(), { P, s } = G;
      g.fillStyle = '#f1efea'; g.fillRect(0, 0, W, H);
      /* the drafting grid */
      g.strokeStyle = 'rgba(31,143,148,.14)'; g.lineWidth = 1; g.beginPath();
      for (let k = -G.n; k <= G.n; k++) { g.moveTo(...P(k, -G.n)); g.lineTo(...P(k, G.n)); g.moveTo(...P(-G.n, k)); g.lineTo(...P(G.n, k)); } g.stroke();
      const rp = prog(api, u, 'open', 0, 3), rise = b => smooth(0, 1, rp * 1.6 - b.d * .03);
      if (rp >= 1) { const D = api.DPR || 1, L = cached(api, 'built', () => { const [c, gg] = canvas(W * D, H * D); gg.scale(D, D); scene(gg, G, () => 1); return c; }); g.drawImage(L, 0, 0, W, H); }
      else scene(g, G, rise);
      /* where the pin and the featured stand go: in the free space beside or below the card */
      const side = (W - C.w) / 2, below = H - C.y - C.h, wide = side > 170;
      const A = wide ? [C.x - side * .5, C.y + C.h * .72] : [W * .32, C.y + C.h + below * .55], Bp = wide ? [C.x + C.w + side * .5, C.y + C.h * .3] : [W * .8, C.y + C.h + below * .5];
      const [pa, qa] = G.inv(...A), [bi, bj] = G.inv(...Bp);
      /* the featured stand lights up at the venue */
      const hv = smooth(0, 1, prog(api, u, 'venue', 0, 1.5));
      if (hv > 0) { g.save(); g.globalAlpha = hv; box(g, P, bi + .07, bi + .93, bj + .07, bj + .15, 1.3, ORNG); box(g, P, bi + .3, bi + .72, bj + .58, bj + .8, .34, '#ffffff');
        const [fx, fy] = P(bi + .5, bj + .1, 1.3 + .5 + Math.sin(t * 2) * .05); g.fillStyle = TEAL; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx + s * .5, fy + s * .14); g.lineTo(fx, fy + s * .28); g.fill(); g.fillRect(fx - 1, fy, 2, s * .55);
        const [gx, gy] = P(bi + .5, bj + .5); g.globalCompositeOperation = 'multiply'; const gl = g.createRadialGradient(gx, gy, 0, gx, gy, s * 1.6); gl.addColorStop(0, 'rgba(238,122,44,.35)'); gl.addColorStop(1, 'rgba(238,122,44,0)'); g.fillStyle = gl; g.fillRect(gx - s * 2, gy - s * 2, s * 4, s * 4); g.restore(); }
      /* the route along the aisles: along i, then along j */
      const rt = smooth(0, 1, prog(api, u, 'date', 0, (api.seg('date') ? api.seg('date').n : 2) + (api.seg('time') ? api.seg('time').n : 2)));
      if (rt > 0) { const midI = Math.round(pa / 4) * 4, pts = [P(pa + .5, qa + .5), P(midI, qa + .5), P(midI, bj + .5), P(bi + .5, bj + .5)];
        let tot = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(l); tot += l; }
        let left = tot * rt; g.save(); g.strokeStyle = ORNG; g.lineWidth = mob ? 2.5 : 3.2; g.setLineDash([7, 6]); g.lineDashOffset = -t * 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]);
        for (let k = 1; k < pts.length && left > 0; k++) { const f = Math.min(1, left / seg[k - 1]); g.lineTo(pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f); left -= seg[k - 1]; }
        g.stroke(); g.restore(); }
      /* the "You are here" pin: drops with a bounce, its ring pulsing on the floor */
      const pd = prog(api, u, 'couple', 0, 1.3);
      if (pd > 0) { const [x, y] = P(pa + .5, qa + .5), drop = pd < .6 ? (1 - pd / .6) ** 2 : Math.abs(Math.sin((pd - .6) / .4 * Math.PI)) * .12 * (1 - (pd - .6) / .4), R = mob ? 11 : 15, py = y - R * 2.4 - drop * H * .4;
        for (let q = 0; q < 2; q++) { const ph = ((t * .6 + q * .5) % 1); g.strokeStyle = `rgba(226,52,40,${(1 - ph) * .5})`; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, R * (.6 + ph * 2.2), R * (.3 + ph * 1.1), 0, 0, TAU); g.stroke(); }
        g.fillStyle = 'rgba(20,30,40,.25)'; g.beginPath(); g.ellipse(x, y, R * .7, R * .3, 0, 0, TAU); g.fill();
        const pg = g.createRadialGradient(x - R * .35, py - R * .4, R * .1, x, py, R * 1.2); pg.addColorStop(0, '#ff6a5c'); pg.addColorStop(1, '#c81e1e'); g.fillStyle = pg;
        g.beginPath(); g.arc(x, py, R, Math.PI * .8, Math.PI * .2); g.quadraticCurveTo(x + R * .5, py + R * 1.3, x, y - 2); g.quadraticCurveTo(x - R * .5, py + R * 1.3, x - R * Math.cos(Math.PI * .2), py + R * Math.sin(Math.PI * .2)); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, py, R * .38, 0, TAU); g.fill();
        const tx = x, ty = py - R * 1.7, fs = mob ? 10 : 12; g.font = `600 ${fs}px 'Space Grotesk',Arial,sans-serif`; const tw = g.measureText('You are here').width + 14;
        g.globalAlpha = smooth(.5, .9, pd); g.fillStyle = '#1b2b34'; g.beginPath(); g.roundRect ? g.roundRect(tx - tw / 2, ty - fs, tw, fs * 1.8, 6) : g.rect(tx - tw / 2, ty - fs, tw, fs * 1.8); g.fill();
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('You are here', tx, ty - fs * .1); g.globalAlpha = 1; }
      /* soft hall light */
      const lg = g.createRadialGradient(W * .5, H * .4, 0, W * .5, H * .4, Math.hypot(W, H) * .6); lg.addColorStop(0, 'rgba(255,255,255,.1)'); lg.addColorStop(1, 'rgba(40,60,70,.1)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      vignette(api, .14, '30,45,55', .55); grain(api, .025, t);
    };
  }
};
