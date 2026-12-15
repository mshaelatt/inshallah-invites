/* Glitch Flag (Capture the flag): a dark screen torn by magenta and cyan glitches. Slices of the picture jump
   sideways, colour channels split and noise bands roll, strongest at the start, calmer with every part of the
   invitation, until a pixel flag waves cleanly on its pole and a hex clue decodes to flag{see_you}. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const MG = '#ff2bd6', CY = '#19f0ff';
const CLUE = 'flag{see_you}', HEXS = [...CLUE].map(c => c.charCodeAt(0).toString(16));

export default {
  name: 'Glitch Flag', theme: '#08060f',
  fn: "'Space Grotesk','Helvetica Neue',Arial,sans-serif", ft: "'Space Mono','Courier New',monospace",
  vcol: ['#08060f', '#16112a', MG],
  demo: { groom: { name: 'Malabar CTF 2027', short: 'CTF', parents: 'hosted by the Al Noor security club' }, solo: true, event: { label: 'Capture the flag' },
    bismillah: false, arabic: false, ending: 'Capture it.', blessing: { show: false },
    intro: { line1: 'Find the flag. Win the night.', line2: 'Players are invited to' }, closing: { english: 'Bring your laptop and your team.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Space+Mono:ital,wght@0,400;0,700;1,400&display=swap');
body.x-glitch-flag{--bg:#08060f;--ink:#f1ecff;--soft:#c9c2e6;--name:#ffffff;--acc:${CY};--door:#0e0b1c;--seal:${MG};--seal2:#ff8ff0;--sealInk:#0e0b1c;--uiSoft:#f1ecff;
 --mk:linear-gradient(120deg,${MG},#ffffff 45%,${CY} 80%)}
body.x-glitch-flag #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${grainCSS(.12, 1.3)},repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 4px),linear-gradient(170deg,rgba(18,14,34,.95),rgba(10,8,20,.97));
 box-shadow:-3px 0 0 rgba(255,43,214,.75),3px 0 0 rgba(25,240,255,.75),0 30px 70px rgba(0,0,0,.6);animation:xgfJ 5s steps(1) infinite}
@keyframes xgfJ{0%,100%{box-shadow:-3px 0 0 rgba(255,43,214,.75),3px 0 0 rgba(25,240,255,.75),0 30px 70px rgba(0,0,0,.6)}62%{box-shadow:-8px 1px 0 rgba(255,43,214,.75),6px -1px 0 rgba(25,240,255,.75),0 30px 70px rgba(0,0,0,.6)}64%{box-shadow:-3px 0 0 rgba(255,43,214,.75),3px 0 0 rgba(25,240,255,.75),0 30px 70px rgba(0,0,0,.6)}}
body.x-glitch-flag #card:after{content:"0x00  PLAYER_INVITE";position:absolute;left:16px;top:14px;font:700 11px/1 'Space Mono',monospace;letter-spacing:.2em;color:${CY};opacity:.75;pointer-events:none}
body.x-glitch-flag .nm{font-family:var(--fn);font-weight:700;line-height:1.02;letter-spacing:-.01em;font-size:calc(clamp(30px,10.4cqw,60px)*var(--fs,1));text-shadow:-2px 0 rgba(255,43,214,.85),2px 0 rgba(25,240,255,.85);animation:xgfT 4.3s steps(1) infinite}
@keyframes xgfT{0%,100%{transform:none}71%{transform:translateX(3px) skewX(-6deg)}72%{transform:translateX(-2px)}73%{transform:none}}
body.x-glitch-flag .k{font-family:'Space Mono',monospace;font-weight:700;letter-spacing:.22em;color:${CY}}
body.x-glitch-flag .day,body.x-glitch-flag .tm,body.x-glitch-flag .vn,body.x-glitch-flag .mkt{font-family:'Space Grotesk',sans-serif;font-weight:700;text-shadow:-2px 0 rgba(255,43,214,.7),2px 0 rgba(25,240,255,.7)}
body.x-glitch-flag .l1,body.x-glitch-flag .par,body.x-glitch-flag .wd,body.x-glitch-flag .pl,body.x-glitch-flag .en,body.x-glitch-flag .msg{font-style:normal}
body.x-glitch-flag .rule{height:3px;background:linear-gradient(90deg,${MG} 50%,${CY} 50%)}
body.x-glitch-flag .orn{color:${MG}}
body.x-glitch-flag .door{background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 4px),#0e0b1c;box-shadow:inset 0 0 0 1px rgba(25,240,255,.35)}
body.x-glitch-flag #seal{font-family:'Space Grotesk',sans-serif;font-weight:700;border-radius:4px}
body.x-glitch-flag #seal:before{border-radius:2px}
body.x-glitch-flag #cardHint{color:${CY};font-family:'Space Mono',monospace}
body.x-glitch-flag .btn{background:rgba(14,11,28,.92);color:#f1ecff;border-color:rgba(25,240,255,.45)}body.x-glitch-flag .btn.solid{background:${MG};color:#0e0b1c;border-color:${MG}}`,

  draw(api) {
    /* the clean picture is drawn on its own canvas each frame, then torn into slices onto the screen */
    const buf = () => cached(api, 'buf', () => { const [c, q] = canvas(api.W, api.H); return { c, q }; });
    const FLAG = ['..........##', '.###########', '.##++##++###', '.#++++++++##', '.##++++++###', '.###++++####', '.####++#####', '.###########', '.#..........', '.#', '.#', '.#', '.#', '.#', '.#', '.#'];
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, calm = smooth(.08, .88, P), amt = 1 - calm, B = buf(), q = B.q;
      /* the base: deep violet, a pixel grid and soft magenta / cyan light */
      q.fillStyle = '#07050d'; q.fillRect(0, 0, W, H);
      glow(q, W * .1, H * .9, Math.max(W, H) * .6, MG, .14, 'lighter'); glow(q, W * .9, H * .1, Math.max(W, H) * .6, CY, .12, 'lighter');
      q.strokeStyle = 'rgba(160,140,255,.06)'; q.lineWidth = 1; const gs = api.mobile ? 22 : 28;
      q.beginPath(); for (let x = 0; x < W; x += gs) { q.moveTo(x + .5, 0); q.lineTo(x + .5, H); } for (let y = 0; y < H; y += gs) { q.moveTo(0, y + .5); q.lineTo(W, y + .5); } q.stroke();
      /* where the flag and the clue go: beside the card, or above and below it on a phone */
      const side = (W - C.w) / 2, wide = side > 190;
      const px = wide ? Math.min(14, side / 18) : Math.max(4, Math.min(7, (H - C.y - C.h - 30) / 24)), fx = wide ? C.x + C.w + side * .5 - px * 6 : W * .5 - px * 22, fy = wide ? H * .5 - px * 10 : C.y + C.h + 10;
      /* the pixel flag: each cell waves, and fills in from the pole as the invitation goes on */
      const shown = smooth(.15, .75, P);
      FLAG.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '.') return; const pole = ch === '#' && i === 1 && j > 0, w = pole ? 0 : Math.sin(t * 2.2 - i * .55) * px * .55 * (i / 12), on = pole || (i / 12) < shown * 1.1;
        if (!on) return; const col = pole ? '#c8c2e6' : ch === '+' ? '#ffffff' : (j + i) % 2 ? MG : '#e21fbf', x = fx + i * px, y = fy + j * px + w;
        q.fillStyle = col; q.fillRect(x, y, px - 1, px - 1); if (!pole) { q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(x, y, px - 1, (px - 1) * .3); } }));
      q.save(); q.globalCompositeOperation = 'lighter'; glow(q, fx + px * 6, fy + px * 4, px * 14, MG, .25 * shown); q.restore();
      /* the hex clue: bytes on one line, the letters decoding under them one by one */
      { const fsz = wide ? 15 : 11, x0 = wide ? 26 : 14, y0 = wide ? H * .5 - fsz * 4 : Math.max(10, C.y - fsz * 3.6);
        q.font = `700 ${fsz}px 'Space Mono',monospace`; q.textBaseline = 'top'; const dec = Math.floor(smooth(.25, .95, P) * CLUE.length), cw = fsz * 1.9;
        if (wide) { q.fillStyle = 'rgba(25,240,255,.6)'; q.fillText('// clue', x0, y0 - fsz * 2); }
        const per = wide ? Math.max(4, Math.floor((side - 52) / cw)) : Math.floor((W - 28) / cw);
        HEXS.forEach((h, i) => { const r = Math.floor(i / per), c = i % per, x = x0 + c * cw, y = y0 + r * fsz * 3.2, ok = i < dec;
          q.fillStyle = ok ? CY : `rgba(200,190,255,${.35 + .3 * Math.sin(t * 5 + i)})`; q.fillText(ok ? h : (Math.floor(t * 9 + i * 3) % 256).toString(16).padStart(2, '0'), x, y);
          if (ok) { q.fillStyle = '#ffffff'; q.fillText(CLUE[i], x + fsz * .3, y + fsz * 1.3); } }); }
      /* now tear it: horizontal slices shifted, channels split, noise bands; all fade as it calms */
      const r = rng(Math.floor(t * (6 + amt * 14)) + 1), sl = Math.round(3 + amt * 16);
      g.drawImage(B.c, 0, 0, W, H);
      if (amt > .02) {
        for (let i = 0; i < sl; i++) { const y = r() * H, h = 4 + r() * 40 * (.3 + amt), dx = (r() - .5) * 90 * amt; if (r() < .35 + amt * .5) g.drawImage(B.c, 0, y * (B.c.height / H), B.c.width, h * (B.c.height / H), dx, y, W, h); }
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .45 * amt; const o = 4 + amt * 10; g.drawImage(B.c, -o, 0, W, H); g.drawImage(B.c, o * .6, 0, W, H); g.restore();
        for (let i = 0; i < 3 + amt * 6; i++) { const y = r() * H, h = 1 + r() * 6; g.fillStyle = r() < .5 ? `rgba(255,43,214,${.35 * amt})` : `rgba(25,240,255,${.35 * amt})`; g.fillRect(r() * W * .3, y, W * (.3 + r() * .7), h); }
        if (r() < .3 * amt) { const by = r() * H, bh = 20 + r() * 80, n = cached(api, 'snow', () => { const s = rng(5); return Array.from({ length: 8 }, () => { const [c, cq] = canvas(160, 60), d = cq.createImageData(160, 60); for (let k = 0; k < d.data.length; k += 4) { const v = s() * 255; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 120; } cq.putImageData(d, 0, 0); return c; }); });
          g.drawImage(n[Math.floor(r() * 8)], 0, by, W, bh); }
      }
      /* a steady faint split even when calm, and CRT-like rows */
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .08 + amt * .1; g.drawImage(B.c, 2, 0, W, H); g.restore();
      vignette(api, .6, '0,0,0', .4); grain(api, .07, t);
    };
  }
};
