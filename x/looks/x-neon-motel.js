/* Neon Motel (Bachelor & bachelorette weekend): a roadside motel at dusk, the sky fading from peach to deep blue over
   palm silhouettes. A sign of real glass tubes flickers on as the card opens: VACANCY in hot pink (the NO stays dark),
   MOTEL in blue down the pole with an arrow of chasing bulbs; its glow spills on the stucco wall as night comes on. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const PK = '#ff4fa3', BL = '#47c8ff';

export default {
  name: 'Neon Motel', theme: '#1a1430',
  fn: "'Yellowtail','Pacifico',cursive", ft: "'Outfit','Helvetica Neue',Arial,sans-serif",
  vcol: ['#141026', '#2a2048', '#ff4fa3'],
  demo: { groom: { name: 'Amira Ibrahim', short: 'Amira', parents: 'is getting married soon' }, solo: true, event: { label: 'Bachelorette weekend' },
    bismillah: false, arabic: false, ending: 'See you there', blessing: { show: false },
    intro: { line1: 'Before the big day', line2: 'Join the weekend away for' }, closing: { english: 'Pack light, bring your best stories.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Yellowtail&family=Outfit:wght@300;400;600&family=Tilt+Neon&display=swap');
body.x-neon-motel{--bg:#1a1430;--ink:#fbeefa;--soft:#c9bde0;--name:#ffd6ec;--acc:${PK};--door:#1d1836;--seal:${PK};--seal2:#ffa3d0;--sealInk:#1d1836;--uiSoft:#fbeefa;
 --mk:linear-gradient(160deg,${PK},#ffa3d0 40%,${BL} 70%,#b0ecff)}
body.x-neon-motel #card:before{content:"";position:absolute;inset:0;border-radius:20px;background:${grainCSS(.1, 1.2)},linear-gradient(175deg,rgba(34,27,62,.94),rgba(22,17,42,.96));box-shadow:0 0 0 1px rgba(255,255,255,.06),0 30px 60px rgba(0,0,0,.55)}
body.x-neon-motel #card:after{content:"";position:absolute;inset:12px;border-radius:12px;pointer-events:none;border:2px solid #ffd0e8;box-shadow:0 0 6px ${PK},0 0 18px rgba(255,79,163,.7),inset 0 0 6px ${PK},inset 0 0 18px rgba(255,79,163,.45);animation:xnmF 7s steps(1) infinite}
@keyframes xnmF{0%,100%{opacity:1}41%{opacity:.55}42%{opacity:1}44%{opacity:.7}45%{opacity:1}}
body.x-neon-motel .nm{font-family:'Yellowtail',cursive;font-weight:400;line-height:1.05;color:#ffe6f3;text-shadow:0 0 4px #fff,0 0 12px ${PK},0 0 28px rgba(255,79,163,.8)}
body.x-neon-motel .amp{color:${BL};text-shadow:0 0 10px ${BL}}
body.x-neon-motel .k{font-family:'Outfit',sans-serif;font-weight:600;letter-spacing:.34em;color:#b9ecff;text-shadow:0 0 8px rgba(71,200,255,.8)}
body.x-neon-motel .day,body.x-neon-motel .tm,body.x-neon-motel .vn{font-family:'Tilt Neon','Outfit',sans-serif;font-weight:400;color:#e6f8ff;text-shadow:0 0 4px #fff,0 0 14px ${BL},0 0 30px rgba(71,200,255,.6)}
body.x-neon-motel .l1,body.x-neon-motel .par,body.x-neon-motel .msg{font-weight:300}
body.x-neon-motel .mkt{font-family:'Yellowtail',cursive;color:#ffe6f3;text-shadow:0 0 4px #fff,0 0 14px ${PK}}
body.x-neon-motel .rule{height:2px;background:#ffd0e8;box-shadow:0 0 6px ${PK},0 0 14px ${PK}}
body.x-neon-motel .door{background:${grainCSS(.1, 1.2)},#1d1836;box-shadow:inset 0 0 0 1px rgba(255,79,163,.4)}
body.x-neon-motel .door.l{border-radius:20px 0 0 20px}body.x-neon-motel .door.r{border-radius:0 20px 20px 0}
body.x-neon-motel #cardHint{color:#ffd0e8}
body.x-neon-motel .btn{background:rgba(29,24,54,.9);color:#fbeefa;border-color:rgba(255,79,163,.5)}body.x-neon-motel .btn.solid{background:${PK};border-color:${PK};color:#1d1836}`,

  draw(api) {
    let F = 0; document.fonts.load("40px 'Tilt Neon'").then(() => { F = 1; }, () => {});
    const stucco = () => cached(api, 'stucco', () => { const [w, h] = lowres(api, .5), n = noise(5); return field(w, h, (x, y) => { const v = fbm(n, x * 40, y * 40, 3), k = .85 + v * .3; return [255 * k, 255 * k, 255 * k]; }); });
    /* a neon word: dark glass tube when off; when lit, a wide coloured haze, a tight glow and a white-hot core */
    const word = (txt, size, col, lit) => cached(api, 'w' + txt + Math.round(size) + col + lit + F, () => { const f = `${Math.round(size)}px 'Tilt Neon','Outfit',sans-serif`, [m] = canvas(1, 1), mq = m.getContext('2d'); mq.font = f; const tw = mq.measureText(txt).width, pad = size * .8;
      const [c, q] = canvas(tw + pad * 2, size * 1.2 + pad * 2); q.font = f; q.textBaseline = 'middle'; q.lineJoin = q.lineCap = 'round'; const x = pad, y = c.height / 2, lw = Math.max(2, size * .07);
      if (!lit) { q.strokeStyle = 'rgba(120,110,130,.55)'; q.lineWidth = lw; q.strokeText(txt, x, y); q.strokeStyle = 'rgba(255,255,255,.18)'; q.lineWidth = lw * .3; q.strokeText(txt, x - lw * .15, y - lw * .15); return { c, pad }; }
      q.shadowColor = col; q.shadowBlur = size * .5; q.strokeStyle = col; q.lineWidth = lw * 1.6; q.strokeText(txt, x, y); q.shadowBlur = size * .18; q.lineWidth = lw; q.strokeText(txt, x, y); q.shadowBlur = 0; q.strokeStyle = 'rgba(255,255,255,.92)'; q.lineWidth = lw * .38; q.strokeText(txt, x, y); return { c, pad }; });
    /* flicker: a stutter when it first comes on, then steady with a rare blink */
    const flick = (d, seed) => { if (d <= 0) return 0; if (d < 1.2) { const k = Math.floor(d * 14 + seed * 3); return [0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1][k % 20] * smooth(0, .1, d); } const b = (d * .7 + seed) % 9; return b > 8.92 ? .35 : 1; };
    const palm = (q, x, y, h, lean, r) => { q.strokeStyle = '#0d0a1a'; q.lineWidth = h * .035; q.lineCap = 'round'; const tx = x + lean * h, ty = y - h; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + lean * h * .2, y - h * .6, tx, ty); q.stroke();
      q.fillStyle = '#0d0a1a'; for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i / 8 - .5) * 3.4 + (r() - .5) * .2, L = h * (.32 + r() * .1); q.beginPath(); q.moveTo(tx, ty); q.quadraticCurveTo(tx + Math.cos(a) * L * .6, ty + Math.sin(a) * L * .6 - L * .25, tx + Math.cos(a) * L, ty + Math.sin(a) * L + L * .15);
        q.quadraticCurveTo(tx + Math.cos(a) * L * .55, ty + Math.sin(a) * L * .55 - L * .12, tx, ty + 2); q.fill(); } };
    /* the dusk scene: sky, wall top and palms, made once */
    const scene = () => cached(api, 'scene', () => { const W = api.W, H = api.H, C = api.CR, [c, q] = canvas(W, H), r = rng(11), wide = (W - C.w) / 2 > 150;
      const sky = q.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1b1a44'); sky.addColorStop(.45, '#5a3a7a'); sky.addColorStop(.72, '#e3708a'); sky.addColorStop(.88, '#ffb38a'); sky.addColorStop(1, '#ffd9a8'); q.fillStyle = sky; q.fillRect(0, 0, W, H);
      /* far desert ridge */
      q.fillStyle = '#3a2652'; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W; x += 10) q.lineTo(x, H * .8 - Math.sin(x / W * 5 + 1) * H * .02 - Math.max(0, Math.sin(x / W * 2.2)) * H * .05); q.lineTo(W, H); q.fill();
      /* the motel: a long low stucco block along the bottom with doors and lit windows */
      const wy = H * .86; q.fillStyle = '#2a2140'; q.fillRect(0, wy, W, H - wy); q.save(); q.globalCompositeOperation = 'multiply'; q.globalAlpha = .5; q.drawImage(stucco(), 0, wy, W, H - wy); q.restore(); q.fillStyle = '#1a1430'; q.fillRect(0, wy - 6, W, 8);
      for (let x = 20; x < W; x += 70) { q.fillStyle = '#16112a'; q.fillRect(x, wy + (H - wy) * .25, 18, H); if (r() < .6) { q.fillStyle = r() < .5 ? '#ffcf7a' : '#ff9e6a'; q.globalAlpha = .8; q.fillRect(x + 28, wy + (H - wy) * .3, 22, (H - wy) * .3); q.globalAlpha = 1; } }
      for (const [fx, hh, ln] of (wide ? [[.04, .5, .05], [.12, .4, -.08], [.88, .46, -.05], [.95, .36, .1]] : [[.05, .2, .06], [.95, .17, -.08]])) palm(q, W * fx, wy + 4, H * hh, ln, r);
      return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 150;
      g.drawImage(scene(), 0, 0, W, H);
      /* night falls: the sky darkens from the top and stars come out */
      const night = smooth(.1, .9, T.P); g.fillStyle = `rgba(10,8,30,${.55 * night})`; g.fillRect(0, 0, W, H); const r = rng(3);
      for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H * .6, a = night * (.3 + r() * .6) * (.7 + .3 * Math.sin(t * 2 + i)); if (a < .05) continue; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y, 1.3, 1.3); }
      const os = (api.seg('open') || api.seg('invite')), d = os ? raw - os.a : -1, vac = flick(d, 0), mot = flick(d - .5, 3), arr = flick(d - 1, 5);
      /* the VACANCY board: centred above the card on phones, left of it on wide screens */
      const vs = wide ? Math.min(side * .22, 56) : Math.max(18, Math.min(C.y * .42, 34)), Von = word('VACANCY', vs, PK, 1), Voff = word('VACANCY', vs, PK, 0), NO = word('NO', vs, PK, 0), bw = Voff.c.width - Voff.pad * 2 + vs * 2.2;
      const vx = wide ? C.x - side * .5 : W / 2, vy = wide ? C.y + C.h * .18 : Math.max(vs * .9, C.y * .45);
      g.save(); g.fillStyle = 'rgba(14,10,28,.92)'; rr(g, vx - bw / 2 - vs * .3, vy - vs * .85, bw + vs * .6, vs * 1.7, vs * .2); g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1; g.stroke(); g.restore();
      if (wide) { g.fillStyle = '#16112a'; g.fillRect(vx - 4, vy + vs * .85, 8, H); }
      const nx = vx - bw / 2 + vs * .1, wx = nx + NO.c.width - NO.pad * 2 + vs * .5;
      g.drawImage(NO.c, nx - NO.pad, vy - NO.c.height / 2); g.drawImage(Voff.c, wx - Voff.pad, vy - Voff.c.height / 2);
      if (vac > 0) { g.globalAlpha = vac; g.drawImage(Von.c, wx - Von.pad, vy - Von.c.height / 2); g.globalAlpha = 1; glow(g, vx, vy, vs * 6, PK, .22 * vac); }
      /* MOTEL down a tall blade sign on wide screens, across the bottom on phones */
      if (wide) { const ms = Math.min(side * .2, 52), mx = C.x + C.w + side * .5, my0 = C.y + C.h * .08, L = 'MOTEL';
        g.fillStyle = 'rgba(14,10,28,.92)'; rr(g, mx - ms * .75, my0 - ms * .8, ms * 1.5, ms * 1.25 * L.length + ms * .4, ms * .2); g.fill(); g.fillStyle = '#16112a'; g.fillRect(mx - 5, my0 + ms * 1.25 * L.length - ms * .4, 10, H);
        for (let i = 0; i < L.length; i++) { const on = word(L[i], ms, BL, 1), off = word(L[i], ms, BL, 0), y = my0 + i * ms * 1.25, cw = off.c.width - off.pad * 2; g.drawImage(off.c, mx - cw / 2 - off.pad, y - off.c.height / 2); if (mot > 0) { g.globalAlpha = mot; g.drawImage(on.c, mx - cw / 2 - on.pad, y - on.c.height / 2); g.globalAlpha = 1; } }
        if (mot > 0) glow(g, mx, my0 + ms * 2.5, ms * 7, BL, .2 * mot);
        /* the arrow of chasing bulbs pointing at the card */
        const ay = my0 + ms * 1.25 * L.length + ms * 1.2, n = 9; for (let i = 0; i < n; i++) { const x = mx + ms * .6 - i * ms * .32, on = arr > 0 && ((Math.floor(t * 6) - i) % 3 + 3) % 3 === 0, b = on ? arr : .15; g.fillStyle = on ? '#fff4c8' : 'rgba(200,190,150,.4)'; if (on) { g.shadowColor = '#ffd27a'; g.shadowBlur = 10; } g.globalAlpha = b; g.beginPath(); g.arc(x, ay, ms * .08, 0, TAU); g.fill(); g.shadowBlur = 0; g.globalAlpha = 1; }
        for (const s of [-1, 1]) { const x = mx + ms * .6 - (n - 1) * ms * .32; g.fillStyle = arr > 0 && Math.floor(t * 6) % 3 === 0 ? '#fff4c8' : 'rgba(200,190,150,.4)'; for (let k = 1; k <= 2; k++) { g.beginPath(); g.arc(x + k * ms * .24, ay + s * k * ms * .24, ms * .08, 0, TAU); g.fill(); } } }
      else { const ms = Math.max(16, Math.min((H - C.y - C.h) * .4, 30)), on = word('MOTEL', ms, BL, 1), off = word('MOTEL', ms, BL, 0), y = Math.min(H - ms * .9, C.y + C.h + (H - C.y - C.h) * .5), cw = off.c.width - off.pad * 2;
        g.drawImage(off.c, W / 2 - cw / 2 - off.pad, y - off.c.height / 2); if (mot > 0) { g.globalAlpha = mot; g.drawImage(on.c, W / 2 - cw / 2 - on.pad, y - on.c.height / 2); g.globalAlpha = 1; glow(g, W / 2, y, ms * 6, BL, .2 * mot); } }
      vignette(api, .45, '6,4,18', .4); grain(api, .05, t);
    };
  }
};
