/* Ink Pour Calligraphy (Nikah, motion): black ink pours onto a white Carrara marble slab and spreads in slow
   glossy pools from the edges, leaving the middle clear for the words; a studio light moves over the wet ink. */
import { TAU, rng, noise, fbm, cached, canvas, lowres, marble, glow, grain, vignette, at, prog, smooth } from '../lib.js';

export default {
  name: 'Ink Pour Calligraphy', theme: '#eeece7',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#b9b5ae', '#e4e1da', '#fbfaf7'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@500;700&family=Manrope:wght@300;500&display=swap');
body.x-inkpour{--bg:#eeece7;--ink:#0d0d0f;--soft:#4a4a4e;--name:#0b0b0d;--acc:#1a1a1d;--door:#f6f5f1;--seal:#111114;--seal2:#3a3a40;--sealInk:#f4f2ec;--uiSoft:#4a4a4e;
 --mk:linear-gradient(160deg,#000,#2a2a2e 40%,#000 70%,#3a3a40);--sans:'Manrope',system-ui,sans-serif}
body.x-inkpour .sc{text-shadow:0 0 18px rgba(246,245,241,.95),0 0 4px rgba(246,245,241,.9)}
body.x-inkpour .bis,body.x-inkpour .ay{font-family:'Noto Naskh Arabic',serif;font-weight:700}
body.x-inkpour .nm{font-weight:500;font-style:italic;letter-spacing:-.01em}
body.x-inkpour .k{letter-spacing:.38em;font-weight:500;color:#2a2a2e}
body.x-inkpour .door{background:linear-gradient(180deg,#faf9f6,#efede8);box-shadow:inset 0 0 0 1px rgba(0,0,0,.15),0 18px 40px rgba(0,0,0,.18)}
body.x-inkpour .rule{background:#111}
body.x-inkpour .btn.solid{background:#111;border-color:#111;color:#f4f2ec}`,

  draw(api) {
    
    /* pour points round the edge; each sends out a slow chain of drops along a noisy path, outward from the words */
    const SRC = [{ x: -.04, y: -.06, a: .75, s: 1.25, seed: 3 }, { x: 1.05, y: 1.06, a: 3.9, s: 1.35, seed: 11 }, { x: 1.04, y: .22, a: 2.7, s: .8, seed: 23 }, { x: -.03, y: .82, a: -.35, s: .7, seed: 31 }];
    const n = noise(77);
    const slab = () => cached(api, 'slab', () => { const [w, h] = lowres(api, .5); return marble(w, h, ['#f8f7f3', '#e9e6df', '#a9a49c'], 41, 1.3, .55); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      if (api.lite) api.still('slab', 0, 1, () => api.cx2().drawImage(slab(), 0, 0, W, H)); else g.drawImage(slab(), 0, 0, W, H);
      /* the pour builds through the opening, then keeps creeping slowly */
      const grow = smooth(0, 1, prog(api, u, 'open', -2.5, 8)) * .8 + T.P * .2;
      const k = api.mobile ? .3 : .4, [lw, lh] = [Math.ceil(W * k), Math.ceil(H * k)], L = cached(api, 'ink', () => { const [a] = canvas(lw, lh), [b] = canvas(lw, lh); a.getContext('2d', { willReadFrequently: true }); const [p] = canvas(lw, lh); return { a, b, p, last: -1, at: 0 }; });
      const key = Math.round(grow * 400) + ':' + Math.round(t * 8);
      if (L.last !== key) { L.last = key; if (api.lite) { const z = L.p.getContext('2d'); z.clearRect(0, 0, lw, lh); z.drawImage(L.b, 0, 0); L.at = t; } const q = L.a.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, lw, lh); q.scale(k, k); q.globalCompositeOperation = 'lighter';
        /* keep the words clear: nothing enters an ellipse over the middle of the card */
        const ex = C.w * .56, ey = C.h * .5, free = (x, y) => Math.sqrt(((x - cx) / ex) ** 2 + ((y - cy) / ey) ** 2) - 1, M = Math.min(W, H);
        const drop = (x, y, r) => { const e = free(x, y); if (e <= 0) return; r = Math.min(r, e * Math.min(ex, ey) * .9); if (r > .8) { const R2 = r * 2, gr = q.createRadialGradient(x, y, 0, x, y, R2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(x - R2, y - R2, R2 * 2, R2 * 2); } };
        for (const s of SRC) { const bx = s.x * W, by = s.y * H, pool = M * .15 * s.s * (.25 + grow * .75);
          drop(bx, by, pool);
          /* streams run out of each pool, curling on the stone */
          for (let b = 0; b < 3; b++) { const steps = 30, a0 = s.a + (b - 1) * .55;
            for (let i = 1; i < steps; i++) { const f = i / steps; if (f > grow * 1.05) break; const wob = fbm(n, s.seed + b * 7 + f * 2.2, t * .02 + s.seed, 3) - .5;
              const ang = a0 + wob * 2.2 + Math.sin(f * 5 + b) * .25, dist = pool * .6 + f * M * .42 * s.s * (.4 + grow * .6), x = bx + Math.cos(ang) * dist, y = by + Math.sin(ang) * dist;
              drop(x, y, pool * (1 - f) * (.38 + .12 * Math.sin(i * 1.7 + b)) + Math.sin(t * .5 + i) * .8);
              if (i % 6 === 3 && f < grow) drop(x + Math.cos(ang + 1.4) * pool * .5 * (1 - f), y + Math.sin(ang + 1.4) * pool * .5 * (1 - f), pool * .12 * (1 - f)); } } }
        /* the surface: where the drops' fields add up past a level there is ink; its slope gives the wet highlights */
        const src = q.getImageData(0, 0, lw, lh).data, q2 = L.b.getContext('2d'), out = q2.createImageData(lw, lh), o = out.data, F = i => src[i * 4 + 3] / 255;
        const lxv = -.45, lyv = -.6, lzv = .66;
        for (let y = 1; y < lh - 1; y++) for (let x = 1; x < lw - 1; x++) { const i = y * lw + x, f = F(i); if (f < .36) continue;
          const m = Math.min(1, (f - .36) / .08), dx = (F(i + 1) - F(i - 1)) * 3.2, dy = (F(i + lw) - F(i - lw)) * 3.2, nl = Math.hypot(dx, dy, 1), nx = -dx / nl, ny = -dy / nl, nz = 1 / nl;
          const d = Math.max(0, nx * lxv + ny * lyv + nz * lzv), hx = lxv, hy = lyv, hz = lzv + 1, hl = Math.hypot(hx, hy, hz), sp = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 60);
          const rim = Math.pow(1 - nz, 1.5) * .35, c = 6 + d * 10 + sp * 235 + rim * 60, j = i * 4;
          o[j] = c; o[j + 1] = c; o[j + 2] = c + 3; o[j + 3] = 255 * m; }
        q2.putImageData(out, 0, 0);
      }
      /* ink is multiplied onto the stone, then a wet sheen follows the moving light */
      g.save(); g.imageSmoothingQuality = api.lite ? 'low' : 'high';
      /* phones: each new shape of the ink melts in from the last one, so it flows at the full frame rate */
      if (api.lite) { const f = Math.min(1, Math.max(0, (t - L.at) / .13)); g.globalAlpha = .22; g.drawImage(L.b, -1, 3, W + 2, H + 2); g.globalAlpha = 1; if (f < 1) g.drawImage(L.p, 0, 0, W, H); g.globalAlpha = f; g.drawImage(L.b, 0, 0, W, H); }
      else { g.shadowColor = 'rgba(20,18,15,.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3; g.drawImage(L.b, 0, 0, W, H); } g.restore();
      const lx = W * (.2 + .6 * (.5 + .5 * Math.sin(t * .05 + T.P * 3))), ly = H * .18;
      g.save(); g.globalCompositeOperation = 'soft-light'; const sp = g.createRadialGradient(lx, ly, 0, lx, ly, W * .7); sp.addColorStop(0, 'rgba(255,255,255,.55)'); sp.addColorStop(1, 'rgba(0,0,0,.15)'); g.fillStyle = sp; g.fillRect(0, 0, W, H); g.restore();
      vignette(api, .18, '40,38,35', .5); grain(api, .035, t);
    };
  }
};
