/* Turmeric Burst (Haldi): marigold risograph paper with a fluorescent-pink halftone printed slightly out of register.
   When the card opens a cloud of turmeric powder bursts out from behind it and settles as dust on the paper; layered
   paper sunflowers turn slowly in the corners, marigold petals drift down, and a pink gulal burst closes the evening. */
import { TAU, rng, noise, fbm, field, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Turmeric Burst', theme: '#f2b51e',
  fn: "'Fraunces',Georgia,serif", ft: "'Space Grotesk','Helvetica Neue',Arial,sans-serif",
  vcol: ['#c98a0c', '#f2b51e', '#ffe08a'],
  demo: { groom: { name: 'Arjun Menon', short: 'Arjun', parents: 'son of Ravi & Lakshmi' }, bride: { name: 'Meera Nair', short: 'Meera', parents: 'daughter of Suresh & Anjali' }, event: { label: 'Haldi' },
    bismillah: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha', arabic: false, ending: 'Come in yellow', intro: { line1: 'With the blessings of the Almighty', line2: 'Join us for the Haldi ceremony of' },
    blessing: { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka' },
    closing: { english: 'Come in yellow, bring your laughter, and bless the couple.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,500&family=Space+Grotesk:wght@400;500&family=Space+Mono&family=Tiro+Devanagari+Hindi&display=swap');
body.x-turmeric-burst{--bg:#f2b51e;--ink:#4a2304;--soft:#7a4412;--name:#d63a73;--acc:#d63a73;--door:#fff4dc;--seal:#d63a73;--seal2:#ff6aa0;--sealInk:#fff4dc;--uiSoft:#4a2304;
 --mk:linear-gradient(160deg,#d63a73,#f08a2a 45%,#d63a73 70%,#f2b51e);--ar:'Tiro Devanagari Hindi','Amiri',serif}
body.x-turmeric-burst #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:${grainCSS(.2, 1.2)},linear-gradient(170deg,#fff7e4,#fbecc8);box-shadow:0 2px 0 #e9cf8e,0 22px 40px rgba(110,60,0,.32),0 4px 10px rgba(110,60,0,.18)}
body.x-turmeric-burst #card:after{content:"";position:absolute;inset:11px;border:2px solid rgba(214,58,115,.8);border-radius:3px;transform:translate(2px,-1px);box-shadow:-3px 2px 0 -1px rgba(242,150,20,.55);pointer-events:none}
body.x-turmeric-burst .nm{font-weight:600;letter-spacing:-.01em;line-height:1.05}
body.x-turmeric-burst .amp{font-style:italic;color:#f08a2a}
body.x-turmeric-burst .k{font-family:'Space Mono',monospace;letter-spacing:.22em;color:var(--acc);font-size:calc(clamp(10px,2.5cqw,13px)*var(--fs,1))}
body.x-turmeric-burst .day,body.x-turmeric-burst .tm,body.x-turmeric-burst .vn{font-family:'Fraunces',serif;font-weight:600}
body.x-turmeric-burst .rule{background:repeating-linear-gradient(90deg,#d63a73 0 6px,transparent 6px 10px);height:2px}
body.x-turmeric-burst .door{background:${grainCSS(.2, 1.2)},#fff4dc;box-shadow:0 14px 30px rgba(110,60,0,.3)}
body.x-turmeric-burst .btn{background:rgba(255,244,220,.94);color:#4a2304}body.x-turmeric-burst .btn.solid{background:#d63a73;border-color:#d63a73;color:#fff4dc}`,

  draw(api) {
    const paper = () => cached(api, 'paper', () => paperTile('#f4bb25', 41, .8, 384));
    /* the risograph print: pink and orange halftone dots laid out of register over soft clouds */
    const riso = () => cached(api, 'riso', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), n = noise(12), n2 = noise(31), sp = Math.max(7, Math.min(W, H) / 95);
      const dots = (col, fn, ox, oy, ang) => { q.save(); q.fillStyle = col; q.translate(W / 2, H / 2); q.rotate(ang);
        const R = Math.hypot(W, H) / 2 + sp; for (let y = -R; y < R; y += sp) for (let x = -R; x < R; x += sp) {
          const wx = W / 2 + x * Math.cos(ang) - y * Math.sin(ang), wy = H / 2 + x * Math.sin(ang) + y * Math.cos(ang), v = fn(wx / W, wy / H); if (v <= .04) continue;
          q.beginPath(); q.arc(x + ox, y + oy, sp * .5 * Math.sqrt(v), 0, TAU); q.fill(); } q.restore(); };
      q.globalCompositeOperation = 'multiply';
      dots('rgba(232,62,122,.55)', (x, y) => Math.max(0, smooth(.48, .78, fbm(n, x * 2.2, y * 2.2, 4)) * .95 - Math.max(0, .5 - Math.hypot(x - .5, y - .5)) * .6), 1.5, -1, .26);
      dots('rgba(236,112,18,.45)', (x, y) => smooth(.5, .82, fbm(n2, x * 2.6 + 3, y * 2.6, 4)) * .8, -1, 1.5, .8);
      return c; });
    /* a paper sunflower: two rings of cut petals with drop shadows and a seeded centre */
    const flower = (s, seed) => cached(api, 'fl' + seed + ':' + Math.round(s), () => { const [c, q] = canvas(s * 2.3, s * 2.3), o = s * 1.15, r = rng(seed);
      const ring = (n, len, wid, col, col2, rot) => { for (let i = 0; i < n; i++) { const a = rot + i / n * TAU + (r() - .5) * .05, l = len * (.9 + r() * .15);
        q.save(); q.translate(o, o); q.rotate(a); q.shadowColor = 'rgba(90,40,0,.35)'; q.shadowBlur = s * .05; q.shadowOffsetY = s * .02;
        const gr = q.createLinearGradient(0, 0, l, 0); gr.addColorStop(0, col2); gr.addColorStop(1, col); q.fillStyle = gr;
        q.beginPath(); q.moveTo(s * .2, 0); q.bezierCurveTo(s * .35, -wid, l * .8, -wid * .9, l, 0); q.bezierCurveTo(l * .8, wid * .9, s * .35, wid, s * .2, 0); q.fill();
        q.shadowColor = 'transparent'; q.strokeStyle = 'rgba(150,80,0,.25)'; q.lineWidth = 1; q.beginPath(); q.moveTo(s * .3, 0); q.lineTo(l * .85, 0); q.stroke(); q.restore(); } };
      ring(18, s * 1.05, s * .13, '#f0a210', '#d97c06', 0); ring(16, s * .85, s * .12, '#ffd23c', '#f0a514', .17);
      q.save(); q.shadowColor = 'rgba(60,20,0,.45)'; q.shadowBlur = s * .06; q.shadowOffsetY = s * .02; const cg = q.createRadialGradient(o - s * .08, o - s * .08, 0, o, o, s * .34);
      cg.addColorStop(0, '#8a4a16'); cg.addColorStop(1, '#3b1a06'); q.fillStyle = cg; q.beginPath(); q.arc(o, o, s * .34, 0, TAU); q.fill(); q.restore();
      for (let i = 0; i < 220; i++) { const a = i * 2.39996, rr = Math.sqrt(i / 220) * s * .31; q.fillStyle = i % 3 ? 'rgba(30,10,0,.55)' : 'rgba(230,160,60,.5)'; q.beginPath(); q.arc(o + Math.cos(a) * rr, o + Math.sin(a) * rr, s * .012 + s * .01 * (rr / s), 0, TAU); q.fill(); }
      return c; });
    /* the powder: grains thrown out from behind the card, slowed by the air, settling a little */
    const grains = (seed, n) => { const r = rng(seed); return Array.from({ length: n }, () => { const a = r() * TAU, sp = Math.pow(r(), .6); return { a, sp, k: 1.2 + r() * 2.2, s: .8 + Math.pow(r(), 3) * 4.5, sh: r(), dr: (r() - .5) * .3 }; }); };
    const G1 = grains(5, api.mobile ? 260 : 520), G2 = grains(9, api.mobile ? 160 : 320);
    const PET = Array.from({ length: 26 }, (_, i) => { const r = rng(70 + i); return { x: r(), y: r(), s: 4 + r() * 6, v: 10 + r() * 16, w: r() * TAU, sp: .6 + r() * 1.6 }; });
    const burst = (g, list, d, cx, cy, reach, cols, a0) => { if (d <= 0) return;
      /* the cloud */
      const cl = smooth(0, .6, d) * (1 - smooth(2, 12, d) * .7); if (cl > 0) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, rr = reach * (.25 + .55 * (1 - Math.exp(-d * .9))) * (.7 + (i % 3) * .2);
        glow(g, cx + Math.cos(a) * rr * .9, cy + Math.sin(a) * rr * .6, reach * .55, cols[i % cols.length], .4 * cl * a0, 'multiply'); }
      for (const p of list) { const f = (1 - Math.exp(-p.k * d)) / p.k * p.k, dist = reach * (.15 + p.sp * 1.05) * Math.min(1, f), fall = Math.min(40, Math.max(0, d - .8) * 6 * p.s),
          x = cx + Math.cos(p.a + p.dr * f) * dist, y = cy + Math.sin(p.a + p.dr * f) * dist * .82 + fall, al = (.6 + .4 * (1 - smooth(1, 6, d))) * a0;
        g.fillStyle = cols[Math.floor(p.sh * cols.length)]; g.globalAlpha = al * (.45 + p.sh * .5); g.beginPath(); g.arc(x, y, p.s * (1 + smooth(0, 3, d) * .3), 0, TAU); g.fill(); }
      g.globalAlpha = 1; };
    /* the powder left on the paper: soft drifts of colour, heavier near the card, with fine speckle */
    const dust = (seed, col, bias) => cached(api, 'dust' + seed, () => { const W = api.W, H = api.H, C = api.CR, [w, h] = [Math.ceil(W / 3), Math.ceil(H / 3)], n = noise(seed), [R, G2, B] = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
      const small = field(w, h, (x, y) => { const px = x * W, py = y * H, dx = Math.max(C.x - px, 0, px - C.x - C.w) / Math.max(W, H), dy = Math.max(C.y - py, 0, py - C.y - C.h) / Math.max(W, H), d = Math.hypot(dx, dy),
        v = smooth(.35, .72, fbm(n, x * 5, y * 5 * H / W, 5) + bias(x, y)) * Math.exp(-d * 4.5) * (d === 0 ? .3 : 1); return [R, G2, B, 255 * Math.min(.85, v)]; });
      const [c, q] = canvas(W, H); q.imageSmoothingQuality = 'high'; q.drawImage(small, 0, 0, W, H); const r = rng(seed);
      for (let i = 0; i < (api.mobile ? 1500 : 4000); i++) { const x = r() * W, y = r() * H; q.fillStyle = `rgba(${R * .8 | 0},${G2 * .7 | 0},${B * .7 | 0},${r() * .6})`; q.fillRect(x, y, 1 + r() * 1.5, 1 + r() * 1.5); }
      return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, cx = C.x + C.w / 2, cy = C.y + C.h / 2, M = Math.min(W, H);
      fillTile(g, paper(), 0, 0, W, H); g.drawImage(riso(), 0, 0);
      glow(g, W * .3, H * .2, Math.max(W, H) * .8, '#fff3c0', .35, 'soft-light');
      /* sunflowers in the corners, opening out and turning slowly */
      const op = smooth(0, 1, prog(api, u, 'card', 1.5, 3)), fs = Math.max(60, M * .2);
      [[0, 0, 1.1, 3], [W, 0, .85, 7], [0, H, .9, 11], [W, H, 1.2, 15], [W * .5 + (W > C.w * 2 ? C.w * .95 : C.w * .48), C.y + C.h * .5, .55, 19]].forEach(([x, y, k, sd], i) => {
        const s = fs * k * (.6 + .4 * op), fl = flower(fs * k, sd); g.save(); g.translate(x, y); g.rotate(t * .03 * (i % 2 ? -1 : 1) + i); g.scale(s / (fs * k), s / (fs * k)); g.globalAlpha = Math.min(1, op * 1.5); g.drawImage(fl, -fl.width / 2, -fl.height / 2); g.restore(); });
      /* turmeric when the card opens, gulal at the end */
      const s1 = api.seg('open') || api.seg('invite'), s2 = api.seg('end');
      if (s1) burst(g, G1, raw - s1.a + .6, cx, cy, Math.max(W, H) * .55, ['#e07800', '#c85f00', '#ffe066', '#b35400'], 1);
      if (s2) burst(g, G2, raw - s2.a, cx, cy, Math.max(W, H) * .5, ['#ff4f9a', '#e0307a', '#ff8ab8'], .9);
      /* the settled powder spreads out from the card as each burst lands */
      const lay = (d, c, reach) => { if (d <= 0) return; const rr = reach * (1 - Math.exp(-d * 1.4)); g.save(); g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.clip(); g.globalAlpha = smooth(0, 1.2, d); g.drawImage(c, 0, 0); g.restore(); };
      if (s1) lay(raw - s1.a + .2, dust(3, '#e08a00', () => 0), Math.hypot(W, H) * .6);
      if (s2) lay(raw - s2.a - .3, dust(8, '#e83a86', (x, y) => (y - .6) * .5), Math.hypot(W, H) * .6);
      /* marigold petals drifting */
      for (const p of PET) { const y = ((p.y * (H + 80) + t * p.v) % (H + 80)) - 40, x = p.x * W + Math.sin(t * p.sp + p.w) * 24;
        g.save(); g.translate(x, y); g.rotate(t * p.sp + p.w); g.scale(1, .55 + .45 * Math.sin(t * p.sp * 1.3 + p.w)); g.fillStyle = p.w > 3 ? '#f07a0a' : '#f9a91a'; g.beginPath(); g.ellipse(0, 0, p.s, p.s * .6, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(160,60,0,.3)'; g.fillRect(-p.s * .7, -.4, p.s * 1.4, .8); g.restore(); }
      /* a soft cast shadow round the card */
      vignette(api, .3, '120,60,0', .45); grain(api, .06, t);
    };
  }
};
