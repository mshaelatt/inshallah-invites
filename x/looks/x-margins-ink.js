/* Margins & Ink (Literature Fest): an open book page of cream laid paper, its chain lines and laid lines showing in the
   light, the printed text block running round the card. As the invitation opens a drop of fountain-pen ink falls and
   spreads into a blot that feathers into the fibres; then, part by part, a reader's notes appear in the margins in
   sepia and blue-black ink: underlines, a bracket, a star, "yes!", "read aloud", "cf. ch. 3". A last small blot at
   the ending. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth } from '../lib.js';

const PROSE = ('There is a kind of evening that belongs to readers. The lamps are low, the chairs are pulled close, and somebody opens a book ' +
  'at the page they have marked with a ticket or a leaf. Nobody hurries. A sentence is read twice because it deserved it, and a ' +
  'stranger in the second row nods as if the words had been written for him alone. Afterwards there is tea, and argument, and the ' +
  'small pleasure of a title written on the back of a hand so that it will not be forgotten on the way home. Books are lent and ' +
  'never returned, which is how friendships begin. The writers sign their names slowly, a little embarrassed, and the pens run dry ' +
  'by nine. Outside the rain keeps time on the awnings while inside the pages turn, and the room smells of paper and cardamom. ').split(' ');
const NOTES = [['yes!', 0], ['read aloud', 1], ['cf. ch. 3', 0], ['beautiful', 1], ['?', 0], ['so true', 1], ['underline this', 0], ['!!', 1], ['remember', 0]];

export default {
  name: 'Margins & Ink', theme: '#eee4cc',
  fn: "'Cormorant Garamond',Garamond,serif", ft: "'EB Garamond',Garamond,Georgia,serif",
  vcol: ['#eee4cc', '#d8caa8', '#2a2a3a'],
  demo: { groom: { name: 'Malabar Literature Festival', short: 'MLF', parents: 'by Al Noor Readers’ Circle' }, solo: true, event: { label: 'Literature festival' },
    bismillah: false, arabic: false, ending: 'Read on.', blessing: { show: false },
    intro: { line1: 'Books, writers and long conversations', line2: 'You are invited to' }, closing: { english: 'Entry is free. Bring a book to swap.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=La+Belle+Aurore&display=swap');
body.x-margins-ink{--bg:#eee4cc;--ink:#2b2622;--soft:#6a5e50;--name:#1f2340;--acc:#7a3b1e;--door:#f5eedc;--seal:#1f2340;--seal2:#3a4070;--sealInk:#f5eedc;--uiSoft:#2b2622;
 --mk:linear-gradient(90deg,#1f2340,#3a4070)}
body.x-margins-ink #card:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(120,100,60,.05) 0 1px,transparent 1px 34px),repeating-linear-gradient(0deg,rgba(120,100,60,.035) 0 1px,transparent 1px 3px),#f6efdd;
 box-shadow:0 1px 2px rgba(60,40,10,.2),0 22px 44px rgba(60,40,10,.25);border-radius:2px}
body.x-margins-ink #card:after{content:"";position:absolute;inset:14px;border:1px solid rgba(122,59,30,.35);outline:1px solid rgba(122,59,30,.18);outline-offset:4px;pointer-events:none}
body.x-margins-ink .nm{font-weight:600;font-style:italic;line-height:1.05}
body.x-margins-ink .amp{font-style:italic;color:#7a3b1e}
body.x-margins-ink .k{font-family:'EB Garamond',serif;letter-spacing:.3em;color:#7a3b1e}
body.x-margins-ink .day{font-family:'Cormorant Garamond',serif;font-weight:500}
body.x-margins-ink .tm,body.x-margins-ink .vn{font-family:'Cormorant Garamond',serif;font-weight:600}
body.x-margins-ink .en{font-family:'Cormorant Garamond',serif;font-style:italic}
body.x-margins-ink .rule{height:1px;background:#7a3b1e}
body.x-margins-ink .orn{color:#7a3b1e}
body.x-margins-ink .door{background:#f5eedc}
body.x-margins-ink #seal{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:600}
body.x-margins-ink .btn{background:#f6efdd;color:#2b2622;border-color:rgba(0,0,0,.12)}body.x-margins-ink .btn.solid{background:#1f2340;color:#f6efdd;border-color:#1f2340}`,

  draw(api) {
    /* laid paper: fine laid lines, wider chain lines, cloudy pulp */
    const paper = () => cached(api, 'pap', () => { const [w, h] = lowres(api, .5), n = noise(14), m = noise(91), cw = Math.max(20, w / 18);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 40, py / 40, 4), f = fbm(m, px / 2, py / 9, 2), chain = Math.exp(-Math.pow(((px % cw) - cw / 2) / 1.2, 2)) * .03,
        laid = (py % 2 < 1 ? .012 : 0), k = .96 + (v - .5) * .08 + (f - .5) * .03 - chain - laid; return [240 * k, 230 * k, 206 * k]; }); });
    /* the printed text, set once round the card */
    const text = () => cached(api, 'txt' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || W < 600, [c, g] = canvas(W, H);
      const fs = mob ? 10.5 : 14, lh = fs * 1.55, mx = mob ? 14 : Math.max(36, W * .06); g.font = `${fs}px 'EB Garamond',Garamond,serif`; g.fillStyle = 'rgba(40,32,26,.78)'; g.textBaseline = 'alphabetic';
      const blocks = mob ? [[mx, 18, W - mx * 2 - 62, C.y - 28], [mx, C.y + C.h + 14, W - mx * 2 - 62, H - C.y - C.h - 22]] : [[mx, 60, C.x - mx - 34, H - 120], [C.x + C.w + 34, 60, W - C.x - C.w - 34 - mx, H - 120]];
      const lines = []; let wi = 0;
      blocks.forEach(([bx, by, bw, bh]) => { if (bw < 60 || bh < lh) return; for (let y = by + fs; y < by + bh; y += lh) { const words = []; let lw = 0;
        while (true) { const wd = PROSE[wi % PROSE.length], ww = g.measureText(wd).width, sp = g.measureText(' ').width; if (lw + ww > bw && words.length) break; words.push([wd, ww]); lw += ww + sp; wi++; }
        const gap = words.length > 1 ? (bw - words.reduce((a, q) => a + q[1], 0)) / (words.length - 1) : 0; let x = bx; words.forEach(([wd, ww]) => { g.fillText(wd, x, y); x += ww + gap; });
        lines.push([bx, y, bw]); } });
      if (!mob) { g.font = `italic ${fs * .9}px 'EB Garamond',serif`; g.textAlign = 'center'; g.fillText('— 211 —', C.x / 2, H - 34); g.fillText('— 212 —', C.x + C.w + (W - C.x - C.w) / 2, H - 34); }
      return { c, lines, fs, lh }; });
    /* an ink blot: a ragged shape that feathers out into the paper, with a darker rim where it dries */
    const blot = (R, seed) => cached(api, 'bl' + seed + ':' + Math.round(R), () => { const s = Math.ceil(R * 2.6), [c, g] = canvas(s, s), n = noise(seed), r = rng(seed), o = s / 2;
      const im = g.createImageData(s, s), d = im.data;
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const dx = x - o, dy = y - o, a = Math.atan2(dy, dx), rr = Math.hypot(dx, dy) / R, edge = .78 + fbm(n, Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, 4) * .5 + fbm(n, x / 6, y / 6, 2) * .12;
        const inside = smooth(edge + .05, edge - .05, rr), rim = Math.exp(-Math.pow((rr - edge + .06) / .05, 2)) * .5, feather = smooth(edge + .25, edge, rr) * .18 * fbm(n, x / 3 + 9, y / 3, 2);
        const A = Math.min(1, inside * .82 + rim * inside + feather), i = (y * s + x) * 4; d[i] = 22; d[i + 1] = 26; d[i + 2] = 58; d[i + 3] = A * 255; }
      g.putImageData(im, 0, 0);
      for (let k = 0; k < 9; k++) { const a = r() * TAU, dd = R * (1.1 + r() * .9), rs = R * (.03 + r() * .07); g.fillStyle = 'rgba(22,26,58,.85)'; g.beginPath(); g.arc(o + Math.cos(a) * dd, o + Math.sin(a) * dd, rs, 0, TAU); g.fill(); }
      return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || W < 600;
      g.drawImage(paper(), 0, 0, W, H);
      const TX = text(); g.drawImage(TX.c, 0, 0);
      /* the book's gutter shadow along one side and a warm reading light */
      const gs = g.createLinearGradient(0, 0, W * .08, 0); gs.addColorStop(0, 'rgba(70,50,20,.22)'); gs.addColorStop(1, 'rgba(70,50,20,0)'); g.fillStyle = gs; g.fillRect(0, 0, W * .08, H);
      const s0 = api.seg('open') || api.seg('invite'), se = api.seg('end');
      /* the first blot, spreading */
      if (s0) { const d = raw - s0.a - .2, R = mob ? 26 : Math.min(60, C.x * .16); if (d > 0) { const k = smooth(0, 1, d / 2.2), bx = mob ? W - 46 : C.x * .5 + C.x * .22, by = mob ? C.y * .48 : C.y + C.h * .16, im = blot(R, 7);
        g.save(); g.globalAlpha = Math.min(1, d * 3) * .92; g.beginPath(); g.arc(bx, by, im.width / 2 * (.15 + k * .85), 0, TAU); g.clip(); g.drawImage(im, bx - im.width / 2, by - im.height / 2); g.restore(); } }
      /* the reader's notes, one per part, in the margins */
      const parts = ['invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'].map(k => api.seg(k)).filter(Boolean), Lz = TX.lines, r = rng(5);
      const picks = cached(api, 'picks' + Lz.length, () => { const out = [], used = new Set(); for (let i = 0; i < NOTES.length && Lz.length; i++) { let j = Math.floor(r() * Lz.length), tries = 0; while ([...used].some(q => Math.abs(q - j) < 3) && tries++ < 60) j = Math.floor(r() * Lz.length); used.add(j); out.push(j); } return out; });
      const NS = mob ? NOTES.filter(n => n[0].length <= 9) : NOTES; NS.forEach(([note, inkI], i) => { const sg = parts[Math.min(parts.length - 1, Math.floor(i * parts.length / NS.length))]; if (!sg || picks[i] == null) return;
        const d = raw - sg.a - .4 - (i * parts.length / NS.length % 1) * 3; if (d <= 0) return; const [lx, ly, lw] = Lz[picks[i]], ink = inkI ? 'rgba(30,34,80,.85)' : 'rgba(110,60,30,.85)';
        const ku = smooth(0, 1, d / .9), kw = smooth(0, 1, (d - .6) / 1);
        /* an underline under part of the printed line */
        const u0 = lx + lw * (.1 + (i * .17) % .4), u1 = u0 + lw * (.3 + (i % 3) * .1); g.strokeStyle = ink; g.lineWidth = mob ? 1 : 1.3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(u0, ly + 3); g.quadraticCurveTo((u0 + u1) / 2, ly + 4.5 + (i % 2), u0 + (u1 - u0) * ku, ly + 2.5); g.stroke();
        /* the note itself, written beside it */
        if (kw > 0) { const fs = mob ? 12 : 19; g.save(); g.font = `${fs}px 'La Belle Aurore',cursive`; const tw = g.measureText(note).width, side = lx + lw / 2 < W / 2;
          let nx = side ? Math.max(6, lx - tw - 8) : Math.min(W - tw - 6, lx + lw + 8); if (mob) nx = lx + lw + 6; else if (nx < 4 || nx + tw > W - 4) nx = Math.min(W - tw - 8, u1 + 6); const ny = ly - fs * .35;
          g.beginPath(); g.rect(nx - 2, ny - fs, (tw + 4) * kw, fs * 1.6); g.clip(); g.fillStyle = ink; g.translate(nx, ny); g.rotate(-.06); g.fillText(note, 0, 0); g.restore(); } });
      /* a small last blot at the ending */
      if (se) { const d = raw - se.a - .8, R = mob ? 12 : 22; if (d > 0) { const k = smooth(0, 1, d / 1.6), bx = mob ? 40 : C.x + C.w + (W - C.x - C.w) * .3, by = mob ? C.y + C.h + (H - C.y - C.h) * .55 : C.y + C.h * .86, im = blot(R, 19);
        g.save(); g.globalAlpha = .9; g.beginPath(); g.arc(bx, by, im.width / 2 * (.1 + k * .9), 0, TAU); g.clip(); g.drawImage(im, bx - im.width / 2, by - im.height / 2); g.restore(); } }
      vignette(api, .25, '70,45,10', .45); grain(api, .04, t);
    };
  }
};
