/* Diya Constellation (Diwali): a dark courtyard at night set with hundreds of clay diyas, row behind row to the
   horizon. They light in a wave that starts at your feet and rolls away through the invitation, each wick flaring
   as it catches, sparks riding the front, until the whole courtyard glows like a field of stars. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const HINDU = { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', ayahMeaning: 'O Lord of the curved trunk and mighty form, radiant as a million suns, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', dua: 'शुभं भवतु', duaMeaning: 'May all be auspicious' };

export default {
  name: 'Diya Constellation', theme: '#0c0716',
  fn: "'Marcellus',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#0c0716', '#2a0f22', '#e8a040'],
  demo: { groom: { name: 'The Menon family', short: 'Menons', parents: 'Shubh Deepavali' }, solo: true, event: { label: 'Diwali party' },
    bismillah: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha', arabic: false, ending: 'शुभ दीपावली', blessing: HINDU,
    intro: { line1: 'Wishing you a happy Diwali', line2: 'Celebrate the festival of lights with' }, closing: { english: 'Come in your festive best, and light a diya with us.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Marcellus&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Cormorant+SC:wght@600&family=Tiro+Devanagari+Hindi&display=swap');
body.x-diya-constellation{--bg:#0c0716;--ink:#fbecd2;--soft:#e0c49a;--name:#ffd98a;--acc:#f0b050;--door:#3a0f24;--seal:#c98a2a;--seal2:#ffd98a;--sealInk:#3a0f24;--uiSoft:#f3dcb4;--ar:'Tiro Devanagari Hindi','Amiri',serif;
 --mk:linear-gradient(160deg,#c98a2a,#ffe7a8 40%,#b8791e 62%,#ffd98a)}
body.x-diya-constellation #card:before{content:"";position:absolute;inset:0;border-radius:8px;background:${grainCSS(.12, 1.1)},radial-gradient(130% 90% at 50% 0%,rgba(90,22,48,.92),rgba(44,10,28,.94) 60%,rgba(28,6,20,.96));
 box-shadow:inset 0 0 0 1px rgba(255,210,140,.5),inset 0 0 0 7px rgba(0,0,0,0),inset 0 0 0 8px rgba(240,176,80,.35),0 0 60px rgba(255,150,50,.12),0 30px 70px rgba(0,0,0,.6)}
body.x-diya-constellation #card:after{content:"";position:absolute;inset:16px;border-radius:4px;pointer-events:none;
 background:radial-gradient(circle at 0 0,rgba(240,176,80,.6) 0 3px,transparent 4px),radial-gradient(circle at 100% 0,rgba(240,176,80,.6) 0 3px,transparent 4px),radial-gradient(circle at 0 100%,rgba(240,176,80,.6) 0 3px,transparent 4px),radial-gradient(circle at 100% 100%,rgba(240,176,80,.6) 0 3px,transparent 4px)}
body.x-diya-constellation .door{background:radial-gradient(120% 90% at 50% 0%,#5a1630,#2c0a1c);box-shadow:inset 0 0 0 1px rgba(255,210,140,.45),0 20px 50px rgba(0,0,0,.5)}
body.x-diya-constellation .sc{text-shadow:0 1px 14px rgba(20,4,10,.6)}
body.x-diya-constellation .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.24em;color:var(--acc)}
body.x-diya-constellation .nm{background:linear-gradient(100deg,#e8a440,#fff1c8 45%,#e8a440 70%,#ffe2a0);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-diya-constellation .rule{background:linear-gradient(90deg,transparent,#f0b050,transparent)}
body.x-diya-constellation .bis,body.x-diya-constellation .ay{color:#ffe7b8}
body.x-diya-constellation .btn{background:rgba(44,10,28,.8);color:#fbecd2;border-color:rgba(240,176,80,.4)}body.x-diya-constellation .btn.solid{background:#f0b050;color:#2c0a1c;border-color:#f0b050}`,

  draw(api) {
    const S = 90;
    /* a clay diya seen a little from above: the fired bowl, its pinched spout, the oil and the wick */
    const bowl = () => cached(api, 'bowl', () => { const [c, q] = canvas(S, S * .62), m = S / 2, y0 = S * .2;
      const body = q.createLinearGradient(0, y0, 0, S * .6); body.addColorStop(0, '#9a4420'); body.addColorStop(.5, '#6a2a12'); body.addColorStop(1, '#2e1006');
      q.fillStyle = body; q.beginPath(); q.moveTo(S * .1, y0); q.bezierCurveTo(S * .12, S * .52, S * .78, S * .56, S * .86, y0 - S * .02); q.lineTo(S * .97, y0 - S * .07); q.closePath(); q.fill();
      const lit = q.createRadialGradient(m, y0 + S * .3, 0, m, y0 + S * .3, S * .45); lit.addColorStop(0, 'rgba(255,160,90,.0)'); lit.addColorStop(1, 'rgba(0,0,0,.25)'); q.fillStyle = lit; q.fill();
      q.fillStyle = '#c26a34'; q.beginPath(); q.ellipse(S * .48, y0, S * .38, S * .1, 0, 0, TAU); q.fill();
      q.beginPath(); q.moveTo(S * .78, y0 - S * .06); q.quadraticCurveTo(S * .95, y0 - S * .08, S * .98, y0 - S * .07); q.quadraticCurveTo(S * .92, y0 + S * .04, S * .78, y0 + S * .05); q.fill();
      const oil = q.createRadialGradient(S * .5, y0, 0, S * .5, y0, S * .32); oil.addColorStop(0, '#6a3a0a'); oil.addColorStop(1, '#2a1404'); q.fillStyle = oil; q.beginPath(); q.ellipse(S * .48, y0 + S * .01, S * .32, S * .075, 0, 0, TAU); q.fill();
      q.strokeStyle = 'rgba(255,200,140,.35)'; q.lineWidth = 1.2; q.beginPath(); q.ellipse(S * .48, y0, S * .38, S * .1, 0, Math.PI * 1.05, Math.PI * 1.95); q.stroke();
      q.strokeStyle = '#f5ead2'; q.lineWidth = 2; q.beginPath(); q.moveTo(S * .8, y0 - S * .01); q.lineTo(S * .92, y0 - S * .08); q.stroke(); return c; });
    /* the same bowl lit from inside: the rim and the oil take the flame's colour */
    const bowlLit = () => cached(api, 'bowlLit', () => { const b = bowl(), [c, q] = canvas(b.width, b.height); q.drawImage(b, 0, 0); q.globalCompositeOperation = 'source-atop';
      const g = q.createRadialGradient(S * .9, S * .05, 0, S * .9, S * .05, S * .8); g.addColorStop(0, 'rgba(255,190,90,.75)'); g.addColorStop(.5, 'rgba(255,120,40,.3)'); g.addColorStop(1, 'rgba(255,90,20,0)'); q.fillStyle = g; q.fillRect(0, 0, c.width, c.height); return c; });
    const flame = () => cached(api, 'flame', () => { const [c, q] = canvas(S * .3, S * .6), w = c.width, h = c.height;
      const fl = (sc, cols) => { const g = q.createRadialGradient(w / 2, h * .72, 0, w / 2, h * .62, h * .42 * sc); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); q.fillStyle = g;
        q.beginPath(); q.moveTo(w / 2, h * (1 - .98 * sc)); q.bezierCurveTo(w * (.5 + .45 * sc), h * .55, w * (.5 + .32 * sc), h * .95, w / 2, h * .95); q.bezierCurveTo(w * (.5 - .32 * sc), h * .95, w * (.5 - .45 * sc), h * .55, w / 2, h * (1 - .98 * sc)); q.fill(); };
      fl(1, ['rgba(255,255,240,1)', 'rgba(255,214,120,1)', 'rgba(255,140,40,.9)', 'rgba(220,60,10,0)']); fl(.5, ['rgba(255,255,255,1)', 'rgba(255,248,220,.9)', 'rgba(255,230,160,0)']);
      q.fillStyle = 'rgba(80,120,255,.5)'; q.beginPath(); q.ellipse(w / 2, h * .9, w * .1, h * .04, 0, 0, TAU); q.fill(); return c; });
    const halo = () => cached(api, 'halo', () => { const [c, q] = canvas(256, 256), g = q.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,170,70,.55)'); g.addColorStop(.25, 'rgba(255,130,40,.22)'); g.addColorStop(1, 'rgba(255,100,20,0)'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); return c; });
    /* the courtyard: worn stone flags in perspective, made once */
    const ground = (hz) => cached(api, 'ground' + Math.round(hz), () => { const W = api.W, H = api.H, [w, h] = lowres(api, .5), n = noise(5), f = 1.6;
      return field(w, h, (x, y) => { const py = y * H; if (py <= hz) return [0, 0, 0, 0]; const z = .672 / ((py - hz) / H), X = (x - .5) * W / H * z / .672, Z = z;
        const jx = Math.abs(((X * .9) % 1 + 1) % 1 - .5), jz = Math.abs(((Z * .9 + (Math.floor(X * .9) % 2) * .5) % 1 + 1) % 1 - .5), joint = Math.max(smooth(.47, .5, jx), smooth(.47, .5, jz)) * Math.exp(-Z * .08);
        const m = fbm(n, X * 2, Z * 2, 4), k = (.6 + m * .5) * (1 - joint * .5), fade = Math.exp(-Z * .05); return [52 * k * fade + 6, 40 * k * fade + 5, 44 * k * fade + 9, 255]; }); });
    const N = api.mobile ? 300 : 560, R = rng(31);
    /* the field of diyas: on phones the horizon sits low, so the rows are packed into the strip below the card */
    const field2 = tall => cached(api, 'diyas' + tall, () => { const r = rng(31), L = Array.from({ length: N }, () => { const z = tall ? 1.9 + Math.pow(r(), 1.5) * 20 : .55 + Math.pow(r(), .9) * 27, X = (r() - .5) * (tall ? 2.2 + z * 1.7 : 4 + z * 2.4); return { X, z, ph: r() * TAU, sp: 6 + r() * 6, d: 0 }; }).sort((a, b) => b.z - a.z);
      const z0 = tall ? 1.9 : .55; L.forEach(d => d.d = d.z - z0 + Math.abs(d.X) * .35); return L; });
    const SPARK = Array.from({ length: api.mobile ? 40 : 80 }, () => ({ a: R(), r: R(), v: .4 + R() * .8, s: .6 + R() * 1.4 }));

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), tall = W < C.w * 1.6, hz = tall ? C.y + C.h * .8 : H * .34, f = H * 1.6;
      /* the wave runs from the front row to the horizon between the opening and the verse */
      const front = .5 + Math.pow(smooth(0, 1, (T.raw - (api.seg('open') || { a: 3 }).a) / (((api.seg('verse') || { a: 40 }).a) - ((api.seg('open') || { a: 3 }).a))), 1.3) * 40, DIYAS = field2(tall), litN = DIYAS.filter(d => d.d < front).length / N;
      const sky = g.createLinearGradient(0, 0, 0, hz + 40); sky.addColorStop(0, '#07051a'); sky.addColorStop(.75, '#1a0b28'); sky.addColorStop(1, `rgb(${70 + litN * 80 | 0},${26 + litN * 30 | 0},${40 + litN * 10 | 0})`);
      g.fillStyle = sky; g.fillRect(0, 0, W, hz + 40);
      /* stars above, a few drifting sky lanterns once most diyas are lit */
      { const r = rng(5); for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * hz * .95, s = Math.pow(r(), 3) * 1.4 + .3, tw = .5 + .5 * Math.sin(t * (1 + r() * 2) + i); g.fillStyle = `rgba(255,236,220,${.15 + .6 * tw * s / 1.7})`; g.fillRect(x, y, s, s); } }
      g.drawImage(ground(hz), 0, 0, W, H);
      /* the glow of the lit field on the ground and the haze at the horizon */
      glow(g, W / 2, hz + 10, W * .7, '#ff8a30', .22 * litN, 'lighter');
      const hl = halo(), bl = bowl(), bL = bowlLit(), fm = flame();
      for (const d of DIYAS) { const sc = f / d.z, x = W / 2 + d.X * sc * .42, y = hz + sc * .42; if (y > H + 40 || x < -60 || x > W + 60) continue;
        const sz = sc * .075; if (sz < 1.2) continue; const lit = d.d < front, age = front - d.d;
        if (lit) { const fl = 1 + Math.max(0, 1 - age * .6) * .8, hs = sz * 4.2 * fl; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, age * 1.5) * (tall ? .28 : .8); g.drawImage(hl, x - hs, y - hs * .45, hs * 2, hs * .9); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        g.drawImage(lit ? bL : bl, x - sz / 2, y - sz * .2, sz, sz * .62);
        if (lit) { const fk = .85 + .15 * Math.sin(t * d.sp + d.ph) + .06 * Math.sin(t * 23 + d.ph * 3), fl = (1 + Math.max(0, 1 - age * .6) * .7) * fk, fw = sz * .3 * fl, fh = sz * .6 * fl, wx = x + sz * .42, wy = y - sz * .1;
          g.globalAlpha = Math.min(1, age * 2); g.drawImage(fm, wx - fw / 2 + Math.sin(t * 3 + d.ph) * sz * .01, wy - fh * .92, fw, fh); g.globalCompositeOperation = 'lighter'; if (tall) g.globalAlpha *= .5; g.drawImage(hl, wx - sz * 1.4, wy - sz * 1.6, sz * 2.8, sz * 2.8); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } }
      /* sparks rising along the front as it moves */
      if (front < 40) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of SPARK) { const z = Math.max(1.4, front + (s.r - .5) * 2), sc = f / z, X = (s.a - .5) * (4 + z * 2.4), ph = (t * s.v + s.r) % 1,
        x = W / 2 + X * sc * .42 + Math.sin(t * 2 + s.a * 9) * 6, y = hz + sc * .42 - ph * sc * .12; g.fillStyle = `rgba(255,${190 + s.r * 60 | 0},120,${(1 - ph) * .8})`; g.beginPath(); g.arc(x, y, s.s * Math.min(2.2, sc / 400), 0, TAU); g.fill(); } g.restore(); }
      /* warm haze over the far rows */
      const hzg = g.createLinearGradient(0, hz - 20, 0, hz + H * .12); hzg.addColorStop(0, `rgba(255,140,60,${.0})`); hzg.addColorStop(.3, `rgba(255,140,60,${.12 * litN})`); hzg.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = hzg; g.fillRect(0, hz - 20, W, H * .14);
      vignette(api, .6, '6,2,10', .38); grain(api, .05, t);
    };
  }
};
