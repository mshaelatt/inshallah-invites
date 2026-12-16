/* Pearl Curtain: an embroidered garden on ivory linen, behind a curtain of hanging pearl strands with little
   champagne bugle beads and crystals between the pearls. The card itself is closed by two panels of pearls. As it
   opens the strands sweep apart to both sides and are cinched there with blush silk bows, then keep swaying as the
   frame of the whole invitation. The garden is stitched: satin-stitch leaves, spiral roses, French-knot lavender. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, motes, at, smooth, weave, fillTile, grainCSS } from '../lib.js';

export default {
  name: 'Pearl Curtain', theme: '#f3eee3',
  fn: "'Pinyon Script','Great Vibes',cursive", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#e6dfcf', '#f3eee3', '#ffffff'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@400;500&display=swap');
body.x-pearl-curtain{--bg:#f3eee3;--ink:#4b5a35;--soft:#6f735f;--name:#4b5a35;--acc:#a88f57;--door:#f6f1e7;--seal:#e6c3b4;--seal2:#f6e1d8;--sealInk:#6d4a3c;--uiSoft:#4b5a35;
 --mk:linear-gradient(110deg,#a88f57,#e6d2a0 45%,#a88f57)}
body.x-pearl-curtain #card{width:min(80vw,400px);height:min(66svh,600px)}
@media(max-width:600px){body.x-pearl-curtain #card{width:min(78vw,380px);height:min(64svh,560px)}}
body.x-pearl-curtain #card:before{content:"";position:absolute;inset:0;border-radius:200px 200px 14px 14px/120px 120px 14px 14px;background:${grainCSS(.12, 1.2)},linear-gradient(175deg,#fbf8f1,#f3ede0);
 box-shadow:inset 0 0 0 9px rgba(0,0,0,0),inset 0 0 0 10px rgba(168,143,87,.55),inset 0 0 0 14px rgba(0,0,0,0),inset 0 0 0 14.6px rgba(168,143,87,.3),0 2px 2px rgba(80,60,20,.06),0 24px 50px rgba(90,80,40,.22)}
body.x-pearl-curtain #card .sc{padding:14cqh 11cqw 9cqh}
body.x-pearl-curtain .door{background:radial-gradient(circle at 42% 38%,#ffffff 0 14%,#f4ede2 32%,#dccfb8 56%,rgba(205,191,166,0) 62%) 0 0/16px 15px,
 linear-gradient(90deg,transparent 7.5px,rgba(168,143,87,.35) 7.5px 8.5px,transparent 8.5px) 0 0/16px 100%,rgba(246,241,231,.9);
 box-shadow:inset 0 0 0 1px rgba(168,143,87,.5),0 18px 40px rgba(90,80,40,.22)}
body.x-pearl-curtain .door.l{border-radius:200px 0 0 14px/120px 0 0 14px}body.x-pearl-curtain .door.r{border-radius:0 200px 14px 0/0 120px 14px 0}
body.x-pearl-curtain .door .dk{opacity:0}
body.x-pearl-curtain .k{font-family:'Montserrat',sans-serif;font-weight:500;letter-spacing:.28em;color:var(--acc)}
body.x-pearl-curtain .nm{color:var(--name);font-weight:400;line-height:1.05}
body.x-pearl-curtain .l1,body.x-pearl-curtain .en,body.x-pearl-curtain .msg,body.x-pearl-curtain .par,body.x-pearl-curtain .pl{color:var(--soft)}
body.x-pearl-curtain .day{font-family:'Cormorant Garamond',serif;font-weight:500;color:var(--ink)}
body.x-pearl-curtain .tm,body.x-pearl-curtain .vn{font-family:'Cormorant Garamond',serif;font-weight:600;color:var(--ink)}
body.x-pearl-curtain .rule{height:1px;background:linear-gradient(90deg,transparent,#a88f57,transparent)}
body.x-pearl-curtain .orn{color:var(--acc)}
body.x-pearl-curtain .btn{background:#fbf8f1;color:#4b5a35;border-color:rgba(168,143,87,.45)}body.x-pearl-curtain .btn.solid{background:#556b3a;border-color:#556b3a;color:#fbf6e8}`,

  draw(api) {
    /* bead sprites, made once: a pearl, a champagne bugle bead, a crystal */
    const sprites = () => cached(api, 'beads', () => { const S = 48, mk = f => { const [c, q] = canvas(S, S); q.translate(S / 2, S / 2); f(q); return c; };
      const pearl = mk(q => { const g = q.createRadialGradient(-6, -7, 1, 0, 0, 20); g.addColorStop(0, '#ffffff'); g.addColorStop(.25, '#fbf6ee'); g.addColorStop(.6, '#e8dcc8'); g.addColorStop(.9, '#c9b79a'); g.addColorStop(1, '#b8a383'); q.fillStyle = g; q.beginPath(); q.arc(0, 0, 20, 0, TAU); q.fill();
        const r = q.createRadialGradient(6, 8, 2, 4, 6, 14); r.addColorStop(0, 'rgba(240,214,205,.55)'); r.addColorStop(1, 'rgba(240,214,205,0)'); q.fillStyle = r; q.fill(); q.fillStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.ellipse(-7, -8, 5, 3.4, -.6, 0, TAU); q.fill(); });
      const bugle = mk(q => { const g = q.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#8a6c3a'); g.addColorStop(.35, '#f3dfae'); g.addColorStop(.6, '#c8a463'); g.addColorStop(1, '#7a5c2c'); q.fillStyle = g; q.beginPath(); q.roundRect(-7, -20, 14, 40, 6); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(-3, -17, 2.5, 34); });
      const crystal = mk(q => { q.beginPath(); q.moveTo(0, -20); q.lineTo(15, 0); q.lineTo(0, 20); q.lineTo(-15, 0); q.closePath(); const g = q.createLinearGradient(-15, -20, 15, 20); g.addColorStop(0, '#ffffff'); g.addColorStop(.4, '#e3ecf2'); g.addColorStop(.6, '#f6e1d8'); g.addColorStop(1, '#bfc9d6'); q.fillStyle = g; q.fill();
        q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(-15, 0); q.lineTo(15, 0); q.moveTo(0, -20); q.lineTo(0, 20); q.stroke(); });
      return { pearl, bugle, crystal }; });
    /* the embroidered garden, stitched once into the linen for this screen */
    const garden = () => cached(api, 'garden', () => { const W = api.W, H = api.H, C = api.CR, [c, q] = canvas(W * Math.min(2, api.DPR), H * Math.min(2, api.DPR)), r = rng(23), k = c.width / W; q.scale(k, k);
      fillTile(q, weave('#f1ebdd', 256, 2, 6), 0, 0, W, H); const sh = q.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.hypot(W, H) * .6); sh.addColorStop(0, 'rgba(255,253,246,.4)'); sh.addColorStop(1, 'rgba(150,130,90,.18)'); q.fillStyle = sh; q.fillRect(0, 0, W, H);
      const U = Math.max(Math.min(W, H) / 560, .75);
      /* one stitch: a short thread with its shadow and a highlight */
      const st = (x1, y1, x2, y2, col, w = 1.6) => { q.lineCap = 'round'; q.strokeStyle = 'rgba(70,60,30,.28)'; q.lineWidth = w + .6; q.beginPath(); q.moveTo(x1 + .6, y1 + .9); q.lineTo(x2 + .6, y2 + .9); q.stroke();
        q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(x1, y1); q.lineTo(x2, y2); q.stroke(); q.strokeStyle = 'rgba(255,255,255,.35)'; q.lineWidth = w * .35; q.beginPath(); q.moveTo(x1, y1 - w * .2); q.lineTo(x2, y2 - w * .2); q.stroke(); };
      const stem = (pts, col) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (5 * U)); for (let j = 0; j < n; j++) { const f0 = j / n, f1 = (j + .8) / n; st(a[0] + (b[0] - a[0]) * f0, a[1] + (b[1] - a[1]) * f0, a[0] + (b[0] - a[0]) * f1, a[1] + (b[1] - a[1]) * f1, col, 1.8 * U); } } };
      const leaf = (x, y, L, ang, col) => { const n = Math.round(L / (1.6 * U)); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI) * L * .28, cx = x + Math.cos(ang) * L * t, cy = y + Math.sin(ang) * L * t, nx = -Math.sin(ang), ny = Math.cos(ang);
          st(cx + nx * w, cy + ny * w, cx + Math.cos(ang) * L * .06, cy + Math.sin(ang) * L * .06, i % 2 ? col : mixc(col), 1.3 * U); st(cx - nx * w, cy - ny * w, cx + Math.cos(ang) * L * .06, cy + Math.sin(ang) * L * .06, i % 2 ? mixc(col) : col, 1.3 * U); } };
      const mixc = c => c === '#7d8f5a' ? '#93a46c' : c === '#667a47' ? '#7a8d58' : '#a3b27c';
      const rose = (x, y, R, cols) => { for (let i = 0; i < 70; i++) { const t = i / 70, a = t * TAU * 4.2, rr = R * (.12 + t * .88), a2 = a + .9; st(x + Math.cos(a) * rr, y + Math.sin(a) * rr * .9, x + Math.cos(a2) * rr * .92, y + Math.sin(a2) * rr * .82, cols[Math.floor(t * cols.length)] || cols[0], 2.2 * U); } };
      const knots = (x, y, h, col) => { for (let i = 0; i < 16; i++) { const t = i / 16, px = x + Math.sin(t * 9) * 2 * U + (r() - .5) * 4 * U, py = y - t * h; q.fillStyle = 'rgba(70,60,30,.3)'; q.beginPath(); q.arc(px + .6, py + .8, 2.1 * U, 0, TAU); q.fill(); const g = q.createRadialGradient(px - .6, py - .6, .2, px, py, 2.2 * U); g.addColorStop(0, '#d9cdf0'); g.addColorStop(1, col); q.fillStyle = g; q.beginPath(); q.arc(px, py, 2 * U, 0, TAU); q.fill(); } };
      const blooms = (x, y, col) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; leafless(x + Math.cos(a) * 3 * U, y + Math.sin(a) * 3 * U, a, col); } q.fillStyle = '#e8c76a'; q.beginPath(); q.arc(x, y, 1.6 * U, 0, TAU); q.fill(); };
      const leafless = (x, y, a, col) => { for (let j = 0; j < 3; j++) st(x, y, x + Math.cos(a + (j - 1) * .3) * 4 * U, y + Math.sin(a + (j - 1) * .3) * 4 * U, col, 1.4 * U); };
      /* sprays of roses and greenery climbing in from the corners and along the foot */
      const spray = (x0, y0, dir, up, scale) => { const L = 220 * U * scale, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([x0 + dir * (Math.sin(t * 2.2) * L * .35 + t * L * .2), y0 - up * t * L]); } stem(pts, '#6d7d4c');
        for (let i = 1; i < 8; i++) { const [x, y] = pts[i]; leaf(x, y, (26 + r() * 16) * U * scale, (dir > 0 ? -.4 : Math.PI + .4) + (r() - .5) * 1.2 - up * .6, ['#7d8f5a', '#667a47', '#8c9c68'][i % 3]); }
        const [rx, ry] = pts[8]; rose(rx, ry, 16 * U * scale, ['#8c4a46', '#c9827a', '#e6c3b4', '#f3ddd4']); rose(pts[5][0] + dir * 22 * U, pts[5][1], 11 * U * scale, ['#b5675f', '#e6c3b4', '#f6e6de']);
        knots(pts[3][0] - dir * 18 * U, pts[3][1] + 10 * U, 40 * U * scale, '#9d8cc8'); blooms(pts[6][0] - dir * 16 * U, pts[6][1] - 8 * U, '#9fb6d6'); blooms(pts[2][0] + dir * 24 * U, pts[2][1] - 4 * U, '#f3ece0'); };
      spray(W * .04, H * 1.02, 1, 1, 1.3); spray(W * .96, H * 1.02, -1, 1, 1.3); spray(W * .2, H * 1.04, 1, 1, .8); spray(W * .8, H * 1.04, -1, 1, .8); spray(W * .02, H * .55, 1, .7, .8); spray(W * .98, H * .5, -1, .7, .8);
      for (let i = 0; i < 18; i++) { const x = r() * W, y = H * (.2 + r() * .7); if (x > C.x - 20 && x < C.x + C.w + 20) continue; blooms(x, y, r() < .5 ? '#f3ece0' : '#e6c3b4'); }
      return c; });
    /* the silk bow at each tie-back */
    const bow = (g, x, y, s, side, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(side * s, s); g.globalAlpha = a; g.shadowColor = 'rgba(80,60,30,.25)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
      const silk = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#d9a99a'); q.addColorStop(.4, '#f6e1d8'); q.addColorStop(.7, '#e6c3b4'); q.addColorStop(1, '#c99484'); return q; };
      g.fillStyle = silk(-30, -10, 0, 10); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-26, -24, -40, -4, -30, 8); g.bezierCurveTo(-22, 14, -8, 6, 0, 0); g.fill();
      g.fillStyle = silk(0, -10, 30, 10); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(26, -24, 40, -4, 30, 8); g.bezierCurveTo(22, 14, 8, 6, 0, 0); g.fill();
      g.fillStyle = silk(-10, 0, 10, 40); g.beginPath(); g.moveTo(-3, 2); g.bezierCurveTo(-10, 18, -14, 30, -18, 44); g.lineTo(-8, 40); g.bezierCurveTo(-5, 26, -2, 14, 2, 3); g.fill(); g.beginPath(); g.moveTo(3, 2); g.bezierCurveTo(8, 18, 14, 30, 16, 46); g.lineTo(6, 42); g.bezierCurveTo(5, 28, 3, 14, -1, 3); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = silk(-6, -6, 6, 6); g.beginPath(); g.ellipse(0, 1, 6, 7, 0, 0, TAU); g.fill(); g.restore(); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), B = sprites(), mob = api.mobile;
      g.drawImage(garden(), 0, 0, W, H);
      /* how far the curtain has been drawn back and tied */
      const o = smooth(2.6, 8, T.raw), tie = smooth(6, 9, T.raw);
      const gap = Math.max(12, W / (mob ? 15 : 28)), N = Math.ceil(W / gap) + 1, bead = Math.min(17, gap * .72), step = bead * .96, M = Math.ceil(H * 1.05 / step);
      const tieY = H * .62, sideX = s => s < 0 ? Math.max(18, (C.x) * .5) : W - Math.max(18, (W - C.x - C.w) * .5);
      const ties = { '-1': [0, 0, 0], '1': [0, 0, 0] };
      for (let i = 0; i < N; i++) { const x0 = i * gap + (gap * .5) - (N * gap - W) / 2, side = x0 < W / 2 ? -1 : 1, rel = Math.abs(x0 - W / 2) / (W / 2), tx = sideX(side) + side * (1 - rel) * gap * .15 - side * rel * gap * .2, sw = Math.sin(t * .7 + i * .37) * 3 + Math.sin(t * 1.3 + i) * 1.4;
        g.save(); const PTS = [];
        for (let j = 0; j < M; j++) { const s = j / M, y0 = -bead + j * step;
          /* closed: straight down; open: swept along a curve to the tie point, then falling below it */
          let x = x0 + sw * s * 2, y = y0;
          if (o > 0) { const ts = tieY / (H * 1.05); let ox, oy; if (s < ts) { const f = s / ts, cxp = x0 + (tx - x0) * .2; ox = (1 - f) * (1 - f) * x0 + 2 * (1 - f) * f * cxp + f * f * tx; oy = f * tieY * (1 - .06 * Math.sin(f * Math.PI)); }
            else { const f = (s - ts) / (1 - ts); ox = tx + side * f * gap * (1.5 + rel * 2) * (1 - tie * .4) + sw * f * 3; oy = tieY + f * (H * 1.05 - tieY) * (1 - .18 * o); }
            const e = o * (1 - .0) ; x = x + (ox - x) * e; y = y + (oy - y) * e; }
          if (j === Math.floor(M * tieY / (H * 1.05)) && o > .5) { const T2 = ties[side]; T2[0] += x; T2[1] += y; T2[2]++; }
          const kind = (j % 9 === 4) ? 'crystal' : (j % 3 === 1 ? 'bugle' : 'pearl'), z = kind === 'pearl' ? bead : bead * .8;
          PTS.push([x, y, kind, z]); }
        /* the thread, the beads' soft shadow on the linen, then the beads */
        g.strokeStyle = 'rgba(168,143,87,.45)'; g.lineWidth = 1; g.beginPath(); PTS.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        g.fillStyle = 'rgba(90,70,30,.16)'; for (const [x, y, , z] of PTS) { g.beginPath(); g.ellipse(x + z * .18, y + z * .32, z * .5, z * .42, 0, 0, TAU); g.fill(); }
        for (const [x, y, kind, z] of PTS) g.drawImage(B[kind], x - z / 2, y - z / 2, z, kind === 'bugle' ? z * 1.1 : z);
        g.restore(); }
      /* the bows, riding the knots */
      for (const side of [-1, 1]) { const T2 = ties[side]; if (T2[2]) bow(g, T2[0] / T2[2], T2[1] / T2[2], (mob ? 1 : 1.7) * (.7 + .3 * tie), side, tie); }
      glow(g, W * .5, H * .3, Math.max(W, H) * .5, '#fff8e8', .2, 'source-over');
      motes(api, t, mob ? 16 : 30, '#fff3d6', 5, .4);
      vignette(api, .16, '90,80,40', .45); grain(api, .03, t);
    };
  }
};
