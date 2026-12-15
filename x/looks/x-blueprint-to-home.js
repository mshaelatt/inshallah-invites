/* Blueprint to Home (Kudiyirikkal): a cyanotype of a Kerala house, white lines on Prussian blue over a drafting grid,
   draws itself in: the tiled roof with its gable, the pillared veranda, windows, steps and dimension lines. From the
   date onwards watercolour washes bloom across it and the plan becomes the home itself, terracotta roof, lime-white
   walls, laterite base, coconut palms and a soft sky, on white cold-press paper. */
import { TAU, rng, noise, fbm, field, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Blueprint to Home', theme: '#1d4f8a',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Josefin Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#123764', '#1d4f8a', '#cfe0f2'],
  demo: { groom: { name: 'The Rahman family', short: 'Rahmans', parents: 'at our new home' }, solo: true, event: { label: 'Kudiyirikkal' },
    intro: { line1: 'With the blessings of Almighty Allah', line2: 'We invite you to the housewarming of' }, closing: { english: 'Come and bless our new home with your presence.' },
    blessing: { label: 'A verse for a new home', ayah: 'رَّبِّ أَنزِلْنِي مُنزَلًا مُّبَارَكًا وَأَنتَ خَيْرُ الْمُنزِلِينَ', ayahMeaning: 'My Lord, settle me in a blessed place, for You are the best to settle us.', ayahRef: 'Surah Al-Mu’minun · 23:29', dua: 'بَارَكَ اللَّهُ لَكُمْ فِي دَارِكُمْ', duaMeaning: 'May Allah bless you in your home.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Josefin+Sans:wght@400;600&family=Architects+Daughter&display=swap');
body.x-blueprint-to-home{--bg:#1d4f8a;--ink:#16304f;--soft:#40597a;--name:#1d4f8a;--acc:#b5552b;--door:#f7f8f6;--seal:#1d4f8a;--seal2:#4f86c6;--sealInk:#f7f8f6;--uiSoft:#f7f8f6;
 --mk:linear-gradient(160deg,#1d4f8a,#4f86c6 45%,#1d4f8a 70%,#8fb8e6)}
body.x-blueprint-to-home #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:${grainCSS(.1, 1.2)},linear-gradient(0deg,rgba(29,79,138,.05) 1px,transparent 1px) 0 0/100% 16px,linear-gradient(90deg,rgba(29,79,138,.05) 1px,transparent 1px) 0 0/16px 100%,#fbfbf8;
 box-shadow:inset 0 0 0 1px rgba(29,79,138,.35),inset 0 0 0 8px #fbfbf8,inset 0 0 0 9px rgba(29,79,138,.25),0 16px 34px rgba(6,20,40,.4)}
body.x-blueprint-to-home #card:after{content:"";position:absolute;right:9px;bottom:9px;width:34%;height:7%;border-left:1px solid rgba(29,79,138,.3);border-top:1px solid rgba(29,79,138,.3);
 background:linear-gradient(rgba(29,79,138,.3),rgba(29,79,138,.3)) 0 50%/100% 1px no-repeat;pointer-events:none}
body.x-blueprint-to-home .nm{font-weight:700;line-height:1.05}
body.x-blueprint-to-home .amp{font-style:italic;color:#b5552b}
body.x-blueprint-to-home .k{font-family:'Architects Daughter',cursive;letter-spacing:.2em;color:var(--acc);font-size:calc(clamp(11px,2.7cqw,14px)*var(--fs,1))}
body.x-blueprint-to-home .day,body.x-blueprint-to-home .tm,body.x-blueprint-to-home .vn{font-family:'Josefin Sans',sans-serif;font-weight:600;letter-spacing:.04em}
body.x-blueprint-to-home .rule{background:linear-gradient(90deg,#1d4f8a,#1d4f8a) 0 50%/100% 1px no-repeat,linear-gradient(#1d4f8a,#1d4f8a) 0 0/1px 100% no-repeat,linear-gradient(#1d4f8a,#1d4f8a) 100% 0/1px 100% no-repeat;height:7px}
body.x-blueprint-to-home .door{background:${grainCSS(.1, 1.2)},#f7f8f6;box-shadow:inset 0 0 0 1px rgba(29,79,138,.35),0 16px 34px rgba(6,20,40,.4)}
body.x-blueprint-to-home .btn{background:rgba(247,248,246,.95);color:#16304f}body.x-blueprint-to-home .btn.solid{background:#1d4f8a;border-color:#1d4f8a;color:#f7f8f6}`,

  draw(api) {
    /* the house in screen space: a list of shapes (for paint) and lines (for the plan), worked out once */
    const house = () => cached(api, 'house', () => { const W = api.W, H = api.H, C = api.CR, cx = C.x + C.w / 2, x0 = W * .03, x1 = W * .97, gy = H * .9, ey = Math.min(C.y + C.h * .32, H * .4), ry = Math.max(8, Math.min(C.y * .3, H * .08)), wy = ey + (gy - ey) * .08;
      const L = [], S = [], ln = (...p) => L.push(p), sh = (col, p, a = 1) => S.push({ col, p, a });
      /* sky and ground first, then walls, base, roof */
      sh('#9cc3e2', [[0, 0], [W, 0], [W, gy], [0, gy]], .55); sh('#86a85a', [[0, gy - 6], [W, gy - 6], [W, H], [0, H]], .8);
      const wl = x0 + (x1 - x0) * .06, wr = x1 - (x1 - x0) * .06; sh('#f4eee0', [[wl, wy], [wr, wy], [wr, gy], [wl, gy]]); sh('#b4552e', [[wl - 6, gy - (gy - ey) * .12], [wr + 6, gy - (gy - ey) * .12], [wr + 6, gy], [wl - 6, gy]], .9);
      /* the deep shade under the eaves */
      sh('#4e4466', [[wl, ey], [wr, ey], [wr, ey + (gy - ey) * .16], [wl, ey + (gy - ey) * .16]], .4);
      /* main hipped roof with a deep overhang, and the gable (mukhappu) over the door */
      const rl = x0, rr = x1, rt = ry + (ey - ry) * .35; sh('#b04a26', [[rl, ey], [rl + (rr - rl) * .16, rt], [rr - (rr - rl) * .16, rt], [rr, ey]]); ln([rl, ey], [rl + (rr - rl) * .16, rt], [rr - (rr - rl) * .16, rt], [rr, ey], [rl, ey]);
      const gw = Math.max(C.w * .7, (rr - rl) * .26); sh('#9a3e1e', [[cx - gw / 2, ey + 4], [cx, ry], [cx + gw / 2, ey + 4]]); ln([cx - gw / 2 - 8, ey + 8], [cx, ry - 4], [cx + gw / 2 + 8, ey + 8]); ln([cx - gw / 2, ey + 4], [cx + gw / 2, ey + 4]);
      sh('#6a3a1c', [[cx - gw * .3, ey - (ey - ry) * .1], [cx, ry + (ey - ry) * .3], [cx + gw * .3, ey - (ey - ry) * .1]]); ln([cx - gw * .3, ey - (ey - ry) * .1], [cx, ry + (ey - ry) * .3], [cx + gw * .3, ey - (ey - ry) * .1], [cx - gw * .3, ey - (ey - ry) * .1]);
      for (let k = 1; k < 7; k++) { const f = k / 7; ln([cx - gw * .3 + gw * .6 * f, ey - (ey - ry) * .1], [cx - gw * .3 + gw * .6 * f, ey - (ey - ry) * .1 - Math.min(f, 1 - f) * 2 * (ey - ry) * .6]); }
      /* tile courses */
      for (let k = 1; k < 6; k++) { const y = rt + (ey - rt) * k / 6, f = (y - rt) / (ey - rt); ln([rl + (rr - rl) * .16 * (1 - f), y], [rr - (rr - rl) * .16 * (1 - f), y]); }
      ln([wl, wy], [wl, gy]); ln([wr, wy], [wr, gy]); ln([wl - 6, gy - (gy - ey) * .12], [wr + 6, gy - (gy - ey) * .12]);
      /* veranda pillars and windows across the front */
      const n = Math.max(4, Math.round((wr - wl) / Math.max(70, C.w * .28))); for (let i = 0; i <= n; i++) { const x = wl + (wr - wl) * i / n; sh('#7a4a26', [[x - 4, wy], [x + 4, wy], [x + 4, gy - (gy - ey) * .12], [x - 4, gy - (gy - ey) * .12]]); ln([x - 4, wy], [x - 4, gy - (gy - ey) * .12]); ln([x + 4, wy], [x + 4, gy - (gy - ey) * .12]); }
      for (let i = 0; i < n; i++) { const xa = wl + (wr - wl) * (i + .5) / n, ww = (wr - wl) / n * .34, wt = wy + (gy - wy) * .22, wb = wy + (gy - wy) * .6; if (Math.abs(xa - cx) < (wr - wl) / n * .6) continue;
        sh('#3e2a1a', [[xa - ww / 2, wt], [xa + ww / 2, wt], [xa + ww / 2, wb], [xa - ww / 2, wb]], .85); ln([xa - ww / 2, wt], [xa + ww / 2, wt], [xa + ww / 2, wb], [xa - ww / 2, wb], [xa - ww / 2, wt]); for (let k = 1; k < 4; k++) ln([xa - ww / 2 + ww * k / 4, wt], [xa - ww / 2 + ww * k / 4, wb]); }
      /* steps under the door */
      for (let k = 0; k < 3; k++) { const y = gy - k * 7, hw = C.w * .32 - k * 10; sh('#a89c8a', [[cx - hw, y - 7], [cx + hw, y - 7], [cx + hw, y], [cx - hw, y]]); ln([cx - hw, y - 7], [cx + hw, y - 7]); }
      /* dimension lines and a north arrow, for the plan only */
      const D = []; D.push([[x0, gy + 14], [x1, gy + 14]], [[x0, gy + 8], [x0, gy + 20]], [[x1, gy + 8], [x1, gy + 20]], [[W - 18, ry + 8], [W - 18, ry + 44]], [[W - 24, ry + 18], [W - 18, ry + 8], [W - 12, ry + 18]]);
      /* palms either side */
      const palms = [[x0 + (x1 - x0) * .02, 1], [x1 - (x1 - x0) * .02, -1]].map(([x, d]) => ({ x, d, top: ey - (ey - ry) * .9, gy }));
      return { L, S, D, palms, gy, ey }; });
    const sky = () => cached(api, 'cyan', () => { const W = api.W, H = api.H, w = Math.ceil(W / 2), h = Math.ceil(H / 2), n = noise(9), c = field(w, h, (x, y) => { const m = fbm(n, x * 5, y * 5, 5), k = .78 + m * .38; return [29 * k, 79 * k, 138 * k]; });
      const q = c.getContext('2d'), sp = Math.max(9, Math.min(w, h) / 30); q.strokeStyle = 'rgba(220,235,255,.13)'; q.lineWidth = .5; for (let x = 0; x < w; x += sp) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } for (let y = 0; y < h; y += sp) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); }
      q.strokeStyle = 'rgba(220,235,255,.22)'; q.lineWidth = .8; for (let x = 0; x < w; x += sp * 5) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, h); q.stroke(); } for (let y = 0; y < h; y += sp * 5) { q.beginPath(); q.moveTo(0, y); q.lineTo(w, y); q.stroke(); } return c; });
    const palm = (q, p, col, wcol) => { const { x, d, top, gy } = p, h = gy - top; q.strokeStyle = col; q.lineWidth = Math.max(3, h * .022); q.lineCap = 'round'; q.beginPath(); q.moveTo(x, gy); q.quadraticCurveTo(x + d * h * .18, gy - h * .55, x + d * h * .1, top); q.stroke();
      for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .38 + (d > 0 ? .1 : -.1), l = Math.min(h, api.W * .7) * (.22 + (k % 3) * .04), tx = x + d * h * .1, P = [];
        for (let j = 0; j <= 10; j++) { const f = j / 10; P.push([tx + Math.cos(a) * l * f, top + Math.sin(a) * l * f + f * f * l * .45]); }
        q.strokeStyle = wcol || col; q.lineWidth = Math.max(1.5, h * (wcol ? .012 : .008)); q.beginPath(); P.forEach((p2, j) => j ? q.lineTo(...p2) : q.moveTo(...p2)); q.stroke();
        for (let j = 2; j < 10; j++) { const [px, py] = P[j], f = j / 10; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(px, py); q.lineTo(px + Math.cos(a + s * 1.2) * l * .2 * (1 - f * .5), py + Math.sin(a + s * 1.2) * l * .2 * (1 - f * .5) + l * .07); if (wcol) q.lineWidth = Math.max(2, h * .01); q.stroke(); } } } };
    /* the plan: white lines on cyanotype, all of them, made once; drawing in is done with a moving clip */
    const plan = () => cached(api, 'plan', () => { const W = api.W, H = api.H, Hs = house(), [c, q] = canvas(W, H); q.drawImage(sky(), 0, 0, W, H); q.strokeStyle = 'rgba(240,248,255,.92)'; q.lineWidth = 1.4; q.lineJoin = 'round';
      for (const p of Hs.L) { q.beginPath(); p.forEach((pt, i) => i ? q.lineTo(...pt) : q.moveTo(...pt)); q.stroke(); } q.lineWidth = .8; q.setLineDash([5, 3]); for (const p of Hs.D) { q.beginPath(); p.forEach((pt, i) => i ? q.lineTo(...pt) : q.moveTo(...pt)); q.stroke(); } q.setLineDash([]);
      q.lineWidth = 1.2; Hs.palms.forEach(p => palm(q, p, 'rgba(240,248,255,.85)')); return c; });
    /* the painting: washes laid low-resolution so their edges soften, pigment granulation, then the pencil lines */
    const paint = () => cached(api, 'paint', () => { const W = api.W, H = api.H, Hs = house(), [c, q] = canvas(W, H); fillTile(q, paperTile('#fbfaf5', 33, .5, 320), 0, 0, W, H);
      const k = 3, [lc, lq] = canvas(W / k, H / k); lq.scale(1 / k, 1 / k); const r = rng(5);
      for (const s of Hs.S) { lq.fillStyle = s.col; for (let pass = 0; pass < 4; pass++) { lq.globalAlpha = s.a * .3; lq.beginPath(); s.p.forEach(([x, y], i) => { const jx = x + (r() - .5) * 12, jy = y + (r() - .5) * 12; i ? lq.lineTo(jx, jy) : lq.moveTo(jx, jy); }); lq.closePath(); lq.fill(); } lq.globalAlpha = s.a * .3; lq.strokeStyle = s.col; lq.lineWidth = 3; lq.stroke(); }
      lq.globalAlpha = 1; Hs.palms.forEach(p => palm(lq, p, '#6a4a2a', '#4f7a3a'));
      q.globalCompositeOperation = 'multiply'; q.imageSmoothingQuality = 'high'; q.drawImage(lc, 0, 0, W, H);
      const n = noise(17), gran = field(Math.ceil(W / 2), Math.ceil(H / 2), (x, y) => { const v = fbm(n, x * 60, y * 60, 2); return [255 - v * 18, 255 - v * 18, 255 - v * 14]; }); q.drawImage(gran, 0, 0, W, H);
      q.globalCompositeOperation = 'source-over'; q.strokeStyle = 'rgba(60,60,70,.45)'; q.lineWidth = .8; for (const p of Hs.L) { q.beginPath(); p.forEach((pt, i) => i ? q.lineTo(...pt) : q.moveTo(...pt)); q.stroke(); } return c; });
    /* where the wash has reached: a noise field thresholded at the progress, so it blooms from several places at once */
    const N = () => cached(api, 'nf', () => { const W = api.W, H = api.H, w = Math.ceil(W / 5), h = Math.ceil(H / 5), n = noise(23), C = api.CR, A = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const px = x / w, py = y / h, d = Math.hypot(px * W - (C.x + C.w / 2), py * H - (C.y + C.h * .4)) / Math.hypot(W, H); A[y * w + x] = fbm(n, px * 4, py * 4, 4) * .55 + d * .9; } return { A, w, h }; });
    const mask = st => cached(api, 'mk' + st, () => { const { A, w, h } = N(), th = .2 + st / 40 * .9; return field(w, h, (x, y, px, py) => [0, 0, 0, 255 * (1 - smooth(th - .04, th, A[py * w + px]))]); });
    const tmp = () => cached(api, 'tmp', () => canvas(api.W, api.H));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      /* the plan draws in from the left, as if inked along a T-square */
      const ink = smooth(0, 1, prog(api, u, 'card', .3, 3) * .3 + prog(api, u, 'open', 0, 6) * .3 + prog(api, u, 'couple', 0, 6) * .4);
      g.drawImage(sky(), 0, 0, W, H); if (ink > 0) { const xr = ink * (W + 40); g.save(); g.beginPath(); g.rect(0, 0, xr, H); g.clip(); g.drawImage(plan(), 0, 0); g.restore(); if (ink < 1) glow(g, xr, H * .5, 60, '#e8f4ff', .35); }
      /* the washes bloom in from the date to the verse */
      const wash = smooth(0, 1, prog(api, u, 'date', 0, 4) * .3 + prog(api, u, 'time', 0, 5) * .3 + prog(api, u, 'venue', 0, 6) * .4), st = Math.round(wash * 40);
      if (st > 0) { const [tc, tq] = tmp(); tq.globalCompositeOperation = 'copy'; tq.imageSmoothingQuality = 'high'; tq.drawImage(mask(st), 0, 0, W, H); tq.globalCompositeOperation = 'source-in'; tq.drawImage(paint(), 0, 0); g.drawImage(tc, 0, 0); }
      /* late light: warm sun on the finished home */
      if (wash > .9) glow(g, W * .82, H * .1, Math.max(W, H) * .5, '#fff1c8', .25 * (wash - .9) * 10, 'soft-light');
      vignette(api, .35, '8,20,40', .45); grain(api, .045, t);
    };
  }
};
