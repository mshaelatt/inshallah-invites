/* Disco Mirror Ball (Sweet 16): a wall of crinkled lilac holographic foil whose rainbow sheen shifts as the light
   moves. A mirror ball made of hundreds of small glass tiles turns in a spotlight and throws flecks of light that
   sweep slowly across the foil; the room grows darker and the flecks brighter as the party goes on. */
import { TAU, rng, noise, fbm, field, cached, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const GRAT = { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' };
const TINT = ['#ffffff', '#f3d6ff', '#d6f0ff', '#ffd6ec', '#e6ffe9'];

export default {
  name: 'Disco Mirror Ball', theme: '#2a1f3d',
  fn: "'Bagel Fat One','Baloo 2',sans-serif", ft: "'Quicksand','Helvetica Neue',Arial,sans-serif",
  vcol: ['#2a1f3d', '#5b4380', '#cdb6f0'],
  demo: { groom: { name: 'Maryam Zayd', short: 'Maryam', parents: 'is turning sweet sixteen' }, solo: true, event: { label: 'Sweet 16' },
    intro: { line1: 'Alhamdulillah for another year', line2: 'Join us to celebrate the birthday of' }, closing: { english: 'Your company is the best gift.' }, blessing: GRAT },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Quicksand:wght@500;600;700&display=swap');
body.x-disco-mirror-ball{--bg:#2a1f3d;--ink:#3b2a58;--soft:#6c5a8c;--name:#7a3fc4;--acc:#c04f9c;--door:#f7f1ff;--seal:#9aa0b8;--seal2:#ffffff;--sealInk:#3b2a58;--uiSoft:#f2eaff;
 --mk:linear-gradient(120deg,#7a3fc4,#c04f9c 35%,#4fa3c4 65%,#7a3fc4)}
body.x-disco-mirror-ball #card{filter:drop-shadow(0 24px 40px rgba(20,8,40,.55))}
body.x-disco-mirror-ball #card:before{content:"";position:absolute;inset:0;border-radius:22px;background:${grainCSS(.06, 1.4)},linear-gradient(170deg,#ffffff,#f4ecff 60%,#efe4ff)}
body.x-disco-mirror-ball #card:after{content:"";position:absolute;inset:0;border-radius:22px;pointer-events:none;border:7px solid transparent;
 background:conic-gradient(from var(--hx,0deg),#e6c8ff,#c8f0ff,#ffd0ec,#fff4c8,#d0ffe0,#e6c8ff) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);animation:xdmbH 8s linear infinite}
@property --hx{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes xdmbH{to{--hx:360deg}}
body.x-disco-mirror-ball .nm{font-family:'Bagel Fat One',sans-serif;font-weight:400;line-height:1.02;letter-spacing:.01em;background:linear-gradient(170deg,#9b5de5,#c04f9c 55%,#7a3fc4);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-disco-mirror-ball .amp{color:var(--acc)}
body.x-disco-mirror-ball .k{font-family:'Quicksand',sans-serif;font-weight:700;letter-spacing:.3em;color:#c04f9c}
body.x-disco-mirror-ball .day,body.x-disco-mirror-ball .tm,body.x-disco-mirror-ball .vn{font-family:'Bagel Fat One',sans-serif;font-weight:400;color:#7a3fc4}
body.x-disco-mirror-ball .l1,body.x-disco-mirror-ball .par,body.x-disco-mirror-ball .msg{font-weight:600}
body.x-disco-mirror-ball .rule{height:4px;border-radius:2px;background:linear-gradient(90deg,#e6c8ff,#c8f0ff,#ffd0ec,#fff4c8)}
body.x-disco-mirror-ball .door{background:${grainCSS(.06, 1.4)},#f7f1ff}
body.x-disco-mirror-ball .door.l{border-radius:22px 0 0 22px}body.x-disco-mirror-ball .door.r{border-radius:0 22px 22px 0}
body.x-disco-mirror-ball #seal{background:radial-gradient(circle at 35% 30%,#ffffff,#d8d0ea 40%,#8a82a6 80%,#c8c0de)!important}
body.x-disco-mirror-ball .btn{background:rgba(247,241,255,.95);color:#3b2a58}body.x-disco-mirror-ball .btn.solid{background:#7a3fc4;border-color:#7a3fc4;color:#fff}`,

  draw(api) {
    /* holographic foil: crinkle facets from noise; their slope picks the rainbow colour, so it shifts as the light moves */
    const foil = () => cached(api, 'foil', () => { const [w, h] = lowres(api, .5), n = noise(9), n2 = noise(23), as = w / h;
      const cr = (X, Y) => { let v = 0, a = .5, f = 1; for (let i = 0; i < 3; i++) { v += a * (1 - Math.abs(2 * n(X * f + i * 7, Y * f) - 1)); f *= 1.9; a *= .5; } return v; };
      return field(w, h, (x, y) => { const X = x * 3 * as, Y = y * 3, a = cr(X, Y), dx = (cr(X + .02, Y) - a) * 22, dy = (cr(X, Y + .02) - a) * 22;
        const hue = ((dx * .12 - dy * .1 + x * .7 + y * .4 + fbm(n2, X * .6, Y * .6, 3) * 1.4) % 1 + 1) % 1, lit = Math.max(0, Math.min(1, .55 + dx * .05 + dy * .07));
        const rb = [0, 2.1, 4.2].map(o => .5 + .5 * Math.sin((hue + 1) * TAU + o)), L = [196, 176, 232];
        return L.map((c, i) => Math.min(255, (c * .62 + 255 * rb[i] * .38) * (.66 + lit * .5))); }); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), side = (W - C.w) / 2, wide = side > 150, M = Math.max(W, H);
      const on = smooth(0, 1, prog(api, u, 'open', 0, 2.5)), dark = .12 + .4 * smooth(.2, 1, T.P);
      g.drawImage(foil(), 0, 0, W, H);
      /* the sheen: a broad band of light travelling over the foil */
      g.save(); g.globalCompositeOperation = 'overlay'; const sx = ((t * .05) % 1.6 - .3) * W, sh = g.createLinearGradient(sx - W * .4, 0, sx + W * .4, H); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(.5, 'rgba(255,240,255,.55)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillRect(0, 0, W, H); g.restore();
      g.fillStyle = `rgba(22,10,40,${dark})`; g.fillRect(0, 0, W, H);
      /* where the ball hangs */
      const R = wide ? Math.min(side * .36, 115, H * .16) : Math.max(26, Math.min(C.y * .4, 48)), bx = wide ? C.x + C.w + side * .5 : W / 2 + C.w * .28, by = wide ? H * .2 : Math.max(R + 4, C.y * .5), drop = (1 - smooth(0, 1, prog(api, u, 'card', .4, 2.2))) * (by + R * 2);
      const cy = by - drop, rot = t * .35;
      /* a spotlight beam onto the ball */
      if (on > 0) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .22 * on; const bg = g.createLinearGradient(0, 0, bx, cy); bg.addColorStop(0, 'rgba(255,255,255,.9)'); bg.addColorStop(1, 'rgba(255,240,255,.15)'); g.fillStyle = bg; g.beginPath(); g.moveTo(-20, -20); g.lineTo(120, -20); g.lineTo(bx + R * .7, cy + R * .2); g.lineTo(bx - R * .7, cy - R * .4); g.closePath(); g.fill(); g.restore(); }
      /* flecks: reflections of the tiles, sweeping across the walls with the ball's turn */
      if (on > 0) { const r = rng(5), N = api.mobile || W < 600 ? 60 : 130; g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < N; i++) { const lat = (r() - .5) * 2.6, lon = r() * TAU, sp = .9 + r() * .2, ang = lon + rot * sp, x = bx + Math.sin(ang) * M * .9 * (.4 + r() * .6) + Math.cos(ang * .5 + i) * 20, y = cy + Math.tan(lat * .55) * H * .55 + Math.sin(ang) * 30;
          const vis = Math.cos(ang); if (vis < -.2) continue; const a = on * (.55 + .6 * dark) * smooth(-.2, .3, vis) * (.6 + .4 * Math.sin(t * 3 + i * 1.7)), sz = (3 + r() * 6) * (wide ? 1 : .7), col = TINT[i % TINT.length];
          const q = g.createRadialGradient(x, y, 0, x, y, sz * 2.2); q.addColorStop(0, '#ffffff'); q.addColorStop(.18, col); q.addColorStop(.4, col + '66'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = a; g.fillStyle = q; g.save(); g.translate(x, y); g.scale(1.6, 1); g.translate(-x, -y); g.fillRect(x - sz * 2.2, y - sz * 2.2, sz * 4.4, sz * 4.4); g.restore(); }
        g.restore(); }
      /* the chain and the ball: tiles in rings of latitude, each lit by its angle to the spotlight */
      g.strokeStyle = 'rgba(200,190,220,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx, cy - R); g.stroke();
      g.save(); g.beginPath(); g.arc(bx, cy, R, 0, TAU); g.fillStyle = '#2a2438'; g.fill(); g.clip();
      const NL = api.mobile || R < 60 ? 12 : 18, r2 = rng(3);
      for (let i = 0; i < NL; i++) { const a0 = -Math.PI / 2 + i / NL * Math.PI, a1 = a0 + Math.PI / NL, NO = Math.max(6, Math.round(NL * 2 * Math.cos((a0 + a1) / 2)));
        for (let j = 0; j < NO; j++) { const o0 = j / NO * TAU + rot + i * .13, o1 = o0 + TAU / NO, om = (o0 + o1) / 2; if (Math.cos(om) < -.05) continue;
          const lm = (a0 + a1) / 2, nx = Math.cos(lm) * Math.sin(om), ny = Math.sin(lm), nz = Math.cos(lm) * Math.cos(om), lit = Math.max(0, nx * -.55 + ny * -.55 + nz * .63), spec = Math.pow(lit, 24), sv = r2();
          const P = (la, lo) => [bx + Math.cos(la) * Math.sin(lo) * R, cy + Math.sin(la) * R]; const p1 = P(a0 + .015, o0 + .02), p2 = P(a0 + .015, o1 - .02), p3 = P(a1 - .015, o1 - .02), p4 = P(a1 - .015, o0 + .02);
          const base = 60 + 110 * lit + sv * 50 + 40 * nz, cc = TINT[(i + j) % TINT.length], A = Math.min(1, spec * 3 * on);
          g.fillStyle = `rgb(${base * .92 | 0},${base * .88 | 0},${Math.min(255, base * 1.06) | 0})`; g.beginPath(); g.moveTo(...p1); g.lineTo(...p2); g.lineTo(...p3); g.lineTo(...p4); g.closePath(); g.fill();
          if (A > .02 || sv > .93) { g.globalAlpha = Math.max(A, (sv - .93) * 8 * on * (.5 + .5 * Math.sin(t * 4 + i + j))); g.fillStyle = cc; g.fill(); g.globalAlpha = 1; } } }
      const sh2 = g.createRadialGradient(bx - R * .35, cy - R * .35, R * .1, bx, cy, R); sh2.addColorStop(0, 'rgba(255,255,255,.12)'); sh2.addColorStop(.7, 'rgba(0,0,0,0)'); sh2.addColorStop(1, 'rgba(10,0,30,.55)'); g.fillStyle = sh2; g.fillRect(bx - R, cy - R, R * 2, R * 2); g.restore();
      if (on > 0) { glow(g, bx - R * .4, cy - R * .45, R * .6, '#ffffff', .7 * on); const tw = .5 + .5 * Math.sin(t * 5); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,255,255,${.7 * on * tw})`; g.lineWidth = 1.2; const sx2 = bx - R * .4, sy2 = cy - R * .45, L = R * .5;
        g.beginPath(); g.moveTo(sx2 - L, sy2); g.lineTo(sx2 + L, sy2); g.moveTo(sx2, sy2 - L); g.lineTo(sx2, sy2 + L); g.stroke(); g.restore(); }
      vignette(api, .5, '14,4,30', .4); grain(api, .05, t);
    };
  }
};
