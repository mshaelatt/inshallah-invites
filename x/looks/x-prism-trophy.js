/* Prism Trophy (Award Ceremony): a black studio with a glossy floor. A tall crystal prism stands on a black base as the
   award itself. When the card opens a narrow white beam reaches in from the dark and strikes the crystal, and from the
   far face a fan of spectrum light spreads across the black backdrop, growing with the invitation and turning slowly.
   The floor mirrors the crystal and a rainbow caustic lies at its foot; at the ending the crystal flashes once. */
import { TAU, rng, cached, lowres, field, noise, fbm, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const SPEC = ['#ff3b3b', '#ff8a1f', '#ffe14a', '#4dff7a', '#36c8ff', '#4b5bff', '#a64bff'];
export default {
  name: 'Prism Trophy', theme: '#050506',
  fn: "'Bodoni Moda','Didot',Georgia,serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#050506', '#121216', '#f3f1ee'],
  demo: { groom: { name: 'Malabar Business Excellence Awards', short: 'MBEA', parents: 'presented by Al Noor Group' }, solo: true, event: { label: 'Award ceremony' },
    bismillah: false, arabic: false, ending: 'And the award goes to…', blessing: { show: false },
    intro: { line1: 'Honouring the best of the year', line2: 'You are invited to' }, closing: { english: 'Dress code: black tie.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,400;0,600;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
body.x-prism-trophy{--bg:#050506;--ink:#efede9;--soft:#aaa6a0;--name:#ffffff;--acc:#e8e4dc;--door:#0b0b0d;--seal:#d9dde4;--seal2:#ffffff;--sealInk:#0b0b0d;--uiSoft:#efede9;
 --mk:linear-gradient(100deg,#ff5a5a,#ffb23a 18%,#ffe45c 34%,#5cff8a 50%,#4cc9ff 66%,#6a6cff 82%,#b25cff)}
body.x-prism-trophy #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:radial-gradient(ellipse at 50% 0%,rgba(255,255,255,.07),transparent 60%),linear-gradient(180deg,rgba(16,16,19,.9),rgba(7,7,9,.94));box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 0 1px 0 rgba(255,255,255,.14),0 40px 90px rgba(0,0,0,.85)}
body.x-prism-trophy #card:after{content:"";position:absolute;left:18%;right:18%;top:0;height:1px;pointer-events:none;background:var(--mk);opacity:.85;filter:blur(.3px)}
body.x-prism-trophy .nm{font-weight:400;letter-spacing:-.01em;line-height:1.04}
body.x-prism-trophy .k{font-family:'Montserrat',sans-serif;font-weight:500;letter-spacing:.42em;color:#c9c4bb}
body.x-prism-trophy .day{font-family:'Bodoni Moda',serif;font-weight:400}
body.x-prism-trophy .tm,body.x-prism-trophy .vn{font-family:'Montserrat',sans-serif;font-weight:300;letter-spacing:.02em}
body.x-prism-trophy .l1,body.x-prism-trophy .par,body.x-prism-trophy .wd,body.x-prism-trophy .pl,body.x-prism-trophy .en,body.x-prism-trophy .msg{font-style:normal;font-weight:300}
body.x-prism-trophy .mkt{font-family:'Bodoni Moda',serif;font-style:italic}
body.x-prism-trophy .rule{height:1px;background:var(--mk);opacity:.8}
body.x-prism-trophy .orn{color:#e8e4dc}
body.x-prism-trophy .door{background:#0b0b0d;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
body.x-prism-trophy #seal{font-family:'Bodoni Moda',serif;background:radial-gradient(circle at 35% 30%,#ffffff,#cfd4dc 45%,#8b919b)}
body.x-prism-trophy #cardHint{color:#8e8a84}
body.x-prism-trophy .btn{background:rgba(12,12,14,.9);color:#efede9;border-color:rgba(255,255,255,.18)}body.x-prism-trophy .btn.solid{background:#efede9;color:#0b0b0d;border-color:#efede9}`,

  draw(api) {
    const back = () => cached(api, 'back', () => { const [w, h] = lowres(api, .35), n = noise(21);
      return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 3, 4), k = 6 + v * 9 + (1 - Math.abs(x - .5) * 2) * 6 * (1 - y); return [k, k, k + 1.5]; }); });
    const R = rng(8), SPARK = Array.from({ length: 26 }, () => ({ a: R() * TAU, r: R(), s: .5 + R() * 1.5, p: R() * TAU }));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      g.drawImage(back(), 0, 0, W, H);
      /* where the award stands: beside the card if there is room, otherwise under it */
      const side = (W - C.w) / 2, below = H - C.y - C.h, wide = side > 230;
      const ph = wide ? Math.min(H * .34, side * .9) : Math.max(70, Math.min(below * .62, 170)), pw = ph * .36;
      const bx = wide ? C.x + C.w + side * .5 : W / 2 + (below > 150 ? 0 : C.w * .28), fy = wide ? C.y + C.h * .86 : Math.min(H - 14, C.y + C.h + below * .86);
      const top = fy - ph * 1.12, baseH = ph * .12;
      /* floor: black lacquer that fades into the dark */
      const fl = g.createLinearGradient(0, fy, 0, H); fl.addColorStop(0, 'rgba(30,30,34,.9)'); fl.addColorStop(.25, 'rgba(10,10,12,.95)'); fl.addColorStop(1, '#030304'); g.fillStyle = fl; g.fillRect(0, fy, W, H - fy);
      g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, fy, W, 1);
      /* the beam: switches on as the card opens and reaches the crystal */
      const on = smooth(0, 1, prog(api, u, 'open', .1, 1.6)), spread = smooth(0, 1, prog(api, u, 'invite', 0, 3.2)), turn = Math.sin(t * .18) * .05 + P * .18;
      const hit = { x: bx - pw * .22, y: top + ph * .55 }, ex = { x: bx + pw * .2, y: top + ph * .52 };
      const sx = wide ? 0 : 0, sy = hit.y - (hit.x - sx) * .42;
      if (on > 0) { const bxe = sx + (hit.x - sx) * on, bye = sy + (hit.y - sy) * on;
        g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
        for (const [lw, a] of [[18, .05], [7, .12], [2.2, .75]]) { g.strokeStyle = `rgba(255,252,246,${a})`; g.lineWidth = lw; g.beginPath(); g.moveTo(sx, sy); g.lineTo(bxe, bye); g.stroke(); }
        g.restore(); }
      /* the spectrum fan from the far face, across the backdrop */
      if (spread > 0 && on >= 1) {
        const len = Math.hypot(W, H) * (.25 + .9 * spread), a0 = wide ? -.62 + turn : -1.0 + turn, fan = (wide ? 1.0 : .7) * (.35 + .65 * spread);
        g.save(); g.globalCompositeOperation = 'lighter';
        SPEC.forEach((c, i) => { const a1 = a0 + fan * i / SPEC.length, a2 = a0 + fan * (i + 1.25) / SPEC.length;
          const gr = g.createRadialGradient(ex.x, ex.y, 0, ex.x, ex.y, len); gr.addColorStop(0, c + 'ee'); gr.addColorStop(.15, c + '99'); gr.addColorStop(.55, c + '44'); gr.addColorStop(1, c + '00');
          g.fillStyle = gr; g.globalAlpha = .55 + .2 * Math.sin(t * .7 + i); g.beginPath(); g.moveTo(ex.x, ex.y); g.arc(ex.x, ex.y, len, a1, a2); g.closePath(); g.fill(); });
        /* where the fan meets the floor: a long rainbow streak */
        g.globalAlpha = .5 * spread; SPEC.forEach((c, i) => { g.fillStyle = c; g.fillRect(bx + pw * .6, fy + 2 + i * 1.6, (W - bx) * spread, 1.4); });
        g.restore();
        /* haze catching the fan */
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .07 * spread; g.drawImage(back(), (t * 4) % 60 - 60, 0, W + 60, H); g.restore();
      }
      /* the crystal's mirror image in the floor */
      const crystal = (mirror) => {
        g.save(); if (mirror) { g.translate(0, fy * 2); g.scale(1, -1); g.globalAlpha = .22; }
        /* base: black lacquer block */
        const bw = pw * 1.7; g.fillStyle = '#0c0c0e'; g.fillRect(bx - bw / 2, fy - baseH, bw, baseH);
        const bl = g.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); bl.addColorStop(0, 'rgba(255,255,255,.02)'); bl.addColorStop(.35, 'rgba(255,255,255,.14)'); bl.addColorStop(1, 'rgba(255,255,255,.02)'); g.fillStyle = bl; g.fillRect(bx - bw / 2, fy - baseH, bw, baseH);
        g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(bx - bw / 2, fy - baseH, bw, 1);
        /* the prism: front face, side face and the triangular top, glass catching the light */
        const y0 = fy - baseH, yt = top, d = pw * .5;
        const L = [bx - pw / 2, y0], Rr = [bx + pw / 2, y0], B = [bx + pw / 2 + d * .55, y0 - d * .3];
        const fg = g.createLinearGradient(L[0], 0, Rr[0], 0); fg.addColorStop(0, 'rgba(200,215,230,.20)'); fg.addColorStop(.3, 'rgba(255,255,255,.42)'); fg.addColorStop(.36, 'rgba(255,255,255,.12)'); fg.addColorStop(1, 'rgba(170,190,215,.28)');
        g.fillStyle = fg; g.beginPath(); g.moveTo(L[0], y0); g.lineTo(Rr[0], y0); g.lineTo(Rr[0], yt); g.lineTo(L[0], yt + pw * .1); g.closePath(); g.fill();
        const sg = g.createLinearGradient(Rr[0], 0, B[0], 0); sg.addColorStop(0, 'rgba(120,140,170,.35)'); sg.addColorStop(1, 'rgba(60,70,90,.2)');
        g.fillStyle = sg; g.beginPath(); g.moveTo(Rr[0], y0); g.lineTo(B[0], B[1]); g.lineTo(B[0], yt - d * .3); g.lineTo(Rr[0], yt); g.closePath(); g.fill();
        g.fillStyle = 'rgba(230,240,255,.5)'; g.beginPath(); g.moveTo(L[0], yt + pw * .1); g.lineTo(Rr[0], yt); g.lineTo(B[0], yt - d * .3); g.closePath(); g.fill();
        /* the light inside the glass: where the beam passes it turns to colour */
        if (on >= 1) { const sp = g.createLinearGradient(hit.x, 0, B[0], 0); SPEC.forEach((c, i) => sp.addColorStop(i / 6, c)); g.globalCompositeOperation = 'lighter';
          g.globalAlpha = (mirror ? .2 : 1) * (.35 + .25 * spread); g.fillStyle = sp; g.beginPath(); g.moveTo(hit.x, hit.y - 2); g.lineTo(ex.x, ex.y - 6); g.lineTo(B[0], ex.y - d * .2); g.lineTo(ex.x, ex.y + 8); g.lineTo(hit.x, hit.y + 2); g.closePath(); g.fill();
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = mirror ? .22 : 1; }
        /* polished edges */
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(Rr[0], y0); g.lineTo(Rr[0], yt); g.lineTo(B[0], yt - d * .3); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(L[0], y0); g.lineTo(L[0], yt + pw * .1); g.lineTo(Rr[0], yt); g.moveTo(B[0], B[1]); g.lineTo(B[0], yt - d * .3); g.stroke();
        g.restore();
      };
      crystal(true);
      const fade = g.createLinearGradient(0, fy, 0, fy + ph * .9); fade.addColorStop(0, 'rgba(5,5,6,0)'); fade.addColorStop(1, 'rgba(5,5,6,.95)'); g.fillStyle = fade; g.fillRect(0, fy, W, ph * .9 + 2);
      crystal(false);
      /* a soft key light from above on the award */
      glow(g, bx, top - ph * .2, ph * .9, '#ffffff', .05 + .04 * on);
      if (on >= 1) glow(g, hit.x, hit.y, 18 + 6 * Math.sin(t * 3), '#ffffff', .6);
      /* the flash at the ending: a star on the crystal's tip and sparkles round it */
      const fe = prog(api, u, 'end', 0, 2.4);
      if (fe > 0) { const k = Math.sin(fe * Math.PI), tx = bx + pw / 2, ty = top;
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,255,255,${.85 * k})`; g.lineWidth = 1.2;
        for (const a of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const l = (a % (Math.PI / 2) ? 14 : 34) * k; g.beginPath(); g.moveTo(tx - Math.cos(a) * l, ty - Math.sin(a) * l); g.lineTo(tx + Math.cos(a) * l, ty + Math.sin(a) * l); g.stroke(); }
        g.restore(); glow(g, tx, ty, 40 * k + 4, '#ffffff', .7 * k); }
      if (spread > .4) { g.save(); g.globalCompositeOperation = 'lighter';
        for (const s of SPARK) { const r = ph * (.4 + s.r * 1.1), x = bx + Math.cos(s.a + t * .05) * r, y = top + ph * .4 + Math.sin(s.a + t * .05) * r * .5, a = Math.max(0, Math.sin(t * 1.3 + s.p)) * .7 * (spread - .4) / .6;
          g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.arc(x, y, s.s, 0, TAU); g.fill(); } g.restore(); }
      vignette(api, .65, '0,0,0', .32); grain(api, mob ? .04 : .055, t);
    };
  }
};
