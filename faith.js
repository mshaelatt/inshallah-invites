/* ============ FAITH & PAGES ============
   Presets for the wording of other faiths (or none), shared by the designer and every engine.
   The designer writes the chosen wording straight into the design:
     bismillah  undefined = the Arabic Bismillah, false = no top line, text = that line
     topMeaning a small line under a custom top line (optional)
     blessing   the verse card, same shape as OCC_VERSES (label, ayah, ayahMeaning, ayahRef, short, dua, duaMeaning)
     ending     undefined = the Inshallah calligraphy, false = none, text = those words
     arabic     false = no Arabic names, Arabic closing lines or Arabic cards
     pages      { order: [...ids], off: [...ids], title: { id: 'heading' } }
                ids: date, time, venue, verse, closing (each engine shows the ones it has)
   With none of these set, every engine looks exactly as it always has.
   The engines load this file as ../faith.js; it only adds window.FAITH and loads a font when one is needed. */
(function (W) {
  var P = [
    { id: 'islamic', name: 'Islamic', note: 'Bismillah, a Qur’an verse and Insha Allah' },
    {
      id: 'christian', name: 'Christian', note: 'A Bible verse and a blessing',
      top: 'By the grace of God', topMeaning: '',
      verse: { label: 'A blessing', ayah: 'What therefore God hath joined together, let not man put asunder.', ayahMeaning: '', ayahRef: 'Mark 10:9', dua: 'The LORD bless thee, and keep thee.', duaMeaning: 'Numbers 6:24' },
      verseAny: { label: 'A blessing', ayah: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', ayahMeaning: '', ayahRef: 'Psalm 118:24', dua: 'The LORD bless thee, and keep thee.', duaMeaning: 'Numbers 6:24' },
      ending: 'God bless', l1: 'With the blessings of God'
    },
    {
      id: 'hindu', name: 'Hindu', note: 'Shri Ganeshaya Namah and a shloka',
      top: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha',
      verse: { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', ayahMeaning: 'O Lord of the curved trunk and mighty form, radiant as a million suns, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', dua: 'शुभं भवतु', duaMeaning: 'May all be auspicious' },
      ending: 'शुभम्', endingWed: 'शुभ विवाह', l1: 'With the blessings of the Almighty'
    },
    {
      id: 'sikh', name: 'Sikh', note: 'Ik Onkar and a line of Gurbani',
      top: 'ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ', topMeaning: 'One Creator, known by the Guru’s grace',
      verse: { label: 'From Gurbani', ayah: 'ਏਕ ਜੋਤਿ ਦੁਇ ਮੂਰਤੀ ਧਨ ਪਿਰੁ ਕਹੀਐ ਸੋਇ ॥', ayahMeaning: 'They alone are called husband and wife who have one light in two bodies.', ayahRef: 'Sri Guru Granth Sahib, Ang 788', dua: 'ਨਾਨਕ ਨਾਮ ਚੜ੍ਹਦੀ ਕਲਾ ਤੇਰੇ ਭਾਣੇ ਸਰਬੱਤ ਦਾ ਭਲਾ', duaMeaning: 'Nanak, through the Name may our spirits rise; by Your will may all be blessed.' },
      verseAny: { label: 'A prayer', ayah: 'ਨਾਨਕ ਨਾਮ ਚੜ੍ਹਦੀ ਕਲਾ ਤੇਰੇ ਭਾਣੇ ਸਰਬੱਤ ਦਾ ਭਲਾ', ayahMeaning: 'Nanak, through the Name may our spirits rise; by Your will may all be blessed.', ayahRef: 'From the Ardas' },
      ending: 'ਵਾਹਿਗੁਰੂ', l1: 'With the blessings of Waheguru'
    },
    {
      id: 'none', name: 'No religion', note: 'Your own words, nothing religious',
      top: false, verse: null, ending: 'With love', l1: 'With joy in our hearts', noVerse: true
    },
    { id: 'own', name: 'My own words', note: 'Start from your own lines' }
  ];
  var PAGES = [
    { id: 'date', name: 'Date' }, { id: 'time', name: 'Time' }, { id: 'venue', name: 'Venue' },
    { id: 'verse', name: 'Verse & prayer' }, { id: 'closing', name: 'Closing words' }
  ];
  var RX = { ar: /[؀-ۿ]/, deva: /[ऀ-ॿ]/, guru: /[਀-੿]/ };
  var FONT = {
    deva: { fam: "'Noto Serif Devanagari','Tiro Devanagari Hindi',serif", url: 'Noto+Serif+Devanagari:wght@500;700' },
    guru: { fam: "'Noto Serif Gurmukhi','Mukta Mahee',serif", url: 'Noto+Serif+Gurmukhi:wght@500;700' },
    latin: { fam: "'Cormorant Garamond','EB Garamond',Georgia,serif", url: 'Cormorant+Garamond:ital,wght@0,500;0,600;1,500' }
  };
  var loaded = {};
  function script(t) { t = String(t || ''); return RX.ar.test(t) ? 'ar' : RX.deva.test(t) ? 'deva' : RX.guru.test(t) ? 'guru' : 'latin' }
  function font(s) {
    var f = FONT[s]; if (!f || loaded[s] || typeof document === 'undefined') return;
    loaded[s] = 1; var l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + f.url + '&display=swap'; document.head.appendChild(l);
  }
  /* size of each script next to the Arabic it replaces (Arabic letters sit large in their line) */
  var K = { latin: .7, deva: .95, guru: 1.05 };
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] }) }
  /* put text in an element made for Arabic: right direction, language and a fitting font.
     opt.scale multiplies the usual size; the size sits on an inner span so it follows the element's own size */
  function set(el, text, opt) {
    if (!el) return; opt = opt || {}; text = String(text == null ? '' : text);
    var s = script(text);
    ['fontFamily', 'fontStyle', 'lineHeight', 'letterSpacing', 'wordSpacing', 'direction', 'whiteSpace'].forEach(function (k) { el.style[k] = '' });
    if (s === 'ar') { el.textContent = text; el.lang = 'ar'; el.dir = 'rtl'; el.removeAttribute('data-fx'); return s }
    font(s); el.lang = s === 'deva' ? 'hi' : s === 'guru' ? 'pa' : 'en'; el.dir = 'ltr'; el.setAttribute('data-fx', s);
    el.style.fontFamily = FONT[s].fam; el.style.direction = 'ltr'; el.style.letterSpacing = '0'; el.style.wordSpacing = 'normal'; el.style.lineHeight = s === 'latin' ? '1.4' : '1.6';
    if (s === 'latin' && opt.italic !== false) el.style.fontStyle = 'italic';
    var k = K[s] * (opt.scale != null ? opt.scale : 1); el.textContent = '';
    var sp = document.createElement('span'); sp.style.fontSize = k.toFixed(3) + 'em'; sp.textContent = text; el.appendChild(sp);
    return s;
  }
  /* the same for engines that build their markup as text: attrs() goes on the element, html() is its content */
  function attrs(text) {
    var s = script(text); if (s === 'ar') return 'lang="ar" dir="rtl"';
    font(s);
    return 'lang="' + (s === 'deva' ? 'hi' : s === 'guru' ? 'pa' : 'en') + '" dir="ltr" data-fx="' + s + '" style="font-family:' + FONT[s].fam.replace(/"/g, "'") + ';direction:ltr;letter-spacing:0;word-spacing:normal;white-space:normal;line-height:' + (s === 'latin' ? 1.4 : 1.6) + (s === 'latin' ? ';font-style:italic' : '') + '"';
  }
  function html(text, scale) {
    var s = script(text); if (s === 'ar') return esc(text);
    return '<span style="font-size:' + (K[s] * (scale != null ? scale : 1)).toFixed(3) + 'em">' + esc(text) + '</span>';
  }
  /* the pages an engine shows, in the couple's order: `have` is the engine's own ids in their usual order */
  function order(cfg, have) {
    var p = (cfg && cfg.pages) || {}, off = p.off || [], o = (p.order || []).filter(function (k) { return have.indexOf(k) >= 0 });
    have.forEach(function (k) { if (o.indexOf(k) < 0) o.splice(Math.min(o.length, have.indexOf(k)), 0, k) });
    return o.filter(function (k) { return off.indexOf(k) < 0 });
  }
  function on(cfg, id) { var p = (cfg && cfg.pages) || {}; return (p.off || []).indexOf(id) < 0 }
  function title(cfg, id, def) { var p = (cfg && cfg.pages) || {}, t = p.title && p.title[id]; return (t && String(t).trim()) || def }
  /* the ending: 'cal' = the Inshallah calligraphy, '' = nothing, otherwise the words */
  function ending(cfg) {
    var e = cfg ? cfg.ending : undefined;
    if (e === false || e === '') return '';
    if (e == null) return 'cal';
    return String(e).replace(/\s+/g, ' ').trim() === 'إن شاء الله' ? 'cal' : String(e);
  }
  function top(cfg) { var b = cfg ? cfg.bismillah : undefined; return b === false || b === '' ? '' : b == null || b === true ? 'cal' : String(b) }
  W.FAITH = { list: P, pages: PAGES, byId: function (id) { return P.filter(function (p) { return p.id === id })[0] || P[0] }, script: script, font: font, set: set, attrs: attrs, html: html, order: order, on: on, title: title, ending: ending, top: top, arabic: function (cfg) { return !(cfg && cfg.arabic === false) } };
})(typeof window !== 'undefined' ? window : globalThis);
