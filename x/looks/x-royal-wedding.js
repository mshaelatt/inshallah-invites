/* Royal Wedding: ivory parchment in an antique-gold arcade with burgundy roses, climbing greenery, two white doves and a
   fountain. The card opens as an envelope sealed in burgundy wax; behind it the château garden and the couple's
   pictures follow the invitation part by part, each drifting slowly closer and fading into the next, while rose
   petals and specks of evening light fall through the scene. */
import { TAU, rng, cached, glow, grain, vignette, motes, at, smooth } from '../lib.js';

const A = f => new URL('../../assets/royal/' + f + '.webp', import.meta.url).href;
const PICS = { card: 'chateau-garden', open: 'chateau-garden', invite: 'couple-walk', couple: 'couple-garden', date: 'first-dance', time: 'first-dance', venue: 'chateau-garden', verse: 'couple-monochrome', end: 'couple-walk' };

export default {
  name: 'Royal Wedding', theme: '#58151d', envelope: true,
  fn: "'Great Vibes','Pinyon Script',cursive", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#5b1820', '#9a5b46', '#f4dba8'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Great+Vibes&family=Montserrat:wght@400;500&display=swap');
body.x-royal-wedding{--bg:#58151d;--ink:#47352d;--soft:#806c5b;--name:#7e2029;--acc:#a07a3c;--door:#f5eddf;--seal:#7e2029;--seal2:#a8323c;--sealInk:#f3dfae;--uiSoft:#fff6e6;
 --mk:linear-gradient(110deg,#9a7436,#e8cf8e 40%,#b18a4c 60%,#f3dfae)}
body.x-royal-wedding #card{height:min(80svh,720px);width:min(88vw,calc(min(80svh,720px) / 1.5))}
@media(max-width:600px){body.x-royal-wedding #card{height:min(76svh,690px);width:min(90vw,calc(min(76svh,690px) / 1.5))}}
body.x-royal-wedding #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:url("${A('ornate-frame')}") center/100% 100% no-repeat,#f5eddf;
 box-shadow:0 0 0 1px rgba(224,190,124,.75),0 28px 90px rgba(30,8,10,.5)}
body.x-royal-wedding #card .sc{padding:19cqh 17cqw 23cqh;gap:1.2cqh}
body.x-royal-wedding{--envOut:#f4ead6;--envIn:#7e2029;--envFlap:#f6eddb;--envLine:rgba(177,138,76,.8)}
body.x-royal-wedding .env-back{background:radial-gradient(120% 70% at 50% 0%,#a8323c,#7e2029 55%,#58151d);box-shadow:0 0 0 1px rgba(224,190,124,.7),0 28px 70px rgba(30,8,10,.5)}
body.x-royal-wedding .env-front{background:linear-gradient(to top right,transparent calc(50% - .8px),rgba(177,138,76,.8) 50%,transparent calc(50% + .8px)) left bottom/50.2% 54% no-repeat,linear-gradient(to top left,transparent calc(50% - .8px),rgba(177,138,76,.8) 50%,transparent calc(50% + .8px)) right bottom/50.2% 54% no-repeat,radial-gradient(90% 60% at 50% 70%,rgba(255,250,236,.9),rgba(255,250,236,0)),linear-gradient(180deg,#efe2c8,#e6d3b0)}
body.x-royal-wedding .env-flap .fo{background:linear-gradient(180deg,rgba(255,250,235,.5),rgba(120,80,30,.12)),linear-gradient(180deg,#f2e6cf,#e8d6b4)}
body.x-royal-wedding .env-flap .fi{background:repeating-linear-gradient(45deg,rgba(255,220,160,.07) 0 6px,transparent 6px 12px),#7e2029}
body.x-royal-wedding .k{font-family:'Montserrat',sans-serif;font-weight:500;letter-spacing:.3em;color:var(--acc)}
body.x-royal-wedding .nm{color:var(--name);font-weight:400;line-height:1.05}
body.x-royal-wedding .l1,body.x-royal-wedding .en,body.x-royal-wedding .msg,body.x-royal-wedding .par,body.x-royal-wedding .pl{color:var(--ink)}
body.x-royal-wedding .day{font-family:'Cormorant Garamond',serif;font-weight:500;color:var(--name)}
body.x-royal-wedding .tm,body.x-royal-wedding .vn{font-family:'Cormorant Garamond',serif;font-weight:600}
body.x-royal-wedding .rule{height:1px;background:linear-gradient(90deg,transparent,#b18a4c,transparent)}
body.x-royal-wedding .orn{color:#b18a4c}
body.x-royal-wedding .btn{background:rgba(245,237,223,.95);color:#58151d;border-color:rgba(177,138,76,.5)}body.x-royal-wedding .btn.solid{background:#7e2029;border-color:#7e2029;color:#fff8e8}`,

  draw(api) {
    const IM = {}; for (const k of new Set(Object.values(PICS))) { const i = new Image(); i.decoding = 'async'; i.src = A(k); IM[k] = i; }
    const R = rng(11), PET = Array.from({ length: 46 }, () => ({ x: R(), y: R(), s: .6 + R() * .9, v: .4 + R() * .8, p: R() * TAU, c: R() }));
    /* a picture filling the screen, drifting a little closer through its part */
    const cover = (g, img, W, H, z, px, a) => { if (!img || !img.complete || !img.naturalWidth || a <= 0) return; const s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * z, w = img.naturalWidth * s, h = img.naturalHeight * s;
      g.save(); g.globalAlpha = a; g.drawImage(img, (W - w) / 2 + px * W * .03, (H - h) / 2 - (z - 1) * H * .2, w, h); g.restore(); };
    const petal = () => cached(api, 'petal', () => { const c = document.createElement('canvas'); c.width = 40; c.height = 40; const q = c.getContext('2d'); q.translate(20, 20);
      const gr = q.createRadialGradient(-4, -5, 1, 0, 0, 16); gr.addColorStop(0, '#c2404a'); gr.addColorStop(.6, '#7e2029'); gr.addColorStop(1, '#4a0f16'); q.fillStyle = gr;
      q.beginPath(); q.moveTo(0, -15); q.bezierCurveTo(13, -12, 14, 8, 0, 15); q.bezierCurveTo(-14, 8, -13, -12, 0, -15); q.fill(); q.strokeStyle = 'rgba(255,200,200,.25)'; q.lineWidth = 1; q.beginPath(); q.moveTo(0, -12); q.quadraticCurveTo(3, 0, 0, 12); q.stroke(); return c; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, T = at(api, u), ks = api.segs.map(s => s.k), i = Math.max(0, ks.indexOf(T.k));
      g.fillStyle = '#3a1117'; g.fillRect(0, 0, W, H);
      /* this part's picture, crossfading from the last one */
      const cur = PICS[T.k] || 'chateau-garden', prev = i ? PICS[ks[i - 1]] || cur : cur, m = prev === cur ? 1 : smooth(0, 1, T.f / .3);
      if (m < 1) cover(g, IM[prev], W, H, 1.1, i % 2 ? 1 : -1, 1);
      cover(g, IM[cur], W, H, 1.02 + T.f * .08, i % 2 ? -1 : 1, m);
      /* a warm burgundy veil so the card stands out */
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .25, W / 2, H / 2, Math.hypot(W, H) * .6); v.addColorStop(0, 'rgba(91,24,32,.18)'); v.addColorStop(1, 'rgba(57,17,23,.78)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
      glow(g, W / 2, H * .45, Math.min(W, H) * .6, '#f4dba8', .14);
      /* rose petals falling and turning */
      const P = petal(), n = api.mobile ? 22 : 46;
      for (let j = 0; j < n; j++) { const p = PET[j], y = ((p.y * (H + 80) + t * 22 * p.v) % (H + 80)) - 40, x = p.x * W + Math.sin(t * .6 * p.v + p.p) * 30, s = (api.mobile ? 11 : 15) * p.s, f = Math.cos(t * 1.4 * p.v + p.p);
        g.save(); g.translate(x, y); g.rotate(t * .5 * p.v + p.p); g.scale(f, 1); g.globalAlpha = .85; g.drawImage(P, -s / 2, -s / 2, s, s); g.restore(); }
      motes(api, t, api.mobile ? 20 : 40, '#ffe7b8', 6, .35);
      vignette(api, .45, '30,6,10', .4); grain(api, .04, t);
    };
  }
};
