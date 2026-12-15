/* Porcelain Tea Party (Bridal shower): white damask linen in soft daylight. Behind the invitation a large glossy
   blue-and-white plate with a scalloped rim, painted in cobalt with flowering branches and a fretwork border; a
   matching teacup on its saucer is set down beside it, steam curls up from the tea, and petals fall now and then. */
import { TAU, rng, cached, canvas, weave, fillTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const CO = '#1f3f8f';

export default {
  name: 'Porcelain Tea Party', theme: '#f3f1ec',
  fn: "'Playfair Display',Georgia,serif", ft: "'Lora',Georgia,serif",
  vcol: ['#dcd8d0', '#f3f1ec', '#9fb3dc'],
  demo: { groom: { name: 'Amira Ibrahim', short: 'Amira', parents: 'soon to be married' }, solo: true, event: { label: 'Bridal shower' },
    intro: { line1: 'With love and du’as', line2: 'Join us for a bridal shower in honour of' }, closing: { english: 'Come with your best wishes for the bride-to-be.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;1,500&family=Lora:ital,wght@0,400;0,500;1,400&display=swap');
body.x-porcelain-tea-party{--bg:#f3f1ec;--ink:#1c2a52;--soft:#46527a;--name:${CO};--acc:#3a62b8;--door:#fbfbfd;--seal:${CO};--seal2:#4f78c8;--sealInk:#fbfbfd;--uiSoft:#1c2a52;
 --mk:linear-gradient(160deg,${CO},#4f78c8 45%,${CO} 70%,#7f9ad6)}
body.x-porcelain-tea-party #card{filter:drop-shadow(0 18px 28px rgba(30,40,70,.25)) drop-shadow(0 2px 3px rgba(30,40,70,.18))}
body.x-porcelain-tea-party #card:before{content:"";position:absolute;inset:0;border-radius:18px;background:radial-gradient(70% 40% at 28% 12%,rgba(255,255,255,.95),rgba(255,255,255,0) 70%),linear-gradient(170deg,#ffffff,#f4f6fb 60%,#eaeef7);box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),inset 0 -8px 20px rgba(60,80,140,.08)}
body.x-porcelain-tea-party #card:after{content:"";position:absolute;inset:11px;border-radius:11px;pointer-events:none;border:2.5px solid ${CO};box-shadow:inset 0 0 0 4px #fbfbfd,inset 0 0 0 5px rgba(31,63,143,.6)}
body.x-porcelain-tea-party .nm{font-family:'Playfair Display',serif;font-style:italic;font-weight:500;line-height:1.05}
body.x-porcelain-tea-party .amp{color:var(--acc)}
body.x-porcelain-tea-party .k{font-family:'Lora',serif;font-weight:500;letter-spacing:.32em;color:#3a62b8}
body.x-porcelain-tea-party .day,body.x-porcelain-tea-party .tm,body.x-porcelain-tea-party .vn{font-family:'Playfair Display',serif;font-weight:500;color:${CO}}
body.x-porcelain-tea-party .rule{height:8px;background:linear-gradient(${CO},${CO}) 0 50%/100% 1px no-repeat,radial-gradient(circle,${CO} 0 2.5px,transparent 3px) 50% 50%/100% 8px no-repeat}
body.x-porcelain-tea-party .door{background:linear-gradient(170deg,#ffffff,#eef1f8);box-shadow:inset 0 0 0 11px #fff,inset 0 0 0 13px ${CO}}
body.x-porcelain-tea-party .door.l{border-radius:18px 0 0 18px}body.x-porcelain-tea-party .door.r{border-radius:0 18px 18px 0}
body.x-porcelain-tea-party .btn{background:rgba(251,251,253,.96);color:#1c2a52}body.x-porcelain-tea-party .btn.solid{background:${CO};border-color:${CO};color:#fbfbfd}`,

  draw(api) {
    const linen = () => cached(api, 'linen', () => weave('#f1efe9', 256, 2, 12));
    /* cobalt painting: brush strokes with a little pooling of the pigment */
    const branch = (q, x, y, a, L, r, d = 0) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; q.lineWidth = Math.max(.8, L * .05); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo((x + ex) / 2 + Math.sin(a) * L * .15, (y + ey) / 2 - Math.cos(a) * L * .15, ex, ey); q.stroke();
      if (d < 3) for (let k = 0; k < 2; k++) branch(q, x + (ex - x) * (.45 + k * .3), y + (ey - y) * (.45 + k * .3), a + (k ? .7 : -.6) + (r() - .5) * .3, L * .55, r, d + 1);
      if (d >= 2) { const s = L * .28; q.save(); q.translate(ex, ey); for (let p = 0; p < 5; p++) { q.rotate(TAU / 5); q.beginPath(); q.ellipse(0, -s * .55, s * .32, s * .5, 0, 0, TAU); q.globalAlpha = .55 + r() * .35; q.fill(); } q.globalAlpha = 1; q.fillStyle = '#ffffff'; q.beginPath(); q.arc(0, 0, s * .18, 0, TAU); q.fill(); q.fillStyle = CO; q.restore(); }
      else if (r() < .7) { const s = L * .22; q.save(); q.translate(x + (ex - x) * .7, y + (ey - y) * .7); q.rotate(a + 1.2); q.globalAlpha = .7; q.beginPath(); q.ellipse(0, -s, s * .35, s, 0, 0, TAU); q.fill(); q.restore(); } };
    const scallop = (q, R, n, d) => { q.beginPath(); for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, r = R - d * (1 - Math.abs(Math.sin(a * n / 2))); q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); };
    /* the plate, made once: glaze, shadowed well, rim border, sprays, highlight */
    const plate = R => cached(api, 'pl' + Math.round(R), () => { const pad = 40, [c, q] = canvas(R * 2 + pad * 2, R * 2 + pad * 2), r = rng(6); q.translate(R + pad, R + pad);
      q.save(); q.shadowColor = 'rgba(40,50,80,.3)'; q.shadowBlur = 30; q.shadowOffsetY = 12; scallop(q, R, 24, R * .015); q.fillStyle = '#fbfcfe'; q.fill(); q.restore();
      const gz = q.createRadialGradient(-R * .2, -R * .3, R * .1, 0, 0, R); gz.addColorStop(0, '#ffffff'); gz.addColorStop(.62, '#f3f5fa'); gz.addColorStop(.66, '#e2e7f1'); gz.addColorStop(.7, '#f8f9fc'); gz.addColorStop(1, '#e8ecf4'); scallop(q, R, 24, R * .015); q.fillStyle = gz; q.fill();
      q.fillStyle = CO; q.strokeStyle = CO; q.save(); scallop(q, R * .985, 24, R * .015); q.lineWidth = R * .018; q.stroke(); q.restore();
      /* fretwork band on the rim */
      const r1 = R * .78, r2 = R * .9, N = 48; q.lineWidth = R * .008; q.beginPath(); q.arc(0, 0, r1, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, r2, 0, TAU); q.stroke();
      for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, rm = (r1 + r2) / 2, P = (rr2, a) => [Math.cos(a) * rr2, Math.sin(a) * rr2]; q.beginPath(); q.moveTo(...P(r1 + R * .015, a0 + .01)); q.lineTo(...P(r2 - R * .015, a0 + .01)); q.lineTo(...P(r2 - R * .015, a1 - .03)); q.lineTo(...P(rm, a1 - .03)); q.lineTo(...P(rm, a0 + .04)); q.stroke(); }
      q.fillStyle = 'rgba(31,63,143,.12)'; q.beginPath(); q.arc(0, 0, r2, 0, TAU); q.arc(0, 0, r1, 0, TAU, true); q.fill(); q.fillStyle = CO;
      /* the well: a ring and flowering branches */
      q.lineWidth = R * .006; q.beginPath(); q.arc(0, 0, R * .66, 0, TAU); q.stroke();
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3; branch(q, Math.cos(a) * R * .62, Math.sin(a) * R * .62, a + Math.PI + .5, R * .3, r); }
      /* glaze highlights: window reflections */
      q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,255,255,.75)'; q.save(); q.rotate(-.6); q.beginPath(); q.ellipse(0, -R * .86, R * .28, R * .04, 0, 0, TAU); q.fill(); q.beginPath(); q.ellipse(R * .05, -R * .76, R * .12, R * .02, 0, 0, TAU); q.fill(); q.restore();
      const sh = q.createRadialGradient(R * .3, R * .35, R * .1, 0, 0, R * 1.05); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,50,90,.12)'); q.fillStyle = sh; q.fillRect(-R, -R, R * 2, R * 2); return { c, pad }; });
    /* the teacup on its saucer, seen from slightly above */
    const cup = s => cached(api, 'cup' + Math.round(s), () => { const pad = 30, [c, q] = canvas(s * 2.2 + pad * 2, s * 1.9 + pad * 2), r = rng(9); q.translate(s * 1.1 + pad, s * 1.2 + pad);
      q.save(); q.shadowColor = 'rgba(40,50,80,.3)'; q.shadowBlur = 18; q.shadowOffsetY = 8; q.fillStyle = '#fbfcfe'; q.beginPath(); q.ellipse(0, 0, s * 1.05, s * .42, 0, 0, TAU); q.fill(); q.restore();
      q.strokeStyle = CO; q.lineWidth = s * .025; q.beginPath(); q.ellipse(0, 0, s * .98, s * .38, 0, 0, TAU); q.stroke(); q.lineWidth = s * .01; q.beginPath(); q.ellipse(0, 0, s * .88, s * .33, 0, 0, TAU); q.stroke();
      q.fillStyle = 'rgba(40,50,90,.18)'; q.beginPath(); q.ellipse(0, s * .04, s * .5, s * .18, 0, 0, TAU); q.fill();
      /* the cup body */
      const top = -s * .78, rw = s * .62; const body = new Path2D(); body.moveTo(-rw, top); body.bezierCurveTo(-rw, top + s * .55, -s * .4, s * .02, 0, s * .02); body.bezierCurveTo(s * .4, s * .02, rw, top + s * .55, rw, top); body.closePath();
      const bg = q.createLinearGradient(-rw, 0, rw, 0); bg.addColorStop(0, '#dfe4ee'); bg.addColorStop(.25, '#ffffff'); bg.addColorStop(.6, '#f3f5fa'); bg.addColorStop(1, '#c9d0de'); q.fillStyle = bg; q.fill(body);
      q.save(); q.clip(body); q.fillStyle = CO; q.strokeStyle = CO; branch(q, -rw * .6, top + s * .5, -.5, s * .4, r); q.lineWidth = s * .02; q.beginPath(); q.moveTo(-rw, top + s * .1); q.lineTo(rw, top + s * .1); q.stroke(); q.restore();
      q.strokeStyle = '#f2f4f9'; q.lineWidth = s * .07; q.beginPath(); q.ellipse(rw + s * .12, top + s * .3, s * .16, s * .2, 0, -1.6, 1.6); q.stroke(); q.strokeStyle = 'rgba(31,63,143,.8)'; q.lineWidth = s * .015; q.stroke();
      /* the rim and the tea */
      q.fillStyle = '#f7f8fb'; q.beginPath(); q.ellipse(0, top, rw, s * .2, 0, 0, TAU); q.fill(); q.strokeStyle = CO; q.lineWidth = s * .02; q.stroke();
      const tg = q.createRadialGradient(-rw * .2, top - s * .03, 2, 0, top, rw * .9); tg.addColorStop(0, '#c98a4a'); tg.addColorStop(1, '#7a4418'); q.fillStyle = tg; q.beginPath(); q.ellipse(0, top + s * .02, rw * .88, s * .16, 0, 0, TAU); q.fill();
      q.fillStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.ellipse(-rw * .3, top, rw * .25, s * .03, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(-rw * .65, top + s * .12, s * .05, s * .35);
      return { c, pad, top: top + s * 1.2 + pad, cx: s * 1.1 + pad }; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 150;
      fillTile(g, linen(), 0, 0, W, H);
      /* damask sheen and soft window light */
      const L = g.createLinearGradient(0, 0, W, H); L.addColorStop(0, 'rgba(255,255,255,.4)'); L.addColorStop(.5, 'rgba(255,255,255,0)'); L.addColorStop(1, 'rgba(60,70,100,.1)'); g.fillStyle = L; g.fillRect(0, 0, W, H);
      /* the plate settles under the card as it opens */
      const op = smooth(0, 1, prog(api, u, 'card', .6, 2.4)), R = wide ? Math.min(C.h * .62, C.w * .5 + side * .7) : Math.max(C.w * .62, C.h * .58), P = plate(R);
      g.save(); g.globalAlpha = op; g.translate(C.x + C.w / 2, C.y + C.h / 2 + (1 - op) * 30); g.rotate(t * .004 + .2); g.drawImage(P.c, -R - P.pad, -R - P.pad); g.restore();
      /* the cup is set down at the couple's names */
      const cp = smooth(0, 1, prog(api, u, 'couple', .2, 1.4)), cs = wide ? Math.min(side * .4, 110) : Math.min(C.y * .7, 44);
      if (cp > 0 && cs > 18) { const Cu = cup(cs), x = wide ? C.x + C.w + side * .52 : W - cs * 1.25, y = wide ? C.y + C.h * .7 : Math.max(cs * 1.05, C.y - cs * .15);
        g.save(); g.globalAlpha = cp; g.translate(x, y - (1 - cp) * 20); g.drawImage(Cu.c, -Cu.cx, -cs * 1.2 - Cu.pad); g.restore();
        /* steam */
        g.save(); g.globalCompositeOperation = 'screen'; for (let k = 0; k < 3; k++) { const ph = (t * .25 + k / 3) % 1, a = Math.sin(ph * Math.PI) * .32 * cp; g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = cs * (.08 + ph * .1); g.lineCap = 'round'; g.beginPath();
          const sx = x + (k - 1) * cs * .2, sy = y - cs * .8 - ph * cs * .4; g.moveTo(sx, sy); for (let j = 1; j < 10; j++) g.lineTo(sx + Math.sin(j * .7 + t * 1.2 + k * 2) * cs * .12 * (1 + j * .1), sy - j * cs * .09); g.stroke(); } g.restore(); }
      /* a few cherry blossom petals drift down */
      const r = rng(4), NP = wide ? 14 : 7; for (let i = 0; i < NP; i++) { const sp = 18 + r() * 20, x0 = r() * W, ph = r() * 50, y = ((t * sp + ph * 30) % (H + 60)) - 30, x = x0 + Math.sin(t * .6 + i) * 30, a = smooth(0, 1, prog(api, u, 'date', 0, 3)) * .85;
        if (a <= 0) break; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(t * .8 + i); g.scale(1, Math.cos(t * 1.3 + i) * .6 + .4); g.fillStyle = i % 3 ? '#f4d6de' : '#ffffff'; g.shadowColor = 'rgba(40,50,80,.2)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
          g.beginPath(); g.moveTo(0, -6); g.quadraticCurveTo(6, -3, 1, 6); g.lineTo(0, 4); g.lineTo(-1, 6); g.quadraticCurveTo(-6, -3, 0, -6); g.fill(); g.restore(); }
      glow(g, W * .1, H * .05, Math.max(W, H) * .6, '#ffffff', .18);
      vignette(api, .16, '40,50,80', .5); grain(api, .025, t);
    };
  }
};
