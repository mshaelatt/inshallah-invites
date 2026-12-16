/* Pookalam Bloom (Onam): a polished red-oxide floor in an old Kerala house. Petals fly in from the edges and settle
   ring by ring into a pookalam round the invitation: a border of leaves, marigold, lotus scallops of yellow and white,
   purple vadamalli, hibiscus and chrysanthemum wedges, and a marigold flower at the heart. Loose petals lie about. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const PAL = {
  leaf: ['#2f5e1e', '#3f7526', '#24491a'], mari: ['#f07a0c', '#e86a06', '#f68f1e', '#d85c04'], yel: ['#f7c51e', '#f2b80c', '#ffd84a'],
  wht: ['#fbf7ec', '#efe9d8', '#ffffff'], pur: ['#7a2a8a', '#8e3a9e', '#5e1e6e'], red: ['#c8141e', '#a80e18', '#e02a2a'], deep: ['#e8540a', '#c84006']
};
/* the rings from the outside in: [outer radius, inner radius (fractions of R), pattern, palettes, count] */
const RINGS = [[1, .87, 'leaf', ['leaf'], 34], [.87, .8, 'solid', ['mari']], [.8, .66, 'scallop', ['yel', 'wht'], 16], [.66, .58, 'solid', ['pur']],
  [.58, .42, 'wedge', ['red', 'wht'], 24], [.42, .3, 'scallop', ['mari', 'yel'], 12], [.3, 0, 'flower', ['deep', 'yel'], 8]];
const PART = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse'];

export default {
  name: 'Pookalam Bloom', theme: '#5e1a10',
  fn: "'Yeseva One',Georgia,serif", ft: "'Lora',Georgia,serif",
  vcol: ['#5e1a10', '#8a2a1c', '#f0a040'],
  demo: { groom: { name: 'The Menon family', short: 'Menons', parents: 'Onam at home' }, solo: true, event: { label: 'Onam celebration' },
    bismillah: false, arabic: false, ending: 'Happy Onam', blessing: { show: false },
    intro: { line1: 'Happy Onam', line2: 'Join us for the Onam celebration with' }, closing: { english: 'Come for the pookalam, stay for the sadhya.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Yeseva+One&family=Lora:ital,wght@0,400;0,500;1,400&family=Cormorant+SC:wght@600&display=swap');
body.x-pookalam-bloom{--bg:#5e1a10;--ink:#3a1a0c;--soft:#7a4a26;--name:#a8200e;--acc:#d8700a;--door:#fdf6e6;--seal:#d8700a;--seal2:#f7c51e;--sealInk:#fdf6e6;--uiSoft:#fbe9d0;
 --mk:linear-gradient(160deg,#c8141e,#f07a0c 45%,#f7c51e 70%,#e86a06)}
body.x-pookalam-bloom #card:before{content:"";position:absolute;inset:0;border-radius:10px;background:${grainCSS(.16, 1.2)},radial-gradient(120% 80% at 50% 0%,#fffaf0,#f7eedb);
 box-shadow:inset 0 0 0 8px #fffaf0,inset 0 0 0 10px #e86a06,inset 0 0 0 12px #fffaf0,inset 0 0 0 13px #f2b80c,0 4px 0 rgba(90,20,8,.2),0 26px 50px rgba(40,6,2,.5)}
body.x-pookalam-bloom #card:after{content:"";position:absolute;inset:22px;border:1px dashed rgba(200,20,30,.3);border-radius:4px;pointer-events:none}
body.x-pookalam-bloom .door{background:${grainCSS(.16, 1.2)},#fdf6e6;box-shadow:inset 0 0 0 6px #fdf6e6,inset 0 0 0 8px #e86a06,0 14px 30px rgba(40,6,2,.4)}
body.x-pookalam-bloom .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.22em;color:var(--acc)}
body.x-pookalam-bloom .nm{color:var(--name);line-height:1.08}
body.x-pookalam-bloom .amp{color:var(--acc)}
body.x-pookalam-bloom .rule{height:3px;background:linear-gradient(90deg,transparent,#e86a06 20%,#f7c51e 50%,#e86a06 80%,transparent)}
body.x-pookalam-bloom .orn{color:#c8141e}
body.x-pookalam-bloom .btn{background:rgba(253,246,230,.94);color:#3a1a0c}body.x-pookalam-bloom .btn.solid{background:#a8200e;border-color:#a8200e;color:#fdf6e6}`,

  draw(api) {
    /* the floor: red oxide, polished, with soft mottling and the window's reflection */
    const floor = () => cached(api, 'floor', () => { const [w, h] = lowres(api, .5), n = noise(3), n2 = noise(17);
      return field(w, h, (x, y) => { const m = fbm(n, x * 3, y * 3 * h / w, 5), s = fbm(n2, x * 18, y * 18, 2), k = .78 + m * .38 + (s - .5) * .06; return [138 * k, 40 * k, 26 * k]; }); });
    /* where the pookalams go: one round the card on wide screens; on phones one below the card and one above */
    const spots = () => { const W = api.W, H = api.H, C = api.CR, cx = C.x + C.w / 2;
      if (W > C.w * 1.6) return [[cx, C.y + C.h / 2, Math.min(W * .5 - 12, H * .66)]];
      return [[cx, C.y + C.h + Math.max(40, (H - C.y - C.h) * .55), W * .6], [cx, C.y - 4, W * .44]]; };
    /* a whole pookalam, petal by petal, made once */
    const pook = (R, seed) => cached(api, 'pk' + Math.round(R) + ':' + seed, () => {
      const [c, q] = canvas(R * 2 + 8, R * 2 + 8), o = R + 4, r = rng(seed), pl = Math.max(4, R * .02), pw = pl * .55;
      const petal = (x, y, a, col, l = pl, w = pw) => { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = col; q.beginPath(); q.ellipse(0, 0, l, w, 0, 0, TAU); q.fill();
        q.fillStyle = 'rgba(255,255,255,.18)'; q.beginPath(); q.ellipse(-l * .2, -w * .25, l * .5, w * .25, 0, 0, TAU); q.fill(); q.restore(); };
      const pick = p => PAL[p][Math.floor(r() * PAL[p].length)];
      /* a faint chalk guide underneath, as it is drawn before the flowers go down */
      q.strokeStyle = 'rgba(255,240,220,.18)'; q.lineWidth = 1; for (const [ro] of RINGS) { q.beginPath(); q.arc(o, o, ro * R, 0, TAU); q.stroke(); }
      RINGS.forEach(([ro, ri, kind, pals, n]) => { const R1 = ro * R, R0 = ri * R;
        if (kind === 'leaf') { for (let i = 0; i < n; i++) { const a = i / n * TAU, rm = (R0 + R1) / 2, L = (R1 - R0) * .5, Wd = L * .3;
            q.save(); q.translate(o + Math.cos(a) * rm, o + Math.sin(a) * rm); q.rotate(a); q.shadowColor = 'rgba(30,5,0,.45)'; q.shadowBlur = 4; q.shadowOffsetY = 2;
            const g = q.createLinearGradient(0, -Wd, 0, Wd); g.addColorStop(0, '#4f8a2e'); g.addColorStop(.5, '#2f5e1e'); g.addColorStop(1, '#1e3e12'); q.fillStyle = g;
            q.beginPath(); q.moveTo(-L, 0); q.quadraticCurveTo(0, -Wd * 1.6, L, 0); q.quadraticCurveTo(0, Wd * 1.6, -L, 0); q.fill(); q.shadowColor = 'transparent';
            q.strokeStyle = 'rgba(190,220,140,.5)'; q.lineWidth = 1; q.beginPath(); q.moveTo(-L * .9, 0); q.lineTo(L * .9, 0); q.stroke();
            for (let k = -3; k <= 3; k++) { if (!k) continue; q.beginPath(); q.moveTo(k * L * .25, 0); q.lineTo(k * L * .25 + L * .12, Math.sign(k) * Wd * .8); q.moveTo(k * L * .25, 0); q.lineTo(k * L * .25 + L * .12, -Math.sign(k) * Wd * .8); q.stroke(); }
            q.restore(); petal(o + Math.cos(a + Math.PI / n) * rm, o + Math.sin(a + Math.PI / n) * rm, a, pick('mari'), pl * 1.3, pw * 1.3); } return; }
        const area = Math.PI * (R1 * R1 - R0 * R0), N = Math.min(110000, area / (pl * pw * 2.4) * 3.2);
        for (let i = 0; i < N; i++) { const a = r() * TAU, rr = Math.sqrt(r() * (R1 * R1 - R0 * R0) + R0 * R0), f = (rr - R0) / Math.max(1, R1 - R0); let p = pals[0];
          if (kind === 'wedge') p = pals[Math.floor((a / TAU) * n) % 2];
          else if (kind === 'scallop') { const sc = Math.abs(Math.sin(a * n / 2)); p = f < .25 + sc * .7 ? pals[0] : pals[1]; }
          else if (kind === 'flower') { const pe = Math.pow(Math.abs(Math.cos(a * n / 2)), .6); p = f < .35 ? pals[1] : f < .35 + pe * .65 ? pals[0] : 'red'; }
          petal(o + Math.cos(a) * rr, o + Math.sin(a) * rr, r() * TAU, pick(p)); }
        /* a fine outline of white between rings */
        q.strokeStyle = 'rgba(255,250,236,.55)'; q.lineWidth = Math.max(1.5, pl * .35); q.beginPath(); q.arc(o, o, R0, 0, TAU); q.stroke(); });
      q.fillStyle = '#ffd84a'; q.beginPath(); q.arc(o, o, R * .05, 0, TAU); q.fill();
      return c; });
    /* loose petals scattered on the floor */
    const LOOSE = (r => Array.from({ length: 70 }, (_, i) => { return { x: r(), y: r(), a: r() * TAU, c: ['#f07a0c', '#f7c51e', '#fbf7ec', '#c8141e', '#7a2a8a'][i % 5], s: .7 + r() * .7 }; }))(rng(400));
    const FLY = (r => Array.from({ length: api.mobile ? 26 : 48 }, (_, i) => { return { p: r(), side: r() * TAU, off: r() * .5, spin: (r() - .5) * 8, s: .7 + r() * .6 }; }))(rng(900));

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      g.drawImage(floor(), 0, 0, W, H);
      const sh = g.createLinearGradient(W * .1, 0, W * .6, H); sh.addColorStop(0, 'rgba(255,220,190,0)'); sh.addColorStop(.42, 'rgba(255,220,190,.13)'); sh.addColorStop(.5, 'rgba(255,220,190,.2)'); sh.addColorStop(.58, 'rgba(255,220,190,.05)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sh; g.fillRect(0, 0, W, H);
      const pl = Math.max(4, Math.min(W, H) * .012);
      for (const p of LOOSE) { const x = p.x * W, y = p.y * H; g.save(); g.translate(x, y); g.rotate(p.a); g.fillStyle = 'rgba(40,6,0,.3)'; g.beginPath(); g.ellipse(1, 2, pl * p.s, pl * .55 * p.s, 0, 0, TAU); g.fill();
        g.fillStyle = p.c; g.beginPath(); g.ellipse(0, 0, pl * p.s, pl * .55 * p.s, 0, 0, TAU); g.fill(); g.restore(); }
      /* each ring is laid during one part of the invitation, swept round from the top */
      const F = PART.map(k => smooth(0, 1, prog(api, u, k, .1, 2.2)));
      spots().forEach(([cx, cy, R], si) => {
        const img = pook(R, 7 + si), o = img.width / 2;
        /* a soft shadow where the flowers lie */
        const ds = g.createRadialGradient(cx, cy + 3, R * .6, cx, cy + 3, R * 1.04); ds.addColorStop(0, 'rgba(30,4,0,.25)'); ds.addColorStop(1, 'rgba(30,4,0,0)'); g.fillStyle = ds;
        g.globalAlpha = F[0]; g.fillRect(cx - R * 1.1, cy - R * 1.1, R * 2.2, R * 2.2); g.globalAlpha = 1;
        RINGS.forEach(([ro, ri], i) => { const f = F[i]; if (f <= 0) return; g.save(); g.beginPath();
          if (f < 1) { const a0 = -Math.PI / 2; g.moveTo(cx, cy); g.arc(cx, cy, ro * R + 6, a0, a0 + f * TAU); g.closePath(); g.clip(); g.beginPath(); }
          g.arc(cx, cy, ro * R + (i ? 0 : 6), 0, TAU); if (ri > 0) g.arc(cx, cy, ri * R, 0, TAU, true); g.clip();
          g.drawImage(img, cx - o, cy - o); g.restore(); });
        /* petals in flight towards the ring being laid */
        const k = F.findIndex(f => f > 0 && f < 1); if (k < 0) return; const [ro, ri, , pals] = RINGS[k], f = F[k], A = -Math.PI / 2 + f * TAU;
        for (const p of FLY) { const s = (t * .7 + p.p) % 1, ta = A + p.off * .6, tr = R * ((ro + ri) / 2 + (p.p - .5) * (ro - ri) * .8), tx = cx + Math.cos(ta) * tr, ty = cy + Math.sin(ta) * tr;
          const sx = cx + Math.cos(p.side) * Math.max(W, H) * .8, sy = cy + Math.sin(p.side) * Math.max(W, H) * .8, e = 1 - Math.pow(1 - s, 3), bend = Math.sin(e * Math.PI) * R * .25;
          const x = sx + (tx - sx) * e + Math.cos(p.side + 1.57) * bend, y = sy + (ty - sy) * e + Math.sin(p.side + 1.57) * bend, z = 1 + (1 - e) * 1.4, col = PAL[pals[Math.floor(p.p * pals.length)]][0];
          g.save(); g.globalAlpha = Math.min(1, s * 6) * (1 - smooth(.92, 1, s)); g.fillStyle = 'rgba(30,4,0,.25)'; g.beginPath(); g.ellipse(x + (z - 1) * 14, y + (z - 1) * 22, pl * p.s * z, pl * .5 * p.s * z, 0, 0, TAU); g.fill();
          g.translate(x, y); g.rotate(t * p.spin); g.scale(1, .4 + .6 * Math.abs(Math.cos(t * p.spin * .7))); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, pl * p.s * z, pl * .55 * p.s * z, 0, 0, TAU); g.fill(); g.restore(); }
      });
      /* lamp-light warms the room at the end */
      const warm = prog(api, u, 'end', 0, 2.5); if (warm > 0) glow(g, C.x + C.w / 2, C.y + C.h * .5, Math.max(W, H) * .7, '#ffb050', .18 * warm);
      vignette(api, .55, '30,4,0', .4); grain(api, .045, t);
    };
  }
};
