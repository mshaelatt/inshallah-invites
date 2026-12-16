/* Architectural Model (Property launch): a white massing model on a foam-board base, seen from above at an angle.
   As the card opens the blocks rise out of the base, street by street, round the plaza where the card sits. Then a
   sun study runs through the invitation: the light comes up low from the east, climbs, and sets in the west, and every
   block's shadow sweeps across the board with it. Model trees, etched streets, a north arrow and a scale bar. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Architectural Model', theme: '#e9e8e4',
  fn: "'Josefin Sans','Helvetica Neue',Arial,sans-serif", ft: "'Lato','Helvetica Neue',Arial,sans-serif",
  vcol: ['#c9c8c2', '#e9e8e4', '#ffffff'],
  demo: { groom: { name: 'Al Noor Residences', short: 'Al Noor', parents: 'a new project by Al Noor Builders' }, solo: true, event: { label: 'Project launch' },
    bismillah: false, arabic: false, ending: 'Welcome home', blessing: { show: false },
    intro: { line1: 'A new address takes shape', line2: 'You are invited to the launch of' }, closing: { english: 'See the model, walk the show home, meet the architects.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@300;400;600&family=Lato:ital,wght@0,300;0,400;1,300&display=swap');
body.x-architectural-model{--bg:#e9e8e4;--ink:#24262a;--soft:#5e6168;--name:#1c1e22;--acc:#b8743a;--door:#ffffff;--seal:#24262a;--seal2:#5e6168;--sealInk:#ffffff;--uiSoft:#24262a;
 --mk:linear-gradient(90deg,#24262a,#5e6168)}
body.x-architectural-model #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:${grainCSS(.07, 1.4)},#ffffff;box-shadow:inset 0 0 0 14px #fff,inset 0 0 0 15px #24262a,inset 0 0 0 18px #fff,inset 0 0 0 18.6px rgba(36,38,42,.5),0 2px 2px rgba(0,0,0,.08),0 24px 50px rgba(40,40,30,.28)}
body.x-architectural-model #card:after{content:"";position:absolute;left:15px;right:15px;bottom:15px;height:30px;border-top:1px solid #24262a;pointer-events:none;
 background:linear-gradient(90deg,transparent calc(60% - .5px),#24262a calc(60% - .5px) calc(60% + .5px),transparent calc(60% + .5px) calc(80% - .5px),#24262a calc(80% - .5px) calc(80% + .5px),transparent calc(80% + .5px))}
body.x-architectural-model .door{background:#fff;box-shadow:inset 0 0 0 10px #fff,inset 0 0 0 11px #24262a,0 14px 30px rgba(40,40,30,.2)}
body.x-architectural-model .k{font-family:'Josefin Sans',sans-serif;font-weight:400;letter-spacing:.34em;color:var(--acc)}
body.x-architectural-model .nm{font-weight:300;text-transform:uppercase;letter-spacing:.08em;line-height:1.1}
body.x-architectural-model .day{font-family:'Josefin Sans',sans-serif;font-weight:300}
body.x-architectural-model .tm,body.x-architectural-model .vn{font-family:'Josefin Sans',sans-serif;font-weight:400;letter-spacing:.04em}
body.x-architectural-model .rule{height:1px;background:#24262a;opacity:.6}
body.x-architectural-model .orn{color:var(--acc)}
body.x-architectural-model .btn{background:#fff;color:#24262a}body.x-architectural-model .btn.solid{background:#24262a;border-color:#24262a;color:#fff}`,

  draw(api) {
    const geo = () => cached(api, 'geo', () => { const W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6, k = tall ? 34 : 60, ox = C.x + C.w / 2, oy = C.y + C.h / 2, r = rng(17);
      const P = (X, Y, Z = 0) => [ox + (X - Y) * k * .866, oy + (X + Y) * k * .5 - Z * k];
      const N = Math.ceil(Math.max(W, H) / k) + 4, B = [], T = [];
      for (let X = -N; X <= N; X++) for (let Y = -N; Y <= N; Y++) { const [sx, sy] = P(X + .5, Y + .5); if (sx < -k * 2 || sx > W + k * 2 || sy < -k * 2 || sy > H + k * 6) continue;
        /* the plaza under the card stays open; every fourth row and column is a street */
        if (sx > C.x - k * .4 && sx < C.x + C.w + k * .4 && sy > C.y - k * .2 && sy < C.y + C.h + k * .6) continue;
        const sX = ((X % 4) + 4) % 4 === 0, sY = ((Y % 4) + 4) % 4 === 0; if (sX || sY) { if (r() < .1) T.push({ X: X + .5, Y: Y + .5, s: .16 + r() * .08 }); continue; }
        if (r() < .09) { for (let i = 0; i < 3; i++) T.push({ X: X + .2 + r() * .6, Y: Y + .2 + r() * .6, s: .14 + r() * .1 }); continue; }
        const tower = r() < .07, h = tower ? 2.6 + r() * 2.4 : .35 + Math.pow(r(), 2) * 1.3, ins = .08 + r() * .1, d = Math.hypot(X, Y);
        B.push({ x0: X + ins, y0: Y + ins, x1: X + 1 - ins, y1: Y + 1 - ins, h, d, fl: Math.max(1, Math.round(h / .35)) }); }
      B.sort((a, b) => (a.x0 + a.y0) - (b.x0 + b.y0)); return { P, B, T, k, tall }; });
    /* the foam-board base: matte white with a faint paper tooth */
    const base = () => cached(api, 'base', () => { const [w, h] = lowres(api, .5), n = noise(3); return field(w, h, (x, y) => { const v = .965 + (fbm(n, x * 30, y * 30, 2) - .5) * .03 - y * .03; return [236 * v, 235 * v, 230 * v]; }); });
    const etch = G => cached(api, 'etch', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), { P, k } = G, N = Math.ceil(Math.max(W, H) / k) + 4;
      q.strokeStyle = 'rgba(80,80,74,.16)'; q.lineWidth = 1; for (let i = -N; i <= N; i++) { if (((i % 4) + 4) % 4) continue; for (const [a, b] of [[[i, -N], [i, N]], [[i + 1, -N], [i + 1, N]], [[-N, i], [N, i]], [[-N, i + 1], [N, i + 1]]]) { const A = P(...a), B = P(...b); q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.stroke(); } }
      return c; });
    const shL = () => cached(api, 'shl', () => canvas(api.W, api.H));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), G = geo(), { P, B, k } = G;
      g.drawImage(base(), 0, 0, W, H); g.drawImage(etch(G), 0, 0);
      /* the sun: from low in the east to low in the west across the invitation */
      const s = smooth(0, 1, (T.P - .12) / .86), az = Math.PI * (.85 + s * 1.1), el = .3 + Math.sin(s * Math.PI) * .75, sx = Math.cos(az), sy = Math.sin(az), L = 1 / Math.tan(el), dX = -sx * L, dY = -sy * L;
      /* blocks rise out of the base, nearest first */
      const st = (api.seg('card') || { a: 0 }).a + 1.2, rise = b => smooth(0, 1, (T.raw - st - b.d * .12) / 1.4);
      /* shadows: drawn opaque into their own layer, then laid on the board once so overlaps don't double up */
      const [sc, sg] = shL(); sg.clearRect(0, 0, W, H); sg.fillStyle = '#000';
      for (const b of B) { const h = b.h * rise(b); if (h < .02) continue; const ex = dX * h, ey = dY * h, f = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
        sg.beginPath(); f.forEach(([x, y], i) => { const p = P(x, y); i ? sg.lineTo(...p) : sg.moveTo(...p); }); sg.closePath(); f.forEach(([x, y], i) => { const p = P(x + ex, y + ey); i ? sg.lineTo(...p) : sg.moveTo(...p); }); sg.closePath(); sg.fill();
        for (let i = 0; i < 4; i++) { const [x, y] = f[i], [x2, y2] = f[(i + 1) % 4]; sg.beginPath(); sg.moveTo(...P(x, y)); sg.lineTo(...P(x2, y2)); sg.lineTo(...P(x2 + ex, y2 + ey)); sg.lineTo(...P(x + ex, y + ey)); sg.closePath(); sg.fill(); } }
      for (const tr of G.T) { const p = P(tr.X + dX * tr.s * 2, tr.Y + dY * tr.s * 2); sg.beginPath(); sg.ellipse(p[0], p[1], tr.s * k * 1.1, tr.s * k * .7, 0, 0, TAU); sg.fill(); }
      g.save(); g.globalAlpha = .24 + el * .04; g.filter = G.tall ? 'none' : 'blur(1.2px)'; g.drawImage(sc, 0, 0); g.restore();
      /* the blocks: top and the two faces we can see, shaded by the sun, with scored floor lines and crisp edges */
      const sh = (nx, ny) => Math.max(0, nx * sx + ny * sy) * Math.cos(el);
      const face = (pts, v) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); const c = Math.round(170 + v * 82); g.fillStyle = `rgb(${c},${c},${c - 4})`; g.fill(); g.strokeStyle = 'rgba(120,120,112,.45)'; g.lineWidth = .7; g.stroke(); };
      for (const b of B) { const h = b.h * rise(b); if (h < .02) continue;
        const A = P(b.x1, b.y0), Bq = P(b.x1, b.y1), Cq = P(b.x0, b.y1), At = P(b.x1, b.y0, h), Bt = P(b.x1, b.y1, h), Ct = P(b.x0, b.y1, h), Dt = P(b.x0, b.y0, h);
        face([A, Bq, Bt, At], .35 + sh(1, 0) * .65); face([Bq, Cq, Ct, Bt], .3 + sh(0, 1) * .7); face([Dt, At, Bt, Ct], .92 + el * .06);
        if (b.h > 1.2) { g.strokeStyle = 'rgba(140,140,132,.25)'; g.lineWidth = .6; g.beginPath(); for (let i = 1; i < b.fl && i * .35 < h; i++) { const z = i * .35; if (z > h - .05) break; const a1 = P(b.x1, b.y0, z), a2 = P(b.x1, b.y1, z), a3 = P(b.x0, b.y1, z); g.moveTo(...a1); g.lineTo(...a2); g.lineTo(...a3); } g.stroke(); } }
      /* model trees: little white spheres on pins */
      for (const tr of G.T) { const p = P(tr.X, tr.Y, tr.s * 1.6), r = tr.s * k; g.strokeStyle = 'rgba(150,150,140,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0], p[1] + tr.s * 1.6 * k); g.stroke();
        const q = g.createRadialGradient(p[0] + sx * r * .4, p[1] + sy * r * .25 - r * .3, r * .1, p[0], p[1], r); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#c8c8c0'); g.fillStyle = q; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); }
      /* warm low light at dawn and dusk */
      const warm = 1 - Math.sin(s * Math.PI); g.save(); g.globalCompositeOperation = 'soft-light'; const lx = W / 2 + sx * W * .6, ly = H / 2 + sy * H * .6, wl = g.createRadialGradient(lx, ly, 0, lx, ly, Math.max(W, H) * 1.1);
      wl.addColorStop(0, `rgba(255,190,120,${.35 * warm + .1})`); wl.addColorStop(1, 'rgba(60,70,100,.25)'); g.fillStyle = wl; g.fillRect(0, 0, W, H); g.restore();
      /* the north arrow and the scale bar, printed on the base */
      { const x = G.tall ? 26 : 46, y = G.tall ? Math.max(30, C.y * .5) : H - 56, R = G.tall ? 11 : 16; g.strokeStyle = '#4a4c50'; g.fillStyle = '#4a4c50'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
        g.beginPath(); g.moveTo(x, y - R * .85); g.lineTo(x + R * .35, y + R * .5); g.lineTo(x, y + R * .2); g.closePath(); g.fill(); g.font = `600 ${R * .7}px 'Josefin Sans',sans-serif`; g.textAlign = 'center'; g.fillText('N', x, y - R * 1.2);
        const bx = x + R * 2.2, bw = G.tall ? 60 : 100; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#4a4c50'; g.fillRect(bx + i * bw / 4, y - 2, bw / 4, 4); } g.strokeRect(bx, y - 2, bw, 4);
        g.fillStyle = '#4a4c50'; g.font = `${R * .6}px Lato,sans-serif`; g.textAlign = 'left'; g.fillText('0', bx, y + R * .9); g.fillText('50 m', bx + bw - R, y + R * .9); }
      vignette(api, .22, '40,40,30', .5); grain(api, .03, t);
    };
  }
};
