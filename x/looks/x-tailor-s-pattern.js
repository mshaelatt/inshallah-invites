/* Tailor's Pattern (Fashion Trunk Show): a cutting table spread with charcoal wool suiting and, over it, crinkled
   tissue pattern paper. Through the invitation the pattern pieces are printed out line by line: the cutting line,
   the dashed seam allowance, darts, notches, grain-line arrows and tracing dots. A tracing wheel runs along a dart
   leaving its row of pricks, glass-headed pins are pushed in one by one, and a cloth tape measure lies curled
   along the edge. The card is a heavy pattern envelope. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, grain, vignette, at, prog, smooth, weave, fillTile, shadow } from '../lib.js';

/* the pieces, in a 0..1 box: [outline points (curves as many points)], darts, grain line, notches, label */
const curve = (a, b, c, n = 10) => Array.from({ length: n }, (_, i) => { const t = (i + 1) / n, m = 1 - t; return [m * m * a[0] + 2 * m * t * b[0] + t * t * c[0], m * m * a[1] + 2 * m * t * b[1] + t * t * c[1]]; });
const PIECES = [
  { pts: [[.15, .08], ...curve([.15, .08], [.32, .2], [.45, .1]), [.85, .18], ...curve([.85, .18], [.78, .4], [.9, .55]), [.88, .95], [.12, .95]],
    darts: [[[.38, .95], [.44, .62], [.5, .95]], [[.9, .62], [.66, .6], [.89, .7]]], grain: [[.25, .3], [.25, .82]], notches: [[.15, .4], [.89, .8]], label: ['FRONT BODICE', 'CUT 2 · SELF'] },
  { pts: [[.1, .1], [.6, .1], ...curve([.6, .1], [.68, .3], [.9, .36]), [.92, .92], [.1, .92]],
    darts: [[[.4, .92], [.46, .55], [.52, .92]]], grain: [[.72, .45], [.72, .85]], notches: [[.1, .5], [.92, .6]], label: ['BACK', 'PLACE ON FOLD'] },
  { pts: [[.12, .1], ...curve([.12, .1], [.5, -.12], [.88, .1]), [.82, .92], [.18, .92]], darts: [], grain: [[.5, .25], [.5, .8]], notches: [[.3, .05], [.7, .05]], label: ['SLEEVE', 'CUT 2'] }
];

export default {
  name: 'Tailor’s Pattern', theme: '#2e3138',
  fn: "'DM Serif Display',Georgia,serif", ft: "'DM Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#2e3138', '#3b3f47', '#e9dcc0'],
  demo: { groom: { name: 'The Monsoon Collection', short: 'Monsoon', parents: 'a trunk show by Al Noor Fashions' }, solo: true, event: { label: 'Trunk show' },
    bismillah: false, arabic: false, ending: 'Made to measure.', blessing: { show: false },
    intro: { line1: 'A new collection, made by hand', line2: 'You are invited to the trunk show of' }, closing: { english: 'Pieces can be ordered and fitted on the evening.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,wght@0,400;0,500;0,700;1,400&family=DM+Mono:wght@400;500&display=swap');
body.x-tailor-s-pattern{--bg:#2e3138;--ink:#1d1c1a;--soft:#6a6052;--name:#1d1c1a;--acc:#b4322a;--door:#efe4cc;--seal:#b4322a;--seal2:#d2463c;--sealInk:#fff4e4;--uiSoft:#efe4cc;
 --mk:linear-gradient(90deg,#b4322a,#d2463c)}
body.x-tailor-s-pattern #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(172deg,#f6eedb,#eadfc5);
 box-shadow:0 2px 3px rgba(0,0,0,.25),0 24px 60px rgba(0,0,0,.45)}
body.x-tailor-s-pattern #card:after{content:"";position:absolute;inset:16px;border:1.4px dashed rgba(180,50,42,.65);pointer-events:none}
body.x-tailor-s-pattern .nm{font-weight:400;line-height:1.04;font-size:calc(clamp(28px,9.4cqw,56px)*var(--fs,1))}
body.x-tailor-s-pattern .amp{font-style:italic;color:var(--acc)}
body.x-tailor-s-pattern .k{font-family:'DM Mono',monospace;font-weight:500;letter-spacing:.16em;color:var(--acc)}
body.x-tailor-s-pattern .day{font-family:'DM Serif Display',serif}
body.x-tailor-s-pattern .tm,body.x-tailor-s-pattern .vn{font-family:'DM Serif Display',serif}
body.x-tailor-s-pattern .l1,body.x-tailor-s-pattern .en,body.x-tailor-s-pattern .msg{font-style:italic}
body.x-tailor-s-pattern .rule{height:0;border-top:1.4px dashed #1d1c1a;background:none}
body.x-tailor-s-pattern .orn{color:var(--acc)}
body.x-tailor-s-pattern .door{background:linear-gradient(170deg,#f3e9d2,#e6d9bc);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
body.x-tailor-s-pattern #seal{font-family:'DM Serif Display',serif}
body.x-tailor-s-pattern .btn{background:#f6eedb;color:#1d1c1a;border-color:rgba(0,0,0,.15)}body.x-tailor-s-pattern .btn.solid{background:#1d1c1a;color:#f6eedb;border-color:#1d1c1a}`,

  draw(api) {
    const wool = () => cached(api, 'wool', () => weave('#3c4048', 192, 2, 6));
    /* tissue: translucent, with crinkles caught in the light */
    const tissue = () => cached(api, 'tissue', () => { const [w, h] = lowres(api, .5), n = noise(17), n2 = noise(4);
      return field(w, h, (x, y) => { const c = fbm(n, x * 5, y * 5, 5), r = Math.abs(Math.sin((c * 7 + fbm(n2, x * 2, y * 2, 3) * 4) * Math.PI)), cr = Math.pow(1 - r, 22) * .35;
        const k = .9 + (c - .5) * .12 + cr * .12 - Math.pow(r, 30) * .05; return [235 * k, 222 * k, 192 * k, 222]; }); });
    /* the zones beside the card where the pieces lie */
    const zones = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600;
      if (mob) return [{ x: 10, y: 6, w: W * .55, h: C.y - 8 }, { x: W * .5, y: 4, w: W * .48, h: C.y - 6 }, { x: 14, y: C.y + C.h + 6, w: W - 28, h: H - C.y - C.h - 10 }];
      const lw = C.x - 40, rw = W - C.x - C.w - 40; return [{ x: 24, y: H * .06, w: lw, h: H * .55 }, { x: C.x + C.w + 16, y: H * .1, w: rw, h: H * .5 }, { x: C.x + C.w + 20, y: H * .6, w: rw * .9, h: H * .34 }]; };
    /* a path drawn up to fraction f of its length */
    const partial = (g, pts, f, close) => { const P = close ? [...pts, pts[0]] : pts; let L = 0; const seg = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
      let left = L * f; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length && left > 0; i++) { const d = seg[i - 1], q = Math.min(1, left / d); g.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * q, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * q); left -= d; } };
    const ORDER = ['invite', 'couple', 'date', 'time', 'venue', 'verse'];

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = W < 600, T = at(api, u), P = T.P;
      fillTile(g, wool(), 0, 0, W, H);
      const lt = g.createRadialGradient(W * .3, H * .1, 0, W * .4, H * .4, Math.hypot(W, H)); lt.addColorStop(0, 'rgba(255,240,215,.12)'); lt.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      /* the tissue sheet with a soft edge shadow on the wool */
      const m = mob ? 4 : 16; shadow(g, q => { q.fillStyle = 'rgba(235,222,192,.9)'; q.fillRect(m, m, W - m * 2, H - m * 2); }, 14, 4, .35); g.drawImage(tissue(), m, m, W - m * 2, H - m * 2);
      /* the pattern pieces print out as the invitation goes on */
      const Z = zones(), lw = mob ? 1.1 : 1.6, fs = mob ? 7 : 11;
      PIECES.forEach((pc, i) => { const z = Z[i]; if (z.w < 30 || z.h < 30) return; const mp = ([x, y]) => [z.x + x * z.w, z.y + y * z.h], pts = pc.pts.map(mp);
        const f = smooth(0, 1, (P - .04 - i * .08) / .3); if (f <= 0) return;
        /* seam allowance, dashed red, just outside */
        const cxz = z.x + z.w / 2, cyz = z.y + z.h / 2, out = pts.map(([x, y]) => [x + (x - cxz) * .05, y + (y - cyz) * .05]);
        g.setLineDash([6, 4]); g.strokeStyle = 'rgba(176,44,36,.8)'; g.lineWidth = lw * .8; partial(g, out, f, true); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(25,22,20,.88)'; g.lineWidth = lw; partial(g, pts, f, true); g.stroke();
        const f2 = smooth(.4, 1, f); if (f2 <= 0) return; g.globalAlpha = f2;
        pc.darts.forEach(d => { const q = d.map(mp); g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.lineTo(...q[2]); g.stroke(); g.fillStyle = 'rgba(25,22,20,.85)'; for (const p of q) { g.beginPath(); g.arc(p[0], p[1], lw * 1.4, 0, TAU); g.fill(); } });
        const [a, b] = pc.grain.map(mp); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); for (const [p, s] of [[a, 1], [b, -1]]) { g.beginPath(); g.moveTo(p[0] - 5, p[1] + s * 9); g.lineTo(p[0], p[1]); g.lineTo(p[0] + 5, p[1] + s * 9); g.stroke(); }
        pc.notches.map(mp).forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - cxz) * .06 - 3, y + (y - cyz) * .06); g.lineTo(x + (x - cxz) * .06 + 3, y + (y - cyz) * .06); g.closePath(); g.fillStyle = 'rgba(25,22,20,.85)'; g.fill(); });
        g.fillStyle = 'rgba(25,22,20,.85)'; g.font = `500 ${fs}px 'DM Mono',monospace`; const lx = (a[0] + b[0]) / 2 + 8, ly = (a[1] + b[1]) / 2;
        g.save(); g.translate(lx, ly); g.rotate(-Math.PI / 2 * (mob ? 0 : 1)); g.fillText(pc.label[0], mob ? 0 : -fs * 4, 0); g.fillStyle = 'rgba(176,44,36,.9)'; g.fillText(pc.label[1], mob ? 0 : -fs * 4, fs * 1.4); g.restore();
        g.globalAlpha = 1; });
      /* the tracing wheel runs down a dart, leaving pricks */
      { const z = Z[0], d = PIECES[0].darts[0].map(([x, y]) => [z.x + x * z.w, z.y + y * z.h]), s = api.seg('date'), e = api.seg('venue'), f = s && e ? smooth(0, 1, (T.raw - s.a) / (e.a + e.n - s.a)) : 0;
        if (f > 0 && z.w > 30) { const path = [d[0], d[1], d[2]]; let L = Math.hypot(d[1][0] - d[0][0], d[1][1] - d[0][1]) + Math.hypot(d[2][0] - d[1][0], d[2][1] - d[1][1]), step = mob ? 4 : 6, n = Math.floor(L * f / step), pos = null;
          g.fillStyle = 'rgba(30,26,22,.8)'; for (let i = 0; i <= n; i++) { let l = i * step, a = path[0], b = path[1]; const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > l1) { l -= l1; a = path[1]; b = path[2]; }
            const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.min(1, l / L2); pos = [a[0] + (b[0] - a[0]) * q - 6, a[1] + (b[1] - a[1]) * q]; g.fillRect(pos[0] - .8, pos[1] - .8, 1.6, 1.6); }
          if (pos && f < 1) { const r = mob ? 7 : 12, ang = n * .5; g.save(); g.translate(pos[0], pos[1]); shadow(g, q => { q.fillStyle = '#c9ccd2'; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); }, 6, 3, .4);
            g.strokeStyle = '#7d828a'; g.lineWidth = 1; for (let i = 0; i < 16; i++) { const a = ang + i * TAU / 16; g.beginPath(); g.moveTo(Math.cos(a) * r * .7, Math.sin(a) * r * .7); g.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15); g.stroke(); }
            g.fillStyle = '#eef0f3'; g.beginPath(); g.arc(-r * .2, -r * .2, r * .35, 0, TAU); g.fill();
            g.rotate(-.9); const hg = g.createLinearGradient(0, -r * .4, 0, r * .4); hg.addColorStop(0, '#c88d52'); hg.addColorStop(1, '#7a4a22'); g.fillStyle = '#9aa0a8'; g.fillRect(0, -r * .15, r * 1.5, r * .3);
            g.fillStyle = hg; g.beginPath(); g.roundRect(r * 1.4, -r * .4, r * 3.4, r * .8, r * .4); g.fill(); g.restore(); } } }
      /* glass-headed pins, one per part */
      const pr = rng(5), pinCols = ['#c0392b', '#f2c94c', '#2d6cdf', '#ffffff', '#27ae60', '#e67e22'];
      ORDER.forEach((k, i) => { const z = Z[i % Z.length], x = z.x + z.w * (.2 + pr() * .6), y = z.y + z.h * (.15 + pr() * .7), a = pr() * TAU, f = smooth(0, 1, prog(api, u, k, .3, .5)); if (f <= 0 || z.w < 30) return;
        const L = (mob ? 16 : 26) * f, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 3, y + 3); g.lineTo(ex + 3, ey + 3); g.stroke();
        g.strokeStyle = '#d6d9de'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
        const hr = mob ? 3.2 : 4.5, hgd = g.createRadialGradient(x - hr * .4, y - hr * .4, 0, x, y, hr); hgd.addColorStop(0, '#ffffff'); hgd.addColorStop(.35, pinCols[i]); hgd.addColorStop(1, 'rgba(0,0,0,.6)');
        g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 2.5, y + 3, hr, 0, TAU); g.fill(); g.fillStyle = hgd; g.beginPath(); g.arc(x, y, hr, 0, TAU); g.fill(); });
      /* the tape measure along the bottom edge */
      { const y0 = mob ? H - 14 : H - 34, amp = mob ? 4 : 10, tw = mob ? 9 : 16; g.save(); shadow(g, q => { q.beginPath(); for (let x = -10; x <= W + 10; x += 8) { const y = y0 + Math.sin(x * .006 + 1) * amp; x < 0 ? q.moveTo(x, y) : q.lineTo(x, y); } q.strokeStyle = '#efd27a'; q.lineWidth = tw; q.stroke(); }, 6, 3, .35);
        g.strokeStyle = 'rgba(40,30,10,.8)'; g.lineWidth = 1; g.fillStyle = 'rgba(40,30,10,.85)'; g.font = `500 ${mob ? 6 : 8}px 'DM Mono',monospace`;
        for (let i = 0, x = 6; x < W; x += mob ? 6 : 9, i++) { const y = y0 + Math.sin(x * .006 + 1) * amp - tw / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + (i % 10 === 0 ? tw * .55 : i % 5 === 0 ? tw * .4 : tw * .25)); g.stroke(); if (i % 10 === 0 && !mob) g.fillText(String(i / 10 + 1), x + 2, y + tw * .85); }
        g.restore(); }
      vignette(api, .4, '10,10,14', .45); grain(api, .04, t);
    };
  }
};
