/* Paper Crane (Charity Fundraiser): a sheet of recycled paper, flecked with the colours of what it once was. A folded
   paper crane rests in the free space beside the card, breathing gently. With the invitation it unfolds: every facet
   lifts away and flattens, travelling across to become the big creased square behind the card, the appeal itself,
   with its mountain and valley folds still in it. Later strings of small recycled cranes are hung down the sides. */
import { TAU, rng, cached, grainCSS, paperTile, fillTile, grain, vignette, at, prog, smooth } from '../lib.js';

const TER = '#b8512e', INK = '#2c3631';
/* the folded crane: facets in unit space (facing right) with their tone; drawn far wing first, near wing last */
const F = [[[.02, 0], [.3, 0], [.12, -.8], .74], [[-.32, 0], [.02, .34], [-.12, .12], .66], [[-.32, 0], [.36, 0], [.02, .34], .86], [[-.24, .05], [-.32, 0], [-.82, -.52], .9],
  [[-.24, .05], [-.82, -.52], [-.72, -.5], .72], [[.24, .04], [.36, 0], [.78, -.58], .93], [[.78, -.58], [.72, -.52], [.92, -.46], .8], [[-.05, 0], [.28, 0], [-.38, -.95], .98]];
/* the flat square: a 4 x 4 grid, each cell two triangles */
const FLAT = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const a = [x / 2 - 1, y / 2 - 1], b = [(x + 1) / 2 - 1, y / 2 - 1], c = [(x + 1) / 2 - 1, (y + 1) / 2 - 1], d = [x / 2 - 1, (y + 1) / 2 - 1];
  if ((x + y) % 2) { FLAT.push([a, b, c], [a, c, d]); } else { FLAT.push([a, b, d], [b, c, d]); } }
export default {
  name: 'Paper Crane', theme: '#e8e2d5',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#e8e2d5', '#d6cebd', INK],
  demo: { groom: { name: 'Hope for Every Child', short: 'Hope', parents: 'by the Al Noor Trust' }, solo: true, event: { label: 'Fundraiser' },
    bismillah: false, arabic: false, ending: 'Thank you.', blessing: { show: false },
    intro: { line1: 'Together we can do more', line2: 'You are invited to' }, closing: { english: 'Every contribution counts.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Montserrat:wght@300;400;500;600&display=swap');
body.x-paper-crane{--bg:#e8e2d5;--ink:${INK};--soft:#66706a;--name:#1f2924;--acc:${TER};--door:#f2ede2;--seal:${TER};--seal2:#d06c45;--sealInk:#fbf4ea;--uiSoft:${INK};
 --mk:linear-gradient(90deg,${TER},${TER})}
body.x-paper-crane #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:#f3eee3;box-shadow:0 0 0 1px rgba(60,50,30,.07),0 14px 30px rgba(60,45,25,.16),0 2px 4px rgba(60,45,25,.1)}
body.x-paper-crane #card:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:2px;opacity:.9;background-image:${grainCSS(.2, .8)};mix-blend-mode:multiply}
body.x-paper-crane .nm{font-weight:600;letter-spacing:-.01em;line-height:1.02}
body.x-paper-crane .k{font-family:'Montserrat',sans-serif;font-weight:600;letter-spacing:.3em;color:${TER}}
body.x-paper-crane .day{font-weight:500}
body.x-paper-crane .tm,body.x-paper-crane .vn{font-family:'Montserrat',sans-serif;font-weight:400}
body.x-paper-crane .l1,body.x-paper-crane .en,body.x-paper-crane .mkt{font-style:italic}
body.x-paper-crane .par,body.x-paper-crane .wd,body.x-paper-crane .pl,body.x-paper-crane .msg{font-weight:300}
body.x-paper-crane .rule{height:1px;background:${TER}}
body.x-paper-crane .orn{color:${TER}}
body.x-paper-crane .door{background:#f2ede2;box-shadow:inset 0 0 0 1px rgba(60,50,30,.06)}
body.x-paper-crane #seal{font-family:'Cormorant Garamond',serif;font-weight:700}
body.x-paper-crane .btn{background:#f3eee3;color:${INK};border-color:rgba(60,50,30,.18)}body.x-paper-crane .btn.solid{background:${TER};color:#fff;border-color:${TER}}`,

  draw(api) {
    /* recycled paper: pulp with flecks of old print and coloured fibre */
    const flecks = (base, seed, size = 320) => { const t = paperTile(base, seed, .9, size), g = t.getContext('2d'), r = rng(seed + 3);
      for (let i = 0; i < size * .7; i++) { const x = r() * size, y = r() * size, c = ['rgba(40,60,110,.35)', 'rgba(150,40,40,.3)', 'rgba(30,30,30,.35)', 'rgba(70,110,70,.3)', 'rgba(140,110,60,.35)'][Math.floor(r() * 5)];
        g.fillStyle = c; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.fillRect(-r() * 2, -.4, 1 + r() * 3.5, .6 + r() * .8); g.restore(); }
      return t; };
    const bg = () => cached(api, 'bg', () => flecks('#c9b99c', 3, 384)), sheet = () => cached(api, 'sheet', () => flecks('#f2ede2', 8, 256)), PAPERS = ['#d9d2c2', '#c9b08c', '#c6ccd3', '#dfd7c9', '#b9c4b3'];
    const smalls = () => cached(api, 'smalls', () => PAPERS.map((p, i) => flecks(p, 20 + i, 128)));
    const crane = (g, tile, x, y, s, flip = 1, tone = 1) => { const pat = g.createPattern(tile, 'repeat');
      for (const [a, b, c, k] of F) { g.beginPath(); g.moveTo(x + a[0] * s * flip, y + a[1] * s); g.lineTo(x + b[0] * s * flip, y + b[1] * s); g.lineTo(x + c[0] * s * flip, y + c[1] * s); g.closePath();
        g.fillStyle = pat; g.fill(); g.fillStyle = `rgba(40,28,12,${(1 - k * tone) * 1.1})`; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .6; g.stroke(); } };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile;
      fillTile(g, bg(), 0, 0, W, H);
      const lt = g.createLinearGradient(0, 0, W * .6, H); lt.addColorStop(0, 'rgba(255,252,240,.3)'); lt.addColorStop(1, 'rgba(90,70,40,.1)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const side = (W - C.w) / 2, below = H - C.y - C.h, wide = side > 200;
      const A = wide ? [C.x - side * .5, C.y + C.h * .5] : [W / 2, C.y + C.h + below * .55], sz = wide ? Math.min(side * .5, 220) : Math.max(28, Math.min(below * .55, 90));
      const cx = C.x + C.w / 2, cy = C.y + C.h / 2, half = (C.h / 2 + (mob ? 10 : 34)) / Math.SQRT2, rot = Math.PI / 4;
      const m = smooth(0, 1, prog(api, u, 'invite', .2, (api.seg('invite') ? api.seg('invite').n : 2) + 1.4)), bob = Math.sin(t * 1.1) * sz * .03;
      const tile = sheet(), pat = g.createPattern(tile, 'repeat'), cr = Math.cos(rot), sr = Math.sin(rot);
      /* the creases left in the flat sheet */
      const fl = ([x, y]) => [cx + (x * cr - y * sr) * half, cy + (x * sr + y * cr) * half];
      const order = [0, 1, 2, 3, 4, 5, 6, 7];
      /* shadow under whatever is drawn: the crane's on the table, then the sheet's */
      if (m < 1) { g.fillStyle = `rgba(40,30,15,${.18 * (1 - m)})`; g.beginPath(); g.ellipse(A[0], A[1] + sz * .45, sz * .7, sz * .1, 0, 0, TAU); g.fill(); }
      if (m > .6) { g.save(); g.shadowColor = `rgba(50,35,15,${.25 * smooth(.6, 1, m)})`; g.shadowBlur = 24; g.shadowOffsetY = 10; g.beginPath(); for (const p of [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(fl)) g.lineTo(...p); g.closePath(); g.fillStyle = 'rgba(0,0,0,.01)'; g.fill(); g.restore(); }
      FLAT.forEach((tri, k) => { const f = F[order[k % 8]], pk = smooth(0, 1, m * 1.7 - (k / FLAT.length) * .7), lift = Math.sin(pk * Math.PI);
        const pts = tri.map((p, v) => { const fp = fl(p), cp = [A[0] + f[v][0] * sz, A[1] + f[v][1] * sz + bob]; return [cp[0] + (fp[0] - cp[0]) * pk, cp[1] + (fp[1] - cp[1]) * pk - lift * 30]; });
        g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...pts[1]); g.lineTo(...pts[2]); g.closePath(); g.fillStyle = pat; g.fill();
        const tone = f[3] * (1 - pk) + ((((k >> 1) + (k & 1)) % 2) ? .975 : 1) * pk; g.fillStyle = `rgba(30,22,10,${Math.max(0, 1 - Math.min(1, tone)) * 1.25 + lift * .06})`; g.fill();
        if (pk > .9) { g.strokeStyle = (k % 2) ? 'rgba(255,255,255,.35)' : 'rgba(60,45,25,.18)'; g.lineWidth = .8; g.stroke(); } });
      /* valley and mountain folds on the open sheet */
      if (m > .95) { g.save(); g.globalAlpha = smooth(.95, 1, m); g.lineWidth = 1;
        for (const [a, b, c] of [[[-1, -1], [1, 1], 'rgba(60,45,25,.22)'], [[1, -1], [-1, 1], 'rgba(255,255,255,.5)'], [[0, -1], [0, 1], 'rgba(60,45,25,.16)'], [[-1, 0], [1, 0], 'rgba(255,255,255,.4)']]) { g.strokeStyle = c; g.beginPath(); g.moveTo(...fl(a)); g.lineTo(...fl(b)); g.stroke(); }
        g.restore(); }
      /* strings of small cranes hung down the sides */
      const hang = smooth(0, 1, prog(api, u, 'venue', 0, 2.4)), SM = smalls();
      if (hang > 0) { const xs = wide ? [side * .18, side * .36, W - side * .36, W - side * .18].map(x => Math.round(x)) : [Math.max(10, side * .5), W - Math.max(10, side * .5)], cs = wide ? Math.min(46, side * .14) : 18;
        xs.forEach((x, si) => { const nC = wide ? 5 : 6, drop = H * (.25 + .6 * hang) + si * 20, sw = Math.sin(t * .6 + si) * 4;
          g.strokeStyle = 'rgba(70,55,35,.55)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, -2); g.quadraticCurveTo(x + sw * .5, drop * .5, x + sw, drop); g.stroke();
          for (let i = 0; i < nC; i++) { const y = (i + .7) * (drop / (nC + .2)); if (y > drop) break; const xx = x + sw * (y / drop), tw = Math.sin(t * .8 + i + si);
            g.save(); g.translate(xx, y); g.scale(.85 + .15 * Math.abs(tw), 1); g.translate(-xx, -y); g.shadowColor = 'rgba(40,30,15,.25)'; g.shadowBlur = 6; g.shadowOffsetY = 4;
            crane(g, SM[(i + si * 2) % SM.length], xx, y + cs * .45, cs, tw > 0 ? 1 : -1); g.restore(); } }); }
      vignette(api, .2, '70,55,30', .5); grain(api, .04, t);
    };
  }
};
