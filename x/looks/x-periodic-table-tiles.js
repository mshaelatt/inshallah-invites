/* Periodic Table Tiles (Science Exhibition): a laminated periodic table poster on a dark classroom wall, every element
   in its family colour. As the invitation goes on, eight elements light up one at a time, lift out of the table as
   thick glossy acrylic tiles, turn over and fly beside the card, where they spell two words: B·Ra·In·S and
   Ge·Ni·U·S. A soft reflection slides over the lamination. */
import { rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth, rr } from '../lib.js';

const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const INFO = { 5: ['Boron', '10.81'], 88: ['Radium', '226'], 49: ['Indium', '114.82'], 16: ['Sulfur', '32.06'], 32: ['Germanium', '72.63'], 28: ['Nickel', '58.69'], 92: ['Uranium', '238.03'] };
const WORDS = [[5, 88, 49, 16], [32, 28, 92, 16]];
const ORDER = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'];
/* row and column of every element in the usual layout (lanthanides and actinides in rows 9 and 10) */
function pos(z) {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  if (z <= 10) return [2, z <= 4 ? z - 2 : z + 8]; if (z <= 18) return [3, z <= 12 ? z - 10 : z];
  if (z <= 36) return [4, z - 18]; if (z <= 54) return [5, z - 36];
  if (z <= 56) return [6, z - 54]; if (z <= 71) return [9, z - 54]; if (z <= 86) return [6, z - 68];
  if (z <= 88) return [7, z - 86]; if (z <= 103) return [10, z - 86]; return [7, z - 100];
}
function fam(z) {
  if ([3, 11, 19, 37, 55, 87].includes(z)) return '#e8735a'; if ([4, 12, 20, 38, 56, 88].includes(z)) return '#f0a64a';
  if ((z >= 57 && z <= 71)) return '#d98fc4'; if (z >= 89 && z <= 103) return '#b48ad8';
  if ([2, 10, 18, 36, 54, 86, 118].includes(z)) return '#6fb8e0'; if ([9, 17, 35, 53, 85, 117].includes(z)) return '#5ec4b0';
  if ([1, 6, 7, 8, 15, 16, 34].includes(z)) return '#9ccf6a'; if ([5, 14, 32, 33, 51, 52].includes(z)) return '#c7c35a';
  if ([13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116].includes(z)) return '#8fa8b8'; return '#e6c35c';
}

export default {
  name: 'Periodic Table Tiles', theme: '#16212f',
  fn: "'Space Grotesk','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#16212f', '#0d1520', '#9ccf6a'],
  demo: { groom: { name: 'Al Noor Public School', short: 'Al Noor', parents: 'Young Scientists Fair 2027' }, solo: true, event: { label: 'Science fair' },
    bismillah: false, arabic: false, ending: 'Stay curious.', blessing: { show: false },
    intro: { line1: 'Curiosity on display', line2: 'You are invited to the Science Fair of' }, closing: { english: 'Come and meet our young scientists.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800&display=swap');
body.x-periodic-table-tiles{--bg:#16212f;--ink:#16212f;--soft:#526070;--name:#16212f;--acc:#3f8f3a;--door:#f7f8f5;--seal:#9ccf6a;--seal2:#c4e89a;--sealInk:#16212f;--uiSoft:#e8eef2;
 --mk:linear-gradient(90deg,#3f8f3a,#2f7ab0)}
body.x-periodic-table-tiles #card:before{content:"";position:absolute;inset:0;border-radius:12px;background:linear-gradient(160deg,rgba(255,255,255,.8),rgba(255,255,255,0) 35%),#f7f8f5;
 box-shadow:inset 0 0 0 1px rgba(0,0,0,.05),0 3px 6px rgba(0,0,0,.3),0 28px 56px rgba(0,0,0,.45)}
body.x-periodic-table-tiles #card:after{content:"";position:absolute;left:0;right:0;top:0;height:10px;border-radius:12px 12px 0 0;pointer-events:none;
 background:linear-gradient(90deg,#e8735a 0 12%,#f0a64a 12% 24%,#e6c35c 24% 40%,#8fa8b8 40% 52%,#c7c35a 52% 62%,#9ccf6a 62% 74%,#5ec4b0 74% 86%,#6fb8e0 86%)}
body.x-periodic-table-tiles .nm{font-weight:700;letter-spacing:-.03em;line-height:1.02;font-size:calc(clamp(28px,9.5cqw,56px)*var(--fs,1))}
body.x-periodic-table-tiles .amp{color:#3f8f3a}
body.x-periodic-table-tiles .k{font-family:'Inter',sans-serif;font-weight:800;letter-spacing:.28em;color:#3f8f3a}
body.x-periodic-table-tiles .day{font-family:'Space Grotesk',sans-serif;font-weight:700;letter-spacing:-.05em}
body.x-periodic-table-tiles .tm,body.x-periodic-table-tiles .vn{font-family:'Space Grotesk',sans-serif;font-weight:600;letter-spacing:-.02em}
body.x-periodic-table-tiles .l1,body.x-periodic-table-tiles .par,body.x-periodic-table-tiles .wd,body.x-periodic-table-tiles .pl,body.x-periodic-table-tiles .en,body.x-periodic-table-tiles .msg{font-style:normal}
body.x-periodic-table-tiles .en{font-family:'Space Grotesk',sans-serif;font-weight:600}
body.x-periodic-table-tiles .rule{height:3px;border-radius:2px;background:linear-gradient(90deg,#9ccf6a,#6fb8e0)}
body.x-periodic-table-tiles .orn{color:#3f8f3a}
body.x-periodic-table-tiles .door{background:#f7f8f5}
body.x-periodic-table-tiles #seal{font-family:'Space Grotesk',sans-serif;font-weight:700}
body.x-periodic-table-tiles .btn{background:#f7f8f5;color:#16212f;border-color:rgba(0,0,0,.1)}body.x-periodic-table-tiles .btn.solid{background:#9ccf6a;color:#16212f;border-color:#9ccf6a}`,

  draw(api) {
    const lay = () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || W < 600, cell = mob ? H / 11.6 : Math.min(W / 19, H / 11.2), x0 = (W - cell * 18) / 2, y0 = (H - cell * 10.4) / 2;
      const side = C.x > cell * 2.4 && !mob, ts = side ? Math.min(C.x * .55, C.h / 4.8, 112) : Math.min((H - C.y - C.h) * .78, C.y * .78, W / 5.4, 84);
      const slot = (w, j) => side ? [w ? C.x + C.w + C.x / 2 : C.x / 2, C.y + C.h / 2 + (j - 1.5) * ts * 1.14] : [W / 2 + (j - 1.5) * ts * 1.12, w ? C.y + C.h + (H - C.y - C.h) / 2 : C.y / 2];
      return { cell, x0, y0, ts, slot, mob }; };
    const cellXY = (L, z) => { const [r, c] = pos(z); return [L.x0 + (c - 1) * L.cell, L.y0 + (r - 1 + (r > 7 ? .4 : 0)) * L.cell]; };
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .4), n = noise(12);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 6, py / 6, 3), k = .9 + v * .2; return [20 * k, 30 * k, 44 * k]; }); });
    /* the poster, printed once */
    const poster = () => cached(api, 'poster' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const L = lay(), W = api.W, H = api.H, [c, g] = canvas(W, H);
      const px = L.x0 - L.cell * .5, py = L.y0 - L.cell * .7, pw = L.cell * 19, ph = L.cell * 11.6;
      g.fillStyle = '#0f1824'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillRect(px, py, pw, ph); g.shadowColor = 'transparent';
      g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `700 ${L.cell * .34}px 'Space Grotesk',sans-serif`; g.textBaseline = 'middle'; g.fillText('PERIODIC TABLE OF THE ELEMENTS', L.x0 + L.cell * 2.2, L.y0 + L.cell * .3);
      for (let z = 1; z <= 118; z++) { const [x, y] = cellXY(L, z), s = L.cell * .92, col = fam(z); g.fillStyle = col; g.globalAlpha = .82; rr(g, x, y, s, s, s * .08); g.fill(); g.globalAlpha = 1;
        g.fillStyle = 'rgba(15,24,36,.85)'; g.textAlign = 'center'; g.font = `700 ${s * .4}px 'Space Grotesk',sans-serif`; g.fillText(SYM[z - 1], x + s / 2, y + s * .58);
        if (L.cell > 30) { g.font = `500 ${s * .17}px 'Inter',sans-serif`; g.textAlign = 'left'; g.fillText(z, x + s * .08, y + s * .16); } }
      return c; });
    const tile = (z, s) => cached(api, 'ti' + z + ':' + Math.round(s) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const d = s * .09, [c, g] = canvas(s + d, s + d), col = fam(z);
      /* the edge of the acrylic block, then the face */
      g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, d, d, s, s, s * .1); g.fill(); g.fillStyle = col; g.globalAlpha = .9; rr(g, d * .5, d * .5, s, s, s * .1); g.fill(); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, d * .5, d * .5, s, s, s * .1); g.fill();
      const f = g.createLinearGradient(0, 0, s, s); f.addColorStop(0, '#ffffff'); f.addColorStop(.25, col); f.addColorStop(1, col); g.fillStyle = f; rr(g, 0, 0, s, s, s * .1); g.fill();
      g.fillStyle = 'rgba(15,24,36,.92)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${s * .44}px 'Space Grotesk',sans-serif`; g.fillText(SYM[z - 1], s / 2, s * .52);
      g.font = `600 ${s * .14}px 'Inter',sans-serif`; g.textAlign = 'left'; g.fillText(z, s * .09, s * .15); g.textAlign = 'center';
      g.font = `500 ${s * .11}px 'Inter',sans-serif`; g.fillText(INFO[z][0], s / 2, s * .8); g.fillText(INFO[z][1], s / 2, s * .92);
      const gl = g.createLinearGradient(0, 0, 0, s * .5); gl.addColorStop(0, 'rgba(255,255,255,.5)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; rr(g, s * .04, s * .03, s * .92, s * .42, s * .08); g.fill();
      return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, L = lay();
      g.drawImage(wall(), 0, 0, W, H); g.globalAlpha = .72; g.drawImage(poster(), 0, 0); g.globalAlpha = 1;
      /* lamination sheen */
      const sx = ((t * .025) % 1.8 - .4) * W, sg = g.createLinearGradient(sx - W * .2, 0, sx + W * .2, H); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.07)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
      const segs = ORDER.map(k => api.seg(k)).filter(Boolean), list = [];
      WORDS.forEach((w, wi) => w.forEach((z, j) => list.push({ z, wi, j })));
      list.forEach((it, i) => { const sg2 = segs[Math.min(segs.length - 1, Math.floor(i * segs.length / list.length))], extra = segs.length < list.length ? (i * segs.length / list.length % 1) * 3 : 0; if (!sg2) return;
        const d = raw - sg2.a - .3 - extra; if (d <= 0) return;
        const [sx0, sy0] = cellXY(L, it.z), from = [sx0 + L.cell * .46, sy0 + L.cell * .46], to = L.slot(it.wi, it.j), hl = smooth(0, 1, d / .4), fl = smooth(.4, 1.6, d), s = L.cell * .92 + (L.ts - L.cell * .92) * fl;
        /* the source cell glows first */
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,230,${.35 * hl * (1 - fl * .6)})`; rr(g, sx0 - 2, sy0 - 2, L.cell * .92 + 4, L.cell * .92 + 4, 4); g.fill(); g.restore();
        if (fl <= 0) return;
        const x = from[0] + (to[0] - from[0]) * fl, y = from[1] + (to[1] - from[1]) * fl - Math.sin(fl * Math.PI) * L.ts * .8, flip = Math.abs(Math.cos(fl * Math.PI * 2)), lift = Math.sin(fl * Math.PI);
        const im = tile(it.z, L.ts);
        g.save(); g.translate(x, y); g.rotate((it.j % 2 ? .04 : -.03) * fl); g.scale(s / L.ts * Math.max(.08, flip), s / L.ts);
        g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 10 + lift * 26; g.shadowOffsetY = 6 + lift * 22; g.drawImage(im, -L.ts / 2, -L.ts / 2); g.restore(); });
      vignette(api, .45, '0,0,0', .4); grain(api, .04, t);
    };
  }
};
