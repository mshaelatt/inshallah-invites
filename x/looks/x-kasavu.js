/* Kasavu & Nilavilakku (Kerala wedding): handloom off-white cotton with a woven gold kasavu border, a tall brass
   nilavilakku lamp beside the invitation with five flickering wicks, jasmine and a few petals on the cloth. */
import { TAU, rng, cached, canvas, weave, fillTile, glow, grain, vignette, shadow, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Kasavu & Nilavilakku', theme: '#efe6d2',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#c9b48a', '#e8dcc2', '#fbf6ea'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Cormorant+SC:wght@600&family=Noto+Serif+Malayalam:wght@500&display=swap');
body.x-kasavu{--bg:#efe6d2;--ink:#3e2c14;--soft:#7a6440;--name:#6b4a12;--acc:#a8802c;--door:#fbf6ea;--seal:#8a5a12;--seal2:#d6a640;--sealInk:#fbf3e0;--uiSoft:#5a4422;
 --mk:linear-gradient(160deg,#8a6420,#e8c56c 40%,#a67c2a 62%,#f0d488)}
body.x-kasavu #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:${grainCSS(.14,1.4)},linear-gradient(180deg,#fdfaf2,#f6efdf);
 box-shadow:inset 0 -26px 0 -14px #f6efdf,inset 0 -30px 0 -14px #c99a3c,inset 0 -33px 0 -14px #f6efdf,inset 0 -36px 0 -14px #b8892e,0 22px 40px rgba(80,55,15,.25)}
body.x-kasavu #card:after{content:"";position:absolute;left:0;right:0;bottom:0;height:18px;border-radius:0 0 6px 6px;background:repeating-linear-gradient(90deg,#d8ac4c 0 2px,#b48628 2px 3px,#efcf7c 3px 4px);opacity:.95}
body.x-kasavu .door{background:${grainCSS(.14,1.4)},#fbf6ea;box-shadow:inset 0 -12px 0 -6px #c99a3c,0 14px 30px rgba(80,55,15,.2)}
body.x-kasavu .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.22em;color:var(--acc)}
body.x-kasavu .nm{font-weight:600;background:linear-gradient(100deg,#7a5414,#c99a3c 40%,#6b4a12 70%,#b8892e);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-kasavu .rule{background:linear-gradient(90deg,transparent,#b8892e,transparent)}
body.x-kasavu .btn.solid{background:#6b4a12;border-color:#6b4a12;color:#fbf3e0}`,

  draw(api) {
    const R = rng(66);
    const cloth = () => cached(api, 'cloth', () => weave('#efe6d2', 192, 2, 6));
    const gold = () => cached(api, 'gold', () => weave('#c99a3c', 96, 2, 9));
    /* the lamp, drawn once at its size: base, stem with knots, the oil dish, and a crown on top */
    const lamp = h => cached(api, 'lamp' + Math.round(h), () => { const w = h * .42, [c, q] = canvas(w, h), m = w / 2;
      const brass = (x0, x1) => { const gr = q.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#5a3a0e'); gr.addColorStop(.25, '#c9932e'); gr.addColorStop(.42, '#fbe6a2'); gr.addColorStop(.6, '#b07a22'); gr.addColorStop(.85, '#6a4410'); gr.addColorStop(1, '#3a2408'); return gr; };
      const disc = (y, rw, rh) => { q.fillStyle = brass(m - rw, m + rw); q.beginPath(); q.ellipse(m, y, rw, rh, 0, 0, TAU); q.fill(); };
      /* base */
      q.fillStyle = brass(m - w * .46, m + w * .46); q.beginPath(); q.moveTo(m - w * .46, h * .97); q.quadraticCurveTo(m - w * .44, h * .86, m - w * .12, h * .82); q.lineTo(m + w * .12, h * .82); q.quadraticCurveTo(m + w * .44, h * .86, m + w * .46, h * .97); q.closePath(); q.fill();
      disc(h * .97, w * .46, h * .015);
      /* stem with knots */
      q.fillStyle = brass(m - w * .055, m + w * .055); q.fillRect(m - w * .055, h * .3, w * .11, h * .53);
      for (const [y, s] of [[.8, .16], [.66, .11], [.52, .13], [.38, .1], [.31, .14]]) disc(h * y, w * s, h * .022);
      /* oil dish with five spouts */
      q.fillStyle = brass(m - w * .48, m + w * .48); q.beginPath(); q.moveTo(m - w * .48, h * .245); q.quadraticCurveTo(m, h * .36, m + w * .48, h * .245); q.closePath(); q.fill();
      disc(h * .245, w * .48, h * .026); q.fillStyle = 'rgba(40,20,0,.55)'; q.beginPath(); q.ellipse(m, h * .245, w * .4, h * .016, 0, 0, TAU); q.fill();
      /* crown: a small bird-topped spire */
      q.fillStyle = brass(m - w * .05, m + w * .05); q.fillRect(m - w * .03, h * .15, w * .06, h * .09); disc(h * .16, w * .07, h * .012);
      q.beginPath(); q.moveTo(m, h * .1); q.quadraticCurveTo(m + w * .07, h * .13, m, h * .16); q.quadraticCurveTo(m - w * .07, h * .13, m, h * .1); q.fill();
      return c; });
    const flame = (g, x, y, s, t, i) => { const f = 1 + Math.sin(t * 9 + i * 2.1) * .08 + Math.sin(t * 23 + i) * .05, sw = Math.sin(t * 3 + i) * s * .15, hh = s * 2.6 * f;
      glow(g, x, y - hh * .4, s * 7, '#ffb048', .18); const fg = g.createRadialGradient(x, y - hh * .25, 1, x, y - hh * .35, hh); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(.3, '#ffd77a'); fg.addColorStop(.7, 'rgba(255,140,30,.8)'); fg.addColorStop(1, 'rgba(255,90,20,0)');
      g.fillStyle = fg; g.beginPath(); g.moveTo(x, y - hh); g.bezierCurveTo(x + s + sw, y - hh * .45, x + s * .6, y, x, y); g.bezierCurveTo(x - s * .6, y, x - s + sw, y - hh * .45, x, y - hh); g.fill(); };
    const PET = Array.from({ length: 26 }, () => ({ x: R(), y: R(), a: R() * TAU, k: R(), s: .6 + R() * .6 }));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      fillTile(g, cloth(), 0, 0, W, H);
      /* the cloth lies in soft folds */
      for (let i = 0; i < 6; i++) { const x = W * (i / 5) + Math.sin(i * 3) * 40, gr = g.createLinearGradient(x - 80, 0, x + 80, 0); gr.addColorStop(0, 'rgba(120,90,40,0)'); gr.addColorStop(.5, 'rgba(120,90,40,.07)'); gr.addColorStop(.52, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - 80, 0, 160, H); }
      /* the kasavu border: woven gold bands near the bottom edge, a shine travelling along the zari */
      const by = H - Math.max(60, H * .1);
      for (const [y, h] of [[by, Math.max(26, H * .04)], [by + Math.max(34, H * .052), 6], [by - 12, 4]]) { fillTile(g, gold(), 0, y, W, h); const sx = ((t * 40 + T.raw * 30) % (W + 400)) - 200, sg = g.createLinearGradient(sx - 160, 0, sx + 160, 0);
        sg.addColorStop(0, 'rgba(255,240,190,0)'); sg.addColorStop(.5, 'rgba(255,240,190,.55)'); sg.addColorStop(1, 'rgba(255,240,190,0)'); g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = sg; g.fillRect(0, y, W, h); g.restore(); }
      /* jasmine buds and a few marigold petals on the cloth */
      for (const p of PET) { const x = p.x * W, y = p.y * H; if (x > C.x - 10 && x < C.x + C.w + 10 && y > C.y - 10 && y < C.y + C.h + 10) continue;
        g.save(); g.translate(x, y); g.rotate(p.a); shadow(g, q => { q.fillStyle = p.k < .75 ? '#fbfbf4' : '#f29a2a'; q.beginPath(); q.ellipse(0, 0, 7 * p.s, 3.2 * p.s, 0, 0, TAU); q.fill(); }, 4, 2, .2);
        if (p.k < .75) { g.fillStyle = 'rgba(160,190,90,.8)'; g.beginPath(); g.ellipse(-6 * p.s, 0, 2.4 * p.s, 1.6 * p.s, 0, 0, TAU); g.fill(); } g.restore(); }
      /* the lamp: beside the card where there is room, otherwise one each side at the foot of the screen */
      const room = (W - C.w) / 2, lit = smooth(0, 1, prog(api, u, 'open', -1, 3));
      const spots = room > 150 ? [[C.x - room * .5, C.y + C.h, Math.min(H * .7, C.h * .85)], [C.x + C.w + room * .5, C.y + C.h, Math.min(H * .7, C.h * .85)]] : [];
      if (!spots.length && lit > 0) for (const x of [W * .1, W * .9]) glow(g, x, H * .97, H * .25, '#ffb550', .3 * lit, 'soft-light');
      for (const [x, foot, h] of spots) { const L = lamp(h), w = L.width;
        glow(g, x, foot - h * .78, h * .9, '#ffbe60', .22 * lit, 'soft-light');
        shadow(g, q => q.drawImage(L, x - w / 2, foot - h), 22, 14, .35);
        if (lit > 0) { g.save(); g.globalAlpha = lit; for (let i = 0; i < 5; i++) { const fx = x + (i - 2) * w * .21, fy = foot - h * .76 + Math.abs(i - 2) * h * .004; flame(g, fx, fy, Math.max(4, h * .026), t, i); } g.restore(); } }
      vignette(api, .3, '70,50,20', .45); grain(api, .035, t);
    };
  }
};
