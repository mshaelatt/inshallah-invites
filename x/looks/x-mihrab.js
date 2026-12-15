/* Mihrab Moonrise (Nikah): a carved stone mihrab at night. A crescent moon rises behind it through the whole
   invitation, stars turn slowly, moonlight rims the carving and spills across a polished floor. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, motes, at, prog, smooth } from '../lib.js';

export default {
  name: 'Mihrab Moonrise', theme: '#0b1029',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#0b1029', '#1c2452', '#6f78b8'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cormorant+SC:wght@500;600&display=swap');
body.x-mihrab{--bg:#0b1029;--ink:#f4efe4;--soft:#c9c7dc;--name:#f3e4bf;--acc:#d8c79e;--ar:'Aref Ruqaa','Amiri',serif;--door:#121a40;--seal:#b89b5e;--seal2:#efe0b5;--sealInk:#121a40;--uiSoft:#c9c7dc;
 --mk:linear-gradient(170deg,#fffaf0,#e9e2d2 45%,#b9b4c9 70%,#fff6e4)}
body.x-mihrab #card:before{content:"";position:absolute;inset:0;border-radius:50% 50% 14px 14px/31% 31% 14px 14px;background:linear-gradient(180deg,rgba(236,232,255,.12),rgba(236,232,255,.05) 60%,rgba(236,232,255,.09));
 -webkit-backdrop-filter:blur(7px) saturate(1.1);backdrop-filter:blur(7px) saturate(1.1);box-shadow:inset 0 0 0 1px rgba(240,230,200,.35),inset 0 0 0 7px rgba(255,255,255,.03),inset 0 0 0 8px rgba(240,230,200,.18),0 30px 80px rgba(2,4,20,.55)}
body.x-mihrab .door{background:linear-gradient(180deg,#1a2250,#10173a);box-shadow:inset 0 0 0 1px rgba(216,199,158,.45),0 20px 50px rgba(0,0,10,.5)}
body.x-mihrab .door.l{border-radius:100% 0 0 14px/31% 0 0 14px}body.x-mihrab .door.r{border-radius:0 100% 14px 0/0 31% 14px 0}
body.x-mihrab .sc{text-shadow:0 1px 18px rgba(5,8,30,.55)}
body.x-mihrab .bis,body.x-mihrab .ay{color:#f6ecd2}
body.x-mihrab .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.24em;color:var(--acc)}
body.x-mihrab .nm{background:linear-gradient(100deg,#d9c79e,#fff8e6 45%,#d9c79e 70%,#fff3da);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-mihrab .rule{background:linear-gradient(90deg,transparent,#d8c79e,transparent)}
body.x-mihrab .btn{background:rgba(20,26,64,.7);color:#f4efe4;border-color:rgba(216,199,158,.4)}body.x-mihrab .btn.solid{background:#d8c79e;color:#121a40;border-color:#d8c79e}`,

  draw(api) {
    const R = rng(21), STARS = Array.from({ length: 260 }, () => ({ x: R(), y: R() * .8, s: Math.pow(R(), 3) * 1.6 + .25, p: R() * TAU, w: .5 + R() * 2.5 }));
    /* the stone: warm limestone with weathering, made once for the screen */
    const stone = () => cached(api, 'stone', () => { const [w, h] = lowres(api, .5), n = noise(4), n2 = noise(9);
      return field(w, h, (x, y) => { const m = fbm(n, x * 7, y * 7, 5), p = fbm(n2, x * 40, y * 40, 2), k = .75 + m * .4 + (p - .5) * .12; return [86 * k, 82 * k, 92 * k]; }); });
    /* the mihrab's outline around the card: an outer pointed arch and two inner steps */
    const arch = (g, cx, top, w, h, peak = .16) => { const x0 = cx - w / 2, x1 = cx + w / 2, sp = top + h * .34;
      g.moveTo(x0, top + h); g.lineTo(x0, sp); g.bezierCurveTo(x0, sp - h * .16, cx - w * .2, top + h * .04, cx, top - h * peak * .1);
      g.bezierCurveTo(cx + w * .2, top + h * .04, x1, sp - h * .16, x1, sp); g.lineTo(x1, top + h); g.closePath(); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, cx = C.x + C.w / 2;
      /* night sky, a little warmer near the horizon as the moon climbs */
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#05081c'); sky.addColorStop(.55, '#0d1435'); sky.addColorStop(1, '#1b2350');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      /* stars turn very slowly round the pole */
      const rot = t * .004;
      for (const s of STARS) { const a = Math.atan2(s.y - .1, s.x - .5) + rot, r = Math.hypot(s.x - .5, s.y - .1), x = W * (.5 + Math.cos(a) * r), y = H * (.1 + Math.sin(a) * r * 1.2);
        const tw = .55 + .45 * Math.sin(t * s.w + s.p); g.fillStyle = `rgba(235,235,255,${(.35 + .65 * tw) * Math.min(1, s.s)})`; g.beginPath(); g.arc(x, y, s.s, 0, TAU); g.fill(); }
      /* the crescent rises from behind the arch across the whole invitation */
      const aw = C.w * 1.5, ah = C.h * 1.3, top = C.y - C.h * .24, mr = Math.min(W, H) * .052, rise = smooth(0, .3, P), side = W > C.w * 1.75, tx = side ? cx + C.w * .63 : cx, ty = side ? C.y + C.h * .17 : Math.max(mr * 1.8, C.y - mr * .9),
        mx = cx + (tx - cx) * rise + Math.sin(t * .02) * 4, my = (C.y + C.h * .4) + (ty - (C.y + C.h * .4)) * rise;
      glow(g, mx, my, mr * 9, '#7f8fd9', .22); glow(g, mx, my, mr * 3.2, '#e8ecff', .35);
      { const mc = cached(api, 'moon', () => { const [c, mg] = canvas(mr * 2.4, mr * 2.4), o = mr * 1.2; mg.fillStyle = '#fbf6e6'; mg.beginPath(); mg.arc(o, o, mr, 0, TAU); mg.fill();
        const sh = mg.createRadialGradient(o - mr * .3, o - mr * .3, mr * .2, o, o, mr); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(180,170,150,.35)'); mg.fillStyle = sh; mg.fill();
        mg.globalCompositeOperation = 'destination-out'; mg.beginPath(); mg.arc(o + mr * .42, o - mr * .18, mr * .92, 0, TAU); mg.fill(); return c; });
        g.save(); g.translate(mx, my); g.rotate(-.35); g.drawImage(mc, -mc.width / 2, -mc.height / 2); g.restore(); }
      /* low mist that drifts */
      g.save(); g.globalAlpha = .22; for (let i = 0; i < 3; i++) { const y = H * (.7 + i * .08), x = ((t * (6 + i * 3) + i * 300) % (W + 600)) - 300;
        const m = g.createRadialGradient(x, y, 0, x, y, W * .5); m.addColorStop(0, 'rgba(150,160,220,.5)'); m.addColorStop(1, 'rgba(150,160,220,0)'); g.fillStyle = m; g.fillRect(0, 0, W, H); } g.restore();
      /* the stone wall with the mihrab cut into it */
      g.save(); g.beginPath(); g.rect(0, 0, W, H); arch(g, cx, top, aw, ah); g.clip('evenodd');
      g.drawImage(stone(), 0, 0, W, H);
      /* moonlight from the opening, shading the wall */
      const lw = g.createRadialGradient(mx, my, mr, cx, C.y + C.h * .4, Math.max(W, H) * .8); lw.addColorStop(0, 'rgba(170,180,255,.16)'); lw.addColorStop(.35, 'rgba(20,24,60,.35)'); lw.addColorStop(1, 'rgba(3,4,16,.88)');
      g.fillStyle = lw; g.fillRect(0, 0, W, H);
      /* ashlar joints */
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; const bh = Math.max(34, H / 14);
      for (let y = 0, row = 0; y < H; y += bh, row++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (row % 2) * bh; x < W; x += bh * 2.2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke(); } }
      g.restore();
      /* carved mouldings round the opening: three stepped arches, lit on the side facing the moon */
      for (let i = 0; i < 3; i++) { const k = 1 + i * .045; g.beginPath(); arch(g, cx, top - i * C.h * .025, aw * k, ah * (1 + i * .02));
        g.lineWidth = 6 - i * 1.5; g.strokeStyle = `rgba(16,14,24,${.7 - i * .15})`; g.stroke(); g.lineWidth = 1.4; g.strokeStyle = `rgba(214,206,240,${.32 - i * .08})`; g.save(); g.translate(-1.2, -1.2); g.stroke(); g.restore(); }
      /* the alfiz: a carved frame round the arch, filled with an eight-point star band */
      { const fx = cx - aw * .62, fw = aw * 1.24, fy0 = top - ah * .08, b = Math.max(16, aw * .05), fh = (C.y + C.h * 1.03) - fy0;
        g.save(); g.beginPath(); g.rect(fx, fy0, fw, fh); g.rect(fx + b, fy0 + b, fw - b * 2, fh); g.clip('evenodd');
        const st = cached(api, 'stars8', () => { const [c, q] = canvas(b * 2, b * 2), r1 = b * .42, r2 = b * .2;
          const star = (ox, oy, col, w) => { q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? r2 : r1; q.lineTo(b + ox + Math.cos(a) * r, b + oy + Math.sin(a) * r); } q.closePath(); q.strokeStyle = col; q.lineWidth = w; q.stroke(); };
          star(1, 1, 'rgba(0,0,0,.55)', 2.2); star(-.8, -.8, 'rgba(225,220,250,.28)', 1.2); [[0, 0], [2 * b, 0], [0, 2 * b], [2 * b, 2 * b]].forEach(([x, y]) => { q.beginPath(); q.arc(x, y, b * .12, 0, TAU); q.fillStyle = 'rgba(0,0,0,.35)'; q.fill(); }); return c; });
        const pt = g.createPattern(st, 'repeat'); pt.setTransform(new DOMMatrix().translate(fx, fy0)); g.fillStyle = 'rgba(40,38,58,.55)'; g.fillRect(fx, fy0, fw, fh); g.fillStyle = pt; g.fillRect(fx, fy0, fw, fh); g.restore();
        g.strokeStyle = 'rgba(225,218,245,.22)'; g.lineWidth = 1.2; g.strokeRect(fx + .5, fy0 + .5, fw - 1, fh); g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeRect(fx + b, fy0 + b, fw - b * 2, fh); }
      /* muqarnas cells across the top of the opening */
      g.save(); g.beginPath(); arch(g, cx, top, aw, ah); g.clip(); const cy0 = top + ah * .02;
      for (let r = 0; r < 3; r++) for (let i = -6; i <= 6; i++) { const cw = aw / 9, x = cx + i * cw + (r % 2) * cw / 2, y = cy0 + r * cw * .55;
        g.beginPath(); g.moveTo(x - cw / 2, y + cw * .55); g.quadraticCurveTo(x, y - cw * .2, x + cw / 2, y + cw * .55); g.strokeStyle = 'rgba(220,214,245,.08)'; g.lineWidth = 1; g.stroke(); }
      g.restore();
      /* floor: polished stone reflecting the moon */
      const fy = C.y + C.h * 1.03; if (fy < H) { const fl = g.createLinearGradient(0, fy, 0, H); fl.addColorStop(0, 'rgba(30,34,70,.92)'); fl.addColorStop(1, 'rgba(6,8,22,1)'); g.fillStyle = fl; g.fillRect(0, fy, W, H - fy);
        glow(g, mx, fy + (fy - my) * .25, mr * 4, '#9aa6e8', .18); g.fillStyle = 'rgba(220,210,180,.25)'; g.fillRect(cx - aw * .55, fy, aw * 1.1, 1); }
      /* lamp-light warms the niche when the verse appears */
      const warm = prog(api, u, 'verse', 0, 2) * (1 - prog(api, u, 'end', 2, 3) * .4); if (warm > 0) glow(g, cx, C.y + C.h * .82, C.w * .9, '#ffb862', .16 * warm);
      motes(api, t, api.mobile ? 30 : 55, '#dfe4ff', 8, .35, { x: C.x - C.w * .3, y: C.y, w: C.w * 1.6, h: C.h });
      vignette(api, .55, '2,3,14'); grain(api, .05, t);
    };
  }
};
