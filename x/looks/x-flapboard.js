/* Split-Flap Departures (Save the Date video): a night terminal. Above the invitation a departures board clatters
   through its letters to show each part (welcome, names, date, time, venue) while aircraft lights cross the
   runway beyond the glass. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog } from '../lib.js';

const CH = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&:-.·';
export default {
  name: 'Split-Flap Departures', theme: '#0d1424',
  fn: "'Bebas Neue','Oswald',sans-serif", ft: "'DM Mono',ui-monospace,monospace",
  vcol: ['#0d1424', '#1d2a44', '#e8734f'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&display=swap');
body.x-flapboard{--bg:#0d1424;--ink:#f3efe6;--soft:#9fb0c8;--name:#f6f1e7;--acc:#f07a52;--door:#16213a;--seal:#f07a52;--seal2:#ffa27e;--sealInk:#16213a;--uiSoft:#9fb0c8;
 --mk:linear-gradient(160deg,#f07a52,#ffd0b8 45%,#f07a52 70%,#ffb08e)}
body.x-flapboard #card{top:64%;height:min(58svh,540px);width:min(88vw,460px)}
@media(max-width:600px){body.x-flapboard #card{top:63%;height:min(60svh,520px)}}
body.x-flapboard #card:before{content:"";position:absolute;inset:0;border-radius:18px;background:linear-gradient(180deg,#18233d,#111a2e);box-shadow:inset 0 0 0 1px rgba(159,176,200,.25),inset 0 1px 0 rgba(255,255,255,.08),0 30px 70px rgba(0,0,0,.6)}
body.x-flapboard #card:after{content:"";position:absolute;left:0;right:0;top:0;height:6px;border-radius:18px 18px 0 0;background:#f07a52}
body.x-flapboard .nm{letter-spacing:.04em;font-size:calc(clamp(40px,13.5cqw,76px)*var(--fs,1));line-height:.95}
body.x-flapboard .k{font-family:'DM Mono',monospace;letter-spacing:.3em;color:var(--acc)}
body.x-flapboard .day{font-family:'Bebas Neue',sans-serif;font-weight:400;color:#f6f1e7}
body.x-flapboard .tm,body.x-flapboard .vn{font-family:'Bebas Neue',sans-serif;font-weight:400;letter-spacing:.04em}
body.x-flapboard .l1,body.x-flapboard .par,body.x-flapboard .msg,body.x-flapboard .en{font-family:'DM Mono',monospace;font-style:normal;font-size:calc(clamp(11px,3.2cqw,15px)*var(--fs,1))}
body.x-flapboard .rule{background:#f07a52}
body.x-flapboard .door{background:#16213a;box-shadow:inset 0 0 0 1px rgba(159,176,200,.3),0 20px 40px rgba(0,0,0,.5)}
body.x-flapboard .btn{background:rgba(22,33,58,.85);color:#f3efe6;border-color:rgba(159,176,200,.35)}body.x-flapboard .btn.solid{background:#f07a52;border-color:#f07a52;color:#16213a}`,

  draw(api) {
    const R = rng(5), up = s => String(s || '').toUpperCase().replace(/[^A-Z0-9&:\-. ]/g, ' ');
    const EV = api.EV(), G = api.G, g1 = up(G('groom.short', '') || String(G('groom.name', '')).split(' ')[0]), b1 = up(G('bride.short', '') || String(G('bride.name', '')).split(' ')[0]);
    const solo = !!G('solo', false), who = solo ? g1 : `${g1} & ${b1}`, mon = up(EV.month).slice(0, 3);
    /* what the board says during each part: two rows */
    const MSG = { card: ['WELCOME', 'NOW BOARDING'], open: ['GATE 1', 'BLESSINGS'], invite: ['YOU ARE', 'INVITED'], couple: [who, up(G('event.label', 'NIKAH'))], date: [`${EV.D} ${mon} ${EV.Y}`, up(EV.weekday)],
      time: [up(EV.ap(EV.S)), 'ON TIME'], venue: [up(G('venue.name', '')).slice(0, 22), up(G('venue.place', '')).slice(0, 22)], verse: ['LOVE &', 'MERCY'], end: ['SEE YOU', 'THERE'] };
    /* runway lights and a few aircraft beyond the glass */
    const LIGHTS = Array.from({ length: 70 }, () => ({ x: R(), y: R(), c: ['#ffd27a', '#7ab8ff', '#ff5a4a', '#bfffcf'][Math.floor(R() * 4)], s: .6 + R() * 1.6 }));
    const cell = (g, x, y, w, h, ch, flip) => {
      /* one flap module: dark plastic, a split across the middle, the letter cut in two; flip folds the top half down */
      const r = Math.min(4, w * .12); g.fillStyle = '#121212'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
      const tg = g.createLinearGradient(0, y, 0, y + h); tg.addColorStop(0, '#2a2a2a'); tg.addColorStop(.49, '#1b1b1b'); tg.addColorStop(.51, '#141414'); tg.addColorStop(1, '#232323'); g.fillStyle = tg; g.beginPath(); g.roundRect(x + 1, y + 1, w - 2, h - 2, r); g.fill();
      g.fillStyle = '#f3efe6'; g.font = `400 ${Math.round(h * .86)}px 'Bebas Neue','Oswald',Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, x + w / 2, y + h * .54);
      g.fillStyle = 'rgba(0,0,0,.85)'; g.fillRect(x, y + h / 2 - .75, w, 1.5);
      if (flip > 0 && flip < 1) { const fh = h / 2 * Math.abs(Math.cos(flip * Math.PI)), top = flip < .5; g.fillStyle = top ? '#262626' : '#1a1a1a'; g.fillRect(x + 1, top ? y + h / 2 - fh : y + h / 2, w - 2, fh); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 1, top ? y + h / 2 - fh : y + h / 2, w - 2, 1); }
    };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw;
      /* night beyond the terminal glass */
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#060a14'); sky.addColorStop(.6, '#0d1730'); sky.addColorStop(1, '#141c2c'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const hz = H * .72; g.fillStyle = '#05070c'; g.fillRect(0, hz, W, H - hz);
      for (const l of LIGHTS) { const x = l.x * W, y = hz + Math.pow(l.y, 2) * (H - hz) * .9, s = l.s * (1 + (y - hz) / (H - hz)); glow(g, x, y, s * 9, l.c, .25); g.fillStyle = l.c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
      /* aircraft taxiing: a white strobe and red and green tips that move along the runway */
      for (let i = 0; i < 2; i++) { const p = ((t * (.012 + i * .007) + i * .5) % 1), x = W * (-.1 + p * 1.2), y = hz + (H - hz) * (.25 + i * .3), on = Math.sin(t * 6 + i) > .6;
        glow(g, x, y, 30, '#ff4a3a', .5); glow(g, x + 50, y, 30, '#3aff8a', .4); if (on) glow(g, x + 25, y - 6, 60, '#ffffff', .8); }
      /* glazing bars and the reflection on the glass */
      g.fillStyle = 'rgba(30,40,60,.9)'; for (let x = 0; x < W; x += Math.max(160, W / 6)) g.fillRect(x, 0, 6, H); g.fillRect(0, hz - 4, W, 8);
      const rf = g.createLinearGradient(0, 0, W, H); rf.addColorStop(0, 'rgba(160,190,255,.06)'); rf.addColorStop(.5, 'rgba(160,190,255,0)'); rf.addColorStop(1, 'rgba(160,190,255,.05)'); g.fillStyle = rf; g.fillRect(0, 0, W, H);
      /* the departures board, hanging above the card */
      const bh = Math.max(70, C.y - 24), cols = Math.min(18, Math.max(9, Math.floor((W * .94 - 28) / 36))), cw = Math.min(46, (Math.min(W * .94, 980) - 28) / cols), chh = Math.min(cw * 1.45, (bh - 34) / 2.2), bw = cols * cw + 28, bx = (W - bw) / 2, by = Math.max(10, (bh - (chh * 2 + 30)) / 2);
      g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30; g.shadowOffsetY = 12; g.fillStyle = '#0a0a0a'; g.beginPath(); g.roundRect(bx, by, bw, chh * 2 + 30, 8); g.fill(); g.restore();
      g.fillStyle = '#f0b43a'; g.font = `500 ${Math.max(9, chh * .22)}px 'DM Mono',monospace`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      /* a line too long for the board runs onto the second row; every row is centred */
      const fit = m => { m = m || MSG.card; if (m[0].length <= cols && (m[1] || '').length <= cols) return m; const w = (m[0] + ' ' + (m[0].length > cols ? '' : m[1] || '')).trim().split(/\s+/), r = ['', ''];
        for (const x of w) { if (!r[1] && (r[0] + ' ' + x).trim().length <= cols) r[0] = (r[0] + ' ' + x).trim(); else if ((r[1] + ' ' + x).trim().length <= cols) r[1] = (r[1] + ' ' + x).trim(); } return r; };
      const ctr = x => { x = x.slice(0, cols); const l = Math.floor((cols - x.length) / 2); return (' '.repeat(l) + x).padEnd(cols, ' '); };
      const msg = fit(MSG[T.k]), since = raw - T.s.a;
      for (let row = 0; row < 2; row++) { const text = ctr(msg[row] || '');
        const ps = api.segs[Math.max(0, api.segs.indexOf(T.s) - 1)], pt = ctr(fit(MSG[ps && ps.k])[row] || '');
        for (let i = 0; i < cols; i++) { const target = text[i], from = pt[i], delay = i * .045 + row * .12, d = since - delay;
          /* each module flips through the alphabet from the old letter to the new one, about 14 flaps a second */
          const a = CH.indexOf(from) < 0 ? 0 : CH.indexOf(from), b = CH.indexOf(target) < 0 ? 0 : CH.indexOf(target), steps = (b - a + CH.length) % CH.length, n = Math.max(0, d * 14);
          let ch, fl = 0; if (d <= 0) ch = from; else if (n >= steps) ch = target; else { ch = CH[(a + Math.floor(n)) % CH.length]; fl = n % 1; }
          cell(g, bx + 14 + i * cw + 1.5, by + 12 + row * (chh + 6), cw - 3, chh, ch, fl); } }
      g.fillStyle = 'rgba(240,180,58,.9)'; g.fillRect(bx + 14, by + chh * 2 + 23, 28, 3);
      vignette(api, .55, '0,0,6', .35); grain(api, .05, t);
    };
  }
};
