/* Mortarboard & Tassel (Convocation): deep navy wool under a warm hall light. A graduate's cap rests beside the
   card: the stiff square board in fine black twill, its skull below and a covered button at the centre. From the
   button runs a real tassel cord, crimson twisted with gold, over the right-hand corner, ending in a gold bullion and a
   crimson skirt of threads that sways as it hangs. A parchment diploma tied with crimson ribbon slides in with the
   name, and at the ending the tassel is turned from the right to the left, as at every graduation. */
import { TAU, rng, cached, weave, fillTile, glow, motes, grain, vignette, at, prog, smooth } from '../lib.js';

const NAVY = '#16203d', CRIM = '#9e1b2f', GOLD = '#d7ad55';
export default {
  name: 'Mortarboard & Tassel', theme: '#121a33',
  fn: "'Cinzel','Trajan Pro',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#121a33', '#1d2850', '#f4ead6'],
  demo: { groom: { name: 'Al Noor Arts & Science College', short: 'Al Noor', parents: 'Class of 2027' }, solo: true, event: { label: 'Convocation' },
    bismillah: false, arabic: false, ending: 'Caps off to you.', blessing: { show: false },
    intro: { line1: 'With pride and gratitude', line2: 'You are invited to the graduation ceremony of' }, closing: { english: 'Celebrate the class of this year with us.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');
body.x-mortarboard-tassel{--bg:#121a33;--ink:#f4ead6;--soft:#c9bfa9;--name:#fff7e6;--acc:${GOLD};--door:#18224a;--seal:${CRIM};--seal2:#c4324a;--sealInk:#f6dfa0;--uiSoft:#f4ead6;
 --mk:linear-gradient(100deg,#a47a2c,#f3d78f 40%,#b88a36 60%,#f6dc98)}
body.x-mortarboard-tassel #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:radial-gradient(ellipse at 50% 0%,rgba(255,240,200,.08),transparent 60%),linear-gradient(180deg,#1b2650,#131b3a);
 box-shadow:inset 0 0 0 1px rgba(215,173,85,.35),inset 0 0 0 7px #16203d,inset 0 0 0 8px rgba(215,173,85,.25),0 30px 70px rgba(0,0,0,.55)}
body.x-mortarboard-tassel #card:after{content:"";position:absolute;left:50%;top:0;width:44px;height:16px;transform:translateX(-50%);pointer-events:none;background:linear-gradient(90deg,#7a1222,${CRIM} 40%,#c4324a 55%,#7a1222);clip-path:polygon(0 0,100% 0,100% 100%,50% 70%,0 100%)}
body.x-mortarboard-tassel .nm{font-weight:600;letter-spacing:.03em;line-height:1.08;background:var(--mk);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-mortarboard-tassel .k{font-family:'Cinzel',serif;font-weight:600;letter-spacing:.32em;color:${GOLD}}
body.x-mortarboard-tassel .day{font-family:'Cinzel',serif;font-weight:400;color:#fff3da}
body.x-mortarboard-tassel .tm,body.x-mortarboard-tassel .vn{font-family:'Cormorant Garamond',serif;font-weight:500}
body.x-mortarboard-tassel .l1,body.x-mortarboard-tassel .en,body.x-mortarboard-tassel .mkt{font-style:italic}
body.x-mortarboard-tassel .rule{height:1px;background:var(--mk)}
body.x-mortarboard-tassel .orn{color:${GOLD}}
body.x-mortarboard-tassel .door{background:#18224a;box-shadow:inset 0 0 0 1px rgba(215,173,85,.25)}
body.x-mortarboard-tassel #seal{font-family:'Cinzel',serif;font-weight:700}
body.x-mortarboard-tassel #cardHint{color:#b9ae96}
body.x-mortarboard-tassel .btn{background:rgba(22,32,61,.9);color:#f4ead6;border-color:rgba(215,173,85,.4)}body.x-mortarboard-tassel .btn.solid{background:${GOLD};color:#16203d;border-color:${GOLD}}`,

  draw(api) {
    const R = rng(12), THR = Array.from({ length: 26 }, () => ({ a: (R() - .5), l: .85 + R() * .3, c: R() < .2 ? GOLD : R() < .5 ? '#7d1426' : CRIM }));
    const cap = (g, x, y, cs, t, turn, sw) => {
      const w = cs * .5, h = cs * .2, th = Math.max(3, cs * .03), rot = -.06;
      g.save(); g.translate(x, y); g.rotate(rot);
      /* the skull of the cap below the board */
      const sg = g.createLinearGradient(-w * .55, 0, w * .55, 0); sg.addColorStop(0, '#05060b'); sg.addColorStop(.45, '#262a3a'); sg.addColorStop(1, '#06070c');
      g.fillStyle = sg; g.beginPath(); g.moveTo(-w * .58, th); g.bezierCurveTo(-w * .6, h * 1.6, -w * .3, h * 2.1, 0, h * 2.15); g.bezierCurveTo(w * .3, h * 2.1, w * .6, h * 1.6, w * .58, th); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w * .5, h * 1.7); g.quadraticCurveTo(0, h * 2.3, w * .5, h * 1.7); g.stroke();
      /* the board: edge thickness, then the twill top with a soft sheen */
      g.fillStyle = '#05060a'; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, h); g.lineTo(w, 0); g.lineTo(w, th); g.lineTo(0, h + th); g.lineTo(-w, th); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(0, -h); g.lineTo(w, 0); g.lineTo(0, h); g.lineTo(-w, 0); g.closePath();
      const bg = g.createLinearGradient(-w, -h, w, h); bg.addColorStop(0, '#20232f'); bg.addColorStop(.45, '#0d0f16'); bg.addColorStop(.7, '#1a1d28'); bg.addColorStop(1, '#08090e'); g.fillStyle = bg; g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1; for (let k = -w * 2; k < w * 2; k += 3) { g.beginPath(); g.moveTo(k, -h); g.lineTo(k + h * 2, h); g.stroke(); } g.restore();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-w, 0); g.lineTo(0, -h); g.lineTo(w, 0); g.stroke();
      /* where the cord leaves the board: the right corner, or on its way round the front to the left */
      const per = turn <= .5 ? [w - w * turn * 2, h * turn * 2] : [-(turn - .5) * 2 * w, h - h * (turn - .5) * 2];
      /* the cord on the board from the button */
      const cord = (pts, lw) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = CRIM; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke();
        g.strokeStyle = GOLD; g.lineWidth = lw * .45; g.setLineDash([lw * .7, lw * .9]); g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = lw * .2; g.stroke(); };
      const lw = Math.max(2.2, cs * .018), lift = Math.sin(turn * Math.PI) * h * .9;
      const mid = [per[0] * .55, per[1] * .55 - h * .15 - lift];
      cord([[0, 0], mid, per], lw);
      /* the hanging length, swaying, with the bullion and skirt */
      const Lh = cs * .5, ang = sw, ex = per[0] + Math.sin(ang) * Lh, ey = per[1] + th + Math.cos(ang) * Lh * (1 - lift / (h * 3));
      cord([per, [per[0] + Math.sin(ang) * Lh * .5, per[1] + th + Lh * .5], [ex, ey]], lw);
      g.save(); g.translate(ex, ey); g.rotate(-ang * .8);
      const bw = cs * .05, bh = cs * .07; const bl = g.createLinearGradient(-bw, 0, bw, 0); bl.addColorStop(0, '#7d5a1e'); bl.addColorStop(.4, '#f6dd99'); bl.addColorStop(1, '#8a6624'); g.fillStyle = bl;
      g.beginPath(); g.moveTo(-bw * .5, 0); g.lineTo(bw * .5, 0); g.lineTo(bw, bh); g.lineTo(-bw, bh); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 1; k < 4; k++) g.fillRect(-bw, bh * k / 4, bw * 2, .8);
      const sl = cs * .22; for (const tr of THR) { g.strokeStyle = tr.c; g.lineWidth = Math.max(1, cs * .006); g.beginPath(); g.moveTo(tr.a * bw * 1.6, bh); g.quadraticCurveTo(tr.a * bw * 2.2, bh + sl * .5, tr.a * bw * 2.6 + Math.sin(t * 1.5 + tr.a * 9) * 1.5, bh + sl * tr.l); g.stroke(); }
      g.restore();
      /* the covered button */
      const bt = g.createRadialGradient(-cs * .006, -cs * .008, 0, 0, 0, cs * .028); bt.addColorStop(0, '#3a3f52'); bt.addColorStop(1, '#07080d'); g.fillStyle = bt; g.beginPath(); g.ellipse(0, 0, cs * .03, cs * .02, 0, 0, TAU); g.fill();
      g.restore(); };
    const scroll = (g, x, y, L, r, k) => { g.save(); g.translate(x, y); g.rotate(-.12); g.globalAlpha = k;
      g.fillStyle = 'rgba(0,0,0,.35)'; g.filter = 'blur(6px)'; g.fillRect(-L / 2, r * .6, L, r * .8); g.filter = 'none';
      const pg = g.createLinearGradient(0, -r, 0, r); pg.addColorStop(0, '#b9a16f'); pg.addColorStop(.3, '#f6ead0'); pg.addColorStop(.55, '#e6d3a8'); pg.addColorStop(1, '#8c7446'); g.fillStyle = pg; g.fillRect(-L / 2, -r, L, r * 2);
      for (const s of [-1, 1]) { g.fillStyle = '#d9c393'; g.beginPath(); g.ellipse(s * L / 2, 0, r * .35, r, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(110,85,40,.6)'; g.lineWidth = 1; for (let q = 1; q < 4; q++) { g.beginPath(); g.ellipse(s * L / 2, 0, r * .35 * q / 4, r * q / 4, 0, 0, TAU); g.stroke(); } }
      const rb = g.createLinearGradient(0, -r, 0, r); rb.addColorStop(0, '#5e0f1c'); rb.addColorStop(.35, '#c4324a'); rb.addColorStop(1, '#5e0f1c'); g.fillStyle = rb; g.fillRect(-r * .35, -r - 1, r * .7, r * 2 + 2);
      g.fillStyle = CRIM; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, r * .2); g.quadraticCurveTo(s * r * 1.3, r * .6, s * r * 1.1, r * 2.3); g.lineTo(s * r * .7, r * 2.1); g.quadraticCurveTo(s * r * .8, r * .8, 0, r * .4); g.fill(); }
      g.beginPath(); g.ellipse(-r * .55, 0, r * .6, r * .35, -.3, 0, TAU); g.ellipse(r * .55, 0, r * .6, r * .35, .3, 0, TAU); g.fill(); g.fillStyle = '#7a1222'; g.beginPath(); g.arc(0, 0, r * .3, 0, TAU); g.fill();
      g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile;
      fillTile(g, cached(api, 'wool', () => weave('#1a2447', 192, 2, 8)), 0, 0, W, H);
      const lt = g.createRadialGradient(W * .5, H * .2, 0, W * .5, H * .4, Math.hypot(W, H) * .7); lt.addColorStop(0, 'rgba(255,225,170,.14)'); lt.addColorStop(1, 'rgba(0,0,10,.45)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const side = (W - C.w) / 2, below = H - C.y - C.h, wide = side > 200;
      const cs = wide ? Math.min(side * .78, 320, H * .5) : Math.min(W * .46, 190, below * 2.4), cx = wide ? C.x + C.w + side * .48 : W * .7, cy = wide ? C.y + C.h * .3 : C.y + C.h + Math.min(below * .35, cs * .25);
      /* the cap's shadow on the wool, then the cap */
      g.save(); g.fillStyle = 'rgba(0,0,8,.45)'; g.filter = `blur(${Math.round(cs * .06)}px)`; g.beginPath(); g.ellipse(cx + cs * .06, cy + cs * .5, cs * .5, cs * .14, -.06, 0, TAU); g.fill(); g.restore();
      const come = smooth(0, 1, prog(api, u, 'open', 0, 1.8)), turn = smooth(0, 1, prog(api, u, 'end', .3, 1.6)), sw = Math.sin(t * 1.25) * .1 + Math.sin(t * .53) * .05 + Math.sin(turn * Math.PI) * .5;
      g.save(); g.globalAlpha = come; cap(g, cx + (1 - come) * cs * .3, cy - (1 - come) * cs * .2, cs, t, turn, sw); g.restore();
      /* the diploma slides in with the name, on the free side */
      const dk = smooth(0, 1, prog(api, u, 'couple', 0, 1.6));
      if (dk > 0 && wide) scroll(g, C.x - side * .5 - (1 - dk) * side * .4, C.y + C.h * .66, Math.min(side * .7, 300), Math.min(22, side * .06), dk);
      /* hall light and gold dust; a shower of glints at the ending */
      glow(g, cx, cy - cs * .3, cs * 1.2, '#ffd99a', .06);
      motes(api, t, mob ? 30 : 60, '#f3d68f', 5, .35);
      if (turn > 0) motes(api, t * 1.6, mob ? 30 : 70, '#ffe7a8', 9, .5 * Math.sin(turn * Math.PI) + .2 * turn);
      vignette(api, .5, '0,0,12', .4); grain(api, .045, t);
    };
  }
};
