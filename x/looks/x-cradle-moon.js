/* Cradle & Moon (Namakaran): a layered cut-paper diorama at dusk in lotus pinks. Paper hills and a lotus pond are
   stacked with real shadows between the layers; a cut-paper cradle hangs on two threads from a crescent moon and
   swings gently; lotus flowers rise and open on the pond as the invitation goes on, and paper stars come out. */
import { TAU, rng, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, mix, grainCSS } from '../lib.js';

const HINDU = { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', ayahMeaning: 'O Lord of the curved trunk and mighty form, radiant as a million suns, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', dua: 'शुभं भवतु', duaMeaning: 'May all be auspicious' };

export default {
  name: 'Cradle & Moon', theme: '#4a2f52',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Mulish','Helvetica Neue',Arial,sans-serif",
  vcol: ['#3a2442', '#6a3f63', '#e9a6b8'],
  demo: { groom: { name: 'Baby Aadhya', short: 'Aadhya', parents: 'daughter of Arjun & Meera' }, solo: true, event: { label: 'Namakaran' },
    bismillah: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha', arabic: false, ending: 'शुभम्',
    intro: { line1: 'With the blessings of the Almighty', line2: 'We invite you to the naming ceremony of our little one' }, closing: { english: 'Your presence and blessings will mean the world to us.' }, blessing: HINDU },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Mulish:ital,wght@0,400;0,600;1,400&family=Tiro+Devanagari+Hindi&display=swap');
body.x-cradle-moon{--bg:#4a2f52;--ink:#4a2a44;--soft:#7a5670;--name:#a8436c;--acc:#c9607f;--door:#fbeef0;--seal:#c9607f;--seal2:#f0b3c2;--sealInk:#fff4f4;--uiSoft:#fbeef0;
 --mk:linear-gradient(160deg,#a8436c,#e9a6b8 45%,#c9607f 70%,#f6d3a8);--ar:'Tiro Devanagari Hindi','Amiri',serif}
body.x-cradle-moon #card{height:min(74svh,700px);top:53%;filter:drop-shadow(0 18px 24px rgba(40,16,40,.4)) drop-shadow(0 3px 4px rgba(40,16,40,.3))}
body.x-cradle-moon #card:before{content:"";position:absolute;inset:0;border-radius:50% 50% 14px 14px/24% 24% 14px 14px;background:${grainCSS(.12, 1)},linear-gradient(175deg,#fff7f6,#fbe8ea)}
body.x-cradle-moon #card:after{content:"";position:absolute;inset:12px;border-radius:50% 50% 8px 8px/23% 23% 8px 8px;border:1.5px solid rgba(201,96,127,.55);pointer-events:none}
body.x-cradle-moon .nm{font-family:'Cormorant Garamond',serif;font-weight:600;line-height:1.02}
body.x-cradle-moon .amp{font-style:italic;color:var(--acc)}
body.x-cradle-moon .k{font-family:'Mulish',sans-serif;font-weight:600;letter-spacing:.3em;color:var(--acc)}
body.x-cradle-moon .day,body.x-cradle-moon .tm,body.x-cradle-moon .vn{font-family:'Cormorant Garamond',serif;font-weight:600;color:#a8436c}
body.x-cradle-moon .rule{height:8px;background:radial-gradient(circle,#c9607f 0 2px,transparent 2.5px) 50% 50%/14px 8px repeat-x}
body.x-cradle-moon .door{background:${grainCSS(.12, 1)},#fbeef0}
body.x-cradle-moon .btn{background:rgba(251,238,240,.95);color:#4a2a44}body.x-cradle-moon .btn.solid{background:#a8436c;border-color:#a8436c;color:#fff4f4}`,

  draw(api) {
    const tex = () => cached(api, 'tex', () => paperTile('#808080', 6, 1.4, 256));
    /* fill a path with a flat paper colour, its fibres, a soft shadow on the layer below and a light top edge */
    const paper = (q, path, col, sh = 10) => { q.save(); q.shadowColor = 'rgba(40,12,36,.45)'; q.shadowBlur = sh; q.shadowOffsetY = sh * .35; q.fillStyle = col; q.fill(path); q.restore();
      q.save(); q.clip(path); q.globalCompositeOperation = 'overlay'; q.globalAlpha = .5; fillTile(q, tex(), 0, 0, q.canvas.width, q.canvas.height); q.restore();
      q.save(); q.strokeStyle = 'rgba(255,240,240,.18)'; q.lineWidth = 1.2; q.stroke(path); q.restore(); };
    /* the static layers: sky, hills and the pond, made once per screen size */
    const scene = () => cached(api, 'scene', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), r = rng(5);
      const sky = q.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#2e1e3e'); sky.addColorStop(.45, '#6a3f63'); sky.addColorStop(.75, '#c97a8f'); sky.addColorStop(1, '#f0b6a8'); q.fillStyle = sky; q.fillRect(0, 0, W, H);
      q.save(); q.globalCompositeOperation = 'overlay'; q.globalAlpha = .35; fillTile(q, tex(), 0, 0, W, H); q.restore();
      const hill = (y0, amp, f, ph, col, sh) => { const P = new Path2D(); P.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 8) P.lineTo(x, y0 + Math.sin(x / W * f * TAU + ph) * amp + Math.sin(x / W * f * 2.7 * TAU + ph * 2) * amp * .35); P.lineTo(W + 10, H + 10); P.closePath(); paper(q, P, col, sh); };
      hill(H * .6, H * .05, 1.2, .5, '#d48ea2', 8); hill(H * .68, H * .045, 1.7, 2.1, '#b9667f', 12); hill(H * .77, H * .035, 2.3, 4, '#8f4466', 14);
      /* the pond: scalloped water layers */
      const pond = (y0, col, sh, k) => { const P = new Path2D(); P.moveTo(-10, H + 10); P.lineTo(-10, y0); const n = Math.ceil(W / (70 + k * 20)); for (let i = 0; i < n; i++) { const x0 = -10 + i * (W + 20) / n, x1 = x0 + (W + 20) / n; P.quadraticCurveTo((x0 + x1) / 2, y0 - 10 - k * 3, x1, y0); } P.lineTo(W + 10, H + 10); P.closePath(); paper(q, P, col, sh); };
      pond(H * .86, '#6e3557', 14, 0); pond(H * .92, '#5a2a4a', 16, 1);
      /* lily pads */
      for (let i = 0; i < 9; i++) { const x = r() * W, y = H * (.89 + r() * .09), s = 14 + r() * 18, P = new Path2D(); P.ellipse(x, y, s, s * .35, 0, .25, TAU - .25); P.lineTo(x, y); P.closePath(); paper(q, P, ['#5e8a5c', '#4d7a52', '#6c9767'][i % 3], 5); }
      return c; });
    const moonP = (x, y, R) => { const P = new Path2D(); P.arc(x, y, R, Math.PI * .28, Math.PI * 1.72, false); P.arc(x + R * .42, y - R * .1, R * .8, Math.PI * 1.55, Math.PI * .45, true); P.closePath(); return P; };
    /* the cradle: a curved bassinet with a scalloped rim and lotus petals cut into its side */
    const cradle = s => cached(api, 'cr' + Math.round(s), () => { const pad = 18, w = s * 1.4, h = s * .8, [c, q] = canvas(w + pad * 2, h + pad * 2); q.translate(pad + w / 2, pad + h * .25);
      const body = new Path2D(); body.moveTo(-w * .5, 0); body.quadraticCurveTo(-w * .48, h * .62, 0, h * .66); body.quadraticCurveTo(w * .48, h * .62, w * .5, 0); body.closePath(); paper(q, body, '#f1a9bc', 8);
      const rim = new Path2D(); const n = 9; rim.moveTo(-w * .52, h * .04); for (let i = 0; i < n; i++) { const x0 = -w * .52 + i * w * 1.04 / n, x1 = x0 + w * 1.04 / n; rim.quadraticCurveTo((x0 + x1) / 2, -h * .12, x1, h * .04); } rim.lineTo(w * .52, h * .1); rim.lineTo(-w * .52, h * .1); rim.closePath(); paper(q, rim, '#fbd7de', 4);
      for (const [dx, sc, col] of [[0, 1, '#d76a8a'], [-.24, .75, '#e98aa4'], [.24, .75, '#e98aa4']]) { const lp = new Path2D(), px = dx * w, py = h * .38, L = h * .24 * sc;
        for (const a of [-.7, -.35, 0, .35, .7]) { const ex = px + Math.sin(a) * L, ey = py - Math.cos(a) * L; lp.moveTo(px, py); lp.quadraticCurveTo(px + Math.sin(a - .35) * L * .7, py - Math.cos(a - .35) * L * .7, ex, ey); lp.quadraticCurveTo(px + Math.sin(a + .35) * L * .7, py - Math.cos(a + .35) * L * .7, px, py); }
        paper(q, lp, col, 3); }
      return { c, pad, w, h }; });
    /* an opening lotus: rows of pointed petals that unfold as o goes 0..1 */
    const lotus = (g, x, y, s, o) => { g.save(); g.translate(x, y); const rows = [[7, '#f7c6d2', 1], [5, '#ee9db4', .8], [3, '#fbe2e8', .58]];
      for (const [n, col, k] of rows) for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / ((n - 1) / 2 || 1) * (.25 + 1.05 * o) * k, L = s * k * (.6 + .4 * o), P = new Path2D();
        P.moveTo(0, 0); P.quadraticCurveTo(Math.sin(a - .3) * L * .65, -Math.cos(a - .3) * L * .65, Math.sin(a) * L, -Math.cos(a) * L); P.quadraticCurveTo(Math.sin(a + .3) * L * .65, -Math.cos(a + .3) * L * .65, 0, 0);
        g.save(); g.shadowColor = 'rgba(60,15,40,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillStyle = col; g.fill(P); g.restore(); g.strokeStyle = 'rgba(200,80,120,.35)'; g.lineWidth = .7; g.stroke(P); }
      g.fillStyle = '#f2c46a'; g.beginPath(); g.ellipse(0, -s * .1, s * .12 * o, s * .05 * o, 0, 0, TAU); g.fill(); g.restore(); };
    const star = (x, y, R) => { const P = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .42 : R; P.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } P.closePath(); return P; };
    const LOT = [['couple', .12], ['date', .88], ['time', .3], ['venue', .7], ['verse', .5]];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 170;
      g.drawImage(scene(), 0, 0, W, H);
      /* night comes on: the sky deepens and paper stars appear one by one */
      const night = smooth(.25, .95, T.P); if (night > 0) { g.fillStyle = `rgba(30,14,44,${.3 * night})`; g.fillRect(0, 0, W, H * .7); }
      const r = rng(12), NS = wide ? 16 : 9; for (let i = 0; i < NS; i++) { const x = r() * W, y = r() * H * .5, R = 4 + r() * 6, a = smooth(i / NS, i / NS + .1, night * 1.1); if (a <= 0) continue;
        g.globalAlpha = a; g.save(); g.shadowColor = 'rgba(30,10,30,.5)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.fillStyle = '#fbe6c0'; g.fill(star(x, y + Math.sin(t * .6 + i) * 2, R)); g.restore(); g.globalAlpha = 1; }
      /* the moon and the cradle hanging from it */
      const s = wide ? Math.min(side * .62, 190, H * .26) : Math.max(54, Math.min(C.y * .9, 90)), mx = wide ? C.x - side * .5 : C.x + C.w * .5, my = wide ? H * .14 + s * .3 : Math.max(s * .38, C.y * .32), MR = s * (wide ? .42 : .34);
      const rise = smooth(0, 1, prog(api, u, 'open', 0, 3)); glow(g, mx, my, MR * 4, '#ffe2b8', .22 + .2 * night);
      g.save(); g.globalAlpha = smooth(0, .4, rise); g.translate(0, (1 - rise) * -MR * 3); g.save(); g.shadowColor = 'rgba(30,10,30,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = '#fde9c4'; g.fill(moonP(mx, my, MR)); g.restore();
      g.save(); g.clip(moonP(mx, my, MR)); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5; fillTile(g, tex(), mx - MR, my - MR, MR * 2, MR * 2); g.restore();
      const Cr = cradle(s), sw = Math.sin(t * 1.15) * .09 * (.3 + .7 * rise), hx = mx - MR * .75, hy = my + MR * .55, L = wide ? s * .9 : Math.max(10, Math.min(C.y - hy - Cr.h * .7, s * .35));
      g.save(); g.translate(hx, hy); g.rotate(sw); g.strokeStyle = 'rgba(255,230,220,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(-Cr.w * .42, L); g.moveTo(0, 0); g.lineTo(Cr.w * .42, L); g.stroke();
      g.drawImage(Cr.c, -Cr.pad - Cr.w / 2, L - Cr.pad - Cr.h * .25); g.restore(); g.restore();
      /* lotuses rise from the pond, one at each part */
      const ls = wide ? Math.min(60, H * .07) : Math.min(40, (H - C.y - C.h) * .55);
      for (let i = 0; i < LOT.length; i++) { const [k, fx] = LOT[i], sg = api.seg(k); if (!sg) continue; const d = raw - sg.a - .2, o = smooth(0, 3, d); if (o <= 0) continue;
        const x = wide ? (fx < .5 ? fx * 2 * (C.x - 30) + 15 : C.x + C.w + 15 + (fx - .5) * 2 * (side - 30)) : W * fx, y = H * (.9 + (i % 2) * .05) + (1 - smooth(0, 1, d)) * ls * .8 + Math.sin(t * .8 + i) * 1.5;
        g.globalAlpha = smooth(0, .6, d); lotus(g, x, y, ls * (.8 + (i % 3) * .12), o); g.globalAlpha = 1; }
      vignette(api, .3, '30,10,36', .45); grain(api, .04, t);
    };
  }
};
