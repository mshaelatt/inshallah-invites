/* Rose Window (Christian wedding): a cathedral at evening. A great rose window of cobalt, ruby and emerald glass
   glows behind the invitation; shafts of coloured light fall through the dusty air and pool on the stone floor. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, motes, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Rose Window', theme: '#15121a',
  fn: "'EB Garamond',Georgia,serif", ft: "'EB Garamond',Georgia,serif",
  vcol: ['#15121a', '#2a2430', '#6b5f72'],
  demo: { groom: { name: 'Daniel Thomas', short: 'Daniel', parents: 'son of George & Mary' }, bride: { name: 'Anna Joseph', short: 'Anna', parents: 'daughter of Joseph & Elizabeth' }, event: { label: 'Holy Matrimony' },
    bismillah: 'By the grace of God', arabic: false, ending: 'God bless', intro: { line1: 'With the blessings of God', line2: 'We invite you to the marriage of' },
    blessing: { label: 'A blessing', ayah: 'What therefore God hath joined together, let not man put asunder.', ayahRef: 'Mark 10:9' },
    closing: { english: 'Your presence and prayers will be our greatest gift.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;1,500&family=Cinzel:wght@500;600&family=UnifrakturMaguntia&display=swap');
body.x-rosewindow{--bg:#15121a;--ink:#2a1e1a;--soft:#6a5248;--name:#5a1420;--acc:#8a6a2a;--door:#f6eedf;--seal:#6a1220;--seal2:#a8283a;--sealInk:#f6e6cc;--uiSoft:#d9ccbc;
 --mk:linear-gradient(160deg,#5a1420,#a8283a 45%,#6a1220 70%,#8a6a2a)}
body.x-rosewindow #card:before{content:"";position:absolute;inset:0;border-radius:50% 50% 6px 6px/24% 24% 6px 6px;background:${grainCSS(.18)},linear-gradient(180deg,rgba(250,244,232,.95),rgba(242,232,214,.93));
 box-shadow:inset 0 0 0 1px rgba(138,106,42,.6),inset 0 0 0 6px rgba(250,244,232,.6),inset 0 0 0 7px rgba(138,106,42,.35),0 30px 80px rgba(0,0,0,.6)}
body.x-rosewindow .door{background:${grainCSS(.18)},#f6eedf}body.x-rosewindow .door.l{border-radius:100% 0 0 6px/24% 0 0 6px}body.x-rosewindow .door.r{border-radius:0 100% 6px 0/0 24% 6px 0}
body.x-rosewindow #card{top:61%;height:min(60svh,600px)}@media(max-width:600px){body.x-rosewindow #card{top:62%;height:min(60svh,560px)}}
body.x-rosewindow .k{font-family:'Cinzel',var(--serif);letter-spacing:.2em;color:var(--acc)}
body.x-rosewindow .nm::first-letter{font-family:'UnifrakturMaguntia',serif;color:#8a1a2a}
body.x-rosewindow .nm{font-weight:500}
body.x-rosewindow .rule{background:linear-gradient(90deg,transparent,#8a6a2a,transparent)}
body.x-rosewindow .btn{background:rgba(246,238,223,.9)}body.x-rosewindow .btn.solid{background:#6a1220;border-color:#6a1220;color:#f6e6cc}`,

  draw(api) {
    const R = rng(8), GL = ['#1f3fb0', '#2a52d6', '#b01c2e', '#d8344a', '#1b8a52', '#e3b23c', '#6c2fa8', '#2f6fd0'];
    /* the window, drawn once: twelve petals, two rings of cells, lead between every pane, the glass mottled */
    const rose = r => cached(api, 'rose' + Math.round(r), () => { const [c, q] = canvas(r * 2.2, r * 2.2), o = r * 1.1, n = noise(5), rr = rng(3);
      const pane = (path, col) => { q.save(); q.clip(path); const gr = q.createRadialGradient(o, o, 0, o, o, r); gr.addColorStop(0, col); gr.addColorStop(1, col); q.fillStyle = col; q.fill(path);
        for (let i = 0; i < 40; i++) { const x = o + (rr() - .5) * r * 2, y = o + (rr() - .5) * r * 2; q.fillStyle = `rgba(255,255,255,${rr() * .12})`; q.beginPath(); q.arc(x, y, rr() * r * .1, 0, TAU); q.fill(); q.fillStyle = `rgba(0,0,20,${rr() * .15})`; q.beginPath(); q.arc(x + 5, y + 3, rr() * r * .06, 0, TAU); q.fill(); }
        q.restore(); q.strokeStyle = '#120e10'; q.lineWidth = Math.max(1.5, r * .012); q.stroke(path); };
      const ring = (r0, r1, n2, off, cols) => { for (let i = 0; i < n2; i++) { const a0 = (i + off) / n2 * TAU, a1 = (i + 1 + off) / n2 * TAU, p = new Path2D(); p.arc(o, o, r1, a0, a1); p.arc(o, o, r0, a1, a0, true); p.closePath(); pane(p, cols[i % cols.length]); } };
      q.fillStyle = '#0c0a0c'; q.beginPath(); q.arc(o, o, r, 0, TAU); q.fill();
      ring(r * .78, r * .96, 24, 0, ['#1f3fb0', '#b01c2e', '#2a52d6', '#e3b23c']);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p = new Path2D(), x = o + Math.cos(a) * r * .5, y = o + Math.sin(a) * r * .5; p.ellipse(x, y, r * .26, r * .12, a, 0, TAU); pane(p, GL[i % GL.length]);
        const p2 = new Path2D(); p2.arc(o + Math.cos(a + TAU / 24) * r * .68, o + Math.sin(a + TAU / 24) * r * .68, r * .075, 0, TAU); pane(p2, GL[(i + 3) % GL.length]); }
      ring(r * .16, r * .3, 12, .5, ['#d8344a', '#2a52d6', '#1b8a52']);
      const cc = new Path2D(); cc.arc(o, o, r * .15, 0, TAU); pane(cc, '#e3b23c');
      /* stone tracery: the frame round it */
      q.strokeStyle = '#3a3238'; q.lineWidth = r * .05; q.beginPath(); q.arc(o, o, r * .985, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(200,180,160,.25)'; q.lineWidth = 2; q.beginPath(); q.arc(o, o, r * 1.01, 0, TAU); q.stroke();
      return c; });
    const stone = () => cached(api, 'stone', () => { const [w, h] = lowres(api, .5), n = noise(14); return field(w, h, (x, y) => { const k = .7 + fbm(n, x * 8, y * 8, 5) * .5; return [44 * k, 38 * k, 44 * k]; }); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), cx = C.x + C.w / 2;
      g.drawImage(stone(), 0, 0, W, H);
      /* columns either side of the nave */
      for (const s of [-1, 1]) { const x = cx + s * Math.max(C.w * .78, W * .36), w = Math.max(40, W * .06); const cg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); cg.addColorStop(0, 'rgba(10,8,12,.9)'); cg.addColorStop(.5, 'rgba(90,78,84,.9)'); cg.addColorStop(1, 'rgba(10,8,12,.9)'); g.fillStyle = cg; g.fillRect(x - w / 2, 0, w, H); }
      /* the window: it lights up as the invitation opens, and brightens through it */
      const lit = smooth(0, 1, prog(api, u, 'card', 0, 6)) * .75 + T.P * .25, r = Math.max(70, Math.min(C.w * .72, C.y * 1.02, W * .42)), wy = C.y - r * .04;
      glow(g, cx, wy, r * 2.4, '#4a5cd8', .3 * lit); glow(g, cx, wy, r * 1.6, '#d84a5a', .12 * lit);
      g.save(); g.globalAlpha = .25 + .75 * lit; g.drawImage(rose(r), cx - r * 1.1, wy - r * 1.1); g.restore();
      /* shafts of coloured light through the dusty air, slanting down to the floor */
      g.save(); g.globalCompositeOperation = 'lighter';
      const sh = [['#3a5ae0', -.42], ['#e04a5a', -.25], ['#f0c050', -.1], ['#3ab070', .05], ['#7a4ae0', .2]];
      for (const [col, a] of sh) { const len = H * 1.4, ang = Math.PI / 2 + .45 + a * .4 + Math.sin(t * .05) * .02, w0 = r * .25, w1 = r * 1.2;
        const ex = cx + Math.cos(ang) * len, ey = wy + Math.sin(ang) * len, nx = -Math.sin(ang), ny = Math.cos(ang);
        const gr = g.createLinearGradient(cx, wy, ex, ey); gr.addColorStop(0, col + '88'); gr.addColorStop(.45, col + '33'); gr.addColorStop(1, col + '00');
        g.globalAlpha = .9 * lit * (.85 + .15 * Math.sin(t * .4 + a * 9)); g.fillStyle = gr; g.beginPath(); g.moveTo(cx + nx * w0, wy + ny * w0); g.lineTo(ex + nx * w1, ey + ny * w1); g.lineTo(ex - nx * w1, ey - ny * w1); g.lineTo(cx - nx * w0, wy - ny * w0); g.closePath(); g.fill(); }
      g.restore();
      /* where the light lands: soft coloured pools on the floor */
      const fy = Math.min(H * .94, C.y + C.h * 1.02); for (const [col, a] of sh) glow(g, cx + (a + .25) * W * .7, fy, r * .9, col, .16 * lit);
      motes(api, t, api.mobile ? 35 : 70, '#fff1d8', 12, .4 * lit, { x: cx, y: wy, w: W * .6, h: H });
      vignette(api, .7, '4,2,6', .3); grain(api, .045, t);
    };
  }
};
