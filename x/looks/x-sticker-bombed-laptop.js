/* Sticker-Bombed Laptop (Developer meetup): the bead-blasted aluminium lid of a well-travelled laptop on a wooden
   desk. Vinyl stickers with white die-cut borders are slapped on one after another as the invitation goes on: code
   brackets, a rubber duck-yellow bug, "it works on my machine", a coffee cup, 404, a rocket, a terminal prompt. Each one
   catches the light with its gloss, some corners lift. The card is the biggest sticker of all. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, wood, grainCSS } from '../lib.js';

/* each sticker: shape, size (relative), colours, and what is printed on it */
const ST = [
  { sh: 'hex', s: 1, bg: '#2b2f3a', fg: '#7ee0ff', t: '</>' }, { sh: 'pill', s: 1.25, bg: '#ffd23f', fg: '#2b2f3a', t: 'it works on my machine' },
  { sh: 'circle', s: 1, bg: '#ff5d73', fg: '#ffffff', t: '404' }, { sh: 'rect', s: 1.1, bg: '#1f2430', fg: '#5dff8a', t: '$ hello_' },
  { sh: 'cup', s: 1, bg: '#7a4a2e', fg: '#f6e3c8', t: '' }, { sh: 'hex', s: .9, bg: '#6c5ce7', fg: '#ffffff', t: '{ }' },
  { sh: 'star', s: .9, bg: '#ffb020', fg: '#ffffff', t: '' }, { sh: 'pill', s: 1, bg: '#00b894', fg: '#ffffff', t: 'LGTM' },
  { sh: 'rocket', s: 1, bg: '#e9eef5', fg: '#ff5d73', t: '' }, { sh: 'circle', s: .85, bg: '#0984e3', fg: '#ffffff', t: 'git push' },
  { sh: 'bug', s: 1, bg: '#ffd23f', fg: '#2b2f3a', t: '' }, { sh: 'rect', s: .95, bg: '#fd79a8', fg: '#ffffff', t: 'ship it' },
  { sh: 'bolt', s: .9, bg: '#2b2f3a', fg: '#ffd23f', t: '' }, { sh: 'hex', s: .85, bg: '#00cec9', fg: '#1f2430', t: '>_' },
  { sh: 'cloud', s: 1.05, bg: '#ffffff', fg: '#0984e3', t: 'deploy' }, { sh: 'heart', s: .8, bg: '#ff5d73', fg: '#ffffff', t: '' },
  { sh: 'pill', s: 1.1, bg: '#2d3436', fg: '#fdcb6e', t: 'sudo make coffee' }, { sh: 'circle', s: .9, bg: '#55efc4', fg: '#1f2430', t: '200 OK' }];

export default {
  name: 'Sticker-Bombed Laptop', theme: '#b9bec4',
  fn: "'Rubik','Helvetica Neue',Arial,sans-serif", ft: "'Rubik','Helvetica Neue',Arial,sans-serif",
  vcol: ['#b9bec4', '#9aa0a7', '#ffd23f'],
  demo: { groom: { name: 'Calicut Developers Meetup', short: 'CDM', parents: 'hosted by the Calicut dev community' }, solo: true, event: { label: 'Meetup' },
    bismillah: false, arabic: false, ending: 'See you there', blessing: { show: false },
    intro: { line1: 'Learn. Build. Connect.', line2: 'Join us at' }, closing: { english: 'Bring a friend and your questions.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,400;0,500;0,700;0,800;1,400&family=JetBrains+Mono:wght@500;700&display=swap');
body.x-sticker-bombed-laptop{--bg:#b9bec4;--ink:#1f2430;--soft:#4b5262;--name:#1f2430;--acc:#6c5ce7;--door:#fff3c4;--seal:#6c5ce7;--seal2:#a29bfe;--sealInk:#ffffff;--uiSoft:#1f2430;
 --mk:linear-gradient(160deg,#6c5ce7,#ff5d73 50%,#ffb020)}
body.x-sticker-bombed-laptop #card{width:min(80vw,440px);height:min(70svh,640px);transform:translate(-50%,-50%) rotate(1.5deg);filter:drop-shadow(0 3px 2px rgba(20,25,35,.35)) drop-shadow(0 10px 16px rgba(20,25,35,.18))}
body.x-sticker-bombed-laptop #card:before{content:"";position:absolute;inset:0;border-radius:34px;background:#fdfdfb;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
body.x-sticker-bombed-laptop #card:after{content:"";position:absolute;inset:11px;border-radius:24px;pointer-events:none;z-index:-0;
 background:linear-gradient(125deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 28%,rgba(255,255,255,0) 70%,rgba(255,255,255,.25) 82%,rgba(255,255,255,0) 90%),#fff3c4;mix-blend-mode:multiply}
body.x-sticker-bombed-laptop .sc{z-index:1;position:relative}
body.x-sticker-bombed-laptop .nm{font-family:var(--fn);font-weight:800;line-height:1;letter-spacing:-.02em;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-sticker-bombed-laptop .k{font-family:'JetBrains Mono',monospace;font-weight:700;letter-spacing:.18em;color:#6c5ce7}
body.x-sticker-bombed-laptop .day,body.x-sticker-bombed-laptop .tm,body.x-sticker-bombed-laptop .vn,body.x-sticker-bombed-laptop .mkt{font-family:'Rubik',sans-serif;font-weight:800}
body.x-sticker-bombed-laptop .l1,body.x-sticker-bombed-laptop .par,body.x-sticker-bombed-laptop .wd,body.x-sticker-bombed-laptop .pl,body.x-sticker-bombed-laptop .en,body.x-sticker-bombed-laptop .msg{font-style:normal}
body.x-sticker-bombed-laptop .rule{height:4px;border-radius:4px;background:linear-gradient(90deg,#6c5ce7,#ff5d73,#ffb020)}
body.x-sticker-bombed-laptop .orn{color:#6c5ce7}
body.x-sticker-bombed-laptop .door{background:#fff3c4;box-shadow:inset 0 0 0 11px #fdfdfb}
body.x-sticker-bombed-laptop .door.l{border-radius:34px 0 0 34px}body.x-sticker-bombed-laptop .door.r{border-radius:0 34px 34px 0}
body.x-sticker-bombed-laptop #seal{font-family:'Rubik',sans-serif;font-weight:800;box-shadow:0 0 0 5px #fff,0 4px 10px rgba(0,0,0,.25)}
body.x-sticker-bombed-laptop #cardHint{font-family:'JetBrains Mono',monospace;color:#4b5262}
body.x-sticker-bombed-laptop .btn{background:rgba(253,253,251,.95);color:#1f2430;border-color:rgba(0,0,0,.15)}body.x-sticker-bombed-laptop .btn.solid{background:#6c5ce7;color:#fff;border-color:#6c5ce7}`,

  draw(api) {
    /* draw one sticker into its own canvas: white die-cut border, the print, gloss */
    const path = (q, sh, r) => { q.beginPath();
      if (sh === 'circle') q.arc(0, 0, r, 0, TAU);
      else if (sh === 'hex') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      else if (sh === 'pill') q.roundRect(-r * 1.9, -r * .55, r * 3.8, r * 1.1, r * .55);
      else if (sh === 'rect') q.roundRect(-r * 1.3, -r * .8, r * 2.6, r * 1.6, r * .25);
      else if (sh === 'star') for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, k = i % 2 ? .48 : 1; q.lineTo(Math.cos(a) * r * k, Math.sin(a) * r * k); }
      else if (sh === 'heart') { q.moveTo(0, r * .8); q.bezierCurveTo(-r * 1.3, -r * .1, -r * .6, -r * 1.1, 0, -r * .45); q.bezierCurveTo(r * .6, -r * 1.1, r * 1.3, -r * .1, 0, r * .8); }
      else if (sh === 'cloud') { q.arc(-r * .6, r * .1, r * .55, Math.PI * .5, Math.PI * 1.5); q.arc(0, -r * .3, r * .7, Math.PI, 0); q.arc(r * .7, r * .1, r * .5, Math.PI * 1.5, Math.PI * .5); q.closePath(); }
      else if (sh === 'bolt') { q.moveTo(r * .2, -r); q.lineTo(-r * .55, r * .1); q.lineTo(-r * .05, r * .1); q.lineTo(-r * .25, r); q.lineTo(r * .6, -r * .2); q.lineTo(r * .1, -r * .2); q.closePath(); }
      else q.arc(0, 0, r, 0, TAU); };
    const art = (q, s, r) => { q.fillStyle = s.fg; q.strokeStyle = s.fg; q.lineCap = q.lineJoin = 'round';
      if (s.sh === 'cup') { q.fillStyle = '#f6e3c8'; q.beginPath(); q.moveTo(-r * .45, -r * .3); q.lineTo(r * .45, -r * .3); q.lineTo(r * .35, r * .5); q.lineTo(-r * .35, r * .5); q.closePath(); q.fill(); q.lineWidth = r * .1; q.beginPath(); q.arc(r * .5, r * .05, r * .2, -Math.PI / 2, Math.PI / 2); q.stroke();
        q.strokeStyle = 'rgba(246,227,200,.8)'; q.lineWidth = r * .07; for (const d of [-.15, .12]) { q.beginPath(); q.moveTo(r * d, -r * .45); q.bezierCurveTo(r * (d + .12), -r * .6, r * (d - .1), -r * .7, r * d, -r * .85); q.stroke(); } }
      else if (s.sh === 'rocket') { q.fillStyle = '#c9d3de'; q.beginPath(); q.moveTo(0, -r * .8); q.bezierCurveTo(r * .35, -r * .4, r * .3, r * .3, r * .2, r * .45); q.lineTo(-r * .2, r * .45); q.bezierCurveTo(-r * .3, r * .3, -r * .35, -r * .4, 0, -r * .8); q.fill();
        q.fillStyle = '#0984e3'; q.beginPath(); q.arc(0, -r * .2, r * .13, 0, TAU); q.fill(); q.fillStyle = s.fg; q.beginPath(); q.moveTo(-r * .2, r * .2); q.lineTo(-r * .45, r * .55); q.lineTo(-r * .15, r * .45); q.fill(); q.beginPath(); q.moveTo(r * .2, r * .2); q.lineTo(r * .45, r * .55); q.lineTo(r * .15, r * .45); q.fill();
        q.fillStyle = '#ffb020'; q.beginPath(); q.moveTo(-r * .14, r * .48); q.lineTo(0, r * .85); q.lineTo(r * .14, r * .48); q.fill(); }
      else if (s.sh === 'bug') { q.fillStyle = s.fg; q.beginPath(); q.ellipse(0, r * .1, r * .4, r * .52, 0, 0, TAU); q.fill(); q.beginPath(); q.arc(0, -r * .5, r * .22, 0, TAU); q.fill(); q.lineWidth = r * .07;
        for (const d of [-1, 1]) for (const y of [-.1, .15, .4]) { q.beginPath(); q.moveTo(d * r * .35, r * y); q.lineTo(d * r * .7, r * (y - .1)); q.stroke(); } q.strokeStyle = s.bg; q.beginPath(); q.moveTo(0, -r * .35); q.lineTo(0, r * .6); q.stroke(); }
      else if (s.sh === 'star' || s.sh === 'heart' || s.sh === 'bolt') { }
      else { const n = s.t.length, fs = s.sh === 'pill' ? Math.min(r * .62, r * 3.4 / (n * .56)) : s.sh === 'rect' ? Math.min(r * .8, r * 2.3 / (n * .6)) : Math.min(r * .85, r * 1.6 / (n * .58)); q.font = `${/[<{>$]/.test(s.t) ? "700 " + fs + "px 'JetBrains Mono',monospace" : "800 " + fs + "px 'Rubik',sans-serif"}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s.t, 0, s.sh === 'cloud' ? r * .05 : 0); } };
    const make = (s, r) => cached(api, 'st' + ST.indexOf(s) + Math.round(r), () => { const pad = r * .3, sz = (s.sh === 'pill' ? r * 4.2 : r * 2.8) + pad * 2, [c, q] = canvas(sz * 1.5, sz * 1.5), b = Math.max(3, r * .13);
      q.scale(1.5, 1.5); q.translate(sz / 2, sz / 2);
      q.save(); q.lineJoin = 'round'; path(q, s.sh, r); q.lineWidth = b * 2; q.strokeStyle = '#fdfdfb'; q.stroke(); q.fillStyle = '#fdfdfb'; q.fill(); q.restore();
      path(q, s.sh, r); q.fillStyle = s.bg; q.fill(); q.save(); q.clip(); art(q, s, r);
      const gl = q.createLinearGradient(-r, -r, r, r); gl.addColorStop(0, 'rgba(255,255,255,.4)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); gl.addColorStop(.75, 'rgba(255,255,255,0)'); gl.addColorStop(.85, 'rgba(255,255,255,.18)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gl; q.fillRect(-sz, -sz, sz * 2, sz * 2); q.restore();
      return { c, sz }; });
    /* places: scattered over the whole lid, a little overlap allowed; the slap order follows the timeline */
    const layout = () => cached(api, 'lay', () => { const W = api.W, H = api.H, C = api.CR, R = rng(12), base = Math.max(22, Math.min(46, Math.min(W, H) * .055)), out = [];
      const free = (x, y, r) => !(x > C.x - r * .4 && x < C.x + C.w + r * .4 && y > C.y - r * .4 && y < C.y + C.h + r * .4);
      let tries = 0; for (let i = 0; out.length < (api.mobile ? 16 : 26) && tries < 3000; tries++) { const s = ST[out.length % ST.length], r = base * s.s * (.85 + R() * .3), x = R() * W, y = R() * H;
        if (!free(x, y, r) && tries < 2500) continue; if (out.some(o => Math.hypot(o.x - x, o.y - y) < (o.r + r) * (s.sh === 'pill' || o.s.sh === 'pill' ? 1.5 : 1.05)) && tries < 2500) continue;
        out.push({ s, r, x, y, a: (R() - .5) * .6, lift: R() < .3 ? R() * TAU : null }); }
      return out; });
    const lid = () => cached(api, 'lid', () => { const [w, h] = lowres(api, .5), n = noise(2); return field(w, h, (x, y, px, py) => { const v = fbm(n, x * 4, y * 4, 3), sp = ((px * 9301 + py * 49297) % 233) / 233, k = .92 + v * .06 + (sp - .5) * .05; return [188 * k, 193 * k, 199 * k]; }); });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P;
      g.drawImage(lid(), 0, 0, W, H);
      /* soft reflections of a window on the aluminium */
      const rf = g.createLinearGradient(0, 0, W, H); rf.addColorStop(0, 'rgba(255,255,255,.28)'); rf.addColorStop(.3, 'rgba(255,255,255,0)'); rf.addColorStop(.55, 'rgba(255,255,255,.1)'); rf.addColorStop(.62, 'rgba(255,255,255,0)'); rf.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = rf; g.fillRect(0, 0, W, H);
      const L = layout(), n = L.length, k = smooth(0, .85, P) * n;
      L.forEach((o, i) => { const p = Math.min(1, Math.max(0, k - i)); if (p <= 0) return;
        /* the slap: comes in large and lifted, lands with a tiny bounce, shadow tightening as it sticks */
        const e = p < .7 ? p / .7 : 1, sc = 1 + (1 - e) * .5 - Math.sin(Math.min(1, Math.max(0, (p - .7) / .3)) * Math.PI) * .04, h = (1 - e) * 18, S = make(o.s, o.r);
        g.save(); g.translate(o.x, o.y - h * .3); g.rotate(o.a + (1 - e) * .3); g.scale(sc, sc); g.globalAlpha = Math.min(1, p * 3);
        g.shadowColor = `rgba(20,25,35,${.35 - h * .01})`; g.shadowBlur = 2 + h; g.shadowOffsetY = 1 + h * .6; g.drawImage(S.c, -S.sz / 2, -S.sz / 2, S.sz, S.sz); g.shadowColor = 'transparent';
        /* a lifted corner on some: a curl showing the paper backing */
        if (o.lift != null && p >= 1) { const a = o.lift, d = o.r * .9, x = Math.cos(a) * d, y = Math.sin(a) * d, cr = o.r * .22; g.fillStyle = 'rgba(20,25,35,.15)'; g.beginPath(); g.arc(x + 2, y + 3, cr, 0, TAU); g.fill();
          const lg = g.createLinearGradient(x - cr, y - cr, x + cr, y + cr); lg.addColorStop(0, '#ffffff'); lg.addColorStop(1, '#d9dbdc'); g.fillStyle = lg; g.beginPath(); g.moveTo(x - cr, y); g.quadraticCurveTo(x, y - cr * 1.2, x + cr, y); g.quadraticCurveTo(x, y + cr * .3, x - cr, y); g.fill(); }
        g.restore(); });
      vignette(api, .3, '30,34,40', .45); grain(api, .04, t);
    };
  }
};
