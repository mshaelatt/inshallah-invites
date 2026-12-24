/* Olive Cradle (Aqiqah): handmade oat paper on a table in morning light. Behind the invitation lies a torn sheet of
   olive deckle paper; pressed olive sprigs, dried flat and a little translucent, are laid at its corners leaf by leaf,
   and a glazed square tile with a geometric Kufic-style maze is set beside it. Leaf shadows from a window drift slowly. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, paperTile, fillTile, glow, grain, vignette, at, prog, smooth, rr, grainCSS, deckle } from '../lib.js';

const CHILD = { label: 'A verse on children', ayah: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ', ayahMeaning: 'My Lord, grant me from Yourself a good offspring. You hear every prayer.', ayahRef: 'Surah Aal-Imran · 3:38', short: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً', shortMeaning: 'My Lord, grant me from Yourself a good offspring.', dua: 'بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ', duaMeaning: 'May Allah bless you in the gift He has given you. May you thank the Giver, may the child grow strong, and may you be granted its goodness.' };
const EDGE = deckle(22, 40, 1.1);

/* a square-Kufic style maze: an 8x8 grid of interlocking hooks, symmetric in four quarters (ornament, not lettering) */
const MAZE = (() => { const r = rng(41), q = []; for (let y = 0; y < 4; y++) { q.push([]); for (let x = 0; x < 4; x++) q[y].push(r() < .55 ? 1 : 0); } q[0][0] = 1; q[3][3] = 0; q[1][1] = 1;
  const M = []; for (let y = 0; y < 8; y++) { M.push([]); for (let x = 0; x < 8; x++) { const a = x < 4 ? x : 7 - x, b = y < 4 ? y : 7 - y; M[y].push(q[Math.min(a, b)][Math.max(a, b)]); } } return M; })();

export default {
  name: 'Olive Cradle', theme: '#e9e0cc',
  fn: "'Marcellus',Georgia,serif", ft: "'EB Garamond',Georgia,serif",
  vcol: ['#b9ad8f', '#e9e0cc', '#7d8456'],
  demo: { groom: { name: 'Maryam Zayd', short: 'Maryam', parents: 'daughter of Zayd & Amira' }, solo: true, event: { label: 'Aqiqah' },
    intro: { line1: 'With gratitude to Almighty Allah', line2: 'We invite you to the Aqiqah of our little one' }, closing: { english: 'Your presence and du’as for our child mean the world to us.' }, blessing: CHILD },
  css: `@import url('https://fonts.googleapis.com/css2?family=Marcellus&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
body.x-olive-cradle{--bg:#e9e0cc;--ink:#3f4228;--soft:#6b6a4c;--name:#4f5a2a;--acc:#7d8456;--door:#f3ecdc;--seal:#6f7a3e;--seal2:#9aa266;--sealInk:#f3ecdc;--uiSoft:#3f4228;
 --mk:linear-gradient(160deg,#4f5a2a,#8d9558 45%,#4f5a2a 70%,#a3a86e)}
body.x-olive-cradle #card{filter:drop-shadow(0 16px 26px rgba(70,60,30,.28)) drop-shadow(0 2px 3px rgba(70,60,30,.2))}
/* phones: the card's shadow is painted on the table by the scene, not by a live filter round moving words */
body.x-olive-cradle.lite #card{filter:none}
body.x-olive-cradle #card:before{content:"";position:absolute;inset:0;clip-path:${EDGE};background:${grainCSS(.22, .8)},radial-gradient(120% 90% at 30% 20%,#f8f2e4,#efe6d2 60%,#e6dbc2)}
body.x-olive-cradle #card:after{content:"";position:absolute;inset:16px;pointer-events:none;border:1px solid rgba(111,122,62,.55);box-shadow:inset 0 0 0 4px rgba(0,0,0,0),inset 0 0 0 5px rgba(111,122,62,.3)}
body.x-olive-cradle .nm{font-family:'Marcellus',serif;letter-spacing:.02em;line-height:1.08}
body.x-olive-cradle .amp{font-family:'EB Garamond',serif;font-style:italic;color:var(--acc)}
body.x-olive-cradle .k{font-family:'Marcellus',serif;letter-spacing:.34em;color:#7d8456}
body.x-olive-cradle .day,body.x-olive-cradle .tm,body.x-olive-cradle .vn{font-family:'Marcellus',serif;font-weight:400}
body.x-olive-cradle .rule{height:10px;background:radial-gradient(ellipse 5px 2.5px at 50% 50%,#7d8456 98%,transparent) 0 50%/16px 10px repeat-x;opacity:.8}
body.x-olive-cradle .door{background:${grainCSS(.22, .8)},#f3ecdc;box-shadow:0 14px 30px rgba(70,60,30,.25)}
body.x-olive-cradle .btn{background:rgba(243,236,220,.95);color:#3f4228}body.x-olive-cradle .btn.solid{background:#4f5a2a;border-color:#4f5a2a;color:#f3ecdc}`,

  draw(api) {
    const oat = () => cached(api, 'oat', () => paperTile('#e9e0cc', 12, 1.2, 384));
    /* the olive deckle sheet behind the card: torn edge, pulp texture, a little darker at the fibres */
    const sheet = (w, h) => cached(api, 'sheet' + Math.round(w), () => { const pad = 30, [c, q] = canvas(w + pad * 2, h + pad * 2), r = rng(8), P = [], n = 60;
      const edge = (x0, y0, x1, y1) => { for (let i = 0; i < n; i++) { const f = i / n; P.push([x0 + (x1 - x0) * f + (r() - .5) * 5, y0 + (y1 - y0) * f + (r() - .5) * 5]); } };
      edge(pad, pad, pad + w, pad); edge(pad + w, pad, pad + w, pad + h); edge(pad + w, pad + h, pad, pad + h); edge(pad, pad + h, pad, pad);
      q.save(); q.shadowColor = 'rgba(60,55,25,.3)'; q.shadowBlur = 14; q.shadowOffsetY = 6; q.beginPath(); P.forEach(p => q.lineTo(...p)); q.closePath(); q.fillStyle = '#7f8656'; q.fill(); q.restore();
      q.save(); q.clip(); q.globalCompositeOperation = 'multiply'; fillTile(q, paperTile('#c9c6a4', 33, 1.6, 256), 0, 0, c.width, c.height); q.restore();
      q.strokeStyle = 'rgba(214,214,170,.5)'; q.lineWidth = 1.2; q.beginPath(); P.forEach(p => q.lineTo(...p)); q.closePath(); q.stroke(); return { c, pad }; });
    /* one pressed olive leaf: narrow, silvery underneath, with a midrib and faint side veins */
    const leaf = (q, L, w, k) => { const top = ['#6d7a45', '#7f8a55', '#8e9468'][k % 3], under = '#aab094';
      q.beginPath(); q.moveTo(0, 0); q.bezierCurveTo(L * .3, -w, L * .75, -w * .8, L, 0); q.bezierCurveTo(L * .75, w * .8, L * .3, w, 0, 0);
      const gr = q.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, k % 2 ? under : top); gr.addColorStop(1, k % 2 ? top : under); q.fillStyle = gr; q.globalAlpha = .9; q.fill(); q.globalAlpha = 1;
      q.strokeStyle = 'rgba(230,232,200,.55)'; q.lineWidth = .9; q.beginPath(); q.moveTo(L * .02, 0); q.quadraticCurveTo(L * .5, -w * .08, L * .97, 0); q.stroke();
      q.strokeStyle = 'rgba(60,66,32,.25)'; q.lineWidth = .5; for (let i = 1; i < 6; i++) { const x = L * i / 6.5; q.beginPath(); q.moveTo(x, 0); q.lineTo(x + L * .08, -w * .55); q.moveTo(x, 0); q.lineTo(x + L * .08, w * .55); q.stroke(); } };
    /* a sprig: a gently curved stem with pairs of leaves, n of which are already laid down, and two small olives */
    const sprig = (g, x, y, ang, S, n, seed) => { if (n <= 0) return; const r = rng(seed); g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = Math.min(1, n);
      g.strokeStyle = '#6b5e3c'; g.lineWidth = Math.max(1.2, S * .012); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(S * .5, -S * .06, S, S * .02); g.stroke(); g.globalAlpha = 1;
      const K = 9; for (let i = 0; i < K; i++) { const a = smooth(0, 1, n - i); if (a <= 0) break; const f = (i + .7) / (K + .5), px = S * f, py = -S * .06 * 4 * f * (1 - f) + S * .02 * f, side = i % 2 ? 1 : -1, L = S * (.26 - f * .08);
        g.save(); g.translate(px, py); g.rotate(side * (.55 + r() * .25) + (f - .5) * .1); g.globalAlpha = a; g.shadowColor = 'rgba(50,45,20,.22)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5 * (1 + (1 - a) * 5); leaf(g, L, L * .14, i); g.restore(); }
      if (n > K - 1) for (const [fx, fy] of [[.55, .09], [.62, .12]]) { const a = smooth(K - 1, K, n); g.globalAlpha = a; const og = g.createRadialGradient(S * fx - 2, S * fy - 2, 1, S * fx, S * fy, S * .035); og.addColorStop(0, '#9a9a62'); og.addColorStop(1, '#4b4e22'); g.fillStyle = og; g.beginPath(); g.ellipse(S * fx, S * fy, S * .035, S * .027, .4, 0, TAU); g.fill(); }
      g.restore(); };
    /* phones: leaves already laid are kept as a picture; only the leaf being laid is drawn */
    const sprig2 = (g, x, y, ang, S, n, seed) => { if (!api.lite) return sprig(g, x, y, ang, S, n, seed); if (n <= 0) return; const st = Math.min(10, Math.ceil(n * 6) / 6), m = S * .45, D = api.DPR;
      const L = cached(api, 'sprig' + seed, () => { const [c, q] = canvas((S + m * 2) * D, m * 2 * D); return { c, q, n: -1 }; });
      if (L.n !== st) { L.n = st; L.q.setTransform(1, 0, 0, 1, 0, 0); L.q.clearRect(0, 0, L.c.width, L.c.height); L.q.scale(D, D); sprig(L.q, m, m, 0, S, st, seed); }
      g.save(); g.translate(x, y); g.rotate(ang); g.drawImage(L.c, -m, -m, S + m * 2, m * 2); g.restore(); };
    /* the glazed tile: cream glaze, olive maze raised under the glaze, crazing and a window reflection */
    const tile = s => cached(api, 'tile' + Math.round(s), () => { const pad = 14, [c, q] = canvas(s + pad * 2, s + pad * 2); q.translate(pad, pad);
      q.save(); q.shadowColor = 'rgba(60,50,25,.35)'; q.shadowBlur = 10; q.shadowOffsetY = 5; rr(q, 0, 0, s, s, s * .05); q.fillStyle = '#ece3c8'; q.fill(); q.restore();
      const m = s * .1, cs = (s - m * 2) / 8; q.fillStyle = '#5f6b34';
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if (MAZE[y][x]) { q.fillRect(m + x * cs, m + y * cs, cs * .78, cs * .78); if (x < 7 && MAZE[y][x + 1]) q.fillRect(m + x * cs + cs * .7, m + y * cs, cs * .3, cs * .78); if (y < 7 && MAZE[y + 1][x]) q.fillRect(m + x * cs, m + y * cs + cs * .7, cs * .78, cs * .3); }
      q.strokeStyle = '#5f6b34'; q.lineWidth = s * .018; rr(q, m * .45, m * .45, s - m * .9, s - m * .9, s * .03); q.stroke();
      const gl = q.createLinearGradient(0, 0, s, s); gl.addColorStop(0, 'rgba(255,255,255,.35)'); gl.addColorStop(.25, 'rgba(255,255,255,0)'); gl.addColorStop(.7, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(60,50,20,.15)'); q.fillStyle = gl; rr(q, 0, 0, s, s, s * .05); q.fill();
      q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.moveTo(s * .1, s * .05); q.lineTo(s * .3, s * .05); q.lineTo(s * .12, s * .3); q.lineTo(s * .05, s * .3); q.closePath(); q.fill();
      const r = rng(3); q.strokeStyle = 'rgba(90,80,50,.18)'; q.lineWidth = .5; for (let i = 0; i < 16; i++) { let x = r() * s, y = r() * s; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - .5) * s * .2; y += (r() - .5) * s * .2; q.lineTo(x, y); } q.stroke(); }
      return { c, pad }; });
    /* leaf shadows from a window, very soft, drawn small and scaled up */
    const gobo = () => cached(api, 'gobo', () => { const [c, q] = canvas(200, 160), r = rng(17); q.filter = 'blur(5px)'; q.fillStyle = '#3c3a20';
      for (let i = 0; i < 26; i++) { const x = r() * 200, y = r() * 160; q.save(); q.translate(x, y); q.rotate(r() * TAU); q.beginPath(); q.ellipse(0, 0, 14 + r() * 10, 4 + r() * 3, 0, 0, TAU); q.fill(); q.restore(); }
      q.strokeStyle = '#3c3a20'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, 40); q.bezierCurveTo(60, 60, 120, 30, 200, 70); q.stroke(); return c; });
    document.body.classList.toggle('lite', !!api.lite);
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), side = (W - C.w) / 2, wide = side > 140;
      const base = () => { const g = api.cx2(); fillTile(g, oat(), 0, 0, W, H);
      const L = g.createLinearGradient(W, 0, 0, H); L.addColorStop(0, 'rgba(255,248,226,.4)'); L.addColorStop(.55, 'rgba(255,248,226,0)'); L.addColorStop(1, 'rgba(90,80,40,.14)'); g.fillStyle = L; g.fillRect(0, 0, W, H); };
      if (api.lite) api.still('oat', 0, 1, base); else base();
      /* the olive sheet slides in under the card as it opens */
      const op = smooth(0, 1, prog(api, u, 'open', 0, 2.4)), sw = C.w * (wide ? 1.22 : 1.1), sh = C.h * 1.06, S = sheet(sw, sh);
      g.save(); g.translate(C.x + C.w / 2 + (wide ? C.w * .08 : 6) * op, C.y + C.h / 2 + (1 - op) * 20); g.rotate(.035 * op - .01); g.globalAlpha = .3 + .7 * op; g.drawImage(S.c, -sw / 2 - S.pad, -sh / 2 - S.pad); g.restore();
      /* sprigs laid leaf by leaf through the invitation */
      const n1 = prog(api, u, 'invite', 0, 5) * 10, n2 = prog(api, u, 'date', 0, 5) * 10, sz = wide ? Math.min(side * 1.05, 300) : Math.min(W * .55, 230);
      if (wide) { sprig2(g, C.x - sz * .78, C.y + C.h * .08, .35, sz, n1, 5); sprig2(g, C.x + C.w + sz * .82, C.y + C.h * .9, Math.PI + .3, sz, n2, 9); }
      else { sprig2(g, C.x - sz * .1, C.y - Math.min(C.y * .45, 30), -.05, sz, n1, 5); sprig2(g, C.x + C.w + sz * .1, C.y + C.h + Math.min((H - C.y - C.h) * .45, 30), Math.PI - .05, sz, n2, 9); }
      /* the tile is set down at the couple's names */
      const tp = smooth(0, 1, prog(api, u, 'couple', .3, 1.6)), ts = wide ? Math.min(side * .55, 150) : Math.min(H - C.y - C.h, C.y) * .82;
      if (tp > 0 && ts > 30) { const Ti = tile(ts), x = wide ? C.x - side * .52 : W - ts * .62, y = wide ? C.y + C.h * .62 : Math.max(4, C.y - ts * .9), lift = (1 - tp) * 18;
        g.save(); g.globalAlpha = tp; g.translate(x, y - lift); g.rotate(wide ? -.08 : .06); g.drawImage(Ti.c, -Ti.pad - ts / 2, -Ti.pad - ts / 2 + ts / 2); g.restore(); }
      /* window light: drifting leaf shadows, and warmth gathering towards the end */
      g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .16; const gw = Math.max(W, H) * 1.3, ox = Math.sin(t * .05) * W * .04; g.drawImage(gobo(), -W * .15 + ox, -H * .1 + Math.cos(t * .04) * H * .02, gw, gw * .8); g.restore();
      glow(g, W * .85, H * .1, Math.max(W, H) * .7, '#fff4d8', .18 + .1 * smooth(.6, 1, T.P));
      if (api.lite) { const Z = cached(api, 'cardsh', () => { const k = .25, m = 60, [c, q] = canvas((C.w + m * 2) * k, (C.h + m * 2) * k); q.scale(k, k); q.shadowColor = 'rgba(70,60,30,.4)'; q.shadowBlur = 40 * k; q.shadowOffsetY = 14 * k; q.fillStyle = '#6b6240'; q.fillRect(m + 5, m + 5, C.w - 10, C.h - 10); return { c, m }; });
        g.save(); g.globalAlpha = op; g.drawImage(Z.c, C.x - Z.m, C.y - Z.m, C.w + Z.m * 2, C.h + Z.m * 2); g.restore(); }
      vignette(api, .22, '70,60,30', .45); grain(api, .04, t);
    };
  }
};
