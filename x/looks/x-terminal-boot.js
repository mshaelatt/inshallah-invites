/* Terminal Boot (Hackathon): an old phosphor-green CRT in a dark room. The screen boots as the card opens: a memory
   test counts up, then a log of services starts line by line in step with the invitation, with progress bars that fill
   as it goes. Scanlines, a slow roll bar, bloom on the bright text and the curved glass's reflection make it a real tube. */
import { TAU, rng, cached, canvas, glow, grain, at, prog, smooth, grainCSS } from '../lib.js';

const G1 = '#5dff8a';
const LOG = ['memory test ........ 65536K OK', 'detecting coffee ........ found (3 pots)', 'detecting snacks ........ found', '[ OK ] mounted /dev/ideas', '[ OK ] started teams.service',
  '[ OK ] reached target whiteboards', 'loading mentors ......... ok', 'checking wifi ........... strong', '[ OK ] started pizza-at-midnight.timer', 'linking repos ........... ok',
  'compiling first prototype', '[ OK ] started demo.service', 'warming up the judges .... ok', 'allocating sleep ........ 0 hours', '[ OK ] reached target prizes',
  'syncing clocks ........... ok', 'opening doors ............ ok', '[ OK ] all systems ready', 'build: success', 'see you at the keyboard_'];

export default {
  name: 'Terminal Boot', theme: '#050a06',
  fn: "'VT323','IBM Plex Mono',monospace", ft: "'IBM Plex Mono','Courier New',monospace",
  vcol: ['#050a06', '#0b1a0e', G1],
  demo: { groom: { name: 'Build Kerala Hackathon', short: 'BKH', parents: 'organised by Al Noor Ventures' }, solo: true, event: { label: '24-hour hackathon' },
    bismillah: false, arabic: false, ending: 'Ready. Set. Build.', blessing: { show: false },
    intro: { line1: 'Ideas in, products out', line2: 'Teams are invited to' }, closing: { english: 'Food, prizes and mentors included.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Mono:ital,wght@0,400;0,500;1,400&display=swap');
body.x-terminal-boot{--bg:#050a06;--ink:#b9ffcb;--soft:#5fcf7f;--name:#d8ffe2;--acc:${G1};--door:#07120a;--seal:#1d6b35;--seal2:${G1};--sealInk:#031006;--uiSoft:#b9ffcb;
 --mk:linear-gradient(160deg,#3ddc6c,#d8ffe2 45%,#3ddc6c 75%,#9dffb8)}
body.x-terminal-boot #card:before{content:"";position:absolute;inset:0;border-radius:10px;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 45%,rgba(40,120,60,.22),transparent 70%),rgba(4,12,6,.93);
 box-shadow:inset 0 0 0 1px rgba(93,255,138,.45),inset 0 0 40px rgba(93,255,138,.12),0 0 30px rgba(93,255,138,.15),0 30px 60px rgba(0,0,0,.7)}
body.x-terminal-boot #card:after{content:"guest@hackathon:~$ cat invitation.txt";position:absolute;left:18px;top:14px;font:400 12px/1 'IBM Plex Mono',monospace;color:#5fcf7f;opacity:.8;pointer-events:none;text-shadow:0 0 6px rgba(93,255,138,.6)}
body.x-terminal-boot .sc *{text-shadow:0 0 6px rgba(93,255,138,.55),0 0 18px rgba(93,255,138,.2)}
body.x-terminal-boot .nm{font-family:var(--fn);font-weight:400;line-height:1;text-transform:uppercase;letter-spacing:.02em;font-size:calc(clamp(34px,11.5cqw,66px)*var(--fs,1))}
body.x-terminal-boot .nm:after{content:"_";animation:xtbC 1s steps(1) infinite}
@keyframes xtbC{50%{opacity:0}}
body.x-terminal-boot .k{font-family:'IBM Plex Mono',monospace;letter-spacing:.2em;color:${G1}}
body.x-terminal-boot .k:before{content:"> "}
body.x-terminal-boot .day,body.x-terminal-boot .tm,body.x-terminal-boot .vn,body.x-terminal-boot .mkt{font-family:'VT323',monospace;font-weight:400}
body.x-terminal-boot .day{font-size:calc(clamp(80px,32cqw,170px)*var(--fs,1))}
body.x-terminal-boot .l1,body.x-terminal-boot .par,body.x-terminal-boot .wd,body.x-terminal-boot .pl,body.x-terminal-boot .en,body.x-terminal-boot .msg{font-style:normal}
body.x-terminal-boot .rule{height:2px;background:repeating-linear-gradient(90deg,${G1} 0 8px,transparent 8px 12px)}
body.x-terminal-boot .orn{color:${G1}}
body.x-terminal-boot .door{background:repeating-linear-gradient(0deg,rgba(0,0,0,.3) 0 1px,transparent 1px 3px),#07120a;box-shadow:inset 0 0 0 1px rgba(93,255,138,.4)}
body.x-terminal-boot .door.l{border-radius:10px 0 0 10px}body.x-terminal-boot .door.r{border-radius:0 10px 10px 0}
body.x-terminal-boot #seal{font-family:'VT323',monospace;box-shadow:0 0 24px rgba(93,255,138,.5)}
body.x-terminal-boot #cardHint{color:${G1};font-family:'IBM Plex Mono',monospace}
body.x-terminal-boot .btn{background:rgba(4,14,7,.92);color:#b9ffcb;border-color:rgba(93,255,138,.5)}body.x-terminal-boot .btn.solid{background:${G1};color:#031006;border-color:${G1}}`,

  draw(api) {
    let F = 0; document.fonts.load("20px 'VT323'").then(() => { F = 1; }, () => {});
    const R = rng(9), HEX = Array.from({ length: 400 }, () => Math.floor(R() * 65536).toString(16).padStart(4, '0'));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, fs = api.mobile ? 13 : 16, lh = fs * 1.25;
      /* the tube: black glass with a faint green fog, brighter in the middle */
      g.fillStyle = '#030604'; g.fillRect(0, 0, W, H);
      const bg = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * .6); bg.addColorStop(0, 'rgba(20,60,30,.55)'); bg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const font = `${fs}px ${F ? "'VT323'" : "'IBM Plex Mono'"},monospace`, side = (W - C.w) / 2, wide = side > 190;
      /* text blocks where the card leaves room: columns beside it, or bands above and below */
      const boxes = wide ? [{ x: 22, y: 24, w: side - 44, h: H - 48 }, { x: C.x + C.w + 22, y: 24, w: side - 44, h: H - 48 }]
        : [{ x: 14, y: 12, w: W - 28, h: Math.max(0, C.y - 18) }, { x: 14, y: C.y + C.h + 10, w: W - 28, h: Math.max(0, H - C.y - C.h - 70) }];
      g.font = font; g.textBaseline = 'top';
      const line = (s, x, y, a = 1, col = G1) => { g.fillStyle = col; g.globalAlpha = a; g.fillText(s, x, y); g.globalAlpha = 1; };
      g.save(); g.shadowColor = 'rgba(93,255,138,.8)'; g.shadowBlur = 8;
      /* left / top: the boot log, one more line for every bit of the invitation */
      { const b = boxes[0], rows = Math.max(1, Math.floor(b.h / lh)), shown = Math.min(LOG.length + 3, Math.floor(1 + P * (LOG.length + 3)));
        const out = ['INVITE-BIOS v2.7', `memory ${String(Math.min(65536, Math.floor(smooth(0, .08, P) * 65536))).padStart(5, ' ')}K`, ''].concat(LOG).slice(0, shown), st = Math.max(0, out.length - rows);
        out.slice(st).forEach((s, i) => { const y = b.y + i * lh, last = i === out.length - st - 1; if (y + lh > b.y + b.h) return;
          if (s.startsWith('[ OK ]')) { line('[', b.x, y, .8); line('OK', b.x + g.measureText('[ ').width, y, 1, '#d8ffe2'); line(' ]' + s.slice(6), b.x + g.measureText('[ OK').width, y, .85); }
          else line(s + (last && Math.floor(t * 2) % 2 ? '█' : ''), b.x, y, last ? 1 : .8); }); }
      /* right / bottom: progress bars that fill with the timeline, then a hex dump scrolling */
      { const b = boxes[1], cw = g.measureText('0').width, cols = Math.max(10, Math.floor(b.w / cw)), bars = [['ideas', 'invite'], ['teams', 'couple'], ['code', 'date'], ['demo', 'venue'], ['prizes', 'end']];
        let y = b.y;
        for (const [nm, k] of bars) { if (y + lh > b.y + b.h) break; const p = prog(api, u, k), n = Math.max(4, cols - 14), f = Math.round(p * n);
          line(nm.padEnd(7, ' ') + '[' + '#'.repeat(f) + '.'.repeat(n - f) + ']' + String(Math.round(p * 100)).padStart(4, ' ') + '%', b.x, y, p > 0 ? .95 : .45); y += lh; }
        y += lh * .5; const off = Math.floor(t * 3);
        for (let r = 0; y + lh <= b.y + b.h; r++, y += lh) { const per = Math.max(2, Math.floor((cols - 6) / 5)); let s = ((r + off) * 16).toString(16).padStart(4, '0') + ': '; for (let i = 0; i < per; i++) s += HEX[(r + off + i * 7) % HEX.length] + ' '; line(s, b.x, y, .32); } }
      g.restore();
      /* the beam: scanlines, a slow roll bar, flicker */
      const sl = cached(api, 'scan', () => { const [c, q] = canvas(4, 4); q.fillStyle = 'rgba(0,0,0,.45)'; q.fillRect(0, 0, 4, 1.4); return c; });
      g.fillStyle = g.createPattern(sl, 'repeat'); g.fillRect(0, 0, W, H);
      const ry = ((t * 60) % (H + 200)) - 100, rb = g.createLinearGradient(0, ry - 80, 0, ry + 80); rb.addColorStop(0, 'rgba(93,255,138,0)'); rb.addColorStop(.5, 'rgba(93,255,138,.05)'); rb.addColorStop(1, 'rgba(93,255,138,0)'); g.fillStyle = rb; g.fillRect(0, ry - 80, W, 160);
      g.fillStyle = `rgba(93,255,138,${.012 + .012 * Math.sin(t * 50)})`; g.fillRect(0, 0, W, H);
      /* boot flash when the card opens */
      const fl = prog(api, u, 'card', 1.3, 1.2); if (fl > 0 && fl < 1) { g.fillStyle = `rgba(200,255,215,${Math.sin(fl * Math.PI) * .25})`; g.fillRect(0, H / 2 - H * fl / 2, W, H * fl); }
      /* curved glass: dark corners and a soft reflection of the room */
      const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .58); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(.75, 'rgba(0,0,0,.45)'); v.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
      glow(g, W * .22, H * .14, Math.min(W, H) * .35, '#d9ffe6', .05, 'screen');
      grain(api, .06, t);
    };
  }
};
