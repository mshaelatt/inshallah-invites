/* Marbled Covenant (Nikah): rose and ivory cotton paper with hand-pulled marbled bands along the top and bottom,
   blind-debossed rules like a nikah contract, a fountain pen at rest, and window light that crosses the desk. */
import { TAU, rng, noise, fbm, field, cached, lowres, glow, grain, vignette, paperTile, fillTile, shadow, at, grainCSS, deckle, hex } from '../lib.js';

const CARD = deckle(12, 40, .8);
export default {
  name: 'Marbled Covenant', theme: '#efe4da',
  fn: "'Pinyon Script',cursive", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#b68f8a', '#e7cfc8', '#fbf3ee'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+SC:wght@500;600&display=swap');
body.x-covenant{--bg:#efe4da;--ink:#4a2e2c;--soft:#7d5e58;--name:#7a3b3e;--acc:#a8706a;--door:#f8f0e8;--seal:#7a3b3e;--seal2:#b5636a;--sealInk:#f8ece4;--uiSoft:#7d5e58;
 --mk:linear-gradient(160deg,#7a3b3e,#b5636a 45%,#8e4a4c 70%,#a8706a)}
body.x-covenant #card:before{content:"";position:absolute;inset:0;background:${grainCSS(.2)},linear-gradient(160deg,#fffaf3,#f7ede3);clip-path:${CARD};filter:drop-shadow(0 18px 30px rgba(90,50,40,.25))}
body.x-covenant #card:after{content:"";position:absolute;inset:5.5%;border:1px solid rgba(168,112,106,.55);box-shadow:inset 0 0 0 4px #fbf4ec,inset 0 0 0 5px rgba(168,112,106,.3);pointer-events:none}
body.x-covenant .door{background:${grainCSS(.2)},#f8f0e8;box-shadow:inset 0 0 0 1px rgba(168,112,106,.5),0 14px 34px rgba(90,50,40,.2)}
body.x-covenant .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.22em;color:var(--acc)}
body.x-covenant .nm{font-size:calc(clamp(38px,12.5cqw,72px)*var(--fs,1));line-height:1.1}
body.x-covenant .rule{background:linear-gradient(90deg,transparent,#a8706a,transparent)}
body.x-covenant .btn.solid{background:#7a3b3e;border-color:#7a3b3e;color:#fbf3ee}`,

  draw(api) {
    const R = rng(5);
    /* marbling: stone-pattern ebru pulled through with a comb, rose, ivory, sage and plum veins */
    const marb = () => cached(api, 'marb', () => { const w = Math.ceil(api.W * .6) + 200, h = Math.ceil(Math.max(90, api.H * .16) * .6), n = noise(31), n2 = noise(8);
      const C = ['#c98f8f', '#f4e6dc', '#9fae96', '#e8b9b2', '#7d4b57', '#f7eee6'].map(hex);
      return field(w, h, (x, y) => { const X = x * 9, Y = y * 2.2, wx = fbm(n, X * .5, Y, 4) * 2.4, comb = Math.sin(X * 1.7 + wx * 3) * .5 + Math.sin(Y * 6 + wx) * .2;
        const v = fbm(n2, X * .35 + comb, Y + wx * .6, 5) * C.length * 1.6, i = Math.floor(v) % C.length, f = v - Math.floor(v), j = (i + 1) % C.length, e = Math.pow(f, 7);
        const line = Math.pow(1 - Math.abs(Math.sin((X * .9 + wx * 2.5) * Math.PI)), 60) * .6;
        return C[i].map((c, k) => (c + (C[j][k] - c) * e) * (1 - line) + 80 * line); }); });
    const tile = () => cached(api, 'paper', () => paperTile('#f6ece2', 12, .8));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), bandH = Math.max(90, H * .16);
      const still = () => { const g = api.cx2(); fillTile(g, tile(), 0, 0, W, H);
      /* blind-debossed rules across the sheet: a dark line with a light line under it */
      g.save(); for (let y = bandH + 40; y < H - bandH - 20; y += 34) { g.fillStyle = 'rgba(120,80,70,.09)'; g.fillRect(0, y, W, 1); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, y + 1, W, 1); } g.restore();
      /* the two marbled bands drift very slowly, as if the paper was just lifted */
      const m = marb(), off = (t * 3 + T.raw * 6) % 200;
      for (const [y, flip] of [[0, false], [H - bandH, true]]) { g.save(); g.translate(0, y); if (flip) { g.translate(W, bandH); g.scale(-1, -1); }
        g.drawImage(m, -off, 0, W + 200, bandH);
        const e = g.createLinearGradient(0, bandH - 10, 0, bandH); e.addColorStop(0, 'rgba(246,236,226,0)'); e.addColorStop(1, 'rgba(246,236,226,.9)'); g.fillStyle = e; g.fillRect(0, bandH - 10, W, 10);
        g.fillStyle = 'rgba(90,50,40,.18)'; g.fillRect(0, bandH, W, 1.2); g.restore(); }
      /* a fountain pen resting at the lower right, with its shadow */
      { const px = Math.min(W - 40, C.x + C.w + Math.max(30, (W - C.x - C.w) * .35)), py = H - bandH - 30, L = Math.min(260, H * .32);
        g.save(); g.translate(px, py); g.rotate(-1.15);
        shadow(g, q => { q.fillStyle = '#1b1416'; q.beginPath(); q.roundRect(-L * .5, -7, L * .78, 14, 7); q.fill(); }, 14, 10, .35);
        const b = g.createLinearGradient(0, -7, 0, 7); b.addColorStop(0, '#5a3a40'); b.addColorStop(.35, '#2a1a1e'); b.addColorStop(.6, '#120a0c'); b.addColorStop(1, '#3a2428'); g.fillStyle = b; g.beginPath(); g.roundRect(-L * .5, -7, L * .78, 14, 7); g.fill();
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-L * .46, -4.5, L * .7, 1.4);
        const gb = g.createLinearGradient(0, -7, 0, 7); gb.addColorStop(0, '#f3dca0'); gb.addColorStop(.5, '#a77a2c'); gb.addColorStop(1, '#e8c77c'); g.fillStyle = gb; g.fillRect(L * .02, -7, 6, 14); g.fillRect(-L * .12, -7.5, L * .22, 2.2);
        const nb = g.createLinearGradient(0, -5, 0, 5); nb.addColorStop(0, '#f6e2a8'); nb.addColorStop(.5, '#b8873a'); nb.addColorStop(1, '#efcf86'); g.fillStyle = nb;
        g.beginPath(); g.moveTo(L * .28, -6); g.quadraticCurveTo(L * .44, -2, L * .5, 0); g.quadraticCurveTo(L * .44, 2, L * .28, 6); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(L * .33, 0); g.lineTo(L * .49, 0); g.stroke(); g.restore(); } };
      /* phones: the desk (its bands drift 3px a second) is repainted a dozen times a second and copied in between */
      if (api.lite) api.still('desk', t, .08, still); else still();
      /* window light: a soft pool that crosses the desk through the invitation, with the shadow of the glazing bars */
      const lx = W * (-.1 + 1.2 * T.P), ly = H * .42;
      g.save(); g.globalCompositeOperation = 'soft-light'; const L = g.createRadialGradient(lx, ly, 10, lx, ly, Math.max(W, H) * .6); L.addColorStop(0, 'rgba(255,240,215,.9)'); L.addColorStop(1, 'rgba(120,80,70,.5)'); g.fillStyle = L; g.fillRect(0, 0, W, H); g.restore();
      vignette(api, .28, '70,40,35', .45); grain(api, .04, t);
    };
  }
};
