/* Particle Assembly (any occasion): thousands of points of warm and cool light drift in a slow swirl in the dark.
   Part by part they rush together into a shape beside the card (a frame of light round it, the initials, the day
   and month, two clock faces at the start and end times, map pins, hearts), hold there shimmering, then scatter
   back into the swirl before the next part gathers them again. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export default {
  name: 'Particle Assembly', theme: '#05060d',
  fn: "'Montserrat','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#05060d', '#10142a', '#6a78c8'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;600;700&family=Inter:wght@300;400;500&display=swap');
body.x-particle-assembly{--bg:#05060d;--ink:#eef0ff;--soft:#a9aed0;--name:#ffffff;--acc:#ffd38a;--door:#0d1024;--seal:#ffd38a;--seal2:#fff1d0;--sealInk:#0d1024;--uiSoft:#e2e5ff;
 --mk:linear-gradient(110deg,#ffd38a,#ffffff 40%,#9fd8ff 70%,#ffd38a)}
body.x-particle-assembly #card{width:min(84vw,420px);height:min(68svh,620px)}@media(max-width:600px){body.x-particle-assembly #card{height:min(60svh,540px)}}
body.x-particle-assembly #card:before{content:"";position:absolute;inset:0;border-radius:18px;background:${grainCSS(.05, 1.4)},linear-gradient(165deg,rgba(16,20,44,.78),rgba(6,8,20,.86));
 -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),inset 0 0 0 1px rgba(160,180,255,.14),0 0 60px rgba(120,140,255,.08),0 30px 70px rgba(0,0,0,.6)}
body.x-particle-assembly .door{background:linear-gradient(165deg,#141a3a,#080a18);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 18px 40px rgba(0,0,0,.5)}
body.x-particle-assembly .door.l{border-radius:18px 0 0 18px}body.x-particle-assembly .door.r{border-radius:0 18px 18px 0}
body.x-particle-assembly .k{font-family:'Inter',sans-serif;font-weight:500;letter-spacing:.34em;color:var(--acc)}
body.x-particle-assembly .nm{font-weight:300;letter-spacing:.02em;color:#fff;text-shadow:0 0 18px rgba(255,211,138,.45)}
body.x-particle-assembly .day,body.x-particle-assembly .tm{font-weight:300}
body.x-particle-assembly .l1,body.x-particle-assembly .en,body.x-particle-assembly .msg,body.x-particle-assembly .par{font-weight:300}
body.x-particle-assembly .rule{height:1px;background:linear-gradient(90deg,transparent,#ffd38a,#9fd8ff,transparent)}
body.x-particle-assembly .orn{color:var(--acc)}
body.x-particle-assembly .btn{background:rgba(13,16,36,.9);color:#eef0ff;border-color:rgba(255,211,138,.35)}body.x-particle-assembly .btn.solid{background:#ffd38a;color:#0d1024;border-color:#ffd38a}`,

  draw(api) {
    const R = rng(77), MAX = 2400, P = Array.from({ length: MAX }, () => ({ a: R() * TAU, r: Math.sqrt(R()), w: (.03 + R() * .08) * (R() < .5 ? 1 : -1), p: R() * TAU, s: .5 + Math.pow(R(), 3) * 2, c: R(), j: R() }));
    const sprite = () => cached(api, 'spr', () => { const s = 32, [c, q] = canvas(s, s), gr = q.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,255,255,.7)'); gr.addColorStop(.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, s, s); return c; });
    const tint = col => cached(api, 'spr' + col, () => { const s = sprite(), [c, q] = canvas(s.width, s.height); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-over'; return c; });
    const sky = () => cached(api, 'sky', () => { const [w, h] = lowres(api, .25), n = noise(8); return field(w, h, (x, y) => { const f = fbm(n, x * 3, y * 3, 5), k = Math.pow(f, 3) * 1.6; return [8 + k * 40, 10 + k * 30, 22 + k * 70]; }); });
    /* the two places beside the card where shapes form: left and right on wide screens, above and below on phones */
    const slots = () => { const W = api.W, H = api.H, C = api.CR; if (W > C.w * 1.75) { const s = Math.min(C.x * .7, H * .42); return [[C.x / 2, H / 2, s], [C.x + C.w + (W - C.x - C.w) / 2, H / 2, s]]; }
      const top = C.y, bot = H - C.y - C.h; return [[W / 2, top / 2, Math.min(top * .8, W * .5)], [W / 2, C.y + C.h + bot / 2, Math.min(bot * .8, W * .5)]]; };
    /* the points of a shape, sampled from a little drawing */
    const shape = key => cached(api, 'shape:' + key, () => { const W = api.W, H = api.H, C = api.CR, G = api.G, E = api.EV(), [c, q] = canvas(W, H), S = slots();
      q.fillStyle = '#fff'; q.strokeStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineCap = 'round';
      const txt = (s, [x, y, z], k = .78) => { q.font = `700 ${z * k}px Montserrat,Arial,sans-serif`; let fz = z * k; while (q.measureText(s).width > z * 1.05 && fz > 8) { fz *= .9; q.font = `700 ${fz}px Montserrat,Arial,sans-serif`; } q.fillText(s, x, y + z * .04); };
      const ring = ([x, y, z], a1, a2) => { q.lineWidth = z * .06; q.beginPath(); q.arc(x, y, z * .4, 0, TAU); q.stroke(); for (const [a, l] of [[a1, .22], [a2, .32]]) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.sin(a) * z * l, y - Math.cos(a) * z * l); q.stroke(); } };
      const heart = ([x, y, z]) => { q.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, X = Math.pow(Math.sin(a), 3), Y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; q.lineTo(x + X * z * .42, y + Y * z * .42); } q.fill(); };
      const pin = ([x, y, z]) => { q.beginPath(); q.arc(x, y - z * .12, z * .26, Math.PI * .85, Math.PI * 2.15); q.lineTo(x, y + z * .4); q.closePath(); q.fill(); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(x, y - z * .12, z * .1, 0, TAU); q.fill(); q.globalCompositeOperation = 'source-over'; };
      const ini = s => (String(s || '').trim()[0] || '').toUpperCase();
      if (key === 'frame') { q.lineWidth = 3; q.beginPath(); q.roundRect(C.x - 16, C.y - 16, C.w + 32, C.h + 32, 26); q.stroke(); q.lineWidth = 1.5; q.beginPath(); q.roundRect(C.x - 30, C.y - 30, C.w + 60, C.h + 60, 34); q.stroke(); }
      if (key === 'couple') { const a = ini(G('groom.short', '') || G('groom.name', '')), b = G('solo', false) ? '' : ini(G('bride.short', '') || G('bride.name', '')); txt(a, S[0], .9); if (b) txt(b, S[1], .9); else heart(S[1]); }
      if (key === 'date') { txt(String(E.D), S[0], .8); txt(MON[E.M - 1], S[1], .55); }
      if (key === 'time') { const an = m => (m % 720) / 720 * TAU, mn = m => (m % 60) / 60 * TAU; ring(S[0], an(E.S), mn(E.S)); ring(S[1], an(E.E), mn(E.E)); }
      if (key === 'venue') { pin(S[0]); pin(S[1]); }
      if (key === 'verse') { heart(S[0]); heart(S[1]); }
      const jr = rng(9), d = q.getImageData(0, 0, c.width, c.height).data, out = [], st = Math.max(2, Math.round(Math.sqrt(W * H / 90000) * 2.4));
      for (let y = 0; y < c.height; y += st) for (let x = 0; x < c.width; x += st) if (d[(y * c.width + x) * 4 + 3] > 120) out.push([x + (jr() - .5) * st * .9, y + (jr() - .5) * st * .9]);
      const r = rng(5); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; });
    const PLAN = { open: 'frame', invite: 'frame', couple: 'couple', date: 'date', time: 'time', venue: 'venue', verse: 'verse', end: 'frame' };
    const COLS = ['#ffd38a', '#fff3dc', '#9fd8ff', '#ffb27a', '#d9e2ff'];

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile, n = mob ? 1000 : MAX;
      g.drawImage(sky(), 0, 0, W, H); glow(g, W * .5, H * .5, Math.max(W, H) * .6, '#2a3270', .18);
      const key = PLAN[T.k], tg = key ? shape(key) : null, last = T.k === 'end', a = key ? smooth(.04, .38, T.f) * (last ? 1 : 1 - smooth(.86, 1, T.f)) : 0;
      const cx = W / 2, cy = H / 2, RR = Math.hypot(W, H) * .55, SP = [tint(COLS[0]), tint(COLS[1]), tint(COLS[2]), tint(COLS[3]), tint(COLS[4])];
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const p = P[i], ang = p.a + t * p.w, rr = p.r * RR, sx = cx + Math.cos(ang) * rr * 1.1, sy = cy + Math.sin(ang) * rr * .75 + Math.sin(t * .4 + p.p) * 12;
        let x = sx, y = sy, z = p.s, al = .35 + .3 * Math.sin(t * 2 + p.p);
        if (tg && tg.length && a > 0) { const q = tg[i % tg.length], e = smooth(0, 1, Math.min(1, a * (1.2 + p.j * .6))), sh = Math.sin(t * 3 + p.p) * 1.2; x = sx + (q[0] + sh - sx) * e; y = sy + (q[1] + Math.cos(t * 2.6 + p.p) * 1.2 - sy) * e; z = p.s * (1 - e * .4) + e * .7; al = al + (.85 - al) * e; }
        const sz = z * (mob ? 5 : 6); g.globalAlpha = al; g.drawImage(SP[Math.floor(p.c * 5)], x - sz / 2, y - sz / 2, sz, sz); }
      g.restore();
      vignette(api, .55, '0,0,4', .4); grain(api, .04, t);
    };
  }
};
