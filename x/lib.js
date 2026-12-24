/* Shared drawing helpers for the x/ designs: seeded noise, cached textures (paper, marble, wood, cloth),
   light, grain and dust. Every texture is made once per screen size (api.CACHE is cleared on resize). */
export const TAU = Math.PI * 2;
export const rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
export const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const rgba = (h, a = 1) => { const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; };
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* value noise with smooth interpolation, and fractal sums of it */
export function noise(seed = 1) {
  const r = rng(seed), P = new Uint8Array(512), V = new Float32Array(256);
  for (let i = 0; i < 256; i++) { P[i] = i; V[i] = r(); }
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const f = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
    const a = V[P[P[X] + Y]], b = V[P[P[X + 1] + Y]], c = V[P[P[X] + Y + 1]], d = V[P[P[X + 1] + Y + 1]], u = f(xf), v = f(yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
export function fbm(n, x, y, oct = 5, lac = 2, gain = .5) { let s = 0, a = .5, f = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * n(x * f, y * f); t += a; f *= lac; a *= gain; } return s / t; }

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, c.getContext('2d')]; }
export const cached = (api, key, fn) => api.CACHE['x:' + key] || (api.CACHE['x:' + key] = fn());

/* a texture made pixel by pixel: fn(x, y) in 0..1 returns [r, g, b, a?] */
export function field(w, h, fn) {
  const [c, g] = canvas(w, h), im = g.createImageData(c.width, c.height), d = im.data;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const p = fn(x / c.width, y / c.height, x, y), i = (y * c.width + x) * 4;
    d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] == null ? 255 : p[3];
  }
  g.putImageData(im, 0, 0); return c;
}
/* the low-resolution size for a full-screen texture (sharp enough once smoothed, quick on phones) */
/* a function of x, y in 0..1 made to repeat without a seam (blends the four wrapped copies) */
export const seamless = f => (x, y) => f(x, y) * (1 - x) * (1 - y) + f(x - 1, y) * x * (1 - y) + f(x, y - 1) * (1 - x) * y + f(x - 1, y - 1) * x * y;
export const lowres = (api, k = .5) => [Math.ceil(api.W * k), Math.ceil(api.H * k)];

/* film grain: a noise tile laid over the frame with overlay, shifted every frame */
export function grain(api, amt = .07, t = 0) {
  if (api.lite && amt <= .05) return;   /* phones: a grain this faint cannot be seen, but costs a full-screen pass every frame */
  const tile = cached(api, 'grain', () => { const r = rng(7); return field(160, 160, () => { const v = r() * 255; return [v, v, v, 255]; }); });
  const g = api.cx, o = (Math.floor(t * 24) * 37) % 160;
  g.save(); g.globalAlpha = amt; g.globalCompositeOperation = 'overlay';
  const p = g.createPattern(tile, 'repeat'); p.setTransform(new DOMMatrix().translate(o, (o * 3) % 160)); g.fillStyle = p; g.fillRect(0, 0, api.W, api.H); g.restore();
}
export function vignette(api, s = .5, col = '0,0,0', r0 = .35) {
  const g = api.cx, W = api.W, H = api.H, R = Math.hypot(W, H) / 2, v = g.createRadialGradient(W / 2, H / 2, R * r0, W / 2, H / 2, R);
  v.addColorStop(0, `rgba(${col},0)`); v.addColorStop(1, `rgba(${col},${s})`); g.fillStyle = v; g.fillRect(0, 0, W, H);
}
export function glow(g, x, y, r, col, a = 1, op = 'lighter') {
  g.save(); g.globalCompositeOperation = op; const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, rgba(col, a)); q.addColorStop(.4, rgba(col, a * .35)); q.addColorStop(1, rgba(col, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
/* dust in the light: slow drifting specks, bigger and softer when nearer */
export function motes(api, t, n = 60, col = '#fff3d6', seed = 3, a = .5, box) {
  const g = api.cx, r = rng(seed), W = api.W, H = api.H, b = box || { x: 0, y: 0, w: W, h: H };
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const z = .3 + r() * .7, sp = 4 + r() * 9, x = b.x + ((r() * b.w + Math.sin(t * .2 + i) * 18 * z + t * sp * z * .6) % b.w + b.w) % b.w,
      y = b.y + ((r() * b.h - t * sp * .5 * z + Math.cos(t * .15 + i * 2) * 10) % b.h + b.h) % b.h, s = .6 + z * 2.2, tw = .55 + .45 * Math.sin(t * (1 + r()) + i);
    g.fillStyle = rgba(col, a * z * tw); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  g.restore();
}

/* paper: mottled pulp with fibres, as a repeating tile */
export function paperTile(base = '#f4ecdd', seed = 2, fib = .5, size = 384) {
  const n = noise(seed), [R, G, B] = hex(base), r = rng(seed + 9);
  const M = seamless((x, y) => fbm(n, x * 6 + 20, y * 6 + 20, 4)), F = seamless((x, y) => fbm(n, x * 40 + 50, y * 40 + 50, 2));
  const c = field(size, size, (x, y) => {
    const m = (M(x, y) - .5) * 1.6, f = (F(x, y) - .5) * 1.6, k = 1 + m * .07 + f * .05;
    return [R * k, G * k, B * k];
  });
  const g = c.getContext('2d'); g.globalAlpha = .18 * fib;
  for (let i = 0; i < 260 * fib; i++) {
    const x = r() * size, y = r() * size, l = 4 + r() * 16, a = r() * TAU;
    g.strokeStyle = r() < .5 ? 'rgba(120,96,60,.5)' : 'rgba(255,255,255,.7)'; g.lineWidth = .5 + r() * .6;
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + Math.cos(a + .6) * l * .5, y + oy + Math.sin(a + .6) * l * .5, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); g.stroke(); }
  }
  return c;
}
export function fillTile(g, tile, x, y, w, h, ox = 0, oy = 0) { const p = g.createPattern(tile, 'repeat'); p.setTransform(new DOMMatrix().translate(ox, oy)); g.fillStyle = p; g.fillRect(x, y, w, h); }

/* marble: soft cloud with turbulent veins; cols = [base, cloud, vein] */
export function marble(w, h, cols = ['#f3f1ec', '#dcd8d0', '#6f6a63'], seed = 5, scale = 2.2, veins = 1) {
  const n = noise(seed), n2 = noise(seed + 3), A = hex(cols[0]), B = hex(cols[1]), C = hex(cols[2]), as = w / h;
  return field(w, h, (x, y) => {
    const X = x * scale * as, Y = y * scale, cl = fbm(n2, X * 1.4, Y * 1.4, 4), tu = fbm(n, X * 1.6, Y * 1.6, 6);
    const v = Math.abs(Math.sin((X * 1.1 + Y * .7 + tu * 3.2) * Math.PI)), vein = Math.pow(1 - v, 18) * veins, fine = Math.pow(1 - Math.abs(Math.sin((X * 2.6 - Y * 1.9 + tu * 5) * Math.PI)), 40) * .5 * veins;
    const k = smooth(.35, .75, cl) * .55, out = [0, 1, 2].map(i => A[i] + (B[i] - A[i]) * k), vv = Math.min(1, vein * .85 + fine);
    return out.map((c, i) => c + (C[i] - c) * vv);
  });
}
/* wood: long grain with rings and a little figure; cols = [light, dark] */
export function wood(w, h, cols = ['#8a5a32', '#4a2c16'], seed = 11, vertical = false) {
  const n = noise(seed), A = hex(cols[0]), B = hex(cols[1]);
  return field(w, h, (x, y) => {
    const u = vertical ? y : x, v = vertical ? x : y, d = fbm(n, u * 2, v * 24, 4), ring = .5 + .5 * Math.sin((v * 60 + d * 9) * Math.PI), fig = fbm(n, u * 30, v * 90, 2);
    const k = Math.min(1, ring * .55 + fig * .35 + d * .2);
    return A.map((c, i) => c + (B[i] - c) * k);
  });
}
/* woven cloth: warp and weft threads with slub, as a tile; base colour, thread size in px */
export function weave(base = '#efe7d6', size = 256, th = 3, seed = 4) {
  const n = noise(seed), [R, G, B] = hex(base), SU = seamless((x, y) => fbm(n, x * size * .02 + 9, y * size * .3 + 9, 3)), SA = seamless((x, y) => fbm(n, x * size * .3 + 31, y * size * .02 + 31, 3));
  return field(size, size, (x, y, px, py) => {
    const wx = (px % (th * 2)) < th, wy = (py % (th * 2)) < th, up = wx !== wy, t = up ? (px % th) / th : (py % th) / th, sh = Math.sin(t * Math.PI);
    const sl = up ? SU(x, y) : SA(x, y), k = .86 + sh * .16 + (sl - .5) * .1 - (up ? 0 : .03);
    return [R * k, G * k, B * k];
  });
}
/* a soft shadow under a shape drawn by fn(g) */
export function shadow(g, fn, blur = 18, oy = 8, a = .35, col = '0,0,0') { g.save(); g.shadowColor = `rgba(${col},${a})`; g.shadowBlur = blur; g.shadowOffsetY = oy; fn(g); g.restore(); }
export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
/* where the timeline is: raw time, the current part and how far into it */
export function at(api, u) { const raw = u + 2.8, S = api.segs; let s = S[0]; for (const x of S) if (raw >= x.a) s = x; const end = S[S.length - 1]; return { raw, k: s.k, f: Math.min(1, (raw - s.a) / s.n), P: Math.min(1, raw / (end.a + end.n)), s }; }
/* how far the named part has come (0 before it, 1 after it) */
export function prog(api, u, k, d = 0, len) { const s = api.seg(k); if (!s) return 1; return Math.min(1, Math.max(0, (u + 2.8 - s.a - d) / (len || s.n))); }

/* CSS helpers for cards: a paper grain as a background image, and a torn (deckled) edge as a clip-path */
export const grainCSS = (op = .22, f = .9) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35 0 0 0 0 .28 0 0 0 0 .2 0 0 0 ${op} 0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>`).replace(/%2523/g, '%23')}")`;
export function deckle(seed = 3, n = 46, a = .9) { const r = rng(seed), P = [], e = () => (r() * a).toFixed(2);
  for (let i = 0; i <= n; i++) P.push(`${(i / n * 100).toFixed(2)}% ${e()}%`); for (let i = 0; i <= n; i++) P.push(`${(100 - +e()).toFixed(2)}% ${(i / n * 100).toFixed(2)}%`);
  for (let i = n; i >= 0; i--) P.push(`${(i / n * 100).toFixed(2)}% ${(100 - +e()).toFixed(2)}%`); for (let i = n; i >= 0; i--) P.push(`${e()}% ${(i / n * 100).toFixed(2)}%`);
  return `polygon(${P.join(',')})`; }
