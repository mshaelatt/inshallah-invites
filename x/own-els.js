/* The card studio's element library: every flower, plant, light, lamp, seal, rope, ribbon and ornament is drawn live
   on a canvas, so the library is large and costs almost nothing to host. A library entry is '<family>.<variant>': the
   variant picks the shape (its own seed) and the starting colours; the couple can recolour any of them.
   OWNEL.FAM lists the families, OWNEL.list() every entry, OWNEL.sprite(gid, colour, colour2, px) gives a canvas. */
(function () {
  const TAU = Math.PI * 2;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const hx = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const shade = (h, k) => toHex(hx(h).map(v => k > 0 ? v + (255 - v) * k : v * (1 + k)));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)) };
  const rgba = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${a})` };
  const lum = h => { const [r, g, b] = hx(h); return (r * .299 + g * .587 + b * .114) / 255 };
  const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr };
  const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr };

  /* ---------- shared shapes ---------- */
  /* a petal from the origin pointing up (-y): len, width, how pointed the tip is, a notch at the tip, a wavy edge */
  function petalPath(g, len, wid, tip = .5, notch = 0, wave = 0, r) {
    g.beginPath(); g.moveTo(0, 0);
    const steps = 28, pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, y = -len * t;
      let w = wid * Math.sin(Math.PI * Math.pow(t, .85)) * (t > .7 ? 1 - (t - .7) / .3 * tip * .6 : 1);
      if (wave && r) w *= 1 + Math.sin(t * 18 + r() * 3) * wave * t;
      pts.push([w, y]);
    }
    for (const [w, y] of pts) g.lineTo(w, y);
    if (notch) { g.lineTo(wid * .18, -len * (1 - notch * .6)); g.lineTo(0, -len * (1 - notch)); g.lineTo(-wid * .18, -len * (1 - notch * .6)) }
    for (let i = pts.length - 1; i >= 0; i--) g.lineTo(-pts[i][0], pts[i][1]);
    g.closePath();
  }
  /* fill a petal with depth: darker at the base, lit edge, a few veins */
  function petal(g, len, wid, c, o = {}) {
    const r = o.r || Math.random;
    petalPath(g, len, wid, o.tip ?? .5, o.notch || 0, o.wave || 0, r);
    g.fillStyle = lin(g, 0, 0, 0, -len, [[0, shade(c, o.base ?? -.38)], [.45, shade(c, -.05)], [.85, shade(c, .12)], [1, shade(c, o.edge ?? .28)]]);
    g.fill();
    g.save(); g.clip();
    g.fillStyle = lin(g, -wid, 0, wid, 0, [[0, 'rgba(0,0,0,.18)'], [.35, 'rgba(0,0,0,0)'], [.7, 'rgba(255,255,255,.12)'], [1, 'rgba(0,0,0,.12)']]); g.fillRect(-wid * 1.4, -len * 1.1, wid * 2.8, len * 1.2);
    if (o.veins !== false) { g.strokeStyle = rgba(shade(c, -.3), .18); g.lineWidth = Math.max(.5, wid * .03);
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(0, -len * .05); g.quadraticCurveTo(i * wid * .25, -len * .5, i * wid * .4, -len * .92); g.stroke() } }
    if (o.spots) { g.fillStyle = rgba(o.spots, .8); for (let i = 0; i < 14; i++) { const t = .15 + r() * .45; g.beginPath(); g.arc((r() - .5) * wid * .7 * Math.sin(t * 3), -len * t, wid * (.02 + r() * .03), 0, TAU); g.fill() } }
    g.restore();
  }
  function leafShape(g, len, wid, c, r, o = {}) {
    g.beginPath(); g.moveTo(0, 0);
    g.bezierCurveTo(wid * 1.05, -len * .18, wid * .9, -len * .72, 0, -len);
    g.bezierCurveTo(-wid * .9, -len * .72, -wid * 1.05, -len * .18, 0, 0); g.closePath();
    g.fillStyle = lin(g, -wid, 0, wid, -len * .3, [[0, shade(c, -.25)], [.48, shade(c, .08)], [.52, shade(c, -.12)], [1, shade(c, -.32)]]); g.fill();
    g.save(); g.clip(); g.fillStyle = rad(g, -wid * .3, -len * .5, 0, len * .6, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-wid * 2, -len * 1.1, wid * 4, len * 1.2); g.restore();
    if (o.vein !== false) { g.strokeStyle = rgba(shade(c, .35), .55); g.lineWidth = Math.max(.6, wid * .05); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wid * .05, -len * .5, 0, -len * .96); g.stroke();
      g.lineWidth *= .5; for (let i = 1; i < 6; i++) { const t = i / 6.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -len * t); g.quadraticCurveTo(s * wid * .4, -len * (t + .04), s * wid * .7 * Math.sin(Math.PI * t), -len * (t + .12)); g.stroke() } } }
  }
  const stem = (g, pts, w, c) => { g.strokeStyle = lin(g, pts[0][0] - w, 0, pts[0][0] + w, 0, [[0, shade(c, -.3)], [.5, shade(c, .1)], [1, shade(c, -.35)]]); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...pts[0]);
    if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else if (pts.length === 4) g.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else pts.slice(1).forEach(p => g.lineTo(...p)); g.stroke() };
  const at = (g, x, y, a, s, f) => { g.save(); g.translate(x, y); g.rotate(a); if (s !== 1) g.scale(s, s); f(); g.restore() };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill() };
  const glow = (g, x, y, r, c, a = 1) => { g.fillStyle = rad(g, x, y, 0, r, [[0, rgba(c, a)], [.25, rgba(c, a * .55)], [.6, rgba(c, a * .14)], [1, rgba(c, 0)]]); g.fillRect(x - r, y - r, r * 2, r * 2) };

  /* ---------- flowers (seen from above unless said) ---------- */
  function rose(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .44;
    for (let L = 0; L < 5; L++) { const n = L < 2 ? 5 : 4 + L, rr = R * (1 - L * .16), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * (.62 - L * .04), c, { r, tip: .15, base: -.5 + L * .05, edge: .35, veins: L < 2 })) }
    /* the tight bud in the middle: crescent wraps spiralling in */
    for (let k = 0; k < 7; k++) { const a = r() * TAU, rr = R * (.34 - k * .04); g.save(); g.translate(cx, cy); g.rotate(a);
      g.fillStyle = lin(g, 0, -rr, 0, rr, [[0, shade(c, .18)], [1, shade(c, -.45)]]); g.beginPath(); g.ellipse(0, 0, rr, rr * .82, 0, Math.PI * 1.05, Math.PI * 2.1); g.quadraticCurveTo(0, rr * .2, -rr, 0); g.fill();
      g.strokeStyle = rgba(shade(c, -.55), .5); g.lineWidth = R * .012; g.stroke(); g.restore() }
    dot(g, cx, cy, R * .05, shade(c, -.6));
  }
  function peony(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .45;
    for (let L = 0; L < 6; L++) { const n = 7 + L * 2, rr = R * (1 - L * .14), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx + (r() - .5) * R * .05, cy + (r() - .5) * R * .05, off + i * TAU / n + (r() - .5) * .3, 1, () => petal(g, rr * (.85 + r() * .2), rr * .45, c, { r, tip: 0, wave: .07, base: -.35, edge: .4, veins: false })) }
    for (let i = 0; i < 26; i++) { const a = r() * TAU, d = r() * R * .16; dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .028, i % 3 ? '#e8c35a' : shade(c, -.2)) }
  }
  function ranunculus(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .44;
    for (let L = 0; L < 11; L++) { const rr = R * (1 - L * .085), n = 9 + (L % 3), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => { g.beginPath(); g.ellipse(0, -rr * .62, rr * .34, rr * .4, 0, 0, TAU);
        g.fillStyle = lin(g, 0, -rr * .25, 0, -rr, [[0, shade(c, -.4)], [.7, shade(c, .05)], [1, shade(c, .35)]]); g.fill(); g.strokeStyle = rgba(shade(c, -.45), .25); g.lineWidth = R * .006; g.stroke() }) }
    dot(g, cx, cy, R * .12, rad(g, cx, cy, 0, R * .12, [[0, '#5a6b2c'], [1, shade(c, -.3)]]));
  }
  function daisy(g, W, H, r, c, c2) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, n = 18 + (r() * 10 | 0);
    for (let L = 0; L < 2; L++) for (let i = 0; i < n; i++) at(g, cx, cy, (i + L * .5) * TAU / n + r() * .05, 1, () => petal(g, R * (.92 - L * .08) * (.9 + r() * .15), R * .13, c, { r, tip: .2, notch: .04, base: -.25, edge: .15 }));
    const dr = R * .28; g.fillStyle = rad(g, cx - dr * .2, cy - dr * .2, 0, dr, [[0, shade(c2 || '#f2b705', .3)], [.7, c2 || '#e0a100'], [1, shade(c2 || '#e0a100', -.4)]]); g.beginPath(); g.arc(cx, cy, dr, 0, TAU); g.fill();
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, d = Math.sqrt(i / 90) * dr * .92; dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, dr * .045, rgba(shade(c2 || '#e0a100', -.45), .7)) }
  }
  function sunflower(g, W, H, r, c, c2) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .47, n = 24;
    for (let L = 0; L < 2; L++) for (let i = 0; i < n; i++) at(g, cx, cy, (i + L * .5) * TAU / n + (r() - .5) * .1, 1, () => petal(g, R * (1 - L * .1) * (.9 + r() * .12), R * .17, c, { r, tip: .9, base: -.2, edge: .2 }));
    const dr = R * .44; g.fillStyle = rad(g, cx, cy, 0, dr, [[0, '#3d2412'], [.8, c2 || '#5a3517'], [1, '#2a170a']]); g.beginPath(); g.arc(cx, cy, dr, 0, TAU); g.fill();
    for (let i = 0; i < 260; i++) { const a = i * 2.39996, d = Math.sqrt(i / 260) * dr * .95; dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, dr * .03, i % 2 ? 'rgba(20,10,4,.75)' : 'rgba(140,90,40,.5)') }
  }
  function blossom(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .45, off = r() * TAU;
    for (let i = 0; i < 5; i++) at(g, cx, cy, off + i * TAU / 5, 1, () => petal(g, R, R * .62, c, { r, tip: 0, notch: .12, base: -.15, edge: .3 }));
    dot(g, cx, cy, R * .14, shade(c, -.35));
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + r() * .2, d = R * (.32 + r() * .16); g.strokeStyle = rgba(shade(c, -.5), .7); g.lineWidth = R * .012; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); g.stroke(); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .028, '#e2b546') }
  }
  function hibiscus(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, off = r() * TAU;
    for (let i = 0; i < 5; i++) at(g, cx, cy, off + i * TAU / 5, 1, () => petal(g, R, R * .72, c, { r, tip: 0, wave: .05, base: -.6, edge: .2 }));
    dot(g, cx, cy, R * .16, rad(g, cx, cy, 0, R * .16, [[0, shade(c, -.7)], [1, rgba(shade(c, -.5), 0)]]));
    g.strokeStyle = shade(c, .15); g.lineWidth = R * .035; g.lineCap = 'round'; const a = off + .4; g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .2, cx + Math.cos(a) * R * .62, cy + Math.sin(a) * R * .62); g.stroke();
    for (let i = 0; i < 9; i++) dot(g, cx + Math.cos(a) * R * .62 + (r() - .5) * R * .1, cy + Math.sin(a) * R * .62 + (r() - .5) * R * .1, R * .03, '#f2c230');
  }
  function lotus(g, W, H, r, c) { /* seen from the side */
    const cx = W / 2, by = H * .78, R = Math.min(W, H * 1.2) * .46;
    const row = (n, len, wid, spread, lift, k) => { for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : i / (n - 1) - .5; at(g, cx + t * R * .25, by - lift, t * spread, 1, () => petal(g, len, wid, k, { r, tip: 1, base: -.1, edge: .35 })) } };
    row(7, R * .7, R * .2, 2.4, 0, shade(c, -.1)); row(5, R * .86, R * .22, 1.6, R * .04, c); row(3, R * .95, R * .24, .8, R * .07, shade(c, .12)); row(1, R * .9, R * .22, 0, R * .1, shade(c, .2));
    g.fillStyle = rad(g, cx, by + R * .02, 0, R * .7, [[0, 'rgba(40,70,50,.35)'], [1, 'rgba(40,70,50,0)']]); g.beginPath(); g.ellipse(cx, by + R * .04, R * .7, R * .1, 0, 0, TAU); g.fill();
  }
  function tulip(g, W, H, r, c) {
    const cx = W / 2, R = Math.min(W * 1.6, H) * .5, top = H * .1;
    stem(g, [[cx, H * .98], [cx + (r() - .5) * W * .2, H * .7], [cx, top + R * .72]], R * .06, '#4f7a3a');
    at(g, cx + R * .02, H * .78, -.5, 1, () => leafShape(g, R * .9, R * .18, '#56803f', r, { vein: false }));
    for (const [a, s, k] of [[-.32, .95, -.12], [.32, .95, -.08], [0, 1, .08]]) at(g, cx, top + R * .82, a, s, () => petal(g, R * .78, R * .3, shade(c, k), { r, tip: .55, base: -.3, edge: .25 }));
  }
  function lily(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .47, off = r() * TAU;
    for (let i = 0; i < 6; i++) at(g, cx, cy, off + i * TAU / 6 + (i % 2) * .1, i % 2 ? .92 : 1, () => petal(g, R, R * .28, c, { r, tip: 1, base: -.2, edge: .15, spots: shade(c, -.55), wave: .03 }));
    for (let i = 0; i < 6; i++) { const a = off + i * TAU / 6 + .5, d = R * .55; g.strokeStyle = '#d8e3b0'; g.lineWidth = R * .015; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); g.stroke(); g.fillStyle = '#9a4a1a'; g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .06, R * .02, a, 0, TAU); g.fill() }
  }
  function orchid(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46;
    for (const a of [0, 2.2, -2.2]) at(g, cx, cy, a, 1, () => petal(g, R * .9, R * .28, shade(c, .05), { r, tip: .5, base: -.1 }));
    for (const a of [1.15, -1.15]) at(g, cx, cy, a, 1, () => petal(g, R * .85, R * .52, c, { r, tip: 0, base: -.15, edge: .25 }));
    at(g, cx, cy + R * .05, Math.PI, 1, () => petal(g, R * .55, R * .3, shade(c, -.35), { r, tip: 0, notch: .2, spots: shade(c, -.6) }));
    dot(g, cx, cy - R * .02, R * .09, '#f4e3a1');
  }
  function anemone(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, off = r() * TAU;
    for (let i = 0; i < 6; i++) at(g, cx, cy, off + i * TAU / 6, 1, () => petal(g, R, R * .62, c, { r, tip: 0, base: -.05, edge: .1 }));
    for (let i = 0; i < 60; i++) { const a = r() * TAU, d = R * (.22 + r() * .12); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .02, '#1b1520') }
    dot(g, cx, cy, R * .2, rad(g, cx - R * .05, cy - R * .05, 0, R * .2, [[0, '#4a4f5e'], [1, '#121018']]));
  }
  function dahlia(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46;
    for (let L = 0; L < 7; L++) { const n = 14 + L * 2, rr = R * (1 - L * .13), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * .2, c, { r, tip: .9, base: -.3 + L * .03, edge: .3, veins: false })) }
    dot(g, cx, cy, R * .08, shade(c, -.5));
  }
  function poppy(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46, off = r() * TAU;
    for (let i = 0; i < 4; i++) at(g, cx, cy, off + i * TAU / 4, 1, () => petal(g, R, R * .8, c, { r, tip: 0, wave: .08, base: -.4, edge: .15 }));
    dot(g, cx, cy, R * .22, '#1c1813'); dot(g, cx, cy, R * .12, '#7a8a5a');
    for (let i = 0; i < 40; i++) { const a = r() * TAU, d = R * (.15 + r() * .1); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .015, '#2b2530') }
  }
  function carnation(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .45;
    for (let L = 0; L < 8; L++) { const n = 10 + L, rr = R * (1 - L * .11), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * .32, c, { r, tip: 0, wave: .25, base: -.35, edge: .45, veins: false })) }
  }
  function marigold(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .45;
    for (let L = 0; L < 9; L++) { const n = 16 + L, rr = R * (1 - L * .1), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * .2, c, { r, tip: 0, wave: .3, notch: .06, base: -.45, edge: .3, veins: false })) }
  }
  function magnolia(g, W, H, r, c) { /* side view, a cup of petals */
    const cx = W / 2, by = H * .82, R = Math.min(W, H) * .5;
    stem(g, [[cx, H], [cx, by]], R * .07, '#5a4630');
    for (const [a, s, k] of [[-.75, .9, -.2], [.75, .9, -.2], [-.35, 1, -.05], [.35, 1, -.05], [0, 1.05, .12]]) at(g, cx, by, a, s, () => petal(g, R * .9, R * .32, shade(c, k), { r, tip: .7, base: -.15, edge: .3 }));
  }
  function camellia(g, W, H, r, c) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .45;
    for (let L = 0; L < 4; L++) { const n = 6 + L, rr = R * (1 - L * .2), off = r() * TAU;
      for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * .62, c, { r, tip: 0, base: -.3, edge: .3 })) }
    for (let i = 0; i < 30; i++) { const a = r() * TAU, d = r() * R * .16; dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * .025, '#f0c84a') }
  }
  function jasmineSprig(g, W, H, r, c) {
    const R = Math.min(W, H), x0 = W * .1, y0 = H * .9, x1 = W * .9, y1 = H * .12;
    stem(g, [[x0, y0], [W * .45, H * .55 + (r() - .5) * H * .2], [x1, y1]], R * .018, '#5f7d3c');
    for (let i = 0; i < 6; i++) { const t = .15 + i * .14, x = x0 + (x1 - x0) * t + (r() - .5) * W * .1, y = y0 + (y1 - y0) * t + (r() - .5) * H * .1;
      at(g, x, y, r() * TAU, 1, () => leafShape(g, R * .16, R * .05, '#557a36', r, { vein: false }));
      at(g, x + R * .06, y - R * .05, r() * TAU, 1, () => { for (let k = 0; k < 5; k++) at(g, 0, 0, k * TAU / 5, 1, () => petal(g, R * .07, R * .035, c, { r, tip: .6, base: -.08, veins: false })); dot(g, 0, 0, R * .008, '#e9d48a') });
      if (i % 2) at(g, x - R * .04, y - R * .08, r() * TAU, 1, () => { g.fillStyle = lin(g, 0, 0, 0, -R * .05, [[0, '#c98ba0'], [1, shade(c, -.05)]]); g.beginPath(); g.ellipse(0, -R * .025, R * .012, R * .03, 0, 0, TAU); g.fill() }) }
  }
  function lavender(g, W, H, r, c) {
    const R = Math.min(W * 2.5, H), cx = W / 2;
    for (let s = 0; s < 3; s++) { const ox = cx + (s - 1) * W * .2, lean = (s - 1) * .18; stem(g, [[cx, H * .98], [ox + lean * W * .4, H * .2]], R * .012, '#6e8a55');
      for (let i = 0; i < 16; i++) { const t = i / 16, x = cx + (ox + lean * W * .4 - cx) * (.45 + t * .55), y = H * (.6 - t * .48); for (const sd of [-1, 1]) at(g, x + sd * R * .012, y, sd * .5, 1, () => { g.fillStyle = rad(g, 0, 0, 0, R * .03, [[0, shade(c, .25)], [1, shade(c, -.25)]]); g.beginPath(); g.ellipse(0, 0, R * .016, R * .026, 0, 0, TAU); g.fill() }) } }
  }
  function babysBreath(g, W, H, r, c) {
    const R = Math.min(W, H);
    const branch = (x, y, a, len, d) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; g.strokeStyle = '#7d9068'; g.lineWidth = Math.max(.6, R * .006 * (4 - d)); g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
      if (d < 4) for (let i = 0; i < 3; i++) branch(x2, y2, a + (r() - .5) * 1.3, len * (.55 + r() * .2), d + 1); else for (let i = 0; i < 3; i++) dot(g, x2 + (r() - .5) * R * .02, y2 + (r() - .5) * R * .02, R * (.008 + r() * .008), rgba(c, .95)) };
    branch(W / 2, H * .98, -Math.PI / 2, H * .3, 0);
  }
  function petalLoose(g, W, H, r, c) { at(g, W / 2, H * .92, (r() - .5) * .3, 1, () => petal(g, H * .84, W * .42, c, { r, tip: r() * .4, base: -.15, edge: .25 })) }
  function bud(g, W, H, r, c) { const cx = W / 2, R = Math.min(W * 2, H) * .5;
    stem(g, [[cx, H], [cx + (r() - .5) * W * .3, H * .6], [cx, H * .38]], R * .05, '#557a36');
    for (const a of [-.4, .4]) at(g, cx, H * .42, a, 1, () => leafShape(g, R * .22, R * .07, '#5c8540', r, { vein: false }));
    at(g, cx, H * .42, 0, 1, () => petal(g, R * .4, R * .18, c, { r, tip: .7, base: -.35, edge: .2 })) }

  /* ---------- greenery ---------- */
  function leafSingle(g, W, H, r, c) { at(g, W / 2, H * .96, (r() - .5) * .2, 1, () => leafShape(g, H * .92, W * .4, c, r)) }
  function eucalyptus(g, W, H, r, c) {
    const x0 = W * .5, y0 = H * .98; stem(g, [[x0, y0], [W * (.4 + r() * .2), H * .5], [W * .5, H * .04]], W * .025, '#7a6a55');
    for (let i = 0; i < 9; i++) { const t = .08 + i * .1, y = y0 - (y0 - H * .06) * t, x = x0 + Math.sin(t * 3) * W * .04, s = 1 - t * .45;
      for (const sd of [-1, 1]) at(g, x, y, sd * (1.1 + r() * .3), s, () => { g.beginPath(); g.ellipse(0, -W * .17, W * .15, W * .16, 0, 0, TAU);
        g.fillStyle = rad(g, -W * .04, -W * .2, 0, W * .2, [[0, shade(c, .25)], [1, shade(c, -.2)]]); g.fill(); g.strokeStyle = rgba(shade(c, -.3), .4); g.lineWidth = 1; g.stroke() }) }
  }
  function olive(g, W, H, r, c, c2) {
    const R = Math.min(W, H); stem(g, [[W * .08, H * .92], [W * .5, H * .5 + (r() - .5) * H * .1], [W * .94, H * .1]], R * .016, '#6b5a40');
    for (let i = 0; i < 14; i++) { const t = .06 + i * .065, x = W * .08 + (W * .86) * t, y = H * .92 - (H * .82) * t + Math.sin(t * 3) * H * .05;
      at(g, x, y, (i % 2 ? 1 : -1) * (.9 + r() * .5) + (Math.PI / 4), 1, () => leafShape(g, R * .26, R * .045, c, r, { vein: false })) }
    for (let i = 0; i < 3; i++) { const t = .3 + i * .2, x = W * .08 + W * .86 * t + R * .03, y = H * .92 - H * .82 * t + R * .05; dot(g, x, y, R * .035, rad(g, x - R * .01, y - R * .012, 0, R * .04, [[0, shade(c2 || '#3b4a2a', .35)], [1, c2 || '#3b4a2a']])) }
  }
  function fern(g, W, H, r, c) {
    const R = Math.min(W, H); stem(g, [[W / 2, H * .99], [W * (.45 + r() * .1), H * .5], [W / 2 + (r() - .5) * W * .2, H * .02]], R * .012, shade(c, -.3));
    for (let i = 0; i < 22; i++) { const t = i / 22, y = H * (.95 - t * .9), s = (1 - t) * .9 + .1;
      for (const sd of [-1, 1]) at(g, W / 2, y, sd * (1.25 - t * .3), s, () => { for (let k = 0; k < 8; k++) at(g, 0, -k * W * .045, 0, 1, () => { for (const q of [-1, 1]) at(g, 0, 0, q * 1.2, 1, () => leafShape(g, W * .06 * (1 - k / 10), W * .02, c, r, { vein: false })) }) }) }
  }
  function monstera(g, W, H, r, c) {
    const R = Math.min(W, H) * .48, cx = W / 2, cy = H * .55; stem(g, [[cx, H], [cx, cy + R * .6]], R * .06, shade(c, -.1));
    g.save(); g.translate(cx, cy); g.beginPath(); g.ellipse(0, 0, R * .92, R, 0, 0, TAU);
    g.fillStyle = rad(g, -R * .3, -R * .3, 0, R * 1.3, [[0, shade(c, .15)], [1, shade(c, -.3)]]); g.fill();
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 7; i++) for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * (.35 + i * .36); g.beginPath(); g.moveTo(Math.cos(a) * R * .4, Math.sin(a) * R * .4); g.lineTo(Math.cos(a) * R * 1.1, Math.sin(a) * R * 1.1); g.lineWidth = R * .07; g.stroke();
      if (i > 1 && i < 6) { g.beginPath(); g.ellipse(Math.cos(a + sd * .18) * R * .55, Math.sin(a + sd * .18) * R * .55, R * .05, R * .1, a, 0, TAU); g.fill() } }
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = rgba(shade(c, .3), .6); g.lineWidth = R * .02; g.beginPath(); g.moveTo(0, R); g.lineTo(0, -R * .9); g.stroke(); g.restore();
  }
  function palmFrond(g, W, H, r, c) {
    const R = Math.min(W, H); stem(g, [[W * .5, H], [W * .5, H * .5], [W * (.3 + r() * .4), H * .05]], R * .02, shade(c, -.2));
    for (let i = 0; i < 30; i++) { const t = i / 30, y = H * (.9 - t * .85), x = W * .5 + (r() - .5) * W * .02 - t * t * (W * .5 - W * .4);
      for (const sd of [-1, 1]) at(g, x, y, sd * (1.0 + t * .4), 1, () => leafShape(g, R * .4 * (1 - t * .6), R * .025, c, r, { vein: false })) }
  }
  function ivy(g, W, H, r, c) {
    const R = Math.min(W, H); g.strokeStyle = '#6b5a3c'; g.lineWidth = R * .012; g.beginPath(); g.moveTo(W * .05, H * .5);
    for (let i = 0; i <= 20; i++) { const t = i / 20; g.lineTo(W * (.05 + t * .9), H * (.5 + Math.sin(t * 7 + r()) * .25)) } g.stroke();
    for (let i = 0; i < 12; i++) { const t = i / 12, x = W * (.08 + t * .86), y = H * (.5 + Math.sin(t * 7) * .25);
      at(g, x, y, (i % 2 ? -1 : 1) * (1 + r() * .6), 1, () => { const s = R * .09; g.beginPath(); g.moveTo(0, 0); g.lineTo(-s * .7, -s * .5); g.lineTo(-s * .5, -s * 1.1); g.lineTo(0, -s * .85); g.lineTo(s * .5, -s * 1.1); g.lineTo(s * .7, -s * .5); g.closePath();
        g.fillStyle = rad(g, 0, -s * .5, 0, s, [[0, shade(c, .2)], [1, shade(c, -.25)]]); g.fill(); g.strokeStyle = rgba(shade(c, .4), .5); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * .8); g.stroke() }) }
  }
  function willow(g, W, H, r, c) {
    for (let s = 0; s < 4; s++) { const x0 = W * (.2 + s * .2); g.strokeStyle = '#7d6a4b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0, 0); g.quadraticCurveTo(x0 + (r() - .5) * W * .2, H * .5, x0 + (r() - .5) * W * .15, H * .98); g.stroke();
      for (let i = 0; i < 16; i++) { const t = i / 16; at(g, x0 + (r() - .5) * W * .1 * t, H * t, (i % 2 ? 1 : -1) * 2.6, 1, () => leafShape(g, H * .08, W * .02, c, r, { vein: false })) } }
  }
  function rosemary(g, W, H, r, c) {
    const R = Math.min(W, H); stem(g, [[W / 2, H], [W * (.4 + r() * .2), H * .5], [W / 2, H * .03]], R * .02, '#6e5b44');
    for (let i = 0; i < 40; i++) { const t = i / 40, y = H * (.97 - t * .93); for (const sd of [-1, 1]) at(g, W / 2 + Math.sin(t * 3) * W * .05, y, sd * (.6 + r() * .5), 1, () => { g.fillStyle = lin(g, 0, 0, 0, -R * .1, [[0, shade(c, -.3)], [1, shade(c, .15)]]); g.beginPath(); g.ellipse(0, -R * .05, R * .008, R * .05, 0, 0, TAU); g.fill() }) }
  }
  function ruscus(g, W, H, r, c) {
    const R = Math.min(W, H); stem(g, [[W / 2, H], [W / 2 + (r() - .5) * W * .3, H * .5], [W / 2, H * .02]], R * .014, shade(c, -.2));
    for (let i = 0; i < 10; i++) { const t = .05 + i * .095; at(g, W / 2 + (r() - .5) * W * .05, H * (1 - t), (i % 2 ? 1 : -1) * .7, 1 - t * .5, () => leafShape(g, R * .22, R * .07, c, r)) }
  }
  function grass(g, W, H, r, c) { for (let i = 0; i < 26; i++) { const x = W * (.3 + r() * .4), l = H * (.4 + r() * .58), a = (r() - .5) * .8; g.strokeStyle = shade(c, (r() - .5) * .4); g.lineWidth = W * .012; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + Math.sin(a) * l * .4, H - l * .6, x + Math.sin(a) * l, H - l); g.stroke() } }
  function succulent(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .46;
    for (let L = 0; L < 5; L++) { const n = 8 + L, rr = R * (1 - L * .18), off = r() * TAU; for (let i = 0; i < n; i++) at(g, cx, cy, off + i * TAU / n, 1, () => petal(g, rr, rr * .32, mix(c, '#c08aa8', L === 0 ? .25 : 0), { r, tip: 1, base: -.4, edge: .3, veins: false })) } }
  function palmTree(g, W, H, r, c) { const R = Math.min(W, H);
    g.strokeStyle = lin(g, W * .45, 0, W * .55, 0, [[0, '#4a3523'], [.5, '#7a5a3a'], [1, '#3b2a1b']]); g.lineWidth = R * .05; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * .5, H); g.quadraticCurveTo(W * .44, H * .6, W * .52, H * .28); g.stroke();
    for (let i = 0; i < 9; i++) at(g, W * .52, H * .28, -Math.PI / 2 + (i - 4) * .42, 1, () => { g.save(); g.rotate(Math.PI / 2); for (let k = 0; k < 18; k++) { const t = k / 18; for (const sd of [-1, 1]) at(g, t * R * .4, t * t * R * .12, sd * 1.2 + Math.PI / 2, 1, () => leafShape(g, R * .1 * (1 - t * .5), R * .012, c, r, { vein: false })) } g.restore() }) }

  /* ---------- arrangements (built from the flowers above) ---------- */
  const FLW = [['rose', rose], ['peony', peony], ['ranun', ranunculus], ['blossom', blossom], ['camellia', camellia], ['anemone', anemone], ['dahlia', dahlia]];
  function spriteOf(fn, size, r, c, c2) { const cv = document.createElement('canvas'); cv.width = cv.height = Math.max(8, size | 0); const g = cv.getContext('2d'); fn(g, cv.width, cv.height, r, c, c2); return cv }
  function arrangement(kind) {
    return (g, W, H, r, c, c2) => {
      const R = Math.min(W, H), greens = ['#5f7d49', '#7a9a7e', '#4b6b3c', '#8aa38a'], tones = [c, shade(c, .35), mix(c, '#ffffff', .6), c2 || shade(c, -.25)];
      const fl = (x, y, s) => { const f = FLW[r() * FLW.length | 0][1], sp = spriteOf(f, s * 1.4, r, tones[r() * tones.length | 0]); g.save(); g.shadowColor = 'rgba(40,25,15,.28)'; g.shadowBlur = s * .08; g.shadowOffsetY = s * .04; g.drawImage(sp, x - s * .7, y - s * .7, s * 1.4, s * 1.4); g.restore() };
      const lf = (x, y, a, s) => at(g, x, y, a, 1, () => r() < .4 ? (() => { for (let k = 0; k < 5; k++) at(g, 0, -k * s * .18, k % 2 ? .9 : -.9, 1, () => { g.beginPath(); g.ellipse(0, -s * .09, s * .08, s * .09, 0, 0, TAU); g.fillStyle = greens[1]; g.fill() }); stem(g, [[0, 0], [0, -s * .9]], s * .02, '#6b6a4a') })() : leafShape(g, s, s * .22, greens[r() * greens.length | 0], r));
      if (kind === 'spray') { for (let i = 0; i < 9; i++) lf(W * .2, H * .2, Math.PI * .5 + (r() - .5) * 2.4 + .8, R * (.35 + r() * .3)); for (let i = 0; i < 6; i++) fl(W * (.15 + r() * .35), H * (.15 + r() * .35), R * (.16 + r() * .12)); for (let i = 0; i < 3; i++) fl(W * .25, H * .25, R * .24) }
      else if (kind === 'bouquet') { for (let i = 0; i < 10; i++) lf(W * .5, H * .7, (r() - .5) * 2.6, R * (.3 + r() * .2)); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = r() * R * .2; fl(W * .5 + Math.cos(a) * d, H * .45 + Math.sin(a) * d * .8, R * (.18 + r() * .1)) }
        g.fillStyle = lin(g, W * .4, 0, W * .6, 0, [[0, shade(c2 || '#d9c7b0', -.2)], [.5, c2 || '#efe3d1'], [1, shade(c2 || '#d9c7b0', -.25)]]); g.beginPath(); g.moveTo(W * .42, H * .7); g.lineTo(W * .58, H * .7); g.lineTo(W * .53, H * .98); g.lineTo(W * .47, H * .98); g.fill() }
      else if (kind === 'garland') { for (let i = 0; i < 22; i++) { const t = i / 21, x = W * (.04 + t * .92), y = H * (.25 + Math.sin(t * Math.PI) * .45); lf(x, y, (r() - .5) * 3, R * (.25 + r() * .15)) } for (let i = 0; i < 9; i++) { const t = (i + .5) / 9, x = W * (.04 + t * .92), y = H * (.25 + Math.sin(t * Math.PI) * .45); fl(x, y, R * (.22 + r() * .12)) } }
      else if (kind === 'wreath') { const cx = W / 2, cy = H / 2, rr = R * .36; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; lf(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, a + .8 + (r() - .5) * .4, R * .14) } for (let i = 0; i < 8; i++) { const a = (i / 8 + r() * .05) * TAU * .55 + Math.PI * .4; fl(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, R * (.14 + r() * .06)) } }
      else if (kind === 'corner') { for (let i = 0; i < 14; i++) { const t = r(); lf(W * (.05 + t * .55), H * (.05 + (1 - t) * .05), Math.PI / 2 + (r() - .5) * 1.2, R * (.2 + r() * .2)); lf(W * .06, H * (.05 + t * .55), Math.PI + (r() - .5) * 1.2, R * (.2 + r() * .2)) } for (let i = 0; i < 5; i++) fl(W * (.08 + r() * .2), H * (.08 + r() * .2), R * (.14 + r() * .1)) }
      else if (kind === 'arch') { const cx = W / 2; for (let i = 0; i < 36; i++) { const t = i / 35, a = Math.PI + t * Math.PI, x = cx + Math.cos(a) * W * .42, y = H * .5 + Math.sin(a) * H * .42 * (t > .02 && t < .98 ? 1 : 1); lf(x, Math.min(y, H * .95), a + Math.PI / 2 + (r() - .5), R * .14) } for (let i = 0; i < 10; i++) { const t = r(), a = Math.PI + t * Math.PI; fl(cx + Math.cos(a) * W * .42, H * .5 + Math.sin(a) * H * .42, R * (.1 + r() * .05)) } }
      else if (kind === 'scatter') { for (let i = 0; i < 18; i++) at(g, W * r(), H * r(), r() * TAU, .5 + r() * .6, () => petal(g, R * .12, R * .07, tones[r() * 3 | 0], { r, tip: 0, base: -.15, veins: false })) }
    };
  }

  /* ---------- lights ---------- */
  function orb(g, W, H, r, c) { glow(g, W / 2, H / 2, W * .5, c, .95); glow(g, W / 2, H / 2, W * .14, '#ffffff', .9) }
  function bokeh(g, W, H, r, c, c2) { for (let i = 0; i < 26; i++) { const x = W * r(), y = H * r(), rr = W * (.03 + r() * .09), k = r() < .5 ? c : (c2 || shade(c, .4)); g.fillStyle = rad(g, x, y, 0, rr, [[0, rgba(k, .35)], [.8, rgba(k, .28)], [.92, rgba(k, .45)], [1, rgba(k, 0)]]); g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill() } }
  function sparkle(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = W * .5; glow(g, cx, cy, R * .5, c, .8);
    for (const [a, l, w] of [[0, 1, .04], [Math.PI / 2, 1, .04], [Math.PI / 4, .45, .025], [-Math.PI / 4, .45, .025]]) at(g, cx, cy, a, 1, () => { g.fillStyle = lin(g, -R * l, 0, R * l, 0, [[0, rgba(c, 0)], [.5, '#ffffff'], [1, rgba(c, 0)]]); g.beginPath(); g.moveTo(-R * l, 0); g.lineTo(0, -R * w); g.lineTo(R * l, 0); g.lineTo(0, R * w); g.fill() }); dot(g, cx, cy, R * .05, '#fff') }
  function fairy(g, W, H, r, c) { const n = 14; g.strokeStyle = 'rgba(70,60,40,.7)'; g.lineWidth = Math.max(1, W * .003); g.beginPath();
    const P = t => [W * (.02 + t * .96), H * (.2 + Math.sin(t * Math.PI) * .55 + Math.sin(t * 9) * .02)]; for (let i = 0; i <= 60; i++) g.lineTo(...P(i / 60)); g.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = P((i + .5) / n); glow(g, x, y + H * .04, H * .22, c, .7); dot(g, x, y + H * .04, H * .028, '#fffbe8') } }
  function rays(g, W, H, r, c) { for (let i = 0; i < 9; i++) { const x = W * (.1 + i * .1 + (r() - .5) * .05), w = W * (.03 + r() * .06); g.fillStyle = lin(g, 0, 0, 0, H, [[0, rgba(c, .5)], [1, rgba(c, 0)]]); g.beginPath(); g.moveTo(x - w * .3, 0); g.lineTo(x + w * .3, 0); g.lineTo(x + w * 2 + W * .15, H); g.lineTo(x - w * 2 + W * .15, H); g.fill() } }
  function flame(g, W, H, r, c) { const cx = W / 2, by = H * .9, R = H * .8; glow(g, cx, by - R * .45, W * .5, c, .6);
    g.fillStyle = rad(g, cx, by - R * .25, 0, R * .6, [[0, '#ffffff'], [.25, '#fff1b8'], [.6, c], [1, rgba(shade(c, -.2), 0)]]); g.beginPath(); g.moveTo(cx, by - R); g.bezierCurveTo(cx + W * .32, by - R * .5, cx + W * .25, by, cx, by); g.bezierCurveTo(cx - W * .25, by, cx - W * .32, by - R * .5, cx, by - R); g.fill();
    g.fillStyle = 'rgba(60,80,200,.35)'; g.beginPath(); g.ellipse(cx, by - R * .08, W * .08, R * .07, 0, 0, TAU); g.fill() }
  function fireflies(g, W, H, r, c) { for (let i = 0; i < 24; i++) { const x = W * r(), y = H * r(); glow(g, x, y, W * (.04 + r() * .05), c, .7); dot(g, x, y, W * .006, '#fffbe0') } }
  function flare(g, W, H, r, c) { glow(g, W * .2, H * .5, W * .25, c, .9); for (let i = 1; i < 6; i++) { const t = i / 6, x = W * (.2 + t * .7), rr = W * (.02 + r() * .06); g.fillStyle = rad(g, x, H * .5, 0, rr, [[0, rgba(c, .1)], [.85, rgba(c, .3)], [1, rgba(c, 0)]]); g.beginPath(); g.arc(x, H * .5, rr, 0, TAU); g.fill() } }
  function stars(g, W, H, r, c) { for (let i = 0; i < 40; i++) { const x = W * r(), y = H * r(), s = r(); glow(g, x, y, W * .03 * (s + .3), c, .6); dot(g, x, y, W * .004 * (1 + s), '#fff') } }

  /* ---------- lamps ---------- */
  function lantern(g, W, H, r, c, c2) { /* a Moroccan fanous: pierced metal, glowing glass */
    const cx = W / 2, R = Math.min(W * 1.6, H) * .5, top = H * .08, bot = H * .92, metal = c2 || '#b8893f';
    glow(g, cx, H * .55, W * .7, c, .55);
    g.strokeStyle = metal; g.lineWidth = W * .02; g.beginPath(); g.arc(cx, top, W * .06, 0, TAU); g.stroke();
    const body = [[cx - W * .1, top + H * .06], [cx + W * .1, top + H * .06], [cx + W * .3, H * .38], [cx + W * .3, H * .7], [cx + W * .14, bot], [cx - W * .14, bot], [cx - W * .3, H * .7], [cx - W * .3, H * .38]];
    g.beginPath(); body.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath();
    g.fillStyle = rad(g, cx, H * .55, 0, W * .35, [[0, '#fff6d8'], [.5, c], [1, shade(c, -.35)]]); g.fill();
    g.save(); g.clip(); g.fillStyle = lin(g, cx - W * .3, 0, cx + W * .3, 0, [[0, shade(metal, -.45)], [.2, metal], [.5, shade(metal, .3)], [.8, metal], [1, shade(metal, -.45)]]);
    for (let y = top; y < bot; y += H * .05) for (let x = cx - W * .32; x < cx + W * .32; x += W * .05) { g.save(); g.globalAlpha = .85; g.fillRect(x, y, W * .05, H * .05); g.restore(); g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x + W * .025, y + H * .025, W * .014, 0, TAU); g.fill(); g.restore() }
    g.restore(); g.save(); g.globalCompositeOperation = 'destination-over'; g.beginPath(); body.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = rad(g, cx, H * .55, 0, W * .35, [[0, '#fff6d8'], [.6, c], [1, shade(c, -.2)]]); g.fill(); g.restore();
    g.strokeStyle = shade(metal, -.2); g.lineWidth = W * .015; g.beginPath(); body.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.stroke();
    g.fillStyle = lin(g, cx - W * .2, 0, cx + W * .2, 0, [[0, shade(metal, -.4)], [.5, shade(metal, .35)], [1, shade(metal, -.4)]]); g.beginPath(); g.moveTo(cx - W * .1, top + H * .06); g.quadraticCurveTo(cx, top - H * .02, cx + W * .1, top + H * .06); g.fill();
    g.fillRect(cx - W * .16, bot - H * .01, W * .32, H * .03);
  }
  function pendant(g, W, H, r, c, c2) { const cx = W / 2, metal = c2 || '#2f2a24';
    g.strokeStyle = metal; g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, H * .45); g.stroke(); glow(g, cx, H * .7, W * .7, c, .6);
    g.fillStyle = lin(g, cx - W * .3, 0, cx + W * .3, 0, [[0, shade(metal, -.3)], [.45, shade(metal, .4)], [1, shade(metal, -.3)]]); g.beginPath(); g.moveTo(cx - W * .06, H * .45); g.lineTo(cx + W * .06, H * .45); g.quadraticCurveTo(cx + W * .36, H * .52, cx + W * .4, H * .7); g.lineTo(cx - W * .4, H * .7); g.quadraticCurveTo(cx - W * .36, H * .52, cx - W * .06, H * .45); g.fill();
    g.fillStyle = rad(g, cx, H * .7, 0, W * .2, [[0, '#ffffff'], [.4, '#fff3c4'], [1, rgba(c, 0)]]); g.beginPath(); g.ellipse(cx, H * .71, W * .26, H * .04, 0, 0, TAU); g.fill() }
  function diya(g, W, H, r, c, c2) { const cx = W / 2, clay = c2 || '#b0552c';
    flame(g, W, H * .62, r, c); g.fillStyle = lin(g, 0, H * .6, 0, H * .95, [[0, shade(clay, .25)], [1, shade(clay, -.45)]]);
    g.beginPath(); g.moveTo(W * .08, H * .62); g.quadraticCurveTo(cx, H * 1.02, W * .92, H * .62); g.quadraticCurveTo(cx, H * .7, W * .08, H * .62); g.fill();
    g.strokeStyle = rgba('#f4c56a', .8); g.lineWidth = H * .012; for (let i = 1; i < 6; i++) { g.beginPath(); g.arc(W * (.08 + i * .14), H * .75, H * .02, 0, TAU); g.stroke() }
    g.fillStyle = 'rgba(40,20,10,.5)'; g.beginPath(); g.ellipse(cx, H * .64, W * .36, H * .03, 0, 0, TAU); g.fill() }
  function candle(g, W, H, r, c, c2) { const cx = W / 2, wax = c2 || '#f4ede0', w = W * .34, top = H * .38;
    at(g, 0, 0, 0, 1, () => flame(g, W, H * .38, r, c));
    g.fillStyle = lin(g, cx - w / 2, 0, cx + w / 2, 0, [[0, shade(wax, -.25)], [.4, shade(wax, .15)], [1, shade(wax, -.3)]]); g.fillRect(cx - w / 2, top, w, H - top);
    g.fillStyle = rad(g, cx, top, 0, w * .6, [[0, rgba('#fff1c4', .9)], [1, rgba(wax, 0)]]); g.beginPath(); g.ellipse(cx, top, w / 2, w * .12, 0, 0, TAU); g.fill();
    g.strokeStyle = '#2a2018'; g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx, top - H * .04); g.stroke();
    for (let i = 0; i < 2; i++) { const x = cx - w / 2 + r() * w; g.fillStyle = shade(wax, .1); g.beginPath(); g.ellipse(x, top + H * .06 * (1 + r()), w * .05, H * .05, 0, 0, TAU); g.fill() } }
  function chandelier(g, W, H, r, c, c2) { const cx = W / 2, metal = c2 || '#c9a24f';
    g.strokeStyle = metal; g.lineWidth = W * .01; g.beginPath(); g.moveTo(cx, 0); g.lineTo(cx, H * .3); g.stroke();
    for (let i = 0; i < 7; i++) { const t = i / 6 - .5, x = cx + t * W * .8, y = H * .55 - Math.cos(t * Math.PI) * H * .12; g.beginPath(); g.moveTo(cx, H * .32); g.quadraticCurveTo(x, H * .7, x, y); g.stroke(); glow(g, x, y - H * .06, W * .12, c, .7); dot(g, x, y - H * .05, W * .012, '#fff8dc') }
    for (let i = 0; i < 26; i++) { const t = r() - .5, x = cx + t * W * .7, y = H * (.6 + r() * .25); g.strokeStyle = rgba('#ffffff', .4); g.lineWidth = .6; g.beginPath(); g.moveTo(x, y - H * .05); g.lineTo(x, y); g.stroke(); g.fillStyle = rad(g, x, y, 0, W * .015, [[0, '#ffffff'], [1, rgba('#cfe2ff', .2)]]); g.beginPath(); g.moveTo(x, y - W * .015); g.lineTo(x + W * .01, y); g.lineTo(x, y + W * .02); g.lineTo(x - W * .01, y); g.fill() } }
  function lanternString(g, W, H, r, c, c2) { const n = 6; g.strokeStyle = 'rgba(60,50,40,.8)'; g.lineWidth = Math.max(1, W * .003); const P = t => [W * (.02 + t * .96), H * (.1 + Math.sin(t * Math.PI) * .3)];
    g.beginPath(); for (let i = 0; i <= 50; i++) g.lineTo(...P(i / 50)); g.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = P((i + .5) / n), s = W / n * .55; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + H * .08); g.stroke(); const cv = spriteOf(lantern, s * 2.2, r, c, c2); g.drawImage(cv, x - s * .55, y + H * .06, s * 1.1, s * 1.1 * 1.6) } }
  function paperLantern(g, W, H, r, c) { const cx = W / 2, cy = H * .55, R = W * .42; glow(g, cx, cy, W * .7, c, .5);
    g.fillStyle = rad(g, cx - R * .2, cy - R * .2, 0, R * 1.2, [[0, '#fffaf0'], [.5, c], [1, shade(c, -.35)]]); g.beginPath(); g.ellipse(cx, cy, R, R * .95, 0, 0, TAU); g.fill();
    g.strokeStyle = rgba(shade(c, -.5), .35); g.lineWidth = W * .006; for (let i = -4; i <= 4; i++) { g.beginPath(); g.ellipse(cx, cy, R * Math.abs(i) / 4.4, R * .95, 0, -Math.PI / 2, Math.PI / 2, i < 0); g.stroke() }
    g.fillStyle = '#2a2420'; g.fillRect(cx - R * .3, cy - R * 1.02, R * .6, R * .1); g.fillRect(cx - R * .3, cy + R * .9, R * .6, R * .1); g.fillRect(cx - 1, 0, 2, cy - R) }

  /* ---------- seals ---------- */
  const EMB = ['crescent', 'star8', 'rose', 'heart', 'leaf', 'letter', 'knot', 'flower'];
  function seal(g, W, H, r, c, c2, emb) {
    const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .44, n = 60;
    g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, rr = R * (1 + (r() - .5) * .08 + Math.sin(a * 5 + r()) * .02); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) } g.closePath();
    g.fillStyle = rad(g, cx - R * .3, cy - R * .35, R * .05, R * 1.3, [[0, shade(c, .35)], [.45, c], [1, shade(c, -.5)]]); g.fill();
    g.fillStyle = rad(g, cx, cy, R * .55, R * .78, [[0, rgba(shade(c, -.4), .5)], [.5, rgba(shade(c, .3), .35)], [1, rgba(shade(c, -.3), 0)]]); g.beginPath(); g.arc(cx, cy, R * .78, 0, TAU); g.fill();
    g.fillStyle = rad(g, cx + R * .1, cy + R * .1, 0, R * .66, [[0, shade(c, -.12)], [1, shade(c, -.28)]]); g.beginPath(); g.arc(cx, cy, R * .64, 0, TAU); g.fill();
    /* the stamped emblem: a raised shape, lit from the top left */
    const e = emb || EMB[r() * EMB.length | 0], hi = shade(c, .45), lo = shade(c, -.55);
    const shape = (dx, dy, col) => { g.save(); g.translate(cx + dx, cy + dy); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = R * .05; g.lineCap = 'round'; const s = R * .44;
      if (e === 'crescent') { g.beginPath(); g.arc(0, 0, s, 0, TAU); g.arc(s * .38, -s * .12, s * .82, 0, TAU, true); g.fill('evenodd'); star(g, s * .45, -s * .1, s * .22, 5) }
      else if (e === 'star8') { star(g, 0, 0, s, 8, .5) }
      else if (e === 'heart') { g.beginPath(); g.moveTo(0, s * .8); g.bezierCurveTo(-s * 1.3, -s * .1, -s * .5, -s * 1.1, 0, -s * .35); g.bezierCurveTo(s * .5, -s * 1.1, s * 1.3, -s * .1, 0, s * .8); g.fill() }
      else if (e === 'rose') { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0, s * (1 - k * .24), k * 1.3, k * 1.3 + 4.6); g.stroke() } }
      else if (e === 'leaf') { g.beginPath(); g.moveTo(0, s); g.quadraticCurveTo(s, 0, 0, -s); g.quadraticCurveTo(-s, 0, 0, s); g.fill(); }
      else if (e === 'letter') { g.font = `${s * 1.6}px 'Great Vibes','Alex Brush',cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABCDEFGHIJKLMNOPRSTWYZ'[r() * 22 | 0], 0, s * .1) }
      else if (e === 'knot') { for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2); g.beginPath(); g.ellipse(0, -s * .45, s * .28, s * .5, 0, 0, TAU); g.stroke(); g.restore() } }
      else { for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * TAU / 6); g.beginPath(); g.ellipse(0, -s * .5, s * .22, s * .45, 0, 0, TAU); g.fill(); g.restore() } }
      g.restore() };
    shape(-R * .03, -R * .03, rgba(hi, .55)); shape(R * .03, R * .03, rgba(lo, .6)); shape(0, 0, shade(c, -.15));
    g.fillStyle = rad(g, cx - R * .35, cy - R * .4, 0, R * .35, [[0, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
  }
  function star(g, x, y, R, n, inner = .45) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, rr = i % 2 ? R * inner : R; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) } g.closePath(); g.fill() }

  /* ---------- ropes and cords ---------- */
  function ropeAlong(g, P, w, c, plies = 3, r) { /* a twisted rope along a path of points */
    const pts = []; for (let i = 0; i < P.length; i++) pts.push(P[i]);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = shade(c, -.45); g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
    let acc = 0; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0);
      for (let s = 0; s < d; s += w * .22) { const k = (acc + s) / (w * .9); for (let p = 0; p < plies; p++) { const ph = (k + p / plies) % 1, x = x0 + Math.cos(a) * s, y = y0 + Math.sin(a) * s, off = (ph - .5) * w * .8;
        g.save(); g.translate(x + Math.cos(a + Math.PI / 2) * off, y + Math.sin(a + Math.PI / 2) * off); g.rotate(a + .9); g.fillStyle = rad(g, -w * .05, -w * .05, 0, w * .3, [[0, shade(c, .3)], [1, shade(c, -.25)]]); g.beginPath(); g.ellipse(0, 0, w * .32, w * .16, 0, 0, TAU); g.fill(); g.restore() } }
      acc += d }
    if (r) { g.strokeStyle = rgba(shade(c, .2), .5); g.lineWidth = .7; for (let i = 0; i < pts.length * 3; i++) { const p = pts[r() * pts.length | 0]; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + (r() - .5) * w * 1.6, p[1] + (r() - .5) * w * 1.6); g.stroke() } }
  }
  const path = (n, f) => { const a = []; for (let i = 0; i <= n; i++) a.push(f(i / n)); return a };
  function ropeLine(g, W, H, r, c) { ropeAlong(g, path(40, t => [W * (.02 + t * .96), H / 2 + Math.sin(t * 6 + r() * 6) * H * .08]), H * .38, c, 3, r) }
  function twine(g, W, H, r, c) { ropeAlong(g, path(40, t => [W * (.02 + t * .96), H / 2 + Math.sin(t * 4 + r() * 6) * H * .12]), H * .22, c, 2, r) }
  function ropeBow(g, W, H, r, c) { const cx = W / 2, cy = H * .42, w = Math.min(W, H) * .06;
    ropeAlong(g, path(40, t => { const a = t * TAU; return [cx - W * .22 + Math.cos(a) * W * .2, cy + Math.sin(a) * H * .16] }), w, c, 3, r);
    ropeAlong(g, path(40, t => { const a = t * TAU; return [cx + W * .22 - Math.cos(a) * W * .2, cy + Math.sin(a) * H * .16] }), w, c, 3, r);
    ropeAlong(g, path(20, t => [cx - t * W * .2, cy + t * H * .52]), w, c, 3, r); ropeAlong(g, path(20, t => [cx + t * W * .22, cy + t * H * .5]), w, c, 3, r);
    dot(g, cx, cy, w * 1.1, shade(c, -.1)) }
  function tassel(g, W, H, r, c) { const cx = W / 2; ropeAlong(g, path(20, t => [cx + Math.sin(t * 3) * W * .05, t * H * .4]), W * .08, c, 3, r);
    g.fillStyle = rad(g, cx, H * .44, 0, W * .2, [[0, shade(c, .3)], [1, shade(c, -.3)]]); g.beginPath(); g.ellipse(cx, H * .44, W * .16, H * .06, 0, 0, TAU); g.fill();
    for (let i = 0; i < 60; i++) { const x = cx + (r() - .5) * W * .32, l = H * (.4 + r() * .1); g.strokeStyle = shade(c, (r() - .5) * .5); g.lineWidth = W * .012; g.beginPath(); g.moveTo(cx + (x - cx) * .3, H * .48); g.quadraticCurveTo(x, H * .7, x + (x - cx) * .2, H * .48 + l); g.stroke() }
    g.fillStyle = shade(c, -.2); g.fillRect(cx - W * .18, H * .52, W * .36, H * .04) }
  function pearls(g, W, H, r, c) { const n = 24; for (let i = 0; i < n; i++) { const t = i / (n - 1), x = W * (.03 + t * .94), y = H * (.25 + Math.sin(t * Math.PI) * .5), rr = Math.min(W / n * .5, H * .12); g.fillStyle = rad(g, x - rr * .3, y - rr * .35, 0, rr * 1.1, [[0, '#ffffff'], [.4, c], [1, shade(c, -.35)]]); g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill() } }

  /* ---------- ribbons ---------- */
  const satin = (g, x0, y0, x1, y1, c) => lin(g, x0, y0, x1, y1, [[0, shade(c, -.35)], [.18, shade(c, .3)], [.32, shade(c, .05)], [.55, c], [.78, shade(c, .2)], [1, shade(c, -.4)]]);
  function ribbonBand(g, W, H, r, c) { g.fillStyle = satin(g, 0, H * .2, 0, H * .8, c); g.fillRect(0, H * .22, W, H * .56);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < W; x += 3) g.fillRect(x, H * .22, 1, H * .56);
    for (let i = 0; i < 3; i++) { const x = W * r(); g.fillStyle = lin(g, x - W * .08, 0, x + W * .08, 0, [[0, 'rgba(0,0,0,0)'], [.5, 'rgba(0,0,0,.12)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(x - W * .08, H * .22, W * .16, H * .56) } }
  function ribbonBow(g, W, H, r, c) { const cx = W / 2, cy = H * .4;
    const loop = s => { g.save(); g.translate(cx, cy); g.scale(s, 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(W * .2, -H * .38, W * .5, -H * .3, W * .44, H * .02); g.bezierCurveTo(W * .4, H * .2, W * .15, H * .12, 0, 0);
      g.fillStyle = satin(g, 0, -H * .3, 0, H * .15, c); g.fill(); g.fillStyle = rad(g, W * .2, -H * .06, 0, W * .2, [[0, 'rgba(0,0,0,.25)'], [1, 'rgba(0,0,0,0)']]); g.fill(); g.restore() };
    const tail = s => { g.save(); g.translate(cx, cy); g.scale(s, 1); g.beginPath(); g.moveTo(-W * .02, 0); g.bezierCurveTo(W * .08, H * .2, W * .12, H * .35, W * .22, H * .58); g.lineTo(W * .14, H * .52); g.lineTo(W * .1, H * .6); g.bezierCurveTo(W * .04, H * .35, W * .02, H * .2, -W * .05, H * .04); g.closePath(); g.fillStyle = satin(g, 0, 0, W * .2, 0, shade(c, -.06)); g.fill(); g.restore() };
    tail(-1); tail(1); loop(-1); loop(1); g.fillStyle = satin(g, cx - W * .06, 0, cx + W * .06, 0, shade(c, .05)); g.beginPath(); g.ellipse(cx, cy, W * .065, H * .09, 0, 0, TAU); g.fill() }
  function ribbonTail(g, W, H, r, c) { g.beginPath(); g.moveTo(W * .02, H * .25); g.bezierCurveTo(W * .3, H * .1, W * .6, H * .6, W * .98, H * .35); g.lineTo(W * .9, H * .5); g.lineTo(W * .97, H * .65); g.bezierCurveTo(W * .6, H * .9, W * .3, H * .4, W * .02, H * .55); g.closePath(); g.fillStyle = satin(g, 0, H * .2, 0, H * .7, c); g.fill() }
  function ribbonCurl(g, W, H, r, c) { g.lineCap = 'round'; for (let k = 0; k < 2; k++) { g.strokeStyle = satin(g, 0, 0, W, H, shade(c, k * -.1)); g.lineWidth = Math.min(W, H) * .05; g.beginPath(); for (let i = 0; i <= 80; i++) { const t = i / 80, a = t * TAU * 2.4 + k; g.lineTo(W * (.1 + t * .8) + Math.cos(a) * W * .08, H * (.15 + t * .7) + Math.sin(a) * H * .08) } g.stroke() } }
  function banner(g, W, H, r, c) { g.fillStyle = satin(g, 0, H * .2, 0, H * .8, shade(c, -.15));
    for (const s of [-1, 1]) { g.beginPath(); const x = s < 0 ? W * .02 : W * .98, xi = s < 0 ? W * .16 : W * .84; g.moveTo(x, H * .35); g.lineTo(xi, H * .35); g.lineTo(xi, H * .8); g.lineTo(x, H * .8); g.lineTo(x + s * -W * .05, H * .575); g.closePath(); g.fill() }
    g.fillStyle = satin(g, 0, H * .15, 0, H * .7, c); g.beginPath(); g.moveTo(W * .12, H * .2); g.quadraticCurveTo(W * .5, H * .08, W * .88, H * .2); g.lineTo(W * .88, H * .66); g.quadraticCurveTo(W * .5, H * .54, W * .12, H * .66); g.closePath(); g.fill() }

  /* ---------- sky and ornaments ---------- */
  function moon(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = W * .36; glow(g, cx, cy, W * .5, c, .45);
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.arc(cx + R * .42, cy - R * .2, R * .86, 0, TAU, true); g.clip('evenodd');
    g.fillStyle = rad(g, cx - R * .4, cy - R * .2, 0, R * 1.2, [[0, '#fffdf2'], [.6, c], [1, shade(c, -.25)]]); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 10; i++) dot(g, cx - R * .6 + r() * R * .7, cy - R * .6 + r() * R * 1.2, R * (.03 + r() * .06), rgba(shade(c, -.2), .35)); g.restore() }
  function fullMoon(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = W * .36; glow(g, cx, cy, W * .5, c, .45); g.fillStyle = rad(g, cx - R * .2, cy - R * .2, 0, R * 1.1, [[0, '#fffdf4'], [.7, c], [1, shade(c, -.3)]]); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * R * .8; dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * (.03 + r() * .1), rgba(shade(c, -.25), .25)) } }
  function cloud(g, W, H, r, c) { for (let i = 0; i < 22; i++) { const x = W * (.15 + r() * .7), y = H * (.45 + (r() - .5) * .3) - Math.sin((x / W) * Math.PI) * H * .15, rr = H * (.18 + r() * .2);
    g.fillStyle = rad(g, x, y - rr * .3, 0, rr, [[0, rgba(shade(c, .2), .9)], [.6, rgba(c, .6)], [1, rgba(c, 0)]]); g.beginPath(); g.arc(x, y, rr, 0, TAU); g.fill() } }
  function starShape(g, W, H, r, c) { glow(g, W / 2, H / 2, W * .5, c, .35); g.fillStyle = rad(g, W * .45, H * .4, 0, W * .4, [[0, shade(c, .5)], [1, shade(c, -.2)]]); star(g, W / 2, H / 2, W * .4, [4, 5, 6, 8][r() * 4 | 0], .42) }
  function shootingStar(g, W, H, r, c) { g.strokeStyle = lin(g, 0, H, W, 0, [[0, rgba(c, 0)], [1, rgba(c, .9)]]); g.lineWidth = H * .04; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * .05, H * .9); g.lineTo(W * .9, H * .15); g.stroke(); glow(g, W * .9, H * .15, H * .4, c, .8); dot(g, W * .9, H * .15, H * .03, '#fff') }
  function butterfly(g, W, H, r, c, c2) { const cx = W / 2, cy = H / 2;
    for (const s of [-1, 1]) { g.save(); g.translate(cx, cy); g.scale(s, 1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(W * .2, -H * .5, W * .55, -H * .4, W * .42, -H * .02); g.bezierCurveTo(W * .5, H * .3, W * .2, H * .4, 0, H * .05);
      g.fillStyle = rad(g, W * .25, -H * .1, 0, W * .45, [[0, shade(c, .3)], [.7, c], [1, c2 || shade(c, -.6)]]); g.fill(); g.strokeStyle = rgba(c2 || '#201810', .7); g.lineWidth = W * .01; g.stroke();
      dot(g, W * .3, -H * .2, W * .03, rgba('#ffffff', .7)); g.restore() }
    g.fillStyle = '#2a2018'; g.beginPath(); g.ellipse(cx, cy, W * .02, H * .2, 0, 0, TAU); g.fill() }
  function dove(g, W, H, r, c) { const cx = W / 2, cy = H / 2; g.fillStyle = rad(g, cx, cy - H * .1, 0, W * .5, [[0, '#ffffff'], [1, shade(c, -.2)]]);
    g.beginPath(); g.moveTo(W * .1, cy + H * .08); g.quadraticCurveTo(cx, cy + H * .25, W * .85, cy - H * .05); g.lineTo(W * .95, cy - H * .12); g.lineTo(W * .82, cy - H * .12); g.quadraticCurveTo(cx, cy, W * .1, cy + H * .08); g.fill();
    g.beginPath(); g.moveTo(cx - W * .05, cy + H * .02); g.bezierCurveTo(cx - W * .2, cy - H * .5, cx + W * .1, cy - H * .45, cx + W * .25, cy - H * .4); g.quadraticCurveTo(cx + W * .1, cy - H * .1, cx + W * .1, cy + H * .05); g.fill();
    g.strokeStyle = rgba(shade(c, -.4), .5); g.lineWidth = 1; g.stroke() }
  function feather(g, W, H, r, c) { at(g, W / 2, H * .97, (r() - .5) * .3, 1, () => { stem(g, [[0, 0], [0, -H * .94]], W * .03, shade(c, -.2));
    for (let i = 0; i < 46; i++) { const t = i / 46, y = -H * (.12 + t * .82), w = W * .42 * Math.sin(Math.PI * (.08 + t * .9)); for (const s of [-1, 1]) { g.strokeStyle = rgba(shade(c, (r() - .5) * .2), .8); g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(s * w * .5, y - H * .02, s * w, y - H * .06); g.stroke() } } }) }
  function confetti(g, W, H, r, c, c2) { for (let i = 0; i < 70; i++) at(g, W * r(), H * r(), r() * TAU, 1, () => { const k = [c, c2 || shade(c, .4), '#fff6d8'][r() * 3 | 0], s = W * (.01 + r() * .015); g.fillStyle = lin(g, -s, 0, s, 0, [[0, shade(k, -.3)], [.5, shade(k, .4)], [1, shade(k, -.3)]]); r() < .5 ? g.fillRect(-s, -s * .5, s * 2, s) : (g.beginPath(), g.arc(0, 0, s * .7, 0, TAU), g.fill()) }) }
  function divider(g, W, H, r, c) { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = Math.max(1, H * .04); g.lineCap = 'round'; const cy = H / 2;
    g.beginPath(); g.moveTo(W * .02, cy); g.lineTo(W * .4, cy); g.moveTo(W * .6, cy); g.lineTo(W * .98, cy); g.stroke();
    const k = r() * 4 | 0; if (k === 0) { g.save(); g.translate(W / 2, cy); g.rotate(Math.PI / 4); g.fillRect(-H * .18, -H * .18, H * .36, H * .36); g.restore() }
    else if (k === 1) star(g, W / 2, cy, H * .3, 8, .5); else if (k === 2) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2, cy); g.bezierCurveTo(W / 2 + s * W * .05, cy - H * .5, W / 2 + s * W * .1, cy + H * .4, W / 2 + s * W * .1, cy); g.stroke() } dot(g, W / 2, cy, H * .1, c) }
    else { for (let i = -2; i <= 2; i++) dot(g, W / 2 + i * H * .25, cy, H * (.08 - Math.abs(i) * .02), c) } }
  function corner(g, W, H, r, c) { g.strokeStyle = c; g.lineWidth = Math.max(1, W * .012); g.lineCap = 'round';
    g.beginPath(); g.moveTo(W * .04, H * .96); g.lineTo(W * .04, H * .04); g.lineTo(W * .96, H * .04); g.stroke();
    for (let i = 0; i < 3; i++) { const s = .2 + i * .14; g.beginPath(); g.moveTo(W * .04, H * s); g.bezierCurveTo(W * (s * .8), H * s, W * s, H * (s * .8), W * s, H * .04); g.stroke() }
    star(g, W * .14, H * .14, W * .07, 8, .5); g.fillStyle = c; g.fill() }
  function archFrame(g, W, H, r, c) { g.strokeStyle = c; g.lineWidth = Math.max(1, W * .01); for (let k = 0; k < 2; k++) { const m = W * (.04 + k * .04); g.beginPath(); g.moveTo(m, H - m); g.lineTo(m, H * .42); g.bezierCurveTo(m, H * .12, W / 2 - W * .1, H * .08, W / 2, m); g.bezierCurveTo(W / 2 + W * .1, H * .08, W - m, H * .12, W - m, H * .42); g.lineTo(W - m, H - m); g.closePath(); g.stroke() } }
  function rosette(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = W * .46; g.strokeStyle = c; g.lineWidth = Math.max(1, W * .008);
    for (let k = 0; k < 3; k++) { const n = 8 * (k + 1), rr = R * (1 - k * .3); g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? rr * .7 : rr; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) } g.stroke() }
    for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(cx, cy, R * .5, R * .2, i * Math.PI / 8, 0, TAU); g.stroke() } }
  function mandala(g, W, H, r, c) { const cx = W / 2, cy = H / 2, R = W * .47; g.strokeStyle = c; g.fillStyle = rgba(c, .15); g.lineWidth = Math.max(1, W * .006);
    for (let L = 0; L < 5; L++) { const n = 8 + L * 4, rr = R * (.25 + L * .19); for (let i = 0; i < n; i++) at(g, cx, cy, i * TAU / n, 1, () => { g.beginPath(); g.moveTo(0, -rr * .55); g.quadraticCurveTo(rr * .14, -rr * .8, 0, -rr); g.quadraticCurveTo(-rr * .14, -rr * .8, 0, -rr * .55); g.fill(); g.stroke() }) }
    g.beginPath(); g.arc(cx, cy, R * .12, 0, TAU); g.stroke() }
  function frameOrnate(g, W, H, r, c) { g.strokeStyle = c; g.lineWidth = Math.max(1, W * .008); const m = W * .05;
    g.strokeRect(m, m, W - m * 2, H - m * 2); g.strokeRect(m * 1.6, m * 1.6, W - m * 3.2, H - m * 3.2);
    for (const [x, y, a] of [[m, m, 0], [W - m, m, Math.PI / 2], [W - m, H - m, Math.PI], [m, H - m, -Math.PI / 2]]) at(g, x, y, a, 1, () => { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(W * .06, W * .06, W * (.03 + i * .02), Math.PI, Math.PI * 1.5); g.stroke() } g.fillStyle = c; star(g, 0, 0, W * .03, 8, .5) }) }
  function geoTile(g, W, H, r, c) { const s = W / 4; g.strokeStyle = c; g.lineWidth = Math.max(1, W * .006); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = i * Math.PI / 8, q = i % 2 ? s * .3 : s * .48; g.lineTo(x * s + s / 2 + Math.cos(a) * q, y * s + s / 2 + Math.sin(a) * q) } g.stroke() } }

  /* ---------- the families ---------- */
  /* [id, name, category, height/width, variants, colours [[c, c2]...], shadow, draw] */
  const T = {
    rose: ['#b3243a', '#e8a0a8', '#f3d3d0', '#fbf3ea', '#e9c46a', '#7a1e30', '#f4b6c2', '#d87093', '#c98f8a', '#f7c59f', '#c9a0dc', '#fefefe', '#e2725b', '#8e2b4f'],
    soft: ['#f6d7dc', '#fbf3ea', '#f3c1c6', '#e8b4c8', '#fff4e0', '#f2d0a9', '#e6c3e8', '#d9e4f5', '#f8e1b5', '#ffd1dc', '#f5e6e8', '#ffffff'],
    bright: ['#f2b705', '#e85d04', '#d00000', '#c9184a', '#ff8fab', '#ffffff', '#7b2cbf', '#f48c06', '#fdf0d5', '#a4133c', '#ffb703', '#e5383b'],
    green: ['#5f7d49', '#7a9a7e', '#4b6b3c', '#8aa38a', '#3f5e3a', '#6f8f5b', '#9bb59a', '#2f4d33', '#a8b89a', '#566e4a', '#b5c99a', '#4a6151'],
    warm: ['#ffcf73', '#ffd9a0', '#ffe8b0', '#fff1c4', '#ffbf69', '#ffc8a8', '#fde2a6', '#ffe7c2', '#f8d38a', '#fff8dc', '#ffd27a', '#f7c873'],
    cool: ['#cfe2ff', '#e0f0ff', '#d9d7ff', '#fff6d8', '#ffe8f0', '#c8f0e8', '#ffffff', '#b8d8ff', '#e8dcff', '#f0f4ff'],
    wax: ['#8e1b1b', '#6b0f1a', '#b5323a', '#c9a24f', '#1c2a4a', '#2f4d33', '#1f1b18', '#f1ece2', '#e7cfc8', '#5c3a6b', '#b06d2c', '#8a9a8a', '#3a5a7a', '#a07a3c'],
    cord: ['#b89a6a', '#9c7a4a', '#c9a24f', '#e8dcc6', '#7a5a3a', '#d6c3a5', '#8b6b4a', '#f1e7d4', '#5a4630', '#c7b08a', '#a33b3b', '#2f3b2c'],
    ribbon: ['#c9958f', '#e7cfc8', '#7e1d1b', '#5e6e55', '#b9c4b3', '#d9b872', '#1c2a4a', '#f3ece0', '#a07a3c', '#d4a5a5', '#8fa58a', '#c4b5d9', '#2a2730', '#e9dccd'],
    metal: ['#c9a24f', '#b8893f', '#d9b872', '#a07a3c', '#c0c0c0', '#e6c3b4', '#8a6a3a', '#f1d99a', '#9b625d', '#3b2a20', '#5e6e55', '#ffffff'],
    sky: ['#fff4d6', '#f5efe3', '#ffe9b0', '#e6ecff', '#f8e7c9', '#ffffff', '#fdf3e1', '#eadfff'],
    cloud: ['#ffffff', '#f5efe3', '#e8e4f0', '#fbe4e0', '#e3ecf5', '#f4e7d4', '#dfe7ea', '#ffe9e0'],
    wing: ['#e9c46a', '#f4a261', '#90be6d', '#277da1', '#c9a0dc', '#f28482', '#ffffff', '#3d5a80', '#b56576', '#ffd166'],
  };
  const C = k => T[k].map(c => [c]);
  const pair = (k, c2) => T[k].map(c => [c, c2]);
  const FAM = [
    ['rose', 'Rose', 'Flowers', 1, 28, C('rose'), 1, rose], ['peony', 'Peony', 'Flowers', 1, 26, C('soft').concat(C('rose')), 1, peony],
    ['ranun', 'Ranunculus', 'Flowers', 1, 24, C('rose'), 1, ranunculus], ['daisy', 'Daisy', 'Flowers', 1, 20, [['#ffffff', '#e0a100'], ['#fbf3ea', '#d99a00'], ['#f6d7dc', '#e0a100'], ['#e6c3e8', '#d9a000'], ['#ffd1dc', '#e8b100'], ['#fff4e0', '#c98a00']], 1, daisy],
    ['sunflower', 'Sunflower', 'Flowers', 1, 14, [['#f2b705'], ['#ffb703'], ['#e85d04'], ['#f8d38a'], ['#e9c46a']], 1, sunflower], ['blossom', 'Cherry blossom', 'Flowers', 1, 24, C('soft'), 1, blossom],
    ['hibiscus', 'Hibiscus', 'Flowers', 1, 20, C('bright'), 1, hibiscus], ['lotus', 'Lotus', 'Flowers', 1, 20, C('soft').concat(C('rose')), 1, lotus],
    ['tulip', 'Tulip', 'Flowers', 1.8, 22, C('bright').concat(C('soft')), 1, tulip], ['lily', 'Lily', 'Flowers', 1, 22, C('soft').concat(C('bright')), 1, lily],
    ['orchid', 'Orchid', 'Flowers', 1, 22, [['#ffffff'], ['#e6c3e8'], ['#c9a0dc'], ['#f4b6c2'], ['#8e2b4f'], ['#fff4e0'], ['#d87093']], 1, orchid],
    ['anemone', 'Anemone', 'Flowers', 1, 20, [['#ffffff'], ['#fbf3ea'], ['#c9184a'], ['#7b2cbf'], ['#e8b4c8'], ['#d00000']], 1, anemone],
    ['dahlia', 'Dahlia', 'Flowers', 1, 24, C('bright').concat(C('rose')), 1, dahlia], ['poppy', 'Poppy', 'Flowers', 1, 18, [['#d00000'], ['#e85d04'], ['#ffffff'], ['#f4a261'], ['#c9184a'], ['#ffb703']], 1, poppy],
    ['carnation', 'Carnation', 'Flowers', 1, 22, C('rose'), 1, carnation], ['marigold', 'Marigold', 'Flowers', 1, 16, [['#f48c06'], ['#ffb703'], ['#e85d04'], ['#f2b705'], ['#dc2f02']], 1, marigold],
    ['magnolia', 'Magnolia', 'Flowers', 1.2, 18, C('soft'), 1, magnolia], ['camellia', 'Camellia', 'Flowers', 1, 22, C('rose'), 1, camellia],
    ['jasmine', 'Jasmine sprig', 'Flowers', 1, 18, [['#ffffff'], ['#fbf3ea'], ['#fff4e0'], ['#f6d7dc']], 1, jasmineSprig], ['lavender', 'Lavender', 'Flowers', 2.2, 16, [['#9b7fc7'], ['#b39ddb'], ['#7e57c2'], ['#c5b3e6'], ['#8a6fb5']], 1, lavender],
    ['gyps', "Baby's breath", 'Flowers', 1.2, 14, [['#ffffff'], ['#fbf3ea'], ['#f6d7dc'], ['#e6c3e8']], 1, babysBreath], ['petal', 'Petal', 'Flowers', 1.5, 26, C('rose').concat(C('soft')), 1, petalLoose],
    ['bud', 'Rosebud', 'Flowers', 2.4, 18, C('rose'), 1, bud],
    ['leaf', 'Leaf', 'Greenery', 1.8, 24, C('green'), 1, leafSingle], ['euca', 'Eucalyptus', 'Greenery', 2.6, 22, C('green').concat([['#9fb3a8'], ['#b5c4b8'], ['#8aa39b']]), 1, eucalyptus],
    ['olive', 'Olive branch', 'Greenery', 1, 18, pair('green', '#3b4a2a'), 1, olive], ['fern', 'Fern', 'Greenery', 2, 20, C('green'), 1, fern],
    ['monstera', 'Monstera', 'Greenery', 1.2, 16, C('green'), 1, monstera], ['palmleaf', 'Palm frond', 'Greenery', 1.6, 18, C('green'), 1, palmFrond],
    ['ivy', 'Ivy vine', 'Greenery', .5, 18, C('green'), 1, ivy], ['willow', 'Willow', 'Greenery', 1.4, 14, C('green'), 1, willow],
    ['rosemary', 'Rosemary', 'Greenery', 2.6, 14, C('green'), 1, rosemary], ['ruscus', 'Ruscus', 'Greenery', 2.2, 16, C('green'), 1, ruscus],
    ['grass', 'Grass', 'Greenery', .8, 14, C('green'), 1, grass], ['succulent', 'Succulent', 'Greenery', 1, 16, C('green'), 1, succulent], ['palm', 'Date palm', 'Greenery', 1.4, 12, C('green'), 1, palmTree],
    ['spray', 'Corner spray', 'Arrangements', 1, 28, pair('rose', '#d9c7b0'), 1, arrangement('spray')], ['bouquet', 'Bouquet', 'Arrangements', 1.2, 28, pair('rose', '#efe3d1'), 1, arrangement('bouquet')],
    ['garland', 'Garland', 'Arrangements', .45, 26, C('rose').concat(C('soft')), 1, arrangement('garland')], ['wreath', 'Wreath', 'Arrangements', 1, 26, C('rose').concat(C('soft')), 1, arrangement('wreath')],
    ['fcorner', 'Floral corner', 'Arrangements', 1, 24, C('rose').concat(C('soft')), 1, arrangement('corner')], ['farch', 'Flower arch', 'Arrangements', 1.2, 22, C('rose').concat(C('soft')), 1, arrangement('arch')],
    ['scatter', 'Petal scatter', 'Arrangements', .8, 20, C('rose').concat(C('soft')), 0, arrangement('scatter')],
    ['orb', 'Glow', 'Lights', 1, 20, C('warm').concat(C('cool')), 0, orb], ['bokeh', 'Bokeh', 'Lights', .8, 22, C('warm').concat(C('cool')), 0, bokeh],
    ['sparkle', 'Sparkle', 'Lights', 1, 22, C('warm').concat(C('cool')), 0, sparkle], ['fairy', 'Fairy lights', 'Lights', .4, 22, C('warm').concat(C('cool')), 0, fairy],
    ['rays', 'Light rays', 'Lights', 1, 16, C('warm').concat(C('cool')), 0, rays], ['flame', 'Candle flame', 'Lights', 1.8, 14, C('warm'), 0, flame],
    ['fireflies', 'Fireflies', 'Lights', .8, 16, C('warm').concat(C('cool')), 0, fireflies], ['flare', 'Lens flare', 'Lights', .5, 16, C('warm').concat(C('cool')), 0, flare],
    ['stars', 'Starfield', 'Lights', .8, 16, C('cool').concat(C('warm')), 0, stars],
    ['lantern', 'Moroccan lantern', 'Lamps', 1.6, 26, T.warm.map((c, i) => [c, T.metal[i % T.metal.length]]), 1, lantern], ['pendant', 'Pendant lamp', 'Lamps', 1.2, 20, T.warm.map((c, i) => [c, ['#2f2a24', '#c9a24f', '#5e6e55', '#1c2a4a', '#f1ece2'][i % 5]]), 1, pendant],
    ['diya', 'Diya', 'Lamps', 1, 18, T.warm.map((c, i) => [c, ['#b0552c', '#8a3a1c', '#c9a24f', '#d97a3a'][i % 4]]), 1, diya], ['candle', 'Candle', 'Lamps', 2.2, 22, T.warm.map((c, i) => [c, ['#f4ede0', '#ffffff', '#e7cfc8', '#d6dccb', '#f2e1b5', '#c9958f'][i % 6]]), 1, candle],
    ['chandelier', 'Chandelier', 'Lamps', 1, 16, T.warm.map((c, i) => [c, ['#c9a24f', '#c0c0c0', '#a07a3c'][i % 3]]), 1, chandelier], ['lanterns', 'Lantern string', 'Lamps', .5, 16, T.warm.map((c, i) => [c, T.metal[i % 6]]), 1, lanternString],
    ['paperlamp', 'Paper lantern', 'Lamps', 1.3, 18, C('warm').concat([['#e85d04'], ['#c9184a'], ['#ffffff']]), 1, paperLantern],
    ...EMB.map(e => ['seal-' + e, 'Wax seal · ' + ({ crescent: 'crescent', star8: 'star', rose: 'rose', heart: 'heart', leaf: 'leaf', letter: 'initial', knot: 'knot', flower: 'flower' })[e], 'Seals', 1, 14, C('wax'), 1, (g, W, H, r, c, c2) => seal(g, W, H, r, c, c2, e)]),
    ['rope', 'Twisted rope', 'Ropes & cords', .12, 14, C('cord'), 1, ropeLine], ['twine', 'Jute twine', 'Ropes & cords', .08, 14, C('cord'), 1, twine],
    ['ropebow', 'Rope bow', 'Ropes & cords', 1, 14, C('cord'), 1, ropeBow], ['tassel', 'Tassel', 'Ropes & cords', 2, 16, C('cord').concat(C('ribbon')), 1, tassel],
    ['pearls', 'Pearl string', 'Ropes & cords', .3, 12, [['#fbf6ee'], ['#f1e4d8'], ['#ffffff'], ['#f3dde0'], ['#e8e0d0'], ['#d9cfe6']], 1, pearls],
    ['band', 'Satin ribbon', 'Ribbons', .12, 16, C('ribbon'), 1, ribbonBand], ['bow', 'Ribbon bow', 'Ribbons', .8, 20, C('ribbon'), 1, ribbonBow],
    ['tail', 'Ribbon tail', 'Ribbons', .4, 16, C('ribbon'), 1, ribbonTail], ['curl', 'Curled ribbon', 'Ribbons', 1, 14, C('ribbon'), 1, ribbonCurl], ['banner', 'Ribbon banner', 'Ribbons', .3, 16, C('ribbon'), 1, banner],
    ['moon', 'Crescent moon', 'Sky', 1, 12, C('sky'), 0, moon], ['fullmoon', 'Full moon', 'Sky', 1, 10, C('sky'), 0, fullMoon], ['cloud', 'Cloud', 'Sky', .5, 20, C('cloud'), 0, cloud],
    ['star', 'Star', 'Sky', 1, 18, C('metal').concat(C('sky')), 0, starShape], ['shoot', 'Shooting star', 'Sky', .6, 10, C('sky'), 0, shootingStar],
    ['butterfly', 'Butterfly', 'Nature', .8, 20, C('wing'), 1, butterfly], ['dove', 'Dove', 'Nature', .7, 10, C('cloud'), 1, dove], ['feather', 'Feather', 'Nature', 2.4, 14, C('cloud').concat(C('metal')), 1, feather],
    ['confetti', 'Gold confetti', 'Nature', .8, 16, C('metal'), 0, confetti],
    ['divider', 'Divider', 'Ornaments', .12, 20, C('metal'), 0, divider], ['corner', 'Corner flourish', 'Ornaments', 1, 16, C('metal'), 0, corner], ['archline', 'Arch outline', 'Ornaments', 1.4, 14, C('metal'), 0, archFrame],
    ['rosette', 'Rosette', 'Ornaments', 1, 16, C('metal'), 0, rosette], ['mandala', 'Mandala', 'Ornaments', 1, 16, C('metal'), 0, mandala], ['oframe', 'Ornate frame', 'Ornaments', 1.36, 14, C('metal'), 0, frameOrnate],
    ['geotile', 'Geometric tile', 'Ornaments', 1, 12, C('metal'), 0, geoTile],
  ].map(f => ({ id: f[0], name: f[1], cat: f[2], ar: f[3], n: f[4], cols: f[5], sh: !!f[6], draw: f[7] }));
  const BY = Object.fromEntries(FAM.map(f => [f.id, f]));
  const CATS = [...new Set(FAM.map(f => f.cat))];
  const parse = gid => { const m = /^([a-z0-9-]+)\.(\d+)$/.exec(gid || ''); if (!m || !BY[m[1]]) return null; const f = BY[m[1]], v = Math.min(+m[2], f.n - 1); return { f, v, col: f.cols[v % f.cols.length] } };
  const list = () => { const a = []; for (const f of FAM) for (let v = 0; v < f.n; v++) a.push(f.id + '.' + v); return a };
  /* a drawn element: its canvas at px wide (cached) */
  const CACHE = new Map();
  function sprite(gid, c, c2, px = 256) {
    const p = parse(gid); if (!p) return null;
    px = Math.max(24, Math.min(1400, Math.round(px / 32) * 32));
    const col = c || p.col[0], col2 = c2 || p.col[1], key = gid + '|' + col + '|' + (col2 || '') + '|' + px;
    if (CACHE.has(key)) return CACHE.get(key);
    const W = px, H = Math.round(px * p.f.ar), m = .06, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d');
    t.translate(W * m, H * m); t.scale(1 - m * 2, 1 - m * 2);
    try { p.f.draw(t, W, H, rng(p.v * 7919 + p.f.id.length * 131 + 17), col, col2) } catch (e) { console.warn(e) }
    const g = cv.getContext('2d');
    if (p.f.sh) { g.save(); g.shadowColor = 'rgba(30,20,10,.32)'; g.shadowBlur = Math.max(2, W * .025); g.shadowOffsetY = Math.max(1, W * .015); g.drawImage(tmp, 0, 0); g.restore() } else g.drawImage(tmp, 0, 0);
    if (CACHE.size > 600) CACHE.delete(CACHE.keys().next().value);
    CACHE.set(key, cv); return cv;
  }
  window.OWNEL = { FAM, BY, CATS, list, parse, sprite, shade, mix, rgba, lum, rng, hx, toHex };
})();
