/* Vintage Wine Label (50th birthday): the invitation is the label of a dark Bordeaux bottle standing in a candlelit
   stone cellar. Thick green-black glass with curved reflections, the wine glowing garnet where the light comes through,
   a neck collar printed "Est." with the birth year, and a band of light that travels round the glass. The label is
   cream laid paper with an engraved vineyard at its foot. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const GRAT = { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' };
/* engraved vineyard: rolling hills hatched in fine lines, rows of vines and a small chateau on the ridge */
const ENG = (() => { const r = rng(4); let d = ''; const W = 400, H = 120;
  for (let k = 0; k < 3; k++) { const y0 = 52 + k * 20, a = 10 - k * 2; for (let x = 0; x <= W; x += 3) { const y = y0 + Math.sin(x / W * 6.3 * (1 + k * .3) + k) * a; const L = 4 + k * 3; d += `M${x} ${y.toFixed(1)}l${(L * .4).toFixed(1)} ${L}`; } }
  for (let row = 0; row < 7; row++) { const y = 82 + row * 5.5; for (let x = 10 + row * 6; x < W - 10; x += 9 + row) d += `M${x} ${y}v-${(2 + row * .5).toFixed(1)}m-2 1h4`; }
  d += 'M250 46v-14h8l4-6 4 6h8v14M262 46v-6h4v6M240 46h50M236 26l6-6 6 6';
  for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI; d += `M330 30l${(Math.cos(a) * 26).toFixed(1)} ${(Math.sin(a) * 26).toFixed(1)}`; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='xMidYMax meet'><path d='${d}' fill='none' stroke='%236a1426' stroke-width='.7' stroke-linecap='round'/></svg>`).replace(/%2523/g, '%23')}")`; })();

export default {
  name: 'Vintage Wine Label', theme: '#120c0a',
  fn: "'IM Fell English SC',Georgia,serif", ft: "'IM Fell English',Georgia,serif",
  vcol: ['#0d0a09', '#1f1613', '#6a1426'],
  demo: { groom: { name: 'Yusuf Rahman', short: 'Yusuf', parents: 'turns fifty' }, solo: true, event: { label: '50th Birthday' },
    intro: { line1: 'Alhamdulillah for fifty years', line2: 'Join us to celebrate the birthday of' }, closing: { english: 'Your company is the best gift.' }, blessing: GRAT },
  css: `@import url('https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=IM+Fell+English:ital@0;1&display=swap');
body.x-vintage-wine-label{--bg:#120c0a;--ink:#2a1a14;--soft:#5e443a;--name:#6a1426;--acc:#8a6a2a;--door:#f1e6cf;--seal:#6a1426;--seal2:#a8283e;--sealInk:#f1e6cf;--uiSoft:#efe2c8;
 --mk:linear-gradient(160deg,#6a1426,#a8283e 40%,#6a1426 70%,#c9a24f)}
body.x-vintage-wine-label #card{width:min(80vw,440px);filter:drop-shadow(0 4px 6px rgba(0,0,0,.45))}
body.x-vintage-wine-label #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:${grainCSS(.22, .9)},repeating-linear-gradient(0deg,rgba(120,90,50,.06) 0 1px,transparent 1px 4px),linear-gradient(90deg,rgba(60,30,10,.18),transparent 12%,transparent 88%,rgba(60,30,10,.22)),#efe3c9}
body.x-vintage-wine-label #card:after{content:"";position:absolute;inset:12px;pointer-events:none;border:3px double #6a1426;background:${ENG} 50% 100%/92% auto no-repeat;opacity:.9}
body.x-vintage-wine-label .sc{padding-bottom:15cqh}
body.x-vintage-wine-label .nm{font-family:'IM Fell English SC',serif;letter-spacing:.04em;line-height:1.05}
body.x-vintage-wine-label .amp{font-family:'IM Fell English',serif;font-style:italic;color:var(--acc)}
body.x-vintage-wine-label .k{font-family:'IM Fell English SC',serif;letter-spacing:.3em;color:#6a1426}
body.x-vintage-wine-label .day,body.x-vintage-wine-label .tm,body.x-vintage-wine-label .vn{font-family:'IM Fell English SC',serif;color:#6a1426}
body.x-vintage-wine-label .rule{height:7px;background:linear-gradient(#6a1426,#6a1426) 50% 0/100% 1px no-repeat,linear-gradient(#6a1426,#6a1426) 50% 100%/100% 1px no-repeat}
body.x-vintage-wine-label .door{background:${grainCSS(.22, .9)},#efe3c9;box-shadow:inset 0 0 0 12px #efe3c9,inset 0 0 0 15px #6a1426}
body.x-vintage-wine-label .btn{background:rgba(241,230,207,.95);color:#2a1a14}body.x-vintage-wine-label .btn.solid{background:#6a1426;border-color:#6a1426;color:#f1e6cf}`,

  draw(api) {
    let F = 0; document.fonts.load("20px 'IM Fell English SC'").then(() => { F = 1; }, () => {});
    /* the cellar wall: rough limestone blocks, out of focus */
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .25), n = noise(31); const c = field(w, h, (x, y) => { const X = x * w / h, bx = (X * 3 + (Math.floor(y * 5) % 2) * .5) % 1, by = (y * 5) % 1, j = Math.min(bx, 1 - bx, by * .6, (1 - by) * .6), m = fbm(n, X * 6, y * 6, 4), k = (.5 + m * .5) * (.45 + .55 * smooth(0, .05, j));
      return [70 * k, 56 * k, 44 * k]; }); const [o, q] = canvas(w, h); q.filter = 'blur(2px)'; q.drawImage(c, 0, 0); return o; });
    /* the bottle body in screen space, made once per size: glass, wine, reflections */
    const bottle = () => cached(api, 'btl', () => { const W = api.W, H = api.H, C = api.CR, bw = Math.min(W * .96, C.w * 1.55), cx = C.x + C.w / 2, x0 = cx - bw / 2, sh = C.y + C.h * .04, nw = bw * .3, nTop = -10, nBot = sh - Math.min(C.y * .5, bw * .25);
      const [c, q] = canvas(W, H), P = new Path2D(); P.moveTo(cx - nw / 2, nTop); P.lineTo(cx - nw / 2, nBot); P.bezierCurveTo(cx - nw / 2, sh - (sh - nBot) * .3, x0, sh - (sh - nBot) * .35, x0, sh + 20); P.lineTo(x0, H + 20); P.lineTo(x0 + bw, H + 20); P.lineTo(x0 + bw, sh + 20);
      P.bezierCurveTo(x0 + bw, sh - (sh - nBot) * .35, cx + nw / 2, sh - (sh - nBot) * .3, cx + nw / 2, nBot); P.lineTo(cx + nw / 2, nTop); P.closePath();
      q.save(); q.shadowColor = 'rgba(0,0,0,.7)'; q.shadowBlur = 40; q.shadowOffsetX = 10; q.fillStyle = '#0a120c'; q.fill(P); q.restore();
      q.save(); q.clip(P); const gl = q.createLinearGradient(x0, 0, x0 + bw, 0); [[0, '#020403'], [.08, '#0d1a12'], [.2, '#1c2a1a'], [.5, '#0b130d'], [.8, '#14201a'], [.93, '#060a07'], [1, '#010201']].forEach(([o, col]) => gl.addColorStop(o, col)); q.fillStyle = gl; q.fillRect(0, 0, W, H);
      /* the wine behind the glass, lit garnet towards the candle side */
      const wn = q.createRadialGradient(x0 + bw * .75, sh + (H - sh) * .4, 10, x0 + bw * .75, sh + (H - sh) * .4, bw * .7); wn.addColorStop(0, 'rgba(150,20,40,.55)'); wn.addColorStop(1, 'rgba(60,0,15,0)'); q.fillStyle = wn; q.fillRect(0, nBot, W, H);
      const ng = q.createLinearGradient(cx - nw / 2, 0, cx + nw / 2, 0); ng.addColorStop(0, '#020403'); ng.addColorStop(.3, '#1e2c1e'); ng.addColorStop(.5, '#0a120c'); ng.addColorStop(1, '#020403'); q.fillStyle = ng; q.fillRect(cx - nw / 2, nTop, nw, nBot - nTop);
      /* fixed reflections: a window strip on the left, a soft one on the right, following the shoulder */
      q.globalCompositeOperation = 'screen'; for (const [f, a, wd] of [[.16, .55, .035], [.84, .2, .06]]) { const hx = x0 + bw * f, s = q.createLinearGradient(hx - bw * wd, 0, hx + bw * wd, 0); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, `rgba(230,240,225,${a})`); s.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = s; q.fillRect(hx - bw * wd, sh - (sh - nBot) * .1, bw * wd * 2, H); }
      const ns = q.createLinearGradient(cx - nw * .35, 0, cx - nw * .15, 0); ns.addColorStop(0, 'rgba(255,255,255,0)'); ns.addColorStop(.5, 'rgba(230,240,225,.45)'); ns.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = ns; q.fillRect(cx - nw * .4, nTop, nw * .3, nBot - nTop + 10);
      q.restore(); return { c, P, x0, bw, cx, nw, nTop, nBot, sh }; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), M = Math.max(W, H);
      g.drawImage(wall(), 0, 0, W, H);
      const fl = .9 + .07 * Math.sin(t * 6.3) + .04 * Math.sin(t * 11.7);
      glow(g, W * .92, H * .55, M * .6 * fl, '#ff9a48', .3, 'soft-light'); glow(g, W * .92, H * .6, M * .25 * fl, '#ffb468', .16);
      /* bokeh: candle flames far back in the cellar */
      const r = rng(8); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 14; i++) { const x = r() * W, y = H * (.15 + r() * .7), s = 8 + r() * 22, a = (.06 + r() * .08) * (.8 + .2 * Math.sin(t * (2 + r() * 3) + i)); const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(255,190,110,${a})`); q.addColorStop(.85, `rgba(255,170,90,${a * .7})`); q.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.restore();
      const B = bottle(); g.drawImage(B.c, 0, 0);
      /* a band of light travels round the glass */
      const ph = (t * .07) % 1.4 - .2, hx = B.x0 + B.bw * ph; g.save(); g.clip(B.P); g.globalCompositeOperation = 'screen'; const sw = B.bw * .06, s = g.createLinearGradient(hx - sw, 0, hx + sw, 0); s.addColorStop(0, 'rgba(255,240,210,0)'); s.addColorStop(.5, 'rgba(255,230,190,.22)'); s.addColorStop(1, 'rgba(255,240,210,0)'); g.fillStyle = s; g.fillRect(hx - sw, 0, sw * 2, H);
      glow(g, B.x0 + B.bw * .88, H * .6, B.bw * .3 * fl, '#c0283e', .2, 'screen'); g.restore();
      /* the capsule over the cork and the neck collar with the vintage */
      const ny = Math.max(0, B.nTop), cap = Math.min(28, (B.nBot - ny) * .35), cg = g.createLinearGradient(B.cx - B.nw / 2, 0, B.cx + B.nw / 2, 0); cg.addColorStop(0, '#2a050c'); cg.addColorStop(.3, '#8a1a2e'); cg.addColorStop(.45, '#c8505e'); cg.addColorStop(.6, '#6a1426'); cg.addColorStop(1, '#1a0308'); g.fillStyle = cg; g.fillRect(B.cx - B.nw / 2 - 1, ny, B.nw + 2, cap);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(B.cx - B.nw / 2 - 1, ny + cap - 2, B.nw + 2, 2);
      const lp = smooth(0, 1, prog(api, u, 'couple', .3, 1.5)), ch = Math.min(B.nBot - ny - cap - 4, 34);
      if (ch > 10) { const cy2 = ny + cap + (B.nBot - ny - cap - ch) * .5, yr = (+(String(api.G('event.date', '2027-01-15')).slice(0, 4)) || 2027) - 50;
        g.save(); g.globalAlpha = .35 + .65 * lp; g.fillStyle = '#efe3c9'; g.fillRect(B.cx - B.nw / 2 - 2, cy2, B.nw + 4, ch); g.fillStyle = 'rgba(60,30,10,.25)'; g.fillRect(B.cx - B.nw / 2 - 2, cy2, B.nw * .18, ch); g.fillRect(B.cx + B.nw * .32, cy2, B.nw * .2, ch);
        g.strokeStyle = '#6a1426'; g.lineWidth = 1; g.strokeRect(B.cx - B.nw / 2 + 2, cy2 + 3, B.nw - 4, ch - 6); g.fillStyle = '#6a1426'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${Math.round(Math.min(ch * .5, B.nw * .17))}px 'IM Fell English SC',serif`; g.fillText('Est. ' + yr, B.cx, cy2 + ch / 2 + 1); g.restore(); }
      /* the cork, lying on the table beside the bottle on wide screens */
      const side = B.x0; if (side > 120) { const kx = B.x0 * .45, ky = H * .78, kw = Math.min(side * .35, 80), kh = kw * .45; g.save(); g.translate(kx, ky); g.rotate(-.25); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
        const kg = g.createLinearGradient(0, -kh / 2, 0, kh / 2); kg.addColorStop(0, '#d9b582'); kg.addColorStop(.5, '#b8905a'); kg.addColorStop(1, '#7a5a34'); g.fillStyle = kg; rr(g, -kw / 2, -kh / 2, kw, kh, 3); g.fill(); g.shadowColor = 'transparent';
        const rk = rng(3); g.fillStyle = 'rgba(70,45,20,.45)'; for (let i = 0; i < 40; i++) g.fillRect(-kw / 2 + rk() * kw, -kh / 2 + rk() * kh, 1.5, 1); g.fillStyle = '#5a0f1e'; g.beginPath(); g.ellipse(kw / 2, 0, kh * .12, kh / 2, 0, 0, TAU); g.fill(); g.restore(); }
      vignette(api, .6, '0,0,0', .35); grain(api, .06, t);
    };
  }
};
