/* Countdown Confetti (New Year's Eve): a sequin curtain glinting in the dark, and a flip clock in iridescent foil
   tiles. With each part of the invitation the minutes flip closer to midnight, 23:52 … 23:59, and at the end the
   clock turns to 00:00 and bursts into a cloud of tumbling foil confetti that keeps falling. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const PARTS = ['card', 'open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'];
const FOIL = ['#ffd1f0', '#b8f0ff', '#d8c8ff', '#fff0b8', '#c8ffe0'];

export default {
  name: 'Countdown Confetti', theme: '#070a18',
  fn: "'DM Serif Display',Georgia,serif", ft: "'Jost','Helvetica Neue',Arial,sans-serif",
  vcol: ['#070a18', '#141a36', '#c8c0ff'],
  demo: { groom: { name: 'Countdown to 2027', short: '2027', parents: 'hosted by Zayd & Amira' }, solo: true, event: { label: 'New Year’s Eve party' },
    bismillah: false, arabic: false, ending: 'Happy New Year', blessing: { show: false },
    intro: { line1: 'Out with the old, in with the new', line2: 'Count down to midnight with us at' }, closing: { english: 'Dinner at nine. Confetti at midnight.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Jost:wght@300;400;500&display=swap');
body.x-countdown-confetti{--bg:#070a18;--ink:#f3f1ff;--soft:#b8b6d6;--name:#ffffff;--acc:#e8c8ff;--door:#141a36;--seal:#d8c8ff;--seal2:#ffd1f0;--sealInk:#141a36;--uiSoft:#e8e6ff;
 --mk:linear-gradient(110deg,#ffd1f0,#b8f0ff 30%,#d8c8ff 55%,#fff0b8 80%,#ffd1f0)}
body.x-countdown-confetti #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:${grainCSS(.1, 1.2)},radial-gradient(120% 80% at 30% 0%,#1e2550,#0e1230 60%,#090c22);
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),inset 0 1px 0 rgba(255,255,255,.3),0 0 0 1px rgba(200,190,255,.12),0 30px 80px rgba(0,0,0,.6)}
body.x-countdown-confetti #card:after{content:"";position:absolute;inset:14px;border-radius:8px;padding:1px;pointer-events:none;background:linear-gradient(120deg,#ffd1f0,#b8f0ff,#d8c8ff,#fff0b8,#ffd1f0);
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:.55}
body.x-countdown-confetti .door{background:radial-gradient(120% 80% at 30% 0%,#1e2550,#0e1230);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 20px 50px rgba(0,0,0,.5)}
body.x-countdown-confetti .k{font-family:'Jost',sans-serif;font-weight:500;letter-spacing:.3em;color:var(--acc)}
body.x-countdown-confetti .nm{background:linear-gradient(110deg,#ffd1f0,#ffffff 25%,#b8f0ff 45%,#ffffff 60%,#fff0b8 80%,#d8c8ff);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-countdown-confetti .day,body.x-countdown-confetti .tm{font-family:'DM Serif Display',serif}
body.x-countdown-confetti .rule{background:linear-gradient(90deg,transparent,#d8c8ff,#b8f0ff,transparent)}
body.x-countdown-confetti .btn{background:rgba(20,26,54,.85);color:#f3f1ff;border-color:rgba(216,200,255,.35)}body.x-countdown-confetti .btn.solid{background:#f3f1ff;color:#141a36;border-color:#f3f1ff}`,

  draw(api) {
    /* the sequin curtain, made once: rows of small overlapping discs, each catching the light a little differently */
    const curtain = () => cached(api, 'seq', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), r = rng(4), s = api.W < 600 ? 7 : 9;
      q.fillStyle = '#05060f'; q.fillRect(0, 0, W, H);
      for (let y = 0, row = 0; y < H + s; y += s * .78, row++) for (let x = (row % 2) * s * .5; x < W + s; x += s) {
        const b = Math.pow(r(), 3), fold = .5 + .5 * Math.sin(x * .012 + Math.sin(y * .004) * 2), l = 14 + fold * 30 + b * 90;
        const g = q.createRadialGradient(x - s * .2, y - s * .2, 0, x, y, s * .6); g.addColorStop(0, `rgb(${l + 30 | 0},${l + 24 | 0},${l + 60 | 0})`); g.addColorStop(1, `rgb(${l * .4 | 0},${l * .4 | 0},${l * .7 | 0})`);
        q.fillStyle = g; q.beginPath(); q.arc(x, y, s * .55, 0, TAU); q.fill(); q.fillStyle = 'rgba(0,0,0,.6)'; q.beginPath(); q.arc(x, y, s * .08, 0, TAU); q.fill(); }
      return c; });
    const GL = (r => Array.from({ length: api.mobile ? 50 : 110 }, (_, i) => { return { x: r(), y: r(), p: r() * TAU, v: .4 + r() * 1.6, c: FOIL[i % 5] }; }))(rng(100));
    /* one tile of the clock with a digit, top or bottom half: iridescent foil, the digit in deep ink */
    const half = (d, tw, th, top) => cached(api, `h${d}${top ? 't' : 'b'}${Math.round(tw)}${document.fonts.check("600 20px 'DM Serif Display'") ? 'f' : ''}`, () => { const [c, q] = canvas(tw, th / 2), r = Math.min(tw * .1, 12);
      q.save(); q.beginPath(); q.roundRect(0, top ? 0 : -r, tw, th / 2 + r, r); q.clip();
      const f = q.createLinearGradient(0, top ? 0 : -th / 2, tw, top ? th : th / 2); FOIL.concat(FOIL[0]).forEach((v, i) => f.addColorStop(i / 5, v)); q.fillStyle = f; q.fillRect(0, -th, tw, th * 2);
      q.fillStyle = top ? 'rgba(255,255,255,.18)' : 'rgba(40,30,80,.12)'; q.fillRect(0, 0, tw, th / 2);
      q.fillStyle = '#141a36'; q.font = `600 ${th * .78}px 'DM Serif Display',Georgia,serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(d, tw / 2, top ? th / 2 + th * .03 : th * .03);
      q.restore(); q.fillStyle = 'rgba(0,0,20,.35)'; q.fillRect(0, top ? th / 2 - 1.5 : 0, tw, 1.5); return c; });
    const value = k => { const i = Math.max(0, PARTS.indexOf(k)); return i >= 8 ? '0000' : '23' + (52 + Math.min(i, 7)); };
    /* a tile: when the digit changes, the top leaf falls forward and the new bottom leaf lands */
    const tile = (g, x, y, tw, th, from, to, f, t) => {
      g.save(); g.fillStyle = 'rgba(0,0,0,.5)'; g.filter = 'none'; g.beginPath(); g.roundRect(x + 4, y + 10, tw, th, 12); g.fill(); g.restore();
      const A = half(to, tw, th, true), B = half(from, tw, th, false), At = half(from, tw, th, true), Bn = half(to, tw, th, false);
      g.drawImage(A, x, y); g.drawImage(f >= 1 ? Bn : B, x, y + th / 2);
      if (f < 1) { if (f < .5) { const k = Math.cos(f * Math.PI); g.save(); g.translate(x, y + th / 2); g.scale(1, k); g.drawImage(At, 0, -th / 2); g.fillStyle = `rgba(0,0,20,${(1 - k) * .5})`; g.fillRect(0, -th / 2, tw, th / 2); g.restore(); }
        else { const k = -Math.cos(f * Math.PI); g.save(); g.translate(x, y + th / 2); g.scale(1, k); g.drawImage(Bn, 0, 0); g.fillStyle = `rgba(255,255,255,${(1 - k) * .3})`; g.fillRect(0, 0, tw, th / 2); g.restore(); } }
      /* the hinge and a moving sheen across the foil */
      g.fillStyle = '#0a0c1c'; g.fillRect(x - 2, y + th / 2 - 1, 4, 3); g.fillRect(x + tw - 2, y + th / 2 - 1, 4, 3);
      g.save(); g.beginPath(); g.roundRect(x, y, tw, th, 12); g.clip(); g.globalCompositeOperation = 'soft-light'; const sx = x + ((t * .15 + x / 900) % 1.6 - .3) * tw * 2;
      const sh = g.createLinearGradient(sx - tw * .4, y, sx + tw * .4, y + th); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,255,255,.7)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(x, y, tw, th); g.restore(); };
    /* foil confetti: squares, strips and dots, each tumbling about its own axis so it flashes as it turns */
    const R0 = rng(9), CF = Array.from({ length: api.mobile ? 150 : 300 }, () => ({ a: -Math.PI / 2 + (R0() - .5) * 2.6, v: .5 + R0() * .9, sp: 2 + R0() * 7, ax: R0() * TAU, k: R0(), w: R0() < .3 ? 2.6 : 1, c: FOIL[Math.floor(R0() * 5)], dr: .3 + R0() * .7, x0: R0(), y0: R0() }));
    const confetti = (g, d, ox, oy, sz, W, H, t) => { const M = Math.max(W, H);
      for (const p of CF) { let x, y; const burst = d < 6;
        if (burst) { const v = M * .9 * p.v, dr = 1.6, e = (1 - Math.exp(-dr * d)) / dr; x = ox + Math.cos(p.a) * v * e + Math.sin(t * p.dr + p.ax) * 20; y = oy + Math.sin(p.a) * v * e + d * d * M * .05 * p.dr; }
        if (!burst || y > H + 30) { const ph = ((t * .05 * (.5 + p.dr) + p.y0) % 1); x = p.x0 * W + Math.sin(t * p.dr + p.ax) * 30; y = -20 + ph * (H + 40); if (d < 2) continue; }
        const ang = t * p.sp + p.ax, flip = Math.cos(ang), s = sz * (.7 + p.k * .6), shine = .55 + .45 * Math.abs(Math.sin(ang * .5 + p.ax));
        g.save(); g.translate(x, y); g.rotate(ang * .3 + p.ax); g.scale(1, Math.max(.08, Math.abs(flip))); g.globalAlpha = .92;
        g.fillStyle = p.c; g.beginPath(); if (p.k < .2) g.arc(0, 0, s * .5, 0, TAU); else g.rect(-s * p.w * .5, -s * .5, s * p.w, s); g.fill();
        g.fillStyle = flip > 0 ? `rgba(255,255,255,${shine * .6})` : `rgba(60,40,120,${(1 - shine) * .5})`; g.fill(); g.restore(); } };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), tall = W < C.w * 1.6, cx = C.x + C.w / 2;
      g.drawImage(curtain(), 0, 0);
      /* a soft spot of light on the curtain and glints running over the sequins */
      glow(g, cx, H * .35, Math.max(W, H) * .6, '#6a5aff', .12);
      g.save(); g.globalCompositeOperation = 'lighter'; for (const s of GL) { const a = Math.pow(Math.max(0, Math.sin(t * s.v + s.p)), 12); if (a < .02) continue; const x = s.x * W, y = s.y * H, r = 6 + a * 10;
        g.strokeStyle = `rgba(255,255,255,${a * .8})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke(); glow(g, x, y, r * .9, s.c, a * .6); } g.restore();
      /* the clock: hours left of the card and minutes right of it on wide screens, a small row above the card on phones */
      const k = T.k, i = PARTS.indexOf(k), cur = value(k), prev = value(PARTS[Math.max(0, i - 1)]), f = i <= 0 ? 1 : smooth(0, 1, T.f * T.s.n / .9);
      let tw, th, pos; if (!tall) { tw = Math.min(C.x * .38, 170, H * .26); th = tw * 1.42; const gap = tw * .1, lx = (C.x - tw * 2 - gap) / 2, rx = C.x + C.w + (W - C.x - C.w - tw * 2 - gap) / 2, y = C.y + C.h / 2 - th / 2;
        pos = [[lx, y], [lx + tw + gap, y], [rx, y], [rx + tw + gap, y]]; }
      else { th = Math.max(30, Math.min(64, C.y - 14)); tw = th * .7; const gap = tw * .08, col = tw * .4, tot = tw * 4 + gap * 2 + col, x0 = (W - tot) / 2, y = (C.y - th) / 2;
        pos = [[x0, y], [x0 + tw + gap, y], [x0 + tw * 2 + gap + col, y], [x0 + tw * 3 + gap * 2 + col, y]]; }
      pos.forEach(([x, y], j) => tile(g, x, y, tw, th, prev[j], cur[j], prev[j] === cur[j] ? 1 : f, t));
      if (tall) { g.fillStyle = '#e8e6ff'; const mx = pos[1][0] + tw + (pos[2][0] - pos[1][0] - tw) / 2, my = pos[0][1] + th / 2, bl = .5 + .5 * Math.sign(Math.sin(t * Math.PI)); g.globalAlpha = .4 + bl * .6;
        g.beginPath(); g.arc(mx, my - th * .16, th * .05, 0, TAU); g.arc(mx, my + th * .16, th * .05, 0, TAU); g.fill(); g.globalAlpha = 1; }
      /* midnight: the burst comes from the clock */
      const se = api.seg('end'); if (se) { const d = T.raw - se.a - .6; if (d > 0) { const fl = Math.max(0, 1 - d * 1.2); if (fl > 0) glow(g, cx, tall ? th : H * .45, Math.max(W, H) * .8, '#ffffff', .45 * fl);
          const oy = tall ? pos[0][1] + th / 2 : C.y + C.h / 2, sz = tall ? 8 : 12; confetti(g, d, tall ? cx : pos[1][0] + tw, oy, sz, W, H, t); if (!tall) confetti(g, d, pos[2][0], oy, sz, W, H, t + 7); } }
      vignette(api, .55, '0,0,8', .4); grain(api, .05, t);
    };
  }
};
