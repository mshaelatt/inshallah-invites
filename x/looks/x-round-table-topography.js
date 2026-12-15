/* Round Table Topography (Diplomatic Summit): seen from above, a ring-shaped conference table of dark walnut sits on
   a printed contour map of the host city's hills, river and coast. The contour lines draw in, then the chairs slide in
   round the table one by one, then name plates and microphones with tiny lit lamps. Slow cloud shadows pass over. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, wood, glow, grain, vignette, shadow, at, prog, smooth } from '../lib.js';

const NAVY = '#1d2a44';
export default {
  name: 'Round Table Topography', theme: '#e9e5da',
  fn: "'Playfair Display',Georgia,serif", ft: "'Source Sans 3','Helvetica Neue',Arial,sans-serif",
  vcol: ['#e9e5da', '#d7d1c1', NAVY],
  demo: { groom: { name: 'Indian Ocean Leaders Forum', short: 'IOLF', parents: 'hosted by the Al Noor Foundation' }, solo: true, event: { label: 'Summit' },
    bismillah: false, arabic: false, ending: 'Many voices, one table', blessing: { show: false },
    intro: { line1: 'Many voices, one table', line2: 'You are cordially invited to' }, closing: { english: 'Attendance by invitation only.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Source+Sans+3:ital,wght@0,300;0,400;0,600;1,300&display=swap');
body.x-round-table-topography{--bg:#e9e5da;--ink:#1d2a44;--soft:#4b5670;--name:#142038;--acc:#8a6d3b;--door:#f7f4ec;--seal:${NAVY};--seal2:#3c5384;--sealInk:#f7f4ec;--uiSoft:#1d2a44;
 --mk:linear-gradient(170deg,#142038,#3c5384 50%,#142038)}
body.x-round-table-topography #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:#fbf9f3;box-shadow:0 2px 4px rgba(20,25,40,.18),0 22px 50px rgba(20,25,40,.3)}
body.x-round-table-topography #card:after{content:"";position:absolute;inset:10px;pointer-events:none;border-top:3px solid ${NAVY};border-bottom:1px solid ${NAVY}}
body.x-round-table-topography .nm{font-family:'Playfair Display',serif;font-weight:600;line-height:1.08}
body.x-round-table-topography .k{font-family:'Source Sans 3',sans-serif;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:#8a6d3b}
body.x-round-table-topography .day,body.x-round-table-topography .tm,body.x-round-table-topography .vn{font-family:'Playfair Display',serif;font-weight:400}
body.x-round-table-topography .l1,body.x-round-table-topography .par,body.x-round-table-topography .en,body.x-round-table-topography .msg,body.x-round-table-topography .pl{font-weight:300}
body.x-round-table-topography .mkt{font-family:'Playfair Display',serif;font-style:italic;color:${NAVY}}
body.x-round-table-topography .rule{background:${NAVY};height:1px}
body.x-round-table-topography .orn{color:#8a6d3b}
body.x-round-table-topography .door{background:#f7f4ec;box-shadow:inset 0 0 0 1px rgba(29,42,68,.25)}
body.x-round-table-topography #seal{font-family:'Playfair Display',serif}
body.x-round-table-topography .btn{background:#fbf9f3;color:${NAVY};border-color:rgba(29,42,68,.25)}body.x-round-table-topography .btn.solid{background:${NAVY};color:#fbf9f3;border-color:${NAVY}}`,

  draw(api) {
    /* the map: land height from noise falling to the sea on one side, a river cut through it; contour lines every step */
    const map = (lines) => cached(api, 'map' + lines, () => { const [w, h] = lowres(api, api.mobile ? .6 : .5), n = noise(23), N = 14;
      return field(w, h, (x, y) => { const as = w / h, X = x * as, hgt = fbm(n, X * 2.2, y * 2.2, 5) * 1.1 - .25 + x * .35 - Math.max(0, .25 - x) * 1.2, rv = Math.abs(y - .55 - Math.sin(X * 5) * .08 - fbm(n, X * 3, 9, 2) * .15);
        const H2 = hgt - Math.max(0, .03 - rv) * 6; if (H2 < .08) { const d = .08 - H2; const ripple = .5 + .5 * Math.sin(d * 260); return [205 - d * 140 + ripple * 6, 220 - d * 80 + ripple * 4, 226 - d * 20]; }
        const v = H2 * N, fr = v - Math.floor(v), line = lines ? Math.max(0, 1 - Math.min(fr, 1 - fr) * (Math.floor(v) % 5 === 0 ? 7 : 11)) : 0, shade = 238 - H2 * 30;
        return [shade - line * 120, shade - 4 - line * 100, shade - 16 - line * 70]; }); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      g.drawImage(map(0), 0, 0, W, H); g.save(); g.globalAlpha = smooth(0, .15, P); g.drawImage(map(1), 0, 0, W, H); g.restore();
      /* map furniture: grid ticks and a north arrow */
      g.strokeStyle = 'rgba(29,42,68,.16)'; g.lineWidth = 1; const st = Math.max(80, Math.min(W, H) / 6); for (let x = st; x < W; x += st) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = st; y < H; y += st) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      if (!mob) { g.save(); g.translate(W - 40, 46); g.fillStyle = NAVY; g.beginPath(); g.moveTo(0, -20); g.lineTo(7, 8); g.lineTo(0, 3); g.lineTo(-7, 8); g.closePath(); g.fill(); g.font = "600 12px 'Source Sans 3',sans-serif"; g.textAlign = 'center'; g.fillText('N', 0, -26); g.restore(); }
      /* the ring table round the card */
      const rx = C.w * .5 + Math.min(C.w * .5, Math.max(40, (W - C.w) / 2 * .55)), ry = C.h * .5 + Math.min(C.h * .3, Math.max(30, (H - C.h) / 2 * .55)), tw = Math.min(70, Math.max(26, Math.min(rx - C.w * .5, ry - C.h * .5) * .55)), tin = smooth(.02, .16, P);
      g.save(); g.globalAlpha = tin;
      /* chairs: dark leather, sliding in */
      const nC = mob ? 10 : 16, sh = smooth(.12, .5, P) * nC;
      for (let i = 0; i < nC; i++) { const k = smooth(0, 1, sh - i); if (k <= 0) continue; const a = -Math.PI / 2 + i / nC * TAU, d = 1 + (tw * .9 + 10 * (1 - k)) / Math.min(rx, ry), x = cx + Math.cos(a) * (rx + tw * .55 + 10 * (1 - k)), y = cy + Math.sin(a) * (ry + tw * .55 + 10 * (1 - k)), cs = tw * .42;
        g.save(); g.globalAlpha = tin * k; g.translate(x, y); g.rotate(a + Math.PI / 2); shadow(g, q => { q.fillStyle = '#2b2622'; q.beginPath(); q.roundRect ? q.roundRect(-cs * .6, -cs * .3, cs * 1.2, cs * .95, cs * .2) : q.rect(-cs * .6, -cs * .3, cs * 1.2, cs * .95); q.fill(); }, 8, 4, .4);
        const lg = g.createLinearGradient(0, -cs * .3, 0, cs * .6); lg.addColorStop(0, 'rgba(255,255,255,.18)'); lg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lg; g.fillRect(-cs * .55, -cs * .25, cs * 1.1, cs * .8);
        g.fillStyle = '#1a1714'; g.fillRect(-cs * .62, cs * .45, cs * 1.24, cs * .2); g.restore(); }
      /* the table top: walnut ring with a polished edge */
      const ring = new Path2D(); ring.ellipse(cx, cy, rx + tw * .5, ry + tw * .5, 0, 0, TAU); ring.ellipse(cx, cy, rx - tw * .5, ry - tw * .5, 0, 0, TAU);
      shadow(g, q => { q.fillStyle = '#3b2616'; q.fill(ring, 'evenodd'); }, 22, 10, .45);
      g.save(); g.clip(ring, 'evenodd'); g.drawImage(cached(api, 'wal', () => wood(Math.ceil(W / 2), Math.ceil(H / 2), ['#6a4428', '#2f1c0f'], 9)), 0, 0, W, H);
      const pol = g.createLinearGradient(0, cy - ry, 0, cy + ry); pol.addColorStop(0, 'rgba(255,240,220,.22)'); pol.addColorStop(.5, 'rgba(255,240,220,0)'); pol.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = pol; g.fillRect(0, 0, W, H); g.restore();
      g.strokeStyle = 'rgba(255,230,200,.35)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(cx, cy, rx + tw * .5 - 1, ry + tw * .5 - 1, 0, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(cx, cy, rx - tw * .5, ry - tw * .5, 0, 0, TAU); g.stroke();
      /* name plates and microphones with a small lamp that lights when it is their turn */
      const pl = smooth(.35, .7, P) * nC, spk = Math.floor((t * .4) % nC);
      for (let i = 0; i < nC; i++) { const k = smooth(0, 1, pl - i); if (k <= 0) continue; const a = -Math.PI / 2 + i / nC * TAU, x = cx + Math.cos(a) * (rx + tw * .15), y = cy + Math.sin(a) * (ry + tw * .15), pw = tw * .5;
        g.save(); g.globalAlpha = tin * k; g.translate(x, y); g.rotate(a + Math.PI / 2); shadow(g, q => { q.fillStyle = '#f7f4ec'; q.fillRect(-pw / 2, -pw * .12, pw, pw * .24); }, 3, 1.5, .35);
        g.fillStyle = NAVY; g.fillRect(-pw * .35, -pw * .02, pw * .7, pw * .04);
        g.strokeStyle = '#222'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(pw * .4, 0); g.quadraticCurveTo(pw * .4, -tw * .35, pw * .15, -tw * .38); g.stroke();
        const on = i === spk && P > .5; g.fillStyle = on ? '#ff4b3a' : '#5a1d18'; g.beginPath(); g.arc(pw * .4, 0, 2.2, 0, TAU); g.fill(); if (on) glow(g, pw * .4, 0, 12, '#ff4b3a', .6);
        g.restore(); }
      g.restore();
      /* clouds drifting over the map */
      g.save(); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 3; i++) { const x = ((t * (8 + i * 4) + i * W * .4) % (W * 1.6)) - W * .3, y = H * (.2 + i * .3), r = Math.max(W, H) * .25;
        const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(120,125,140,.16)'); q.addColorStop(1, 'rgba(120,125,140,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.restore();
      vignette(api, .25, '30,35,50', .5); grain(api, .035, t);
    };
  }
};
