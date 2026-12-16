/* Banana Leaf Feast (Onam sadhya): seen from above, a fresh banana leaf on an old teak table, sprinkled with water.
   Through the invitation the sadhya is served on it dish by dish: salt and banana chips, pickles, a small banana,
   thoran and avial, a pappadam, rice with sambar poured over, and payasam in a steel cup at the end. */
import { TAU, rng, noise, fbm, field, cached, canvas, wood, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

/* a sprite drawn once with its own soft shadow baked in: fn(q, s) draws centred at 0,0 in a box about s wide */
const sprite = (api, key, s, fn, sh = .3) => cached(api, key + ':' + Math.round(s), () => {
  const [c, q] = canvas(s * 1.9, s * 1.9); q.translate(c.width / 2, c.height / 2);
  q.shadowColor = `rgba(20,30,5,${sh})`; q.shadowBlur = s * .09; q.shadowOffsetX = s * .03; q.shadowOffsetY = s * .05; fn(q, s); return c; });

const DISH = {
  /* a steel tumbler of water, seen from above: rolled rim, the water inside catching the window */
  tumbler(q, s) { const r = s * .34, g = q.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r);
    g.addColorStop(0, '#f4f6f6'); g.addColorStop(.5, '#a9b0b3'); g.addColorStop(.8, '#eef1f2'); g.addColorStop(1, '#6e767a');
    q.fillStyle = g; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    const w = q.createRadialGradient(r * .2, r * .2, 0, 0, 0, r * .82); w.addColorStop(0, '#c9d3d6'); w.addColorStop(.7, '#8f9a9e'); w.addColorStop(1, '#5f686c');
    q.fillStyle = w; q.beginPath(); q.arc(0, 0, r * .82, 0, TAU); q.fill();
    q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.ellipse(-r * .3, -r * .38, r * .22, r * .07, -.6, 0, TAU); q.fill();
    q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 1.2; q.beginPath(); q.arc(0, 0, r * .9, Math.PI * 1.05, Math.PI * 1.6); q.stroke(); },
  salt(q, s) { const r = rng(4); q.fillStyle = '#f7f5ee'; q.beginPath(); q.ellipse(0, 0, s * .12, s * .09, .3, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s * .13; q.fillStyle = r() < .5 ? '#ffffff' : '#d9d6cc'; q.fillRect(Math.cos(a) * d, Math.sin(a) * d * .8, 1.4, 1.4); } },
  chips(q, s) { const r = rng(9); for (let i = 0; i < 13; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s * .26, x = Math.cos(a) * d, y = Math.sin(a) * d * .8, rr = s * (.075 + r() * .03);
    const g = q.createRadialGradient(x - rr * .3, y - rr * .3, 0, x, y, rr); g.addColorStop(0, '#fbe27a'); g.addColorStop(.75, '#e8b730'); g.addColorStop(1, '#a8711a');
    q.fillStyle = g; q.beginPath(); q.ellipse(x, y, rr, rr * (.8 + r() * .2), r() * 3, 0, TAU); q.fill();
    q.save(); q.shadowColor = 'transparent'; q.fillStyle = 'rgba(150,95,20,.35)'; for (let k = 0; k < 4; k++) { q.beginPath(); q.arc(x + (r() - .5) * rr, y + (r() - .5) * rr, rr * .1, 0, TAU); q.fill(); } q.restore(); } },
  pickle(q, s) { const r = rng(17); q.fillStyle = 'rgba(150,30,10,.55)'; q.beginPath(); q.ellipse(0, 0, s * .2, s * .14, .4, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 9; i++) { const x = (r() - .5) * s * .26, y = (r() - .5) * s * .17, w = s * (.05 + r() * .04), h = w * (.6 + r() * .4);
      const g = q.createLinearGradient(x - w, y - h, x + w, y + h); g.addColorStop(0, '#e2552a'); g.addColorStop(1, '#8a1c0c');
      q.fillStyle = g; q.save(); q.translate(x, y); q.rotate(r() * 3); q.beginPath(); q.roundRect(-w, -h, w * 2, h * 2, w * .5); q.fill();
      q.fillStyle = r() < .5 ? '#f3e2b0' : '#c9b06a'; q.fillRect(-w * .9, -h * .2, w * .6, h * .5); q.restore(); }
    q.fillStyle = 'rgba(255,240,200,.55)'; q.beginPath(); q.ellipse(-s * .05, -s * .05, s * .05, s * .015, -.5, 0, TAU); q.fill();
    for (let i = 0; i < 18; i++) { q.fillStyle = '#2a1006'; q.fillRect((r() - .5) * s * .3, (r() - .5) * s * .2, 1.6, 1.6); } },
  banana(q, s) { q.save(); q.rotate(-.35); const L = s * .42, g = q.createLinearGradient(0, -s * .08, 0, s * .08);
    g.addColorStop(0, '#fff1a0'); g.addColorStop(.45, '#f2cf3c'); g.addColorStop(1, '#b98a14');
    q.fillStyle = g; q.beginPath(); q.moveTo(-L, 0); q.quadraticCurveTo(0, -s * .2, L, -s * .02); q.quadraticCurveTo(L * .9, s * .06, L * .7, s * .05); q.quadraticCurveTo(0, -s * .02, -L * .85, s * .07); q.closePath(); q.fill();
    q.shadowColor = 'transparent'; q.fillStyle = '#3b2a12'; q.beginPath(); q.ellipse(-L * .96, s * .035, s * .025, s * .035, .4, 0, TAU); q.fill();
    q.fillStyle = '#6b5420'; q.beginPath(); q.roundRect(L - s * .02, -s * .045, s * .06, s * .04, 2); q.fill();
    q.strokeStyle = 'rgba(140,100,20,.35)'; q.lineWidth = 1; q.beginPath(); q.moveTo(-L * .8, s * .03); q.quadraticCurveTo(0, -s * .1, L * .85, -s * .01); q.stroke();
    q.fillStyle = 'rgba(90,60,10,.45)'; const r = rng(3); for (let i = 0; i < 9; i++) { q.beginPath(); q.arc((r() - .5) * L * 1.4, -s * .03 + (r() - .5) * s * .05, 1 + r() * 1.5, 0, TAU); q.fill(); } q.restore(); },
  /* thoran: cabbage and grated coconut, bright with turmeric and curry leaves */
  thoran(q, s) { const r = rng(23); q.fillStyle = '#d9cf7a'; q.beginPath(); q.ellipse(0, 0, s * .22, s * .15, -.2, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 260; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s * .21; const col = ['#f3ecc8', '#e6d87a', '#c8c860', '#9bb54a', '#fffbe8'][Math.floor(r() * 5)];
      q.fillStyle = col; q.save(); q.translate(Math.cos(a) * d, Math.sin(a) * d * .7); q.rotate(r() * 3); q.fillRect(-2, -.7, 4 + r() * 3, 1.4); q.restore(); }
    for (let i = 0; i < 5; i++) { q.fillStyle = '#2f5a1c'; q.save(); q.translate((r() - .5) * s * .3, (r() - .5) * s * .18); q.rotate(r() * 3); q.beginPath(); q.ellipse(0, 0, s * .03, s * .012, 0, 0, TAU); q.fill(); q.restore(); }
    for (let i = 0; i < 10; i++) { q.fillStyle = '#1a1208'; q.beginPath(); q.arc((r() - .5) * s * .32, (r() - .5) * s * .2, 1.3, 0, TAU); q.fill(); } },
  /* avial: long-cut vegetables in a thick coconut and curd sauce */
  avial(q, s) { const r = rng(31); q.fillStyle = '#efe6c4'; q.beginPath(); q.ellipse(0, 0, s * .23, s * .16, .3, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 26; i++) { const col = ['#f0a830', '#7da43a', '#e9e2c2', '#c96a1e', '#9a7a3a', '#5f8f2e'][Math.floor(r() * 6)], x = (r() - .5) * s * .34, y = (r() - .5) * s * .22, l = s * (.05 + r() * .06);
      q.save(); q.translate(x, y); q.rotate(r() * 3); q.fillStyle = col; q.beginPath(); q.roundRect(-l, -s * .012, l * 2, s * .024, 2); q.fill(); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(-l * .8, -s * .01, l * 1.4, 1); q.restore(); }
    q.fillStyle = 'rgba(245,238,210,.55)'; for (let i = 0; i < 6; i++) { q.beginPath(); q.ellipse((r() - .5) * s * .3, (r() - .5) * s * .2, s * .04, s * .02, r() * 3, 0, TAU); q.fill(); } },
  /* pappadam: a blistered disc, crisp and pale gold */
  pappadam(q, s) { const r = rng(41), R = s * .36; q.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, k = R * (1 + (r() - .5) * .035); q.lineTo(Math.cos(a) * k, Math.sin(a) * k); } q.closePath();
    const g = q.createRadialGradient(-R * .2, -R * .2, 0, 0, 0, R); g.addColorStop(0, '#fbf0c8'); g.addColorStop(.8, '#efdca0'); g.addColorStop(1, '#d9b870'); q.fillStyle = g; q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 90; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * .92, x = Math.cos(a) * d, y = Math.sin(a) * d, b = R * (.02 + Math.pow(r(), 2) * .07);
      q.fillStyle = 'rgba(190,150,70,.35)'; q.beginPath(); q.ellipse(x + b * .25, y + b * .3, b, b * .8, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,252,236,.8)'; q.beginPath(); q.ellipse(x - b * .2, y - b * .25, b * .6, b * .45, 0, 0, TAU); q.fill(); }
    for (let i = 0; i < 40; i++) { q.fillStyle = 'rgba(60,40,10,.4)'; q.fillRect((r() - .5) * R * 1.6, (r() - .5) * R * 1.6, 1, 1); } },
  /* rice: a mound of red matta grains with sambar poured over one side (the pour grows with k) */
  rice(q, s, k = 0) { const r = rng(53), R = s * .3; q.fillStyle = '#e6d2bc'; q.beginPath(); q.ellipse(0, 0, R, R * .82, 0, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    for (let i = 0; i < 520; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * .97, x = Math.cos(a) * d, y = Math.sin(a) * d * .82, l = s * .022, sh = .82 + (1 - d / R) * .18 - (x + y) / R * .06;
      q.save(); q.translate(x, y); q.rotate(r() * 3); q.fillStyle = `rgb(${236 * sh | 0},${214 * sh | 0},${196 * sh | 0})`; q.beginPath(); q.ellipse(0, 0, l, l * .42, 0, 0, TAU); q.fill();
      if (r() < .35) { q.fillStyle = 'rgba(170,70,50,.55)'; q.beginPath(); q.ellipse(l * .3, 0, l * .5, l * .2, 0, 0, TAU); q.fill(); } q.restore(); }
    if (k > 0) { q.save(); q.globalAlpha = Math.min(1, k * 1.3); const g = q.createRadialGradient(R * .25, R * .1, 0, R * .25, R * .1, R * (.4 + .5 * k)); g.addColorStop(0, '#b8501a'); g.addColorStop(.7, '#c9661f'); g.addColorStop(1, 'rgba(200,110,40,0)');
      q.fillStyle = g; q.beginPath(); q.ellipse(R * .25, R * .12, R * (.35 + .55 * k), R * (.3 + .45 * k), .3, 0, TAU); q.fill();
      q.fillStyle = 'rgba(255,220,170,.5)'; q.beginPath(); q.ellipse(R * .1, 0, R * .16 * k, R * .04, -.4, 0, TAU); q.fill();
      for (let i = 0; i < 9 * k; i++) { q.fillStyle = ['#e8c27a', '#7a4a1a', '#2f5a1c'][i % 3]; q.beginPath(); q.ellipse(R * .25 + (r() - .5) * R * .7 * k, R * .12 + (r() - .5) * R * .5 * k, R * .06, R * .035, r() * 3, 0, TAU); q.fill(); } q.restore(); } },
  /* payasam in a small steel cup, with cashews and raisins in the ghee */
  payasam(q, s) { const r = rng(61), R = s * .27, g = q.createRadialGradient(-R * .3, -R * .3, 0, 0, 0, R); g.addColorStop(0, '#f3f5f5'); g.addColorStop(.6, '#9aa2a6'); g.addColorStop(.85, '#e7eaeb'); g.addColorStop(1, '#5f676b');
    q.fillStyle = g; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.fill(); q.shadowColor = 'transparent';
    const p = q.createRadialGradient(-R * .2, -R * .2, 0, 0, 0, R * .84); p.addColorStop(0, '#d9a868'); p.addColorStop(1, '#a86e32'); q.fillStyle = p; q.beginPath(); q.arc(0, 0, R * .84, 0, TAU); q.fill();
    for (let i = 0; i < 8; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * .6; q.save(); q.translate(Math.cos(a) * d, Math.sin(a) * d); q.rotate(r() * 3); q.fillStyle = '#f3dcae'; q.beginPath(); q.arc(0, 0, R * .1, Math.PI * .1, Math.PI * 1.4); q.lineTo(R * .02, -R * .02); q.fill(); q.restore(); }
    for (let i = 0; i < 6; i++) { q.fillStyle = '#4a2410'; q.beginPath(); q.ellipse((r() - .5) * R, (r() - .5) * R, R * .06, R * .045, r() * 3, 0, TAU); q.fill(); }
    q.fillStyle = 'rgba(255,230,170,.4)'; for (let i = 0; i < 5; i++) { q.beginPath(); q.arc((r() - .5) * R, (r() - .5) * R, R * .05, 0, TAU); q.fill(); }
    q.fillStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.ellipse(-R * .45, -R * .55, R * .2, R * .05, -.7, 0, TAU); q.fill(); }
};
/* what is served when: [part, dish, size, slot] */
const SERVE = [['card', 'tumbler', 1, 0], ['open', 'salt', .6, 1], ['open', 'chips', 1, 2], ['invite', 'pickle', .9, 3], ['couple', 'banana', 1.1, 4], ['date', 'thoran', 1, 5], ['time', 'avial', 1, 6],
  ['venue', 'pappadam', 1.15, 7], ['verse', 'rice', 1.4, 8], ['end', 'payasam', 1, 9]];
/* where each dish sits, from the card's centre in card widths and heights: beside the card on wide screens, above and below it on phones */
const WIDE = [[.78, .36], [-.6, -.42], [-.66, -.2], [-.62, .08], [-.66, .36], [.62, -.4], [.66, -.12], [.64, .16], [-.98, -.05], [.96, .02]];
const TALL = [[.42, -.545], [-.42, -.54], [-.24, -.545], [-.03, -.55], [.22, -.545], [-.42, .585], [-.19, .59], [.05, .595], [.28, .6], [.45, .58]];

export default {
  name: 'Banana Leaf Feast', theme: '#2b1a0e',
  fn: "'Playfair Display',Georgia,serif", ft: "'Lora',Georgia,serif",
  vcol: ['#2b1a0e', '#4a2e18', '#d8b060'],
  demo: { groom: { name: 'The Menon family', short: 'Menons', parents: 'Onam sadhya at home' }, solo: true, event: { label: 'Onam sadhya' },
    bismillah: false, arabic: false, ending: 'Happy Onam', blessing: { show: false },
    intro: { line1: 'Happy Onam', line2: 'Join us for the Onam sadhya with' }, closing: { english: 'Come hungry, and sit down with us on the leaf.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,500&family=Lora:ital,wght@0,400;0,500;1,400&family=Cormorant+SC:wght@600&display=swap');
body.x-banana-leaf-feast{--bg:#2b1a0e;--ink:#33240f;--soft:#6b5532;--name:#5a3c0c;--acc:#a37a22;--door:#fbf5e4;--seal:#3e6b1e;--seal2:#7fae3c;--sealInk:#fbf5e4;--uiSoft:#f3e8cc;
 --mk:linear-gradient(160deg,#8a6420,#e8c56c 40%,#a67c2a 62%,#f0d488)}
body.x-banana-leaf-feast #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${grainCSS(.16, 1.3)},linear-gradient(175deg,#fdf9ee,#f4ecd8);
 box-shadow:inset 0 0 0 9px #fdf9ee,inset 0 0 0 11px #c99a3c,inset 0 0 0 13px #fdf9ee,inset 0 0 0 14px #3e6b1e,0 3px 0 rgba(60,40,10,.18),0 24px 44px rgba(10,20,0,.42)}
body.x-banana-leaf-feast #card:after{content:"";position:absolute;inset:20px;border:1px solid rgba(163,122,34,.35);border-radius:2px;pointer-events:none}
body.x-banana-leaf-feast .door{background:${grainCSS(.16, 1.3)},#fbf5e4;box-shadow:inset 0 0 0 7px #fbf5e4,inset 0 0 0 9px #c99a3c,0 14px 30px rgba(10,20,0,.35)}
body.x-banana-leaf-feast .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.22em;color:#3e6b1e}
body.x-banana-leaf-feast .nm{font-weight:700;color:var(--name)}
body.x-banana-leaf-feast .amp{color:var(--acc);font-style:italic}
body.x-banana-leaf-feast .rule{background:linear-gradient(90deg,transparent,#c99a3c,transparent)}
body.x-banana-leaf-feast .orn{color:#3e6b1e}
body.x-banana-leaf-feast .btn{background:rgba(251,245,228,.94);color:#33240f}body.x-banana-leaf-feast .btn.solid{background:#3e6b1e;border-color:#3e6b1e;color:#fbf5e4}`,

  draw(api) {
    const table = () => cached(api, 'teak', () => { const [w, h] = [Math.ceil(api.W / 2), Math.ceil(api.H / 2)], t = wood(w, h, ['#6a3f1e', '#2e1a0b'], 13, api.W < api.H);
      const q = t.getContext('2d'); q.globalAlpha = .5; q.strokeStyle = 'rgba(0,0,0,.6)'; q.lineWidth = 1; const n = api.W < api.H ? w : h, step = n / 5;
      for (let i = 1; i < 5; i++) { q.beginPath(); if (api.W < api.H) { q.moveTo(i * step, 0); q.lineTo(i * step, h); } else { q.moveTo(0, i * step); q.lineTo(w, i * step); } q.stroke(); } return t; });
    /* the leaf, drawn lying along x: a cut end on the left, the tip on the right, the midrib along the near (lower) edge */
    const leaf = (L, D) => cached(api, 'leaf' + Math.round(L) + 'x' + Math.round(D), () => {
      const pad = D * .12, [c, q] = canvas(L + pad * 2, D + pad * 2), n = noise(8), r = rng(12); q.translate(pad, pad);
      const edge = x => { const tip = smooth(.72, 1, x / L); return D * (.04 + tip * tip * .5) + Math.sin(x * .02) * D * .006; };
      const outline = () => { q.beginPath(); q.moveTo(0, D * .05); for (let x = 0; x <= L; x += 6) q.lineTo(x, edge(x)); q.quadraticCurveTo(L + D * .04, D * .9, L * .96, D * .93);
        for (let x = L * .96; x >= 0; x -= 8) q.lineTo(x, D * .94 + Math.sin(x * .013) * D * .01); q.closePath(); };
      q.save(); q.shadowColor = 'rgba(0,0,0,.5)'; q.shadowBlur = D * .05; q.shadowOffsetY = D * .025; outline(); q.fillStyle = '#3f7a26'; q.fill(); q.restore();
      q.save(); outline(); q.clip();
      const im = q.getImageData(pad, pad, Math.ceil(L), Math.ceil(D)), d = im.data, Lw = Math.ceil(L);
      for (let y = 0; y < D; y++) for (let x = 0; x < Lw; x++) { const i = (y * Lw + x) * 4; if (d[i + 3] < 250) continue;
        const ang = x + (D - y) * .12 + Math.sin(y * .01) * 6, v = Math.abs(Math.sin(ang * .9)), vein = Math.pow(v, 24) * .45 + Math.pow(Math.abs(Math.sin(ang * .18)), 50) * .55,
          m = fbm(n, x * .008, y * .03, 4), k = .8 + m * .34 - (y / D) * .1 + vein * .07;
        d[i] = 58 * k + vein * 14; d[i + 1] = 118 * k + vein * 14; d[i + 2] = 40 * k + vein * 4; }
      q.putImageData(im, pad, pad);
      /* the sheen of a fresh leaf, and a few dry brown streaks along the cut edge */
      const sh = q.createLinearGradient(0, 0, L * .4, D); sh.addColorStop(0, 'rgba(255,255,230,0)'); sh.addColorStop(.45, 'rgba(255,255,230,.16)'); sh.addColorStop(.6, 'rgba(255,255,230,0)'); q.fillStyle = sh; q.fillRect(0, 0, L, D);
      const dry = q.createLinearGradient(0, 0, D * .25, 0); dry.addColorStop(0, 'rgba(120,100,40,.55)'); dry.addColorStop(1, 'rgba(120,100,40,0)'); q.fillStyle = dry; q.fillRect(0, 0, D * .25, D);
      /* the midrib */
      const mr = q.createLinearGradient(0, D * .875, 0, D * .935); mr.addColorStop(0, 'rgba(60,110,30,.6)'); mr.addColorStop(.35, '#b7d87a'); mr.addColorStop(.6, '#d6e9a0'); mr.addColorStop(1, '#4f8228'); q.fillStyle = mr;
      q.beginPath(); q.moveTo(0, D * .875); q.lineTo(L * .9, D * .89); q.quadraticCurveTo(L * .97, D * .905, L * .9, D * .925); q.lineTo(0, D * .935); q.closePath(); q.fill();
      /* splits along the veins at the far edge */
      for (let i = 0; i < 6; i++) { const x = L * (.08 + r() * .6), y0 = edge(x), l = D * (.05 + r() * .09); q.strokeStyle = 'rgba(30,40,8,.5)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(x, y0); q.lineTo(x + l * .12, y0 + l); q.stroke(); q.strokeStyle = 'rgba(200,220,150,.35)'; q.lineWidth = .8; q.beginPath(); q.moveTo(x + 1.5, y0); q.lineTo(x + 1.5 + l * .12, y0 + l * .9); q.stroke(); }
      q.restore(); return c; });
    /* water sprinkled on the leaf before serving */
    const DROPS = (r => Array.from({ length: 26 }, (_, i) => { return { x: r(), y: r(), s: 2 + Math.pow(r(), 2) * 6 }; }))(rng(200));
    const drop = (g, x, y, s) => { g.fillStyle = 'rgba(20,50,10,.35)'; g.beginPath(); g.ellipse(x + s * .25, y + s * .3, s, s * .85, 0, 0, TAU); g.fill();
      const q = g.createRadialGradient(x - s * .3, y - s * .3, 0, x, y, s); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(.35, 'rgba(200,230,170,.35)'); q.addColorStop(1, 'rgba(120,170,80,.15)');
      g.fillStyle = q; g.beginPath(); g.ellipse(x, y, s, s * .85, 0, 0, TAU); g.fill(); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      g.drawImage(table(), 0, 0, W, H);
      /* window light from the upper left */
      const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,230,180,.16)'); lt.addColorStop(.6, 'rgba(0,0,0,0)'); lt.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      /* the leaf is laid as the card arrives */
      const lay = smooth(0, 1, prog(api, u, 'card', 0, 1.6));
      const L = tall ? H * 1.04 : Math.min(W * .96, C.w * 3.3), D = tall ? W * 1.22 : Math.min(H * .98, C.h * 1.32), lf = leaf(L, D), pad = D * .12;
      g.save(); g.globalAlpha = lay; g.translate(cx, cy + (1 - lay) * 30);
      if (tall) g.rotate(-Math.PI / 2);
      g.drawImage(lf, -L / 2 - pad, -D / 2 - pad);
      for (const p of DROPS) { const x = (p.x - .5) * L * .92, y = (p.y - .5) * D * .8; drop(g, x, y, p.s * (tall ? .8 : 1)); }
      g.restore();
      /* the dishes, served one by one */
      const S = tall ? TALL : WIDE, base = tall ? Math.min(60, W * .16) : Math.min(185, C.x * .5, C.h * .29);
      for (const [k, dish, sz, slot] of SERVE) {
        const f = prog(api, u, k, k === 'card' ? 1.2 : .25, 1.1); if (f <= 0) continue;
        const e = smooth(0, 1, f), s = base * sz, [ox, oy] = S[slot], x = cx + ox * C.w, y = cy + oy * C.h;
        let img; if (dish === 'rice') { const pour = smooth(0, 1, prog(api, u, 'verse', 1.4, 2.2)); img = cached(api, 'rice' + Math.round(s) + ':' + Math.round(pour * 12), () => { const [c, q] = canvas(s * 1.9, s * 1.9); q.translate(c.width / 2, c.height / 2); q.shadowColor = 'rgba(20,30,5,.3)'; q.shadowBlur = s * .09; q.shadowOffsetX = s * .03; q.shadowOffsetY = s * .05; DISH.rice(q, s, Math.round(pour * 12) / 12); return c; }); }
        else img = sprite(api, dish, s, DISH[dish]);
        const sc = 1 + (1 - e) * .12; g.save(); g.globalAlpha = e; g.translate(x, y - (1 - e) * 14); g.scale(sc, sc); g.drawImage(img, -img.width / 2, -img.height / 2); g.restore();
      }
      /* a little steam over the payasam and the rice */
      const st = Math.max(prog(api, u, 'verse', 1, 2), prog(api, u, 'end', .5, 2)); if (st > 0) { g.save(); g.globalCompositeOperation = 'screen';
        for (const slot of [8, 9]) { const [ox, oy] = S[slot], x = cx + ox * C.w, y = cy + oy * C.h; for (let i = 0; i < 4; i++) { const ph = (t * .25 + i / 4) % 1, yy = y - ph * base * .9, xx = x + Math.sin(t * .8 + i * 2 + ph * 4) * base * .12;
          const q = g.createRadialGradient(xx, yy, 0, xx, yy, base * .3); q.addColorStop(0, `rgba(255,250,240,${.12 * st * Math.sin(ph * Math.PI)})`); q.addColorStop(1, 'rgba(255,250,240,0)'); g.fillStyle = q; g.fillRect(xx - base * .3, yy - base * .3, base * .6, base * .6); } } g.restore(); }
      glow(g, W * .15, H * .1, Math.max(W, H) * .7, '#fff1d0', .1, 'soft-light');
      vignette(api, .5, '20,10,0', .4); grain(api, .045, t);
    };
  }
};
