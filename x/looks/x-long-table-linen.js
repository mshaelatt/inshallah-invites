/* Long Table Linen (Walima): the feast table seen from above. A sage linen runner on a cream cloth, and down both
   sides porcelain plates with folded napkins, olive sprigs, silver and glassware are laid place by place as the
   invitation goes on. Brass candlesticks flicker on the runner and their light moves across the linen. */
import { TAU, rng, cached, canvas, weave, fillTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Long Table Linen', theme: '#e9e4d6',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#b9b39c', '#e9e4d6', '#8a9a7a'],
  demo: { event: { label: 'Walima' }, intro: { line2: 'We invite you to the Walima of' }, closing: { english: 'Join us at the feast and bless the couple with your du’as.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Cormorant+SC:wght@500;600&display=swap');
body.x-long-table-linen{--bg:#e9e4d6;--ink:#2f3a2c;--soft:#5f6b58;--name:#3f5a3a;--acc:#7d8f6a;--door:#fbf8f0;--seal:#7d8f6a;--seal2:#a8b892;--sealInk:#fbf8f0;--uiSoft:#2f3a2c;
 --mk:linear-gradient(160deg,#3f5a3a,#7d8f6a 45%,#3f5a3a 70%,#a8b892)}
body.x-long-table-linen #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${grainCSS(.12, 1.1)},linear-gradient(175deg,#fdfbf5,#f5f0e3);
 box-shadow:inset 0 0 0 1px rgba(125,143,106,.5),inset 0 0 0 9px #fdfbf5,inset 0 0 0 10px rgba(125,143,106,.35),9px 14px 26px rgba(60,55,35,.26),2px 3px 6px rgba(60,55,35,.18)}
body.x-long-table-linen .nm{font-style:italic;font-weight:500;line-height:1.05}
body.x-long-table-linen .k,body.x-long-table-linen .l1,body.x-long-table-linen .par{font-family:'Cormorant SC',var(--serif);letter-spacing:.16em}
body.x-long-table-linen .k{color:var(--acc);letter-spacing:.3em}
body.x-long-table-linen .day,body.x-long-table-linen .tm,body.x-long-table-linen .vn{font-family:'Cormorant SC',var(--serif);font-weight:600;letter-spacing:.06em}
body.x-long-table-linen .rule{background:linear-gradient(90deg,transparent,#7d8f6a,transparent)}
body.x-long-table-linen .door{background:${grainCSS(.12, 1.1)},#fbf8f0;box-shadow:inset 0 0 0 1px rgba(125,143,106,.5),9px 14px 26px rgba(60,55,35,.24)}
body.x-long-table-linen .btn{background:rgba(251,248,240,.95);color:#2f3a2c}body.x-long-table-linen .btn.solid{background:#3f5a3a;border-color:#3f5a3a;color:#fbf8f0}`,

  draw(api) {
    const cloth = () => cached(api, 'cloth', () => weave('#ece6d6', 256, 2, 14)), linen = () => cached(api, 'linen', () => weave('#a7b291', 192, 3, 22));
    /* the light comes from the upper left: everything throws its shadow down and to the right */
    const SH = (q, b, x = .06, y = .09) => { q.shadowColor = 'rgba(55,50,30,.32)'; q.shadowBlur = b; q.shadowOffsetX = b * x * 8; q.shadowOffsetY = b * y * 8; };
    const sprig = (q, x, y, s, a) => { q.save(); q.translate(x, y); q.rotate(a); q.strokeStyle = '#5b5a3a'; q.lineWidth = s * .03; q.beginPath(); q.moveTo(-s * .5, 0); q.quadraticCurveTo(0, -s * .06, s * .5, 0); q.stroke();
      for (let i = 0; i < 9; i++) { const f = i / 8 - .5, side = i % 2 ? 1 : -1; q.save(); q.translate(f * s * .9, -s * .02); q.rotate(side * .8 + .3); const lg = q.createLinearGradient(0, 0, s * .22, 0); lg.addColorStop(0, '#6f8060'); lg.addColorStop(1, '#a9b896');
        q.fillStyle = lg; q.beginPath(); q.ellipse(s * .11, 0, s * .12, s * .035, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,255,240,.35)'; q.lineWidth = .6; q.beginPath(); q.moveTo(s * .02, 0); q.lineTo(s * .2, 0); q.stroke(); q.restore(); } q.restore(); };
    /* one place setting: plate, napkin with a sprig, fork, knife and a glass, as one picture */
    const setting = (r, flip) => cached(api, 'set' + Math.round(r) + flip, () => { const w = r * 4.2, h = r * 3.1, [c, q] = canvas(w, h), px = w / 2, py = h * .56;
      /* cutlery */
      const metal = (x0, x1) => { const m = q.createLinearGradient(x0, 0, x1, 0); m.addColorStop(0, '#8c8f92'); m.addColorStop(.45, '#f4f5f4'); m.addColorStop(.6, '#b9bcbf'); m.addColorStop(1, '#6c6f72'); return m; };
      q.save(); SH(q, r * .04); const fx = px - r * 1.32; q.fillStyle = metal(fx - r * .07, fx + r * .07); q.beginPath(); q.roundRect(fx - r * .035, py - r * .35, r * .07, r * 1.15, r * .03); q.fill();
      q.beginPath(); q.roundRect(fx - r * .1, py - r * .78, r * .2, r * .46, [r * .02, r * .02, r * .08, r * .08]); q.fill(); q.restore();
      q.fillStyle = '#ece6d6'; for (let i = 0; i < 3; i++) q.fillRect(fx - r * .065 + i * r * .055 + r * .015, py - r * .8, r * .025, r * .3);
      q.save(); SH(q, r * .04); const kx = px + r * 1.32; q.fillStyle = metal(kx - r * .07, kx + r * .07); q.beginPath(); q.roundRect(kx - r * .04, py - r * .1, r * .08, r * .9, r * .03); q.fill();
      q.beginPath(); q.moveTo(kx - r * .04, py - r * .1); q.lineTo(kx - r * .04, py - r * .82); q.quadraticCurveTo(kx + r * .08, py - r * .7, kx + r * .06, py - r * .1); q.closePath(); q.fill(); q.restore();
      /* plate */
      q.save(); SH(q, r * .08); const pg = q.createRadialGradient(px - r * .3, py - r * .3, 0, px, py, r); pg.addColorStop(0, '#ffffff'); pg.addColorStop(.8, '#f3f2ee'); pg.addColorStop(1, '#d9d7d0');
      q.fillStyle = pg; q.beginPath(); q.arc(px, py, r, 0, TAU); q.fill(); q.restore();
      q.strokeStyle = 'rgba(125,143,106,.75)'; q.lineWidth = r * .035; q.beginPath(); q.arc(px, py, r * .9, 0, TAU); q.stroke(); q.strokeStyle = 'rgba(125,143,106,.4)'; q.lineWidth = 1; q.beginPath(); q.arc(px, py, r * .85, 0, TAU); q.stroke();
      const wg = q.createRadialGradient(px + r * .1, py + r * .12, r * .4, px, py, r * .68); wg.addColorStop(0, 'rgba(0,0,0,0)'); wg.addColorStop(1, 'rgba(90,85,70,.14)'); q.fillStyle = wg; q.beginPath(); q.arc(px, py, r * .68, 0, TAU); q.fill();
      q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.ellipse(px - r * .45, py - r * .5, r * .2, r * .05, -.7, 0, TAU); q.fill();
      /* napkin folded in three, a sprig of olive on it */
      q.save(); q.translate(px, py); q.rotate(flip ? .08 : -.08); SH(q, r * .05); const nw = r * .62, nh = r * 1.05, pat = q.createPattern(linen(), 'repeat'); q.fillStyle = pat; q.fillRect(-nw / 2, -nh / 2, nw, nh); q.shadowColor = 'transparent';
      const fold = q.createLinearGradient(-nw / 2, 0, nw / 2, 0); fold.addColorStop(0, 'rgba(255,255,255,.18)'); fold.addColorStop(.33, 'rgba(0,0,0,.12)'); fold.addColorStop(.34, 'rgba(255,255,255,.12)'); fold.addColorStop(.66, 'rgba(0,0,0,.1)'); fold.addColorStop(.67, 'rgba(255,255,255,.1)'); fold.addColorStop(1, 'rgba(0,0,0,.12)');
      q.fillStyle = fold; q.fillRect(-nw / 2, -nh / 2, nw, nh); q.strokeStyle = 'rgba(255,255,245,.35)'; q.setLineDash([2, 2]); q.strokeRect(-nw / 2 + 4, -nh / 2 + 4, nw - 8, nh - 8); q.setLineDash([]);
      sprig(q, 0, 0, r * .9, flip ? 1.2 : -1.2); q.restore();
      /* glass, top right of the plate: clear, with a bright rim and a caustic on the cloth */
      const gx = px + r * (flip ? -1.05 : 1.05), gy = py - r * 1.05, gr = r * .32;
      const ca = q.createRadialGradient(gx + gr * .7, gy + gr * .8, 0, gx + gr * .6, gy + gr * .7, gr * 1.2); ca.addColorStop(0, 'rgba(255,250,225,.75)'); ca.addColorStop(.5, 'rgba(255,240,200,.25)'); ca.addColorStop(1, 'rgba(255,240,200,0)');
      q.fillStyle = 'rgba(60,55,35,.16)'; q.beginPath(); q.arc(gx + gr * .45, gy + gr * .6, gr, 0, TAU); q.fill(); q.fillStyle = ca; q.beginPath(); q.arc(gx + gr * .6, gy + gr * .7, gr * 1.2, 0, TAU); q.fill();
      q.fillStyle = 'rgba(235,245,240,.25)'; q.beginPath(); q.arc(gx, gy, gr, 0, TAU); q.fill(); q.lineWidth = gr * .09; q.strokeStyle = 'rgba(255,255,255,.85)'; q.stroke();
      q.lineWidth = 1; q.strokeStyle = 'rgba(120,130,120,.5)'; q.beginPath(); q.arc(gx, gy, gr * .93, 0, TAU); q.stroke(); q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.ellipse(gx - gr * .4, gy - gr * .45, gr * .25, gr * .07, -.8, 0, TAU); q.fill();
      return c; });
    /* a brass candlestick seen from above: the drip tray, the candle's top and a moving flame */
    const candle = (g, x, y, s, t, i, lit) => { g.save(); SH(g, s * .1); const bg = g.createRadialGradient(x - s * .2, y - s * .2, 0, x, y, s * .6); bg.addColorStop(0, '#fff0b5'); bg.addColorStop(.5, '#c9962e'); bg.addColorStop(1, '#6a4a10');
      g.fillStyle = bg; g.beginPath(); g.arc(x, y, s * .6, 0, TAU); g.fill(); g.restore(); g.fillStyle = 'rgba(80,55,10,.5)'; g.beginPath(); g.arc(x, y, s * .4, 0, TAU); g.fill();
      const wx = g.createRadialGradient(x - s * .06, y - s * .06, 0, x, y, s * .26); wx.addColorStop(0, '#fffaf0'); wx.addColorStop(1, '#e8dcc2'); g.fillStyle = wx; g.beginPath(); g.arc(x, y, s * .26, 0, TAU); g.fill();
      if (lit > 0) { const fl = .85 + .15 * Math.sin(t * 9 + i * 2) * Math.sin(t * 13.7 + i), ox = Math.sin(t * 2.3 + i) * s * .05;
        glow(g, x + ox, y, s * 7 * fl * lit, '#ffb35a', .22 * lit, 'soft-light'); glow(g, x + ox, y, s * 2.6 * fl, '#ffcf7a', .5 * lit); glow(g, x + ox, y, s * .5, '#fffbe8', .9 * lit); } };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, cx = C.x + C.w / 2;
      fillTile(g, cloth(), 0, 0, W, H);
      /* the runner, with a fringe at the hems if they show */
      const rw = Math.min(W * .92, C.w * 1.36), rx = cx - rw / 2;
      g.save(); g.shadowColor = 'rgba(60,55,35,.25)'; g.shadowBlur = 10; g.shadowOffsetX = 3; g.shadowOffsetY = 4; fillTile(g, linen(), rx, -10, rw, H + 20, rx, 0); g.restore();
      g.strokeStyle = 'rgba(255,255,240,.35)'; g.setLineDash([3, 3]); g.lineWidth = 1; g.beginPath(); g.moveTo(rx + 8, 0); g.lineTo(rx + 8, H); g.moveTo(rx + rw - 8, 0); g.lineTo(rx + rw - 8, H); g.stroke(); g.setLineDash([]);
      const fold = g.createLinearGradient(rx, 0, rx + rw, 0); fold.addColorStop(0, 'rgba(0,0,0,.06)'); fold.addColorStop(.5, 'rgba(255,255,255,.08)'); fold.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = fold; g.fillRect(rx, 0, rw, H);
      /* the places, laid one by one through the invitation */
      const r = Math.max(34, Math.min(C.w * .2, 74)), keys = ['card', 'open', 'invite', 'couple', 'date', 'time', 'venue', 'verse'], rows = Math.max(2, Math.round(H / (r * 4.5)));
      const side = W > C.w + r * 4.5 ? r * 1.1 : r * .1;
      for (let i = 0; i < rows * 2; i++) { const row = i >> 1, L = i % 2 === 0, y = (row + .5) / rows * H, x = L ? C.x - side - r * .2 : C.x + C.w + side + r * .2, s = api.seg(keys[Math.min(keys.length - 1, Math.floor(i / (rows * 2) * keys.length))]);
        const a = s ? smooth(0, 1, (raw - s.a - (i % 3) * .5) / 1.6) : 1; if (a <= 0) continue; const S = setting(r, L ? 0 : 1);
        g.save(); g.globalAlpha = a; g.translate(x + (L ? -1 : 1) * (1 - a) * r * .6, y); g.rotate(L ? Math.PI / 2 : -Math.PI / 2); g.drawImage(S, -S.width / 2, -S.height * .56); g.restore(); }
      /* candlesticks on the runner above and below the card */
      const lit = smooth(0, 1, prog(api, u, 'open', 0, 2)), cs = Math.max(16, r * .42);
      if (C.y > cs * 1.5) for (const k of [-1, 0, 1]) candle(g, cx + k * rw * .3, C.y * .5, cs, t, k + 1, lit); else for (const k of [-1, 1]) candle(g, cx + k * (rw / 2 - cs), C.y + cs, cs * .8, t, k + 1, lit);
      if (H - C.y - C.h > cs * 1.5) for (const k of [-1, 0, 1]) candle(g, cx + k * rw * .3, C.y + C.h + (H - C.y - C.h) * .5, cs, t, k + 5, lit);
      /* warm light pools from the candles over the whole table, very slowly breathing */
      glow(g, cx, H * .5, Math.max(W, H) * .7, '#ffcf8a', .14 * lit * (.9 + .1 * Math.sin(t * 1.7)), 'soft-light');
      vignette(api, .38, '50,45,28', .4); grain(api, .045, t);
    };
  }
};
