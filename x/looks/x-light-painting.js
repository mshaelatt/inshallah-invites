/* Light Painting (any occasion): a long-exposure photograph at night above a dark hill and a far-off town.
   With each part of the invitation a neon light is swung through the frame and its trail stays, as it does on a
   long exposure: loops, a spiral, a wave, a figure of eight, in cyan, magenta, amber and lime, each with a bright
   moving head and a soft bloom, building up into one picture round the card. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const TR = [['open', '#39e6ff'], ['invite', '#ff3fb4'], ['couple', '#ffb03a'], ['date', '#8cff5a'], ['time', '#39e6ff'], ['venue', '#c56bff'], ['verse', '#ff3fb4'], ['end', '#ffe08a']];

export default {
  name: 'Light Painting', theme: '#04050b',
  fn: "'Syne','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#04050b', '#0d1024', '#4c56a0'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@500;600;700&family=Inter:wght@300;400;500&display=swap');
body.x-light-painting{--bg:#04050b;--ink:#f1f2ff;--soft:#a8acd0;--name:#ffffff;--acc:#39e6ff;--door:#0b0d1c;--seal:#ff3fb4;--seal2:#ffb0e0;--sealInk:#fff;--uiSoft:#e6e8ff;
 --mk:linear-gradient(110deg,#39e6ff,#ff3fb4 50%,#ffb03a)}
body.x-light-painting #card{width:min(80vw,400px);height:min(64svh,580px)}
body.x-light-painting #card:before{content:"";position:absolute;inset:0;border-radius:12px;background:${grainCSS(.06, 1.4)},linear-gradient(170deg,rgba(10,12,28,.8),rgba(4,5,14,.88));
 -webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 0 0 1px rgba(57,230,255,.08),0 30px 70px rgba(0,0,0,.6)}
body.x-light-painting .door{background:linear-gradient(170deg,#11142c,#06070f);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 18px 40px rgba(0,0,0,.5)}
body.x-light-painting .k{font-family:'Inter',sans-serif;font-weight:500;letter-spacing:.34em;color:var(--acc);text-shadow:0 0 10px rgba(57,230,255,.6)}
body.x-light-painting .nm{font-weight:600;color:#fff;text-shadow:0 0 6px rgba(255,255,255,.6),0 0 22px rgba(255,63,180,.6),0 0 44px rgba(255,63,180,.3)}
body.x-light-painting .day,body.x-light-painting .tm{font-family:'Syne',sans-serif;font-weight:600;text-shadow:0 0 16px rgba(57,230,255,.45)}
body.x-light-painting .l1,body.x-light-painting .en,body.x-light-painting .msg,body.x-light-painting .par{font-weight:300}
body.x-light-painting .rule{height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#39e6ff,#ff3fb4,transparent);box-shadow:0 0 10px rgba(255,63,180,.6)}
body.x-light-painting .orn{color:var(--acc)}
body.x-light-painting .btn{background:rgba(11,13,28,.9);color:#f1f2ff;border-color:rgba(57,230,255,.35)}body.x-light-painting .btn.solid{background:#ff3fb4;color:#fff;border-color:#ff3fb4}`,

  draw(api) {
    /* each trail is a path through the frame, s from 0 to 1, in screen pixels */
    const paths = () => { const W = api.W, H = api.H, C = api.CR, cx = C.x + C.w / 2, cy = C.y + C.h / 2, a = Math.max(C.w * .78, W * .42), b = Math.max(C.h * .62, H * .42);
      return [
        s => { const q = s * TAU * 1.15 - .6; return [cx + Math.cos(q) * a, cy + Math.sin(q) * b * .95]; },
        s => { const q = s * TAU * 3; return [cx + Math.sin(q * .5) * a * 1.05, cy - b * .55 + Math.sin(q) * b * .25 + s * b * .2]; },
        s => { const q = s * TAU * 4.5, r = .2 + s * .9; return [cx - a * .55 + Math.cos(q) * a * .35 * r, cy + b * .45 + Math.sin(q) * b * .25 * r]; },
        s => { const x = -1.15 + s * 2.3; return [cx + x * a, cy + b * .78 + Math.sin(x * 7) * b * .1]; },
        s => { const q = s * TAU; return [cx + Math.sin(q) * a * .95, cy + Math.sin(q * 2) * b * .45]; },
        s => { const q = s * TAU * 4.5, r = .2 + s * .9; return [cx + a * .58 + Math.cos(-q) * a * .32 * r, cy - b * .4 + Math.sin(-q) * b * .24 * r]; },
        s => { const x = 1.15 - s * 2.3; return [cx + x * a, cy - b * .82 + Math.cos(x * 6) * b * .08]; },
        s => { const q = s * TAU * 1.0 + 1.2; return [cx + Math.cos(q) * a * 1.2, cy + Math.sin(q) * b * 1.1]; }]; };
    const NS = 260;
    const stroke = (g, P, col, upto, mob, flick) => { const n = Math.max(2, Math.floor(NS * upto)); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [w, a, c] of (mob ? [[14, .07, col], [5, .28, col], [1.6, .9, '#ffffff']] : [[26, .04, col], [12, .09, col], [5, .32, col], [1.8, .95, '#ffffff']])) {
        g.strokeStyle = c; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const p = P[i]; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); }
      /* the rhythm of the hand: the light dims and brightens along the trail */
      g.globalAlpha = .5; g.strokeStyle = col; for (let i = 1; i < n; i += 6) { const k = .5 + .5 * Math.sin(i * .35 + flick); g.lineWidth = 2 + k * 4; g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); }
      g.globalAlpha = 1; };
    const pts = () => cached(api, 'pts', () => paths().map(f => Array.from({ length: NS }, (_, i) => f(i / (NS - 1)))));
    const done = n => cached(api, 'done' + n, () => { const [c, q] = canvas(api.W * api.DPR, api.H * api.DPR); q.scale(api.DPR, api.DPR); q.globalCompositeOperation = 'lighter'; const P = pts();
      for (let i = 0; i < n; i++) stroke(q, P[i], TR[i][1], 1, api.mobile, i); return c; });
    const land = () => cached(api, 'land', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), n = noise(4), r = rng(8), base = H * .86;
      q.fillStyle = '#020306'; q.beginPath(); q.moveTo(0, H); for (let x = 0; x <= W; x += 6) q.lineTo(x, base - fbm(n, x / W * 3, 1, 4) * H * .12); q.lineTo(W, H); q.fill();
      for (let i = 0; i < 70; i++) { const x = r() * W, y = base + H * .02 + r() * H * .05; q.fillStyle = r() < .7 ? 'rgba(255,200,120,.8)' : 'rgba(200,220,255,.7)'; q.fillRect(x, y, 1.2, 1.2); }
      return c; });
    const SR = rng(3), stars = Array.from({ length: 160 }, () => [SR(), SR() * .8, SR()]);

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, T = at(api, u), mob = api.mobile;
      const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#03040a'); sk.addColorStop(.7, '#0b0f24'); sk.addColorStop(1, '#141a36'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      /* on a long exposure the stars draw short arcs */
      g.strokeStyle = 'rgba(220,225,255,.5)'; g.lineWidth = .8; for (const [x, y, s] of stars) { const X = x * W, Y = y * H, a = .02 + s * .02; g.beginPath(); g.arc(W * .5, -H * .4, Math.hypot(X - W * .5, Y + H * .4), Math.atan2(Y + H * .4, X - W * .5), Math.atan2(Y + H * .4, X - W * .5) + a); g.stroke(); }
      glow(g, W * .5, H * .9, W * .6, '#ff9a4a', .12);
      g.drawImage(land(), 0, 0, W, H);
      /* trails already finished are drawn from a layer; the one being painted is drawn live with its bright head */
      const P = pts(); let n = 0, cur = -1, f = 0;
      TR.forEach(([k], i) => { const s = api.seg(k); if (!s) return; const d = (T.raw - s.a - .2) / (s.n * .7); if (d >= 1) n = i + 1; else if (d > 0 && cur < 0) { cur = i; f = d; } });
      let full = 0; for (let i = 0; i < TR.length; i++) { const s = api.seg(TR[i][0]); if (!s || (T.raw - s.a - .2) / (s.n * .7) >= 1) full = i + 1; else break; }
      g.save(); g.globalCompositeOperation = 'lighter';
      if (full) g.drawImage(done(full), 0, 0, W, H);
      for (let i = full; i < TR.length; i++) { const s = api.seg(TR[i][0]); if (!s) continue; const d = (T.raw - s.a - .2) / (s.n * .7); if (d <= 0) continue; const e = smooth(0, 1, Math.min(1, d));
        stroke(g, P[i], TR[i][1], e, mob, i); if (d < 1) { const h = P[i][Math.min(NS - 1, Math.floor(NS * e))]; glow(g, h[0], h[1], 46, TR[i][1], .55); glow(g, h[0], h[1], 10, '#ffffff', .9); } }
      g.restore();
      /* the end: the whole picture blooms a little */
      const fin = smooth(0, 1, (T.raw - (api.seg('end') || { a: 99 }).a - 5) / 2); if (fin > 0) { g.save(); g.globalAlpha = .25 * fin; g.globalCompositeOperation = 'lighter'; g.filter = 'blur(12px)'; if (full) g.drawImage(done(full), 0, 0, W, H); g.restore(); }
      vignette(api, .5, '0,0,4', .4); grain(api, .06, t);
    };
  }
};
