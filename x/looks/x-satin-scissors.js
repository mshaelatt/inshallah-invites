/* Satin & Scissors (Ribbon-Cutting): an ivory wall in soft daylight. A scarlet satin ribbon is pulled taut across
   the scene and runs through two die-cut slots in the card (on a phone it stretches below it). Its folds catch the
   light and a sheen slides along it. A large pair of shears with brass handles comes in as the invitation opens and
   waits beside the ribbon, breathing open and shut, and at the ending they close: the ribbon parts and both ends fall. */
import { TAU, cached, canvas, lowres, field, noise, fbm, paperTile, fillTile, grain, vignette, at, prog, smooth } from '../lib.js';

const RED = '#b3101c';
export default {
  name: 'Satin & Scissors', theme: '#f2ede4',
  fn: "'Playfair Display',Georgia,serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#f2ede4', '#e2dccf', '#2a1a14'],
  demo: { groom: { name: 'Al Noor Fashions', short: 'Al Noor', parents: 'our new showroom' }, solo: true, event: { label: 'Grand opening' },
    bismillah: false, arabic: false, ending: 'Now open', blessing: { show: false },
    intro: { line1: 'A new beginning', line2: 'You are invited to the grand opening of' }, closing: { english: 'Your presence will make the day.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,800;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
body.x-satin-scissors{--bg:#f2ede4;--ink:#2a1a14;--soft:#6e5d52;--name:#1d0f0a;--acc:${RED};--door:#fbf8f2;--seal:${RED};--seal2:#e03442;--sealInk:#fff5ef;--uiSoft:#2a1a14;
 --mk:linear-gradient(100deg,#8a0a14,#e2333f 40%,#8a0a14 70%,#d42a36)}
body.x-satin-scissors #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:#fbf8f2;box-shadow:0 0 0 1px rgba(60,30,20,.06),0 20px 44px rgba(70,40,20,.18)}
@media (orientation:landscape){body.x-satin-scissors #card:after{content:"";position:absolute;left:-1px;right:-1px;top:50%;height:clamp(16px,4vw,30px);transform:translateY(-50%);pointer-events:none;
 background:linear-gradient(180deg,#5c0610,#c21522 22%,#ff6b74 34%,#c8141f 48%,#8a0a14 78%,#4a040c) left/22px 100% no-repeat,linear-gradient(180deg,#5c0610,#c21522 22%,#ff6b74 34%,#c8141f 48%,#8a0a14 78%,#4a040c) right/22px 100% no-repeat;
 -webkit-mask:linear-gradient(90deg,#000 22px,transparent 22px calc(100% - 22px),#000 calc(100% - 22px));mask:linear-gradient(90deg,#000 22px,transparent 22px calc(100% - 22px),#000 calc(100% - 22px));
 box-shadow:inset 23px 0 0 -1px rgba(0,0,0,0)}}
body.x-satin-scissors .nm{font-weight:800;letter-spacing:-.015em;line-height:1.02}
body.x-satin-scissors .k{font-family:'Montserrat',sans-serif;font-weight:600;letter-spacing:.34em;color:${RED}}
body.x-satin-scissors .day{font-weight:400}
body.x-satin-scissors .tm,body.x-satin-scissors .vn{font-family:'Montserrat',sans-serif;font-weight:400}
body.x-satin-scissors .l1,body.x-satin-scissors .en,body.x-satin-scissors .mkt{font-style:italic}
body.x-satin-scissors .par,body.x-satin-scissors .wd,body.x-satin-scissors .pl,body.x-satin-scissors .msg{font-weight:300}
body.x-satin-scissors .rule{height:3px;background:var(--mk);border-radius:2px}
body.x-satin-scissors .orn{color:${RED}}
body.x-satin-scissors .door{background:#fbf8f2;box-shadow:inset 0 0 0 1px rgba(60,30,20,.06)}
body.x-satin-scissors #seal{font-family:'Playfair Display',serif;font-weight:800}
body.x-satin-scissors .btn{background:#fbf8f2;color:#2a1a14;border-color:rgba(60,30,20,.18)}body.x-satin-scissors .btn.solid{background:${RED};color:#fff;border-color:${RED}}`,

  draw(api) {
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .4), n = noise(31);
      return field(w, h, (x, y) => { const v = fbm(n, x * 5, y * 5, 5), k = .93 + v * .07 - y * .05 + (1 - x) * .03; return [242 * k, 237 * k, 228 * k]; }); });
    /* a length of satin, drawn once: the cross-section sheen, long folds and fine weave */
    const satin = rw => cached(api, 'satin' + rw, () => { const L = Math.ceil(Math.max(api.W, api.H) * 1.2), n = noise(44), [c, g] = canvas(L, rw);
      const cs = g.createLinearGradient(0, 0, 0, rw); [[0, '#4a040c'], [.18, '#a50f1b'], [.32, '#ff7a82'], [.42, '#d5202c'], [.7, '#8f0a15'], [1, '#3c030a']].forEach(([o, c2]) => cs.addColorStop(o, c2)); g.fillStyle = cs; g.fillRect(0, 0, L, rw);
      for (let x = 0; x < L; x += 2) { const f = fbm(n, x * .006, .5, 3), k = (f - .5) * 2; g.fillStyle = k > 0 ? `rgba(255,190,190,${k * .28})` : `rgba(30,0,4,${-k * .45})`; g.fillRect(x, 0, 2, rw); }
      g.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < rw; y += 2) g.fillRect(0, y, L, .6);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, L, 1); g.fillRect(0, rw - 1, L, 1); return c; });
    /* a loose end: the ribbon from an anchor along a bending path, slice by slice */
    const end = (g, tex, ax, ay, len, a0, a1, k, rw, s0) => { let x = ax, y = ay; const step = 3;
      for (let s = 0; s < len; s += step) { const f = s / len, a = a0 + (a1 - a0) * k * Math.pow(f, .55);
        g.save(); g.translate(x, y); g.rotate(a); g.drawImage(tex, (s0 + s) % (tex.width - 8), 0, step + 1, rw, 0, -rw / 2, step + 1, rw); g.restore(); x += Math.cos(a) * step; y += Math.sin(a) * step; } };
    const shears = (g, x, y, dir, L, open) => { g.save(); g.translate(x, y); g.rotate(dir);
      for (const sgn of [1, -1]) { g.save(); g.rotate(sgn * open / 2);
        /* blade: brushed steel tapering to the point */
        const bg = g.createLinearGradient(0, -L * .06 * sgn, 0, L * .06 * sgn); bg.addColorStop(0, '#6d7177'); bg.addColorStop(.45, '#f4f6f8'); bg.addColorStop(.6, '#b7bcc2'); bg.addColorStop(1, '#5b5f65');
        g.fillStyle = bg; g.beginPath(); g.moveTo(L * .08, -L * .045); g.lineTo(-L, -L * .005 * sgn); g.lineTo(-L, L * .004 * sgn); g.quadraticCurveTo(-L * .5, L * .07 * sgn, L * .08, L * .045); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-L * .95, 0); g.lineTo(0, -L * .02 * sgn); g.stroke();
        /* brass handle loop */
        const hg = g.createLinearGradient(L * .1, -L * .2, L * .6, L * .2); hg.addColorStop(0, '#7a5418'); hg.addColorStop(.4, '#f0cf7a'); hg.addColorStop(.7, '#a77a28'); hg.addColorStop(1, '#5e3f10');
        g.strokeStyle = hg; g.lineWidth = L * .07; g.lineCap = 'round'; g.beginPath(); g.moveTo(L * .06, sgn * L * .03); g.lineTo(L * .26, sgn * L * .1); g.stroke();
        g.beginPath(); g.ellipse(L * .4, sgn * L * .14, L * .15, L * .085, sgn * .25, 0, TAU); g.stroke();
        g.restore(); }
      g.fillStyle = '#d9dde2'; g.beginPath(); g.arc(0, 0, L * .04, 0, TAU); g.fill(); g.fillStyle = '#6b7076'; g.fillRect(-L * .03, -1, L * .06, 2);
      g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile, land = W > H;
      g.drawImage(wall(), 0, 0, W, H);
      const lt = g.createRadialGradient(W * .2, -H * .1, 0, W * .2, -H * .1, Math.hypot(W, H)); lt.addColorStop(0, 'rgba(255,250,235,.35)'); lt.addColorStop(1, 'rgba(120,100,80,.12)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const rw = Math.round(Math.min(30, Math.max(16, W * .04))), tex = satin(rw), below = H - C.y - C.h;
      const ry = land ? C.y + C.h / 2 : C.y + C.h + Math.max(rw, Math.min(below * .42, 90)), side = (W - C.w) / 2;
      const xc = land ? C.x + C.w + side * .42 : W * .5, x1 = land ? C.x + C.w : 0;
      const cut = smooth(0, 1, prog(api, u, 'end', .5, .5)), fall = smooth(0, 1, prog(api, u, 'end', .9, 1.8));
      /* the ribbon's shadow on the wall */
      g.fillStyle = 'rgba(60,20,10,.12)'; g.filter = 'blur(6px)'; g.fillRect(0, ry + rw * .5, W, rw * .5); g.filter = 'none';
      const wave = x => Math.sin(x * .012 + t * .7) * 1.6 + Math.sin(x * .031 - t * .4) * .8;
      const straight = (a, b) => { for (let x = a; x < b; x += 4) g.drawImage(tex, x % (tex.width - 8), 0, 5, rw, x, ry - rw / 2 + wave(x), 5, rw); };
      if (land) straight(0, C.x);
      if (cut < 1) straight(x1, W);
      else { /* parted: the two ends fall away */
        end(g, tex, x1, ry, xc - x1, 0, Math.PI / 2 - .15, fall, rw, x1);
        end(g, tex, W + 2, ry, W - xc + 2, Math.PI, Math.PI / 2 + .1, fall, rw, xc); }
      /* the sheen gliding along the satin */
      if (cut < 1) { const sx = ((t * 120) % (W + 400)) - 200, sg = g.createLinearGradient(sx - 120, 0, sx + 120, 0); sg.addColorStop(0, 'rgba(255,200,200,0)'); sg.addColorStop(.5, 'rgba(255,215,215,.22)'); sg.addColorStop(1, 'rgba(255,200,200,0)');
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = sg; g.fillRect(land ? 0 : 0, ry - rw / 2, W, rw); g.restore(); }
      /* the shears: come in with the invitation, wait, and close on the ribbon at the ending */
      const come = smooth(0, 1, prog(api, u, 'open', .3, 2.2)), L = land ? Math.min(side * .55, 230, H * .3) : Math.min(W * .34, 150, below * .9), dir = land ? -2.3 : -2.45;
      if (come > 0 && L > 30) { const wait = .32 + .1 * Math.sin(t * 1.6), open = cut > 0 ? Math.max(0, .42 * (1 - cut)) : (prog(api, u, 'end', 0, .5) > 0 ? .45 : wait);
        const back = L * .62, px = xc - Math.cos(dir) * back + (1 - come) * W * .5, py = ry - Math.sin(dir) * back + (1 - come) * H * .3 + fall * L * .15;
        g.save(); g.shadowColor = 'rgba(50,20,10,.28)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 10; shears(g, px, py, dir + Math.PI, L, open); g.restore(); }
      vignette(api, .18, '80,50,30', .5); grain(api, .035, t);
    };
  }
};
