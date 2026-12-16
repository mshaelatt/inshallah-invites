/* White Cube (Art Gallery Opening): a bare gallery, white plaster walls and a polished concrete floor. The room starts
   dim; as the invitation opens the track lights come on one by one, each throwing its soft scallop down the wall.
   Then a single painting is made: a square of ultramarine on linen, laid on with a wide brush from top to bottom while
   the paint is still wet and glossy. A small vinyl wall label appears beside it, and by the ending a red dot has been
   stuck on the label: sold. The floor reflects it all faintly. */
import { rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth, weave } from '../lib.js';

export default {
  name: 'White Cube', theme: '#f2f1ee',
  fn: "'Inter','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#f2f1ee', '#d9d7d2', '#1f3fae'],
  demo: { groom: { name: 'Light & Line', short: 'Light & Line', parents: 'new paintings by Hana Siddiqui' }, solo: true, event: { label: 'Exhibition opening' },
    bismillah: false, arabic: false, ending: 'See you at the opening.', blessing: { show: false },
    intro: { line1: 'An evening of new work', line2: 'You are invited to the opening of' }, closing: { english: 'Refreshments served. The show runs for three weeks.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap');
body.x-white-cube{--bg:#f2f1ee;--ink:#161616;--soft:#6e6c68;--name:#111111;--acc:#1f3fae;--door:#fbfbfa;--seal:#1f3fae;--seal2:#3a5ad0;--sealInk:#ffffff;--uiSoft:#161616;
 --mk:linear-gradient(90deg,#1f3fae,#3a5ad0)}
body.x-white-cube #card:before{content:"";position:absolute;inset:0;background:#fbfbfa;box-shadow:0 1px 1px rgba(0,0,0,.08),0 14px 30px rgba(40,40,40,.14),inset 0 0 0 1px rgba(0,0,0,.04)}
body.x-white-cube .nm{font-weight:600;letter-spacing:-.035em;line-height:1.02;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-white-cube .amp{font-weight:300;color:#1f3fae}
body.x-white-cube .k{font-weight:600;letter-spacing:.2em;color:#6e6c68}
body.x-white-cube .day{font-weight:300;letter-spacing:-.06em}
body.x-white-cube .tm,body.x-white-cube .vn{font-weight:500;letter-spacing:-.025em}
body.x-white-cube .l1,body.x-white-cube .par,body.x-white-cube .wd,body.x-white-cube .pl,body.x-white-cube .en,body.x-white-cube .msg{font-style:normal;font-weight:400}
body.x-white-cube .l1{font-style:italic}
body.x-white-cube .rule{height:1px;width:48px;background:#161616}
body.x-white-cube .orn{color:#1f3fae}
body.x-white-cube .door{background:#fbfbfa}
body.x-white-cube #seal{font-weight:600}
body.x-white-cube .btn{background:#fff;color:#161616;border-color:rgba(0,0,0,.12)}body.x-white-cube .btn.solid{background:#161616;color:#fff;border-color:#161616}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || W < 600, floorY = mob ? C.y + C.h + (H - C.y - C.h) * .45 : H * .86;
      const sz = mob ? Math.min(C.y * .72, 64) : Math.min(C.x * .55, C.h * .5, 300), sx = mob ? 22 : (C.x - sz) * .42, sy = mob ? (C.y - sz) / 2 + 2 : C.y + C.h * .4 - sz / 2;
      return { W, H, C, mob, floorY, sz, sx, sy }; };
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(4);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 30, py / 30, 4), f = fbm(n, px / 2 + 40, py / 2, 2), k = .955 + (v - .5) * .025 + (f - .5) * .012; return [244 * k, 243 * k, 240 * k]; }); });
    const floor = () => cached(api, 'floor', () => { const G = geo(), [w, h] = [Math.ceil(G.W * .5), Math.ceil((G.H - G.floorY) * .5) + 2], n = noise(33);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 14, py / 7, 5), sp = fbm(n, px * 1.3 + 9, py * 1.3, 1) > .8 ? -10 : 0, k = .78 + (v - .5) * .16 + y * .06; return [168 * k + sp, 166 * k + sp, 162 * k + sp]; }); });
    /* the canvas: linen weave under ultramarine, made once */
    const paint = () => cached(api, 'paint' + Math.round(geo().sz), () => { const s = Math.ceil(geo().sz), [c, g] = canvas(s, s), r = rng(8), wv = weave('#e8e2d2', 128, 2, 3);
      g.fillStyle = '#1f3fae'; g.fillRect(0, 0, s, s);
      for (let i = 0; i < s * 3; i++) { const y = r() * s, x = r() * s; g.fillStyle = r() < .5 ? 'rgba(60,90,220,.07)' : 'rgba(10,20,80,.08)'; g.fillRect(x, y, s * (.1 + r() * .4), 1 + r() * 2); }
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = .35; g.fillStyle = g.createPattern(wv, 'repeat'); g.fillRect(0, 0, s, s); return c; });
    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw;
      const s0 = api.seg('open') || api.seg('invite'), sc = api.seg('couple'), sd = api.seg('venue') || api.seg('time'), se = api.seg('end');
      g.drawImage(wall(), 0, 0, W, G.floorY + 1);
      /* the track lights, one by one */
      const N = G.mob ? 3 : 5; for (let i = 0; i < N; i++) { const k = s0 ? smooth(0, 1, (raw - s0.a - .2 - i * .35) / .3) : 1, x = (i + .5) / N * W;
        g.fillStyle = '#2a2a2a'; g.fillRect(x - 5, 0, 10, G.mob ? 8 : 14); if (k <= 0) continue;
        g.save(); g.globalCompositeOperation = 'lighter'; const R = G.mob ? 150 : Math.min(420, H * .55), lg = g.createRadialGradient(x, -R * .15, R * .05, x, R * .3, R);
        lg.addColorStop(0, `rgba(255,248,232,${.09 * k})`); lg.addColorStop(.5, `rgba(255,248,232,${.035 * k})`); lg.addColorStop(1, 'rgba(255,248,232,0)'); g.fillStyle = lg;
        /* the scallop: a soft-edged cone of light, brighter near the lamp */
        for (let j = 0; j < 4; j++) { const e = 1 - j * .07; g.beginPath(); g.ellipse(x, R * .25 * e, R * .55 * e, R * .8 * e, 0, 0, Math.PI * 2); g.fill(); } g.restore(); }
      const dim = s0 ? 1 - smooth(0, 1, (raw - s0.a) / 2) : 0; if (dim > 0) { g.fillStyle = `rgba(20,20,24,${.42 * dim})`; g.fillRect(0, 0, W, H); }
      /* floor and skirting */
      g.drawImage(floor(), 0, G.floorY, W, H - G.floorY); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, G.floorY, W, 2); g.fillStyle = '#e9e8e4'; g.fillRect(0, G.floorY - (G.mob ? 4 : 8), W, G.mob ? 4 : 8);
      /* the painting: brushed on from the top, wet sheen on the newest stroke */
      const kp = s0 ? smooth(0, 1, (raw - s0.a - 1.2) / 3.5) : 1, P = paint(), sz = G.sz, d = sz * .06;
      if (kp > 0) { g.save(); g.shadowColor = 'rgba(30,30,40,.28)'; g.shadowBlur = sz * .12; g.shadowOffsetX = sz * .04; g.shadowOffsetY = sz * .06; g.fillStyle = '#eceae4'; g.fillRect(G.sx, G.sy, sz, sz); g.restore();
        g.fillStyle = '#c9c6be'; g.beginPath(); g.moveTo(G.sx + sz, G.sy); g.lineTo(G.sx + sz + d * .5, G.sy + d * .3); g.lineTo(G.sx + sz + d * .5, G.sy + sz + d * .3); g.lineTo(G.sx + sz, G.sy + sz); g.fill();
        const hgt = sz * kp; g.save(); g.beginPath(); g.rect(G.sx, G.sy, sz, hgt); g.clip(); g.drawImage(P, G.sx, G.sy, sz, sz);
        const wet = g.createLinearGradient(0, G.sy + hgt - sz * .18, 0, G.sy + hgt); wet.addColorStop(0, 'rgba(255,255,255,0)'); wet.addColorStop(1, `rgba(255,255,255,${.22 * (1 - smooth(.95, 1, kp))})`); g.fillStyle = wet; g.fillRect(G.sx, G.sy + hgt - sz * .18, sz, sz * .18);
        if (kp < 1) { g.fillStyle = 'rgba(10,20,80,.5)'; for (let i = 0; i < 18; i++) g.fillRect(G.sx + (i + .5) / 18 * sz, G.sy + hgt - 2, sz / 30, 2 + (i % 3) * 1.5); }
        g.restore();
        /* the reflection on the floor */
        g.save(); g.globalAlpha = .07 * kp; g.translate(0, G.floorY * 2 + (G.mob ? 0 : 6)); g.scale(1, -1); g.drawImage(P, G.sx, G.sy, sz, hgt); g.restore(); }
      /* the wall label, and the red dot */
      const kl = sc ? smooth(0, 1, (raw - sc.a - .6) / .8) : 0; if (kl > 0) { const lw = G.mob ? 78 : Math.min(150, sz * .55), lh = lw * .62, lx = G.mob ? G.sx + sz + 14 : G.sx + sz - lw, ly = G.mob ? G.sy + sz - lh : G.sy + sz + sz * .14;
        g.save(); g.globalAlpha = kl; g.shadowColor = 'rgba(0,0,0,.12)'; g.shadowBlur = 3; g.shadowOffsetY = 1; g.fillStyle = '#fdfdfc'; g.fillRect(lx, ly, lw, lh); g.shadowColor = 'transparent';
        g.fillStyle = '#1a1a1a'; const f = lw / 150; g.font = `600 ${11 * f}px 'Inter',sans-serif`; g.fillText('Untitled (Blue)', lx + 10 * f, ly + 20 * f); g.font = `400 ${9.5 * f}px 'Inter',sans-serif`; g.fillStyle = '#555';
        g.fillText('2027', lx + 10 * f, ly + 36 * f); g.fillText('Oil on linen', lx + 10 * f, ly + 50 * f); g.fillText('120 × 120 cm', lx + 10 * f, ly + 64 * f);
        const kd = sd ? smooth(0, 1, (raw - sd.a - 1) / .3) : 0; if (kd > 0) { g.fillStyle = '#d4201a'; g.beginPath(); g.arc(lx + lw - 14 * f, ly + 16 * f, 6 * f * (1 + (1 - kd) * .6), 0, Math.PI * 2); g.globalAlpha = kl * kd; g.fill(); }
        g.restore(); }
      if (se) { const kw = smooth(0, 1, (raw - se.a - .5) / 2); if (kw > 0) { g.fillStyle = `rgba(255,236,200,${.06 * kw})`; g.fillRect(0, 0, W, H); } }
      vignette(api, .14, '40,36,30', .5); grain(api, .025, t);
    };
  }
};
