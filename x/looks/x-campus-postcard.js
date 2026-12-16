/* Campus Postcard (Alumni Homecoming): an old linen-finish postcard of the campus clock tower, in the saturated
   colours those cards were printed in: a teal sky going to cream, fat summer clouds, red brick and a green copper roof,
   clipped lawns and round trees. The linen weave shows through everything. Clouds drift and a few birds cross; the
   tower clock's hands sweep round as the invitation goes on. A postage stamp and a wavy cancellation are struck at
   the opening, and "Greetings from" with big block letters reads beside the card. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth } from '../lib.js';

export default {
  name: 'Campus Postcard', theme: '#5fa8b8',
  fn: "'Pacifico',cursive", ft: "'Cabin','Helvetica Neue',Arial,sans-serif",
  vcol: ['#5fa8b8', '#3f8090', '#f3e3b6'],
  demo: { groom: { name: 'Al Noor Public School', short: 'Al Noor', parents: 'Batch of 2007' }, solo: true, event: { label: 'Alumni meet' },
    bismillah: false, arabic: false, ending: 'Wish you were here.', blessing: { show: false },
    intro: { line1: 'Back to where it all began', line2: 'You are invited to the alumni meet of' }, closing: { english: 'Come back, catch up, and make new memories.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Pacifico&family=Cabin:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Alfa+Slab+One&display=swap');
body.x-campus-postcard{--bg:#5fa8b8;--ink:#2a2420;--soft:#6a5a4a;--name:#b2402a;--acc:#2f7f8c;--door:#f6ecd4;--seal:#b2402a;--seal2:#d9604a;--sealInk:#fff6e4;--uiSoft:#2a2420;
 --mk:linear-gradient(90deg,#b2402a,#e08a3a)}
body.x-campus-postcard #card:before{content:"";position:absolute;inset:0;border-radius:4px;
 background:repeating-linear-gradient(0deg,rgba(120,90,50,.045) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(120,90,50,.045) 0 1px,transparent 1px 3px),#f6ecd4;
 box-shadow:0 2px 4px rgba(30,40,40,.25),0 24px 48px rgba(20,40,50,.35)}
body.x-campus-postcard #card:after{content:"";position:absolute;left:8%;right:8%;bottom:6%;height:0;border-top:1.5px solid rgba(178,64,42,.45);pointer-events:none}
body.x-campus-postcard .nm{font-weight:400;line-height:1.25;font-size:calc(clamp(26px,8.6cqw,48px)*var(--fs,1))}
body.x-campus-postcard .amp{font-family:'Pacifico',cursive;color:#2f7f8c}
body.x-campus-postcard .k{font-family:'Cabin',sans-serif;font-weight:700;letter-spacing:.28em;color:#2f7f8c}
body.x-campus-postcard .day{font-family:'Alfa Slab One',serif;font-weight:400;color:#b2402a;letter-spacing:-.01em}
body.x-campus-postcard .tm,body.x-campus-postcard .vn{font-family:'Cabin',sans-serif;font-weight:700}
body.x-campus-postcard .mon{font-family:'Cabin',sans-serif;font-weight:700}
body.x-campus-postcard .en{font-family:'Pacifico',cursive;font-style:normal;color:#b2402a}
body.x-campus-postcard .rule{height:2px;background:#b2402a}
body.x-campus-postcard .orn{color:#2f7f8c}
body.x-campus-postcard .door{background:#f6ecd4}
body.x-campus-postcard #seal{font-family:'Pacifico',cursive}
body.x-campus-postcard .btn{background:#f6ecd4;color:#2a2420;border-color:rgba(0,0,0,.12)}body.x-campus-postcard .btn.solid{background:#b2402a;color:#fff6e4;border-color:#b2402a}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || W < 600, ground = mob ? C.y + C.h + (H - C.y - C.h) * .3 : H * .78;
      const tw = mob ? 64 : Math.min(120, C.x * .32), tx = mob ? W * .5 : C.x * .46, clockY = mob ? C.y * .55 : Math.max(H * .2, C.y + 40, tw * 2.05), top = clockY - tw * 1.55;
      return { W, H, C, mob, ground, tw, tx, clockY, top }; };
    /* the printed scene, once: sky, lawns, trees, the tower body */
    const scene = () => cached(api, 'scene', () => { const G = geo(), W = G.W, H = G.H, [c, g] = canvas(W, H), r = rng(21);
            const lw = g.createLinearGradient(0, G.ground, 0, H); lw.addColorStop(0, '#6fa83c'); lw.addColorStop(1, '#3e7a28'); g.fillStyle = lw; g.fillRect(0, G.ground, W, H - G.ground);
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,200,.06)' : 'rgba(0,40,0,.05)'; g.beginPath(); g.moveTo(W * (i / 12), H); g.lineTo(W * ((i + 1) / 12), H); g.lineTo(G.tx + (i - 6) * 6, G.ground); g.fill(); }
      g.fillStyle = '#e8d6a8'; g.beginPath(); g.moveTo(G.tx - G.tw * .25, G.ground); g.lineTo(G.tx + G.tw * .25, G.ground); g.lineTo(G.tx + W * .12, H); g.lineTo(G.tx - W * .12, H); g.fill();
      /* buildings either side of the tower, low and long, with rows of windows */
      [[-1], [1]].forEach(([sd]) => { const bw = G.tw * 2.6, bh = G.tw * 1.05, bx = G.tx + sd * (G.tw * .5 + bw / 2) - bw / 2, by = G.ground - bh;
        g.fillStyle = '#b8563a'; g.fillRect(bx, by, bw, bh); g.fillStyle = '#7a3a2a'; g.fillRect(bx - 3, by - 6, bw + 6, 7);
        for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { g.fillStyle = '#f3e7c8'; g.fillRect(bx + bw * (.06 + i * .155), by + bh * (.2 + j * .42), bw * .08, bh * .26); g.fillStyle = '#2d3a4a'; g.fillRect(bx + bw * (.065 + i * .155), by + bh * (.22 + j * .42), bw * .07, bh * .22); } });
      /* the tower */
      const tb = G.ground, tt = G.clockY + G.tw * .6, x0 = G.tx - G.tw / 2;
      const br = g.createLinearGradient(x0, 0, x0 + G.tw, 0); br.addColorStop(0, '#c05a3c'); br.addColorStop(.7, '#a84a32'); br.addColorStop(1, '#7c3424'); g.fillStyle = br; g.fillRect(x0, tt, G.tw, tb - tt);
      g.fillStyle = 'rgba(255,240,220,.85)'; for (let y = tt; y < tb; y += G.tw * .16) { g.fillRect(x0, y, G.tw * .08, G.tw * .08); g.fillRect(x0 + G.tw * .92, y + G.tw * .08, G.tw * .08, G.tw * .08); }
      for (let j = 0; j < 3; j++) { const wy = tt + (tb - tt) * (.2 + j * .26); g.fillStyle = '#2d3a4a'; g.beginPath(); g.moveTo(G.tx - G.tw * .12, wy + G.tw * .35); g.lineTo(G.tx - G.tw * .12, wy + G.tw * .08); g.arc(G.tx, wy + G.tw * .08, G.tw * .12, Math.PI, 0); g.lineTo(G.tx + G.tw * .12, wy + G.tw * .35); g.fill(); }
      /* the clock stage and the copper roof */
      g.fillStyle = '#d9c9a2'; g.fillRect(x0 - G.tw * .08, G.clockY - G.tw * .62, G.tw * 1.16, G.tw * 1.25); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x0 + G.tw * .9, G.clockY - G.tw * .62, G.tw * .18, G.tw * 1.25);
      g.fillStyle = '#7a3a2a'; g.fillRect(x0 - G.tw * .14, G.clockY - G.tw * .7, G.tw * 1.28, G.tw * .1);
      const rf = g.createLinearGradient(x0, 0, x0 + G.tw, 0); rf.addColorStop(0, '#7fc0a2'); rf.addColorStop(1, '#3f8a72'); g.fillStyle = rf;
      g.beginPath(); g.moveTo(x0 - G.tw * .1, G.clockY - G.tw * .7); g.lineTo(G.tx, G.top); g.lineTo(x0 + G.tw * 1.1, G.clockY - G.tw * .7); g.fill();
      g.strokeStyle = '#2a2420'; g.lineWidth = 2; g.beginPath(); g.moveTo(G.tx, G.top); g.lineTo(G.tx, G.top - G.tw * .35); g.stroke();
      /* round trees in front */
      for (let i = 0; i < (G.mob ? 7 : 12); i++) { const x = r() * W, y = G.ground + r() * 10, R = (G.mob ? 14 : 24) + r() * 16;
        const tg = g.createRadialGradient(x - R * .3, y - R * .9, R * .1, x, y - R * .6, R * 1.1); tg.addColorStop(0, '#7cb84a'); tg.addColorStop(1, '#2a5a1e'); g.fillStyle = '#4a3020'; g.fillRect(x - 2, y - R * .3, 4, R * .5); g.fillStyle = tg; g.beginPath(); g.arc(x, y - R * .7, R, 0, TAU); g.fill(); }
      return c; });
    /* linen: the crosshatch of the card's surface */
    const linen = () => cached(api, 'lin', () => { const [c, g] = canvas(6, 6); g.fillStyle = 'rgba(255,255,255,0)'; g.fillRect(0, 0, 6, 6);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, 6, 1); g.fillRect(0, 3, 3, 1); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, 2, 6, 1); g.fillRect(2, 0, 1, 6); g.fillRect(5, 0, 1, 3); return c; });
    const cloud = (s, seed) => cached(api, 'cl' + seed + ':' + Math.round(s), () => { const [c, g] = canvas(s * 2.4, s * 1.3), r = rng(seed);
      for (let i = 0; i < 9; i++) { const x = s * (.4 + r() * 1.6), y = s * (.55 + r() * .35), R = s * (.25 + r() * .3), q = g.createRadialGradient(x - R * .2, y - R * .4, R * .1, x, y, R);
        q.addColorStop(0, '#ffffff'); q.addColorStop(.75, '#f2eee2'); q.addColorStop(1, 'rgba(210,214,210,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); } return c; });
    const block = (txt, fs) => cached(api, 'bk' + txt + Math.round(fs) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const [m, q] = canvas(10, 10); q.font = `${fs}px 'Alfa Slab One',serif`; const w = q.measureText(txt).width + fs * .5, [c, g] = canvas(w, fs * 1.5);
      g.font = q.font; g.textBaseline = 'top'; for (let i = 8; i > 0; i--) { g.fillStyle = '#6a2a1a'; g.fillText(txt, fs * .1 + i * fs * .012, fs * .1 + i * fs * .012); }
      g.lineWidth = fs * .08; g.strokeStyle = '#fff6e4'; g.lineJoin = 'round'; g.strokeText(txt, fs * .1, fs * .1); const f = g.createLinearGradient(0, fs * .1, 0, fs * 1.1); f.addColorStop(0, '#f6c84a'); f.addColorStop(1, '#e0702a'); g.fillStyle = f; g.fillText(txt, fs * .1, fs * .1); return c; });
    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw;
      const sk = g.createLinearGradient(0, 0, 0, G.ground); sk.addColorStop(0, '#2f8fa6'); sk.addColorStop(.6, '#86c6c4'); sk.addColorStop(1, '#f3e3b6'); g.fillStyle = sk; g.fillRect(0, 0, W, G.ground + 2);
      /* drifting clouds, behind the tower */
      for (let i = 0; i < 4; i++) { const s = G.mob ? 40 : 80 + i * 12, im = cloud(s, i + 2), span = W + im.width, x = ((i * 337 + t * (4 + i * 1.5)) % span) - im.width, y = (G.mob ? 4 : 30) + i * (G.mob ? 14 : 46);
        g.globalAlpha = .9; g.drawImage(im, x, y); g.globalAlpha = 1; }
      g.drawImage(scene(), 0, 0);
      /* the clock face, hands sweeping with the invitation */
      const R = G.tw * .4, cx = G.tx, cy = G.clockY; g.fillStyle = '#fbf6e8'; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.strokeStyle = '#2a2420'; g.lineWidth = Math.max(1.5, R * .08); g.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.lineWidth = Math.max(1, R * .05); g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .78, cy + Math.sin(a) * R * .78); g.lineTo(cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9); g.stroke(); }
      const hrs = 3 + raw * .35, ha = hrs / 12 * TAU - Math.PI / 2, ma = hrs * TAU - Math.PI / 2; g.lineCap = 'round';
      g.lineWidth = Math.max(2, R * .12); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * R * .5, cy + Math.sin(ha) * R * .5); g.stroke();
      g.lineWidth = Math.max(1.4, R * .07); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ma) * R * .78, cy + Math.sin(ma) * R * .78); g.stroke();
      /* birds */
      g.strokeStyle = 'rgba(30,30,40,.7)'; g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { const bx = ((t * 18 + i * 60) % (W + 200)) - 100, by = (G.mob ? 30 : H * .15) + Math.sin(t * .5 + i) * 10 + i * 9, f = Math.sin(t * 6 + i) * 3;
        g.beginPath(); g.moveTo(bx - 6, by - f); g.quadraticCurveTo(bx - 3, by - 3, bx, by); g.quadraticCurveTo(bx + 3, by - 3, bx + 6, by - f); g.stroke(); }
      /* "Greetings from" and the block letters */
      const s0 = api.seg('open') || api.seg('invite'), kg = s0 ? smooth(0, 1, (raw - s0.a - .6) / 1.2) : 1;
      if (kg > 0) { const fs = G.mob ? 34 : Math.min(76, (W - C.x - C.w) * .2), bk = block('CAMPUS', fs), sx = G.mob ? (W - bk.width) / 2 : C.x + C.w + (W - C.x - C.w - bk.width) / 2, sy = G.mob ? C.y + C.h + (H - C.y - C.h) * .12 + 14 : H * .42;
        g.save(); g.globalAlpha = kg; g.translate(0, (1 - kg) * 12); g.fillStyle = '#b2402a'; g.font = `${fs * .42}px 'Pacifico',cursive`; g.textAlign = 'center'; g.save(); g.translate(sx + bk.width * .35, sy - fs * .05); g.rotate(-.08);
        g.lineWidth = 4; g.strokeStyle = 'rgba(255,246,228,.9)'; g.strokeText('Greetings from', 0, 0); g.fillText('Greetings from', 0, 0); g.restore(); g.drawImage(bk, sx, sy); g.restore(); }
      /* stamp and cancellation */
      if (s0) { const d = raw - s0.a - .2; if (d > 0) { const k = smooth(0, 1, d / .35), sw = G.mob ? 34 : 62, sh = sw * 1.2, sx = W - sw - (G.mob ? 8 : 26), sy = G.mob ? 6 : 26;
        g.save(); g.translate(sx + sw / 2, sy + sh / 2); g.rotate(.05); g.scale(1 + (1 - k) * .4, 1 + (1 - k) * .4); g.globalAlpha = k; g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 4; g.shadowOffsetY = 2;
        g.fillStyle = '#fffaf0'; g.fillRect(-sw / 2, -sh / 2, sw, sh); g.shadowColor = 'transparent'; g.fillStyle = '#2f7f8c'; g.fillRect(-sw * .38, -sh * .4, sw * .76, sh * .8);
        g.fillStyle = '#f3e3b6'; g.beginPath(); g.arc(0, -sh * .05, sw * .2, 0, TAU); g.fill(); g.fillStyle = '#fffaf0'; g.font = `700 ${sw * .2}px 'Cabin',sans-serif`; g.textAlign = 'center'; g.fillText('5c', 0, sh * .3);
        g.fillStyle = '#fffaf0'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-sw / 2 + (i + .5) * sw / 9, -sh / 2, sw * .03, 0, TAU); g.arc(-sw / 2 + (i + .5) * sw / 9, sh / 2, sw * .03, 0, TAU); g.fill(); } g.restore();
        const kc = smooth(0, 1, (d - .5) / .3); if (kc > 0) { g.save(); g.globalAlpha = .55 * kc; g.strokeStyle = '#1a1a2a'; g.lineWidth = 1.6; for (let j = 0; j < 4; j++) { g.beginPath(); for (let x = 0; x <= sw * 1.8; x += 3) { const X = sx - sw * .9 + x, Y = sy + sh * .25 + j * 6 + Math.sin(x * .2) * 2.5; x ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
          g.beginPath(); g.arc(sx - sw * .4, sy + sh * .4, sw * .4, 0, TAU); g.stroke(); g.restore(); } } }
      /* the linen weave over everything, and the slightly faded print */
      g.save(); g.fillStyle = g.createPattern(linen(), 'repeat'); g.globalCompositeOperation = 'overlay'; g.fillRect(0, 0, W, H); g.restore();
      vignette(api, .3, '60,40,20', .5); grain(api, .05, t);
    };
  }
};
