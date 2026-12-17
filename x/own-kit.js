/* Your own design: what the card editor (make-your-own.html) and the invitation (x/looks/x-own.js) share.
   A design is cfg.own = {v, bg, paper, shape, ink, acc, fn, ft, items}. Every item sits on one of three layers:
   'c' the front cover (seen before the card opens), 'i' the inside of the card (under the wording of every page) and
   'b' around the card (on the background). x, y (the item's centre) and w (its width) are in card widths from the
   card's top-left corner, so a design looks the same at every size; items may sit outside the card.
   Item kinds: e picture, t text, r ribbon, m Inshallah calligraphy, o divider ornament. */
(function () {
  const A = '/assets/own/';
  const BG = [
    ['linen', 'Oatmeal linen'], ['g', 'Swaying Garden'], ['m', 'Moonlit Clouds'], ['v', 'Embossed Ivory'], ['n', 'Silk folds'], ['c', 'Burgundy velvet'],
    ['j', 'Jaali light'], ['r', 'Night jasmine'], ['w', 'Emerald velvet'], ['e', 'Ebru marbling'], ['h', 'Sheesh Mahal'], ['chateau', 'Château garden'],
    ['x-mihrab', 'Mihrab night'], ['x-pearl-curtain', 'Pearl curtain'], ['x-emerald-ballroom', 'Emerald ballroom'], ['x-date-palm-dusk', 'Palms at dusk'],
    ['x-cradle-moon', 'Cradle moon'], ['x-lantern-glow', 'Lantern glow'], ['x-henna', 'Henna kraft'], ['x-kasavu', 'Kasavu lamps'], ['x-mandap', 'Mandap'],
    ['x-rosewindow', 'Rose window'], ['x-stone-sand', 'Stone & sand'], ['x-velvet-curtain-rise', 'Theatre curtain'], ['x-porcelain-tea-party', 'Porcelain'],
    ['x-seed-paper', 'Seed paper'], ['x-olive-cradle', 'Olive branch'], ['x-diya-constellation', 'Diya lights'], ['x-deco-noir', 'Deco noir'],
    ['x-snow-globe', 'Winter night'], ['x-threshold-kolam', 'Kolam'], ['x-long-table-linen', 'Long table']];
  const COLOURS = ['#ddd5c7', '#f3ece0', '#e9dccd', '#d7c4ad', '#c9b8a6', '#b9c4b3', '#8fa58a', '#5e6e55', '#2f3b2c', '#e7cfc8', '#c98f8a', '#7e1d1b', '#4e0e0c',
    '#d6c7e0', '#1c2a4a', '#0f1a2e', '#2a2730', '#161411'];
  const EL = [
    ['rose', 'Rose', 'Flowers', .22], ['ranun', 'Ranunculus', 'Flowers', .24], ['anem', 'Anemone', 'Flowers', .22], ['jas', 'Jasmine sprig', 'Flowers', .16], ['pet', 'Petal', 'Flowers', .07],
    ['spray', 'Corner spray', 'Arrangements', .55], ['bouquet', 'Bouquet', 'Arrangements', .5], ['garland', 'Garland', 'Arrangements', .9], ['wreath', 'Wreath', 'Arrangements', .75],
    ['euca', 'Eucalyptus', 'Greenery', .18], ['leaf', 'Leaf', 'Greenery', .12],
    ['moon', 'Crescent moon', 'Sky', .3], ['cloud1', 'Cloud', 'Sky', .6], ['cloud2', 'Cloud', 'Sky', .6], ['cloud3', 'Cloud', 'Sky', .6], ['cloud4', 'Cloud', 'Sky', .6],
    ['seal', 'Rose wax seal', 'Seals & ribbons', .25], ['twine', 'Jute twine', 'Seals & ribbons', 1.05],
    ['frame', 'Ornate frame', 'Frames & marks', .96]];
  const PAPERS = [
    ['deckle', 'Deckle cotton', 'photo', ''], ['deckle-blush', 'Deckle blush', 'photo', 'sepia(.22) saturate(1.25) hue-rotate(-32deg) brightness(.99)'],
    ['deckle-sage', 'Deckle sage', 'photo', 'sepia(.3) hue-rotate(48deg) saturate(.55) brightness(.95)'], ['deckle-kraft', 'Deckle kraft', 'photo', 'sepia(.7) saturate(1.1) hue-rotate(-12deg) brightness(.8)'],
    ['deckle-grey', 'Deckle stone', 'photo', 'grayscale(.8) brightness(.93)'],
    ['ivory', 'Smooth ivory', '#f7f1e4'], ['white', 'Bright white', '#fdfcf9'], ['blush', 'Blush', '#f1dcd5'], ['sage', 'Sage', '#d6dccb'], ['sand', 'Sand', '#e6d6bd'],
    ['navy', 'Midnight', '#16203a'], ['emerald', 'Emerald', '#173d32'], ['oxblood', 'Oxblood', '#4e1412'], ['black', 'Black', '#161411'], ['glass', 'Frosted glass', 'glass']];
  const SHAPES = [['rect', 'Square corners'], ['round', 'Rounded'], ['arch', 'Arch'], ['oval', 'Oval top']];
  const FONTS = [['Alex Brush', 'cursive'], ['Great Vibes', 'cursive'], ['Pinyon Script', 'cursive'], ['Parisienne', 'cursive'], ['Italiana', 'serif'],
    ['Cormorant Garamond', 'serif'], ['Playfair Display', 'serif'], ['Cinzel', 'serif'], ['Marcellus', 'serif'], ['Montserrat', 'sans-serif'], ['Josefin Sans', 'sans-serif'],
    ['Amiri', 'serif'], ['Aref Ruqaa', 'serif'], ['Reem Kufi', 'sans-serif']];
  const TOKENS = [['{groom}', 'Groom'], ['{bride}', 'Bride'], ['{groomFull}', 'Groom full name'], ['{brideFull}', 'Bride full name'], ['{date}', 'Date'],
    ['{day}', 'Weekday'], ['{time}', 'Time'], ['{event}', 'Event'], ['{venue}', 'Venue'], ['{place}', 'Place'], ['{line1}', 'Opening line'], ['{line2}', 'Invitation line']];
  const H = 1106 / 816; /* the card's height in card widths */
  const DEFAULT = {
    v: 1, bg: 'linen', paper: 'deckle', shape: 'rect', ink: '#3b2a20', acc: '#9b625d', fn: 'Alex Brush', ft: 'Italiana',
    items: [
      { l: 'b', k: 'e', id: 'spray', x: .06, y: .05, w: .62, r: -8 },
      { l: 'b', k: 'e', id: 'bouquet', x: .98, y: 1.28, w: .5, r: 14 },
      { l: 'c', k: 't', t: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', ff: 'Amiri', fs: .055, c: '#4a3a2e', x: .5, y: .2, w: .8 },
      { l: 'c', k: 't', t: '{groom} & {bride}', ff: 'Alex Brush', fs: .13, c: '#3b2a20', x: .5, y: .43, w: .9 },
      { l: 'c', k: 'r', c: '#c9958f', x: .5, y: .83, w: 1.05, r: 0 },
      { l: 'c', k: 'e', id: 'seal', x: .5, y: .835, w: .25, r: -6 },
      { l: 'c', k: 't', t: '{date}', ff: 'Italiana', fs: .05, c: '#3b2a20', x: .5, y: .6, w: .9, ls: .14, up: 1 },
      { l: 'c', k: 't', t: 'You are invited', ff: 'Montserrat', fs: .026, c: '#6d5b4c', x: .5, y: 1.2, w: .8, ls: .3, up: 1 },
      { l: 'i', k: 'e', id: 'jas', x: .9, y: .12, w: .14, r: 30, o: .8 },
      { l: 'i', k: 'e', id: 'jas', x: .1, y: 1.23, w: .14, r: 210, o: .8 }]
  };
  const elInfo = id => EL.find(e => e[0] === id);
  const paperInfo = id => PAPERS.find(p => p[0] === id) || PAPERS[0];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* the wording tokens, from the invitation's settings (G is the engine's settings reader) */
  const fill = (s, v) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => v && k in v ? v[k] : m);
  const sample = { groom: 'Zayd', bride: 'Amira', groomFull: 'Zayd Yusuf', brideFull: 'Amira Ibrahim', date: '15 January 2027', day: 'Friday', time: '4:00 PM',
    event: 'Nikah', venue: 'Al Noor Convention Centre', place: 'Calicut', line1: 'With the blessings of Almighty Allah', line2: 'We invite you to the wedding of' };
  const fontsURL = list => { const f = [...new Set(list.filter(Boolean))]; return f.length ? 'https://fonts.googleapis.com/css2?' + f.map(n => 'family=' + encodeURIComponent(n).replace(/%20/g, '+') + ':ital,wght@0,400;0,600;0,700;1,400').join('&') + '&display=swap' : '' };
  const usedFonts = d => [d.fn, d.ft, ...(d.items || []).filter(i => i.k === 't').map(i => i.ff)];
  const family = n => { const f = FONTS.find(x => x[0] === n); return `'${n}',${f ? f[1] : 'serif'}` };
  /* the card's paper: CSS for the card face and the cover */
  function paperCSS(d) {
    const p = paperInfo(d.paper), sh = d.shape || 'rect', R = { rect: '2px', round: '5cqw', arch: '50% 50% 2px 2px / 37% 37% 2px 2px', oval: '50% 50% 50% 50% / 28% 28% 28% 28%' }[sh] || '2px';
    const dark = /^#/.test(p[2]) && lum(p[2]) < .35;
    if (p[2] === 'photo') return { bg: `url(${A.replace('own/', '')}deckle/paper.webp) center/100% 100% no-repeat`, filter: p[3], radius: '0', photo: 1, dark: false };
    if (p[2] === 'glass') return { bg: 'rgba(255,255,255,.16)', glass: 1, radius: R, dark: true };
    return { bg: `${GRAIN},${p[2]}`, radius: R, dark };
  }
  const GRAIN = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .18  0 0 0 .16 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>")}")`;
  function lum(h) { const n = parseInt(String(h).slice(1), 16); return ((n >> 16 & 255) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255 }
  /* one item as an element, placed in card widths (cqw of the card) */
  function node(it, vals) {
    const el = document.createElement('div'); el.className = 'own-it own-' + it.k;
    const st = el.style; st.position = 'absolute'; st.left = (it.x * 100) + 'cqw'; st.top = (it.y * 100) + 'cqw'; st.width = (it.w * 100) + 'cqw';
    st.transform = `translate(-50%,-50%) rotate(${it.r || 0}deg)${it.f ? ' scaleX(-1)' : ''}`; st.opacity = it.o == null ? 1 : it.o; st.zIndex = it.z || 0;
    if (it.k === 'e') { const i = new Image(); i.src = A + 'el/' + it.id + '.webp'; i.alt = ''; i.draggable = false; i.style.cssText = 'display:block;width:100%;height:auto;pointer-events:none'; el.appendChild(i) }
    else if (it.k === 't') {
      st.fontFamily = family(it.ff || 'Cormorant Garamond'); st.fontSize = (it.fs * 100) + 'cqw'; st.color = it.c || '#3b2a20'; st.textAlign = it.al || 'center';
      st.lineHeight = it.lh || 1.25; st.letterSpacing = (it.ls || 0) + 'em'; st.fontWeight = it.b ? 700 : 400; st.fontStyle = it.it ? 'italic' : 'normal';
      st.textTransform = it.up ? 'uppercase' : 'none'; st.whiteSpace = 'pre-wrap'; st.overflowWrap = 'anywhere';
      if (/[\u0600-\u06FF]/.test(it.t || '')) el.dir = 'rtl';
      el.textContent = fill(it.t, vals);
    }
    else if (it.k === 'r') { st.height = ((it.h || .085) * 100) + 'cqw'; const c = it.c || '#c9958f';
      st.background = `repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 1px,transparent 1px 3px),linear-gradient(180deg,${shade(c, -.18)} 0%,${shade(c, .35)} 28%,${c} 55%,${shade(c, -.3)} 100%)`;
      st.boxShadow = '0 .7cqw 1.4cqw rgba(60,30,20,.3)' }
    else if (it.k === 'm') { st.aspectRatio = '0.8'; const c = it.c || '#a07a3c';
      st.background = `linear-gradient(160deg,${shade(c, -.25)},${shade(c, .35)} 40%,${c} 70%,${shade(c, .15)})`;
      st.webkitMask = st.mask = `url(/assets/inshaallah.svg) center/contain no-repeat` }
    else if (it.k === 'o') { el.innerHTML = `<svg viewBox="0 0 160 24" fill="none" stroke="${esc(it.c || '#9b625d')}" stroke-width="1" style="display:block;width:100%;height:auto"><path d="M2 12h56M102 12h56"/><path d="M80 3l9 9-9 9-9-9z"/><path d="M80 7.5l4.5 4.5-4.5 4.5-4.5-4.5z" fill="${esc(it.c || '#9b625d')}"/><circle cx="64" cy="12" r="1.6" fill="${esc(it.c || '#9b625d')}"/><circle cx="96" cy="12" r="1.6" fill="${esc(it.c || '#9b625d')}"/></svg>` }
    return el;
  }
  function shade(h, k) { const n = parseInt(String(h).slice(1), 16); let r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255; const f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
    return '#' + [f(r), f(g), f(b)].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('') }
  /* keeps a design to what the editor makes, and small */
  function clean(d) {
    if (!d || typeof d !== 'object') return JSON.parse(JSON.stringify(DEFAULT));
    const num = (v, a, b, def) => { v = +v; return isFinite(v) ? Math.min(b, Math.max(a, v)) : def }, col = v => /^#[0-9a-f]{6}$/i.test(v || '') ? v : undefined, fnt = v => FONTS.some(f => f[0] === v) ? v : undefined;
    const o = { v: 1, bg: BG.some(b => b[0] === d.bg) || /^#[0-9a-f]{6}$/i.test(d.bg || '') ? d.bg : 'linen', paper: paperInfo(d.paper)[0], shape: SHAPES.some(s => s[0] === d.shape) ? d.shape : 'rect',
      ink: col(d.ink) || '#3b2a20', acc: col(d.acc) || '#9b625d', fn: fnt(d.fn) || 'Alex Brush', ft: fnt(d.ft) || 'Italiana', items: [] };
    for (const it of (Array.isArray(d.items) ? d.items : []).slice(0, 60)) {
      if (!it || !['c', 'i', 'b'].includes(it.l) || !['e', 't', 'r', 'm', 'o'].includes(it.k)) continue;
      const q = { l: it.l, k: it.k, x: num(it.x, -2, 3, .5), y: num(it.y, -2, 3.5, .5), w: num(it.w, .02, 3, .3) };
      if (it.r) q.r = num(it.r, -360, 360, 0); if (it.o != null && +it.o < 1) q.o = num(it.o, .05, 1, 1); if (it.f) q.f = 1; if (it.z) q.z = num(it.z, -99, 99, 0) | 0;
      if (it.k === 'e') { if (!elInfo(it.id)) continue; q.id = it.id }
      if (it.k === 't') { q.t = String(it.t || '').slice(0, 300); q.ff = fnt(it.ff) || 'Cormorant Garamond'; q.fs = num(it.fs, .01, .4, .05); if (col(it.c)) q.c = it.c;
        if (['left', 'right'].includes(it.al)) q.al = it.al; if (it.b) q.b = 1; if (it.it) q.it = 1; if (it.up) q.up = 1; if (it.ls) q.ls = num(it.ls, -.1, 1, 0); if (it.lh) q.lh = num(it.lh, .8, 2.5, 1.25) }
      if (it.k === 'r') { if (col(it.c)) q.c = it.c; if (it.h) q.h = num(it.h, .02, .3, .085) }
      if ((it.k === 'm' || it.k === 'o') && col(it.c)) q.c = it.c;
      o.items.push(q);
    }
    return o;
  }
  window.OWN = { A, BG, COLOURS, EL, PAPERS, SHAPES, FONTS, TOKENS, H, DEFAULT, elInfo, paperInfo, fill, sample, fontsURL, usedFonts, family, paperCSS, node, clean, shade, lum, esc };
})();
