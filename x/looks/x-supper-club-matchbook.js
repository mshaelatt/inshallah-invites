/* Supper Club Matchbook (30th birthday dinner): a dark walnut table by candlelight. The invitation is the menu inside
   an oxblood matchbook: its cover with gold foil folds open, a row of paper matches stands behind it and the striker
   strip sits beneath. A loose match on the table strikes into flame as the card opens, burns down slowly and goes out
   in a curl of smoke, while a candle in a glass holder flickers through the evening. */
import { TAU, rng, noise, fbm, cached, canvas, lowres, wood, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const GRAT = { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' };
const OX = '#5e1620';

export default {
  name: 'Supper Club Matchbook', theme: '#1a0f0c',
  fn: "'Bodoni Moda',Didot,Georgia,serif", ft: "'Jost','Helvetica Neue',Arial,sans-serif",
  vcol: ['#140b09', '#2a1612', '#7a2a30'],
  demo: { groom: { name: 'Zayd Yusuf', short: 'Zayd', parents: 'turns thirty' }, solo: true, event: { label: 'Birthday dinner' },
    intro: { line1: 'Alhamdulillah for another year', line2: 'Join us for dinner to celebrate the birthday of' }, closing: { english: 'Your company is the best gift.' }, blessing: GRAT },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,600;1,6..96,500&family=Jost:ital,wght@0,400;0,500;1,400&display=swap');
body.x-supper-club-matchbook{--bg:#1a0f0c;--ink:#3a1418;--soft:#6e4a44;--name:${OX};--acc:#a8823c;--door:${OX};--seal:#b8913f;--seal2:#f1d58a;--sealInk:#3a1418;--uiSoft:#f3e6d0;
 --mk:linear-gradient(160deg,#8a6a2a,#f1d58a 40%,#a8823c 60%,#f6e2a6)}
body.x-supper-club-matchbook #card{filter:drop-shadow(0 26px 40px rgba(0,0,0,.65)) drop-shadow(0 3px 5px rgba(0,0,0,.4))}
body.x-supper-club-matchbook #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${grainCSS(.16, 1)},linear-gradient(175deg,#f8f0e0,#efe2c8)}
body.x-supper-club-matchbook #card:after{content:"";position:absolute;inset:14px;pointer-events:none;border:1px solid #a8823c;box-shadow:inset 0 0 0 4px #f4ead6,inset 0 0 0 5px rgba(168,130,60,.7)}
body.x-supper-club-matchbook .nm{font-family:'Bodoni Moda',serif;font-style:italic;font-weight:500;line-height:1.02}
body.x-supper-club-matchbook .amp{font-family:'Bodoni Moda',serif;color:var(--acc)}
body.x-supper-club-matchbook .k{font-family:'Jost',sans-serif;font-weight:500;letter-spacing:.42em;color:#a8823c}
body.x-supper-club-matchbook .day,body.x-supper-club-matchbook .tm,body.x-supper-club-matchbook .vn{font-family:'Bodoni Moda',serif;font-weight:600;color:${OX}}
body.x-supper-club-matchbook .rule{height:1px;background:#a8823c;box-shadow:0 3px 0 rgba(168,130,60,.5)}
body.x-supper-club-matchbook .door{background:${grainCSS(.25, .9)},radial-gradient(120% 80% at 50% 30%,#7a1f2a,${OX} 60%,#45101a);box-shadow:inset 0 0 0 10px ${OX},inset 0 0 0 11px #c9a24f,inset 0 0 0 15px ${OX},inset 0 0 0 16px rgba(201,162,79,.6),0 18px 36px rgba(0,0,0,.5)}
body.x-supper-club-matchbook .door.l{border-radius:4px 0 0 4px}body.x-supper-club-matchbook .door.r{border-radius:0 4px 4px 0}
body.x-supper-club-matchbook #cardHint{color:#f1d58a}
body.x-supper-club-matchbook .btn{background:rgba(248,240,224,.95);color:#3a1418}body.x-supper-club-matchbook .btn.solid{background:${OX};border-color:${OX};color:#f8f0e0}`,

  draw(api) {
    const table = () => cached(api, 'tbl', () => { const [w, h] = lowres(api, .5); return wood(w, h, ['#3a2216', '#160c07'], 23); });
    const grit = () => cached(api, 'grit', () => { const [c, q] = canvas(128, 32), r = rng(2); q.fillStyle = '#4a3428'; q.fillRect(0, 0, 128, 32); for (let i = 0; i < 900; i++) { const v = 40 + r() * 70; q.fillStyle = `rgb(${v + 20},${v},${v - 10})`; q.fillRect(r() * 128, r() * 32, 1.2, 1.2); } return c; });
    /* one paper match: card stem, rounded head with a little gloss */
    const match = (g, x, y, w, h, head = '#7a1a14', burnt = 0) => { g.fillStyle = '#efe4cc'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = 'rgba(90,60,30,.25)'; g.fillRect(x + w * .2, y, w * .3, h);
      if (burnt) { g.fillStyle = '#1a1310'; g.fillRect(x - w / 2, y - 1, w, h * burnt); }
      const hg = g.createRadialGradient(x - w * .2, y - w * .3, 0, x, y, w * 1.1); hg.addColorStop(0, burnt ? '#2a2420' : '#c0463a'); hg.addColorStop(1, burnt ? '#0c0a09' : head); g.fillStyle = hg; g.beginPath(); g.ellipse(x, y, w * .72, w * 1.05, 0, 0, TAU); g.fill(); };
    /* a flame: hot core, orange body, blue root, flickering */
    const flame = (g, x, y, s, t, a = 1) => { if (a <= 0) return; const f = 1 + Math.sin(t * 17) * .06 + Math.sin(t * 9.3) * .05, lean = Math.sin(t * 2.3) * .08; g.save(); g.translate(x, y); g.rotate(lean); g.scale(a, a * f); g.globalCompositeOperation = 'lighter';
      const body = g.createRadialGradient(0, -s * .5, s * .05, 0, -s * .4, s * .9); body.addColorStop(0, 'rgba(255,250,220,1)'); body.addColorStop(.3, 'rgba(255,190,80,.9)'); body.addColorStop(.7, 'rgba(230,90,20,.4)'); body.addColorStop(1, 'rgba(200,40,0,0)');
      g.fillStyle = body; g.beginPath(); g.moveTo(0, -s * 1.5); g.bezierCurveTo(s * .45, -s * .7, s * .4, 0, 0, s * .1); g.bezierCurveTo(-s * .4, 0, -s * .45, -s * .7, 0, -s * 1.5); g.fill();
      g.fillStyle = 'rgba(80,120,255,.45)'; g.beginPath(); g.ellipse(0, -s * .05, s * .16, s * .12, 0, 0, TAU); g.fill(); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 150, M = Math.max(W, H);
      g.drawImage(table(), 0, 0, W, H);
      const fl = .9 + .06 * Math.sin(t * 7) + .04 * Math.sin(t * 13.1);
      /* candle in a glass holder, and its warm light on the table */
      const kx = wide ? C.x + C.w + side * .5 : W - 26, ky = wide ? C.y + C.h * .7 : C.y - 10, ks = wide ? Math.min(side * .28, 70) : 20;
      glow(g, kx, ky - ks, M * .7 * fl, '#ff9a40', .28, 'soft-light'); glow(g, kx, ky - ks, M * .35 * fl, '#ffb060', .14);
      if (wide) { g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 6; const gl = g.createLinearGradient(kx - ks, 0, kx + ks, 0); gl.addColorStop(0, 'rgba(255,220,180,.25)'); gl.addColorStop(.2, 'rgba(255,240,220,.08)'); gl.addColorStop(.75, 'rgba(255,240,220,.04)'); gl.addColorStop(.85, 'rgba(255,230,200,.3)'); gl.addColorStop(1, 'rgba(255,220,180,.1)');
        g.fillStyle = gl; rr(g, kx - ks, ky - ks * 1.6, ks * 2, ks * 1.8, ks * .2); g.fill(); g.restore(); g.fillStyle = '#efe6d6'; g.fillRect(kx - ks * .8, ky - ks * .9, ks * 1.6, ks * 1.05); g.fillStyle = 'rgba(255,200,120,.5)'; g.beginPath(); g.ellipse(kx, ky - ks * .9, ks * .8, ks * .14, 0, 0, TAU); g.fill();
        g.strokeStyle = '#222'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(kx, ky - ks * .9); g.lineTo(kx, ky - ks * 1.08); g.stroke(); flame(g, kx, ky - ks * 1.06, ks * .3, t); }
      else flame(g, kx, ky, ks * .5, t, .9);
      /* the matchbook: a row of matches standing behind the menu, and the cover's fold with the striker below it */
      const op = smooth(0, 1, prog(api, u, 'open', 0, 1.6)), mw = Math.max(6, Math.min(C.w * .028, 13)), mh = Math.min(C.y * .9 + C.h * .1, C.h * .25), nM = Math.floor(C.w * .86 / (mw * 1.8));
      for (let i = 0; i < nM; i++) { const x = C.x + C.w * .07 + (i + .5) * (C.w * .86 / nM), up = (1 - op) * mh * .6 + Math.sin(i * 2.1) * 2; if (i === 3 && raw > ((api.seg('open') || api.seg('invite')) ? (api.seg('open') || api.seg('invite')).a : 0) + .3) continue; match(g, x, C.y - mh * .45 + up, mw, mh); }
      const sy = C.y + C.h - 6, sh = Math.min(Math.max(22, (H - C.y - C.h) * .55), 48);
      g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 5; const cg = g.createLinearGradient(0, sy, 0, sy + sh); cg.addColorStop(0, '#4a111a'); cg.addColorStop(.3, OX); cg.addColorStop(1, '#3a0c14'); g.fillStyle = cg; g.fillRect(C.x - 4, sy, C.w + 8, sh); g.restore();
      g.drawImage(grit(), C.x + C.w * .08, sy + sh * .22, C.w * .84, sh * .45); g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeRect(C.x + C.w * .08, sy + sh * .22, C.w * .84, sh * .45);
      g.strokeStyle = '#c9a24f'; g.lineWidth = 1; g.strokeRect(C.x + 4, sy + 4, C.w - 8, sh - 8);
      const stp = g.createLinearGradient(0, sy + sh * .75, 0, sy + sh * .85); stp.addColorStop(0, '#f6f6f6'); stp.addColorStop(1, '#7c7c7c'); g.fillStyle = stp; g.fillRect(C.x + C.w / 2 - 14, sy + sh * .74, 28, 3);
      /* the loose match: lies on the table, strikes at the opening, burns down over the next parts and goes out */
      const os = (api.seg('open') || api.seg('invite')), d = os ? raw - os.a - .4 : -1, LW = wide ? Math.min(side * .5, 120) : Math.min(C.w * .4, 110), lx = wide ? C.x - side * .55 : C.x + 10, ly = wide ? C.y + C.h * .35 : Math.min(H - 8, sy + sh + 14);
      const burn = Math.min(.92, Math.max(0, d / 14)), lit = d > 0 && d < 12.9 ? smooth(0, .15, d) : 0, out = d >= 12.9 ? d - 12.9 : -1;
      g.save(); g.translate(lx, ly); g.rotate(wide ? -.5 : -.08); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
      const bl = LW * .7 * burn; g.fillStyle = '#efe4cc'; g.fillRect(bl, -mw / 2, LW - bl, mw); g.shadowColor = 'transparent';
      if (bl > 0) { const ch = g.createLinearGradient(bl - 6, 0, bl + 10, 0); ch.addColorStop(0, '#120c0a'); ch.addColorStop(.6, '#3a2418'); ch.addColorStop(1, 'rgba(239,228,204,0)'); g.fillStyle = ch; g.fillRect(bl - 2, -mw / 2, 12, mw); g.strokeStyle = '#1a120e'; g.lineWidth = mw * .75; g.beginPath(); g.moveTo(0, 0); for (let k = 0; k <= 8; k++) g.lineTo(bl * k / 8, Math.sin(k * 1.7) * mw * .15); g.stroke(); }
      const hg = g.createRadialGradient(-mw * .2, -mw * .2, 0, 0, 0, mw); hg.addColorStop(0, d > 0 ? '#2a2420' : '#c0463a'); hg.addColorStop(1, d > 0 ? '#0c0a09' : '#7a1a14'); g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, mw * 1.1, mw * .72, 0, 0, TAU); g.fill();
      g.restore();
      if (lit > 0) { const fx = lx + Math.cos(wide ? -.5 : -.08) * bl, fy = ly + Math.sin(wide ? -.5 : -.08) * bl, flash = d < .25 ? 1.8 - d * 3 : 1; glow(g, fx, fy, LW * 1.4, '#ffb060', .25 * lit * flash); flame(g, fx, fy, mw * 2.4 * flash, t, lit); }
      if (out > 0 && out < 6) { g.save(); const fx = lx + Math.cos(wide ? -.5 : -.08) * bl, fy = ly + Math.sin(wide ? -.5 : -.08) * bl; for (let k = 0; k < 3; k++) { const a = (1 - out / 6) * .3; g.strokeStyle = `rgba(210,200,190,${a})`; g.lineWidth = 2 + k; g.beginPath(); g.moveTo(fx, fy);
        for (let j = 1; j < 14; j++) g.lineTo(fx + Math.sin(j * .6 + t * 1.3 + k) * j * 1.8, fy - j * 6 * (1 + out * .3)); g.stroke(); } g.restore(); }
      vignette(api, .65, '6,2,0', .3); grain(api, .06, t);
    };
  }
};
