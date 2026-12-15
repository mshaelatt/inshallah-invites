/* Holographic Token (Web3 Forum): a large iridescent coin turns slowly in a dark studio behind the invitation. Its
   face is a holographic foil whose rainbow slides as it tilts; its milled edge is stamped with block hashes that
   come round as it spins, and its thickness shows when it turns side-on. Smaller tokens drift out of focus behind. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const HASH = (() => { const r = rng(42), h = '0123456789abcdef'; return Array.from({ length: 24 }, () => '0x' + Array.from({ length: 8 }, () => h[Math.floor(r() * 16)]).join('')).join('  ·  '); })();
export default {
  name: 'Holographic Token', theme: '#07070c',
  fn: "'Space Grotesk','Helvetica Neue',Arial,sans-serif", ft: "'Space Grotesk','Helvetica Neue',Arial,sans-serif",
  vcol: ['#07070c', '#151528', '#9ad8ff'],
  demo: { groom: { name: 'Chain South Web3 Forum', short: 'Chain South', parents: 'hosted by Al Noor Ventures' }, solo: true, event: { label: 'Forum' },
    bismillah: false, arabic: false, ending: 'See you on-chain', blessing: { show: false },
    intro: { line1: 'Builders, founders and the curious', line2: 'You are invited to' }, closing: { english: 'Register early. Seats are limited.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;700&family=JetBrains+Mono:wght@400&display=swap');
body.x-holographic-token{--bg:#07070c;--ink:#f1f3ff;--soft:#c4c9e6;--name:#ffffff;--acc:#9ad8ff;--door:#0e0f1c;--seal:#b9a6ff;--seal2:#9ef3e1;--sealInk:#0b0b16;--uiSoft:#e6e9ff;
 --mk:linear-gradient(110deg,#9ef3e1,#b9a6ff 30%,#ffc1e3 55%,#ffe9a8 75%,#9ad8ff)}
body.x-holographic-token #card:before{content:"";position:absolute;inset:0;border-radius:22px;background:linear-gradient(160deg,rgba(30,32,60,.55),rgba(10,10,22,.72));-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 30px 80px rgba(0,0,0,.6)}
body.x-holographic-token #card:after{content:"";position:absolute;inset:0;border-radius:22px;padding:1.5px;pointer-events:none;background:linear-gradient(130deg,#9ef3e1,#b9a6ff,#ffc1e3,#ffe9a8,#9ad8ff);
 -webkit-mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0);opacity:.75}
body.x-holographic-token .nm{font-weight:700;letter-spacing:-.02em;line-height:1.02;background:linear-gradient(100deg,#ffffff,#d8ccff 30%,#c4fff2 55%,#ffffff 80%);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-holographic-token .k{font-family:'JetBrains Mono',monospace;letter-spacing:.18em;text-transform:uppercase;color:#9ad8ff}
body.x-holographic-token .day{font-weight:300;letter-spacing:-.04em}
body.x-holographic-token .l1,body.x-holographic-token .par,body.x-holographic-token .en,body.x-holographic-token .msg,body.x-holographic-token .pl{font-style:normal;font-weight:300}
body.x-holographic-token .mkt{font-weight:500;background:var(--mk);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-holographic-token .rule{background:linear-gradient(90deg,transparent,#b9a6ff,#9ef3e1,transparent)}
body.x-holographic-token .door{background:linear-gradient(160deg,#171830,#0b0b16);box-shadow:inset 0 0 0 1px rgba(185,166,255,.4)}
body.x-holographic-token .door.l{border-radius:22px 0 0 22px}body.x-holographic-token .door.r{border-radius:0 22px 22px 0}
body.x-holographic-token .btn{background:rgba(14,15,28,.85);color:#f1f3ff;border-color:rgba(185,166,255,.4)}body.x-holographic-token .btn.solid{background:#e6e9ff;color:#0b0b16;border-color:#e6e9ff}`,

  draw(api) {
    const R = rng(5), BOK = Array.from({ length: 14 }, () => ({ x: R(), y: R(), s: .03 + R() * .06, p: R() * TAU, v: .2 + R() * .4 }));
    /* the coin's face: engraved concentric rings and a hexagon mark, as a grey relief the foil colours later */
    const face = r => cached(api, 'face', () => { const [c, q] = canvas(r * 2, r * 2); q.translate(r, r);
      const b = q.createRadialGradient(-r * .3, -r * .3, 0, 0, 0, r); b.addColorStop(0, '#f4f4f6'); b.addColorStop(1, '#a9aab3'); q.fillStyle = b; q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill();
      for (let i = 0; i < 90; i++) { q.strokeStyle = i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.06)'; q.lineWidth = 1; q.beginPath(); q.arc(0, 0, r * (.2 + i / 90 * .66), 0, TAU); q.stroke(); }
      const hx = (rr, w, col) => { q.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; q.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } q.closePath(); q.lineWidth = w; q.strokeStyle = col; q.stroke(); };
      q.save(); q.translate(1.5, 1.5); hx(r * .34, r * .05, 'rgba(0,0,0,.28)'); hx(r * .2, r * .03, 'rgba(0,0,0,.25)'); q.restore(); hx(r * .34, r * .05, 'rgba(255,255,255,.7)'); hx(r * .2, r * .03, 'rgba(255,255,255,.6)');
      [[0, -1], [.87, .5], [-.87, .5]].forEach(([a, b2]) => { q.beginPath(); q.moveTo(a * r * .2, b2 * r * .2); q.lineTo(a * r * .34, b2 * r * .34); q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = r * .02; q.stroke(); });
      q.lineWidth = r * .05; q.strokeStyle = 'rgba(0,0,0,.2)'; q.beginPath(); q.arc(0, 0, r * .9, 0, TAU); q.stroke(); q.lineWidth = r * .02; q.strokeStyle = 'rgba(255,255,255,.6)'; q.beginPath(); q.arc(0, 0, r * .93, 0, TAU); q.stroke(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      const bg = g.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.hypot(W, H) * .7); bg.addColorStop(0, '#1a1a33'); bg.addColorStop(.6, '#0b0b16'); bg.addColorStop(1, '#040408'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      /* small tokens far behind, out of focus */
      for (const b of BOK) { const x = b.x * W + Math.sin(t * .1 * b.v + b.p) * 30, y = ((b.y * H - t * 6 * b.v) % H + H) % H, r = b.s * Math.min(W, H), hue = (b.p * 57 + t * 8) % 360;
        const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `hsla(${hue},80%,75%,.22)`); q.addColorStop(.7, `hsla(${hue + 40},80%,70%,.1)`); q.addColorStop(1, 'hsla(0,0%,0%,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      /* the big coin: rises in as the card opens, then turns slowly about its upright axis */
      const r = Math.max(C.w, C.h) * (mob ? .62 : .7), cx = W / 2, cy = C.y + C.h / 2, rise = smooth(0, .12, P);
      const ang = .45 * Math.sin(t * .35) + P * TAU, cs = Math.cos(ang), sx = Math.max(.08, Math.abs(cs)), th = r * .09, dir = Math.sign(Math.sin(ang)) || 1;
      g.save(); g.globalAlpha = rise; g.translate(cx, cy + (1 - rise) * H * .2);
      glow(g, 0, 0, r * 1.5, '#7d6bff', .18); glow(g, 0, 0, r * 1.2, '#4fe0c6', .08);
      /* the edge: a band of thickness, milled, with hashes printed along it */
      const ew = th * Math.abs(Math.sin(ang));
      if (ew > .5) { g.save(); g.translate(-dir * ew / 2, 0);
        const eg = g.createLinearGradient(0, -r, 0, r); eg.addColorStop(0, '#3a3c48'); eg.addColorStop(.3, '#c9cbd6'); eg.addColorStop(.5, '#f6f7fb'); eg.addColorStop(.7, '#9a9cab'); eg.addColorStop(1, '#2b2c36');
        g.fillStyle = eg; g.beginPath(); g.ellipse(0, 0, r * sx, r, 0, -Math.PI / 2, Math.PI / 2, dir < 0); g.lineTo(dir * ew, r); g.ellipse(dir * ew, 0, r * sx, r, 0, Math.PI / 2, -Math.PI / 2, dir > 0); g.closePath(); g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let i = -r; i < r; i += 3) { g.beginPath(); g.moveTo(-r, i); g.lineTo(r, i); g.stroke(); }
        g.fillStyle = 'rgba(20,20,30,.75)'; g.font = `${Math.max(7, th * .38)}px 'JetBrains Mono',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
        const off = (t * 18) % 900; for (let i = 0; i < 30; i++) { const y = -r + ((i * 30 + off) % (r * 2)); g.save(); g.translate(dir * ew * .5 + dir * r * sx * Math.sqrt(Math.max(0, 1 - (y / r) ** 2)) * 0, y); g.rotate(Math.PI / 2); g.fillText(HASH.substr((i * 13) % (HASH.length - 12), 12), 0, 0); g.restore(); }
        g.restore(); g.restore(); }
      /* the face, squashed by the turn, coloured by a rainbow foil that slides with the angle */
      g.save(); g.scale(sx, 1); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip();
      g.drawImage(face(r), -r, -r, r * 2, r * 2);
      g.globalCompositeOperation = 'overlay';
      const fo = g.createConicGradient ? g.createConicGradient(ang * 1.5 + t * .15, 0, 0) : g.createLinearGradient(-r, -r, r, r);
      ['#ff8bd1', '#ffd98a', '#a6ffb9', '#7fe6ff', '#9f8bff', '#ff8bd1'].forEach((col, i) => fo.addColorStop(i / 5, col)); g.fillStyle = fo; g.fillRect(-r, -r, r * 2, r * 2);
      g.globalCompositeOperation = 'soft-light'; const ln = g.createLinearGradient(-r, -r, r, r), o = (Math.sin(ang * 1.3) * .5 + .5);
      ln.addColorStop(Math.max(0, o - .25), 'rgba(255,255,255,0)'); ln.addColorStop(o, 'rgba(255,255,255,.9)'); ln.addColorStop(Math.min(1, o + .25), 'rgba(255,255,255,0)'); g.fillStyle = ln; g.fillRect(-r, -r, r * 2, r * 2);
      g.globalCompositeOperation = 'source-over'; const shd = g.createLinearGradient(-r, 0, r, 0); shd.addColorStop(0, `rgba(0,0,0,${.35 * (1 - sx)})`); shd.addColorStop(.5, 'rgba(0,0,0,0)'); shd.addColorStop(1, `rgba(0,0,0,${.2 + .3 * (1 - sx)})`); g.fillStyle = shd; g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
      /* hashes printed round the rim of the face, readable when it faces us */
      g.save(); g.scale(sx, 1); g.fillStyle = `rgba(30,30,44,${.55 * sx})`; g.font = `${Math.max(8, r * .045)}px 'JetBrains Mono',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const chars = HASH.slice(0, Math.floor(TAU * r * .955 / (r * .045 * .62))); for (let i = 0; i < chars.length; i++) { const a = i / chars.length * TAU + t * .02; g.save(); g.rotate(a); g.translate(0, -r * .955); g.fillText(chars[i], 0, 0); g.restore(); }
      g.restore(); g.restore();
      /* a light sweep across the card's glass when each part arrives */
      const sw = prog(api, u, T.k, 0, 1.4); if (sw > 0 && sw < 1 && T.k !== 'card') { const x = C.x - C.w * .3 + C.w * 1.6 * sw; glow(g, x, C.y + C.h * .3, C.w * .35, '#cfc4ff', .08 * Math.sin(sw * Math.PI)); }
      vignette(api, .6, '0,0,4', .4); grain(api, .05, t);
    };
  }
};
