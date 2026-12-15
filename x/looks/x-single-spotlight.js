/* Single Spotlight (Product launch keynote): a black stage. As the card opens one spotlight clunks on from the rig
   above, a hard-edged cone through haze that lands on a plinth below the card, where something stands under a dark
   cloth, only a silhouette. At the venue the cloth slides away and the light catches a glossy new object; dust turns
   in the beam the whole time. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, glow, grain, vignette, at, prog, smooth } from '../lib.js';

export default {
  name: 'Single Spotlight', theme: '#000000',
  fn: "'Manrope','Helvetica Neue',Arial,sans-serif", ft: "'Manrope','Helvetica Neue',Arial,sans-serif",
  vcol: ['#000000', '#141414', '#f4efe6'],
  demo: { groom: { name: 'The launch of Noor App', short: 'Noor App', parents: 'by Al Noor Ventures' }, solo: true, event: { label: 'Launch event' },
    bismillah: false, arabic: false, ending: 'Be there first.', blessing: { show: false },
    intro: { line1: 'Something new is here', line2: 'You are invited to' }, closing: { english: 'Be among the first to see it.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Manrope:wght@200;300;400;600;800&display=swap');
body.x-single-spotlight{--bg:#000;--ink:#f4f1ec;--soft:#c4beb5;--name:#ffffff;--acc:#f4efe6;--door:#0b0b0b;--seal:#e9e4da;--seal2:#ffffff;--sealInk:#0b0b0b;--uiSoft:#f4f1ec;
 --mk:linear-gradient(160deg,#8d8a85,#ffffff 45%,#b9b4ab 70%,#ffffff)}
body.x-single-spotlight #card{width:min(82vw,460px);height:min(62svh,560px);top:41%}
body.x-single-spotlight #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:radial-gradient(ellipse at 50% -10%,rgba(255,250,240,.12),transparent 60%),linear-gradient(180deg,rgba(18,18,18,.88),rgba(8,8,8,.92));box-shadow:inset 0 1px 0 rgba(255,255,255,.1),inset 0 0 0 1px rgba(255,255,255,.06),0 40px 80px rgba(0,0,0,.8)}
body.x-single-spotlight .nm{font-family:var(--fn);font-weight:800;line-height:1.02;letter-spacing:-.03em;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-single-spotlight .k{font-family:'Manrope',sans-serif;font-weight:600;letter-spacing:.4em;color:#bdb7ad}
body.x-single-spotlight .day{font-weight:200;letter-spacing:-.05em}
body.x-single-spotlight .tm,body.x-single-spotlight .vn,body.x-single-spotlight .mkt{font-family:'Manrope',sans-serif;font-weight:300;letter-spacing:-.01em}
body.x-single-spotlight .l1,body.x-single-spotlight .par,body.x-single-spotlight .wd,body.x-single-spotlight .pl,body.x-single-spotlight .en,body.x-single-spotlight .msg{font-style:normal;font-weight:300}
body.x-single-spotlight .rule{height:1px;background:linear-gradient(90deg,transparent,#f4efe6,transparent)}
body.x-single-spotlight .orn{color:#d8d2c8}
body.x-single-spotlight .door{background:#0b0b0b;box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
body.x-single-spotlight .door.l{border-radius:6px 0 0 6px}body.x-single-spotlight .door.r{border-radius:0 6px 6px 0}
body.x-single-spotlight #seal{font-family:'Manrope',sans-serif;font-weight:800}
body.x-single-spotlight #cardHint{color:#9c978f}
body.x-single-spotlight .btn{background:rgba(14,14,14,.9);color:#f4f1ec;border-color:rgba(255,255,255,.2)}body.x-single-spotlight .btn.solid{background:#f4efe6;color:#0b0b0b;border-color:#f4efe6}`,

  draw(api) {
    const haze = () => cached(api, 'haze', () => { const [w, h] = lowres(api, .25), n = noise(6); return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 2, 4); return [255, 248, 236, v * 255]; }); });
    const floor = () => cached(api, 'floor', () => { const [w, h] = lowres(api, .5), n = noise(15); return field(w, Math.ceil(h * .5), (x, y) => { const v = fbm(n, x * 40, y * 6, 3), k = .7 + v * .5; return [20 * k, 19 * k, 18 * k]; }); });
    const R = rng(3), DUST = Array.from({ length: 90 }, () => ({ x: R(), y: R(), s: .4 + R() * 1.4, p: R() * TAU, v: .3 + R() }));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, cx = C.x + C.w / 2;
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      /* the light: snaps on with a short flicker as the card opens */
      const on0 = prog(api, u, 'card', 1.6, 1.2), fl = on0 < 1 ? (on0 > .2 ? (Math.sin(on0 * 40) > -.2 ? 1 : .3) : 0) * on0 : 1, L = Math.min(1, fl);
      const fy = C.y + C.h + Math.max(30, (H - C.y - C.h) * .55), py = fy - Math.max(16, (H - C.y - C.h) * .08), pw = Math.min(C.w * .5, W * .36), ph = Math.max(30, (H - C.y - C.h) * .32);
      /* the floor: dark boards, lit in an ellipse where the beam lands */
      g.drawImage(floor(), 0, fy - 2, W, H - fy + 2);
      const hx = cx, hy = -H * .08, bw = pw * 1.25;
      if (L > 0) {
        /* the cone through the haze */
        g.save(); g.beginPath(); g.moveTo(hx - 10, hy); g.lineTo(hx + 10, hy); g.lineTo(cx + bw, fy); g.lineTo(cx - bw, fy); g.closePath(); g.clip();
        const cg = g.createLinearGradient(0, hy, 0, fy); cg.addColorStop(0, `rgba(255,250,238,${.42 * L})`); cg.addColorStop(1, `rgba(255,246,228,${.14 * L})`); g.fillStyle = cg; g.fillRect(0, 0, W, H);
        g.globalAlpha = .35 * L; g.globalCompositeOperation = 'lighter'; g.drawImage(haze(), ((t * 6) % W) - W, 0, W, H); g.drawImage(haze(), (t * 6) % W, 0, W, H);
        /* soft edges of the cone */
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
        for (const d of [-1, 1]) { const eg = g.createLinearGradient(cx + d * bw * .35, 0, cx + d * bw, 0); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = eg; g.fillRect(d < 0 ? 0 : cx, 0, W / 2 + bw, H); }
        g.restore();
        /* the pool of light on the floor */
        g.save(); g.translate(cx, fy + 6); g.scale(1, .18); const pl = g.createRadialGradient(0, 0, 0, 0, 0, bw * 1.15); pl.addColorStop(0, `rgba(255,248,232,${.55 * L})`); pl.addColorStop(.75, `rgba(255,240,215,${.25 * L})`); pl.addColorStop(1, 'rgba(255,240,215,0)'); g.fillStyle = pl; g.beginPath(); g.arc(0, 0, bw * 1.15, 0, TAU); g.fill(); g.restore();
        /* dust turning in the beam */
        g.save(); g.globalCompositeOperation = 'lighter';
        for (const d of DUST) { const y = hy + ((d.y * (fy - hy) + t * 8 * d.v) % (fy - hy)), k = (y - hy) / (fy - hy), x = cx + (d.x - .5) * 2 * bw * k * .9 + Math.sin(t * .4 + d.p) * 8;
          g.fillStyle = `rgba(255,250,235,${(.25 + .35 * Math.sin(t * d.v + d.p)) * L})`; g.beginPath(); g.arc(x, y, d.s, 0, TAU); g.fill(); } g.restore();
      }
      /* the plinth: a matte black box with a lit top edge */
      const px = cx - pw / 2, ptop = py - ph;
      g.fillStyle = '#0d0d0d'; g.fillRect(px, ptop, pw, ph); const sg = g.createLinearGradient(px, 0, px + pw, 0); sg.addColorStop(0, `rgba(255,248,235,${.02 * L})`); sg.addColorStop(.5, `rgba(255,248,235,${.12 * L})`); sg.addColorStop(1, `rgba(255,248,235,${.02 * L})`); g.fillStyle = sg; g.fillRect(px, ptop, pw, ph);
      g.fillStyle = `rgba(255,250,240,${.6 * L})`; g.fillRect(px, ptop, pw, 1.5);
      g.fillStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.ellipse(cx, py + 2, pw * .6, 5, 0, 0, TAU); g.fill();
      /* the object: under its cloth at first, revealed when the venue comes */
      const rv = smooth(0, 1, prog(api, u, 'venue', .4, 2.6)), os = Math.min(pw * .42, ph * 1.4, C.y + C.h + 999), oy = ptop;
      if (rv < 1) { const lift = rv * (os * 3), ax = cx + rv * pw * .9;
        g.save(); g.globalAlpha = 1 - smooth(.6, 1, rv); g.translate(ax - cx, -lift * .4);
        const cl = g.createLinearGradient(cx - os, 0, cx + os, 0); cl.addColorStop(0, '#060606'); cl.addColorStop(.42, `rgb(${30 + 40 * L},${28 + 38 * L},${26 + 34 * L})`); cl.addColorStop(.58, '#111'); cl.addColorStop(1, '#040404'); g.fillStyle = cl;
        g.beginPath(); g.moveTo(cx - os * 1.05, oy); g.bezierCurveTo(cx - os * 1.0, oy - os * .9, cx - os * .55, oy - os * 1.45, cx, oy - os * 1.5); g.bezierCurveTo(cx + os * .55, oy - os * 1.45, cx + os * 1.0, oy - os * .9, cx + os * 1.05, oy);
        for (let i = 0; i <= 6; i++) g.lineTo(cx + os * 1.05 - i * os * .35, oy + Math.sin(i * 1.7) * 3); g.closePath(); g.fill();
        g.strokeStyle = `rgba(255,248,235,${.25 * L})`; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx - os * .4, oy - os * 1.4); g.bezierCurveTo(cx - os * .1, oy - os * 1.52, cx + os * .3, oy - os * 1.45, cx + os * .5, oy - os * 1.36); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.5)'; for (const k of [-.3, .2, .55]) { g.beginPath(); g.moveTo(cx + os * k, oy - os * 1.3); g.quadraticCurveTo(cx + os * (k + .1), oy - os * .6, cx + os * (k * 1.4), oy); g.stroke(); } g.restore(); }
      if (rv > 0) { const a = smooth(.2, .9, rv), r = os * .62, ocy = oy - r * 1.05;
        g.save(); g.globalAlpha = a;
        /* a glossy black sphere on a thin ring: a rim of light and one sharp highlight */
        g.fillStyle = '#050505'; g.beginPath(); g.ellipse(cx, oy - 2, r * .55, r * .1, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,245,225,.55)'; g.lineWidth = 1; g.stroke();
        const sp = g.createRadialGradient(cx - r * .25, ocy - r * .45, r * .05, cx, ocy, r); sp.addColorStop(0, '#3a3836'); sp.addColorStop(.5, '#0c0c0c'); sp.addColorStop(1, '#020202'); g.fillStyle = sp; g.beginPath(); g.arc(cx, ocy, r, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(255,246,228,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, ocy, r - 1, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
        const hl = g.createRadialGradient(cx - r * .2, ocy - r * .55, 0, cx - r * .2, ocy - r * .55, r * .35); hl.addColorStop(0, 'rgba(255,255,255,.95)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(cx - r * .2, ocy - r * .55, r * .3, r * .14, -.2, 0, TAU); g.fill();
        g.restore(); glow(g, cx, ocy, r * 2.4, '#fff3dc', .1 * a); }
      /* the rig: the lamp's lens glowing at the top */
      if (L > 0) glow(g, hx, 0, Math.min(W, H) * .18, '#fff6e2', .5 * L);
      vignette(api, .7, '0,0,0', .3); grain(api, .06, t);
    };
  }
};
