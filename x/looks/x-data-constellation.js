/* Data Constellation (Data Science Symposium): a night-blue plot. Hundreds of data points drift as a loose scatter;
   a fitted trend line is drawn through them, then, as the invitation goes on, chosen points brighten into stars and
   are joined one edge at a time until they make a constellation that rings the card. Fine axes, tick labels and a
   slow twinkle keep it a chart and a sky at once. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const CY = '#7fe3ff', GO = '#ffd88a';
export default {
  name: 'Data Constellation', theme: '#060b1d',
  fn: "'IBM Plex Sans','Helvetica Neue',Arial,sans-serif", ft: "'IBM Plex Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#060b1d', '#0f1a3a', CY],
  demo: { groom: { name: 'Kerala Data Science Symposium', short: 'KDSS', parents: 'organised by Al Noor Ventures' }, solo: true, event: { label: 'Symposium' },
    bismillah: false, arabic: false, ending: 'Find the signal', blessing: { show: false },
    intro: { line1: 'Where the numbers start to speak', line2: 'You are invited to' }, closing: { english: 'Talks, posters and a long coffee break.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,600;1,300&family=IBM+Plex+Mono:wght@400&display=swap');
body.x-data-constellation{--bg:#060b1d;--ink:#e9f2ff;--soft:#a9bde0;--name:#ffffff;--acc:${CY};--door:#0b1430;--seal:#1f3b78;--seal2:${CY};--sealInk:#ffffff;--uiSoft:#e9f2ff;
 --mk:linear-gradient(110deg,${CY},#ffffff 45%,${GO} 80%)}
body.x-data-constellation #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:linear-gradient(170deg,rgba(14,26,60,.78),rgba(6,11,29,.88));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
 box-shadow:inset 0 0 0 1px rgba(127,227,255,.28),0 30px 70px rgba(0,0,10,.6)}
body.x-data-constellation #card:after{content:"";position:absolute;inset:12px;border-radius:6px;pointer-events:none;background:
 linear-gradient(${CY},${CY}) 0 0/14px 1px,linear-gradient(${CY},${CY}) 0 0/1px 14px,linear-gradient(${CY},${CY}) 100% 0/14px 1px,linear-gradient(${CY},${CY}) 100% 0/1px 14px,
 linear-gradient(${CY},${CY}) 0 100%/14px 1px,linear-gradient(${CY},${CY}) 0 100%/1px 14px,linear-gradient(${CY},${CY}) 100% 100%/14px 1px,linear-gradient(${CY},${CY}) 100% 100%/1px 14px;background-repeat:no-repeat;opacity:.7}
body.x-data-constellation .nm{font-weight:600;letter-spacing:-.015em;line-height:1.05}
body.x-data-constellation .k{font-family:'IBM Plex Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:${CY}}
body.x-data-constellation .day{font-weight:300}
body.x-data-constellation .l1,body.x-data-constellation .par,body.x-data-constellation .en,body.x-data-constellation .msg,body.x-data-constellation .pl{font-weight:300}
body.x-data-constellation .mkt{font-weight:300;font-style:italic;color:${GO}}
body.x-data-constellation .rule{background:linear-gradient(90deg,transparent,${CY},transparent)}
body.x-data-constellation .orn{color:${GO}}
body.x-data-constellation .door{background:linear-gradient(170deg,#0e1a3c,#070d22);box-shadow:inset 0 0 0 1px rgba(127,227,255,.35)}
body.x-data-constellation .door.l{border-radius:14px 0 0 14px}body.x-data-constellation .door.r{border-radius:0 14px 14px 0}
body.x-data-constellation .btn{background:rgba(9,16,40,.88);color:#e9f2ff;border-color:rgba(127,227,255,.35)}body.x-data-constellation .btn.solid{background:${CY};color:#06102a;border-color:${CY}}`,

  draw(api) {
    const R = rng(17), N = api.mobile ? 260 : 520;
    /* points scattered round a rising trend, with noise; each has a twinkle phase */
    const PTS = Array.from({ length: N }, () => { const x = R(), e = (R() + R() + R() - 1.5) * .28; return { x, y: .15 + x * .7 + e, p: R() * TAU, s: .6 + Math.pow(R(), 4) * 2.2 }; });
    /* the constellation: a ring of stars round the card, joined in order with a few cross links */
    const ring = (C, W, H) => { const r = rng(3), out = [], n = 14, cx = C.x + C.w / 2, cy = C.y + C.h / 2, rx = Math.min(W / 2 - 14, C.w * .5 + Math.min(110, (W - C.w) / 2 * .6)), ry = Math.min(H / 2 - 14, C.h * .5 + Math.min(90, (H - C.h) / 2 * .7));
      for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU + (r() - .5) * .2, k = .96 + r() * .1; out.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return out; };
    const LINKS = [[0, 4], [4, 9], [9, 0], [2, 7], [7, 12]];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      const bg = () => cached(api, 'bg', () => { const [c, q] = canvas(W, H), s = q.createRadialGradient(W * .5, H * .35, 0, W * .5, H * .45, Math.hypot(W, H) * .7);
        s.addColorStop(0, '#13214a'); s.addColorStop(.55, '#0a1230'); s.addColorStop(1, '#03060f'); q.fillStyle = s; q.fillRect(0, 0, W, H);
        /* faint milky band and far stars */
        const r = rng(8); for (let i = 0; i < (mob ? 400 : 900); i++) { const x = r() * W, y = r() * H, b = Math.pow(r(), 3); q.fillStyle = `rgba(200,220,255,${b * .5})`; q.fillRect(x, y, b > .5 ? 1.5 : 1, b > .5 ? 1.5 : 1); }
        q.strokeStyle = 'rgba(127,227,255,.06)'; q.lineWidth = 1; const st = Math.max(40, Math.min(W, H) / 10);
        for (let x = st; x < W; x += st) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, H); q.stroke(); } for (let y = st; y < H; y += st) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
        q.strokeStyle = 'rgba(127,227,255,.35)'; q.beginPath(); q.moveTo(30, 10); q.lineTo(30, H - 30); q.lineTo(W - 10, H - 30); q.stroke();
        q.fillStyle = 'rgba(169,189,224,.5)'; q.font = "10px 'IBM Plex Mono',monospace"; for (let i = 1, x = 30 + st; x < W - 20; i++, x += st) q.fillText((i * .1).toFixed(1), x - 8, H - 16);
        return c; });
      g.drawImage(bg(), 0, 0);
      /* the scatter: points ease in from the left as the plot draws */
      const px0 = 30, py0 = H - 30, pw = W - 50, ph = H - 50, show = smooth(0, .18, P), focus = smooth(.25, .6, P);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const q of PTS) { if (q.x > show * 1.05) continue; const x = px0 + q.x * pw + Math.sin(t * .3 + q.p) * 2, y = py0 - q.y * ph + Math.cos(t * .25 + q.p) * 2, tw = .6 + .4 * Math.sin(t * 1.5 + q.p);
        g.fillStyle = `rgba(127,227,255,${(.25 + .4 * tw) * (1 - focus * .45)})`; g.beginPath(); g.arc(x, y, q.s, 0, TAU); g.fill(); }
      g.restore();
      /* the fitted line with its confidence band */
      const fl = smooth(.08, .3, P); if (fl > 0) { const x1 = px0 + pw * fl, y0 = py0 - .15 * ph, y1 = py0 - (.15 + .7 * fl) * ph;
        g.fillStyle = 'rgba(255,216,138,.06)'; g.beginPath(); g.moveTo(px0, y0 - ph * .06); g.lineTo(x1, y1 - ph * .08); g.lineTo(x1, y1 + ph * .08); g.lineTo(px0, y0 + ph * .06); g.fill();
        g.strokeStyle = `rgba(255,216,138,${.55 * (1 - focus * .4)})`; g.lineWidth = 1.5; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(px0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); }
      /* the constellation: stars brighten, then edges join one after another */
      const S = cached(api, 'ring', () => ring(C, W, H)), sp = smooth(.22, .4, P), ep = smooth(.3, .92, P) * (S.length + LINKS.length);
      g.save(); g.lineCap = 'round';
      for (let i = 0; i < S.length + LINKS.length; i++) { const f = Math.min(1, Math.max(0, ep - i)); if (f <= 0) break;
        const [a, b] = i < S.length ? [S[i], S[(i + 1) % S.length]] : [S[LINKS[i - S.length][0]], S[LINKS[i - S.length][1]]];
        const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f;
        g.strokeStyle = i < S.length ? 'rgba(190,235,255,.55)' : 'rgba(255,216,138,.3)'; g.lineWidth = i < S.length ? 1.2 : .9; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(x, y); g.stroke();
        if (f < 1) glow(g, x, y, 14, '#ffffff', .5); }
      g.restore();
      S.forEach(([x, y], i) => { const k = smooth(0, 1, sp * S.length - i * .5); if (k <= 0) return; const tw = .8 + .2 * Math.sin(t * 2 + i), s = (i % 3 === 0 ? 3.2 : 2.2) * k;
        glow(g, x, y, s * 9, i % 4 === 0 ? GO : CY, .32 * k * tw); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
        g.strokeStyle = `rgba(255,255,255,${.35 * k * tw})`; g.lineWidth = .8; g.beginPath(); g.moveTo(x - s * 4, y); g.lineTo(x + s * 4, y); g.moveTo(x, y - s * 4); g.lineTo(x, y + s * 4); g.stroke(); });
      vignette(api, .5, '1,3,10', .45); grain(api, .04, t);
    };
  }
};
