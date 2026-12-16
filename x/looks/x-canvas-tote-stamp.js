/* Canvas Tote Stamp (Pop-up market): a natural cotton tote bag laid flat on a market table, its webbing handles
   stitched on at the hem. Part by part a carved wooden block comes down, presses and lifts, leaving a block print in
   indigo, madder red or ochre: a flower, a leaf, a paisley, a fish, a sun, a bird and stars. Each print is patchy
   where the ink caught the weave, as real ones are. */
import { TAU, rng, noise, fbm, field, cached, canvas, weave, wood, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const INK = { indigo: [36, 52, 110], madder: [168, 44, 36], ochre: [196, 132, 30] };
const PRINTS = [['open', 'flower', 'indigo'], ['invite', 'leaf', 'madder'], ['couple', 'paisley', 'indigo'], ['date', 'fish', 'ochre'], ['time', 'sun', 'madder'],
  ['venue', 'bird', 'indigo'], ['verse', 'star', 'ochre'], ['end', 'flower', 'madder']];

/* each motif as a path in a box -1..1, with lines cut out of it */
const MOTIF = {
  flower(q) { for (let i = 0; i < 8; i++) { q.save(); q.rotate(i * TAU / 8); q.beginPath(); q.ellipse(0, -.55, .2, .38, 0, 0, TAU); q.fill(); q.restore(); } q.beginPath(); q.arc(0, 0, .3, 0, TAU); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .05; q.beginPath(); q.arc(0, 0, .18, 0, TAU); q.stroke(); for (let i = 0; i < 8; i++) { q.save(); q.rotate(i * TAU / 8); q.beginPath(); q.moveTo(0, -.32); q.lineTo(0, -.78); q.stroke(); q.restore(); } },
  leaf(q) { q.beginPath(); q.moveTo(0, .95); q.bezierCurveTo(-.75, .4, -.6, -.6, 0, -.95); q.bezierCurveTo(.6, -.6, .75, .4, 0, .95); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .06; q.beginPath(); q.moveTo(0, .85); q.lineTo(0, -.8); q.stroke(); for (let i = 0; i < 6; i++) { const y = .6 - i * .25; q.beginPath(); q.moveTo(0, y); q.lineTo(-.4 + i * .04, y - .25); q.moveTo(0, y); q.lineTo(.4 - i * .04, y - .25); q.stroke(); } },
  paisley(q) { q.beginPath(); q.moveTo(.1, -.95); q.bezierCurveTo(-.2, -.6, -.75, -.2, -.6, .35); q.bezierCurveTo(-.45, .95, .55, .95, .6, .35); q.bezierCurveTo(.65, -.1, .2, -.3, .25, -.6); q.quadraticCurveTo(.3, -.85, .1, -.95); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .05; q.beginPath(); q.ellipse(0, .35, .38, .38, 0, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, .35, .16, 0, TAU); q.fill(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; q.beginPath(); q.arc(Math.cos(a) * .27, .35 + Math.sin(a) * .27, .035, 0, TAU); q.fill(); } },
  fish(q) { q.beginPath(); q.ellipse(-.1, 0, .7, .38, 0, 0, TAU); q.fill(); q.beginPath(); q.moveTo(.5, 0); q.lineTo(.95, -.4); q.lineTo(.85, 0); q.lineTo(.95, .4); q.closePath(); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(-.55, -.08, .07, 0, TAU); q.fill(); q.lineWidth = .045; q.beginPath(); q.arc(-.35, 0, .28, -1.2, 1.2); q.stroke();
    for (let i = 0; i < 3; i++) for (let j = -1; j <= 1; j++) { q.beginPath(); q.arc(-.05 + i * .17, j * .15, .1, -1.3, 1.3); q.stroke(); } },
  sun(q) { for (let i = 0; i < 16; i++) { q.save(); q.rotate(i * TAU / 16); q.beginPath(); q.moveTo(-.1, -.5); q.lineTo(0, i % 2 ? -.8 : -.97); q.lineTo(.1, -.5); q.fill(); q.restore(); } q.beginPath(); q.arc(0, 0, .52, 0, TAU); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .05; q.beginPath(); q.arc(0, 0, .4, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, .22, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, .07, 0, TAU); q.fill(); },
  bird(q) { q.beginPath(); q.moveTo(-.85, .1); q.quadraticCurveTo(-.6, -.35, -.3, -.3); q.quadraticCurveTo(-.15, -.7, .2, -.75); q.quadraticCurveTo(.05, -.35, .2, -.15); q.quadraticCurveTo(.55, -.2, .9, -.45);
    q.quadraticCurveTo(.75, .1, .45, .3); q.quadraticCurveTo(.1, .55, -.35, .4); q.quadraticCurveTo(-.55, .35, -.85, .1); q.fill(); q.fillRect(-.12, .38, .05, .35); q.fillRect(.05, .36, .05, .37);
    q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(-.55, -.05, .05, 0, TAU); q.fill(); q.lineWidth = .045; for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(0, .05, .2 + i * .1, Math.PI * 1.1, Math.PI * 1.7); q.stroke(); } },
  star(q) { q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? .42 : .95; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.lineWidth = .05; q.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? .25 : .6; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.stroke(); q.beginPath(); q.arc(0, 0, .1, 0, TAU); q.fill(); }
};

export default {
  name: 'Canvas Tote Stamp', theme: '#e6dac2',
  fn: "'Rozha One',Georgia,serif", ft: "'Work Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#b8a888', '#e6dac2', '#f6efe0'],
  demo: { groom: { name: 'The Malabar Makers Market', short: 'Makers Market', parents: 'forty stalls by local makers' }, solo: true, event: { label: 'Pop-up market' },
    bismillah: false, arabic: false, ending: 'Bring a tote', blessing: { show: false },
    intro: { line1: 'Made by hand, sold by the maker', line2: 'You are invited to' }, closing: { english: 'Bring a tote. Most stalls take UPI.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Rozha+One&family=Work+Sans:wght@400;500;600&display=swap');
body.x-canvas-tote-stamp{--bg:#e6dac2;--ink:#2a2a3a;--soft:#5a566a;--name:#24346e;--acc:#a82c24;--door:#f6f0e2;--seal:#24346e;--seal2:#4a5ea0;--sealInk:#f6f0e2;--uiSoft:#2a2a3a;
 --mk:linear-gradient(90deg,#24346e,#a82c24 50%,#c4841e)}
body.x-canvas-tote-stamp #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:${grainCSS(.18, 1)},linear-gradient(175deg,#fbf7ee,#f2eadb);
 box-shadow:inset 0 0 0 10px #fbf7ee,inset 0 0 0 12px rgba(36,52,110,.85),inset 0 0 0 15px #fbf7ee,inset 0 0 0 16px rgba(168,44,36,.7),0 3px 5px rgba(60,40,10,.2),0 22px 40px rgba(60,40,10,.3)}
body.x-canvas-tote-stamp #card:after{content:"";position:absolute;inset:26px;pointer-events:none;border:1px dotted rgba(36,52,110,.5);border-radius:2px}
body.x-canvas-tote-stamp .door{background:${grainCSS(.18, 1)},#f6f0e2;box-shadow:inset 0 0 0 7px #f6f0e2,inset 0 0 0 9px rgba(36,52,110,.85),0 14px 30px rgba(60,40,10,.25)}
body.x-canvas-tote-stamp .k{font-family:'Work Sans',sans-serif;font-weight:600;letter-spacing:.26em;color:var(--acc)}
body.x-canvas-tote-stamp .nm{color:var(--name);line-height:1.08}
body.x-canvas-tote-stamp .rule{height:6px;background:radial-gradient(circle,#a82c24 0 2px,transparent 2.5px) 0 0/12px 6px repeat-x}
body.x-canvas-tote-stamp .orn{color:var(--acc)}
body.x-canvas-tote-stamp .btn{background:#f6f0e2;color:#2a2a3a}body.x-canvas-tote-stamp .btn.solid{background:#24346e;border-color:#24346e;color:#f6f0e2}`,

  draw(api) {
    const cloth = () => cached(api, 'duck', () => weave('#e6dac2', 192, 2, 5));
    const table = () => cached(api, 'table', () => wood(Math.ceil(api.W / 2), 120, ['#7a5432', '#3e2814'], 9));
    const geo = () => { const W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6, hem = tall ? Math.max(18, C.y * .3) : Math.max(24, C.y * .38), s = tall ? Math.min(30, W * .08) : Math.min(78, C.x * .2, H * .1);
      const cx = C.x + C.w / 2, L = C.x / 2, R = C.x + C.w + (W - C.x - C.w) / 2;
      const r1 = C.y + C.h + (H - C.y - C.h) * .3, r2 = C.y + C.h + (H - C.y - C.h) * .74, top = hem + (C.y - hem) / 2 + 3;
      const slots = tall ? [[W * .2, r1], [W * .5, r1 + 4], [W * .8, r1], [W * .2, r2], [W * .8, r2], [W * .5, r2 + 2], [W * .385, top], [W * .615, top]]
        : [[L - s * .5, C.y + C.h * .12], [R + s * .5, C.y + C.h * .12], [L + s * .5, C.y + C.h * .37], [R - s * .5, C.y + C.h * .37], [L - s * .5, C.y + C.h * .62], [R + s * .5, C.y + C.h * .62], [L + s * .5, C.y + C.h * .87], [R - s * .5, C.y + C.h * .87]];
      return { tall, hem, s: tall ? s * 1.05 : s, slots, cx }; };
    /* a print: the motif's shape, inked unevenly, with the weave showing through and a faint second impression */
    const print = (m, col, s, seed) => cached(api, 'pr' + m + col + Math.round(s) + seed, () => { const p = Math.ceil(s * 2.4), [c, q] = canvas(p, p), n = noise(seed), [r, g, b] = INK[col];
      q.translate(p / 2, p / 2); q.scale(s, s); q.fillStyle = '#000'; q.strokeStyle = '#000'; MOTIF[m](q); q.setTransform(1, 0, 0, 1, 0, 0);
      const im = q.getImageData(0, 0, p, p), d = im.data; for (let y = 0; y < p; y++) for (let x = 0; x < p; x++) { const i = (y * p + x) * 4; if (!d[i + 3]) continue;
        const cov = smooth(.28, .62, fbm(n, x * .04, y * .04, 4)) * .55 + .45, thread = ((x % 4 < 2) !== (y % 4 < 2)) ? 1 : .78, sp = fbm(n, x * .6, y * .6, 1) > .72 ? .4 : 1;
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = d[i + 3] * cov * thread * sp * .92; }
      q.putImageData(im, 0, 0); return c; });
    /* the carved block, seen from above: a square of sheesham with a turned knob */
    const block = s => cached(api, 'blk' + Math.round(s), () => { const p = s * 2.6, [c, q] = canvas(p, p), o = p / 2, w = s * 2.1, wd = wood(w, w, ['#8a5a30', '#4e2e14'], 21);
      q.save(); q.beginPath(); q.roundRect(o - w / 2, o - w / 2, w, w, s * .12); q.clip(); q.drawImage(wd, o - w / 2, o - w / 2); const sh = q.createLinearGradient(o - w / 2, o - w / 2, o + w / 2, o + w / 2); sh.addColorStop(0, 'rgba(255,230,190,.25)'); sh.addColorStop(1, 'rgba(0,0,0,.35)'); q.fillStyle = sh; q.fillRect(0, 0, p, p); q.restore();
      q.strokeStyle = 'rgba(30,15,5,.6)'; q.lineWidth = 2; q.beginPath(); q.roundRect(o - w / 2, o - w / 2, w, w, s * .12); q.stroke();
      q.save(); q.shadowColor = 'rgba(20,10,0,.6)'; q.shadowBlur = s * .15; q.shadowOffsetX = s * .05; q.shadowOffsetY = s * .08; const k = q.createRadialGradient(o - s * .15, o - s * .15, s * .05, o, o, s * .45); k.addColorStop(0, '#c89060'); k.addColorStop(.6, '#7a4a22'); k.addColorStop(1, '#3a2010');
      q.fillStyle = k; q.beginPath(); q.arc(o, o, s * .42, 0, TAU); q.fill(); q.restore(); q.strokeStyle = 'rgba(255,220,170,.35)'; q.lineWidth = 1.5; q.beginPath(); q.arc(o, o, s * .3, Math.PI * 1.1, Math.PI * 1.6); q.stroke(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), G = geo();
      /* the table above the bag, the cloth with soft creases, the hem and its stitching */
      const tb = table(); for (let y = 0; y < G.hem + 4; y += tb.height) g.drawImage(tb, 0, y, W, tb.height);
      g.fillStyle = g.createPattern(cloth(), 'repeat'); g.fillRect(0, G.hem, W, H - G.hem);
      const cr = g.createLinearGradient(0, 0, W, 0); [[0, .06], [.18, 0], [.36, .05], [.5, -.02], [.68, .06], [.84, 0], [1, .07]].forEach(([p, a]) => cr.addColorStop(p, a > 0 ? `rgba(80,60,30,${a})` : `rgba(255,255,255,${-a * 3})`)); g.fillStyle = cr; g.fillRect(0, G.hem, W, H - G.hem);
      g.fillStyle = 'rgba(80,60,30,.18)'; g.fillRect(0, G.hem, W, 3); g.fillStyle = 'rgba(80,60,30,.25)'; g.fillRect(0, G.hem + G.hem * .9, W, 1.5);
      g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = 1.2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(0, G.hem + G.hem * .7); g.lineTo(W, G.hem + G.hem * .7); g.stroke(); g.setLineDash([]);
      /* the webbing handles, stitched on with a box and a cross */
      const hw = G.tall ? 26 : 46; for (const hx of [G.cx - C.w * .32, G.cx + C.w * .32]) { g.save(); g.shadowColor = 'rgba(40,25,5,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3; const wb = g.createLinearGradient(hx - hw / 2, 0, hx + hw / 2, 0); wb.addColorStop(0, '#c8b890'); wb.addColorStop(.5, '#e8dcc0'); wb.addColorStop(1, '#b8a880');
        g.fillStyle = wb; g.fillRect(hx - hw / 2, -10, hw, G.hem * 2.4 + 10); g.restore(); g.strokeStyle = 'rgba(120,100,60,.35)'; g.lineWidth = 1; for (let y = -10; y < G.hem * 2.4; y += 4) { g.beginPath(); g.moveTo(hx - hw / 2, y); g.lineTo(hx + hw / 2, y + 3); g.stroke(); }
        const by = G.hem + 4, bh = G.hem * 2.4 - 10; g.strokeStyle = 'rgba(90,70,40,.75)'; g.setLineDash([3, 3]); g.strokeRect(hx - hw / 2 + 4, by, hw - 8, bh - by); g.beginPath(); g.moveTo(hx - hw / 2 + 4, by); g.lineTo(hx + hw / 2 - 4, bh); g.moveTo(hx + hw / 2 - 4, by); g.lineTo(hx - hw / 2 + 4, bh); g.stroke(); g.setLineDash([]); }
      /* the prints, and the block pressing each one */
      let active = null;
      PRINTS.forEach(([k, m, col], i) => { const f = prog(api, u, k, 0, 2.4); if (f <= 0) return; const [x, y] = G.slots[i], rot = (i * 1.7) % 1 - .5;
        if (f > .42) { const pr = print(m, col, G.s, 30 + i), a = smooth(.42, .5, f); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(pr, -pr.width / 2, -pr.height / 2);
          g.globalAlpha = a * .18; g.drawImage(pr, -pr.width / 2 + 2.5, -pr.height / 2 + 1.5); g.restore(); }
        if (f < 1) active = { x, y, f, rot, i }; });
      if (active) { const { x, y, f, rot, i } = active, bl = block(G.s), from = [x < W / 2 ? -W * .3 : W * 1.3, y - H * .2], down = smooth(0, .36, f), up = smooth(.52, .9, f), to = [x < W / 2 ? -W * .3 : W * 1.3, y - H * .3];
        const bx = up > 0 ? x + (to[0] - x) * up : from[0] + (x - from[0]) * down, by = up > 0 ? y + (to[1] - y) * up : from[1] + (y - from[1]) * down, lift = f < .36 ? 1 - down * .7 : f < .42 ? .3 * (1 - smooth(.36, .42, f)) : f < .52 ? 0 : up * .8;
        g.save(); g.fillStyle = `rgba(40,25,5,${.35 - lift * .2})`; g.filter = `blur(${4 + lift * 18}px)`; g.beginPath(); g.roundRect(bx - G.s * 1.05 + lift * 30, by - G.s * 1.05 + lift * 40, G.s * 2.1, G.s * 2.1, 8); g.fill(); g.restore();
        const sc = 1 + lift * .18; g.save(); g.translate(bx, by); g.rotate(rot + (1 - down) * .4); g.scale(sc, sc); g.drawImage(bl, -bl.width / 2, -bl.height / 2); g.restore(); }
      glow(g, W * .25, H * .15, Math.max(W, H) * .8, '#fff4dc', .2, 'soft-light');
      vignette(api, .35, '60,40,10', .45); grain(api, .04, t);
    };
  }
};
