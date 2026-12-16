/* Dust Jacket (Book Launch): a new hardback lies on a linen tablecloth in window light. The card is the front panel
   of its dust jacket. Behind it, the jacket unfolds as the invitation opens: the rounded spine with its gold bands turns
   into view on the left and the front flap swings out on the right, printed with its blurb; the cream page block
   shows beneath. Through the reading the light from the window slides slowly across the cloth, and at the ending a
   silk ribbon marker slips out below the pages. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, weave, fillTile, grainCSS } from '../lib.js';

export default {
  name: 'Dust Jacket', theme: '#d8cfbf',
  fn: "'Libre Caslon Display','Libre Caslon Text',Georgia,serif", ft: "'Libre Caslon Text',Georgia,serif",
  vcol: ['#d8cfbf', '#c9bfac', '#1f4a3c'],
  demo: { groom: { name: 'The Salt Road', short: 'The Salt Road', parents: 'a novel by Hana Siddiqui' }, solo: true, event: { label: 'Book launch' },
    bismillah: false, arabic: false, ending: 'Signed copies on the night.', blessing: { show: false },
    intro: { line1: 'A new book, out in the world', line2: 'You are invited to the launch of' }, closing: { english: 'A reading, a conversation and signed copies.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Libre+Caslon+Display&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap');
body.x-dust-jacket{--bg:#d8cfbf;--ink:#1c2a24;--soft:#5b6660;--name:#16241e;--acc:#a8432a;--door:#f3ecdc;--seal:#1f4a3c;--seal2:#2f6452;--sealInk:#f3ecdc;--uiSoft:#1c2a24;
 --mk:linear-gradient(90deg,#1f4a3c,#2f6452)}
body.x-dust-jacket #card:before{content:"";position:absolute;inset:0;border-radius:1px 3px 3px 1px;background:${grainCSS(.16, .9)},linear-gradient(90deg,rgba(0,0,0,.08),rgba(0,0,0,0) 3%),linear-gradient(175deg,#f8f2e4,#efe6d2);
 box-shadow:inset 0 0 0 1px rgba(0,0,0,.05),0 2px 3px rgba(0,0,0,.18),0 20px 44px rgba(60,48,30,.32)}
body.x-dust-jacket #card:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#1f4a3c,#1f4a3c) top/100% 3.6% no-repeat,linear-gradient(#1f4a3c,#1f4a3c) bottom/100% 3.6% no-repeat,
 linear-gradient(#c9a24a,#c9a24a) 0 3.6%/100% 2px no-repeat,linear-gradient(#c9a24a,#c9a24a) 0 96.2%/100% 2px no-repeat}
body.x-dust-jacket .nm{font-family:'Libre Caslon Display',serif;line-height:1.02;font-size:calc(clamp(32px,10.5cqw,62px)*var(--fs,1))}
body.x-dust-jacket .amp{font-style:italic;color:var(--acc)}
body.x-dust-jacket .k{letter-spacing:.26em;color:var(--acc);font-weight:700}
body.x-dust-jacket .day,body.x-dust-jacket .tm,body.x-dust-jacket .vn{font-family:'Libre Caslon Display',serif}
body.x-dust-jacket .l1,body.x-dust-jacket .en,body.x-dust-jacket .msg,body.x-dust-jacket .par{font-style:italic}
body.x-dust-jacket .rule{height:1px;background:#1c2a24;width:40px}
body.x-dust-jacket .orn{color:var(--acc)}
body.x-dust-jacket .door{background:linear-gradient(175deg,#f8f2e4,#ece2cc)}
body.x-dust-jacket #seal{font-family:'Libre Caslon Display',serif}
body.x-dust-jacket .btn{background:#f8f2e4;color:#1c2a24;border-color:rgba(0,0,0,.14)}body.x-dust-jacket .btn.solid{background:#1f4a3c;color:#f8f2e4;border-color:#1f4a3c}`,

  draw(api) {
    const linen = () => cached(api, 'linen', () => weave('#ddd4c3', 256, 3, 12));
    const cloth = () => cached(api, 'cloth', () => { const [w, h] = lowres(api, .35), n = noise(6);
      return field(w, h, (x, y) => { const v = fbm(n, x * 2.5, y * 1.5, 4), f = Math.sin((x * 3 + v * 2) * Math.PI), k = .92 + f * .05 + (v - .5) * .08; return [255 * k, 255 * k, 255 * k]; }); });
    /* the blurb on the flap: lines of grey type, set once */
    const blurb = (w, h) => cached(api, 'blurb' + Math.round(w), () => { const [c, g] = canvas(w, h), r = rng(5), m = w * .14, lh = Math.max(6, w * .045);
      g.fillStyle = '#f5eedd'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4a3c'; g.fillRect(0, 0, w, h * .036); g.fillRect(0, h * .964, w, h * .036);
      g.fillStyle = 'rgba(28,42,36,.5)'; let y = h * .16; for (let i = 0; i < 14 && y < h * .62; i++, y += lh * 1.6) { const lw = (w - m * 2) * (i % 5 === 4 ? .55 : .9 + r() * .1); g.fillRect(m, y, lw, lh * .55); }
      g.fillStyle = 'rgba(168,67,42,.7)'; g.fillRect(m, y + lh, (w - m * 2) * .4, lh * .7); y += lh * 3;
      g.fillStyle = 'rgba(28,42,36,.4)'; for (let i = 0; i < 5 && y < h * .9; i++, y += lh * 1.6) g.fillRect(m, y, (w - m * 2) * (.8 + r() * .2), lh * .5);
      return c; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = W < 600, T = at(api, u), raw = T.raw, P = T.P;
      fillTile(g, linen(), 0, 0, W, H); g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(cloth(), 0, 0, W, H); g.restore();
      /* window light: two soft panes sliding across the cloth */
      const wx = -W * .3 + P * W * .5; g.save(); g.globalCompositeOperation = 'soft-light'; g.filter = 'blur(28px)'; g.fillStyle = 'rgba(255,246,220,.9)';
      for (let i = 0; i < 2; i++) { const x = wx + i * W * .38; g.beginPath(); g.moveTo(x, -20); g.lineTo(x + W * .3, -20); g.lineTo(x + W * .5, H + 20); g.lineTo(x + W * .2, H + 20); g.fill(); } g.filter = 'none'; g.restore();
      const s0 = (api.seg('open') || api.seg('invite')).a, k = smooth(0, 1, (raw - s0 - .2) / 2.6), se = api.seg('end'), rib = se ? smooth(0, 1, (raw - se.a - .6) / 2) : 0;
      /* the boards and page block, just bigger than the jacket */
      const bx = C.x - 6, by = C.y - 7, bw = C.w + 12, bh = C.h + 14; g.save(); g.shadowColor = 'rgba(50,38,20,.45)'; g.shadowBlur = 40; g.shadowOffsetY = 16; g.fillStyle = '#1f4a3c'; g.fillRect(bx, by, bw, bh); g.restore();
      g.fillStyle = '#f1e8d4'; g.fillRect(C.x + C.w - 2, C.y - 3, 5, C.h + 6); g.fillRect(C.x, C.y + C.h - 2, C.w + 3, 5);
      g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = .6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(C.x + C.w - 1 + i, C.y - 2); g.lineTo(C.x + C.w - 1 + i, C.y + C.h + 2); g.stroke(); }
      /* the ribbon marker slips out at the bottom */
      if (rib > 0) { const rx = C.x + C.w * .62, ry = C.y + C.h, L = (mob ? (H - ry) * .8 : Math.min(120, (H - ry) * .8)) * rib, sw = Math.sin(t * .9) * 4;
        g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 4; g.shadowOffsetY = 2; const rg = g.createLinearGradient(rx - 5, 0, rx + 5, 0); rg.addColorStop(0, '#7e1d1d'); rg.addColorStop(.5, '#b23a32'); rg.addColorStop(1, '#7e1d1d'); g.fillStyle = rg;
        g.beginPath(); g.moveTo(rx - 5, ry); g.quadraticCurveTo(rx - 5 + sw, ry + L * .5, rx - 5 + sw * 1.6, ry + L); g.lineTo(rx + sw * 1.6, ry + L - 6); g.lineTo(rx + 5 + sw * 1.6, ry + L); g.quadraticCurveTo(rx + 5 + sw, ry + L * .5, rx + 5, ry); g.fill(); g.restore(); }
      /* the spine turning into view on the left: a rounded cylinder with gold bands */
      const sw = Math.min(mob ? C.x - 2 : C.w * .13, mob ? 26 : 90) * k; if (sw > 1) { const sx = C.x - sw;
        const sg = g.createLinearGradient(sx, 0, C.x, 0); sg.addColorStop(0, '#0f2a21'); sg.addColorStop(.35, '#2f6452'); sg.addColorStop(.55, '#285a49'); sg.addColorStop(1, '#14352b');
        g.save(); g.shadowColor = 'rgba(40,30,15,.4)'; g.shadowBlur = 18; g.shadowOffsetX = -6; g.fillStyle = sg; g.beginPath(); g.roundRect(sx, C.y - 3, sw + 2, C.h + 6, [6, 0, 0, 6]); g.fill(); g.restore();
        const gold = (y, h) => { const gg = g.createLinearGradient(sx, 0, C.x, 0); gg.addColorStop(0, '#8a6a26'); gg.addColorStop(.4, '#f1d98e'); gg.addColorStop(1, '#9b7a30'); g.fillStyle = gg; g.fillRect(sx + 1, y, sw, h); };
        [.06, .08, .9, .92].forEach(f => gold(C.y + C.h * f, 1.6)); gold(C.y + C.h * .3, C.h * .004 + 1); gold(C.y + C.h * .7, C.h * .004 + 1);
        g.save(); g.translate(sx + sw / 2, C.y + C.h * .5); g.fillStyle = '#e9cf85'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, r = i % 2 ? sw * .1 : sw * .24; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.restore();
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(C.x - 2, C.y - 3, 2, C.h + 6); }
      /* the front flap swings out on the right, hinged at the fore-edge */
      const room = W - C.x - C.w - (mob ? 0 : 30), fw = mob ? 0 : Math.min(C.w * .44, room * .85); if (fw > 20 && k > 0) { const vis = fw * k, fx = C.x + C.w + 3, b = blurb(Math.round(fw), Math.round(C.h));
        g.save(); g.shadowColor = 'rgba(40,30,15,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.fillStyle = '#efe6d2'; g.fillRect(fx, C.y, vis, C.h); g.restore();
        g.save(); g.beginPath(); g.rect(fx, C.y, vis, C.h); g.clip(); g.drawImage(b, fx, C.y, vis, C.h); g.restore();
        const fs = g.createLinearGradient(fx, 0, fx + vis, 0); fs.addColorStop(0, `rgba(60,40,20,${.35 * (1 - k) + .12})`); fs.addColorStop(.15, 'rgba(60,40,20,0)'); fs.addColorStop(1, `rgba(255,255,255,${.15 * (1 - k)})`); g.fillStyle = fs; g.fillRect(fx, C.y, vis, C.h);
        g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(fx, C.y, 1, C.h); }
      /* on a phone the head of the book shows above the jacket: the headband and the gilt top edge */
      if (mob && k > 0) { const hb = Math.min(10, C.y * .25) * k; g.fillStyle = '#e9d9b0'; g.fillRect(C.x + 4, C.y - hb, C.w - 6, hb); g.fillStyle = 'rgba(120,90,40,.35)'; for (let x = C.x + 6; x < C.x + C.w - 4; x += 3) g.fillRect(x, C.y - hb, 1, hb); }
      glow(g, C.x + C.w * .3, C.y, Math.max(C.w, C.h), '#fff7e2', .08);
      vignette(api, .28, '60,48,30', .5); grain(api, .035, t);
    };
  }
};
