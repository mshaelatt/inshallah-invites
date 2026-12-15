/* Seed Paper (CSR / volunteer drive): a sheet of handmade plantable paper, thick and soft with pressed petals and
   wildflower seeds in the pulp, printed in forest-green soy ink. As the invitation goes on, the seeds round the card
   split and sprout: a root, then a stem uncurling with two seed leaves, then true leaves, swaying a little in the air.
   Gentle morning light and the paper's own deckled edge. */
import { TAU, rng, noise, fbm, field, cached, lowres, glow, grain, vignette, at, prog, smooth, mix, grainCSS, deckle } from '../lib.js';
const PG = grainCSS(.3, .7), DK = deckle(11, 40, 1.4);

const FG = '#2f5d3a';
export default {
  name: 'Seed Paper', theme: '#ece6d6',
  fn: "'Fraunces','Cooper',Georgia,serif", ft: "'Nunito Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#ece6d6', '#ddd5bf', FG],
  demo: { groom: { name: 'One Thousand Trees', short: 'Trees', parents: 'a volunteer drive by Al Noor Group' }, solo: true, event: { label: 'Tree planting drive' },
    bismillah: false, arabic: false, ending: 'Plant this card', blessing: { show: false },
    intro: { line1: 'Small hands, deep roots', line2: 'You are invited to join' }, closing: { english: 'Bring gloves and a water bottle. Saplings provided.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400&family=Nunito+Sans:ital,wght@0,300;0,400;0,600;1,300&display=swap');
body.x-seed-paper{--bg:#ece6d6;--ink:${FG};--soft:#4f6b55;--name:#244a2e;--acc:#7a9a4a;--door:#efe9da;--seal:${FG};--seal2:#6f9a5a;--sealInk:#f3efe2;--uiSoft:${FG};
 --mk:linear-gradient(170deg,#244a2e,#5d8a4a 50%,#244a2e)}
body.x-seed-paper #card:before{content:"";position:absolute;inset:0;background:
 radial-gradient(circle at 12% 18%,rgba(200,80,110,.35) 0 2px,transparent 3px),radial-gradient(circle at 84% 12%,rgba(230,170,40,.4) 0 2px,transparent 3px),radial-gradient(circle at 76% 86%,rgba(90,60,140,.3) 0 2px,transparent 3px),
 radial-gradient(circle at 20% 80%,rgba(110,80,40,.5) 0 1.5px,transparent 2.5px),radial-gradient(circle at 54% 94%,rgba(110,80,40,.5) 0 1.5px,transparent 2.5px),radial-gradient(circle at 92% 50%,rgba(110,80,40,.5) 0 1.5px,transparent 2.5px),
 ${PG},#f2ecdd;clip-path:${DK};filter:drop-shadow(0 10px 20px rgba(60,50,30,.25))}
body.x-seed-paper #card{filter:drop-shadow(0 14px 26px rgba(60,50,30,.22))}
body.x-seed-paper .nm{font-family:'Fraunces',serif;font-weight:600;line-height:1.05;letter-spacing:-.01em}
body.x-seed-paper .k{font-family:'Nunito Sans',sans-serif;font-weight:600;letter-spacing:.22em;text-transform:uppercase;color:#7a9a4a}
body.x-seed-paper .day,body.x-seed-paper .tm,body.x-seed-paper .vn{font-family:'Fraunces',serif;font-weight:400}
body.x-seed-paper .l1,body.x-seed-paper .par,body.x-seed-paper .en,body.x-seed-paper .msg,body.x-seed-paper .pl,body.x-seed-paper .wd{font-weight:300}
body.x-seed-paper .mkt{font-family:'Fraunces',serif;font-style:italic;color:${FG}}
body.x-seed-paper .rule{background:linear-gradient(90deg,transparent,#7a9a4a,transparent)}
body.x-seed-paper .orn{color:#7a9a4a}
body.x-seed-paper .door{background:${PG},#efe9da;box-shadow:inset 0 0 0 1px rgba(47,93,58,.15)}
body.x-seed-paper #seal{font-family:'Fraunces',serif}
body.x-seed-paper .btn{background:#f2ecdd;color:${FG};border-color:rgba(47,93,58,.3)}body.x-seed-paper .btn.solid{background:${FG};color:#f2ecdd;border-color:${FG}}`,

  draw(api) {
    const R = rng(29), FLECK = Array.from({ length: 160 }, () => ({ x: R(), y: R(), r: .6 + R() * 2.2, c: R() < .2 ? ['#c8506e', '#e6aa28', '#7a5aa6', '#e07a3a'][Math.floor(R() * 4)] : '#6e5028', a: R() * TAU, k: R() }));
    /* the pulp: soft lumps and fibres, made once */
    const pulp = () => cached(api, 'pulp', () => { const [w, h] = lowres(api, api.mobile ? .5 : .5), n = noise(5), n2 = noise(41);
      return field(w, h, (x, y) => { const m = fbm(n, x * 9, y * 9, 4), f = fbm(n2, x * 70, y * 70, 2), k = .9 + (m - .5) * .14 + (f - .5) * .09; return [236 * k, 230 * k, 214 * k]; }); });
    /* a seedling: root, stem curving up, two seed leaves, later a pair of true leaves */
    const sprout = (g, x, y, s, f, sway, flip) => { if (f <= 0) return; const st = smooth(.1, .6, f), lv = smooth(.4, .75, f), tl = smooth(.7, 1, f);
      g.save(); g.translate(x, y); g.scale(flip, 1);
      g.strokeStyle = 'rgba(200,190,160,.9)'; g.lineWidth = s * .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .1, s * .2 * smooth(0, .3, f), -s * .05, s * .35 * smooth(0, .3, f)); g.stroke();
      const hx = sway * s * .12, hy = -s * st, cx1 = s * .25 * (1 - st) + hx * .3;
      g.strokeStyle = '#6f9a4a'; g.lineWidth = s * .05; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cx1, hy * .5, hx, hy); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = s * .015; g.stroke();
      const leaf = (a, l, w, col) => { g.save(); g.translate(hx, hy); g.rotate(a + sway * .2); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .5, -w, l, 0); g.quadraticCurveTo(l * .5, w, 0, 0);
        const lg = g.createLinearGradient(0, -w, 0, w); lg.addColorStop(0, mix(col, '#ffffff', .25)); lg.addColorStop(1, mix(col, '#000000', .2)); g.fillStyle = lg; g.fill();
        g.strokeStyle = 'rgba(30,60,30,.35)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); };
      if (lv > 0) { leaf(-Math.PI + .5, s * .32 * lv, s * .11 * lv, '#86b35a'); leaf(-.5, s * .32 * lv, s * .11 * lv, '#86b35a'); }
      if (tl > 0) { g.save(); g.translate(0, 0); leaf(-Math.PI / 2 - .5, s * .42 * tl, s * .13 * tl, '#4f8a3e'); leaf(-Math.PI / 2 + .5, s * .38 * tl, s * .12 * tl, '#4f8a3e'); g.restore(); }
      g.fillStyle = '#7a5530'; g.beginPath(); g.ellipse(0, 0, s * .07, s * .045, .3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-s * .02, -s * .015, s * .025, s * .012, .3, 0, TAU); g.fill();
      g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      g.drawImage(pulp(), 0, 0, W, H);
      /* seeds and petals pressed in the pulp, each with a tiny shadow */
      for (const f of FLECK) { const x = f.x * W, y = f.y * H; if (x > C.x - 6 && x < C.x + C.w + 6 && y > C.y - 6 && y < C.y + C.h + 6) continue;
        g.save(); g.translate(x, y); g.rotate(f.a); g.fillStyle = 'rgba(60,40,15,.18)'; g.beginPath(); g.ellipse(.8, .8, f.r * (f.c === '#6e5028' ? 1.4 : 2.4), f.r, 0, 0, TAU); g.fill();
        g.fillStyle = f.c; g.globalAlpha = f.c === '#6e5028' ? .85 : .55; g.beginPath(); g.ellipse(0, 0, f.r * (f.c === '#6e5028' ? 1.4 : 2.4), f.r, 0, 0, TAU); g.fill(); g.restore(); }
      /* seedlings round the card, sprouting in turn with the invitation */
      const sp = cached(api, 'spots', () => { const r = rng(8), out = [], side = (W - C.w) / 2, s = mob ? 46 : Math.min(110, Math.max(50, side * .35));
        if (side > s * 1.2) for (let i = 0; i < 6; i++) { const L = i % 2 === 0; out.push([L ? side * (.3 + r() * .4) : W - side * (.3 + r() * .4), C.y + C.h * (.3 + Math.floor(i / 2) * .32) + r() * 20, s * (.8 + r() * .4)]); }
        else { for (let i = 0; i < 4; i++) out.push([W * (.12 + i * .25) + (r() - .5) * 20, Math.min(H - 8, C.y + C.h + s * .2), s * (.6 + r() * .3)]); if (C.y > s * .9) for (let i = 0; i < 3; i++) out.push([W * (.2 + i * .3), C.y - 4, s * .55]); }
        return out; });
      const keys = ['invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'];
      sp.forEach(([x, y, s], i) => { const f = prog(api, u, keys[i % keys.length], 0, 4) * .7 + smooth(.85, 1, P) * .3; const sw = Math.sin(t * .9 + i * 1.7) * .6 + Math.sin(t * 2.3 + i) * .15;
        g.fillStyle = 'rgba(80,60,30,.12)'; g.beginPath(); g.ellipse(x + s * .05, y + s * .03, s * .3 * smooth(0, .5, f), s * .06, 0, 0, TAU); g.fill(); sprout(g, x, y, s, f, sw, i % 2 ? 1 : -1); });
      /* morning light from the upper right, a little dappled */
      glow(g, W * .85, -H * .05, Math.max(W, H) * .8, '#fff3cc', .22, 'soft-light');
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .08; for (let i = 0; i < 5; i++) { const x = W * (.1 + i * .2) + Math.sin(t * .3 + i) * 30, y = H * (.2 + (i % 3) * .3); g.fillStyle = '#6d7a5a'; g.beginPath(); g.ellipse(x, y, W * .12, H * .05, i, 0, TAU); g.fill(); } g.restore();
      vignette(api, .2, '80,65,35', .5); grain(api, .045, t);
    };
  }
};
