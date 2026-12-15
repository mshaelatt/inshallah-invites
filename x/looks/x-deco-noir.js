/* Deco Noir (Reception): a polished onyx wall. Behind the invitation a mirror-chrome Art Deco sunburst rises ray by
   ray, framed by stepped chrome arches and corner fans; a slow band of light travels across the metal, and the
   stone holds a faint reflection of it all. */
import { TAU, rng, cached, canvas, lowres, marble, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const CUT = 'polygon(0 22px,22px 0,calc(100% - 22px) 0,100% 22px,100% calc(100% - 22px),calc(100% - 22px) 100%,22px 100%,0 calc(100% - 22px))';
export default {
  name: 'Deco Noir', theme: '#0b0c0e',
  fn: "'Limelight','Poiret One',Georgia,serif", ft: "'Josefin Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#050506', '#15171a', '#9aa0a8'],
  demo: { event: { label: 'Reception' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Limelight&family=Poiret+One&family=Josefin+Sans:ital,wght@0,300;0,400;1,300&display=swap');
body.x-deco-noir{--bg:#0b0c0e;--ink:#eceef1;--soft:#b5bac2;--name:#f2f3f5;--acc:#c9ced6;--door:#121417;--seal:#c9ced6;--seal2:#ffffff;--sealInk:#121417;--uiSoft:#b5bac2;
 --mk:linear-gradient(170deg,#ffffff,#9aa0a8 30%,#f4f5f7 50%,#6d727a 70%,#e9ecf0)}
body.x-deco-noir #card:before{content:"";position:absolute;inset:0;clip-path:${CUT};background:linear-gradient(160deg,#18191c,#0a0b0d 60%,#141518)}
body.x-deco-noir #card:after{content:"";position:absolute;inset:9px;clip-path:${CUT};pointer-events:none;
 background:linear-gradient(#0d0e10,#0d0e10) padding-box,linear-gradient(135deg,#6d727a,#ffffff 30%,#8a9098 50%,#f4f5f7 70%,#5a5f66) border-box;border:1.5px solid transparent;
 -webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0)}
body.x-deco-noir #card{filter:drop-shadow(0 30px 50px rgba(0,0,0,.7))}
body.x-deco-noir .nm{font-family:'Limelight',serif;font-weight:400;letter-spacing:.03em;line-height:1.05;background:linear-gradient(175deg,#ffffff 0%,#c9ced6 38%,#7c828a 50%,#eef0f3 62%,#a6acb4 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-deco-noir .amp{font-family:'Poiret One',serif;color:#c9ced6}
body.x-deco-noir .k{font-family:'Poiret One',serif;letter-spacing:.42em;color:var(--acc);font-size:calc(clamp(11px,2.8cqw,14px)*var(--fs,1));text-transform:uppercase}
body.x-deco-noir .day,body.x-deco-noir .tm,body.x-deco-noir .vn{font-family:'Poiret One',serif;font-weight:400;letter-spacing:.08em}
body.x-deco-noir .l1,body.x-deco-noir .par{font-weight:300;letter-spacing:.08em}
body.x-deco-noir .rule{background:linear-gradient(90deg,transparent,#e9ecf0,transparent)}
body.x-deco-noir .door{background:linear-gradient(160deg,#18191c,#0a0b0d);clip-path:${CUT};box-shadow:inset 0 0 0 1px rgba(201,206,214,.5)}
body.x-deco-noir .btn{background:rgba(18,20,23,.85);color:#eceef1;border-color:rgba(201,206,214,.4)}body.x-deco-noir .btn.solid{background:#e9ecf0;border-color:#e9ecf0;color:#0b0c0e}`,

  draw(api) {
    const onyx = () => cached(api, 'onyx', () => { const [w, h] = lowres(api, .5); return marble(w, h, ['#08090a', '#141618', '#3a3f44'], 17, 1.6, .7); });
    /* chrome: a mirror reflecting a dark room with a bright window, so its gradient bands sharply */
    const chrome = (g, x0, y0, x1, y1) => { const c = g.createLinearGradient(x0, y0, x1, y1); [[0, '#2a2d31'], [.18, '#9aa0a8'], [.3, '#f7f8fa'], [.34, '#5b6067'], [.55, '#1c1e21'], [.7, '#c9ced6'], [.78, '#ffffff'], [.86, '#7c828a'], [1, '#2f3237']].forEach(([o, col]) => c.addColorStop(o, col)); return c; };
    const rays = (cx, cy, R0, R1, n, grow, phase) => { const P = new Path2D(); for (let i = 0; i < n; i++) { const a0 = Math.PI + (i + .22) / n * Math.PI, a1 = Math.PI + (i + .78) / n * Math.PI, f = smooth(0, 1, grow * n - Math.abs(i - (n - 1) / 2) * .9 + phase);
        if (f <= 0) continue; const R = R0 + (R1 - R0) * f * (i % 2 ? .82 : 1); P.moveTo(cx + Math.cos(a0) * R0, cy + Math.sin(a0) * R0); P.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); P.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); P.lineTo(cx + Math.cos(a1) * R0, cy + Math.sin(a1) * R0); P.closePath(); } return P; };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), cx = C.x + C.w / 2, M = Math.max(W, H);
      g.drawImage(onyx(), 0, 0, W, H);
      /* polish: a broad soft sheen on the stone */
      const sh = g.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.45, 'rgba(255,255,255,.05)'); sh.addColorStop(.5, 'rgba(255,255,255,.09)'); sh.addColorStop(.55, 'rgba(255,255,255,.04)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
      /* the sunburst rises from below the card */
      const grow = smooth(0, 1, prog(api, u, 'card', .5, 5) * .45 + prog(api, u, 'invite', 0, 6) * .55), ox = cx, oy = C.y + C.h * 1.02, R0 = C.w * .32, R1 = Math.hypot(W, H) * .95;
      const S = rays(ox, oy, R0, R1 * .8, 22, grow, 0), rc = g.createRadialGradient(ox, oy, R0, ox, oy, R1);
      [[0, '#2a2d31'], [.05, '#9aa0a8'], [.1, '#3a3d42'], [.3, '#17191b'], [.42, '#4c5157'], [.48, '#8a9098'], [.54, '#33363a'], [.75, '#121315'], [.9, '#2a2d31'], [1, 'rgba(20,21,23,0)']].forEach(([o, c]) => rc.addColorStop(o, c));
      g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = rc; g.fill(S); g.restore();
      /* each ray turned a little from the next, so the light falls on them unevenly */
      g.save(); g.clip(S); const sd = g.createConicGradient ? g.createConicGradient(Math.PI, ox, oy) : null; if (sd) { for (let i = 0; i <= 22; i++) sd.addColorStop(.5 * i / 22, i % 2 ? 'rgba(0,0,0,.28)' : 'rgba(255,255,255,.06)'); sd.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sd; g.fillRect(0, 0, W, H); } g.restore();
      /* each ray bevelled: a bright edge on one side */
      g.save(); g.clip(S); g.lineWidth = 2.4; g.strokeStyle = chrome(g, ox - R1 * .5, oy - R1 * .7, ox + R1 * .5, oy); g.stroke(S);
      /* a band of light travelling slowly across the chrome */
      const sw = ((t * .07) % 1.6 - .3) * W, bl = g.createLinearGradient(sw - W * .18, 0, sw + W * .18, H * .3); bl.addColorStop(0, 'rgba(255,255,255,0)'); bl.addColorStop(.5, 'rgba(255,255,255,.55)'); bl.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalCompositeOperation = 'overlay'; g.fillStyle = bl; g.fillRect(0, 0, W, H); g.restore();
      /* inner black disc the rays spring from, with a chrome ring */
      g.save(); g.fillStyle = '#060607'; g.beginPath(); g.arc(ox, oy, R0, Math.PI, 0); g.fill(); g.lineWidth = 3; g.strokeStyle = chrome(g, ox - R0, oy - R0, ox + R0, oy); g.stroke(); g.restore();
      /* stepped chrome arches round the card */
      const arc = smooth(0, 1, prog(api, u, 'couple', 0, 4)); if (arc > 0) for (let i = 0; i < 3; i++) { const pad = 14 + i * 12, x0 = C.x - pad, x1 = C.x + C.w + pad, y0 = C.y - pad, yb = C.y + C.h + pad, rr = (x1 - x0) / 2;
        g.save(); g.globalAlpha = arc * (1 - i * .22); g.lineWidth = i ? 1.2 : 2.2; g.strokeStyle = chrome(g, x0, y0, x1, yb); g.beginPath(); g.moveTo(x0, yb); g.lineTo(x0, y0 + rr * .32); g.lineTo(x0 + rr * .32, y0); g.lineTo(x1 - rr * .32, y0); g.lineTo(x1, y0 + rr * .32); g.lineTo(x1, yb);
        g.setLineDash([(x1 - x0 + yb - y0) * 2.4 * arc, 99999]); g.stroke(); g.restore(); }
      /* fans in the corners */
      const fan = smooth(0, 1, prog(api, u, 'date', 0, 3)), fr = Math.min(W, H) * .2; if (fan > 0) [[0, 0, 0], [W, 0, Math.PI / 2], [W, H, Math.PI], [0, H, -Math.PI / 2]].forEach(([x, y, a]) => {
        g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = fan; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0, fr * (.4 + k * .2), 0, Math.PI / 2); g.lineWidth = k === 3 ? 2 : 1; g.strokeStyle = chrome(g, 0, 0, fr, fr); g.stroke(); }
        for (let k = 0; k <= 6; k++) { const aa = k / 6 * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(aa) * fr * .4, Math.sin(aa) * fr * .4); g.lineTo(Math.cos(aa) * fr, Math.sin(aa) * fr); g.lineWidth = 1; g.stroke(); } g.restore(); });
      /* the warm uplight on the wall at the ending */
      const end = prog(api, u, 'verse', 0, 4); if (end > 0) glow(g, ox, oy, M * .45, '#ffe9c4', .12 * end);
      vignette(api, .7, '0,0,0', .3); grain(api, .05, t);
    };
  }
};
