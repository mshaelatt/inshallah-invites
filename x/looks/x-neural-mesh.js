/* Neural Mesh (Machine learning conference): a deep violet space where a network of glowing nodes turns slowly in
   3D. Nodes nearer the eye are larger and sharper, those far away soft. Signals run along the links as pulses of
   light; with each part of the invitation more of the network wakes, layer by layer, until the whole mesh is lit. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const VI = '#a78bff', PK = '#ff7ad9', CY = '#7fe8ff';

export default {
  name: 'Neural Mesh', theme: '#0c0820',
  fn: "'Inter Tight','Helvetica Neue',Arial,sans-serif", ft: "'Inter Tight','Helvetica Neue',Arial,sans-serif",
  vcol: ['#0c0820', '#1d1542', VI],
  demo: { groom: { name: 'Kerala Machine Learning Summit 2027', short: 'KMLS', parents: 'organised by Al Noor Ventures' }, solo: true, event: { label: 'Conference' },
    bismillah: false, arabic: false, ending: 'See you there', blessing: { show: false },
    intro: { line1: 'Ideas worth sharing', line2: 'You are invited to' }, closing: { english: 'Register early. Seats are limited.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,200;0,300;0,400;0,600;0,800;1,300&family=JetBrains+Mono:wght@400&display=swap');
body.x-neural-mesh{--bg:#0c0820;--ink:#f2eeff;--soft:#d4cbf7;--name:#ffffff;--acc:${VI};--door:#140f30;--seal:#7c5cff;--seal2:#c9b8ff;--sealInk:#ffffff;--uiSoft:#f2eeff;
 --mk:linear-gradient(120deg,${CY},#ffffff 35%,${VI} 65%,${PK})}
body.x-neural-mesh #card:before{content:"";position:absolute;inset:0;border-radius:26px;background:linear-gradient(160deg,rgba(60,40,140,.28),rgba(20,14,52,.5) 50%,rgba(40,20,90,.35));-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 0 0 1px rgba(190,170,255,.22),0 30px 80px rgba(5,0,25,.6)}
body.x-neural-mesh #card:after{content:"";position:absolute;inset:0;border-radius:26px;pointer-events:none;background:radial-gradient(ellipse at 20% 0%,rgba(167,139,255,.25),transparent 50%),radial-gradient(ellipse at 100% 100%,rgba(255,122,217,.14),transparent 50%)}
body.x-neural-mesh .nm{font-family:var(--fn);font-weight:800;line-height:1.02;letter-spacing:-.02em;font-size:calc(clamp(28px,9.6cqw,56px)*var(--fs,1));animation:xnmW 6s ease-in-out infinite;background:linear-gradient(100deg,#fff,#d9ccff 50%,#fff);-webkit-background-clip:text;background-clip:text;color:transparent}
@keyframes xnmW{0%,100%{font-weight:800;letter-spacing:-.02em}50%{font-weight:300;letter-spacing:.01em}}
body.x-neural-mesh .k{font-family:'JetBrains Mono',monospace;letter-spacing:.28em;color:${CY}}
body.x-neural-mesh .day{font-weight:200;letter-spacing:-.05em}
body.x-neural-mesh .tm,body.x-neural-mesh .vn,body.x-neural-mesh .mkt{font-family:'Inter Tight',sans-serif;font-weight:600;letter-spacing:-.01em}
body.x-neural-mesh .l1,body.x-neural-mesh .par,body.x-neural-mesh .wd,body.x-neural-mesh .pl,body.x-neural-mesh .en,body.x-neural-mesh .msg{font-style:normal;font-weight:300}
body.x-neural-mesh .rule{height:2px;background:linear-gradient(90deg,transparent,${CY},${VI},${PK},transparent)}
body.x-neural-mesh .orn{color:${VI}}
body.x-neural-mesh .door{background:linear-gradient(160deg,#211a4a,#130e2e);box-shadow:inset 0 0 0 1px rgba(190,170,255,.3)}
body.x-neural-mesh .door.l{border-radius:26px 0 0 26px}body.x-neural-mesh .door.r{border-radius:0 26px 26px 0}
body.x-neural-mesh #seal{font-family:'Inter Tight',sans-serif;font-weight:600;box-shadow:0 0 30px rgba(167,139,255,.6)}
body.x-neural-mesh #cardHint{font-family:'JetBrains Mono',monospace;color:${CY}}
body.x-neural-mesh .btn{background:rgba(20,15,48,.9);color:#f2eeff;border-color:rgba(190,170,255,.4)}body.x-neural-mesh .btn.solid{background:${VI};color:#0c0820;border-color:${VI}}`,

  draw(api) {
    /* nodes in a loose sphere, in layers; links to near neighbours; each link has its own signal timing */
    const net = () => cached(api, 'net', () => { const R = rng(77), n = api.mobile ? 90 : 150, N = [];
      for (let i = 0; i < n; i++) { const u = R() * 2 - 1, a = R() * TAU, r = .55 + Math.pow(R(), .6) * .45, s = Math.sqrt(1 - u * u); N.push({ x: Math.cos(a) * s * r * 1.5, y: u * r, z: Math.sin(a) * s * r, l: Math.floor(R() * 5), ph: R() * TAU, c: R() }); }
      const L = []; for (let i = 0; i < n; i++) { const d = N.map((b, j) => [j, Math.hypot(b.x - N[i].x, b.y - N[i].y, b.z - N[i].z)]).filter(x => x[0] !== i).sort((a, b) => a[1] - b[1]);
        for (const [j, dd] of d.slice(0, 3)) if (j > i || !L.some(e => e.a === j && e.b === i)) L.push({ a: i, b: j, d: dd, sp: .25 + R() * .5, o: R() }); }
      return { N, L }; });
    const dot = cached(api, 'dot', () => { const [c, q] = canvas(64, 64), r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,255,255,.9)'); r.addColorStop(.4, 'rgba(255,255,255,.25)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return c; });
    const tint = {}, tinted = col => tint[col] || (tint[col] = (() => { const [c, q] = canvas(64, 64); q.drawImage(dot, 0, 0); q.globalCompositeOperation = 'source-atop'; const r = q.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffff'); r.addColorStop(.25, col); r.addColorStop(1, col); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return c; })());

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P;
      const bg = g.createRadialGradient(W * .5, H * .45, 0, W * .5, H * .5, Math.hypot(W, H) * .6); bg.addColorStop(0, '#1d1446'); bg.addColorStop(.6, '#0e0a26'); bg.addColorStop(1, '#06040f'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      glow(g, W * .15, H * .85, Math.max(W, H) * .5, PK, .08); glow(g, W * .85, H * .15, Math.max(W, H) * .5, CY, .07);
      /* how much of the network is awake: one more layer for each part */
      const wake = smooth(0, .8, P) * 5 + .6, { N, L } = net(), S = Math.max(W * .48, H * .52), ry = t * .06 + P * 1.2, rx = .35 + Math.sin(t * .05) * .1, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), F = 2.6;
      const pts = N.map(p => { let x = p.x * cy + p.z * sy, z = -p.x * sy + p.z * cy, y = p.y * cx - z * sx; z = p.y * sx + z * cx; const k = F / (F + z); return { X: W / 2 + x * S * k, Y: H / 2 + y * S * k, k, z, on: smooth(p.l, p.l + 1, wake), p }; });
      /* links: thin lines, brighter when both ends are awake, nearer ones stronger */
      g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (const e of L) { const A = pts[e.a], B = pts[e.b], on = Math.min(A.on, B.on), dep = (A.k + B.k) / 2; if (on <= .01) continue;
        g.strokeStyle = `rgba(167,139,255,${.06 + .22 * on * (dep - .6)})`; g.lineWidth = .6 + dep * .6; g.beginPath(); g.moveTo(A.X, A.Y); g.lineTo(B.X, B.Y); g.stroke();
        /* the signal: a short bright dash running along the link */
        const f = (t * e.sp + e.o) % 1, x = A.X + (B.X - A.X) * f, y = A.Y + (B.Y - A.Y) * f, a = on * Math.sin(f * Math.PI) * .9;
        if (a > .05) { const col = e.o < .33 ? CY : e.o < .66 ? PK : '#ffffff', z = 5 + dep * 7; g.globalAlpha = a; g.drawImage(tinted(col), x - z, y - z, z * 2, z * 2); g.globalAlpha = 1; } }
      /* nodes, far to near */
      pts.sort((a, b) => b.z - a.z);
      for (const q of pts) { const pulse = .6 + .4 * Math.sin(t * 2 + q.p.ph), on = q.on, z = (3 + q.k * 9) * (.5 + .5 * on) * (.8 + pulse * .3), col = q.p.c < .6 ? VI : q.p.c < .8 ? CY : PK;
        g.globalAlpha = (.18 + .82 * on) * Math.min(1, q.k * .9); g.drawImage(tinted(col), q.X - z * 2, q.Y - z * 2, z * 4, z * 4); }
      g.globalAlpha = 1; g.restore();
      /* fine depth haze and grain */
      vignette(api, .55, '4,2,12', .4); grain(api, .05, t);
    };
  }
};
