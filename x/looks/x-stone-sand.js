/* Stone & Sand (Wellness retreat): a raked sand garden seen from above in late, soft light. The sand is first raked
   in long straight lines; then, part by part, river stones in clay, sage and charcoal are set down and the sand is
   drawn round each one in rings. Leaf shadows drift over it, and at the end a thread of incense smoke rises. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, at, prog, smooth, grainCSS, deckle } from '../lib.js';

/* the stones: [part, x, y from the card's centre in card widths/heights (wide screens), the same for phones, size, aspect, angle, colour] */
const STONES = [['invite', -.78, -.28, -.36, -.56, 1, .78, .4, 'clay'], ['couple', .72, .3, .38, .6, 1.25, .72, -.3, 'sage'], ['date', -.62, .34, -.08, .64, .7, .85, 1.1, 'char'],
  ['time', .66, -.36, .2, -.565, .6, .9, .2, 'cream'], ['venue', -1.05, .02, -.42, .58, .5, .8, 2, 'sage'], ['verse', 1.02, -.04, .1, .57, .45, .75, .7, 'clay']];
const COL = { clay: ['#b9805e', '#7a4a34'], sage: ['#9aa592', '#5e6a5a'], char: ['#5a5856', '#2c2b2a'], cream: ['#ddd3c2', '#9a8f7e'] };

export default {
  name: 'Stone & Sand', theme: '#e4d9c6',
  fn: "'Gilda Display',Georgia,serif", ft: "'Jost','Helvetica Neue',Arial,sans-serif",
  vcol: ['#b9a98e', '#e4d9c6', '#f6f0e4'],
  demo: { groom: { name: 'Stillwater Retreat', short: 'Stillwater', parents: 'three slow days in the hills' }, solo: true, event: { label: 'Wellness retreat' },
    bismillah: false, arabic: false, ending: 'Breathe out', blessing: { show: false },
    intro: { line1: 'Slow down. Breathe out.', line2: 'You are invited to' }, closing: { english: 'Bring comfortable clothes and leave your phone in your bag.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Gilda+Display&family=Jost:wght@300;400;500&display=swap');
body.x-stone-sand{--bg:#e4d9c6;--ink:#3e3a30;--soft:#6e6a5a;--name:#4e5a44;--acc:#a8704e;--door:#f3ede2;--seal:#7a8a70;--seal2:#aab89e;--sealInk:#f6f2ea;--uiSoft:#3e3a30;
 --mk:linear-gradient(160deg,#7a8a70,#b9805e 50%,#7a8a70)}
body.x-stone-sand #card:before{content:"";position:absolute;inset:0;clip-path:${deckle(11, 40, .7)};background:${grainCSS(.2, 1.1)},linear-gradient(170deg,#f8f4ec,#efe8db);
 filter:drop-shadow(0 18px 26px rgba(70,55,30,.28))}
body.x-stone-sand #card:after{content:"";position:absolute;left:50%;top:26px;width:30px;height:30px;margin-left:-15px;border-radius:50%;border:1.5px solid rgba(122,138,112,.6);border-right-color:transparent;transform:rotate(-30deg);pointer-events:none}
body.x-stone-sand .door{background:${grainCSS(.2, 1.1)},#f3ede2;box-shadow:0 14px 30px rgba(70,55,30,.2)}
body.x-stone-sand .k{font-family:'Jost',sans-serif;font-weight:400;letter-spacing:.32em;color:var(--acc)}
body.x-stone-sand .nm{font-weight:400;color:var(--name);letter-spacing:.01em}
body.x-stone-sand .l1,body.x-stone-sand .en,body.x-stone-sand .msg,body.x-stone-sand .par,body.x-stone-sand .pl{font-weight:300}
body.x-stone-sand .rule{height:1px;background:linear-gradient(90deg,transparent,#a8704e,transparent)}
body.x-stone-sand .orn{color:#7a8a70}
body.x-stone-sand .btn{background:rgba(246,242,234,.94);color:#3e3a30}body.x-stone-sand .btn.solid{background:#4e5a44;border-color:#4e5a44;color:#f6f2ea}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6, cx = C.x + C.w / 2, cy = C.y + C.h / 2, base = tall ? Math.min(46, W * .12) : Math.min(84, C.x * .2, H * .1);
      return STONES.map(([k, x, y, px, py, s, as, a, col]) => ({ k, x: cx + (tall ? px : x) * C.w, y: cy + (tall ? py : y) * C.h, a: base * s, b: base * s * as, rot: a, col })); };
    const SP = () => Math.max(7, Math.min(api.W, api.H) * .014);
    /* the sand as a height field: fine grain, then straight grooves or rings round the stones; shaded by the light */
    const sand = (mode, S) => cached(api, 'sand' + mode, () => { const k = 2, w = Math.ceil(api.W / k), h = Math.ceil(api.H / k), n = noise(6), r = rng(2), sp = SP() / k, zone = sp * 5.5;
      const Hf = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = (r() - .5) * .25 + (fbm(n, x * .05, y * .05, 3) - .5) * .5;
        if (mode !== 'smooth') { let d = 1e9; if (mode === 'rings') for (const s of S) { const dx = x * k - s.x, dy = y * k - s.y, c = Math.cos(-s.rot), si = Math.sin(-s.rot), u = (dx * c - dy * si) / s.a, q = (dx * si + dy * c) / s.b; d = Math.min(d, (Math.hypot(u, q) - 1) * (s.a + s.b) / 2 / k + sp * .8); }
          const wob = fbm(n, x * .01, y * .01, 2) * sp * 1.2; v += d < zone ? Math.cos(Math.max(0, d) / sp * TAU) * 1.2 * smooth(zone, zone - sp * .5, d) : Math.cos((y + wob) / sp * TAU) * 1.2; }
        Hf[y * w + x] = v; }
      const [c, q] = canvas(w, h), im = q.createImageData(w, h), D = im.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, gx = Hf[Math.min(w * h - 1, i + 1)] - Hf[Math.max(0, i - 1)], gy = Hf[Math.min(w * h - 1, i + w)] - Hf[Math.max(0, i - w)];
        const l = 1 + (-gx * .6 - gy * .8) * .16, g = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1 + 1) % 1 * .05;
        D[i * 4] = 230 * l * (1 - g); D[i * 4 + 1] = 219 * l * (1 - g); D[i * 4 + 2] = 200 * l * (1 - g); D[i * 4 + 3] = 255; }
      q.putImageData(im, 0, 0); return c; });
    /* a river stone: smooth, speckled, lit from the upper left, with its contact shadow */
    const stone = s => cached(api, 'st' + s.k + Math.round(s.a), () => { const p = s.a * 1.6, [c, q] = canvas(p * 2, p * 2), o = p, [L, Dk] = COL[s.col], n = noise(s.a | 0), r = rng(s.a | 0);
      q.translate(o, o); q.rotate(s.rot);
      q.save(); q.filter = `blur(${s.a * .12}px)`; q.fillStyle = 'rgba(60,45,25,.45)'; q.beginPath(); q.ellipse(s.a * .14, s.a * .2, s.a * 1.02, s.b * 1.02, 0, 0, TAU); q.fill(); q.restore();
      q.fillStyle = 'rgba(40,30,15,.5)'; q.beginPath(); q.ellipse(s.a * .04, s.a * .05, s.a, s.b, 0, 0, TAU); q.fill();
      const gr = q.createRadialGradient(-s.a * .35, -s.b * .4, s.a * .05, 0, 0, s.a * 1.05); gr.addColorStop(0, L); gr.addColorStop(.75, Dk); gr.addColorStop(1, '#1e1a14');
      q.fillStyle = gr; q.beginPath(); q.ellipse(0, 0, s.a, s.b, 0, 0, TAU); q.fill();
      q.save(); q.clip(); q.globalAlpha = .5; for (let i = 0; i < s.a * s.b * .25; i++) { const x = (r() - .5) * s.a * 2, y = (r() - .5) * s.b * 2, v = fbm(n, x * .05, y * .05, 2);
        q.fillStyle = v > .55 ? 'rgba(255,250,240,.35)' : 'rgba(20,15,10,.3)'; q.fillRect(x, y, 1.2, 1.2); }
      q.globalAlpha = 1; const hl = q.createRadialGradient(-s.a * .4, -s.b * .45, 0, -s.a * .4, -s.b * .45, s.a * .5); hl.addColorStop(0, 'rgba(255,255,250,.2)'); hl.addColorStop(1, 'rgba(255,255,250,0)'); q.fillStyle = hl; q.fillRect(-s.a, -s.b, s.a * 2, s.b * 2); q.restore();
      return c; });
    /* leaf shadows from a tree out of sight, drifting slowly */
    const leaves = () => cached(api, 'lv', () => { const W = api.W, H = api.H, [c, q] = canvas(W * .6, H * .6), r = rng(14); q.filter = 'blur(9px)'; q.fillStyle = 'rgba(60,55,30,1)';
      for (let i = 0; i < 46; i++) { const x = r() * c.width * .5, y = r() * c.height * .55; q.save(); q.translate(x, y); q.rotate(r() * 3); q.beginPath(); q.ellipse(0, 0, 18 + r() * 26, 7 + r() * 9, 0, 0, TAU); q.fill(); q.restore(); }
      return c; });
    /* a sprig of sage laid in the corner */
    const sprig = sz => cached(api, 'sg' + Math.round(sz), () => { const [c, q] = canvas(sz * 1.4, sz * 1.4), r = rng(5); q.translate(sz * .2, sz * 1.2);
      q.shadowColor = 'rgba(60,45,25,.35)'; q.shadowBlur = 6; q.shadowOffsetX = 3; q.shadowOffsetY = 4; q.strokeStyle = '#6a6a4a'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(sz * .4, -sz * .4, sz, -sz); q.stroke();
      for (let i = 1; i < 11; i++) { const f = i / 11, x = sz * f * (.4 + f * .6), y = -sz * f * (.4 + f * .6) - Math.sin(f * 3) * sz * .05, sd = i % 2 ? 1 : -1, l = sz * (.2 - f * .08);
        const g = q.createLinearGradient(x, y, x + sd * l, y - l * .4); g.addColorStop(0, '#8e9a80'); g.addColorStop(1, '#b8c2a8'); q.fillStyle = g;
        q.save(); q.translate(x, y); q.rotate(-.8 + sd * .9); q.beginPath(); q.ellipse(l * .5, 0, l * .55, l * .22, 0, 0, TAU); q.fill(); q.restore(); }
      return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), S = geo(), tall = W < C.w * 1.6;
      g.imageSmoothingQuality = 'high'; g.drawImage(sand('smooth', S), 0, 0, W, H);
      /* the long straight strokes of the rake, top to bottom, as the card opens */
      const sw = smooth(0, 1, prog(api, u, 'card', .8, 1) * .3 + prog(api, u, 'open', 0, 2.2) * .7); if (sw > 0) { g.save(); g.beginPath(); g.rect(0, 0, W, H * sw); g.clip(); g.drawImage(sand('lines', S), 0, 0, W, H); g.restore(); }
      /* each stone is set down, and the sand is raked round it ring by ring */
      for (const s of S) { const f = prog(api, u, s.k, 0, 2.6); if (f <= 0) continue; const ring = smooth(.25, 1, f); if (ring > 0) { g.save(); g.beginPath(); g.ellipse(s.x, s.y, s.a + SP() * 6.5 * ring, s.b + SP() * 6.5 * ring, s.rot, 0, TAU); g.clip(); g.drawImage(sand('rings', S), 0, 0, W, H); g.restore(); }
        const st = stone(s), d = smooth(0, .3, f), sc = 1 + (1 - d) * .15; g.save(); g.globalAlpha = d; g.translate(s.x, s.y - (1 - d) * 10); g.scale(sc, sc); g.drawImage(st, -st.width / 2, -st.height / 2); g.restore(); }
      /* the sprig, and the incense smoke at the end */
      if (!tall) { const sz = Math.min(160, C.x * .45), sp = sprig(sz); g.drawImage(sp, tall ? W - sz * 1.25 : W - sz * 1.5, tall ? H - sz * 1.3 : H - sz * 1.45); }
      const sm = prog(api, u, 'end', 0, 3); if (sm > 0) { const x0 = tall ? W * .12 : C.x * .5, y0 = tall ? H - 40 : H * .86; g.fillStyle = '#5a4a3a'; g.beginPath(); g.arc(x0, y0, 3, 0, TAU); g.fill(); glow(g, x0, y0, 6, '#ff7a30', .9 * sm, 'source-over');
        g.save(); g.lineCap = 'round'; for (let j = 0; j < 3; j++) { g.beginPath(); for (let i = 0; i < 40; i++) { const f = i / 40, y = y0 - f * H * .5 * sm, x = x0 + Math.sin(f * 6 - t * .8 + j) * f * 30 + Math.sin(f * 13 - t * 1.3) * f * 8; i ? g.lineTo(x, y) : g.moveTo(x, y); }
          g.strokeStyle = `rgba(250,250,245,${.18 - j * .04})`; g.lineWidth = 2 + j * 3; g.stroke(); } g.restore(); }
      /* leaf shadows drifting over the garden */
      const lv = leaves(); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .16; g.drawImage(lv, Math.sin(t * .07) * 30 - W * .05, Math.cos(t * .05) * 20 - H * .05, W * 1.2, H * 1.2); g.restore();
      const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,235,200,.18)'); lt.addColorStop(1, 'rgba(90,70,40,.15)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      vignette(api, .3, '70,55,30', .45); grain(api, .04, t);
    };
  }
};
