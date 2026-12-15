/* Embroidered Family Tree (Family reunion): unbleached linen stretched in a wooden hoop, lit from a window. Through
   the invitation a cross-stitch tree grows from the roots below the card: the trunk in walnut brown, then each branch
   in its own thread colour (one per side of the family), stitch by stitch, ending in leaves round the card. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, weave, fillTile, grainCSS } from '../lib.js';

const THREADS = ['#b5523b', '#5f7d4e', '#38537a', '#c99a2e', '#b46a83', '#2f7c78', '#8a5a9e'];

export default {
  name: 'Embroidered Family Tree', theme: '#e9e0cf',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'EB Garamond',Georgia,serif",
  vcol: ['#e9e0cf', '#d8ccb4', '#8a6a44'],
  demo: { groom: { name: 'The Rahman family', short: 'Rahmans', parents: 'all generations, together' }, solo: true, event: { label: 'Family reunion' },
    intro: { line1: 'With love and gratitude', line2: 'You are invited to the reunion of' }, closing: { english: 'It will not be complete without you.' },
    blessing: { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Cormorant+SC:wght@500;600&display=swap');
body.x-embroidered-family-tree{--bg:#e9e0cf;--ink:#3b2c1e;--soft:#6e5a44;--name:#5a3b22;--acc:#b5523b;--door:#efe6d4;--seal:#b5523b;--seal2:#d98a6e;--sealInk:#fbf1e4;--uiSoft:#4a3a2a;
 --mk:linear-gradient(160deg,#8a5a32,#b5523b 40%,#c99a2e 70%,#8a5a32)}
body.x-embroidered-family-tree #card{filter:drop-shadow(0 16px 26px rgba(60,40,20,.28)) drop-shadow(0 2px 3px rgba(60,40,20,.25))}
body.x-embroidered-family-tree #card:before{content:"";position:absolute;inset:0;border-radius:6px;
 background:${grainCSS(.16, .75)},repeating-linear-gradient(0deg,rgba(120,90,50,.05) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(120,90,50,.05) 0 1px,transparent 1px 3px),linear-gradient(170deg,#f8f1e2,#f1e7d3 60%,#ebdfc8)}
body.x-embroidered-family-tree #card:after{content:"";position:absolute;inset:14px;border-radius:3px;pointer-events:none;
 background:repeating-linear-gradient(90deg,#b5523b 0 7px,transparent 7px 11px) top/100% 2px no-repeat,repeating-linear-gradient(90deg,#b5523b 0 7px,transparent 7px 11px) bottom/100% 2px no-repeat,
 repeating-linear-gradient(0deg,#b5523b 0 7px,transparent 7px 11px) left/2px 100% no-repeat,repeating-linear-gradient(0deg,#b5523b 0 7px,transparent 7px 11px) right/2px 100% no-repeat;opacity:.75}
body.x-embroidered-family-tree .nm{font-family:var(--fn);font-weight:600;font-style:italic;line-height:1.05}
body.x-embroidered-family-tree .k{font-family:'Cormorant SC',Georgia,serif;font-weight:600;letter-spacing:.24em;color:#8a4a32}
body.x-embroidered-family-tree .day,body.x-embroidered-family-tree .tm,body.x-embroidered-family-tree .vn{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600}
body.x-embroidered-family-tree .rule{height:2px;background:repeating-linear-gradient(90deg,#5f7d4e 0 6px,transparent 6px 9px)}
body.x-embroidered-family-tree .orn{color:#5f7d4e}
body.x-embroidered-family-tree .door{background:${grainCSS(.14, .75)},repeating-linear-gradient(0deg,rgba(120,90,50,.05) 0 1px,transparent 1px 3px),#f1e7d3;box-shadow:inset 0 0 0 1px rgba(138,90,50,.35),inset 0 0 0 12px #f1e7d3,inset 0 0 0 14px rgba(181,82,59,.45)}
body.x-embroidered-family-tree .door.l{border-radius:6px 0 0 6px}body.x-embroidered-family-tree .door.r{border-radius:0 6px 6px 0}
body.x-embroidered-family-tree .btn{background:rgba(248,241,226,.92);color:#3b2c1e;border-color:rgba(138,90,50,.4)}body.x-embroidered-family-tree .btn.solid{background:#b5523b;color:#fbf1e4;border-color:#b5523b}`,

  draw(api) {
    /* the tree as cross-stitch cells: trunk from the bottom, branches curving out and up round the card, leaf clusters */
    const plan = () => cached(api, 'plan', () => {
      const W = api.W, H = api.H, C = api.CR, s = api.mobile ? 6 : 7, cols = Math.ceil(W / s), rows = Math.ceil(H / s), cells = new Map(), r = rng(31);
      const put = (x, y, col, ord, leaf) => { const i = Math.floor(x / s), j = Math.floor(y / s); if (i < 0 || j < 0 || i >= cols || j >= rows) return; const k = i + ',' + j, o = cells.get(k); if (!o || ord < o.ord) cells.set(k, { i, j, col, ord, leaf }); };
      const blob = (x, y, rad, col, ord, leaf) => { for (let dy = -rad; dy <= rad; dy += s * .9) for (let dx = -rad; dx <= rad; dx += s * .9) if (dx * dx + dy * dy <= rad * rad) put(x + dx, y + dy, col, ord + Math.hypot(dx, dy) / rad * .02, leaf); };
      const cx = C.x + C.w / 2, base = H + s, top = C.y + C.h * .55, tw = Math.max(s * 3, Math.min(W, C.w) * .075);
      /* roots and trunk */
      for (let y = base; y > top; y -= s * .5) { const k = (base - y) / (base - top), w = tw * (1.25 - k * .5) + Math.pow(1 - k, 6) * tw * 1.5; blob(cx + Math.sin(k * 3) * tw * .15, y, w / 2, '#5a3b22', k * .12, 0); }
      /* branches: each a quadratic curve to a point outside the card, with smaller twigs and leaves at the ends */
      const side = (W - C.w) / 2, wide = side > 150, ends = [];
      const gap = Math.max(s * 4, Math.min(side, C.y, H - C.y - C.h) * .5);
      if (wide) for (let i = 0; i < 6; i++) { const L = i % 2 ? 1 : -1, row = Math.floor(i / 2), y = C.y + C.h * (.12 + row * .3); ends.push([cx + L * (C.w / 2 + side * (.45 + r() * .25)), y, C.y + C.h * (.82 - row * .2)]); }
      else for (let i = 0; i < 6; i++) { const L = i % 2 ? 1 : -1, k = Math.floor(i / 2); ends.push([cx + L * C.w * (.12 + k * .17), Math.max(s * 3, C.y - gap * (.4 + r() * .6)), C.y + C.h * (.85 - k * .1)]); }
      ends.push([cx + (wide ? 0 : C.w * .02), C.y - gap * (wide ? 1.1 : .9), C.y + C.h * .6]);
      ends.forEach(([ex, ey, sy], b) => { const col = THREADS[b % THREADS.length], sx = cx, mx = wide ? sx + (ex - sx) * .35 : ex, my = wide ? sy - (sy - ey) * .1 : sy - (sy - ey) * .25, o0 = .12 + b * .015;
        let px = sx, py = sy;
        for (let t = 0; t <= 1; t += .004) { const x = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * mx + t * t * ex, y = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * my + t * t * ey; blob(x, y, Math.max(s * .55, tw * .3 * (1 - t * .75)), col, o0 + t * .45, 0);
          /* leaves along the outer part of the branch, alternating sides, on short stems */
          if (t > .3 && Math.floor(t / .045) !== Math.floor((t - .004) / .045)) { const dx = x - px, dy = y - py, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sd = (Math.floor(t / .045) % 2 ? 1 : -1), d = s * (2.2 + r() * 1.6), lx = x + nx * d * sd + dx / l * s, ly = y + ny * d * sd + dy / l * s;
            for (let q = 0; q <= 1; q += .2) put(x + (lx - x) * q, y + (ly - y) * q, col, o0 + t * .45 + .01, 0);
            blob(lx, ly, s * (1.3 + r() * .9) * (wide ? 1.15 : .9), col, o0 + t * .45 + .02, 1); }
          px = x; py = y; }
        /* twigs with leaf clusters at the end */
        const n = wide ? 6 : 4;
        for (let k = 0; k < n; k++) { const a = r() * TAU, d = (wide ? side * .2 : gap * .4) * (.6 + r() * .6), lx = ex + Math.cos(a) * d, ly = Math.max(s * 2, ey + Math.sin(a) * d * .7), o = o0 + .45 + k * .04;
          for (let t = 0; t <= 1; t += .05) put(ex + (lx - ex) * t, ey + (ly - ey) * t, col, o + t * .03, 0);
          const lr = s * (wide ? 2.8 : 2) * (.8 + r() * .5); blob(lx, ly, lr, col, o + .04, 1); }
        blob(ex, ey, s * (wide ? 2.6 : 1.9), col, o0 + .44, 1); });
      /* roots spreading along the bottom */
      for (let k = 0; k < 6; k++) { const L = k % 2 ? 1 : -1, len = tw * (2 + k * .9), y0 = H - s * (1 + k * .6);
        for (let q = 0; q <= 1; q += .02) put(cx + L * (tw * .5 + q * len), y0 + Math.sin(q * 3 + k) * s * 1.2 + q * s * 2, '#5a3b22', .02 + q * .08, 0); }
      const list = [...cells.values()].sort((a, b) => a.ord - b.ord), mx = list.length ? list[list.length - 1].ord : 1;
      list.forEach(c => { c.ord /= mx; c.sh = r(); });
      return { s, list };
    });
    /* the stitched layer is drawn incrementally: only new stitches each frame (redrawn from the start when scrolling back) */
    const layer = () => cached(api, 'stitch', () => { const d = Math.min(2, api.DPR || 1), [c, q] = canvas(api.W * d, api.H * d); q.scale(d, d); return { c, q, n: 0 }; });
    const stitch = (q, c, s) => { const x = c.i * s, y = c.j * s, p = s * .16, col = c.leaf ? (c.sh > .5 ? c.col : mixc(c.col, .25)) : c.col;
      q.lineCap = 'round'; q.lineWidth = s * .34;
      q.strokeStyle = 'rgba(40,25,10,.16)'; q.beginPath(); q.moveTo(x + p + .7, y + p + .9); q.lineTo(x + s - p + .7, y + s - p + .9); q.moveTo(x + s - p + .7, y + p + .9); q.lineTo(x + p + .7, y + s - p + .9); q.stroke();
      q.strokeStyle = mixc(col, -.18); q.beginPath(); q.moveTo(x + p, y + p); q.lineTo(x + s - p, y + s - p); q.stroke();
      q.strokeStyle = col; q.beginPath(); q.moveTo(x + s - p, y + p); q.lineTo(x + p, y + s - p); q.stroke();
      q.strokeStyle = 'rgba(255,250,235,.35)'; q.lineWidth = s * .09; q.beginPath(); q.moveTo(x + s - p - s * .05, y + p + s * .08); q.lineTo(x + p + s * .1, y + s - p - s * .12); q.stroke(); };
    const shade = {}, mixc = (h, k) => shade[h + k] || (shade[h + k] = (() => { const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; })());

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P;
      /* linen: a woven tile, with slow creases of light from the window at the top left */
      const lin = cached(api, 'linen', () => weave('#e6dcc6', 192, api.mobile ? 2 : 2.4, 8));
      fillTile(g, lin, 0, 0, W, H);
      const lt = cached(api, 'light', () => { const [w, h] = lowres(api, .25), n = noise(12); return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 3, 3), k = (1 - x * .5 - y * .4) * .5 + v * .4; return [255, 246, 228, Math.max(0, k) * 120]; }); });
      g.save(); g.globalCompositeOperation = 'soft-light'; g.drawImage(lt, 0, 0, W, H); g.restore();
      /* the hoop: a big ring of steamed beech round the work, its inner edge pressing the linen */
      const hx = C.x + C.w / 2, hy = C.y + C.h / 2, hr = Math.max(C.w, C.h) * .5 + Math.min(W, H) * .2;
      if ((W - C.w) / 2 > 150) {
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(hx, hy, hr + 22, 0, TAU); g.fillStyle = 'rgba(120,96,60,.16)'; g.fill('evenodd'); g.restore();
      const ring = (r, w, a, b) => { const gr = g.createRadialGradient(hx, hy, r - w / 2, hx, hy, r + w / 2); gr.addColorStop(0, a); gr.addColorStop(.5, b); gr.addColorStop(1, a); g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.arc(hx, hy, r, 0, TAU); g.stroke(); };
      g.save(); g.shadowColor = 'rgba(60,40,15,.35)'; g.shadowBlur = 18; g.shadowOffsetY = 6; ring(hr + 11, 20, '#a87a48', '#d9b07a'); g.restore();
      ring(hr + 11, 20, '#a87a48', '#e2bd88'); ring(hr + 11, 2, 'rgba(90,60,30,.4)', 'rgba(90,60,30,.4)');
      g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hy, hr + 2, Math.PI * 1.05, Math.PI * 1.7); g.stroke(); }
      /* the stitches, up to how far the invitation has come */
      const pl = plan(), L = layer(), want = Math.floor(pl.list.length * smooth(0, .92, P));
      if (want < L.n) { L.q.clearRect(0, 0, W, H); L.n = 0; }
      for (; L.n < want; L.n++) stitch(L.q, pl.list[L.n], pl.s);
      g.drawImage(L.c, 0, 0, W, H);
      /* the needle and its thread at the newest stitch */
      if (want > 0 && want < pl.list.length) { const c = pl.list[want - 1], s = pl.s, nx = c.i * s + s, ny = c.j * s, a = -.9 + Math.sin(t * 1.3) * .08, ln = s * 9;
        g.save(); g.strokeStyle = c.col; g.lineWidth = 1.2; g.beginPath(); g.moveTo(nx, ny); g.bezierCurveTo(nx + 30, ny - 50, nx + 70 + Math.sin(t) * 8, ny - 10, nx + Math.cos(a) * ln, ny + Math.sin(a) * ln); g.stroke();
        g.translate(nx, ny); g.rotate(a); g.shadowColor = 'rgba(40,30,20,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 3;
        const st = g.createLinearGradient(0, -2, 0, 2); st.addColorStop(0, '#f4f4f2'); st.addColorStop(.5, '#9a9ca0'); st.addColorStop(1, '#55585e'); g.fillStyle = st;
        g.beginPath(); g.moveTo(-2, 0); g.lineTo(ln * .2, -1.6); g.lineTo(ln, -1.1); g.lineTo(ln, 1.1); g.lineTo(ln * .2, 1.6); g.closePath(); g.fill(); g.restore(); }
      glow(g, W * .15, H * .05, Math.max(W, H) * .6, '#fff1d6', .12, 'soft-light');
      vignette(api, .32, '70,50,25', .45); grain(api, .05, t);
    };
  }
};
