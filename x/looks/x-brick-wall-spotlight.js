/* Brick Wall Spotlight (Comedy Night): the back wall of a comedy club, old red brick with crumbling mortar. The room
   is dark; as the invitation opens a hard follow-spot snaps on with a flicker and throws its sharp circle on the
   bricks. A chrome mic stand and a wooden bar stool stand in the light, their hard shadows on the wall. Round the card,
   a marquee of warm bulbs comes on and starts to chase. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, rr } from '../lib.js';

export default {
  name: 'Brick Wall Spotlight', theme: '#120b09',
  fn: "'Bebas Neue','Oswald',Impact,sans-serif", ft: "'Oswald','Helvetica Neue',Arial,sans-serif",
  vcol: ['#120b09', '#2a1410', '#ffcf6a'],
  demo: { groom: { name: 'Laugh Out Loud Calicut', short: 'LOL Calicut', parents: 'with five comics from Kerala' }, solo: true, event: { label: 'Comedy night' },
    bismillah: false, arabic: false, ending: 'Goodnight, you’ve been great.', blessing: { show: false },
    intro: { line1: 'Five comics. One microphone.', line2: 'You are invited to' }, closing: { english: 'Clean comedy for the whole family.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Oswald:wght@300;400;500;600&display=swap');
body.x-brick-wall-spotlight{--bg:#120b09;--ink:#f6ecd8;--soft:#c9b99c;--name:#fff3dc;--acc:#ffcf6a;--door:#171210;--seal:#ffcf6a;--seal2:#ffe3a0;--sealInk:#171210;--uiSoft:#f6ecd8;
 --mk:linear-gradient(90deg,#ffcf6a,#fff1c4)}
body.x-brick-wall-spotlight #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:radial-gradient(110% 70% at 50% 20%,#231916,#120d0b 70%);
 box-shadow:inset 0 0 0 3px #3a2a1a,inset 0 0 0 4px rgba(255,207,106,.35),0 30px 70px rgba(0,0,0,.7)}
body.x-brick-wall-spotlight .nm{font-family:'Bebas Neue',Impact,sans-serif;font-weight:400;letter-spacing:.02em;line-height:.96;text-transform:uppercase;font-size:calc(clamp(38px,13cqw,76px)*var(--fs,1));
 background:linear-gradient(180deg,#fff7e2,#ffd88a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 12px rgba(255,200,110,.35))}
body.x-brick-wall-spotlight .amp{color:var(--acc)}
body.x-brick-wall-spotlight .k{font-family:'Oswald',sans-serif;font-weight:500;letter-spacing:.3em;color:var(--acc)}
body.x-brick-wall-spotlight .day,body.x-brick-wall-spotlight .tm,body.x-brick-wall-spotlight .vn{font-family:'Bebas Neue',sans-serif;font-weight:400;letter-spacing:.03em}
body.x-brick-wall-spotlight .l1,body.x-brick-wall-spotlight .en,body.x-brick-wall-spotlight .msg,body.x-brick-wall-spotlight .par,body.x-brick-wall-spotlight .pl,body.x-brick-wall-spotlight .wd{font-style:normal;font-weight:300}
body.x-brick-wall-spotlight .rule{height:2px;background:linear-gradient(90deg,transparent,#ffcf6a,transparent)}
body.x-brick-wall-spotlight .orn{color:var(--acc)}
body.x-brick-wall-spotlight .door{background:linear-gradient(180deg,#1d1512,#120d0b);box-shadow:inset 0 0 0 2px #3a2a1a}
body.x-brick-wall-spotlight #seal{font-family:'Bebas Neue',sans-serif}
body.x-brick-wall-spotlight .btn{background:#1d1512;color:#f6ecd8;border-color:rgba(255,207,106,.35)}body.x-brick-wall-spotlight .btn.solid{background:#ffcf6a;color:#171210;border-color:#ffcf6a}`,

  draw(api) {
    /* brick: running bond, each brick its own clay colour, chipped arrises, recessed sandy mortar */
    const brick = () => cached(api, 'brick', () => { const [w, h] = lowres(api, .5), n = noise(9), n2 = noise(21), bw = api.W < 600 ? 26 : 38, bh = bw * .36, mo = bw * .045, r = rng(3), C = {};
      const col = (i, j) => C[i + ':' + j] || (C[i + ':' + j] = (() => { const t = r(), b = [[128, 52, 38], [150, 66, 44], [110, 44, 34], [138, 76, 52], [92, 40, 32]][Math.floor(t * 5)], s = .85 + r() * .25; return b.map(v => v * s); })());
      return field(w, h, (x, y, px, py) => { const row = Math.floor(py / bh), off = row % 2 ? bw / 2 : 0, col_ = Math.floor((px + off) / bw), fx = (px + off) % bw, fy = py % bh;
        const ch = fbm(n2, px * .25, py * .25, 3) * mo * 1.6, edge = Math.min(fx, bw - fx, fy, bh - fy), isM = edge < mo + ch;
        if (isM) { const v = fbm(n, px * .5, py * .5, 3), k = .55 + v * .3; return [150 * k, 140 * k, 125 * k]; }
        const c = col(col_, row), v = fbm(n, px * .12 + col_ * 7, py * .12 + row * 3, 4), pit = fbm(n2, px * 1.1, py * 1.1, 1) > .78 ? .7 : 1, k = (.75 + v * .45) * pit * (edge < mo + ch + 1.2 ? .8 : 1);
        return [c[0] * k, c[1] * k, c[2] * k]; }); });
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600, floor = mob ? H : Math.min(H, C.y + C.h + 40);
      return { W, H, C, mob, floor, sx: mob ? W - 34 : C.x + C.w + Math.min(150, (W - C.x - C.w) * .45), st: mob ? 16 : Math.min(190, C.x * .55) }; };

    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw;
      g.drawImage(brick(), 0, 0, W, H);
      const s0 = (api.seg('open') || api.seg('invite')).a, d = raw - s0 - .2, on = d < 0 ? 0 : d < .7 ? (Math.sin(d * 55) > -.1 ? .9 : .2) : 1, se = api.seg('end');
      /* the spot: hard edge, a slightly brighter hot centre, warm tungsten colour */
      const cx = C.x + C.w / 2 + Math.sin(t * .3) * 6, cy = C.y + C.h * .46 + Math.cos(t * .23) * 4, R = Math.max(C.w, C.h) * (G.mob ? .62 : .66);
      const dk = g.createRadialGradient(cx, cy, R * .97, cx, cy, R * 1.02); dk.addColorStop(0, `rgba(8,4,3,${.35 - on * .35})`); dk.addColorStop(1, 'rgba(8,4,3,.9)'); g.fillStyle = dk; g.fillRect(0, 0, W, H);
      g.fillStyle = `rgba(8,4,3,${.35 * (1 - on)})`; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
      if (on > 0) { g.save(); g.globalCompositeOperation = 'soft-light'; const hot = g.createRadialGradient(cx, cy, 0, cx, cy, R); hot.addColorStop(0, `rgba(255,220,160,${.75 * on})`); hot.addColorStop(.9, `rgba(255,200,140,${.4 * on})`); hot.addColorStop(1, 'rgba(255,200,140,0)');
        g.fillStyle = hot; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); g.restore(); g.strokeStyle = `rgba(255,220,170,${.08 * on})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); }
      /* the stage floor */
      if (!G.mob) { const fl = g.createLinearGradient(0, G.floor, 0, H); fl.addColorStop(0, '#1a0f0b'); fl.addColorStop(1, '#070403'); g.fillStyle = fl; g.fillRect(0, G.floor, W, H - G.floor); g.fillStyle = 'rgba(255,210,150,.08)'; g.fillRect(0, G.floor, W, 1); }
      /* the mic stand and its hard shadow thrown down-right by the spot */
      const stand = (q, ox, oy, a) => { const x = G.sx + ox, base = (G.mob ? H - 6 : G.floor) + oy, top = G.mob ? C.y + C.h + 10 : C.y + C.h * .34, sc = G.mob ? .5 : 1;
        q.strokeStyle = a ? `rgba(0,0,0,${a})` : '#c9ccd2'; q.lineWidth = 4 * sc; q.beginPath(); q.moveTo(x, base - 4); q.lineTo(x, top + 20 * sc); q.stroke();
        q.beginPath(); q.moveTo(x, top + 20 * sc); q.lineTo(x - 22 * sc, top - 6 * sc); q.stroke();
        q.fillStyle = a ? `rgba(0,0,0,${a})` : '#2a2b2e'; q.beginPath(); q.ellipse(x, base, 46 * sc, 8 * sc, 0, 0, TAU); q.fill();
        q.save(); q.translate(x - 26 * sc, top - 10 * sc); q.rotate(-.75); q.fillStyle = a ? `rgba(0,0,0,${a})` : '#1b1c1f'; rr(q, -6 * sc, 0, 12 * sc, 40 * sc, 5 * sc); q.fill();
        if (!a) { const bg = q.createRadialGradient(-4 * sc, -4 * sc, 0, 0, 0, 13 * sc); bg.addColorStop(0, '#8e939b'); bg.addColorStop(1, '#2a2c30'); q.fillStyle = bg; } q.beginPath(); q.arc(0, -4 * sc, 12 * sc, 0, TAU); q.fill();
        if (!a) { q.strokeStyle = 'rgba(255,255,255,.25)'; q.lineWidth = .7; for (let i = -10; i <= 10; i += 3) { q.beginPath(); q.moveTo(i * sc, -15 * sc); q.lineTo(i * sc, 7 * sc); q.stroke(); } } q.restore(); };
      if (!G.mob || G.sx > C.x + C.w) { stand(g, 26, -10, .45 * on); stand(g, 0, 0, 0); if (on > 0 && !G.mob) glow(g, G.sx - 30, C.y + C.h * .3, 40, '#ffffff', .15 * on); }
      /* the stool on the left */
      if (!G.mob && C.x > 120) { const x = C.x * .45, b = G.floor, s = Math.min(1, C.x / 300); const wd = (c, o) => { g.strokeStyle = c; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(x - 30 * s + o, b); g.lineTo(x - 20 * s + o, b - 150 * s); g.moveTo(x + 30 * s + o, b); g.lineTo(x + 20 * s + o, b - 150 * s);
        g.moveTo(x - 26 * s + o, b - 50 * s); g.lineTo(x + 26 * s + o, b - 50 * s); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(x + o, b - 152 * s, 36 * s, 8 * s, 0, 0, TAU); g.fill(); };
        wd('rgba(0,0,0,.4)', 22 * s); wd('#5a3a22', 0); g.fillStyle = 'rgba(255,220,170,.15)'; g.beginPath(); g.ellipse(x - 6 * s, b - 154 * s, 26 * s, 4 * s, 0, 0, TAU); g.fill(); }
      /* the marquee bulbs round the card, chasing */
      const mq = smooth(0, 1, (d - .9) / .8); if (mq > 0) { const pad = G.mob ? 7 : 13, sp = G.mob ? 18 : 24, x0 = C.x - pad, y0 = C.y - pad, w = C.w + pad * 2, h = C.h + pad * 2, per = 2 * (w + h), n = Math.floor(per / sp), ph = Math.floor(t * 7), br = G.mob ? 2.6 : 3.6;
        const fin = se ? smooth(0, 1, (raw - se.a) / 1.5) : 0;
        for (let i = 0; i < n; i++) { let l = i * per / n, x, y; if (l < w) { x = x0 + l; y = y0; } else if ((l -= w) < h) { x = x0 + w; y = y0 + l; } else if ((l -= h) < w) { x = x0 + w - l; y = y0 + h; } else { l -= w; x = x0; y = y0 + h - l; }
          const lit = (fin > .5 ? 1 : ((i + ph) % 3 === 0 ? 1 : .32)) * mq; g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y, br + 1.6, 0, TAU); g.fill();
          const bg = g.createRadialGradient(x - br * .3, y - br * .3, 0, x, y, br); bg.addColorStop(0, `rgba(255,252,235,${.4 + lit * .6})`); bg.addColorStop(1, `rgba(255,${170 + lit * 50},${80 + lit * 40},${.5 + lit * .5})`); g.fillStyle = bg; g.beginPath(); g.arc(x, y, br, 0, TAU); g.fill();
          if (lit > .5) glow(g, x, y, br * 5, '#ffcf6a', .2 * lit); } }
      vignette(api, .6, '4,2,1', .4); grain(api, .06, t);
    };
  }
};
