/* Threshold Kolam (Grihapravesh): a terracotta doorway on a red-oxide floor washed for the day. A dot grid of rice
   flour is laid out round the door, then the kolam draws itself line by line from the threshold outwards, in the
   soft, grainy white of real rice flour. Two clay diyas burn at the step. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Threshold Kolam', theme: '#8a2d1a',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Mukta','Helvetica Neue',Arial,sans-serif",
  vcol: ['#5e1d10', '#8a2d1a', '#d98c5f'],
  demo: { groom: { name: 'The Menon family', short: 'Menons', parents: 'at our new home' }, solo: true, event: { label: 'Grihapravesh' },
    bismillah: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha', arabic: false, ending: 'Shubh Griha Pravesh', intro: { line1: 'With the blessings of the Almighty', line2: 'We invite you to the housewarming of' },
    blessing: { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka' },
    closing: { english: 'Come and bless our new home with your presence.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,500&family=Mukta:wght@400;500&family=Tiro+Devanagari+Hindi&display=swap');
body.x-threshold-kolam{--bg:#8a2d1a;--ink:#3d160c;--soft:#6e3420;--name:#8a2d1a;--acc:#b5552b;--door:#fbf1e1;--seal:#b5552b;--seal2:#e07a45;--sealInk:#fbf1e1;--uiSoft:#fbf1e1;
 --mk:linear-gradient(160deg,#8a2d1a,#d0713e 45%,#8a2d1a 70%,#e8a066);--ar:'Tiro Devanagari Hindi','Amiri',serif}
body.x-threshold-kolam #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:${grainCSS(.16, 1.1)},linear-gradient(175deg,#fdf6ea,#f6e8d2);box-shadow:inset 0 0 0 1px rgba(181,85,43,.4),inset 0 0 0 7px #fdf6ea,inset 0 0 0 8px rgba(181,85,43,.3),0 6px 16px rgba(40,10,0,.3)}
body.x-threshold-kolam .nm{font-weight:700;line-height:1.05}
body.x-threshold-kolam .amp{font-style:italic;color:#b5552b}
body.x-threshold-kolam .k{font-family:'Mukta',sans-serif;font-weight:500;letter-spacing:.28em;color:var(--acc);font-size:calc(clamp(10px,2.5cqw,13px)*var(--fs,1))}
body.x-threshold-kolam .day,body.x-threshold-kolam .tm,body.x-threshold-kolam .vn{font-family:'Cormorant Garamond',serif;font-weight:700}
body.x-threshold-kolam .rule{background:radial-gradient(circle,#b5552b 0 1.6px,transparent 2px) 0 50%/9px 4px repeat-x;height:4px}
body.x-threshold-kolam .door{background:${grainCSS(.16, 1.1)},#fbf1e1;box-shadow:inset 0 0 0 1px rgba(181,85,43,.4),0 6px 16px rgba(40,10,0,.3)}
body.x-threshold-kolam .btn{background:rgba(251,241,225,.95);color:#3d160c}body.x-threshold-kolam .btn.solid{background:#8a2d1a;border-color:#8a2d1a;color:#fbf1e1}`,

  draw(api) {
    /* red-oxide: deep red with darker clouds, wax sheen and a few hairline cracks */
    const floor = () => cached(api, 'floor', () => { const [w, h] = lowres(api, .5), n = noise(6), n2 = noise(13); const c = field(w, h, (x, y) => { const m = fbm(n, x * 4, y * 4, 5), p = fbm(n2, x * 30, y * 30, 2), k = .72 + m * .45 + (p - .5) * .08; return [142 * k, 46 * k, 26 * k]; });
      const q = c.getContext('2d'), r = rng(3); q.strokeStyle = 'rgba(40,10,4,.25)'; q.lineWidth = .7; for (let i = 0; i < 6; i++) { let x = r() * w, y = r() * h; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 14; k++) { x += (r() - .5) * 22; y += (r() - .3) * 16; q.lineTo(x, y); } q.stroke(); } return c; });
    const geo = () => cached(api, 'geo', () => { const W = api.W, H = api.H, C = api.CR, fw = Math.max(14, Math.min(C.x * .45, C.w * .12, 46)), o = { fw, x0: C.x - fw, y0: C.y - fw * 1.5, x1: C.x + C.w + fw, y1: C.y + C.h + fw * .6 };
      /* the kolam: diamond motifs of dots with interlaced loops, in the space round the door */
      const sp = Math.max(14, Math.min(W, H) / 34), strokes = [], dots = [], cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      const motif = (mx, my, N) => { for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { if (Math.abs(i) + Math.abs(j) > N) continue; const x = mx + i * sp, y = my + j * sp;
          if (x < -sp || y < -sp || x > W + sp || y > H + sp) continue; if (x > o.x0 - sp * .4 && x < o.x1 + sp * .4 && y > o.y0 - sp * .4 && y < o.y1 + sp * .4) continue; dots.push([x, y]);
          /* a rounded diamond round each dot: the neighbours' meet at the mid-points and weave into one lattice */
          const R = sp * .5, pts = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU, c = Math.cos(a), s = Math.sin(a), d = Math.pow(Math.pow(Math.abs(c), 1.4) + Math.pow(Math.abs(s), 1.4), -1 / 1.4); pts.push([x + c * R * d, y + s * R * d]); }
          strokes.push({ pts, d: Math.hypot(x - cx, y - cy) });
          /* petals on the outer ring */
          if (Math.abs(i) + Math.abs(j) === N) { const a = Math.atan2(j, i), p2 = []; for (let k = 0; k <= 24; k++) { const f = k / 24, w2 = Math.sin(f * Math.PI) * sp * .32; p2.push([x + Math.cos(a) * (sp * .5 + f * sp * .75) - Math.sin(a) * w2 * (k < 12 ? 1 : 1), y + Math.sin(a) * (sp * .5 + f * sp * .75) + Math.cos(a) * w2]); }
            for (let k = 24; k >= 0; k--) { const f = k / 24, w2 = Math.sin(f * Math.PI) * sp * .32; p2.push([x + Math.cos(a) * (sp * .5 + f * sp * .75) + Math.sin(a) * w2, y + Math.sin(a) * (sp * .5 + f * sp * .75) - Math.cos(a) * w2]); } strokes.push({ pts: p2, d: Math.hypot(x - cx, y - cy) + sp }); } } };
      const lw = o.x0, rw = W - o.x1, top = o.y0, bot = H - o.y1;
      if (lw > sp * 5) { const N = Math.max(2, Math.min(7, Math.floor(lw / sp / 2.2) - 1)); for (let y = cy - (H * .3); y <= cy + H * .31; y += sp * (N * 2 + 2.5)) { motif(lw / 2, y, N); motif(W - rw / 2, y, N); } }
      if (top > sp * 3) { const N = Math.max(1, Math.min(6, Math.floor(top / sp / 2) - 1)); for (let x = cx - Math.floor(W / 2 / (sp * (N * 2 + 2))) * sp * (N * 2 + 2); x < W; x += sp * (N * 2 + 2)) motif(x, top / 2, N); }
      if (bot > sp * 3) { const N = Math.max(1, Math.min(6, Math.floor(bot / sp / 2) - 1)); for (let x = cx - Math.floor(W / 2 / (sp * (N * 2 + 2))) * sp * (N * 2 + 2); x < W; x += sp * (N * 2 + 2)) motif(x, o.y1 + bot / 2, N); }
      /* a running border of loops just outside the door frame */
      const bs = sp * .7, edge = (xa, ya, xb, yb) => { const L = Math.hypot(xb - xa, yb - ya), n = Math.max(1, Math.round(L / bs)); for (let i = 0; i < n; i++) { const f = (i + .5) / n, x = xa + (xb - xa) * f, y = ya + (yb - ya) * f, pts = [];
        for (let k = 0; k <= 30; k++) { const a = k / 30 * TAU; pts.push([x + Math.cos(a) * bs * .42, y + Math.sin(a) * bs * .42]); } strokes.push({ pts, d: Math.hypot(x - cx, y - cy) * .6, w: .75 }); } };
      const g2 = bs * .9; edge(o.x0 - g2, o.y1, o.x0 - g2, o.y0 - g2); edge(o.x0 - g2, o.y0 - g2, o.x1 + g2, o.y0 - g2); edge(o.x1 + g2, o.y0 - g2, o.x1 + g2, o.y1);
      strokes.sort((a, b) => a.d - b.d); for (const s of strokes) { const P = new Path2D(); P.moveTo(...s.pts[0]); for (const p of s.pts) P.lineTo(...p); let L = 0; for (let k = 1; k < s.pts.length; k++) L += Math.hypot(s.pts[k][0] - s.pts[k - 1][0], s.pts[k][1] - s.pts[k - 1][1]); s.P = P; s.L = L; }
      dots.sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
      const [lc, lq] = canvas(W, H), r = rng(8), mask = field(Math.ceil(W / 2), Math.ceil(H / 2), () => [0, 0, 0, 120 + r() * 135]);
      return { ...o, sp, strokes, dots, lc, lq, mask, done: -1 }; });
    /* the doorway: terracotta pillars and lintel with a band of small lotus, lit from the left */
    const frame = () => cached(api, 'frame', () => { const O = geo(), W = api.W, H = api.H, C = api.CR, [c, q] = canvas(W, H), fw = O.fw;
      q.save(); q.shadowColor = 'rgba(30,6,0,.55)'; q.shadowBlur = fw * .8; q.shadowOffsetX = fw * .2; q.shadowOffsetY = fw * .3;
      const tg = q.createLinearGradient(O.x0, 0, O.x1, 0); tg.addColorStop(0, '#d9824d'); tg.addColorStop(.5, '#b85a2e'); tg.addColorStop(1, '#8e3e1c'); q.fillStyle = tg; q.fillRect(O.x0, O.y0, O.x1 - O.x0, O.y1 - O.y0); q.restore();
      const n = noise(4), tex = field(64, 64, (x, y) => { const v = fbm(n, x * 8, y * 8, 3); return [0, 0, 0, 60 * v]; }); q.save(); q.beginPath(); q.rect(O.x0, O.y0, O.x1 - O.x0, O.y1 - O.y0); q.clip(); q.globalCompositeOperation = 'multiply';
      q.fillStyle = q.createPattern(tex, 'repeat'); q.fillRect(O.x0, O.y0, O.x1 - O.x0, O.y1 - O.y0); q.restore();
      /* reveal of the opening: a dark recess where the card sits */
      q.fillStyle = '#2a0c04'; q.fillRect(C.x - 3, C.y - 3, C.w + 6, C.h + 6);
      /* carved grooves down the pillars, lotus band on the lintel */
      for (const x of [O.x0 + fw * .3, O.x0 + fw * .7, O.x1 - fw * .3, O.x1 - fw * .7]) { q.strokeStyle = 'rgba(60,15,0,.45)'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(x, C.y - fw * .2); q.lineTo(x, O.y1); q.stroke(); q.strokeStyle = 'rgba(255,200,150,.3)'; q.beginPath(); q.moveTo(x + 1.2, C.y - fw * .2); q.lineTo(x + 1.2, O.y1); q.stroke(); }
      const ly = O.y0 + fw * .75, ls = fw * .5; for (let x = O.x0 + ls; x < O.x1 - ls * .5; x += ls * 1.3) { q.save(); q.translate(x, ly); for (let k = -2; k <= 2; k++) { q.save(); q.rotate(k * .42); q.beginPath(); q.ellipse(0, -ls * .28, ls * .14, ls * .32, 0, 0, TAU); q.fillStyle = 'rgba(70,18,0,.35)'; q.fill(); q.strokeStyle = 'rgba(255,205,160,.35)'; q.lineWidth = .8; q.stroke(); q.restore(); } q.restore(); }
      /* the threshold step: dark granite */
      const sy = O.y1 - fw * .55, sg = q.createLinearGradient(0, sy, 0, O.y1 + fw * .3); sg.addColorStop(0, '#5a5550'); sg.addColorStop(.2, '#8a847c'); sg.addColorStop(1, '#2e2a26'); q.fillStyle = sg; q.fillRect(O.x0 - fw * .3, sy, O.x1 - O.x0 + fw * .6, fw * .85);
      return c; });
    const diya = (g, x, y, s, t, i) => { g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + s * .1, y + s * .3, s * .9, s * .22, 0, 0, TAU); g.fill(); const cl = g.createLinearGradient(0, y - s * .3, 0, y + s * .3); cl.addColorStop(0, '#d4703a'); cl.addColorStop(1, '#6e2a10');
      g.fillStyle = cl; g.beginPath(); g.moveTo(x - s, y - s * .2); g.quadraticCurveTo(x, y + s * .7, x + s, y - s * .2); g.quadraticCurveTo(x + s * 1.2, y - s * .35, x + s * 1.35, y - s * .45); g.lineTo(x + s * .9, y - s * .28); g.closePath(); g.fill();
      const fh = s * (1.1 + .15 * Math.sin(t * 9 + i * 3)), fx = x + s * 1.2 + Math.sin(t * 5 + i) * s * .05, fy = y - s * .5; glow(g, fx, fy - fh * .4, s * 6, '#ffb050', .3); const fg = g.createRadialGradient(fx, fy - fh * .2, 0, fx, fy - fh * .4, fh);
      fg.addColorStop(0, '#fffbe6'); fg.addColorStop(.4, '#ffcc66'); fg.addColorStop(1, 'rgba(255,110,20,0)'); g.fillStyle = fg; g.beginPath(); g.moveTo(fx, fy - fh); g.quadraticCurveTo(fx + s * .3, fy - fh * .3, fx, fy); g.quadraticCurveTo(fx - s * .3, fy - fh * .3, fx, fy - fh); g.fill(); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), O = geo();
      g.drawImage(floor(), 0, 0, W, H); glow(g, W * .3, H * .2, Math.max(W, H) * .8, '#ffd2a0', .22, 'soft-light');
      /* the dots go down first, then the lines are drawn outwards from the door */
      const dp = smooth(0, 1, prog(api, u, 'card', .6, 4)), lp = smooth(0, 1, prog(api, u, 'open', 0, 3) * .15 + prog(api, u, 'invite', 0, 30) * .85), q = O.lq;
      const nd = Math.floor(O.dots.length * dp), ns = O.strokes.length * lp, key = nd * 100000 + Math.floor(ns * 20);
      if (key !== O.done) { O.done = key; q.clearRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#fbf7ee';
        for (let i = 0; i < nd; i++) { q.beginPath(); q.arc(O.dots[i][0], O.dots[i][1], O.sp * .075, 0, TAU); q.fill(); }
        q.strokeStyle = '#fbf7ee'; q.lineCap = 'round'; q.lineJoin = 'round';
        for (let i = 0; i < ns && i < O.strokes.length; i++) { const s = O.strokes[i], part = Math.min(1, ns - i); q.lineWidth = O.sp * .085 * (s.w || 1); q.setLineDash(part < 1 ? [s.L * part, s.L] : []); q.stroke(s.P); }
        q.setLineDash([]); q.globalCompositeOperation = 'destination-in'; q.drawImage(O.mask, 0, 0, W, H); }
      g.save(); g.shadowColor = 'rgba(30,5,0,.35)'; g.shadowBlur = 2; g.shadowOffsetY = 1; g.drawImage(O.lc, 0, 0); g.restore();
      g.drawImage(frame(), 0, 0);
      /* two diyas at the step, and a few marigold heads */
      const lit = smooth(0, 1, prog(api, u, 'open', 0, 2)), ds = Math.max(10, O.fw * .42);
      if (lit > 0) { g.globalAlpha = lit; diya(g, O.x0 - ds * 2.2, O.y1 - ds * .2, ds, t, 0); diya(g, O.x1 + ds * .9, O.y1 - ds * .2, ds, t, 1); g.globalAlpha = 1; }
      vignette(api, .5, '30,6,0', .4); grain(api, .05, t);
    };
  }
};
