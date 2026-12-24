/* Frosted Glass Panels (any occasion): soft pools of coloured light drift on a pale wall, and panes of frosted glass
   hang in front of it at different depths. With each part of the invitation the panes slide to new places, past
   each other and behind the card; each one blurs and bends the colours behind it, with bright polished edges, a
   faint rainbow fringe and a soft shadow on the wall. The card is the nearest pane. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const ORBS = [['#ffb38a', .2, .25, .32], ['#8fd3c8', .78, .3, .3], ['#b9a3ff', .62, .78, .34], ['#ffd27a', .25, .8, .26], ['#ff9fb8', .5, .5, .22]];

export default {
  name: 'Frosted Glass Panels', theme: '#eef0f3',
  fn: "'Syne','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#dfe2e8', '#eef0f3', '#ffffff'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700&family=Inter:wght@300;400;500&display=swap');
body.x-frosted-glass-panels{--bg:#eef0f3;--ink:#22252c;--soft:#555a66;--name:#1b1e25;--acc:#6a5acd;--door:rgba(255,255,255,.6);--seal:#6a5acd;--seal2:#b9a3ff;--sealInk:#fff;--uiSoft:#22252c;
 --mk:linear-gradient(110deg,#ff9f7a,#b9a3ff 50%,#6fc7ba)}
body.x-frosted-glass-panels #card{width:min(84vw,430px);height:min(70svh,640px)}
body.x-frosted-glass-panels #card:before{content:"";position:absolute;inset:0;border-radius:20px;background:${grainCSS(.08, 1.6)},linear-gradient(150deg,rgba(255,255,255,.62),rgba(255,255,255,.4));
 -webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),inset 0 2px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(120,120,160,.25),0 30px 60px rgba(60,60,90,.22)}
body.x-frosted-glass-panels .door{background:linear-gradient(150deg,rgba(255,255,255,.75),rgba(255,255,255,.55));-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.9),0 16px 34px rgba(60,60,90,.18)}
body.x-frosted-glass-panels .door.l{border-radius:20px 0 0 20px}body.x-frosted-glass-panels .door.r{border-radius:0 20px 20px 0}
/* phones: the scene paints the card's frosted colours itself, so no live blur runs over the moving panes */
@media(pointer:coarse){html body.x-frosted-glass-panels.lite #card:before,html body.x-frosted-glass-panels.lite .door{-webkit-backdrop-filter:none;backdrop-filter:none}}
body.x-frosted-glass-panels .k{font-family:'Inter',sans-serif;font-weight:500;letter-spacing:.34em;color:var(--acc)}
body.x-frosted-glass-panels .nm{font-weight:600;color:var(--name);letter-spacing:-.01em}
body.x-frosted-glass-panels .day,body.x-frosted-glass-panels .tm{font-family:'Syne',sans-serif;font-weight:600}
body.x-frosted-glass-panels .l1,body.x-frosted-glass-panels .en,body.x-frosted-glass-panels .msg,body.x-frosted-glass-panels .par{font-weight:300}
body.x-frosted-glass-panels .rule{height:1px;background:linear-gradient(90deg,transparent,#ff9f7a,#b9a3ff,#6fc7ba,transparent)}
body.x-frosted-glass-panels .orn{color:var(--acc)}
body.x-frosted-glass-panels .btn{background:rgba(255,255,255,.8);color:#22252c}body.x-frosted-glass-panels .btn.solid{background:#22252c;border-color:#22252c;color:#fff}`,

  draw(api) {
    const NP = 6, R = rng(41), SZ = Array.from({ length: NP }, () => ({ w: .2 + R() * .2, h: .26 + R() * .26, z: .3 + R() * .7, rx: (R() - .5) * 20, ry: (R() - .5) * 20 }));
    /* where each pane hangs for each part: positions in 0..1 of the screen, made once */
    const LAY = Array.from({ length: 12 }, (_, k) => { const r = rng(100 + k * 7); return SZ.map((_, i) => [((i + r() * .9) / NP) * 1.1 - .05, .1 + r() * .8]); });
    const scene = () => cached(api, 'sc', () => { const k = api.mobile ? .18 : .25, [c, g] = canvas(api.W * k, api.H * k), [b, bg] = canvas(api.W * k, api.H * k); return { c, g, b, bg, k }; });
    const paint = (q, w, h, t) => { q.fillStyle = '#eceef2'; q.fillRect(0, 0, w, h);
      ORBS.forEach(([col, x, y, r], i) => { const X = (x + Math.sin(t * .07 + i * 2) * .08) * w, Y = (y + Math.cos(t * .06 + i) * .08) * h, Rr = r * Math.max(w, h); const gr = q.createRadialGradient(X, Y, 0, X, Y, Rr); gr.addColorStop(0, col); gr.addColorStop(1, col + '00'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }); };

    document.body.classList.toggle('lite', !!api.lite);
    /* phones: a pane's soft shadow and its glass finish are drawn once and only moved */
    const shade = (j, pw, ph, rad, z) => cached(api, 'shade' + j, () => { const k = .25, bl = 8 + z * 16, m = bl * 3, [c, q] = canvas((pw + m * 2) * k, (ph + m * 2) * k); q.scale(k, k); q.filter = `blur(${bl * k}px)`; q.fillStyle = `rgba(60,60,100,${.1 + z * .1})`; q.beginPath(); q.roundRect(m, m, pw, ph, rad); q.fill(); return { c, m }; });
    const finish = (j, pw, ph, rad) => cached(api, 'finish' + j, () => { const D = api.DPR, m = 4, [c, q] = canvas((pw + m * 2) * D, (ph + m * 2) * D); q.scale(D, D); q.translate(m, m);
      const fr = q.createLinearGradient(0, 0, pw, ph); fr.addColorStop(0, 'rgba(255,255,255,.42)'); fr.addColorStop(.5, 'rgba(255,255,255,.2)'); fr.addColorStop(1, 'rgba(255,255,255,.32)'); q.fillStyle = fr; q.beginPath(); q.roundRect(0, 0, pw, ph, rad); q.fill();
      q.lineWidth = 1.4; q.strokeStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.roundRect(.7, .7, pw - 1.4, ph - 1.4, rad); q.stroke();
      q.lineWidth = 1; q.globalAlpha = .35; q.strokeStyle = '#ff6a8a'; q.beginPath(); q.roundRect(2.5, 2.5, pw - 5, ph - 5, rad); q.stroke(); q.strokeStyle = '#5ab8ff'; q.beginPath(); q.roundRect(-1, -1, pw + 2, ph + 2, rad); q.stroke();
      q.globalAlpha = 1; q.strokeStyle = 'rgba(90,90,130,.25)'; q.beginPath(); q.moveTo(rad, ph - .5); q.lineTo(pw - rad, ph - .5); q.stroke(); return { c, m }; });
    const tiny = () => cached(api, 'tiny', () => { const [c, q] = canvas(26, 36), [c2, q2] = canvas(52, 72); return { c, q, c2, q2 }; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), S = scene(), w = S.c.width, h = S.c.height, U = Math.min(W, H);
      /* the pools of light drift under a pixel a frame: phones repaint them a few times a second (they are soft already, so they need no blur) */
      if (!api.lite) { paint(S.g, w, h, t); S.bg.clearRect(0, 0, w, h); S.bg.filter = `blur(${Math.max(2, w * .02)}px)`; S.bg.drawImage(S.c, 0, 0); S.bg.filter = 'none'; }
      else if (S.t == null || Math.abs(t - S.t) > .1) { S.t = t; paint(S.g, w, h, t); S.bg.drawImage(S.c, 0, 0); }
      g.imageSmoothingQuality = api.lite ? 'low' : 'high'; if (api.lite) api.still('wall', t, .1, () => { const q = api.cx2(); q.imageSmoothingQuality = 'high'; q.drawImage(S.c, 0, 0, W, H); }); else { g.drawImage(S.c, 0, 0, W, H);
      /* the wall's plaster tooth */
      grain(api, .05, 0); }
      /* the panes: from the last part's places to this part's, eased, farthest first */
      const ks = api.segs.map(s => s.k), i = Math.max(0, ks.indexOf(T.k)), m = smooth(0, 1, T.f / .45), A = LAY[Math.max(0, i - 1)], B = LAY[i];
      const order = SZ.map((s, j) => j).sort((a, b) => SZ[a].z - SZ[b].z);
      for (const j of order) { const s = SZ[j], p = [A[j][0] + (B[j][0] - A[j][0]) * m, A[j][1] + (B[j][1] - A[j][1]) * m], pw = s.w * U * (.7 + s.z * .5), ph = s.h * U * (.7 + s.z * .5);
        const x = p[0] * W - pw / 2 + Math.sin(t * .2 + j) * 6, y = p[1] * H - ph / 2 + Math.cos(t * .17 + j) * 6, rad = Math.min(pw, ph) * .08, off = 10 + s.z * 26;
        if (api.lite) { const Z = shade(j, pw, ph, rad, s.z), F = finish(j, pw, ph, rad); g.drawImage(Z.c, x + off * .5 - Z.m, y + off - Z.m, pw + Z.m * 2, ph + Z.m * 2);
          g.drawImage(S.b, (x + s.rx * s.z) * S.k, (y + s.ry * s.z) * S.k, pw * S.k * .92, ph * S.k * .92, x + 1, y + 1, pw - 2, ph - 2); g.drawImage(F.c, x - F.m, y - F.m, pw + F.m * 2, ph + F.m * 2); continue; }
        /* shadow on the wall */
        g.save(); g.filter = `blur(${8 + s.z * 16}px)`; g.fillStyle = `rgba(60,60,100,${.1 + s.z * .1})`; g.beginPath(); g.roundRect(x + off * .5, y + off, pw, ph, rad); g.fill(); g.restore();
        /* inside: the colours behind, blurred and shifted as if bent by the glass */
        g.save(); g.beginPath(); g.roundRect(x, y, pw, ph, rad); g.clip();
        const sx = (x + s.rx * s.z) * S.k, sy = (y + s.ry * s.z) * S.k; g.drawImage(S.b, sx, sy, pw * S.k * .92, ph * S.k * .92, x, y, pw, ph);
        const fr = g.createLinearGradient(x, y, x + pw, y + ph); fr.addColorStop(0, 'rgba(255,255,255,.42)'); fr.addColorStop(.5, 'rgba(255,255,255,.2)'); fr.addColorStop(1, 'rgba(255,255,255,.32)'); g.fillStyle = fr; g.fillRect(x, y, pw, ph);
        /* a soft sheen across it */
        const shx = x + pw * ((t * .03 + j * .3) % 1.6 - .3); const sh = g.createLinearGradient(shx - pw * .3, y, shx + pw * .3, y + ph * .4); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.22)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x, y, pw, ph);
        g.restore();
        /* polished edges with a faint rainbow fringe */
        g.save(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.roundRect(x + .7, y + .7, pw - 1.4, ph - 1.4, rad); g.stroke();
        g.lineWidth = 1; g.globalAlpha = .35; g.strokeStyle = '#ff6a8a'; g.beginPath(); g.roundRect(x + 2.5, y + 2.5, pw - 5, ph - 5, rad); g.stroke(); g.strokeStyle = '#5ab8ff'; g.beginPath(); g.roundRect(x - 1, y - 1, pw + 2, ph + 2, rad); g.stroke();
        g.globalAlpha = 1; g.strokeStyle = 'rgba(90,90,130,.25)'; g.beginPath(); g.moveTo(x + rad, y + ph - .5); g.lineTo(x + pw - rad, y + ph - .5); g.stroke(); g.restore(); }
      if (api.lite) { /* the card's own frost: what is behind it, shrunk to a few pixels and drawn large again */
        const T2 = tiny(), D = api.DPR; T2.q.drawImage(g.canvas, C.x * D, C.y * D, C.w * D, C.h * D, 0, 0, 26, 36); T2.q2.imageSmoothingQuality = 'high'; T2.q2.drawImage(T2.c, 0, 0, 52, 72);
        g.save(); g.beginPath(); g.roundRect(C.x, C.y, C.w, C.h, 20); g.clip(); g.drawImage(T2.c2, C.x, C.y, C.w, C.h); g.restore(); return; }
      vignette(api, .12, '60,60,90', .5); grain(api, .025, t);
    };
  }
};
