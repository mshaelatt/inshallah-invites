/* Scratch & Guess (Gender reveal): scratch-off cards lie on a soft cotton tablecloth. As each part of the invitation
   arrives a silver coin scratches the foil off one more card, uncovering pink or blue underneath, and at the end a
   burst of pink and blue paper confetti flies up from behind the invitation and drifts down. */
import { TAU, rng, noise, fbm, field, cached, canvas, weave, fillTile, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const CHILD = { label: 'A verse on children', ayah: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ', ayahMeaning: 'My Lord, grant me from Yourself a good offspring. You hear every prayer.', ayahRef: 'Surah Aal-Imran · 3:38', short: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً', shortMeaning: 'My Lord, grant me from Yourself a good offspring.', dua: 'بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ', duaMeaning: 'May Allah bless you in the gift He has given you. May you thank the Giver, may the child grow strong, and may you be granted its goodness.' };
const PINK = ['#f2a7bd', '#e5779a'], BLUE = ['#a9cdf0', '#5d96d6'];

export default {
  name: 'Scratch & Guess', theme: '#efe9ee',
  fn: "'DM Serif Display',Georgia,serif", ft: "'DM Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#d9d0d8', '#efe9ee', '#c3d7ec'],
  demo: { groom: { name: 'Zayd & Amira', short: 'Zayd & Amira', parents: 'and the little one on the way' }, solo: true, event: { label: 'Gender reveal' },
    intro: { line1: 'With gratitude to Almighty Allah', line2: 'Boy or girl? Find out with' }, closing: { english: 'Come and guess, and bless the little one with your du’as.' }, blessing: CHILD },
  css: `@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,wght@0,400;0,500;1,400&display=swap');
body.x-scratch-guess{--bg:#efe9ee;--ink:#3d3a48;--soft:#6e6a7a;--name:#3d3a48;--acc:#d9668c;--door:#fbfafc;--seal:#9aa3ad;--seal2:#e8ecf0;--sealInk:#3d3a48;--uiSoft:#3d3a48;
 --mk:linear-gradient(120deg,#e5779a,#f2a7bd 35%,#a9cdf0 65%,#5d96d6)}
body.x-scratch-guess #card:before{content:"";position:absolute;inset:0;border-radius:16px;background:${grainCSS(.08, 1.3)},linear-gradient(170deg,#ffffff,#f7f5f9);box-shadow:0 2px 0 #e4e0e8,0 22px 40px rgba(70,50,80,.22),0 4px 10px rgba(70,50,80,.12)}
body.x-scratch-guess #card:after{content:"";position:absolute;inset:10px;border-radius:10px;pointer-events:none;border:2px solid transparent;
 background:linear-gradient(#0000,#0000) padding-box,linear-gradient(120deg,#e5779a,#f6f6f8 25%,#9aa3ad 45%,#ffffff 55%,#9aa3ad 70%,#5d96d6) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0)}
body.x-scratch-guess .nm{font-family:'DM Serif Display',serif;line-height:1.05;letter-spacing:-.005em}
body.x-scratch-guess .amp{font-style:italic;color:var(--acc)}
body.x-scratch-guess .k{font-family:'DM Sans',sans-serif;font-weight:500;letter-spacing:.3em;color:#5d96d6}
body.x-scratch-guess .day,body.x-scratch-guess .tm,body.x-scratch-guess .vn{font-family:'DM Serif Display',serif}
body.x-scratch-guess .rule{height:3px;border-radius:2px;background:linear-gradient(90deg,#e5779a 0 50%,#5d96d6 50%)}
body.x-scratch-guess .door{background:${grainCSS(.08, 1.3)},#fbfafc;box-shadow:0 18px 36px rgba(70,50,80,.2)}
body.x-scratch-guess .door.l{border-radius:16px 0 0 16px}body.x-scratch-guess .door.r{border-radius:0 16px 16px 0}
body.x-scratch-guess #seal{background:radial-gradient(circle at 35% 30%,#ffffff,#c9cfd6 45%,#8c949e 80%,#b8bfc7)!important}
body.x-scratch-guess .btn{background:rgba(255,255,255,.95);color:#3d3a48}body.x-scratch-guess .btn.solid{background:#3d3a48;border-color:#3d3a48;color:#fff}`,

  draw(api) {
    let F = 0; Promise.all(["500 20px 'DM Sans'", "20px 'DM Serif Display'"].map(f => document.fonts.load(f))).then(() => { F = 1; }, () => {});
    const cloth = () => cached(api, 'cloth', () => weave('#ece6ea', 192, 2, 8));
    /* brushed silver foil with fine crinkles, as a tile */
    const foil = () => cached(api, 'foil', () => { const n = noise(21), n2 = noise(5); return field(128, 128, (x, y) => { const s = fbm(n, x * 3, y * 40, 3), c = fbm(n2, x * 9, y * 9, 4), v = 170 + s * 40 + (c - .5) * 50; return [v, v + 3, v + 8]; }); });
    /* one card: printed cardstock with a silver circle; under the foil, pink or blue with little hearts or stars */
    const base = (i, s) => cached(api, 'cd' + i + ':' + Math.round(s) + F, () => { const w = s, h = s * 1.3, [c, q] = canvas(w, h), col = i % 2 ? BLUE : PINK, r = rng(i * 13 + 2);
      q.fillStyle = '#fdfcfd'; rr(q, 0, 0, w, h, s * .06); q.fill(); q.strokeStyle = col[1]; q.setLineDash([s * .03, s * .03]); q.lineWidth = Math.max(1, s * .012); rr(q, s * .05, s * .05, w - s * .1, h - s * .1, s * .04); q.stroke(); q.setLineDash([]);
      q.fillStyle = '#6e6a7a'; q.font = `500 ${Math.round(s * .085)}px 'DM Sans',sans-serif`; q.textAlign = 'center'; q.fillText('BOY OR GIRL?', w / 2, h * .17); q.fillText('SCRATCH HERE', w / 2, h * .92);
      const cx = w / 2, cy = h * .54, R = s * .34, gr = q.createRadialGradient(cx, cy - R * .3, R * .1, cx, cy, R); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]); q.fillStyle = gr; q.beginPath(); q.arc(cx, cy, R, 0, TAU); q.fill();
      q.fillStyle = 'rgba(255,255,255,.85)'; for (let k = 0; k < 14; k++) { const a = r() * TAU, d = r() * R * .8, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, z = s * (.025 + r() * .03); q.save(); q.translate(x, y); q.rotate(r() - .5); q.beginPath();
        if (i % 2) { for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, rr2 = j % 2 ? z * .45 : z; q.lineTo(Math.cos(b) * rr2, Math.sin(b) * rr2); } } else { q.moveTo(0, z * .35); q.bezierCurveTo(-z * 1.2, -z * .4, -z * .4, -z * 1.1, 0, -z * .35); q.bezierCurveTo(z * .4, -z * 1.1, z * 1.2, -z * .4, 0, z * .35); }
        q.fill(); q.restore(); }
      q.fillStyle = '#fff'; q.font = `${Math.round(s * .2)}px 'DM Serif Display',serif`; q.fillText(i % 2 ? 'Boy' : 'Girl', cx, cy + s * .07);
      return { c, cx, cy, R, w, h }; });
    /* the scratch: a zigzag of strokes across the circle; drawn up to the fraction p */
    const path = (i, B) => cached(api, 'zz' + i + ':' + Math.round(B.w), () => { const r = rng(i * 7 + 1), P = [], n = 9; for (let k = 0; k <= n; k++) { const y = B.cy - B.R * .85 + B.R * 1.7 * k / n; P.push([B.cx + (k % 2 ? 1 : -1) * B.R * (.75 + r() * .2), y + (r() - .5) * B.R * .1]); } return P; });
    const tmp = () => cached(api, 'tmp', () => canvas(10, 10));
    const coin = (g, x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); g.shadowColor = 'rgba(40,30,50,.35)'; g.shadowBlur = r * .5; g.shadowOffsetY = r * .25; const c = g.createLinearGradient(-r, -r, r, r); c.addColorStop(0, '#f4f5f7'); c.addColorStop(.45, '#a6adb6'); c.addColorStop(.6, '#e6e9ed'); c.addColorStop(1, '#7c838c');
      g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(80,86,94,.6)'; g.lineWidth = r * .08; g.beginPath(); g.arc(0, 0, r * .84, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = r * .05; g.beginPath(); for (let j = 0; j < 10; j++) { const b = -Math.PI / 2 + j * Math.PI / 5, q = j % 2 ? r * .22 : r * .5; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); g.stroke(); g.restore(); };
    const SLOT = [['open', 0], ['couple', 1], ['date', 2], ['time', 3], ['venue', 4], ['verse', 5]];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 150;
      fillTile(g, cloth(), 0, 0, W, H);
      /* soft daylight from the upper left and a gentle fold in the cloth */
      const L = g.createLinearGradient(0, 0, W, H); L.addColorStop(0, 'rgba(255,255,255,.35)'); L.addColorStop(.6, 'rgba(255,255,255,0)'); L.addColorStop(1, 'rgba(80,60,90,.12)'); g.fillStyle = L; g.fillRect(0, 0, W, H);
      const f = g.createLinearGradient(0, H * .3, 0, H * .42); f.addColorStop(0, 'rgba(90,70,100,0)'); f.addColorStop(.5, 'rgba(90,70,100,.06)'); f.addColorStop(.55, 'rgba(255,255,255,.12)'); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, H * .3, W, H * .12);
      const s = wide ? Math.min(side * .62, 170, H * .26) : Math.max(56, Math.min(C.y * 1.5, 104));
      for (let k = 0; k < SLOT.length; k++) { const [part, i] = SLOT[k], sg = api.seg(part); if (!sg) continue;
        let x, y, rot = (((i * 37) % 9) - 4) * .04;
        if (wide) { const left = i % 2 === 0, row = Math.floor(i / 2); x = left ? C.x - side / 2 - s / 2 + (row % 2 ? -side * .08 : side * .06) : C.x + C.w + side / 2 - s / 2 + (row % 2 ? side * .07 : -side * .05); y = C.y + C.h * (.04 + row * .33) + (left ? 0 : C.h * .08); }
        else { const top = i % 2 === 0, col = Math.floor(i / 2); x = W * (.18 + col * .32) - s / 2; y = top ? C.y - s * 1.3 * .62 : C.y + C.h - s * 1.3 * .3; rot *= 1.6; }
        const B = base(i, s), d = raw - sg.a - .2, sp = smooth(0, 2.4, d), fade = smooth(-.7, .1, d); if (fade <= 0) continue; y += (1 - fade) * 24;
        g.save(); g.translate(x + B.w / 2, y + B.h / 2); g.rotate(rot); g.translate(-B.w / 2, -B.h / 2); g.globalAlpha = fade;
        g.shadowColor = 'rgba(60,40,70,.22)'; g.shadowBlur = s * .1; g.shadowOffsetY = s * .04; g.drawImage(B.c, 0, 0); g.shadowColor = 'transparent';
        /* the foil, with what has been scratched away cut out of it */
        const [tc, tq] = tmp(); if (tc.width !== Math.ceil(B.w)) { tc.width = Math.ceil(B.w); tc.height = Math.ceil(B.h); }
        tq.clearRect(0, 0, tc.width, tc.height); tq.globalCompositeOperation = 'source-over'; tq.save(); tq.beginPath(); tq.arc(B.cx, B.cy, B.R + 1, 0, TAU); tq.clip(); fillTile(tq, foil(), 0, 0, B.w, B.h, i * 30, 0);
        const sh = tq.createLinearGradient(0, 0, B.w, B.h), m = ((t * .15 + i * .3) % 1.6) - .3; const cl = v => Math.min(1, Math.max(0, v)); sh.addColorStop(cl(m - .15), 'rgba(255,255,255,0)'); sh.addColorStop(cl(m), 'rgba(255,255,255,.45)'); sh.addColorStop(cl(m + .15), 'rgba(255,255,255,0)'); tq.fillStyle = sh; tq.fillRect(0, 0, B.w, B.h); tq.restore();
        let tip = null;
        if (sp > 0) { const P = path(i, B), n = P.length - 1, upto = sp * n; tq.globalCompositeOperation = 'destination-out'; tq.lineCap = tq.lineJoin = 'round'; tq.lineWidth = B.R * .5; tq.beginPath(); tq.moveTo(...P[0]);
          for (let j = 1; j <= n && j - 1 < upto; j++) { const e = Math.min(1, upto - (j - 1)), px = P[j - 1][0] + (P[j][0] - P[j - 1][0]) * e, py = P[j - 1][1] + (P[j][1] - P[j - 1][1]) * e; tq.lineTo(px, py); tip = [px, py]; } tq.stroke();
          /* flecks of foil left at the edges of the scratch */
          tq.globalCompositeOperation = 'source-atop'; tq.fillStyle = 'rgba(120,126,134,.35)'; const r = rng(i); for (let j = 0; j < 30; j++) tq.fillRect(B.cx + (r() - .5) * B.R * 2, B.cy + (r() - .5) * B.R * 2, 1.5, 1.5); }
        g.drawImage(tc, 0, 0);
        if (sp > 0 && sp < 1 && tip) coin(g, tip[0] + B.R * .2, tip[1] - B.R * .15, B.R * .42, t * .5 + i);
        if (sp >= 1) coin(g, B.w * .86, B.h * .9, B.R * .36, i);
        g.restore(); }
      /* the reveal: pink and blue paper confetti bursts up from behind the invitation, then keeps drifting down */
      const e = api.seg('end'), de = e ? raw - e.a : -1;
      if (de > 0) { const r = rng(77), N = api.mobile || W < 600 ? 70 : 150, cx = C.x + C.w / 2, cy = C.y + C.h * .3, gv = H * .55;
        for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (r() - .5) * 2.4, v = H * (.6 + r() * .9), dl = r() * .3, d = Math.max(0, de - dl), col = [PINK[0], PINK[1], BLUE[0], BLUE[1], '#ffffff'][i % 5], w = 5 + r() * 7, ph = r() * TAU, sw = r() * W;
          let x = cx + Math.cos(a) * v * Math.min(d, 1.2) * .9 + Math.sin(t * 1.5 + ph) * 12, y = cy + Math.sin(a) * v * Math.min(d, 1.2) * .7 + gv * .5 * Math.max(0, d - .5) ** 1.4;
          if (y > H + 20) { y = ((y - H - 20) % (H + 40)) - 20; x = (sw + Math.sin(t * .7 + ph) * 30) % W; }
          if (d <= 0) continue; g.save(); g.translate(x, y); g.rotate(t * 2 + ph); g.scale(Math.cos(t * 3 + ph), 1); g.fillStyle = col; g.fillRect(-w / 2, -w * .3, w, w * .6); g.restore(); } }
      glow(g, W * .15, H * .05, Math.max(W, H) * .6, '#fff6ea', .12);
      vignette(api, .18, '70,50,80', .45); grain(api, .03, t);
    };
  }
};
