/* Date Palm Dusk (Iftar Gathering): the last hour of a fast in the desert. Through the invitation the sun sinks behind
   the dunes, the sky deepening from apricot to plum; date palms stand in silhouette, their fronds stirring in the
   evening wind, ripe clusters hanging under the crowns, a rim of sunlight on every leaf. Birds cross on their way home.
   At the verse — the moment of maghrib — the first stars come out and a thin crescent appears. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, at, smooth, mix } from '../lib.js';

const RAMADAN = { label: 'A verse on fasting', ayah: 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ', ayahMeaning: 'O you who believe, fasting is prescribed for you as it was prescribed for those before you, so that you may be mindful of Allah.', ayahRef: 'Surah Al-Baqarah · 2:183', short: 'كُتِبَ عَلَيْكُمُ الصِّيَامُ', shortMeaning: 'Fasting is prescribed for you.', dua: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ', duaMeaning: 'The thirst is gone, the veins are moistened, and the reward is certain, if Allah wills.' };

export default {
  name: 'Date Palm Dusk', theme: '#3a2340',
  fn: "'Marcellus',Georgia,serif", ft: "'EB Garamond',Georgia,serif",
  vcol: ['#3a2340', '#5a3150', '#f4a261'],
  demo: { groom: { name: 'The Rahman family', short: 'Rahmans', parents: 'Ramadan Kareem' }, solo: true, event: { label: 'Iftar' },
    intro: { line1: 'Ramadan Kareem', line2: 'You are warmly invited to break your fast with' }, closing: { english: 'May Allah accept our fasts and our prayers.' }, blessing: RAMADAN },
  css: `@import url('https://fonts.googleapis.com/css2?family=Marcellus&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Amiri:wght@400;700&display=swap');
body.x-date-palm-dusk{--bg:#3a2340;--ink:#fff4e6;--soft:#f0d9c8;--name:#fff1d6;--acc:#ffc98a;--door:#4a2a48;--seal:#f4a261;--seal2:#ffd3a0;--sealInk:#3a2340;--uiSoft:#fff4e6;
 --mk:linear-gradient(100deg,#f4a261,#fff0d0 45%,#f4a261 75%,#ffd9a8)}
body.x-date-palm-dusk #card:before{content:"";position:absolute;inset:0;border-radius:18px;background:linear-gradient(180deg,rgba(70,36,70,.42),rgba(40,22,48,.5));
 -webkit-backdrop-filter:blur(12px) saturate(1.15);backdrop-filter:blur(12px) saturate(1.15);box-shadow:inset 0 0 0 1px rgba(255,220,180,.35),inset 0 0 0 9px rgba(255,255,255,.02),inset 0 0 0 10px rgba(255,210,160,.22),0 30px 80px rgba(20,8,24,.5)}
body.x-date-palm-dusk .sc{text-shadow:0 1px 16px rgba(30,10,30,.45)}
body.x-date-palm-dusk .nm{font-family:'Marcellus',serif;line-height:1.08;font-size:calc(clamp(28px,9cqw,54px)*var(--fs,1));background:linear-gradient(100deg,#ffd9a8,#fff6e6 45%,#ffc98a 75%,#fff0d6);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-date-palm-dusk .amp{font-family:'EB Garamond',serif;font-style:italic;color:var(--acc)}
body.x-date-palm-dusk .k{font-family:'Marcellus',serif;letter-spacing:.24em;color:var(--acc)}
body.x-date-palm-dusk .bis,body.x-date-palm-dusk .ay{color:#ffe9cc}
body.x-date-palm-dusk .day,body.x-date-palm-dusk .tm,body.x-date-palm-dusk .vn{font-family:'Marcellus',serif}
body.x-date-palm-dusk .rule{height:1px;background:linear-gradient(90deg,transparent,#ffc98a,transparent)}
body.x-date-palm-dusk .orn{color:var(--acc)}
body.x-date-palm-dusk .door{background:linear-gradient(180deg,#5a3150,#3a2340);box-shadow:inset 0 0 0 1px rgba(255,201,138,.4)}
body.x-date-palm-dusk .btn{background:rgba(58,35,64,.7);color:#fff4e6;border-color:rgba(255,201,138,.4)}body.x-date-palm-dusk .btn.solid{background:#f4a261;color:#3a2340;border-color:#f4a261}`,

  draw(api) {
    const R = rng(31), STARS = Array.from({ length: 160 }, () => ({ x: R(), y: R() * .55, s: Math.pow(R(), 3) * 1.4 + .3, p: R() * TAU }));
    const BIRDS = Array.from({ length: 7 }, () => ({ x: R(), y: .12 + R() * .25, v: .012 + R() * .01, p: R() * TAU, s: .6 + R() * .6 }));
    /* the palms: where they stand and how tall, made for the screen */
    const palms = () => cached(api, 'palms', () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600, r = rng(4), list = [];
      const spots = mob ? [[.08, .95, .34], [.9, .98, .4], [.7, .99, .24]] : [[(C.x * .25) / W, .97, .58], [(C.x * .72) / W, .99, .44], [(C.x + C.w + (W - C.x - C.w) * .35) / W, .98, .62], [(C.x + C.w + (W - C.x - C.w) * .8) / W, .99, .4], [.02, 1, .3]];
      for (const [x, y, h] of spots) list.push({ x: x * W, y: y * H, h: h * H, lean: (r() - .5) * .25, seed: Math.floor(r() * 1000) });
      return list; });
    /* each crown drawn once with its rim light; it sways as one piece */
    const crown = (p, i) => cached(api, 'cr' + i, () => { const S = p.h * .55, [c, g] = canvas(S * 2, S * 1.6), ox = S, oy = S * .6, r = rng(p.seed), n = 20;
      for (let f = 0; f < n; f++) { const a = -Math.PI / 2 + (f / (n - 1) - .5) * 3.6 + (r() - .5) * .2, L = S * (.6 + r() * .35), droop = .8 + r() * .5;
        const pts = []; for (let k = 0; k <= 20; k++) { const t = k / 20, ang = a + Math.sign(Math.cos(a) || 1) * t * t * droop * (Math.abs(Math.cos(a)) + .3); pts.push([ox + Math.cos(a) * L * t * .6 + Math.cos(ang) * L * t * .4, oy + Math.sin(a) * L * t * .6 + Math.sin(ang) * L * t * .4 + t * t * L * .35 * droop]); }
        /* a thin rim of sunset light along the top of each frond, then the frond itself */
        g.strokeStyle = 'rgba(255,170,90,.6)'; g.lineWidth = Math.max(1, S * .01); g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y - 1.4) : g.moveTo(x, y - 1.4)); g.stroke();
        g.strokeStyle = '#1c0f1e'; g.lineWidth = Math.max(1.2, S * .014); g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
        for (let k = 1; k < 20; k++) for (const half of [0, .5]) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], x = x0 + (x1 - x0) * half, y = y0 + (y1 - y0) * half, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ll = S * .15 * Math.sin(Math.min(1, k / 18) * Math.PI * .92 + .1) + 2;
          g.lineWidth = Math.max(1, S * .009); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + nx * ll * .5 * sd + dx * .4, y + ny * ll * .5 * sd + dy * .4 + ll * .15, x + nx * ll * .9 * sd + dx * 1.6, y + ny * ll * .9 * sd + ll * .6); g.stroke(); } }
      }
      /* date clusters under the crown */
      g.fillStyle = '#2a1218'; for (let k = 0; k < 3; k++) { const cx = ox + (k - 1) * S * .1, cy = oy + S * .1; for (let j = 0; j < 22; j++) { g.beginPath(); g.arc(cx + (r() - .5) * S * .08, cy + r() * S * .14, S * .012 + 1, 0, TAU); g.fill(); } }
      return c; });
    const dunes = () => cached(api, 'dunes', () => { const W = api.W, H = api.H, [c, g] = canvas(W, H), n = noise(5);
      [[.8, '#7a4a62', .06], [.86, '#4a2a44', .05], [.93, '#2a1628', .04]].forEach(([y0, col, a]) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W; x += 6) g.lineTo(x, H * y0 - (fbm(n, x / W * 3 + y0 * 9, y0 * 5, 3) - .5) * H * a * 3 - Math.sin(x / W * 4 + y0 * 7) * H * a * .6); g.lineTo(W, H); g.fill(); });
      return c; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = W < 600, T = at(api, u), P = T.P, sv = api.seg('verse'), magh = sv ? smooth(0, 1, (T.raw - sv.a) / 3) : smooth(.75, .9, P), dusk = smooth(0, .85, P);
      /* sky: apricot to plum as the sun goes */
      const sky = g.createLinearGradient(0, 0, 0, H * .9); sky.addColorStop(0, mix('#6d597a', '#1e1430', dusk)); sky.addColorStop(.45, mix('#e48a6a', '#5a3150', dusk)); sky.addColorStop(.8, mix('#f7c27a', '#d9765a', dusk)); sky.addColorStop(1, mix('#ffe0a8', '#f0a070', dusk));
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      /* stars and the crescent come out at maghrib */
      if (magh > 0) { for (const s of STARS) { const tw = .5 + .5 * Math.sin(t * 1.5 + s.p); g.fillStyle = `rgba(255,245,230,${magh * (.3 + .7 * tw) * Math.min(1, s.s)})`; g.beginPath(); g.arc(s.x * W, s.y * H, s.s, 0, TAU); g.fill(); }
        const mx = mob ? W * .78 : C.x + C.w + (W - C.x - C.w) * .55, my = mob ? Math.max(24, C.y * .45) : H * .16, mr = mob ? 12 : Math.min(W, H) * .035;
        g.save(); g.globalAlpha = magh; glow(g, mx, my, mr * 6, '#ffd8b0', .25); const [mc, mq] = canvas(mr * 3, mr * 3), o = mr * 1.5; mq.fillStyle = '#fff3dc'; mq.beginPath(); mq.arc(o, o, mr, 0, TAU); mq.fill();
        mq.globalCompositeOperation = 'destination-out'; mq.beginPath(); mq.arc(o + mr * .38, o - mr * .2, mr * .9, 0, TAU); mq.fill(); g.translate(mx, my); g.rotate(-.5); g.drawImage(mc, -o, -o); g.restore(); }
      /* the sun sinks behind the dunes */
      const sx = mob ? W * .3 : C.x * .55 + W * .05, sy = H * (.6 + smooth(0, .8, P) * .32), sr = Math.min(W, H) * (mob ? .07 : .06), sa = 1 - smooth(.7, .9, P);
      if (sa > 0) { glow(g, sx, sy, sr * 9, '#ffb070', .35 * sa); g.fillStyle = `rgba(255,232,190,${sa})`; g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill(); glow(g, sx, sy, sr * 2.2, '#fff0d0', .5 * sa); }
      /* haze over the horizon */
      const hz = g.createLinearGradient(0, H * .7, 0, H * .85); hz.addColorStop(0, 'rgba(255,190,140,0)'); hz.addColorStop(1, `rgba(255,170,130,${.25 - dusk * .12})`); g.fillStyle = hz; g.fillRect(0, H * .7, W, H * .15);
      g.drawImage(dunes(), 0, 0);
      /* birds heading home */
      g.strokeStyle = 'rgba(30,14,30,.8)'; g.lineWidth = 1.3; for (const b of BIRDS) { const x = ((b.x + t * b.v) % 1.2 - .1) * W, y = b.y * H + Math.sin(t * .5 + b.p) * 8, f = Math.sin(t * 6 + b.p) * 4 * b.s, s = 6 * b.s;
        g.beginPath(); g.moveTo(x - s, y - f); g.quadraticCurveTo(x - s * .4, y - 2, x, y); g.quadraticCurveTo(x + s * .4, y - 2, x + s, y - f); g.stroke(); }
      /* the palms: trunks with ring scars, crowns swaying */
      palms().forEach((p, i) => { const cw = Math.sin(t * .7 + i) * .04 + Math.sin(t * 1.9 + i * 2) * .01, tx = p.x + Math.sin(p.lean) * p.h, ty = p.y - p.h;
        g.strokeStyle = '#1c0f1e'; g.lineCap = 'round'; const tw = Math.max(4, p.h * .045);
        for (let k = 0; k < 30; k++) { const f0 = k / 30, f1 = (k + 1) / 30, bend = Math.sin(f0 * Math.PI) * p.h * .06 * Math.sign(p.lean || 1);
          g.lineWidth = tw * (1 - f0 * .35); g.beginPath(); g.moveTo(p.x + (tx - p.x) * f0 + bend, p.y + (ty - p.y) * f0); g.lineTo(p.x + (tx - p.x) * f1 + Math.sin(f1 * Math.PI) * p.h * .06 * Math.sign(p.lean || 1), p.y + (ty - p.y) * f1); g.stroke();
          if (k % 2 === 0) { g.strokeStyle = `rgba(255,170,100,${.25 * (1 - dusk * .6)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x + (tx - p.x) * f0 + bend - tw * .5, p.y + (ty - p.y) * f0); g.lineTo(p.x + (tx - p.x) * f0 + bend - tw * .2, p.y + (ty - p.y) * f0 - 2); g.stroke(); g.strokeStyle = '#1c0f1e'; } }
        const cr = crown(p, i); g.save(); g.translate(tx, ty); g.rotate(cw); g.drawImage(cr, -cr.width / 2, -cr.height * .375); g.restore(); });
      const ground = g.createLinearGradient(0, H * .92, 0, H); ground.addColorStop(0, 'rgba(20,8,20,0)'); ground.addColorStop(1, 'rgba(20,8,20,.6)'); g.fillStyle = ground; g.fillRect(0, H * .9, W, H * .1);
      vignette(api, .45, '20,8,24', .45); grain(api, .045, t);
    };
  }
};
