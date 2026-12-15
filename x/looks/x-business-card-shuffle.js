/* Business Card Shuffle (Networking Mixer): a walnut table under a warm pendant light. A neat stack of business
   cards waits under the invitation; when it opens they are dealt out round it one by one, each a different stock and
   finish: kraft letterpress, black with gold foil, white with a colour band, navy linen, marble, cream with a painted
   edge, sage, mustard. As the evening's details arrive the cards are nudged and swapped like hands meeting. */
import { TAU, rng, cached, canvas, lowres, wood, weave, marble, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, rr } from '../lib.js';

const PEOPLE = [['Hana Rayan', 'Product Designer'], ['Omar Farooq', 'Founder'], ['Leena Yusuf', 'Architect'], ['Sami Haddad', 'Investor'], ['Noor Salim', 'Engineer'],
  ['Adil Karim', 'Chef & Owner'], ['Maya Idris', 'Photographer'], ['Rayan Aziz', 'Consultant'], ['Sara Malik', 'Lawyer'], ['Yusuf Amin', 'Developer'], ['Huda Nasser', 'Doctor'], ['Bilal Saeed', 'Marketing']];
const STY = [
  { bg: 'kraft', ink: '#3a2a1a', f: "'Libre Baskerville',Georgia,serif" }, { bg: '#111214', ink: '#d8b46a', f: "'Montserrat',Arial,sans-serif", foil: 1 },
  { bg: '#fbfaf7', ink: '#1d2a33', band: '#1f8a8a', f: "'Montserrat',Arial,sans-serif" }, { bg: 'linen', ink: '#f1ede4', f: "'Libre Baskerville',Georgia,serif" },
  { bg: 'marble', ink: '#1c1c1c', f: "'Montserrat',Arial,sans-serif" }, { bg: '#f3ead8', ink: '#5a1c1c', edge: '#b8322c', f: "'Libre Baskerville',Georgia,serif" },
  { bg: '#9aae96', ink: '#ffffff', f: "'Montserrat',Arial,sans-serif", ring: 1 }, { bg: '#e2b33c', ink: '#24201a', f: "'Montserrat',Arial,sans-serif" }];
export default {
  name: 'Business Card Shuffle', theme: '#2a1a10',
  fn: "'Montserrat','Helvetica Neue',Arial,sans-serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#2a1a10', '#3d2716', '#f7f3ea'],
  demo: { groom: { name: 'Founders & Friends Mixer', short: 'Mixer', parents: 'hosted by Al Noor Ventures' }, solo: true, event: { label: 'Networking mixer' },
    bismillah: false, arabic: false, ending: 'Bring your cards.', blessing: { show: false },
    intro: { line1: 'Bring your cards, leave with friends', line2: 'You are invited to' }, closing: { english: 'Light refreshments served.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');
body.x-business-card-shuffle{--bg:#2a1a10;--ink:#1d1d1b;--soft:#5d5952;--name:#141412;--acc:#1f8a8a;--door:#fbfaf7;--seal:#1d1d1b;--seal2:#3a3a36;--sealInk:#fbfaf7;--uiSoft:#f7f3ea;
 --mk:linear-gradient(90deg,#1d1d1b,#1d1d1b)}
body.x-business-card-shuffle #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:#fbfaf7;box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 2px 3px rgba(0,0,0,.25),0 26px 50px rgba(0,0,0,.45)}
body.x-business-card-shuffle #card:after{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;border-radius:3px 0 0 3px;pointer-events:none;background:linear-gradient(180deg,#1f8a8a,#16706f)}
body.x-business-card-shuffle .nm{font-weight:800;letter-spacing:-.025em;line-height:1.02}
body.x-business-card-shuffle .k{font-weight:600;letter-spacing:.3em;color:#1f8a8a}
body.x-business-card-shuffle .day{font-weight:300;letter-spacing:-.04em}
body.x-business-card-shuffle .tm,body.x-business-card-shuffle .vn{font-weight:500;letter-spacing:-.01em}
body.x-business-card-shuffle .l1,body.x-business-card-shuffle .par,body.x-business-card-shuffle .wd,body.x-business-card-shuffle .pl,body.x-business-card-shuffle .en,body.x-business-card-shuffle .msg{font-style:normal;font-weight:400}
body.x-business-card-shuffle .mkt{font-family:'Libre Baskerville',serif;font-style:italic}
body.x-business-card-shuffle .rule{height:2px;background:#1f8a8a}
body.x-business-card-shuffle .orn{color:#1f8a8a}
body.x-business-card-shuffle .door{background:#fbfaf7;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
body.x-business-card-shuffle #seal{font-weight:800;border-radius:3px}
body.x-business-card-shuffle #cardHint{color:#d9cdb8}
body.x-business-card-shuffle .btn{background:#fbfaf7;color:#1d1d1b;border-color:rgba(0,0,0,.15)}body.x-business-card-shuffle .btn.solid{background:#1f8a8a;color:#fff;border-color:#1f8a8a}`,

  draw(api) {
    const R = rng(17), N = api.mobile ? 9 : 12, DEAL = Array.from({ length: N }, (_, i) => ({ s: STY[i % STY.length], p: PEOPLE[i], j: R() - .5, rot: (R() - .5) * .7, rr: R() }));
    const CW = () => api.mobile ? 118 : 196, CH = () => CW() * 2 / 3.5;
    /* each card drawn once, with its own stock and type (redrawn when the fonts arrive) */
    const card = i => cached(api, 'card' + i + (document.fonts.status === 'loaded' ? 'f' : ''), () => {
      const w = CW() * 2, h = CH() * 2, [c, g] = canvas(w, h), d = DEAL[i], s = d.s; g.save(); rr(g, 0, 0, w, h, 6); g.clip();
      if (s.bg === 'kraft') fillTile(g, paperTile('#b48a5a', 30 + i, 1, 256), 0, 0, w, h);
      else if (s.bg === 'linen') fillTile(g, weave('#1e2c4a', 128, 2, 5), 0, 0, w, h);
      else if (s.bg === 'marble') g.drawImage(marble(w / 2, h / 2, ['#f4f2ee', '#e2ded7', '#8c8780'], 7 + i, 1.6), 0, 0, w, h);
      else { g.fillStyle = s.bg; g.fillRect(0, 0, w, h); g.globalAlpha = .5; fillTile(g, paperTile(s.bg, 40 + i, .4, 256), 0, 0, w, h); g.globalAlpha = 1; }
      if (s.band) { g.fillStyle = s.band; g.fillRect(0, 0, w * .07, h); }
      const fs = h * .13, x = w * (s.band ? .14 : .09);
      g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      if (s.ring) { g.strokeStyle = s.ink; g.lineWidth = 3; g.beginPath(); g.arc(w * .8, h * .3, h * .13, 0, TAU); g.stroke(); g.font = `700 ${h * .12}px ${s.f}`; g.fillStyle = s.ink; g.textAlign = 'center'; g.fillText(d.p[0][0], w * .8, h * .345); g.textAlign = 'left'; }
      g.fillStyle = s.foil ? (() => { const f = g.createLinearGradient(0, h * .3, w, h * .6); f.addColorStop(0, '#a77c32'); f.addColorStop(.45, '#f6dc98'); f.addColorStop(1, '#a77c32'); return f; })() : s.ink;
      g.font = `700 ${fs}px ${s.f}`; g.fillText(d.p[0], x, h * .5);
      g.font = `400 ${fs * .62}px ${s.f}`; g.globalAlpha = .85; g.fillText(d.p[1], x, h * .5 + fs * .95);
      g.globalAlpha = .7; g.font = `400 ${fs * .5}px ${s.f}`; g.fillText('+91 70 0000 00' + (10 + i), x, h * .84); g.fillText(d.p[0].split(' ')[0].toLowerCase() + '@mail.com', x, h * .84 + fs * .65); g.globalAlpha = 1;
      if (s.edge) { g.fillStyle = s.edge; g.fillRect(0, 0, w, 4); g.fillRect(0, h - 4, w, 4); }
      if (s.bg === 'kraft') { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(80,50,20,.12)'; g.fillRect(0, 0, w, h); }
      g.restore(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile;
      g.drawImage(cached(api, 'wood', () => { const [w, h] = lowres(api, .5); return wood(w, h, ['#6a4224', '#2e1a0c'], 23); }), 0, 0, W, H);
      /* the pendant light: a warm pool on the table */
      const cx = C.x + C.w / 2, cy = C.y + C.h / 2, Rl = Math.max(W, H) * .7, lg = g.createRadialGradient(cx, cy - C.h * .2, 0, cx, cy, Rl);
      lg.addColorStop(0, 'rgba(255,214,150,.28)'); lg.addColorStop(.5, 'rgba(255,190,120,.08)'); lg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      const cw = CW(), ch = CH(), side = (W - C.w) / 2;
      const sx = cx, sy = C.y + C.h + Math.min(ch * .3, (H - C.y - C.h) * .4);
      /* deal: each card leaves the stack in turn and lands round the invitation */
      const order = DEAL.map((d, i) => { const a = -Math.PI / 2 + (i + .5) * TAU / N + d.j * .3, ex = C.w / 2 + cw * (mob ? .18 : .32) + Math.max(0, side - cw) * .45 * d.rr, ey = C.h / 2 + ch * (mob ? .05 : .25);
        const k = smooth(0, 1, prog(api, u, 'open', .15 + i * .22, 1)), parts = ['date', 'time', 'venue', 'verse', 'end'], pk = parts[i % 5], nud = Math.sin(prog(api, u, pk, 0, 1.6) * Math.PI) * (i % 2 ? 1 : -1);
        const tx = cx + Math.cos(a) * ex + nud * cw * .18 + Math.sin(t * .2 + i) * 2, ty = cy + Math.sin(a) * ey + nud * ch * .1;
        return { i, k, x: sx + (tx - sx) * k, y: sy + (ty - sy) * k - Math.sin(k * Math.PI) * 40, rot: d.rot * k + (Math.sin(t * .15 + i) * .01) + nud * .12, lift: Math.sin(k * Math.PI) + Math.abs(nud) * .5 }; });
      order.sort((a, b) => (a.k - b.k) || (a.i - b.i));
      for (const o of order) { const im = card(o.i), sc = 1 + o.lift * .05;
        g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.scale(sc, sc);
        g.shadowColor = 'rgba(10,5,0,.55)'; g.shadowBlur = 6 + o.lift * 18; g.shadowOffsetY = 3 + o.lift * 14; g.shadowOffsetX = o.lift * 4;
        g.fillStyle = '#000'; g.fillRect(-cw / 2 + 1, -ch / 2 + 1, cw - 2, ch - 2); g.shadowColor = 'transparent';
        g.drawImage(im, -cw / 2, -ch / 2, cw, ch);
        /* the pendant's sheen across the card and its paper edge */
        const sh = g.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); sh.addColorStop(0, 'rgba(255,240,215,.16)'); sh.addColorStop(.5, 'rgba(255,240,215,0)'); sh.addColorStop(1, 'rgba(0,0,0,.08)'); g.fillStyle = sh; g.fillRect(-cw / 2, -ch / 2, cw, ch);
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = .6; g.strokeRect(-cw / 2 + .3, -ch / 2 + .3, cw - .6, ch - .6);
        g.restore(); }
      /* the stack's last cards before the deal */
      glow(g, cx, cy - C.h * .5, Math.max(W, H) * .35, '#ffd9a0', .05);
      vignette(api, .55, '20,10,0', .38); grain(api, .045, t);
    };
  }
};
