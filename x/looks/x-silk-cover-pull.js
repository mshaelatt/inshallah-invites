/* Silk Cover Pull (Car reveal): a dark studio with one long softbox overhead. A car stands under black silk;
   as the card opens the silk slides off towards the back, gathering into folds, and the gloss body appears with
   the softbox running along its shoulder. The headlights come on with the invitation, the date stands on a
   plate in front of the car, and the reflection lies on the polished floor. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, motes, at, prog, smooth, grainCSS } from '../lib.js';

/* the side profile, nose on the left: x along the car's length, y height above the ground, both in car lengths */
const TOP = [[0, .088], [.02, .112], [.12, .136], [.25, .152], [.37, .172], [.46, .236], [.55, .254], [.64, .25], [.76, .216], [.88, .186], [.97, .18], [1, .156], [.998, .085], [.97, .052]];
const WR = .074, WF = .19, WB = .8;
const topAt = x => { if (x <= 0) return TOP[0][1]; for (let i = 1; i < 12; i++) { const [a, b] = [TOP[i - 1], TOP[i]]; if (x <= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return .16; };
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

export default {
  name: 'Silk Cover Pull', theme: '#07080a',
  fn: "'Oswald','Helvetica Neue',Arial,sans-serif", ft: "'Barlow','Helvetica Neue',Arial,sans-serif",
  vcol: ['#07080a', '#15171b', '#5a5f68'],
  demo: { groom: { name: 'The Noor GT Reveal', short: 'Noor GT', parents: 'presented by Al Noor Motors' }, solo: true, event: { label: 'Car reveal' },
    bismillah: false, arabic: false, ending: 'Drive safe', blessing: { show: false },
    intro: { line1: 'Under the cover, something fast', line2: 'You are invited to the unveiling of' }, closing: { english: 'Test drives after the reveal. Bring your licence.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@300;400;500&family=Barlow:ital,wght@0,300;0,400;1,300&display=swap');
body.x-silk-cover-pull{--bg:#07080a;--ink:#eceef2;--soft:#a3a8b2;--name:#ffffff;--acc:#d9a441;--door:#121418;--seal:#d9a441;--seal2:#f3d38a;--sealInk:#121418;--uiSoft:#d6d9de;
 --mk:linear-gradient(100deg,#9aa0aa,#ffffff 40%,#8a9099 70%,#e8ebf0)}
body.x-silk-cover-pull #card{top:40%;height:min(60svh,560px);width:min(88vw,470px)}
@media(max-width:600px){body.x-silk-cover-pull #card{top:39%;height:min(62svh,560px)}}
body.x-silk-cover-pull #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:${grainCSS(.08, 1.3)},linear-gradient(175deg,rgba(32,35,41,.9),rgba(12,13,16,.94));
 -webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px rgba(255,255,255,.08),0 30px 70px rgba(0,0,0,.6)}
body.x-silk-cover-pull #card:after{content:"";position:absolute;left:14px;right:14px;top:14px;height:2px;background:linear-gradient(90deg,transparent,#d9a441 30%,#f3d38a 50%,#d9a441 70%,transparent);opacity:.75;pointer-events:none}
body.x-silk-cover-pull .door{background:linear-gradient(175deg,#1d2026,#0c0d10);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 18px 40px rgba(0,0,0,.5)}
body.x-silk-cover-pull .k{font-family:'Oswald',sans-serif;font-weight:400;letter-spacing:.34em;color:var(--acc)}
body.x-silk-cover-pull .nm{text-transform:uppercase;letter-spacing:.06em;font-weight:500;background:linear-gradient(100deg,#9aa0aa,#ffffff 40%,#8a9099 70%,#e8ebf0);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-silk-cover-pull .day,body.x-silk-cover-pull .tm{font-family:'Oswald',sans-serif;font-weight:300}
body.x-silk-cover-pull .rule{height:1px;background:linear-gradient(90deg,transparent,#d9a441,transparent)}
body.x-silk-cover-pull .orn{color:var(--acc)}
body.x-silk-cover-pull .btn{background:rgba(20,22,26,.9);color:#eceef2;border-color:rgba(217,164,65,.4)}body.x-silk-cover-pull .btn.solid{background:#d9a441;color:#121418;border-color:#d9a441}`,

  draw(api) {
    const N = noise(31);
    const lay = () => cached(api, 'lay', () => { const W = api.W, H = api.H, C = api.CR, L = Math.min(W * (W < 700 ? .96 : .86), 1150), base = H - Math.max(22, H * .05);
      return { L, x0: (W - L) / 2, base }; });
    const body = (g, x0, b, L) => { g.beginPath(); g.moveTo(x0 + .006 * L, b - .052 * L); g.lineTo(x0, b - TOP[0][1] * L); for (let i = 1; i < TOP.length - 1; i++) { const [x, y] = TOP[i], [x2, y2] = TOP[i + 1]; g.quadraticCurveTo(x0 + x * L, b - y * L, x0 + (x + x2) / 2 * L, b - (y + y2) / 2 * L); } g.lineTo(x0 + TOP[TOP.length - 1][0] * L, b - TOP[TOP.length - 1][1] * L);
      g.lineTo(x0 + (WB + WR * 1.15) * L, b - .056 * L); g.arc(x0 + WB * L, b - WR * L, WR * 1.15 * L, 0, Math.PI, true);
      g.lineTo(x0 + (WF + WR * 1.15) * L, b - .056 * L); g.arc(x0 + WF * L, b - WR * L, WR * 1.15 * L, 0, Math.PI, true); g.closePath(); };
    const wheel = (g, cx, cy, r, spin) => {
      g.fillStyle = '#060607'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      const rim = g.createRadialGradient(cx - r * .2, cy - r * .3, r * .05, cx, cy, r * .72); rim.addColorStop(0, '#5b6068'); rim.addColorStop(.7, '#24272c'); rim.addColorStop(1, '#101114');
      g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, r * .7, 0, TAU); g.fill();
      g.fillStyle = '#b8862e'; g.beginPath(); g.arc(cx, cy, r * .5, -2.3, -1.1); g.arc(cx, cy, r * .36, -1.1, -2.3, true); g.fill();
      for (let i = 0; i < 10; i++) { const a = spin + i * TAU / 10, up = Math.max(0, -Math.sin(a)); g.strokeStyle = `rgba(${150 + up * 90},${156 + up * 90},${168 + up * 80},${.45 + up * .4})`; g.lineWidth = r * .05; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .13, cy + Math.sin(a) * r * .13); g.lineTo(cx + Math.cos(a + .08) * r * .67, cy + Math.sin(a + .08) * r * .67); g.stroke(); }
      g.strokeStyle = 'rgba(40,42,46,1)'; g.lineWidth = r * .06; g.beginPath(); g.arc(cx, cy, r * .85, 0, TAU); g.stroke();
      g.strokeStyle = 'rgba(220,224,232,.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, r * .69, -2.6, -.9); g.stroke();
      g.fillStyle = '#2a2d33'; g.beginPath(); g.arc(cx, cy, r * .12, 0, TAU); g.fill(); };
    /* the car with its studio reflections, made once (it does not move) */
    const car = () => cached(api, 'car', () => { const { L, x0, base } = lay(), W = api.W, H = api.H, [c, g] = canvas(W * api.DPR, H * api.DPR); g.scale(api.DPR, api.DPR);
      g.save(); body(g, x0, base, L); const bg = g.createLinearGradient(0, base - .26 * L, 0, base); bg.addColorStop(0, '#22252b'); bg.addColorStop(.45, '#0c0d10'); bg.addColorStop(.7, '#16181c'); bg.addColorStop(1, '#050506');
      g.fillStyle = bg; g.fill(); g.clip();
      /* the softbox along the shoulder */
      g.filter = 'blur(6px)'; const sb = g.createLinearGradient(x0, 0, x0 + L, 0); sb.addColorStop(0, 'rgba(255,255,255,0)'); sb.addColorStop(.2, 'rgba(235,240,250,.55)'); sb.addColorStop(.55, 'rgba(255,255,255,.95)'); sb.addColorStop(.85, 'rgba(235,240,250,.4)'); sb.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sb; g.beginPath(); g.moveTo(x0, base - .118 * L); g.bezierCurveTo(x0 + L * .3, base - .142 * L, x0 + L * .7, base - .158 * L, x0 + L, base - .15 * L); g.lineTo(x0 + L, base - .138 * L); g.bezierCurveTo(x0 + L * .7, base - .146 * L, x0 + L * .3, base - .13 * L, x0, base - .108 * L); g.fill();
      g.fillStyle = 'rgba(160,170,190,.12)'; g.fillRect(x0, base - .05 * L, L, .02 * L); g.filter = 'none';
      /* window glass */
      g.beginPath(); g.moveTo(x0 + .39 * L, base - .176 * L); g.quadraticCurveTo(x0 + .47 * L, base - .236 * L, x0 + .55 * L, base - .242 * L); g.quadraticCurveTo(x0 + .66 * L, base - .24 * L, x0 + .74 * L, base - .206 * L); g.lineTo(x0 + .7 * L, base - .178 * L); g.closePath();
      const gl = g.createLinearGradient(0, base - .25 * L, 0, base - .18 * L); gl.addColorStop(0, '#2c3038'); gl.addColorStop(.5, '#08090b'); gl.addColorStop(1, '#14161a'); g.fillStyle = gl; g.fill();
      g.strokeStyle = 'rgba(200,205,215,.3)'; g.lineWidth = 1; g.stroke();
      /* panel lines, a side intake and the shut lines */
      g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + .37 * L, base - .17 * L); g.quadraticCurveTo(x0 + .35 * L, base - .1 * L, x0 + .38 * L, base - .06 * L); g.moveTo(x0 + .66 * L, base - .2 * L); g.lineTo(x0 + .64 * L, base - .07 * L); g.stroke();
      g.fillStyle = '#030304'; g.beginPath(); g.moveTo(x0 + .66 * L, base - .13 * L); g.quadraticCurveTo(x0 + .7 * L, base - .14 * L, x0 + .73 * L, base - .12 * L); g.lineTo(x0 + .7 * L, base - .09 * L); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(230,235,245,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0 + .05 * L, base - .1 * L); g.bezierCurveTo(x0 + .3 * L, base - .115 * L, x0 + .6 * L, base - .125 * L, x0 + .96 * L, base - .13 * L); g.stroke();
      g.restore();
      /* rim light round the top edge */
      g.save(); g.beginPath(); g.moveTo(x0, base - TOP[0][1] * L); for (let i = 1; i < 11; i++) { const [x, y] = TOP[i], [x2, y2] = TOP[i + 1]; g.quadraticCurveTo(x0 + x * L, base - y * L, x0 + (x + x2) / 2 * L, base - (y + y2) / 2 * L); }
      const rl = g.createLinearGradient(x0, 0, x0 + L, 0); rl.addColorStop(0, 'rgba(255,255,255,.1)'); rl.addColorStop(.45, 'rgba(255,255,255,.75)'); rl.addColorStop(1, 'rgba(255,255,255,.15)'); g.strokeStyle = rl; g.lineWidth = 1.6; g.stroke(); g.restore();
      g.fillStyle = '#020203'; for (const wx of [WF, WB]) { g.beginPath(); g.arc(x0 + wx * L, base - WR * L, WR * 1.12 * L, Math.PI, 0); g.lineTo(x0 + (wx + WR * 1.12) * L, base - WR * L); g.fill(); }
      wheel(g, x0 + WF * L, base - WR * L, WR * L, .3); wheel(g, x0 + WB * L, base - WR * L, WR * L, 1.1);
      return c; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), { L, x0, base } = lay(), mob = api.mobile;
      /* the studio: black, a long softbox overhead, a polished floor */
      g.fillStyle = '#060709'; g.fillRect(0, 0, W, H);
      const fl = base - .02 * L; const fg = g.createLinearGradient(0, fl - L * .25, 0, H); fg.addColorStop(0, '#060709'); fg.addColorStop(.5, '#111317'); fg.addColorStop(1, '#08090b'); g.fillStyle = fg; g.fillRect(0, fl - L * .25, W, H);
      glow(g, W / 2, -H * .05, Math.max(W, H) * .6, '#9fb0cc', .12); glow(g, W / 2, fl, L * .6, '#8794aa', .1);
      g.fillStyle = 'rgba(240,244,255,.9)'; g.filter = 'blur(8px)'; g.fillRect(W / 2 - L * .35, -20, L * .7, 24); g.filter = 'none';
      /* the reveal: how far the silk has been drawn back */
      const r = smooth(2.6, 9.5, T.raw), on = prog(api, u, 'invite', 0, 1.5);
      /* reflection on the floor, then the car */
      const cc = car();
      g.save(); g.globalAlpha = .22 * r; g.translate(0, base * 2); g.scale(1, -1); g.drawImage(cc, 0, 0, W, H); g.restore();
      const rf = g.createLinearGradient(0, base, 0, base + L * .14); rf.addColorStop(0, 'rgba(8,9,11,0)'); rf.addColorStop(1, 'rgba(8,9,11,1)'); g.fillStyle = rf; g.fillRect(0, base, W, L * .14 + 2);
      g.save(); g.fillStyle = 'rgba(0,0,0,.75)'; g.filter = 'blur(10px)'; g.beginPath(); g.ellipse(x0 + L / 2, base, L * .5, L * .02, 0, 0, TAU); g.fill(); g.restore();
      g.drawImage(cc, 0, 0, W, H);
      /* headlight and tail light */
      if (on > 0) { const hx = x0 + .03 * L, hy = base - .118 * L; g.save(); g.strokeStyle = `rgba(235,245,255,${on})`; g.lineWidth = Math.max(2, L * .004); g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + .07 * L, hy - .012 * L); g.stroke(); g.restore();
        glow(g, hx + .03 * L, hy, L * .07, '#dfeaff', .5 * on); glow(g, hx - .02 * L, hy + .02 * L, L * .2, '#a8c4ff', .12 * on);
        g.save(); g.strokeStyle = `rgba(255,40,30,${on})`; g.lineWidth = Math.max(2, L * .004); g.beginPath(); g.moveTo(x0 + .955 * L, base - .178 * L); g.lineTo(x0 + .998 * L, base - .16 * L); g.stroke(); g.restore(); glow(g, x0 + .98 * L, base - .17 * L, L * .05, '#ff3020', .35 * on); }
      /* the silk: it hugs the car's top, gathers at its leading edge as it is drawn back and falls to the floor behind */
      if (r < 1) { const lead = -.03 + r * 1.25, tail = 1.04 + Math.max(0, r - .35) * 1.1, n = mob ? 70 : 140, pts = [], bunch = .02 + r * .06;
        for (let i = 0; i <= n; i++) { const f = i / n, x = lead + (tail - lead) * f, over = x <= 1.02, h = over ? topAt(Math.max(0, x)) + .012 : Math.max(0, .17 - (x - 1.02) * 1.6), lift = Math.max(0, 1 - (x - lead) / bunch) * .03;
          pts.push([x0 + x * L, base - (h + lift + Math.sin(f * 40 + t * .6) * .002) * L]); }
        g.save(); g.beginPath(); g.moveTo(pts[0][0], base + 2); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(pts[n][0], base + 2);
        for (let i = n; i >= 0; i -= 2) g.lineTo(pts[i][0], base + 2 + Math.sin(i * .7 + t) * 2); g.closePath();
        g.fillStyle = '#0a0a0c'; g.fill(); g.clip(); g.filter = mob ? 'none' : 'blur(3px)';
        /* folds: sheen that runs along the cloth, tighter where it gathers */
        for (let i = 0; i <= n; i++) { const f = i / n, x = pts[i][0], d = (x - (x0 + lead * L)) / L, fr = 1 / (.004 + d * .9), sh = .5 + .5 * Math.sin(d * 45 * Math.min(4, 1 + fr * .02) + fbm(N, f * 8, t * .05, 2) * 6);
          const nz = fbm(N, d * 16 + t * .01, f * .5, 3), a = Math.pow(smooth(.35, .75, nz), 2) * (mob ? .2 : .28) * (.4 + .6 * sh); g.fillStyle = `rgba(150,158,176,${a})`; g.fillRect(x, pts[i][1] - 4, (tail - lead) * L / n + 1, base - pts[i][1] + 8); }
        const sg = g.createLinearGradient(0, base - .27 * L, 0, base); sg.addColorStop(0, 'rgba(210,218,235,.35)'); sg.addColorStop(.12, 'rgba(120,128,145,.08)'); sg.addColorStop(.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.5)'); g.filter = 'none'; g.fillStyle = sg; g.fillRect(0, 0, W, H);
        g.restore(); g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); const hl = g.createLinearGradient(x0, 0, x0 + L, 0); hl.addColorStop(0, 'rgba(220,226,240,.15)'); hl.addColorStop(.5, 'rgba(230,236,250,.55)'); hl.addColorStop(1, 'rgba(220,226,240,.1)'); g.strokeStyle = hl; g.lineWidth = 1.5; g.stroke(); g.restore(); }
      /* the plate on its stand, in front of the car, with the date */
      const pd = prog(api, u, 'date', 0, 1.6); if (pd > 0) { const E = api.EV(), txt = `${String(E.D).padStart(2, '0')} ${MON[E.M - 1]} ${E.Y}`, pw = Math.min(L * .26, 220), ph = pw * .22, px = x0 + L * .5, py = base - WR * L * .55;
        g.save(); g.translate(px, py); g.scale(1, smooth(0, 1, pd)); g.globalAlpha = Math.min(1, pd * 2);
        g.fillStyle = '#2a2c30'; g.fillRect(-2, ph / 2, 4, base - py - ph / 2); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 14; g.shadowOffsetY = 6;
        const pl = g.createLinearGradient(0, -ph / 2, 0, ph / 2); pl.addColorStop(0, '#fbfbf8'); pl.addColorStop(1, '#d9dad6'); g.fillStyle = pl; g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, ph * .14); g.fill(); g.shadowColor = 'transparent';
        g.strokeStyle = '#1b1c1f'; g.lineWidth = Math.max(1, ph * .05); g.beginPath(); g.roundRect(-pw / 2 + ph * .1, -ph / 2 + ph * .1, pw - ph * .2, ph * .8, ph * .1); g.stroke();
        g.fillStyle = '#1e3f9a'; g.fillRect(-pw / 2 + ph * .1, -ph / 2 + ph * .1, ph * .4, ph * .8);
        g.fillStyle = '#141518'; g.font = `500 ${ph * .62}px Oswald,'Arial Narrow',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, ph * .2, ph * .04);
        const gl = g.createLinearGradient(-pw / 2, 0, pw / 2, 0); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.5, 'rgba(255,255,255,.35)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(-pw / 2, -ph / 2, pw, ph * .3);
        g.restore(); }
      /* haze in the light */
      motes(api, t, mob ? 24 : 50, '#c9d4ea', 5, .25, { x: 0, y: 0, w: W, h: base });
      vignette(api, .6, '0,0,0', .4); grain(api, .05, t);
    };
  }
};
