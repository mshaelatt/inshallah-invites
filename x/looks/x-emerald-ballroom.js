/* Emerald Ballroom (Annual Gala): deep emerald velvet under warm light. Above the card a white chandelier is
   blind-embossed into the velvet, its tiers rising out of the pile one by one as the evening's details arrive; crystal
   drops catch the light and glint. Soft folds move through the cloth and a gentle sheen follows the light. */
import { TAU, rng, noise, fbm, field, cached, lowres, glow, grain, vignette, at, prog, smooth } from '../lib.js';

export default {
  name: 'Emerald Ballroom', theme: '#04241a',
  fn: "'Bodoni Moda','Didot',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#04241a', '#0a3b2b', '#e9e4d6'],
  demo: { groom: { name: 'Al Noor Excellence Awards', short: 'Al Noor Awards', parents: 'hosted by Al Noor Group' }, solo: true, event: { label: 'Gala dinner' },
    bismillah: false, arabic: false, ending: 'An evening to remember', blessing: { show: false },
    intro: { line1: 'An evening of celebration', line2: 'You are invited to' }, closing: { english: 'Dress code: black tie.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,400;0,500;0,700;1,400&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
body.x-emerald-ballroom{--bg:#04241a;--ink:#f4f1e8;--soft:#cfd9d1;--name:#ffffff;--acc:#e9e4d6;--door:#073525;--seal:#f4f1e8;--seal2:#ffffff;--sealInk:#06301f;--uiSoft:#f4f1e8;
 --mk:linear-gradient(170deg,#ffffff,#e4e0d4 45%,#b9c4bb 70%,#ffffff)}
body.x-emerald-ballroom #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:radial-gradient(ellipse at 35% 20%,rgba(255,255,255,.09),transparent 55%),
 repeating-linear-gradient(115deg,rgba(255,255,255,.012) 0 2px,rgba(0,0,0,.02) 2px 4px),linear-gradient(170deg,#0c4a35,#06301f 55%,#0a3d2b);
 box-shadow:0 30px 70px rgba(0,10,5,.6),inset 0 0 40px rgba(0,0,0,.35)}
body.x-emerald-ballroom #card:after{content:"";position:absolute;inset:14px;border-radius:3px;pointer-events:none;border:1px solid rgba(255,255,255,.5);
 box-shadow:1px 1px 0 rgba(0,0,0,.35),inset 1px 1px 0 rgba(0,0,0,.3),-1px -1px 0 rgba(255,255,255,.15),0 0 0 5px transparent,0 0 0 6px rgba(255,255,255,.22)}
body.x-emerald-ballroom .sc{text-shadow:0 1px 0 rgba(0,0,0,.35)}
body.x-emerald-ballroom .nm{font-family:'Bodoni Moda',serif;font-weight:400;letter-spacing:.01em;line-height:1.06;color:#fff;text-shadow:1px 1px 0 rgba(0,0,0,.35),-1px -1px 0 rgba(255,255,255,.12)}
body.x-emerald-ballroom .k{font-family:'Bodoni Moda',serif;letter-spacing:.34em;text-transform:uppercase;color:#e9e4d6;font-size:calc(clamp(10px,2.6cqw,13px)*var(--fs,1))}
body.x-emerald-ballroom .day{font-family:'Bodoni Moda',serif;font-weight:400}
body.x-emerald-ballroom .tm,body.x-emerald-ballroom .vn{font-family:'Bodoni Moda',serif;font-weight:400}
body.x-emerald-ballroom .mkt{font-family:'Bodoni Moda',serif;font-style:italic;color:#fff}
body.x-emerald-ballroom .rule{background:linear-gradient(90deg,transparent,#f4f1e8,transparent)}
body.x-emerald-ballroom .orn{color:#f4f1e8}
body.x-emerald-ballroom .door{background:repeating-linear-gradient(115deg,rgba(255,255,255,.012) 0 2px,rgba(0,0,0,.02) 2px 4px),linear-gradient(170deg,#0c4a35,#06301f);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
body.x-emerald-ballroom #seal{font-family:'Bodoni Moda',serif}
body.x-emerald-ballroom .btn{background:rgba(6,48,31,.9);color:#f4f1e8;border-color:rgba(255,255,255,.35)}body.x-emerald-ballroom .btn.solid{background:#f4f1e8;color:#06301f;border-color:#f4f1e8}`,

  draw(api) {
    /* velvet: pile noise and slow broad folds, lit from above; made once */
    const velvet = () => cached(api, 'vel', () => { const [w, h] = lowres(api, api.mobile ? .4 : .5), n = noise(31), n2 = noise(7);
      return field(w, h, (x, y) => { const f = fbm(n, x * 2.2, y * 1.4, 4), pile = fbm(n2, x * 90, y * 90, 2), sh = Math.pow(Math.abs(Math.sin((x * 1.3 + f * 1.6) * Math.PI)), 3), k = .55 + f * .5 + sh * .35 + (pile - .5) * .12;
        return [6 * k + sh * 10, 58 * k + sh * 22, 40 * k + sh * 14]; }); });
    /* an embossed stroke: white face plus a shadow under-right and a highlight top-left, so it reads as raised */
    const emb = (g, path, w, a) => { if (a <= 0) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w;
      g.translate(1.6, 2); g.strokeStyle = `rgba(0,12,6,${.55 * a})`; g.stroke(path); g.translate(-3, -3.4); g.strokeStyle = `rgba(255,255,255,${.25 * a})`; g.stroke(path); g.translate(1.4, 1.4);
      g.strokeStyle = `rgba(244,241,232,${.92 * a})`; g.stroke(path); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      g.drawImage(velvet(), 0, 0, W, H);
      /* the sheen drifts slowly across the pile */
      const sx = W * (.3 + .4 * Math.sin(t * .07)), sh = g.createRadialGradient(sx, H * .15, 0, sx, H * .15, Math.max(W, H) * .7); sh.addColorStop(0, 'rgba(160,255,210,.12)'); sh.addColorStop(1, 'rgba(160,255,210,0)');
      g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
      /* chandeliers: one over the card when there is room above it, otherwise a pair in the free space beside it */
      const room = C.y, side = C.x, spots = room > 160 ? [[W / 2, Math.max(10, room - Math.min(room * .9, 260) - 4), Math.min(room * .9, 260)]]
        : side > 170 ? [[side / 2, H * .06, Math.min(side * .8, H * .5)], [W - side / 2, H * .06, Math.min(side * .8, H * .5)]] : [];
      const k1 = prog(api, u, 'open', 0, 2.5), k2 = prog(api, u, 'invite', 0, 2.5), k3 = prog(api, u, 'couple', 0, 2.5), k4 = prog(api, u, 'date', 0, 2.5), on = prog(api, u, 'time', 0, 3);
      spots.forEach(([cx, top, s], ci) => {
      const lw = Math.max(1.4, s * .012);
      { const p = new Path2D(); p.moveTo(cx, 0); p.lineTo(cx, top + s * .14); p.moveTo(cx - s * .04, top + s * .14); p.lineTo(cx + s * .04, top + s * .14); emb(g, p, lw, smooth(0, 1, k1)); }
      /* tiers of arms: each an arc of S-curves with candle cups and hanging crystal drops */
      const drop = (x, y, a, i) => { if (a <= 0) return; const r = s * .018, sw = Math.sin(t * 1.1 + i + ci) * 1.5; g.save(); g.translate(x + sw, y);
        g.globalAlpha *= a; g.strokeStyle = 'rgba(244,241,232,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(-sw, -s * .06); g.lineTo(0, -r); g.stroke();
        g.fillStyle = '#f4f1e8'; g.beginPath(); g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r * 2.2); g.lineTo(-r, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,20,10,.35)'; g.beginPath(); g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r * 2.2); g.fill();
        const gl = Math.pow(Math.max(0, Math.sin(t * 1.7 + i * 2.3 + ci * 1.3)), 30); if (gl > .05) { g.globalCompositeOperation = 'lighter'; glow(g, 0, 0, r * 6, '#ffffff', gl * .8); g.strokeStyle = `rgba(255,255,255,${gl})`; g.lineWidth = 1; g.beginPath(); g.moveTo(-r * 4, 0); g.lineTo(r * 4, 0); g.moveTo(0, -r * 4); g.lineTo(0, r * 4); g.stroke(); }
        g.restore(); };
      const tier = (y, w, n, a) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const x = cx - w / 2 + w * i / (n - 1);
          p.moveTo(cx, y - s * .08); p.bezierCurveTo(cx + (x - cx) * .3, y + s * .08, x - (x - cx) * .25, y + s * .1, x, y); p.moveTo(x - s * .025, y); p.lineTo(x + s * .025, y); p.moveTo(x, y); p.lineTo(x, y - s * .05); }
        emb(g, p, lw, a); for (let i = 0; i < n; i++) { const x = cx - w / 2 + w * i / (n - 1); drop(x, y + s * .08, a, i); } };
      { const p = new Path2D(), y0 = top + s * .14; p.ellipse(cx, y0 + s * .08, s * .06, s * .08, 0, 0, TAU); p.moveTo(cx, y0 + s * .16); p.lineTo(cx, top + s * .78); p.ellipse(cx, top + s * .8, s * .05, s * .03, 0, 0, TAU); emb(g, p, lw, smooth(0, 1, k1)); }
      tier(top + s * .34, s * .5, 3, smooth(0, 1, k2)); tier(top + s * .52, s * .8, 5, smooth(0, 1, k3)); tier(top + s * .7, s * .62, 4, smooth(0, 1, k4));
      { const p = new Path2D(), y = top + s * .84; p.moveTo(cx, y); p.lineTo(cx, y + s * .06); emb(g, p, lw, smooth(0, 1, k4)); drop(cx, y + s * .1, smooth(0, 1, k4), 9); }
      /* a warm pool of light round it, from the time onwards */
      if (on > 0) glow(g, cx, top + s * .55, s * 1.1, '#fff2d0', .12 * on * (.92 + .08 * Math.sin(t * 2 + ci)));
      });
      /* on narrow screens a band of embossed swags with drops runs along the top and bottom instead */
      if (!spots.length) { const n = 5, w = W / n, sw = Math.min(26, Math.max(10, C.y - 6)); [0, 1].forEach(b => { const y = b ? H - 4 : 2, d = b ? -1 : 1, p = new Path2D();
        for (let i = 0; i < n; i++) { p.moveTo(i * w, y); p.quadraticCurveTo(i * w + w / 2, y + d * sw * 1.6, (i + 1) * w, y); } emb(g, p, 1.4, smooth(0, 1, b ? k3 : k1)); }); }
      /* embossed border round the whole velvet panel */
      const m = mob ? 10 : 20; g.save(); g.strokeStyle = 'rgba(0,12,6,.5)'; g.lineWidth = 1.2; g.strokeRect(m + 1.5, m + 1.5, W - m * 2, H - m * 2); g.strokeStyle = 'rgba(244,241,232,.38)'; g.strokeRect(m, m, W - m * 2, H - m * 2); g.restore();
      vignette(api, .55, '0,10,5', .4); grain(api, .045, t);
    };
  }
};
