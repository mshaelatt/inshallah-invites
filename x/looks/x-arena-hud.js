/* Arena HUD (Esports Tournament): a dark arena seen through a game's heads-up display. Stage light bars glow
   through haze behind; over them the HUD boots: corner brackets, two team health bars that charge as the details
   arrive, a round countdown that ticks down across the invitation, a minimap with a radar sweep and moving dots,
   and a feed of lines on the side. Everything in neon green with a faint scanline. */
import { TAU, rng, cached, canvas, glow, grain, vignette, motes, at, prog, smooth } from '../lib.js';

const NG = '#39ff7a', MG = '#ff3d81';
const FEED = ['TEAM ALPHA joined the lobby', 'TEAM NOVA joined the lobby', 'map vote: DUNES', 'casters on mic', 'warm-up complete', 'brackets locked', 'ROUND 1 starting', 'crowd: LOUD', 'GG WP'];
export default {
  name: 'Arena HUD', theme: '#04080a',
  fn: "'Rajdhani','Helvetica Neue',Arial,sans-serif", ft: "'Rajdhani','Helvetica Neue',Arial,sans-serif",
  vcol: ['#04080a', '#0b1a14', NG],
  demo: { groom: { name: 'Malabar Masters Cup', short: 'Masters Cup', parents: 'esports finals by Al Noor Gaming' }, solo: true, event: { label: 'Grand final' },
    bismillah: false, arabic: false, ending: 'Game on', blessing: { show: false },
    intro: { line1: 'Sixteen teams. One trophy.', line2: 'Players and fans are invited to' }, closing: { english: 'Bring your team and your loudest voice.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
body.x-arena-hud{--bg:#04080a;--ink:#e6fff0;--soft:#8fd9ab;--name:#ffffff;--acc:${NG};--door:#06110c;--seal:#0f3a22;--seal2:${NG};--sealInk:#eafff2;--uiSoft:#e6fff0;
 --mk:linear-gradient(100deg,${NG},#e6fff0 50%,${NG})}
body.x-arena-hud #card:before{content:"";position:absolute;inset:0;clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px);
 background:repeating-linear-gradient(0deg,rgba(57,255,122,.035) 0 1px,transparent 1px 3px),linear-gradient(170deg,rgba(8,26,17,.9),rgba(3,9,6,.94))}
body.x-arena-hud #card:after{content:"";position:absolute;inset:0;pointer-events:none;clip-path:polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px);
 background:linear-gradient(135deg,${NG} 0 26px,transparent 26px) top left/100% 100% no-repeat;padding:1.5px;-webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);
 box-shadow:inset 0 0 0 1.5px rgba(57,255,122,.6)}
body.x-arena-hud #card{filter:drop-shadow(0 0 18px rgba(57,255,122,.25)) drop-shadow(0 30px 40px rgba(0,0,0,.7))}
body.x-arena-hud .sc *{text-shadow:0 0 12px rgba(57,255,122,.35)}
body.x-arena-hud .nm{font-weight:700;text-transform:uppercase;letter-spacing:.02em;line-height:.98}
body.x-arena-hud .k{font-family:'Share Tech Mono',monospace;letter-spacing:.22em;text-transform:uppercase;color:${NG}}
body.x-arena-hud .k:before{content:"// "}
body.x-arena-hud .day,body.x-arena-hud .tm{font-weight:700}
body.x-arena-hud .vn{font-weight:600;text-transform:uppercase}
body.x-arena-hud .l1,body.x-arena-hud .par,body.x-arena-hud .en,body.x-arena-hud .msg,body.x-arena-hud .pl,body.x-arena-hud .wd{font-style:normal;font-weight:500}
body.x-arena-hud .mkt{font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:${NG}}
body.x-arena-hud .rule{height:2px;background:linear-gradient(90deg,transparent,${NG} 20% 80%,transparent)}
body.x-arena-hud .orn{color:${NG}}
body.x-arena-hud .door{background:repeating-linear-gradient(0deg,rgba(57,255,122,.04) 0 1px,transparent 1px 3px),#06110c;box-shadow:inset 0 0 0 1px rgba(57,255,122,.5)}
body.x-arena-hud #seal{font-family:'Rajdhani',sans-serif;font-weight:700}
body.x-arena-hud .btn{background:rgba(4,14,9,.9);color:#e6fff0;border-color:rgba(57,255,122,.5)}body.x-arena-hud .btn.solid{background:${NG};color:#03100a;border-color:${NG}}`,

  draw(api) {
    let F = 0; document.fonts.load("20px 'Share Tech Mono'").then(() => { F = 1; }, () => {});
    const R = rng(12), DOTS = Array.from({ length: 9 }, (_, i) => ({ a: R() * TAU, r: .2 + R() * .7, v: (R() - .5) * .6, team: i % 2 }));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile, mono = F ? "'Share Tech Mono'" : 'monospace';
      /* the arena: haze lit by coloured stage bars and a crowd of phone lights far below */
      const bg = () => cached(api, 'arena', () => { const [c, q] = canvas(W, H); q.fillStyle = '#030605'; q.fillRect(0, 0, W, H);
        const r = rng(2); q.filter = `blur(${Math.round(Math.min(W, H) * .02)}px)`; for (let i = 0; i < 7; i++) { const x = W * (i + .5) / 7, col = i % 2 ? '57,255,122' : '255,61,129', h = q.createLinearGradient(x, 0, x, H * .7);
          h.addColorStop(0, `rgba(${col},.35)`); h.addColorStop(1, `rgba(${col},0)`); q.fillStyle = h; q.beginPath(); q.moveTo(x - 6, 0); q.lineTo(x + 6, 0); q.lineTo(x + W * .09, H * .7); q.lineTo(x - W * .09, H * .7); q.globalAlpha = .55; q.fill(); q.globalAlpha = 1; } q.filter = 'none';
        for (let i = 0; i < (mob ? 140 : 320); i++) { const x = r() * W, y = H * (.82 + r() * .18); q.fillStyle = `rgba(255,255,255,${.15 + r() * .45})`; q.fillRect(x, y, 1.4, 1.4); }
        const hz = q.createLinearGradient(0, H * .55, 0, H); hz.addColorStop(0, 'rgba(30,60,45,0)'); hz.addColorStop(1, 'rgba(30,60,45,.35)'); q.fillStyle = hz; q.fillRect(0, 0, W, H); return c; });
      g.drawImage(bg(), 0, 0);
      g.save(); g.globalAlpha = .5 + .2 * Math.sin(t * 1.7); glow(g, W * .5, H * .1, W * .5, NG, .08); g.restore();
      motes(api, t, mob ? 24 : 50, '#c9ffd9', 5, .25);
      const boot = smooth(.01, .08, P), m = mob ? 12 : 22, fs = mob ? 11 : 13;
      g.save(); g.globalAlpha = boot; g.strokeStyle = NG; g.fillStyle = NG; g.lineWidth = 2; g.shadowColor = NG; g.shadowBlur = 8;
      /* corner brackets of the screen */
      const L = Math.min(W, H) * .07; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([x, y, a, b]) => { g.beginPath(); g.moveTo(x, y + L * b); g.lineTo(x, y); g.lineTo(x + L * a, y); g.stroke(); });
      /* round timer counting down from 10:00 across the invitation */
      const left = Math.max(0, 600 * (1 - P)), mm = String(Math.floor(left / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0');
      const tw = mob ? 86 : 120, th = mob ? 26 : 34, tx = W / 2 - tw / 2, ty = Math.max(m, Math.min(C.y - th - 8, m + 4));
      const topRoom = C.y - m > th + 4;
      if (topRoom) { g.globalAlpha = boot * .9; g.fillStyle = 'rgba(4,20,12,.7)'; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + tw, ty); g.lineTo(tx + tw - 10, ty + th); g.lineTo(tx + 10, ty + th); g.fill(); g.stroke();
        g.fillStyle = left < 60 ? MG : '#eafff2'; g.font = `${th * .72}px ${mono}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${mm}:${ss}`, W / 2, ty + th / 2 + 1); }
      /* team health bars, filling as the details arrive */
      const bw = Math.min(W * .3, 260), bh = mob ? 7 : 9, by = topRoom ? ty + th / 2 - bh / 2 : m + 4;
      [['ALPHA', NG, prog(api, u, 'couple'), -1], ['NOVA', MG, prog(api, u, 'venue'), 1]].forEach(([n, col, f, s]) => { const x0 = s < 0 ? (topRoom ? tx - 12 - bw : m + 8) : (topRoom ? tx + tw + 12 : W - m - 8 - bw);
        if (!topRoom && s > 0 && x0 < m + bw + 20) return;
        g.globalAlpha = boot; g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x0, by, bw, bh); g.fillStyle = col; const fw = bw * (.15 + .85 * f);
        g.shadowColor = col; g.shadowBlur = 10; s < 0 ? g.fillRect(x0 + bw - fw, by, fw, bh) : g.fillRect(x0, by, fw, bh); g.shadowBlur = 0;
        g.fillStyle = 'rgba(0,0,0,.45)'; for (let i = 1; i < 10; i++) g.fillRect(x0 + bw * i / 10, by, 1.5, bh);
        g.fillStyle = '#eafff2'; g.font = `${fs}px ${mono}`; g.textAlign = s < 0 ? 'right' : 'left'; g.textBaseline = 'top'; g.fillText(n, s < 0 ? x0 + bw : x0, by + bh + 4); });
      g.shadowColor = NG; g.shadowBlur = 8;
      /* minimap with a radar sweep, in the free corner */
      const mr = mob ? 36 : Math.min(70, (W - C.w) / 2 * .35), mx = W - m - mr - 8, my = H - m - mr - (mob ? 54 : 16), mapOk = mob ? my - mr > C.y + C.h - 4 || true : (W - C.w) / 2 > mr * 2 + 30;
      if (mapOk && mr > 20) { g.globalAlpha = boot * (mob ? .8 : 1); g.fillStyle = 'rgba(4,20,12,.75)'; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill(); g.lineWidth = 1.5; g.stroke();
        g.lineWidth = .6; g.strokeStyle = 'rgba(57,255,122,.35)'; [.33, .66].forEach(k => { g.beginPath(); g.arc(mx, my, mr * k, 0, TAU); g.stroke(); }); g.beginPath(); g.moveTo(mx - mr, my); g.lineTo(mx + mr, my); g.moveTo(mx, my - mr); g.lineTo(mx, my + mr); g.stroke();
        const sa = t * 2; g.save(); g.beginPath(); g.moveTo(mx, my); g.arc(mx, my, mr, sa - .7, sa); g.closePath(); const sg = g.createRadialGradient(mx, my, 0, mx, my, mr); sg.addColorStop(0, 'rgba(57,255,122,.05)'); sg.addColorStop(1, 'rgba(57,255,122,.4)'); g.fillStyle = sg; g.shadowBlur = 0; g.fill(); g.restore();
        DOTS.forEach(d => { const a = d.a + t * d.v * .3, x = mx + Math.cos(a) * d.r * mr, y = my + Math.sin(a) * d.r * mr, lit = ((sa - Math.atan2(y - my, x - mx)) % TAU + TAU) % TAU; g.fillStyle = d.team ? MG : NG; g.globalAlpha = boot * (.35 + .65 * Math.max(0, 1 - lit / 2.5)); g.beginPath(); g.arc(x, y, 2.4, 0, TAU); g.fill(); });
        g.globalAlpha = boot; }
      /* event feed on the left (desktop) */
      if (!mob && (W - C.w) / 2 > 220) { const n = Math.min(FEED.length, Math.floor(P * FEED.length * 1.05) + 1), fx = m + 10, fy = C.y + C.h * .35;
        g.font = `${fs}px ${mono}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.shadowBlur = 4;
        for (let i = Math.max(0, n - 6); i < n; i++) { const k = n - 1 - i; g.globalAlpha = boot * (1 - k * .14); g.fillStyle = i === n - 1 ? '#eafff2' : NG; g.fillText('> ' + FEED[i], fx, fy + (i - Math.max(0, n - 6)) * fs * 1.6); } }
      g.restore();
      /* scanlines and a flicker over the whole HUD */
      const sl = cached(api, 'scan', () => { const [c, q] = canvas(4, 3); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 0, 4, 1); return c; }); g.fillStyle = g.createPattern(sl, 'repeat'); g.fillRect(0, 0, W, H);
      vignette(api, .6, '0,0,0', .4); grain(api, .05, t);
    };
  }
};
