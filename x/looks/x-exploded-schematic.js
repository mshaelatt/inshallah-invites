/* Exploded Schematic (Robotics & IoT expo): an engineer's exploded view of a robot arm on drafting vellum with a
   faint grid. At the start the parts sit together behind the card; through the invitation they fly apart along
   dashed assembly lines to their places round it (base, turntable, shoulder servo, arms, wrist, gripper), each
   drawn as shaded anodised aluminium with orange servo housings, and each gets a numbered callout. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, paperTile, fillTile, grainCSS } from '../lib.js';

const OR = '#e8692a', INK = '#1d2a36';

export default {
  name: 'Exploded Schematic', theme: '#eef0ec',
  fn: "'Barlow Condensed','Arial Narrow',sans-serif", ft: "'Barlow','Helvetica Neue',Arial,sans-serif",
  vcol: ['#eef0ec', '#d9ddd6', OR],
  demo: { groom: { name: 'Malabar Robotics Expo 2027', short: 'MRX', parents: 'organised by Al Noor Events' }, solo: true, event: { label: 'Expo' },
    bismillah: false, arabic: false, ending: 'See you there', blessing: { show: false },
    intro: { line1: 'See it, try it, take it home', line2: 'You are invited to visit' }, closing: { english: 'Entry is free. See you there.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Barlow:ital,wght@0,400;0,500;1,400&family=Share+Tech+Mono&display=swap');
body.x-exploded-schematic{--bg:#eef0ec;--ink:${INK};--soft:#52606c;--name:${INK};--acc:${OR};--door:#f7f8f5;--seal:${OR};--seal2:#ff9a62;--sealInk:#ffffff;--uiSoft:${INK};
 --mk:linear-gradient(160deg,${INK},#3f5466 45%,${OR} 80%,${INK})}
body.x-exploded-schematic #card{width:min(78vw,420px);height:min(66svh,600px);filter:drop-shadow(0 10px 18px rgba(30,40,50,.16))}
body.x-exploded-schematic #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:${grainCSS(.08, 1)},linear-gradient(rgba(29,42,54,.05) 1px,transparent 1px) 0 0/12px 12px,linear-gradient(90deg,rgba(29,42,54,.05) 1px,transparent 1px) 0 0/12px 12px,#fbfbf8;box-shadow:inset 0 0 0 1px rgba(29,42,54,.5),inset 0 0 0 6px #fbfbf8,inset 0 0 0 7px rgba(29,42,54,.35)}
body.x-exploded-schematic #card:after{content:"DWG  INV-01   ·   SHEET 1 OF 1   ·   SCALE 1:1";position:absolute;left:7px;right:7px;bottom:7px;height:22px;border-top:1px solid rgba(29,42,54,.4);font:400 10px/22px 'Share Tech Mono',monospace;letter-spacing:.14em;color:#52606c;text-align:center;pointer-events:none}
body.x-exploded-schematic .nm{font-family:var(--fn);font-weight:700;text-transform:uppercase;letter-spacing:.02em;line-height:.98;font-size:calc(clamp(28px,10cqw,56px)*var(--fs,1))}
body.x-exploded-schematic .k{font-family:'Share Tech Mono',monospace;letter-spacing:.24em;color:${OR}}
body.x-exploded-schematic .day,body.x-exploded-schematic .tm,body.x-exploded-schematic .vn,body.x-exploded-schematic .mkt{font-family:'Barlow Condensed',sans-serif;font-weight:600}
body.x-exploded-schematic .l1,body.x-exploded-schematic .par,body.x-exploded-schematic .wd,body.x-exploded-schematic .pl,body.x-exploded-schematic .en,body.x-exploded-schematic .msg{font-style:normal}
body.x-exploded-schematic .rule{height:1px;background:${INK};box-shadow:0 0 0 0;position:relative}
body.x-exploded-schematic .orn{color:${OR}}
body.x-exploded-schematic .door{background:linear-gradient(rgba(29,42,54,.05) 1px,transparent 1px) 0 0/12px 12px,linear-gradient(90deg,rgba(29,42,54,.05) 1px,transparent 1px) 0 0/12px 12px,#fbfbf8;box-shadow:inset 0 0 0 1px rgba(29,42,54,.45)}
body.x-exploded-schematic #seal{font-family:'Barlow Condensed',sans-serif;font-weight:700}
body.x-exploded-schematic #cardHint{font-family:'Share Tech Mono',monospace;color:#52606c}
body.x-exploded-schematic .btn{background:rgba(251,251,248,.95);color:${INK};border-color:rgba(29,42,54,.3)}body.x-exploded-schematic .btn.solid{background:${OR};color:#fff;border-color:${OR}}`,

  draw(api) {
    /* shaded metal helpers: an upright cylinder in a three-quarter view, and a rounded bar */
    const metal = (g, x0, x1, c1, c2, c3) => { const m = g.createLinearGradient(x0, 0, x1, 0); m.addColorStop(0, c1); m.addColorStop(.3, c2); m.addColorStop(.55, c3); m.addColorStop(1, c1); return m; };
    const cyl = (g, x, y, r, h, col = ['#8f9aa4', '#e9eef2', '#b9c2ca'], topc = '#d5dce2') => { const e = r * .38;
      g.fillStyle = metal(g, x - r, x + r, ...col); g.beginPath(); g.ellipse(x, y + h, r, e, 0, 0, Math.PI); g.lineTo(x - r, y); g.ellipse(x, y, r, e, 0, Math.PI, 0, true); g.closePath(); g.fill();
      g.fillStyle = topc; g.beginPath(); g.ellipse(x, y, r, e, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(29,42,54,.75)'; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r, y + h); g.ellipse(x, y + h, r, e, 0, Math.PI, 0, true); g.lineTo(x + r, y); g.stroke(); };
    const bar = (g, x, y, len, w, a, col = ['#8f9aa4', '#eef2f5', '#b9c2ca']) => { g.save(); g.translate(x, y); g.rotate(a);
      const m = g.createLinearGradient(0, -w / 2, 0, w / 2); m.addColorStop(0, col[1]); m.addColorStop(.4, col[2]); m.addColorStop(1, col[0]); g.fillStyle = m;
      g.beginPath(); g.roundRect(-w / 2, -w / 2, len + w, w, w / 2); g.fill(); g.strokeStyle = 'rgba(29,42,54,.75)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = 'rgba(29,42,54,.14)'; g.beginPath(); g.roundRect(w * .4, -w * .18, len - w * .8, w * .36, w * .18); g.fill();
      for (const p of [0, len]) { g.fillStyle = '#dfe5ea'; g.beginPath(); g.arc(p, 0, w * .28, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#5b6873'; g.beginPath(); g.arc(p, 0, w * .1, 0, TAU); g.fill(); }
      g.restore(); };
    const servo = (g, x, y, s) => { g.save(); g.translate(x, y); const m = g.createLinearGradient(-s, -s * .6, s, s * .6); m.addColorStop(0, '#ff9a5c'); m.addColorStop(.5, OR); m.addColorStop(1, '#a8431a');
      g.fillStyle = m; g.beginPath(); g.roundRect(-s, -s * .6, s * 2, s * 1.2, s * .18); g.fill(); g.strokeStyle = 'rgba(29,42,54,.8)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 4; i++) g.fillRect(-s * .8 + i * s * .3, -s * .45, s * .14, s * .9);
      cyl(g, s * .45, -s * .95, s * .32, s * .35, ['#5d6872', '#d7dee4', '#9aa5af'], '#c3ccd3'); g.restore(); };
    const grip = (g, x, y, s, open) => { g.save(); g.translate(x, y); cyl(g, 0, -s * .3, s * .5, s * .4); for (const d of [-1, 1]) { g.save(); g.translate(d * s * (.25 + open * .2), s * .2);
      const m = metal(g, -s * .15, s * .15, '#7f8a94', '#eef2f5', '#aab4bd'); g.fillStyle = m; g.beginPath(); g.moveTo(-s * .14, 0); g.lineTo(s * .14, 0); g.lineTo(s * .1 * d + s * .04, s * 1.1); g.lineTo(-s * .1 + s * .04 * d, s * 1.1); g.closePath(); g.fill(); g.strokeStyle = 'rgba(29,42,54,.75)'; g.stroke(); g.restore(); } g.restore(); };
    const vel = () => cached(api, 'vellum', () => paperTile('#eef0ec', 6, .35, 320));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      fillTile(g, vel(), 0, 0, W, H);
      /* the drafting grid, major and minor */
      g.lineWidth = 1; for (const [st, a] of [[12, .045], [60, .09]]) { g.strokeStyle = `rgba(29,42,54,${a})`; g.beginPath(); for (let x = (cx % st); x < W; x += st) { g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, H); } for (let y = (cy % st); y < H; y += st) { g.moveTo(0, Math.round(y) + .5); g.lineTo(W, Math.round(y) + .5); } g.stroke(); }
      /* the parts' final places: round the card, beside it when wide, above and below on a phone */
      const side = (W - C.w) / 2, wide = side > 190, s = wide ? Math.min(side * .2, H * .07) : Math.min(W * .075, Math.max(C.y, H - C.y - C.h) * .3);
      const above = C.y, below = H - C.y - C.h;
      const spots = wide ? [[cx - C.w / 2 - side * .5, cy + C.h * .36], [cx - C.w / 2 - side * .5, cy + C.h * .08], [cx - C.w / 2 - side * .5, cy - C.h * .22], [cx + C.w / 2 + side * .45, cy - C.h * .34], [cx + C.w / 2 + side * .5, cy - C.h * .04], [cx + C.w / 2 + side * .5, cy + C.h * .2], [cx + C.w / 2 + side * .5, cy + C.h * .4]]
        : [[W * .16, C.y + C.h + below * .55], [W * .4, C.y + C.h + below * .5], [W * .64, C.y + C.h + below * .5], [W * .14, above * .55], [W * .4, above * .5], [W * .64, above * .5], [W * .86, above * .45]];
      const names = ['BASE', 'TURNTABLE', 'SERVO J1', 'LOWER ARM', 'SERVO J2', 'FOREARM', 'GRIPPER'], keys = ['invite', 'invite', 'couple', 'couple', 'date', 'time', 'venue'];
      const ex = names.map((_, i) => smooth(0, 1, prog(api, u, keys[i], i % 2 ? 1.6 : .2, 2.6)));
      /* dashed assembly lines from the centre */
      g.setLineDash([6, 5]); g.strokeStyle = 'rgba(29,42,54,.35)'; g.lineWidth = 1;
      spots.forEach(([x, y], i) => { if (ex[i] <= 0) return; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + (x - cx) * ex[i], cy + (y - cy) * ex[i]); g.stroke(); }); g.setLineDash([]);
      /* the parts, moving out from behind the card */
      spots.forEach(([x0, y0], i) => { if (ex[i] <= 0) return; const e = ex[i], x = cx + (x0 - cx) * e, y = cy + (y0 - cy) * e + Math.sin(t * .8 + i) * 1.5;
        g.save(); g.shadowColor = 'rgba(29,42,54,.22)'; g.shadowBlur = 10; g.shadowOffsetY = 6;
        if (i === 0) cyl(g, x, y - s * .3, s * 1.2, s * .5);
        else if (i === 1) { cyl(g, x, y - s * .2, s * .95, s * .3); g.shadowColor = 'transparent'; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.fillStyle = '#5b6873'; g.beginPath(); g.arc(x + Math.cos(a) * s * .7, y - s * .2 + Math.sin(a) * s * .7 * .38, s * .06, 0, TAU); g.fill(); } }
        else if (i === 2 || i === 4) servo(g, x, y, s * .75);
        else if (i === 3) bar(g, x - s * 1.1, y + s * .4, s * 2.2, s * .5, -.35 + Math.sin(t * .5) * .02);
        else if (i === 5) bar(g, x - s * .9, y + s * .2, s * 1.8, s * .4, -.25 + Math.sin(t * .6) * .02);
        else grip(g, x, y - s * .3, s * .8, .5 + .5 * Math.sin(t * 1.4));
        g.restore();
        /* the callout: a leader with a numbered balloon and a name */
        const ca = smooth(.6, 1, e); if (ca <= 0) return; const lx = x + (wide ? (x > cx ? 1 : -1) * s * 1.6 : s * 1.3), ly = y - s * 1.1, br = Math.max(8, s * .32);
        g.globalAlpha = ca; g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(x + (lx > x ? s * .6 : -s * .6), y - s * .3); g.lineTo(lx, ly); g.stroke();
        g.fillStyle = '#fbfbf8'; g.beginPath(); g.arc(lx, ly, br, 0, TAU); g.fill(); g.stroke();
        g.fillStyle = OR; g.font = `700 ${br * 1.1}px 'Barlow Condensed',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), lx, ly + .5);
        g.fillStyle = INK; g.font = `500 ${Math.max(9, br * .85)}px 'Share Tech Mono',monospace`; g.textAlign = lx < x ? 'right' : 'left'; g.fillText(names[i], lx + (lx < x ? -br - 4 : br + 4), ly + .5); g.globalAlpha = 1; });
      /* a soft drafting-lamp light from the top left */
      glow(g, W * .2, H * .05, Math.max(W, H) * .7, '#fffaf0', .25, 'soft-light');
      vignette(api, .18, '30,40,50', .5); grain(api, .04, t);
    };
  }
};
