/* The card studio (make-your-own-studio.html) and the invitation (x/looks/x-own.js) share this file for designs made in
   the studio (cfg.own.v === 2). It holds the paper styles, the backgrounds, the animation library, the keyframes and the
   playback, and keeps a design to what the studio makes (clean). Elements are drawn by x/own-els.js.

   A v2 design: { v:2, bx:{background}, pp:{paper}, shape, ink, acc, fn, ft, sm, items:[...] }
   Item (positions in card widths from the card's top-left corner, like v1):
     l layer c|i|b, k kind (g drawn element, e photo element, p pack picture, t text, r ribbon, m Inshallah, o divider),
     x y w r o f z, g (drawn element id), c c2 (colours), t ff fs al b it up ls lh fx (text),
     t0 t1 (shown from/to, 0..1 of the scroll), ai ad (in animation, length), ao od (out animation, length), al (loop),
     sm (slow motion 0..1), kf [[p, x, y, w, r, o, ease], ...] keyframes on the scroll. */
(function () {
  const EL = () => window.OWNEL, TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hx = h => { const n = parseInt(String(h).slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] };
  const lum = h => { const [r, g, b] = hx(h); return (r * .299 + g * .587 + b * .114) / 255 };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

  /* ---------- noise ---------- */
  function noise2(seed) {
    const P = new Uint16Array(512), r = rng(seed); for (let i = 0; i < 256; i++) P[i] = i;
    for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0;[P[i], P[j]] = [P[j], P[i]] } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const V = new Float32Array(256); for (let i = 0; i < 256; i++) V[i] = r();
    const f = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      const a = V[P[P[X] + Y]], b = V[P[P[X + 1] + Y]], c = V[P[P[X] + Y + 1]], d = V[P[P[X + 1] + Y + 1]];
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v };
    f.fbm = (x, y, o = 4) => { let s = 0, a = .5, k = 1, n = 0; for (let i = 0; i < o; i++) { s += a * f(x * k, y * k); n += a; a *= .5; k *= 2.03 } return s / n };
    return f;
  }
  /* cellular noise: distance to the nearest and second nearest point */
  function cells(seed, n) { /* one jittered point per grid cell; only the 3x3 cells around are searched */
    const G = Math.max(2, Math.round(Math.sqrt(n))), r = rng(seed), J = new Float32Array(G * G * 2); for (let i = 0; i < J.length; i++) J[i] = r();
    return (x, y) => { const fx = x * G, fy = y * G, cx = Math.floor(fx), cy = Math.floor(fy); let d1 = 9, d2 = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = cx + i, gy = cy + j, k = (((gy % G) + G) % G * G + ((gx % G) + G) % G) * 2, dx = gx + J[k] - fx, dy = gy + J[k + 1] - fy, d = dx * dx + dy * dy;
        if (d < d1) { d2 = d1; d1 = d } else if (d < d2) d2 = d }
      return [Math.sqrt(d1) / G, Math.sqrt(d2) / G] } }

  /* ---------- textures: each gives a light map around .5 (l) or a height map (h, shaded as if lit from the top left) ---------- */
  const TEX = [
    ['cotton', 'Cotton rag', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .09 / z, y * .09 / z, 4) - .5) * .5 + (N.fbm(x * .008 / z, y * .008 / z, 3) - .5) * .3)],
    ['smooth', 'Smooth', (w, h, N, z) => L(w, h, (x, y) => .5 + (N(x * .5, y * .5) - .5) * .12 + (N.fbm(x * .006 / z, y * .006 / z, 2) - .5) * .12)],
    ['coldpress', 'Watercolour cold press', (w, h, N, z) => H(w, h, (x, y) => Math.abs(N.fbm(x * .035 / z, y * .035 / z, 4) - .5) * 2), 1.4],
    ['hotpress', 'Hot press', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .2 / z, y * .2 / z, 2) - .5) * .18)],
    ['laid', 'Laid paper', (w, h, N, z) => L(w, h, (x, y) => .5 + Math.sin(y * 1.6 / z) * .06 + (Math.abs(((x / z) % 70) - 35) < 1.2 ? -.12 : 0) + (N.fbm(x * .05, y * .05, 3) - .5) * .25)],
    ['linen', 'Linen', (w, h, N, z) => L(w, h, (x, y) => .5 + Math.sin(x * 1.3 / z + N(x * .05, y * .3) * 3) * .09 * N(x * .3, y * .02) + Math.sin(y * 1.3 / z + N(x * .3, y * .05) * 3) * .09 * N(x * .02, y * .3) + (N.fbm(x * .01, y * .01, 2) - .5) * .2)],
    ['canvas', 'Canvas', (w, h, N, z) => H(w, h, (x, y) => (Math.sin(x * .9 / z) * Math.sin(y * .9 / z) + 1) * .35 + N(x * .4, y * .4) * .3), .9],
    ['felt', 'Felt', fibres({ n: 9000, len: 6, a: .07, mott: .25 })],
    ['handmade', 'Handmade', fibres({ n: 3500, len: 14, a: .09, mott: .35, flecks: 160 })],
    ['kraft', 'Kraft', fibres({ n: 6000, len: 10, a: .1, mott: .25, flecks: 400 })],
    ['recycled', 'Recycled flecks', fibres({ n: 1500, len: 8, a: .06, mott: .2, flecks: 900 })],
    ['washi', 'Washi', fibres({ n: 900, len: 70, a: .1, mott: .4, curve: 1 })],
    ['parchment', 'Parchment', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .006 / z, y * .006 / z, 5) - .5) * .8 + (N.fbm(x * .06, y * .06, 3) - .5) * .15)],
    ['vellum', 'Vellum', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .004 / z, y * .004 / z, 4) - .5) * .35)],
    ['suede', 'Suede', (w, h, N, z) => L(w, h, (x, y) => .5 + (N(x * .9, y * .9) - .5) * .22 + (N.fbm(x * .02 / z, y * .02 / z, 3) - .5) * .3)],
    ['leather', 'Leather grain', (w, h, N, z, r, s) => { const C = cells(s, 420); return H(w, h, (x, y) => { const [a, b] = C(x / w, y / h); return clamp((b - a) * 60) * .8 + N(x * .5, y * .5) * .2 }) }, 1.1],
    ['marble', 'Marble', (w, h, N, z) => L(w, h, (x, y) => { const t = Math.abs(Math.sin((x + y * .6) * .012 / z + N.fbm(x * .006 / z, y * .006 / z, 5) * 9)); return .56 - Math.pow(1 - t, 18) * .5 + (N.fbm(x * .01, y * .01, 3) - .5) * .1 })],
    ['stone', 'Stone', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .02 / z, y * .02 / z, 5) - .5) * .4 + (N(x * .8, y * .8) > .9 ? -.25 : 0) + (N(x * .7 + 50, y * .7) > .93 ? .2 : 0))],
    ['concrete', 'Plaster', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .015 / z, y * .015 / z, 6) - .5) * .5 + (N(x * .6, y * .6) > .94 ? -.3 : 0))],
    ['ribbed', 'Ribbed', (w, h, N, z) => H(w, h, (x, y) => .5 + Math.sin(x * .55 / z) * .5 + N(x * .1, y * .1) * .05), 1],
    ['hammered', 'Hammered', (w, h, N, z, r, s) => { const C = cells(s, 160); return H(w, h, (x, y) => { const [a] = C(x / w, y / h); return a * 9 }) }, 1.2],
    ['crinkled', 'Crinkled', (w, h, N, z, r, s) => { const C = cells(s, 64); return H(w, h, (x, y) => { const [a, b] = C(x / w + N.fbm(x * .01, y * .01) * .03, y / h); return (b - a) * 6 + N.fbm(x * .02, y * .02, 3) * .4 }) }, 1.3],
    ['emb-star', 'Embossed stars', pattern('star8', 1.4)], ['emb-damask', 'Embossed damask', pattern('damask', 1.4)], ['emb-dots', 'Embossed dots', pattern('dots', 1.2)],
    ['emb-lattice', 'Embossed lattice', pattern('lattice', 1.4)], ['emb-floral', 'Embossed floral', pattern('florals', 1.3)], ['quilted', 'Quilted', pattern('diamond', 1.6)],
    ['pinstripe', 'Pinstripe', (w, h, N, z) => L(w, h, (x, y) => .5 + ((x / z) % 18 < 1.2 ? -.18 : 0) + (N.fbm(x * .1, y * .1, 2) - .5) * .15)],
    ['pearl', 'Pearl shimmer', (w, h, N, z) => L(w, h, (x, y) => .5 + (N.fbm(x * .003 / z, y * .003 / z, 3) - .5) * .25 + (N(x * .9, y * .9) - .5) * .06)],
    ['brushed', 'Brushed metal', (w, h, N, z) => L(w, h, (x, y) => .5 + (N(x * .004, y * 1.2) - .5) * .5 + (N(x * .02, y * .3) - .5) * .2)],
    ['glitter', 'Glitter', (w, h, N, z) => L(w, h, (x, y) => .5 + (N(x * .9, y * .9) > .86 ? .6 : 0) * N(x * .3 + 9, y * .3) - (N(x * .9 + 40, y * .9) > .9 ? .2 : 0) + (N.fbm(x * .01, y * .01) - .5) * .1)],
    ['seed', 'Seed paper', fibres({ n: 2500, len: 9, a: .08, mott: .3, flecks: 600, big: 60 })],
    ['aged', 'Aged & stained', (w, h, N, z) => L(w, h, (x, y) => { const s = N.fbm(x * .004 / z, y * .004 / z, 5); return .5 + (N.fbm(x * .05, y * .05, 3) - .5) * .2 - Math.max(0, s - .62) * 1.4 + (s > .64 && s < .66 ? -.12 : 0) })],
    ['photo', 'Deckle cotton (photo)', null],
  ];
  function L(w, h, f) { const a = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = f(x, y); return { l: a } }
  function H(w, h, f) { const a = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) a[y * w + x] = f(x, y); return { h: a } }
  function fibres(o) { return (w, h, N, z, r) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < o.n * (w * h) / 300000; i++) { const x = r() * w, y = r() * h, a = r() * TAU, l = o.len * (.4 + r()) * z; g.strokeStyle = r() < .5 ? `rgba(255,255,255,${o.a})` : `rgba(0,0,0,${o.a})`; g.lineWidth = .6 + r() * .6; g.beginPath(); g.moveTo(x, y);
      if (o.curve) g.quadraticCurveTo(x + Math.cos(a + 1) * l * .5, y + Math.sin(a + 1) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); else g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke() }
    for (let i = 0; i < (o.flecks || 0) * (w * h) / 300000; i++) { g.fillStyle = `rgba(${r() < .7 ? '40,25,10' : '255,250,240'},${.15 + r() * .35})`; g.beginPath(); g.ellipse(r() * w, r() * h, .5 + r() * 1.6, .4 + r() * 1, r() * 3, 0, TAU); g.fill() }
    for (let i = 0; i < (o.big || 0); i++) { g.fillStyle = `rgba(60,40,20,${.2 + r() * .3})`; g.beginPath(); g.ellipse(r() * w, r() * h, 2 + r() * 3, 1 + r() * 2, r() * 3, 0, TAU); g.fill() }
    const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4] / 255 + (N.fbm((i % w) * .006 / z, (i / w | 0) * .006 / z, 3) - .5) * o.mott; return { l: a } } }
  /* embossed: a pattern drawn white on grey, softened, used as height */
  function pattern(p, k) { return (w, h, N, z) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    drawPattern(g, w, h, p, '#000000', '#ffffff', 46 * z, 1, 3); g.filter = 'blur(1.6px)'; g.drawImage(cv, 0, 0); g.filter = 'none';
    const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = d[i * 4] / 255 * .7 + N((i % w) * .3, (i / w | 0) * .3) * .06; return { h: a, k } } }

  /* light map from a height map */
  function shadeH(hm, w, h, k = 1) { const a = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, dx = hm[i] - hm[y * w + Math.max(0, x - 1)], dy = hm[i] - hm[Math.max(0, y - 1) * w + x]; a[i] = .5 + (dx + dy) * 1.6 * k } return a }

  /* the owner's handmade deckle papers (assets/papers/<id>.webp: the paper's own light and texture in grey, with its torn edge as
     transparency; assets/papers/t/ small copies for the pickers). Each keeps its texture in any colour; [id, its own colour]. */
  const HP = [["001d","#f7f5ed"],["001h","#f5f4ed"],["002d","#f2f0e4"],["002h","#f2f0e3"],["003d","#f8f7ef"],["003h","#faf7ef"],["004d","#efebdf"],["004h","#efecdf"],["005d","#f5efe2"],["005h","#f4efe2"],["006d","#f0efe7"],["006h","#f0efe7"],["007d","#f7f2ea"],["007h","#f7f2eb"],["008d","#ebe8db"],["008h","#ece8dc"],["009d","#f4f0ea"],["009h","#f3f0eb"],["010d","#f8f6ee"],["010h","#faf5ee"],["011d","#f0ede0"],["011h","#f0ede0"],["012d","#f7f1e7"],["012h","#f5f1e7"],["013d","#f6f5ed"],["013h","#f5f4ed"],["014d","#f2f0e4"],["014h","#f2f0e3"],["015d","#f9f7ef"],["015h","#faf7ef"],["016d","#efebdf"],["016h","#efecdf"],["017d","#f5efe3"],["017h","#f4efe2"],["018d","#f0efe7"],["018h","#f0efe7"],["019d","#f7f2e9"],["019h","#f7f2eb"],["020d","#ebe8db"],["020h","#ece8dc"],["021d","#f4f0ea"],["021h","#f3f0eb"],["022d","#f9f7ee"],["022h","#faf6ee"],["023d","#f0ece0"],["023h","#f0ede0"],["024d","#f7f1e7"],["024h","#f5f1e7"],["025d","#f7f5ec"],["025h","#f5f4ed"],["026d","#f2f0e4"],["026h","#f2f0e3"],["027d","#f8f7ef"],["027h","#faf7ef"],["028d","#efebdf"],["028h","#efecdf"],["029d","#f5efe3"],["029h","#f4efe2"],["030d","#f0efe7"],["030h","#f0efe7"],["031d","#f7f2ea"],["031h","#f7f2eb"],["032d","#ebe8db"],["032h","#ece8dc"],["033d","#f4f0ea"],["033h","#f3f0eb"],["034d","#f8f7ee"],["034h","#faf5ee"],["035d","#f0ede0"],["035h","#f0ede0"],["036d","#f7f1e7"],["036h","#f5f1e7"],["037d","#f6f5ec"],["037h","#f5f4ed"],["038d","#f2f0e4"],["038h","#f2f0e3"],["039d","#f9f7ef"],["039h","#faf7ef"],["040d","#efebdf"],["040h","#efecdf"],["041d","#f5efe3"],["041h","#f4efe2"],["042d","#f0eee7"],["042h","#f0efe7"],["043d","#f7f2e9"],["043h","#f7f2eb"],["044d","#ebe8db"],["044h","#ece8dc"],["045d","#f4f0ea"],["045h","#f3f0eb"],["046d","#f8f7ee"],["046h","#faf6ee"],["047d","#f0ede0"],["047h","#f0ede0"],["048d","#f7f1e7"],["048h","#f5f1e6"],["049d","#f7f5ec"],["049h","#f5f4ed"],["050d","#f3f0e4"],["050h","#f2f0e3"],["051d","#f8f7ef"],["051h","#faf7ef"],["052d","#efebdf"],["052h","#efecdf"],["053d","#f5efe3"],["053h","#f4efe2"],["054d","#f0efe7"],["054h","#f0efe7"],["055d","#f7f2ea"],["055h","#f7f2eb"],["056d","#ebe8db"],["056h","#ece8dc"],["057d","#f4f0ea"],["057h","#f3f0eb"],["058d","#f8f6ee"],["058h","#faf5ee"],["059d","#f0ece0"],["059h","#f0ede0"],["060d","#f6f1e7"],["060h","#f5f1e7"],["061d","#f6f5ec"],["061h","#f5f4ed"],["062d","#f2f0e4"],["062h","#f2f0e3"],["063d","#f8f7ef"],["063h","#faf7ef"],["064d","#efebdf"],["064h","#efecdf"],["065d","#f5efe2"],["065h","#f4efe2"],["066d","#f0efe7"],["066h","#f0eee7"],["067d","#f7f3ea"],["067h","#f7f2eb"],["068d","#ebe8db"],["068h","#ece8dc"],["069d","#f4f0ea"],["069h","#f3f0eb"],["070d","#f8f6ee"],["070h","#faf5ee"],["071d","#f0ede0"],["071h","#f0ede0"],["072d","#f7f1e7"],["072h","#f5f1e6"],["073d","#f7f5ed"],["073h","#f5f4ed"],["074d","#f2f0e4"],["074h","#f2f0e3"],["075d","#f8f7ef"],["075h","#faf7ef"],["076d","#efebdf"],["076h","#efecdf"],["077d","#f5efe2"],["077h","#f4efe2"],["078d","#f0efe7"],["078h","#f0efe7"],["079d","#f7f2ea"],["079h","#f7f2eb"],["080d","#ebe8db"],["080h","#ece8dc"],["081d","#f4f0ea"],["081h","#f3f0eb"],["082d","#f8f7ee"],["082h","#faf5ee"],["083d","#f0ece0"],["083h","#f0ede0"],["084d","#f6f1e7"],["084h","#f5f1e7"],["085d","#f7f5ed"],["085h","#f5f4ed"],["086d","#f2f0e4"],["086h","#f2f0e3"],["087d","#f9f7ef"],["087h","#faf7ef"],["088d","#efebdf"],["088h","#efecdf"],["089d","#f5efe2"],["089h","#f4efe2"],["090d","#f1efe7"],["090h","#f0efe7"],["091d","#f7f2ea"],["091h","#f6f2ea"],["092d","#ebe8db"],["092h","#ece8dc"],["093d","#f4f0ea"],["093h","#f3f0eb"],["094d","#f8f6ee"],["094h","#faf5ee"],["095d","#f0ede0"],["095h","#f0ede0"],["096d","#f6f1e7"],["096h","#f5f1e7"],["097d","#f7f5ed"],["097h","#f5f4ed"],["098d","#f2f0e4"],["099d","#f9f7ef"],["100d","#efebdf"],["101d","#f5efe3"],["102d","#f0efe7"],["103d","#f7f2ea"],["104d","#ebe8db"],["105d","#f4f0ea"],["106d","#f8f7ee"],["107d","#f0ece0"],["108d","#f7f1e7"],["109d","#f6f5ec"],["110d","#f2f0e4"],["111d","#f8f7ef"],["112d","#efebdf"],["113d","#f5efe3"],["114d","#f0efe7"],["115d","#f7f2ea"],["116d","#ebe8db"],["117d","#f4f0ea"],["118d","#f8f7ee"],["119d","#f0ece0"],["120d","#f6f1e7"]];
  const HPB = Object.fromEntries(HP.map(h => ["hp-" + h[0], h]));
  const hpName = id => { const h = HPB[id]; return h ? (h[0][3] === "d" ? "Deckled " : "Handmade ") + h[0].slice(0, 3) : "" };
  const IMGS = new Map();
  const loadImg = src => IMGS.get(src) || (IMGS.set(src, new Promise(res => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => res(im); im.onerror = () => res(null); im.src = src })), IMGS.get(src));
  /* a paper made from a picture: its own torn edge, texture and light */
  const photoSrc = (t, w) => HPB[t] ? `/assets/papers/${w <= 160 ? 't/' : ''}${HPB[t][0]}.webp` : '/assets/deckle/paper.webp';
  const isPhoto = t => t === 'photo' || !!HPB[t];
  /* papers with an edge of their own are cut, not rounded */
  const edged = pp => !!pp && (isPhoto(pp.t) || (pp.e && pp.e !== 'straight'));

  /* ---------- the paper ---------- */
  const TONES = [['#f7f1e4', 'Ivory'], ['#fdfcf9', 'White'], ['#f3ece0', 'Cream'], ['#efe3cf', 'Champagne'], ['#e6d6bd', 'Sand'], ['#d9c2a0', 'Wheat'], ['#c8a27a', 'Kraft'], ['#a77b55', 'Caramel'],
    ['#f1dcd5', 'Blush'], ['#e7c3bd', 'Rose dust'], ['#d4a5a5', 'Dusty rose'], ['#c98f8a', 'Mauve rose'], ['#b5636b', 'Rosewood'], ['#8e2b3b', 'Burgundy'], ['#6b1622', 'Oxblood'], ['#4e1412', 'Deep wine'],
    ['#f6e2c9', 'Peach'], ['#e9b99a', 'Apricot'], ['#c9764f', 'Terracotta'], ['#d6dccb', 'Sage mist'], ['#b9c4b3', 'Sage'], ['#8fa58a', 'Eucalyptus'], ['#5e6e55', 'Olive'], ['#2f4d33', 'Forest'],
    ['#173d32', 'Emerald'], ['#cde0dc', 'Mint'], ['#7fa9a6', 'Teal'], ['#d9e4f5', 'Powder blue'], ['#9bb3d1', 'Dusk blue'], ['#3a5a7a', 'Slate blue'], ['#1c2a4a', 'Navy'], ['#16203a', 'Midnight'],
    ['#e6dcf0', 'Lilac'], ['#c4b5d9', 'Lavender'], ['#5c3a6b', 'Plum'], ['#e9e6e1', 'Pearl grey'], ['#c9c4bb', 'Stone'], ['#8a857c', 'Taupe'], ['#2a2730', 'Charcoal'], ['#161411', 'Black'],
    ['#e9d9a6', 'Gold'], ['#d8d8d8', 'Silver']];
  const EDGES = [['straight', 'Straight'], ['deckle', 'Deckle'], ['torn', 'Torn'], ['burnt', 'Burnt edge']];
  const PAPER_DEFAULT = { t: 'photo', c: '#f7f1e4', s: 1, z: 1, e: 'deckle', sh: 0, sd: 1 };
  const PCACHE = new Map();
  /* the paper as a canvas, w px wide (card shaped) */
  async function paper(pp, w = 560) {
    pp = Object.assign({}, PAPER_DEFAULT, pp || {}); const key = JSON.stringify(pp) + w; if (PCACHE.has(key)) return PCACHE.get(key);
    const h = Math.round(w * 1106 / 816), tex = TEX.find(t => t[0] === pp.t) || TEX[0], N = noise2(pp.sd * 977 + 3), r = rng(pp.sd * 131 + 7);
    let lm, alpha = null;
    if (isPhoto(pp.t)) { const im = await loadImg(photoSrc(pp.t, w)); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
      lm = new Float32Array(w * h).fill(.5);
      if (im) { g.drawImage(im, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; alpha = new Uint8ClampedArray(w * h); let s = 0, n = 0;
        for (let i = 0; i < w * h; i++) { alpha[i] = d[i * 4 + 3]; lm[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; if (alpha[i] > 200) { s += lm[i]; n++ } }
        s /= n || 1; for (let i = 0; i < w * h; i++) lm[i] = alpha[i] > 8 ? .5 + (lm[i] - s) * 1.4 : .5 } }
    else { const out = tex[2](w, h, N, pp.z || 1, r, pp.sd * 31 + 5); lm = out.l || shadeH(out.h, w, h, (out.k || tex[3] || 1)) }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data;
    const [br, bg, bb] = hx(pp.c), dark = lum(pp.c) < .4, s = pp.s ?? 1, add = dark ? 70 : 26, mul = dark ? .35 : .85, sheen = pp.sh || 0;
    const EN = noise2(pp.sd * 53 + 11), edge = pp.e || 'straight', m = w * .022;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const t = (lm[i] - .5) * s; let R = br * (1 + t * mul) + t * add, G = bg * (1 + t * mul) + t * add, B = bb * (1 + t * mul) + t * add;
      if (sheen) { const q = Math.sin((x / w * .8 + y / h * .6) * 5 + EN(x * .004, y * .004) * 4) * .5 + .5, k = Math.pow(q, 6) * sheen * 60; R += k + Math.sin(q * 6) * sheen * 8; G += k; B += k + Math.cos(q * 6) * sheen * 10 }
      let A = alpha ? alpha[i] : 255;
      if (!alpha && edge !== 'straight') { const dd = Math.min(x, y, w - 1 - x, h - 1 - y), rough = edge === 'torn' ? 2.2 : 1, n = EN.fbm(x * .08 + y * .08, (x - y) * .02, 4), lim = m * (.35 + n * 1.1 * rough);
        if (edge === 'burnt') { const k = clamp(1 - dd / (m * 3 * (.6 + n))); R *= 1 - k * .75; G *= 1 - k * .82; B *= 1 - k * .88; if (dd < lim * .5) A = clamp(dd / (lim * .5)) * 255 }
        else { if (dd < lim) A = clamp((dd - lim * .55) / (lim * .45)) * 255; else if (dd < lim * 1.6) { const k = 1 - (dd - lim) / (lim * .6); R += k * 6; G += k * 5; B += k * 4 } } }
      d[i * 4] = R; d[i * 4 + 1] = G; d[i * 4 + 2] = B; d[i * 4 + 3] = A }
    g.putImageData(id, 0, 0);
    if (PCACHE.size > 30) PCACHE.delete(PCACHE.keys().next().value); PCACHE.set(key, cv); return cv;
  }
  const paperCount = () => (TEX.length + HP.length) * TONES.length;

  /* ---------- background patterns ---------- */
  const PATS = [['star8', 'Eight-point stars'], ['girih', 'Girih'], ['quatrefoil', 'Moroccan quatrefoil'], ['damask', 'Damask'], ['lattice', 'Jaali lattice'], ['arches', 'Arches'], ['moroccan', 'Moroccan tile'],
    ['hex', 'Hexagons'], ['scales', 'Scales'], ['waves', 'Waves'], ['trellis', 'Trellis'], ['herring', 'Herringbone'], ['chevron', 'Chevron'], ['stripes', 'Stripes'], ['pin', 'Pinstripe'],
    ['gingham', 'Gingham'], ['dots', 'Polka dots'], ['diamond', 'Diamonds'], ['terrazzo', 'Terrazzo'], ['florals', 'Small florals'], ['stars', 'Little stars'], ['crescents', 'Crescents'], ['leaves', 'Leaves'], ['mandalas', 'Mandalas']];
  function drawPattern(g, W, H, p, c1, c2, z = 40, o = 1, lw = 1.2) {
    const s = Math.max(8, z), r = rng(p.length * 77 + 5); g.save(); g.globalAlpha = o; g.strokeStyle = c2; g.fillStyle = c2; g.lineWidth = lw; g.lineJoin = 'round';
    const each = (fn, sx = s, sy = s, off = 0) => { for (let y = -sy, j = 0; y < H + sy; y += sy, j++) for (let x = -sx + (j % 2) * off; x < W + sx; x += sx) fn(x, y, j) };
    const starP = (x, y, R, n, inr) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? R * inr : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.closePath() };
    switch (p) {
      case 'star8': each((x, y) => { starP(x + s / 2, y + s / 2, s * .42, 8, .72); g.stroke(); g.beginPath(); g.rect(x + s / 2 - s * .12, y + s / 2 - s * .12, s * .24, s * .24); g.stroke() }); break;
      case 'girih': each((x, y) => { starP(x + s / 2, y + s / 2, s * .5, 10, .6); g.stroke(); starP(x + s / 2, y + s / 2, s * .25, 5, .5); g.stroke() }); break;
      case 'quatrefoil': each((x, y) => { const cx = x + s / 2, cy = y + s / 2, q = s * .25; g.beginPath(); for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { g.moveTo(cx + dx * q + q, cy + dy * q); g.arc(cx + dx * q, cy + dy * q, q, 0, TAU) } g.stroke() }); break;
      case 'damask': each((x, y) => { const cx = x + s / 2, cy = y + s / 2; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx, cy + s * .4); g.bezierCurveTo(cx + sd * s * .45, cy + s * .1, cx + sd * s * .1, cy - s * .25, cx + sd * s * .3, cy - s * .38); g.stroke(); g.beginPath(); g.arc(cx + sd * s * .3, cy - s * .32, s * .05, 0, TAU); g.fill() } g.beginPath(); g.ellipse(cx, cy, s * .06, s * .18, 0, 0, TAU); g.fill() }, s, s, s / 2); break;
      case 'lattice': each((x, y) => { g.beginPath(); g.moveTo(x, y + s); g.lineTo(x, y + s * .4); g.quadraticCurveTo(x, y, x + s / 2, y); g.quadraticCurveTo(x + s, y, x + s, y + s * .4); g.lineTo(x + s, y + s); g.stroke(); starP(x + s / 2, y + s * .55, s * .12, 8, .5); g.stroke() }); break;
      case 'arches': each((x, y) => { g.beginPath(); g.moveTo(x + s * .1, y + s); g.lineTo(x + s * .1, y + s * .45); g.arc(x + s / 2, y + s * .45, s * .4, Math.PI, 0); g.lineTo(x + s * .9, y + s); g.stroke() }); break;
      case 'moroccan': each((x, y) => { const cx = x + s / 2, cy = y + s / 2, q = s * .5; g.beginPath(); g.moveTo(cx, cy - q); g.quadraticCurveTo(cx + q * .2, cy - q * .2, cx + q, cy); g.quadraticCurveTo(cx + q * .2, cy + q * .2, cx, cy + q); g.quadraticCurveTo(cx - q * .2, cy + q * .2, cx - q, cy); g.quadraticCurveTo(cx - q * .2, cy - q * .2, cx, cy - q); g.stroke() }); break;
      case 'hex': each((x, y) => { const R = s * .5; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R) } g.closePath(); g.stroke() }, s * 1.5, s * .866, s * .75); break;
      case 'scales': each((x, y) => { g.beginPath(); g.arc(x + s / 2, y, s / 2, 0, Math.PI); g.stroke() }, s, s * .5, s / 2); break;
      case 'waves': each((x, y) => { g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(x + i / 20 * s, y + Math.sin(i / 20 * TAU) * s * .15); g.stroke() }, s, s * .4); break;
      case 'trellis': each((x, y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s); g.moveTo(x + s, y); g.lineTo(x, y + s); g.stroke(); g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .08, 0, TAU); g.fill() }); break;
      case 'herring': each((x, y, j) => { g.beginPath(); if (j % 2) { g.moveTo(x, y); g.lineTo(x + s / 2, y + s / 2) } else { g.moveTo(x + s / 2, y); g.lineTo(x, y + s / 2) } g.stroke() }, s / 2, s / 2); break;
      case 'chevron': each((x, y) => { g.beginPath(); g.moveTo(x, y + s * .5); g.lineTo(x + s / 2, y); g.lineTo(x + s, y + s * .5); g.stroke() }, s, s * .5); break;
      case 'stripes': for (let x = 0; x < W; x += s) { g.globalAlpha = o * .5; g.fillRect(x, 0, s / 2, H) } break;
      case 'pin': for (let x = 0; x < W; x += s / 3) g.fillRect(x, 0, Math.max(1, lw * .6), H); break;
      case 'gingham': g.globalAlpha = o * .35; for (let x = 0; x < W; x += s) g.fillRect(x, 0, s / 2, H); for (let y = 0; y < H; y += s) g.fillRect(0, y, W, s / 2); break;
      case 'dots': each((x, y) => { g.beginPath(); g.arc(x + s / 2, y + s / 2, s * .1, 0, TAU); g.fill() }, s, s, s / 2); break;
      case 'diamond': each((x, y) => { g.beginPath(); g.moveTo(x + s / 2, y); g.lineTo(x + s, y + s / 2); g.lineTo(x + s / 2, y + s); g.lineTo(x, y + s / 2); g.closePath(); g.stroke() }); break;
      case 'terrazzo': for (let i = 0; i < W * H / (s * s) * 3; i++) { g.globalAlpha = o * (.3 + r() * .6); g.beginPath(); const x = r() * W, y = r() * H, q = s * (.05 + r() * .15); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + r(); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * (.6 + r() * .4)) } g.fill() } break;
      case 'florals': each((x, y) => { const cx = x + s / 2 + (r() - .5) * s * .3, cy = y + s / 2 + (r() - .5) * s * .3; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; g.beginPath(); g.ellipse(cx + Math.cos(a) * s * .08, cy + Math.sin(a) * s * .08, s * .07, s * .045, a, 0, TAU); g.fill() } }, s, s, s / 2); break;
      case 'stars': each((x, y) => { starP(x + s / 2 + (r() - .5) * s * .4, y + s / 2 + (r() - .5) * s * .4, s * (.06 + r() * .06), 5, .45); g.fill() }, s, s, s / 2); break;
      case 'crescents': each((x, y) => { const cx = x + s / 2, cy = y + s / 2, R = s * .14; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.arc(cx + R * .4, cy - R * .2, R * .85, 0, TAU, true); g.fill('evenodd') }, s, s, s / 2); break;
      case 'leaves': each((x, y) => { g.save(); g.translate(x + s / 2, y + s / 2); g.rotate(r() * TAU); g.beginPath(); g.moveTo(0, -s * .2); g.quadraticCurveTo(s * .12, 0, 0, s * .2); g.quadraticCurveTo(-s * .12, 0, 0, -s * .2); g.fill(); g.restore() }, s, s, s / 2); break;
      case 'mandalas': each((x, y) => { const cx = x + s / 2, cy = y + s / 2; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.ellipse(cx + Math.cos(a) * s * .2, cy + Math.sin(a) * s * .2, s * .09, s * .03, a, 0, TAU); g.stroke() } g.beginPath(); g.arc(cx, cy, s * .08, 0, TAU); g.stroke() }, s * 1.2, s * 1.2, s * .6); break;
    }
    g.restore();
  }

  /* ---------- cloth ---------- */
  const CLOTHS = [['velvet', 'Velvet'], ['satin', 'Satin'], ['silk', 'Silk'], ['linen', 'Linen cloth'], ['chiffon', 'Chiffon'], ['crushed', 'Crushed velvet']];
  function cloth(W, H, kind, c, folds = .6, seed = 3) {
    const q = 3, w = Math.ceil(W / q), h = Math.ceil(H / q), N = noise2(seed), r = rng(seed), F = new Float32Array(w * h);
    const waves = []; for (let i = 0; i < 6; i++) { const a = -.9 + r() * .5 + (i % 2) * .25; waves.push([Math.cos(a), Math.sin(a), (.01 + r() * .022) * q, r() * TAU, (.4 + r() * .6)]) }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; const px = x * q, py = y * q, wx = N.fbm(px * .002, py * .002, 3) * 160;
      for (const [dx, dy, f, ph, a] of waves) v += Math.sin((px * dx + py * dy + wx) * f / q + ph) * a;
      if (kind === 'crushed') v += (N.fbm(px * .02, py * .02, 4) - .5) * 4; F[y * w + x] = v * folds * 12 }
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), id = g.createImageData(w, h), d = id.data, [cr, cg, cb] = hx(c), lx = -.5, ly = -.6, lz = .62;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, nx = -(F[y * w + Math.min(w - 1, x + 1)] - F[y * w + Math.max(0, x - 1)]) * .5, ny = -(F[Math.min(h - 1, y + 1) * w + x] - F[Math.max(0, y - 1) * w + x]) * .5, nl = Math.hypot(nx, ny, 1), Nx = nx / nl, Ny = ny / nl, Nz = 1 / nl;
      const dif = Math.max(0, Nx * lx + Ny * ly + Nz * lz); let k, sp = 0;
      if (kind === 'velvet' || kind === 'crushed') { k = .35 + .55 * Math.pow(1 - Nz, .6) * 1.6 + dif * .25; k *= .9 + (N(x * 1.3, y * 1.3) - .5) * .12 }
      else if (kind === 'satin' || kind === 'silk') { const hz = (lz + 1), hl = Math.hypot(lx, ly, hz), hd = Math.max(0, (Nx * lx + Ny * ly + Nz * hz) / hl); k = .45 + dif * .55; sp = Math.pow(hd, kind === 'silk' ? 30 : 60) * (kind === 'silk' ? .7 : 1) }
      else if (kind === 'chiffon') { k = .78 + dif * .3; }
      else { k = .55 + dif * .5; k *= .92 + (Math.sin(x * q * 1.4) * Math.sin(y * q * 1.4) * .5 + .5) * .1 + (N(x * .8, y * .8) - .5) * .1 }
      d[i * 4] = cr * k + sp * 255; d[i * 4 + 1] = cg * k + sp * 255; d[i * 4 + 2] = cb * k + sp * 255; d[i * 4 + 3] = 255 }
    g.putImageData(id, 0, 0); const o = document.createElement('canvas'); o.width = W; o.height = H; const og = o.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(cv, 0, 0, W, H); return o;
  }

  /* ---------- the background, as a canvas W x H ---------- */
  const BX_DEFAULT = { t: 'cloth', k: 'velvet', c: '#5e1d1d', f: .6, sd: 3 };
  const BCACHE = new Map();
  async function background(bx, W, H) {
    bx = Object.assign({}, BX_DEFAULT, bx || {}); W = Math.max(16, Math.round(W)); H = Math.max(16, Math.round(H)); const key = JSON.stringify(bx) + W + 'x' + H; if (BCACHE.has(key)) return BCACHE.get(key);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), c = bx.c || '#ddd5c7';
    if (bx.t === 'scene') { const im = await new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/assets/own/bg/' + bx.id + '.webp' });
      g.fillStyle = '#ddd5c7'; g.fillRect(0, 0, W, H); if (im) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h) } }
    else if (bx.t === 'gradient') { const a = (bx.a ?? 160) * Math.PI / 180, R = Math.hypot(W, H) / 2, gr = bx.g === 'r' ? g.createRadialGradient(W / 2, H * .45, 0, W / 2, H / 2, R) : g.createLinearGradient(W / 2 - Math.cos(a) * R, H / 2 - Math.sin(a) * R, W / 2 + Math.cos(a) * R, H / 2 + Math.sin(a) * R);
      gr.addColorStop(0, c); if (bx.c3) gr.addColorStop(.5, bx.c3); gr.addColorStop(1, bx.c2 || '#8a7a6a'); g.fillStyle = gr; g.fillRect(0, 0, W, H) }
    else if (bx.t === 'texture') { const pc = await paper({ t: bx.k || 'linen', c, s: bx.s ?? 1, z: bx.z ?? 2, e: 'straight', sh: 0, sd: bx.sd || 1 }, 520); const p = g.createPattern(pc, 'repeat'); g.fillStyle = p; g.fillRect(0, 0, W, H) }
    else if (bx.t === 'pattern') { g.fillStyle = c; g.fillRect(0, 0, W, H); drawPattern(g, W, H, bx.p || 'star8', c, bx.c2 || '#c9a24f', (bx.z || 1) * Math.min(W, H) / 9, bx.o ?? .5, Math.max(1, Math.min(W, H) / 500));
      const pc = await paper({ t: 'cotton', c: '#808080', s: 1, z: 2, e: 'straight', sd: 2 }, 300); g.globalAlpha = .18; g.globalCompositeOperation = 'overlay'; g.fillStyle = g.createPattern(pc, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
    else if (bx.t === 'cloth') g.drawImage(cloth(W, H, bx.k || 'velvet', c, bx.f ?? .6, bx.sd || 3), 0, 0);
    else { g.fillStyle = c; g.fillRect(0, 0, W, H) }
    /* soft light and vignette, for every kind */
    const v = bx.v ?? .35; if (v > 0) { const gr = g.createRadialGradient(W / 2, H * .42, Math.min(W, H) * .1, W / 2, H / 2, Math.hypot(W, H) * .62); gr.addColorStop(0, `rgba(255,255,255,${.08 * v})`); gr.addColorStop(1, `rgba(0,0,0,${.55 * v})`); g.fillStyle = gr; g.fillRect(0, 0, W, H) }
    if (BCACHE.size > 12) BCACHE.delete(BCACHE.keys().next().value); BCACHE.set(key, cv); return cv;
  }

  /* ---------- easing ---------- */
  const EASE = [
    ['linear', 'Linear', t => t], ['smooth', 'Smooth', t => .5 - Math.cos(Math.PI * t) / 2], ['out', 'Ease out', t => 1 - Math.pow(1 - t, 3)], ['inout', 'Ease in & out', t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2],
    ['slow', 'Slow motion', t => t === 1 ? 1 : 1 - Math.pow(2, -9 * t)], ['back', 'Overshoot', t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }],
    ['elastic', 'Elastic', t => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1],
    ['bounce', 'Bounce', t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375 }]];
  const EI = Object.fromEntries(EASE.map((e, i) => [e[0], i]));
  const STR = [['1', 'Subtle', .5], ['2', 'Normal', 1], ['3', 'Strong', 1.8]];
  const SPD = [['1', 'Very slow', .25], ['2', 'Slow', .5], ['3', 'Normal', 1], ['4', 'Quick', 1.7], ['5', 'Fast', 2.6]];
  /* entrance effects: k goes 0 (hidden) to 1 (in place); s is the strength. They give offsets added to the item's own state. */
  const D0 = () => ({ tx: 0, ty: 0, sc: 1, r: 0, o: 1, blur: 0, rx: 0, ry: 0, br: 1, clip: null, sx: 1, sy: 1 });
  const IN = [
    ['fade', 'Fade', (k, s, q) => { q.o *= k }], ['up', 'Slide up', (k, s, q) => { q.ty += (1 - k) * .15 * s; q.o *= k }], ['down', 'Slide down', (k, s, q) => { q.ty -= (1 - k) * .15 * s; q.o *= k }],
    ['left', 'Slide from right', (k, s, q) => { q.tx += (1 - k) * .2 * s; q.o *= k }], ['right', 'Slide from left', (k, s, q) => { q.tx -= (1 - k) * .2 * s; q.o *= k }],
    ['ul', 'Slide up-left', (k, s, q) => { q.tx += (1 - k) * .14 * s; q.ty += (1 - k) * .14 * s; q.o *= k }], ['ur', 'Slide up-right', (k, s, q) => { q.tx -= (1 - k) * .14 * s; q.ty += (1 - k) * .14 * s; q.o *= k }],
    ['dl', 'Slide down-left', (k, s, q) => { q.tx += (1 - k) * .14 * s; q.ty -= (1 - k) * .14 * s; q.o *= k }], ['dr', 'Slide down-right', (k, s, q) => { q.tx -= (1 - k) * .14 * s; q.ty -= (1 - k) * .14 * s; q.o *= k }],
    ['far-left', 'Fly in from right', (k, s, q) => { q.tx += (1 - k) * 1.2 * s }], ['far-right', 'Fly in from left', (k, s, q) => { q.tx -= (1 - k) * 1.2 * s }], ['far-up', 'Fly in from below', (k, s, q) => { q.ty += (1 - k) * 1.5 * s }], ['far-down', 'Fly in from above', (k, s, q) => { q.ty -= (1 - k) * 1.5 * s }],
    ['zoom', 'Zoom in', (k, s, q) => { q.sc *= lerp(1 - .6 * Math.min(1, s), 1, k); q.o *= k }], ['zoomout', 'Zoom down', (k, s, q) => { q.sc *= lerp(1 + .8 * s, 1, k); q.o *= k }],
    ['pop', 'Pop', (k, s, q) => { q.sc *= lerp(.2, 1, k) * (1 + Math.sin(k * Math.PI) * .15 * s); q.o *= Math.min(1, k * 3) }],
    ['spin', 'Spin in', (k, s, q) => { q.r += (1 - k) * -180 * s; q.sc *= lerp(.4, 1, k); q.o *= k }], ['turn', 'Turn in', (k, s, q) => { q.r += (1 - k) * 25 * s; q.o *= k }],
    ['flipx', 'Flip over', (k, s, q) => { q.ry += (1 - k) * 90; q.o *= Math.min(1, k * 2) }], ['flipy', 'Flip up', (k, s, q) => { q.rx += (1 - k) * 90; q.o *= Math.min(1, k * 2) }],
    ['swing', 'Swing in', (k, s, q) => { q.rx -= (1 - k) * 70 * Math.min(1, s); q.o *= k }], ['blur', 'Focus in', (k, s, q) => { q.blur += (1 - k) * 2.2 * s; q.o *= k }],
    ['drop', 'Drop', (k, s, q) => { q.ty -= (1 - k) * .4 * s; q.o *= Math.min(1, k * 4) }], ['rise', 'Rise', (k, s, q) => { q.ty += (1 - k) * .4 * s; q.sc *= lerp(.9, 1, k); q.o *= Math.min(1, k * 2) }],
    ['petal', 'Petal fall', (k, s, q) => { q.ty -= (1 - k) * .5 * s; q.tx += Math.sin((1 - k) * 9) * .06 * s * (1 - k); q.r += Math.sin((1 - k) * 7) * 30 * (1 - k); q.o *= Math.min(1, k * 3) }],
    ['grow', 'Grow', (k, s, q) => { q.sy *= k; q.ty += (1 - k) * .05 }], ['unfold', 'Unfold', (k, s, q) => { q.sx *= k }],
    ['wipe-r', 'Wipe from left', (k, s, q) => { q.clip = `inset(0 ${(1 - k) * 100}% 0 0)` }], ['wipe-l', 'Wipe from right', (k, s, q) => { q.clip = `inset(0 0 0 ${(1 - k) * 100}%)` }],
    ['wipe-d', 'Wipe down', (k, s, q) => { q.clip = `inset(0 0 ${(1 - k) * 100}% 0)` }], ['wipe-u', 'Wipe up', (k, s, q) => { q.clip = `inset(${(1 - k) * 100}% 0 0 0)` }],
    ['iris', 'Circle reveal', (k, s, q) => { q.clip = `circle(${k * 75}% at 50% 50%)` }], ['type', 'Typewriter', (k, s, q) => { q.clip = `inset(-20% ${(1 - Math.floor(k * 24) / 24) * 100}% -20% 0)` }],
    ['glow', 'Light up', (k, s, q) => { q.br *= lerp(2.2, 1, k); q.o *= k }], ['roll', 'Roll in', (k, s, q) => { q.tx -= (1 - k) * .5 * s; q.r -= (1 - k) * 220 * s; q.o *= Math.min(1, k * 2) }],
    ['float', 'Float in', (k, s, q) => { q.ty += (1 - k) * .1 * s; q.tx += Math.sin(k * 5) * .015 * s * (1 - k); q.blur += (1 - k) * .8; q.o *= k }], ['tilt', 'Tilt in', (k, s, q) => { q.ry += (1 - k) * 40 * s; q.sc *= lerp(.85, 1, k); q.o *= k }],
  ];
  const LOOP = [
    ['sway', 'Sway', (t, s, q) => { q.r += Math.sin(t * 1.2) * 4 * s }], ['float', 'Float', (t, s, q) => { q.ty += Math.sin(t * 1.1) * .012 * s }], ['bob', 'Bob', (t, s, q) => { q.ty += Math.abs(Math.sin(t * 1.6)) * -.015 * s }],
    ['pulse', 'Pulse', (t, s, q) => { q.sc *= 1 + Math.sin(t * 2.2) * .04 * s }], ['breathe', 'Breathe', (t, s, q) => { q.sc *= 1 + Math.sin(t * .9) * .025 * s; q.o *= 1 - (Math.sin(t * .9) + 1) * .05 * s }],
    ['spin', 'Spin', (t, s, q) => { q.r += t * 25 * s }], ['spinslow', 'Turn slowly', (t, s, q) => { q.r += t * 6 * s }], ['twinkle', 'Twinkle', (t, s, q) => { q.o *= .55 + .45 * Math.pow(Math.sin(t * 2.4) * .5 + .5, 2) * s + (1 - s) * .3; q.sc *= .96 + Math.sin(t * 2.4) * .04 }],
    ['flicker', 'Flicker', (t, s, q) => { const f = Math.sin(t * 13) * .5 + Math.sin(t * 7.3) * .3 + Math.sin(t * 21) * .2; q.o *= 1 - (f * .5 + .5) * .25 * s; q.sc *= 1 + f * .02 * s; q.br *= 1 + f * .12 * s }],
    ['glow', 'Glow pulse', (t, s, q) => { q.br *= 1 + (Math.sin(t * 1.6) * .5 + .5) * .35 * s }], ['wobble', 'Wobble', (t, s, q) => { q.r += Math.sin(t * 3.2) * 3 * s; q.tx += Math.sin(t * 3.2 + 1) * .005 * s }],
    ['pendulum', 'Pendulum', (t, s, q) => { q.r += Math.sin(t * 1.4) * 10 * s }], ['drift', 'Drift', (t, s, q) => { q.tx += Math.sin(t * .25) * .04 * s; q.ty += Math.sin(t * .18) * .015 * s }],
    ['heart', 'Heartbeat', (t, s, q) => { const p = (t * .9) % 1; q.sc *= 1 + (p < .12 ? Math.sin(p / .12 * Math.PI) : p > .2 && p < .32 ? Math.sin((p - .2) / .12 * Math.PI) * .6 : 0) * .08 * s }],
    ['shimmer', 'Shimmer', (t, s, q) => { q.br *= 1 + Math.pow(Math.sin(t * .8) * .5 + .5, 8) * .5 * s }], ['wave', 'Wave', (t, s, q) => { q.ty += Math.sin(t * 2) * .01 * s; q.r += Math.cos(t * 2) * 3 * s }],
    ['orbit', 'Orbit', (t, s, q) => { q.tx += Math.cos(t * .7) * .02 * s; q.ty += Math.sin(t * .7) * .02 * s }], ['jiggle', 'Jiggle', (t, s, q) => { q.sx *= 1 + Math.sin(t * 9) * .02 * s; q.sy *= 1 - Math.sin(t * 9) * .02 * s }],
    ['rock', 'Rock', (t, s, q) => { q.r += Math.sign(Math.sin(t * 2)) * Math.pow(Math.abs(Math.sin(t * 2)), .5) * 3 * s }], ['levitate', 'Levitate', (t, s, q) => { q.ty += Math.sin(t * .8) * .02 * s; q.r += Math.sin(t * .6) * 1.5 * s }],
    ['flutter', 'Flutter', (t, s, q) => { q.sx *= .75 + Math.abs(Math.sin(t * 7)) * .25 * Math.min(1, s) + (1 - Math.min(1, s)) * .25; q.ty += Math.sin(t * 1.3) * .01 * s }],
    ['breeze', 'Breeze', (t, s, q) => { q.r += (Math.sin(t * .9) + Math.sin(t * 2.3) * .3) * 3 * s; q.tx += Math.sin(t * .9) * .004 * s }],
  ];
  const INB = Object.fromEntries(IN.map(e => [e[0], e])), LOOPB = Object.fromEntries(LOOP.map(e => [e[0], e]));
  /* an animation id: in/out 'effect.ease.strength', loop 'effect.speed.strength' */
  const anim = (id, kind) => { const m = /^([a-z-]+[a-z0-9]*)\.([a-z0-9]+)\.([123])$/.exec(id || ''); if (!m) return null;
    if (kind === 'loop') { const L = LOOPB[m[1]], sp = SPD.find(x => x[0] === m[2]); return L && sp ? { f: L[2], sp: sp[2], s: STR[+m[3] - 1][2], name: L[1] } : null }
    const E = INB[m[1]]; return E && EI[m[2]] != null ? { f: E[2], e: EASE[EI[m[2]]][2], s: STR[+m[3] - 1][2], name: E[1] } : null };
  const animCount = () => ({ in: IN.length * EASE.length * STR.length, out: IN.length * EASE.length * STR.length, loop: LOOP.length * SPD.length * STR.length });

  /* ---------- an item at a moment ---------- */
  /* p: how far through the scroll (0..1); time: seconds of real time, for the loops */
  /* ---------- the pro timeline: one set of keyframes per property, with bezier easing (like After Effects) ----------
     it.kp = { x|y|s|r|o|e<i>.<j>: [[t, value, ease], ...] }; ease, for the stretch to the next key: absent = linear,
     'h' = hold, [x1, y1, x2, y2] = a cubic bezier (as in CSS). Effects: it.ef = [[type, ...settings]], settings in EFX order. */
  function bez(x1, y1, x2, y2, t) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = u => ((ax * u + bx) * u + cx) * u, Y = u => ((ay * u + by) * u + cy) * u, dX = u => (3 * ax * u + 2 * bx) * u + cx;
    let u = t; for (let i = 0; i < 8; i++) { const e = X(u) - t, d = dX(u); if (Math.abs(e) < 1e-5) break; if (Math.abs(d) < 1e-6) break; u -= e / d }
    if (u < 0 || u > 1 || Math.abs(X(u) - t) > 1e-3) { let a = 0, b = 1; u = t; for (let i = 0; i < 30; i++) { const v = X(u); if (Math.abs(v - t) < 1e-5) break; if (v < t) a = u; else b = u; u = (a + b) / 2 } }
    return Y(u);
  }
  function prop(it, k, p, def) {
    const K = it.kp && it.kp[k]; if (!K || !K.length) return def;
    if (p <= K[0][0]) return K[0][1]; const L = K[K.length - 1]; if (p >= L[0]) return L[1];
    for (let i = 0; i < K.length - 1; i++) { const a = K[i], b = K[i + 1]; if (p >= a[0] && p <= b[0]) { if (a[2] === 'h') return a[1];
      let t = (p - a[0]) / Math.max(1e-6, b[0] - a[0]); if (Array.isArray(a[2])) t = bez(a[2][0], a[2][1], a[2][2], a[2][3], t); if (it.sm) t = lerp(t, t * t * (3 - 2 * t), it.sm); return lerp(a[1], b[1], t) } }
    return def;
  }
  /* effects: settings [name, default, min, max] ('c' in place of min: a colour, not keyframed) */
  const EFX = {
    blur: { n: 'Gaussian Blur', p: [['Blurriness', 4, 0, 40]] },
    glow: { n: 'Glow', p: [['Radius', 8, 0, 60], ['Intensity', 1, 0, 3], ['Colour', '#fff1c4', 'c', 'c']] },
    shadow: { n: 'Drop Shadow', p: [['Distance', 4, 0, 40], ['Direction', 135, 0, 360], ['Softness', 8, 0, 60], ['Opacity', 40, 0, 100], ['Colour', '#000000', 'c', 'c']] },
    color: { n: 'Hue/Saturation', p: [['Hue', 0, -180, 180], ['Saturation', 100, 0, 300], ['Brightness', 100, 0, 300], ['Contrast', 100, 0, 300]] },
    sepia: { n: 'Sepia', p: [['Amount', 60, 0, 100]] },
    gray: { n: 'Black & White', p: [['Amount', 100, 0, 100]] },
    invert: { n: 'Invert', p: [['Amount', 100, 0, 100]] },
  };
  const hexA = (h, a) => { const [r, g, b] = hx(h); return `rgba(${r},${g},${b},${clamp(a).toFixed(3)})` };
  function fxFilter(fx, cw) {
    if (!fx || !fx.length) return ''; const k = (cw || 400) / 400; let f = '';
    for (const e of fx) { const [t, a, b, c, d, col] = e;
      if (t === 'blur') f += `blur(${(a * k).toFixed(2)}px) `;
      else if (t === 'glow') { const n = Math.max(1, Math.round(b * 2)); for (let i = 0; i < n; i++) f += `drop-shadow(0 0 ${(a * k * (i + 1) / n).toFixed(1)}px ${hexA(c || '#fff1c4', Math.min(1, b / n + .25))}) ` }
      else if (t === 'shadow') { const r = b * Math.PI / 180; f += `drop-shadow(${(Math.cos(r) * a * k).toFixed(1)}px ${(Math.sin(r) * a * k).toFixed(1)}px ${(c * k).toFixed(1)}px ${hexA(col || '#000000', d / 100)}) ` }
      else if (t === 'color') f += `hue-rotate(${a}deg) saturate(${b / 100}) brightness(${c / 100}) contrast(${d / 100}) `;
      else if (t === 'sepia') f += `sepia(${a / 100}) `; else if (t === 'gray') f += `grayscale(${a / 100}) `; else if (t === 'invert') f += `invert(${a / 100}) ` }
    return f;
  }
  const KPROPS = ['x', 'y', 's', 'r', 'o'];
  /* intro: seconds since the invitation opened. An entrance that starts at the very beginning (t0 = 0) plays on opening, in time,
     rather than waiting for the guest to scroll (the scroll still drives it when it is further on). */
  function state(it, p, time, intro = 1e9, pages) {
    const sm = it.sm || 0, q = D0();
    let x = it.x, y = it.y, w = it.w, r = it.r || 0, o = it.o ?? 1;
    const K = it.kf;
    if (K && K.length) { /* between keyframes, eased; slow motion settles longer at each keyframe */
      if (p <= K[0][0]) [, x, y, w, r, o] = K[0];
      else if (p >= K[K.length - 1][0]) [, x, y, w, r, o] = K[K.length - 1];
      else for (let i = 0; i < K.length - 1; i++) { const a = K[i], b = K[i + 1]; if (p >= a[0] && p <= b[0]) { let t = (p - a[0]) / Math.max(1e-6, b[0] - a[0]); t = EASE[a[6] || 0][2](clamp(t)); if (sm) t = lerp(t, t * t * (3 - 2 * t), sm); t = clamp(t, -.5, 1.5);
        x = lerp(a[1], b[1], t); y = lerp(a[2], b[2], t); w = lerp(a[3], b[3], t); r = lerp(a[4], b[4], t); o = lerp(a[5], b[5], t); break } } }
    /* per-property keyframes from the pro timeline (kp) win over the older all-in-one keyframes */
    if (it.kp) { x = prop(it, 'x', p, x); y = prop(it, 'y', p, y); r = prop(it, 'r', p, r); o = prop(it, 'o', p, o) }
    const s = prop(it, 's', p, it.s ?? 1);
    const fx = (it.ef || []).map((e, i) => { const D = EFX[e[0]]; return D ? [e[0], ...D.p.map((q, j) => q[3] === 'c' ? e[1 + j] : prop(it, `e${i}.${j}`, p, e[1 + j] ?? q[1]))] : null }).filter(Boolean);
    /* an element made for one page is shown only while that page is on the card */
    let t0 = it.t0 ?? 0, t1 = it.t1 ?? 1; const st = 1 + sm * 2;
    if (it.pg) { const g = (pages || PAGES).find(q => q.k === it.pg); if (g) { t0 = g.a; t1 = g.b } }
    let vis = p >= t0 - 1e-6 && p <= t1 + 1e-6;
    if (it.ai) { const A = anim(it.ai), d = (it.ad || .04) * st; let k0 = clamp((p - t0) / d); if (!t0) k0 = Math.max(k0, clamp(intro / (d * 57))); if (A && k0 < 1) { const k = A.e(k0); A.f(clamp(k, -.3, 1.3), A.s, q) } }
    if (it.ao) { const A = anim(it.ao), d = (it.od || .04) * st; if (A && p > t1 - d) { const k = A.e(clamp((t1 - p) / d)); A.f(clamp(k, -.3, 1.3), A.s, q) } }
    if (it.al) { const A = anim(it.al, 'loop'); if (A) A.f(time * A.sp * (1 - sm * .6), A.s, q) }
    /* the animations' own turn adds to the layer's rotation */
    return { ...q, x, y, w, r: r + q.r, o: clamp(o * q.o), vis, s, ax: it.ax ?? .5, ay: it.ay ?? .5, fx };
  }
  /* put an item's state on its element (cw: the card's width in px, for blur) */
  function apply(el, it, S, cw, ghost) {
    const st = el.style; st.left = (S.x * 100) + 'cqw'; st.top = (S.y * 100) + 'cqw'; st.width = (S.w * 100) + 'cqw';
    const persp = S.rx || S.ry ? `perspective(${(cw * 2) | 0}px) rotateX(${S.rx.toFixed(1)}deg) rotateY(${S.ry.toFixed(1)}deg) ` : '';
    const ax = S.ax ?? .5, ay = S.ay ?? .5, sc = S.s ?? 1; st.transformOrigin = `${ax * 100}% ${ay * 100}%`;
    st.transform = `translate(${-ax * 100}%,${-ay * 100}%) translate(${(S.tx * 100).toFixed(3)}cqw,${(S.ty * 100).toFixed(3)}cqw) ${persp}rotate(${(S.r || 0).toFixed(2)}deg) scale(${(sc * S.sc * S.sx).toFixed(4)},${(sc * S.sc * S.sy).toFixed(4)})${it.f ? ' scaleX(-1)' : ''}`;
    st.opacity = S.vis ? S.o.toFixed(3) : ghost ? .22 : 0; st.visibility = S.vis || ghost ? 'visible' : 'hidden';
    const tint = (it.hu ? `hue-rotate(${it.hu}deg) ` : '') + (it.sa != null ? `saturate(${it.sa}) ` : '') + (it.li != null ? `brightness(${it.li}) ` : '');
    const f = tint + fxFilter(S.fx, cw) + (S.blur ? `blur(${(S.blur * cw / 100).toFixed(1)}px) ` : '') + (S.br !== 1 ? `brightness(${S.br.toFixed(3)})` : ''); st.filter = f.trim() || 'none';
    st.clipPath = S.clip || 'none';
  }

  /* ---------- fonts (every Google Fonts family can be used) ---------- */
  const fontOk = n => typeof n === 'string' && /^[A-Za-z0-9 ]{2,48}$/.test(n);
  const LOADED = new Set();
  function loadFont(n, text) { if (!fontOk(n)) return; const key = n + (text ? '|t' : ''); if (LOADED.has(key) || (text && LOADED.has(n))) return; LOADED.add(key);
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(n).replace(/%20/g, '+') + (text ? '&text=' + encodeURIComponent(text) : '') + '&display=swap'; document.head.appendChild(l) }
  const SCRIPTY = /Brush|Script|Vibes|Hand|Calligraph|Ruqaa|Parisienne|Allura|Tangerine|Sacramento|Pinyon|Italianno|Dancing|Satisfy|Cookie|Rouge|Monsieur|Herr|Mrs|Miss|Petit|Euphoria|Kaushan|Pacifico|Yellowtail/i;
  const family = n => `'${n}',${SCRIPTY.test(n) ? 'cursive' : /Sans|Grotesk|Montserrat|Josefin|Inter|Lato|Roboto|Poppins|Raleway|Nunito|Kufi/i.test(n) ? 'sans-serif' : 'serif'}`;

  /* ---------- an item as an element ---------- */
  function node(it, vals, cw = 400) {
    const O = window.OWN; let el;
    if (it.k === 'g') { el = document.createElement('div'); el.className = 'own-it own-g'; const s = EL().sprite(it.g, it.c, it.c2, Math.min(1400, cw * it.w * Math.min(2, window.devicePixelRatio || 1)));
      if (s) { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); c.style.cssText = 'display:block;width:100%;height:auto;pointer-events:none'; el.appendChild(c) } }
    else if (it.k === 'p') { el = document.createElement('div'); el.className = 'own-it own-p'; const i = new Image(); i.src = '/assets/own/pack/' + it.id + '.webp'; i.alt = ''; i.draggable = false; i.style.cssText = 'display:block;width:100%;height:auto;pointer-events:none'; el.appendChild(i) }
    else if (it.k === 't') { el = O.node(Object.assign({}, it, { ff: 'Cormorant Garamond' }), vals); el.style.fontFamily = family(it.ff || 'Cormorant Garamond'); loadFont(it.ff);
      const c = it.c || '#3b2a20', fx = it.fx;
      if (fx === 'sh') el.style.textShadow = '0 .25cqw .6cqw rgba(0,0,0,.35)';
      else if (fx === 'gl') el.style.textShadow = `0 0 1.2cqw ${c}, 0 0 2.4cqw ${c}`;
      else if (fx === 'em') el.style.textShadow = '-.08cqw -.08cqw 0 rgba(255,255,255,.55), .1cqw .12cqw .1cqw rgba(0,0,0,.35)';
      else if (fx === 'ol') { el.style.webkitTextStroke = '.15cqw ' + c; el.style.color = 'transparent' }
      else if (fx === 'fo') { el.style.backgroundImage = `linear-gradient(170deg,${EL().shade(c, -.35)},${EL().shade(c, .45)} 35%,${c} 55%,${EL().shade(c, .3)} 75%,${EL().shade(c, -.3)})`; el.style.webkitBackgroundClip = el.style.backgroundClip = 'text'; el.style.color = 'transparent' } }
    else el = O.node(it, vals);
    el.style.position = 'absolute'; el.style.willChange = 'transform,opacity'; return el;
  }

  /* ---------- keeping a design to what the studio makes, and small ---------- */
  const LIMIT = 17000;
  function clean(d) {
    const O = window.OWN; if (!d || typeof d !== 'object' || d.v !== 2) return JSON.parse(JSON.stringify(PRESETS[0].d));
    const num = (v, a, b, def, dp = 4) => { v = +v; return isFinite(v) ? +Math.min(b, Math.max(a, v)).toFixed(dp) : def }, col = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : undefined;
    const bx = d.bx && typeof d.bx === 'object' ? d.bx : {}, pp = d.pp && typeof d.pp === 'object' ? d.pp : {};
    const B = { t: ['plain', 'gradient', 'texture', 'pattern', 'cloth', 'scene'].includes(bx.t) ? bx.t : 'cloth', c: col(bx.c) || '#5e1d1d' };
    if (col(bx.c2)) B.c2 = col(bx.c2); if (col(bx.c3)) B.c3 = col(bx.c3);
    if (B.t === 'gradient') { B.a = num(bx.a, 0, 360, 160, 0); if (bx.g === 'r') B.g = 'r' }
    if (B.t === 'texture') { B.k = TEX.some(t => t[0] === bx.k && t[2]) ? bx.k : 'linen'; B.s = num(bx.s, 0, 2, 1, 2); B.z = num(bx.z, .5, 4, 2, 2) }
    if (B.t === 'pattern') { B.p = PATS.some(p => p[0] === bx.p) ? bx.p : 'star8'; B.z = num(bx.z, .3, 3, 1, 2); B.o = num(bx.o, .05, 1, .5, 2) }
    if (B.t === 'cloth') { B.k = CLOTHS.some(c => c[0] === bx.k) ? bx.k : 'velvet'; B.f = num(bx.f, 0, 1.5, .6, 2) }
    if (B.t === 'scene') B.id = O.BG.some(b => b[0] === bx.id) ? bx.id : 'linen';
    B.v = num(bx.v, 0, 1, .35, 2); B.sd = num(bx.sd, 1, 999, 3, 0);
    const P = { t: TEX.some(t => t[0] === pp.t) || HPB[pp.t] ? pp.t : 'photo', c: col(pp.c) || '#f7f1e4', s: num(pp.s, 0, 2.5, 1, 2), z: num(pp.z, .5, 3, 1, 2), e: EDGES.some(e => e[0] === pp.e) ? pp.e : 'straight', sh: num(pp.sh, 0, 1, 0, 2), sd: num(pp.sd, 1, 999, 1, 0) };
    if (P.t === 'glass') P.t = 'smooth';
    const o = { v: 2, bx: B, pp: P, glass: d.glass ? 1 : undefined, shape: O.SHAPES.some(s => s[0] === d.shape) ? d.shape : 'rect', ink: col(d.ink) || '#3b2a20', acc: col(d.acc) || '#9b625d',
      fn: fontOk(d.fn) ? d.fn : 'Alex Brush', ft: fontOk(d.ft) ? d.ft : 'Italiana', sm: num(d.sm, 0, 1, .3, 2), items: [] };
    if (!o.glass) delete o.glass;
    /* each page's standard wording: hidden (h), moved down (y, card widths) and sized (s) */
    if (d.pw && typeof d.pw === 'object') { const pw = {}; for (const g of PAGES) { const w = d.pw[g.k]; if (!w || typeof w !== 'object' || g.k === 'card') continue; const z = {}; if (w.h) z.h = 1; if (+w.y) z.y = num(w.y, -1, 1, 0, 3); if (w.s != null && +w.s !== 1) z.s = num(w.s, .4, 2, 1, 2); if (Object.keys(z).length) pw[g.k] = z } if (Object.keys(pw).length) o.pw = pw }
    for (const it of (Array.isArray(d.items) ? d.items : []).slice(0, 120)) {
      if (!it || !['c', 'i', 'b'].includes(it.l) || !['g', 'e', 'p', 't', 'r', 'm', 'o'].includes(it.k)) continue;
      const q = { l: it.l, k: it.k, x: num(it.x, -2, 3, .5), y: num(it.y, -2, 3.5, .5), w: num(it.w, .02, 3, .3) };
      if (it.r) q.r = num(it.r, -720, 720, 0, 1); if (it.o != null && +it.o < 1) q.o = num(it.o, 0, 1, 1, 2); if (it.f) q.f = 1; if (it.z) q.z = num(it.z, -99, 99, 0, 0);
      if (it.k === 'g') { if (!EL() || !EL().parse(it.g)) continue; q.g = it.g; if (col(it.c)) q.c = col(it.c); if (col(it.c2)) q.c2 = col(it.c2) }
      if (it.k === 'e') { if (!O.elInfo(it.id)) continue; q.id = it.id }
      if (it.k === 'p') { if (!/^[a-z0-9-]{1,40}$/.test(it.id || '')) continue; q.id = it.id }
      if (it.k === 'p' || it.k === 'e') { if (it.hu) q.hu = num(it.hu, -180, 180, 0, 0); if (it.sa != null && +it.sa !== 1) q.sa = num(it.sa, 0, 2, 1, 2); if (it.li != null && +it.li !== 1) q.li = num(it.li, .4, 1.6, 1, 2) }
      if (it.k === 't') { q.t = String(it.t || '').slice(0, 300); q.ff = fontOk(it.ff) ? it.ff : 'Cormorant Garamond'; q.fs = num(it.fs, .01, .4, .05); if (col(it.c)) q.c = col(it.c);
        if (['left', 'right'].includes(it.al)) q.al = it.al; if (it.b) q.b = 1; if (it.it) q.it = 1; if (it.up) q.up = 1; if (it.ls) q.ls = num(it.ls, -.1, 1, 0, 3); if (it.lh) q.lh = num(it.lh, .8, 2.5, 1.25, 2);
        if (['sh', 'gl', 'em', 'ol', 'fo'].includes(it.fx)) q.fx = it.fx }
      if (it.k === 'r') { if (col(it.c)) q.c = col(it.c); if (it.h) q.h = num(it.h, .02, .3, .085) }
      if ((it.k === 'm' || it.k === 'o') && col(it.c)) q.c = col(it.c);
      if (it.t0) q.t0 = num(it.t0, 0, 1, 0, 3); if (it.t1 != null && +it.t1 < 1) q.t1 = num(it.t1, 0, 1, 1, 3);
      if (anim(it.ai)) { q.ai = it.ai; if (it.ad) q.ad = num(it.ad, .005, .5, .04, 3) } if (anim(it.ao)) { q.ao = it.ao; if (it.od) q.od = num(it.od, .005, .5, .04, 3) }
      if (anim(it.al, 'loop')) q.al = it.al; if (it.sm) q.sm = num(it.sm, 0, 1, 0, 2);
      if (it.s != null && +it.s !== 1) q.s = num(it.s, .02, 20, 1, 3); if (it.ax != null && +it.ax !== .5) q.ax = num(it.ax, -2, 3, .5, 3); if (it.ay != null && +it.ay !== .5) q.ay = num(it.ay, -2, 3, .5, 3);
      if (Array.isArray(it.ef) && it.ef.length) { q.ef = it.ef.slice(0, 6).filter(e => Array.isArray(e) && EFX[e[0]]).map(e => [e[0], ...EFX[e[0]].p.map((d, j) => d[2] === 'c' ? (col(e[1 + j]) || d[1]) : num(e[1 + j], d[2], d[3], d[1], 2))]); if (!q.ef.length) delete q.ef }
      if (it.kp && typeof it.kp === 'object') { const kp = {}; let n = 0;
        for (const k of Object.keys(it.kp)) { if (n >= 16) break; const m = /^e(\d)\.(\d)$/.exec(k); let lo = -1e4, hi = 1e4;
          if (KPROPS.includes(k)) [lo, hi] = { x: [-2, 3], y: [-2, 3.5], s: [.02, 20], r: [-7200, 7200], o: [0, 1] }[k];
          else if (m && q.ef && q.ef[+m[1]] && EFX[q.ef[+m[1]][0]].p[+m[2]] && EFX[q.ef[+m[1]][0]].p[+m[2]][2] !== 'c') { const d = EFX[q.ef[+m[1]][0]].p[+m[2]]; lo = d[2]; hi = d[3] } else continue;
          const K = (Array.isArray(it.kp[k]) ? it.kp[k] : []).slice(0, 40).filter(Array.isArray).map(a => { const z = [num(a[0], 0, 1, 0, 4), num(a[1], lo, hi, 0, 4)];
            if (a[2] === 'h') z.push('h'); else if (Array.isArray(a[2]) && a[2].length === 4) z.push(a[2].map((v, i) => num(v, i % 2 ? -3 : 0, i % 2 ? 4 : 1, 0, 3))); return z }).sort((a, b) => a[0] - b[0]);
          if (K.length) { kp[k] = K; n++ } }
        if (n) q.kp = kp }
      if (PAGES.some(g => g.k === it.pg)) q.pg = it.pg;
      if (Array.isArray(it.kf) && it.kf.length) q.kf = it.kf.slice(0, 24).filter(Array.isArray).map(k => [num(k[0], 0, 1, 0, 3), num(k[1], -2, 3, .5), num(k[2], -2, 3.5, .5), num(k[3], .02, 3, .3), num(k[4], -720, 720, 0, 1), num(k[5], 0, 1, 1, 2), num(k[6], 0, EASE.length - 1, 1, 0)]).sort((a, b) => a[0] - b[0]);
      if (q.kf && !q.kf.length) delete q.kf;
      o.items.push(q);
    }
    return o;
  }
  const size = d => JSON.stringify(d).length;

  /* ---------- whole looks to start from ---------- */
  const T = (t, ff, fs, c, x, y, w, more) => Object.assign({ l: 'c', k: 't', t, ff, fs, c, x, y, w }, more || {});
  const G = (g, l, x, y, w, more) => Object.assign({ l, k: 'g', g, x, y, w }, more || {});
  const PRESETS = [
    { id: 'royal-velvet', name: 'Royal velvet', d: { v: 2, bx: { t: 'cloth', k: 'velvet', c: '#5e1d1d', f: .7, v: .4 }, pp: { t: 'photo', c: '#f7f1e4', s: 1, e: 'deckle' }, shape: 'rect', ink: '#3b2a20', acc: '#9b625d', fn: 'Alex Brush', ft: 'Italiana', sm: .35, items: [
      G('spray.3', 'b', .02, .04, .7, { r: -8, ai: 'grow.slow.2', ad: .05, al: 'breeze.2.2' }), G('bouquet.5', 'b', 1, 1.26, .55, { r: 14, ai: 'rise.slow.2', al: 'sway.2.1' }),
      T('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', 'Amiri', .055, '#4a3a2e', .5, .2, .8, { ai: 'fade.smooth.2' }), T('{groom} & {bride}', 'Alex Brush', .13, '#3b2a20', .5, .43, .9, { ai: 'blur.slow.2', fx: 'em' }),
      T('{date}', 'Italiana', .05, '#3b2a20', .5, .6, .9, { ls: .14, up: 1, ai: 'up.out.1' }), G('band.0', 'c', .5, .83, 1.06, { ai: 'unfold.inout.2' }), G('seal-rose.0', 'c', .5, .835, .26, { r: -6, ai: 'pop.back.2' }),
      G('jasmine.0', 'i', .9, .12, .2, { r: 30, o: .85, al: 'sway.1.1' }), G('jasmine.1', 'i', .1, 1.23, .2, { r: 210, o: .85, al: 'sway.1.1' })] } },
    { id: 'moonlit-garden', name: 'Moonlit garden', d: { v: 2, bx: { t: 'gradient', c: '#0f1a2e', c2: '#2a3a5e', a: 90, v: .5 }, pp: { t: 'pearl', c: '#f3ece0', s: 1, e: 'straight', sh: .5 }, shape: 'arch', ink: '#2a2730', acc: '#a07a3c', fn: 'Great Vibes', ft: 'Cormorant Garamond', sm: .4, items: [
      G('moon.0', 'b', 1.02, .06, .36, { ai: 'glow.slow.2', al: 'levitate.2.1', kf: [[0, 1.02, .06, .36, 0, 1, 1], [.5, .95, -.02, .32, -10, 1, 1], [1, .8, -.06, .28, -20, .9, 1]] }), G('stars.0', 'b', .5, .2, 2.4, { o: .8, al: 'twinkle.2.2' }),
      G('fairy.0', 'b', .5, -.08, 1.5, { al: 'twinkle.3.1', ai: 'fade.smooth.2' }), G('farch.2', 'c', .5, .62, 1.15, { ai: 'grow.slow.2' }),
      T('{groom}\n&\n{bride}', 'Great Vibes', .1, '#2a2730', .5, .58, .8, { ai: 'float.slow.2', lh: 1.05, fx: 'fo', c: '#a07a3c' }), T('{date}', 'Cormorant Garamond', .045, '#2a2730', .5, 1.12, .9, { it: 1, ai: 'fade.smooth.2' })] } },
    { id: 'lantern-night', name: 'Lantern night', d: { v: 2, bx: { t: 'pattern', p: 'star8', c: '#16203a', c2: '#c9a24f', z: 1.1, o: .22, v: .55 }, pp: { t: 'emb-star', c: '#1c2a4a', s: 1.2, e: 'straight', sh: .2 }, shape: 'round', ink: '#f5efe3', acc: '#d9b872', fn: 'Aref Ruqaa', ft: 'Cinzel', sm: .3, items: [
      G('lantern.0', 'b', .05, -.02, .22, { al: 'pendulum.2.1', ai: 'far-down.slow.2', ad: .06 }), G('lantern.3', 'b', .95, .02, .18, { al: 'pendulum.2.1', ai: 'far-down.slow.2', ad: .07 }), G('fireflies.0', 'b', .5, .7, 1.6, { al: 'drift.2.2', o: .9 }),
      G('moon.1', 'c', .5, .22, .3, { ai: 'glow.slow.2', al: 'shimmer.2.2' }), T('{groom} & {bride}', 'Aref Ruqaa', .1, '#d9b872', .5, .5, .9, { fx: 'fo', ai: 'blur.slow.2' }), T('{date}', 'Cinzel', .04, '#f5efe3', .5, .68, .9, { ls: .2, ai: 'type.linear.2', ad: .06 }),
      G('rosette.0', 'c', .5, 1.05, .3, { o: .7, al: 'spinslow.2.1' })] } },
    { id: 'blush-minimal', name: 'Blush minimal', d: { v: 2, bx: { t: 'plain', c: '#e7cfc8', v: .25 }, pp: { t: 'cotton', c: '#fdfcf9', s: .8, e: 'deckle' }, shape: 'rect', ink: '#4a3a2e', acc: '#c98f8a', fn: 'Pinyon Script', ft: 'Montserrat', sm: .2, items: [
      T('{groom}', 'Pinyon Script', .12, '#4a3a2e', .5, .4, .9, { ai: 'left.slow.2' }), T('&', 'Pinyon Script', .07, '#c98f8a', .5, .5, .3, { ai: 'fade.smooth.2' }), T('{bride}', 'Pinyon Script', .12, '#4a3a2e', .5, .6, .9, { ai: 'right.slow.2' }),
      G('divider.1', 'c', .5, .76, .5, { c: '#c98f8a', ai: 'unfold.inout.2' }), T('{date}', 'Montserrat', .028, '#6d5b4c', .5, .84, .9, { ls: .3, up: 1, ai: 'fade.smooth.2' }), G('petal.3', 'b', .1, .2, .1, { al: 'drift.2.2', ai: 'petal.slow.2' }), G('petal.8', 'b', .92, .9, .08, { al: 'drift.2.2', ai: 'petal.slow.2', ad: .08 })] } },
    { id: 'emerald-gold', name: 'Emerald & gold', d: { v: 2, bx: { t: 'cloth', k: 'satin', c: '#173d32', f: .55, v: .45 }, pp: { t: 'brushed', c: '#e9d9a6', s: .6, e: 'straight', sh: .7 }, shape: 'arch', ink: '#173d32', acc: '#a07a3c', fn: 'Cinzel Decorative', ft: 'Cormorant Garamond', sm: .3, items: [
      G('oframe.0', 'c', .5, .68, .92, { c: '#a07a3c', ai: 'fade.smooth.2' }), T('{groom}\n&\n{bride}', 'Cinzel Decorative', .07, '#173d32', .5, .6, .8, { lh: 1.3, ai: 'zoom.slow.1' }), G('euca.4', 'b', -.08, .4, .3, { r: -20, al: 'breeze.2.1' }), G('euca.7', 'b', 1.08, .9, .3, { r: 160, al: 'breeze.2.1' }),
      G('seal-star8.3', 'c', .5, 1.1, .2, { ai: 'pop.back.2' })] } },
    { id: 'rustic-kraft', name: 'Rustic kraft', d: { v: 2, bx: { t: 'texture', k: 'linen', c: '#d6c3a5', s: 1.2, z: 2 }, pp: { t: 'kraft', c: '#c8a27a', s: 1.1, e: 'torn' }, shape: 'rect', ink: '#3b2a20', acc: '#7a5a3a', fn: 'Dancing Script', ft: 'Josefin Sans', sm: .25, items: [
      G('twine.0', 'c', .5, .3, 1.1, { r: -4, ai: 'wipe-r.inout.2' }), G('ropebow.0', 'c', .5, .3, .3, { ai: 'pop.back.2' }), T('{groom} & {bride}', 'Dancing Script', .1, '#3b2a20', .5, .55, .9, { ai: 'up.out.2' }),
      T('{day}, {date}', 'Josefin Sans', .03, '#3b2a20', .5, .7, .9, { up: 1, ls: .2, ai: 'fade.smooth.2' }), G('gyps.0', 'b', .05, 1.2, .4, { al: 'sway.2.1' }), G('olive.2', 'b', .95, .1, .45, { r: 200, al: 'breeze.2.1' })] } },
    { id: 'lotus-dawn', name: 'Lotus dawn', d: { v: 2, bx: { t: 'gradient', c: '#f6e2c9', c2: '#d4a5a5', g: 'r', v: .3 }, pp: { t: 'washi', c: '#fdfcf9', s: 1, e: 'deckle' }, shape: 'oval', ink: '#5c3a6b', acc: '#c98f8a', fn: 'Tangerine', ft: 'Cormorant Garamond', sm: .45, items: [
      G('lotus.2', 'c', .5, .25, .42, { ai: 'rise.slow.2', al: 'float.2.1' }), T('{groom} & {bride}', 'Tangerine', .14, '#5c3a6b', .5, .55, .95, { ai: 'blur.slow.2' }), G('rays.0', 'b', .5, -.1, 1.8, { o: .5, al: 'shimmer.1.2' }),
      G('butterfly.4', 'b', 1.05, .3, .14, { al: 'flutter.3.2', kf: [[0, 1.05, .3, .14, 0, 1, 1], [.4, .85, .05, .14, -20, 1, 1], [1, .2, -.15, .12, -30, 1, 1]] })] } },
    { id: 'navy-stars', name: 'Navy & stars', d: { v: 2, bx: { t: 'pattern', p: 'stars', c: '#1c2a4a', c2: '#e9d9a6', z: .9, o: .6, v: .5 }, pp: { t: 'smooth', c: '#16203a', s: .8, e: 'straight' }, shape: 'round', ink: '#f5efe3', acc: '#d9b872', fn: 'Allura', ft: 'Marcellus', sm: .3, items: [
      G('fullmoon.2', 'c', .5, .24, .34, { ai: 'glow.slow.2', al: 'shimmer.2.2' }), T('{groom} & {bride}', 'Allura', .11, '#f5efe3', .5, .52, .9, { fx: 'gl', ai: 'blur.slow.2' }), T('{date}', 'Marcellus', .04, '#d9b872', .5, .66, .9, { ls: .2, up: 1, ai: 'up.out.1' }),
      G('shoot.0', 'b', .2, .1, .5, { ai: 'far-right.slow.2', ad: .08, ao: 'fade.smooth.2', t1: .2 })] } },
    { id: 'marble-ivory', name: 'Marble & ivory', d: { v: 2, bx: { t: 'texture', k: 'marble', c: '#e9e6e1', s: 1.2, z: 3 }, pp: { t: 'emb-damask', c: '#f7f1e4', s: 1, e: 'straight' }, shape: 'rect', ink: '#3b2a20', acc: '#a07a3c', fn: 'Great Vibes', ft: 'Playfair Display', sm: .3, items: [
      G('corner.0', 'c', .14, .14, .3, { c: '#a07a3c', ai: 'wipe-r.inout.2' }), G('corner.0', 'c', .86, 1.22, .3, { r: 180, c: '#a07a3c', ai: 'wipe-l.inout.2' }), T('{groom} & {bride}', 'Great Vibes', .12, '#3b2a20', .5, .5, .9, { fx: 'em', ai: 'zoom.slow.1' }),
      T('{date}', 'Playfair Display', .04, '#3b2a20', .5, .66, .9, { it: 1, ai: 'fade.smooth.2' }), G('peony.3', 'b', -.08, 1.25, .45, { al: 'sway.1.1' })] } },
    { id: 'mehndi-marigold', name: 'Mehndi marigold', d: { v: 2, bx: { t: 'pattern', p: 'mandalas', c: '#c9764f', c2: '#f2c230', z: 1.2, o: .35, v: .4 }, pp: { t: 'handmade', c: '#f6e2c9', s: 1, e: 'deckle' }, shape: 'arch', ink: '#5a1a10', acc: '#e85d04', fn: 'Kaushan Script', ft: 'Marcellus', sm: .25, items: [
      G('garland.0', 'b', .5, -.05, 1.3, { c: '#f48c06', al: 'sway.2.1', ai: 'far-down.out.2' }), G('marigold.0', 'c', .5, .2, .2, { al: 'spinslow.2.1' }), G('diya.0', 'c', .5, 1.12, .24, { al: 'flicker.3.2' }),
      T('{groom} & {bride}', 'Kaushan Script', .1, '#5a1a10', .5, .5, .9, { ai: 'pop.back.1' }), T('{date}', 'Marcellus', .04, '#5a1a10', .5, .66, .9, { ai: 'fade.smooth.2' })] } },
    { id: 'silk-candles', name: 'Silk & candles', d: { v: 2, bx: { t: 'cloth', k: 'silk', c: '#e7cfc8', f: .7, v: .35 }, pp: { t: 'vellum', c: '#f3ece0', s: .8, e: 'straight' }, glass: 0, shape: 'round', ink: '#4a3a2e', acc: '#9b625d', fn: 'Parisienne', ft: 'Cormorant Garamond', sm: .4, items: [
      G('candle.2', 'b', -.1, 1.15, .14, { al: 'flicker.3.1' }), G('candle.4', 'b', 1.1, 1.2, .12, { al: 'flicker.3.1' }), G('bokeh.0', 'b', .5, .5, 2, { o: .7, al: 'drift.1.2' }),
      T('{groom} & {bride}', 'Parisienne', .11, '#4a3a2e', .5, .5, .9, { ai: 'float.slow.2' }), G('bow.0', 'c', .5, .18, .36, { ai: 'drop.bounce.2' })] } },
    { id: 'olive-sage', name: 'Olive & sage', d: { v: 2, bx: { t: 'cloth', k: 'linen', c: '#b9c4b3', f: .4, v: .3 }, pp: { t: 'laid', c: '#f3ece0', s: 1, e: 'deckle' }, shape: 'rect', ink: '#2f3b2c', acc: '#5e6e55', fn: 'Cormorant Upright', ft: 'Cormorant Garamond', sm: .3, items: [
      G('olive.0', 'c', .5, .2, .7, { ai: 'grow.slow.2' }), T('{groom} & {bride}', 'Cormorant Upright', .09, '#2f3b2c', .5, .5, .9, { up: 1, ls: .1, ai: 'up.out.2' }), T('{date}', 'Cormorant Garamond', .045, '#2f3b2c', .5, .64, .9, { it: 1, ai: 'fade.smooth.2' }),
      G('seal-leaf.5', 'c', .5, 1.08, .22, { ai: 'pop.back.2' }), G('fern.0', 'b', 1.1, 1.05, .45, { r: -30, al: 'breeze.2.1' })] } },
    { id: 'black-tie', name: 'Black tie', d: { v: 2, bx: { t: 'texture', k: 'concrete', c: '#2a2730', s: 1, z: 2, v: .5 }, pp: { t: 'smooth', c: '#161411', s: .6, e: 'straight' }, shape: 'rect', ink: '#e9d9a6', acc: '#c9a24f', fn: 'Bodoni Moda', ft: 'Montserrat', sm: .2, items: [
      G('oframe.3', 'c', .5, .68, .9, { c: '#c9a24f', ai: 'iris.inout.2' }), T('{groom}\n&\n{bride}', 'Bodoni Moda', .08, '#e9d9a6', .5, .58, .8, { fx: 'fo', c: '#c9a24f', up: 1, lh: 1.25, ai: 'blur.slow.2' }),
      T('{date}', 'Montserrat', .026, '#e9d9a6', .5, 1.02, .9, { up: 1, ls: .35, ai: 'fade.smooth.2' }), G('confetti.0', 'b', .5, .4, 1.8, { o: .7, al: 'drift.1.2', ai: 'drop.out.2' })] } },
    { id: 'spring-blossom', name: 'Spring blossom', d: { v: 2, bx: { t: 'pattern', p: 'florals', c: '#f6d7dc', c2: '#ffffff', z: .8, o: .6, v: .2 }, pp: { t: 'coldpress', c: '#fdfcf9', s: 1, e: 'deckle' }, shape: 'round', ink: '#5c3a6b', acc: '#d87093', fn: 'Sacramento', ft: 'Quicksand', sm: .35, items: [
      G('blossom.0', 'b', .05, .1, .2, { al: 'sway.2.1', ai: 'spin.out.1' }), G('blossom.3', 'b', .95, .2, .16, { al: 'sway.2.1', ai: 'spin.out.1', ad: .06 }), G('scatter.0', 'b', .5, .5, 1.6, { ai: 'petal.slow.2', ad: .1, al: 'drift.2.1' }),
      T('{groom} & {bride}', 'Sacramento', .12, '#5c3a6b', .5, .5, .9, { ai: 'float.slow.2' }), T('{date}', 'Quicksand', .035, '#5c3a6b', .5, .64, .9, { up: 1, ls: .2, ai: 'fade.smooth.2' })] } },
  ];

  /* the timeline's pages, as fractions of the scroll (the engine's own lengths; the ending runs to the end) */
  const PAGES = (() => { const L = [['card', 'Cover', 3.6], ['open', 'Bismillah', 6.5], ['invite', 'Invitation', 5.5], ['couple', 'Couple', 9], ['date', 'Date', 5.5], ['time', 'Time', 5.5], ['venue', 'Venue', 6.5], ['verse', 'Verse', 7], ['end', 'Ending', 8]];
    const T = L.reduce((s, x) => s + x[2], 0); let a = 0; return L.map(([k, n, d]) => { const o = { k, n, a: a / T, b: (a + d) / T }; a += d; return o }) })();

  window.OWNP = { EFX, KPROPS, bez, prop, fxFilter, TEX, HP, HPB, hpName, edged, isPhoto, TONES, EDGES, PATS, CLOTHS, EASE, STR, SPD, IN, LOOP, PRESETS, PAGES, LIMIT, paper, paperCount, background, drawPattern, cloth, anim, animCount, state, apply, node, clean, size, loadFont, family, fontOk, clamp, lerp, rng };
})();
