/* App view for control.html and partner.html. IIApp(config) adds the app top bar, the bottom bar with a raised +
   button, bottom sheets and the App view / Website view switch (remembered in localStorage ii-view). The pages'
   own markup and logic stay as they are: the bar only presses their existing buttons. */
(function () {
  var I = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 20a6.5 6.5 0 0 0-3-5.5"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    web: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16" cy="14.5" r="1.2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[k] || I.grid) + '</svg>'; };
  var root = document.documentElement, KEY = 'ii-view';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function pref() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function auto() { return (window.matchMedia && (matchMedia('(max-width: 820px)').matches || matchMedia('(display-mode: standalone)').matches)) ? 'app' : 'web'; }
  function view() { return root.getAttribute('data-view') === 'app' ? 'app' : 'web'; }

  window.IIApp = function (c) {
    var q = function (s) { return typeof s === 'string' ? document.querySelector(s) : s; };
    if (c.hide) { var hd = q(c.hide); if (hd) hd.classList.add('ap-hide'); }
    var app = q(c.app), push = q(c.push || '#pushBtn'), home = push && push.parentNode, next = push && push.nextSibling;

    /* top bar */
    var top = document.createElement('div');
    top.className = 'ap-top';
    top.innerHTML = '<i class="ap-mk" aria-hidden="true"></i><div class="ap-tt"><small>' + esc(c.kicker) + '</small><b id="apTitle"></b></div><div class="ap-ic"></div>';
    document.body.insertBefore(top, document.body.firstChild);
    var icons = top.querySelector('.ap-ic');
    if (c.avatar) { var av = document.createElement('button'); av.className = 'ap-av'; av.type = 'button'; av.setAttribute('aria-label', 'Account'); av.onclick = function () { c.avatar.run(); }; icons.appendChild(av); c._av = av; }

    /* bottom bar: two tabs, the + button, two tabs */
    var bar = document.createElement('nav');
    bar.className = 'ap-bar'; bar.setAttribute('aria-label', 'Sections');
    var t = c.tabs.slice(), html = '';
    t.forEach(function (x, i) {
      if (i === 2) html += '<button type="button" class="ap-fab" data-fab="1" aria-label="' + esc(c.fab.label) + '"><span class="i">' + svg('plus') + '</span><span>' + esc(c.fab.label) + '</span></button>';
      html += '<button type="button" data-tab="' + esc(x.id) + '"><span class="i">' + svg(x.icon) + '</span><span>' + esc(x.label) + '</span></button>';
    });
    bar.innerHTML = html;
    document.body.appendChild(bar);

    /* sheets */
    var veil = document.createElement('div'), sheet = document.createElement('div');
    veil.className = 'ap-veil'; sheet.className = 'ap-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true');
    document.body.appendChild(veil); document.body.appendChild(sheet);
    function closeSheet() { veil.classList.remove('open'); sheet.classList.remove('open'); }
    veil.onclick = closeSheet;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSheet(); });

    function common(k) {
      var dark = root.getAttribute('data-theme') === 'dark';
      if (k === 'theme') return { label: dark ? 'Morning mode' : 'Night mode', sub: dark ? 'Light pages' : 'Dark pages, easy on the eyes', icon: dark ? 'sun' : 'moon', run: function () { var b = q('#modeBtn'); if (b) b.click(); } };
      if (k === 'web') return { label: 'Website view', sub: 'The full page, as on a computer', icon: 'web', run: function () { set('web'); } };
      if (k === 'out') return { label: 'Sign out', icon: 'out', bad: true, run: function () { var b = q(c.out || '#out'); if (b) b.click(); } };
      return k;
    }
    function listHtml(items) {
      return items.map(function (x, i) {
        if (x === '-') return '<hr>';
        x = common(x);
        var inner = '<span class="ic">' + svg(x.icon) + '</span><span class="tx">' + esc(x.label) + (x.sub ? '<small>' + esc(x.sub) + '</small>' : '') + '</span>';
        return x.href ? '<a href="' + esc(x.href) + '" data-i="' + i + '"' + (x.bad ? ' class="bad"' : '') + '>' + inner + '</a>' : '<button type="button" data-i="' + i + '"' + (x.bad ? ' class="bad"' : '') + '>' + inner + '</button>';
      }).join('');
    }
    function bindList(el, items, after) {
      el.querySelectorAll('[data-i]').forEach(function (b) {
        b.addEventListener('click', function (e) { var x = common(items[+b.dataset.i]); if (after) after(); if (x.run) { e.preventDefault(); x.run(); } });
      });
    }
    function openSheet(title, items) {
      if (typeof items === 'function') items = items();
      sheet.innerHTML = '<div class="hdl"></div><h3>' + esc(title) + '</h3><div class="ap-list">' + listHtml(items) + '</div>';
      bindList(sheet, items, closeSheet);
      veil.classList.add('open'); sheet.classList.add('open');
      var f = sheet.querySelector('[data-i]'); if (f) f.focus({ preventScroll: true });
    }

    /* the settings list some pages show inside a tab (e.g. Account) */
    function drawList() {
      if (!c.list) return;
      var el = q(c.list.el); if (!el) return;
      var items = typeof c.list.items === 'function' ? c.list.items() : c.list.items;
      el.innerHTML = listHtml(items); bindList(el, items);
    }

    function paint() {
      var cur = c.current();
      bar.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === cur || !!(c.group && c.group[cur] === b.dataset.tab)); });
      var tt = document.getElementById('apTitle'); if (tt) tt.textContent = (c.titles && c.titles[cur]) || cur;
      if (c.badge) bar.querySelectorAll('[data-tab]').forEach(function (b) {
        var n = c.badge(b.dataset.tab), d = b.querySelector('.bdg');
        if (n) { if (!d) { d = document.createElement('span'); d.className = 'bdg'; b.appendChild(d); } d.textContent = n; } else if (d) d.remove();
      });
      if (c._av && c.avatar.letter) c._av.textContent = c.avatar.letter() || '';
      drawList();
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.fab) return openSheet(c.fab.title || c.fab.label, c.fab.items);
      var x = c.tabs.filter(function (y) { return y.id === b.dataset.tab; })[0];
      if (x && x.sheet) return openSheet(x.sheet.title, x.sheet.items);
      c.go(b.dataset.tab); window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' }); paint();
    });

    /* App view needs the page to be signed in: the bars show only while the page's app area is on screen */
    function live() { root.classList.toggle('ap-live', !!app && !app.hidden); }
    function place() {
      if (!push || !home) return;
      if (view() === 'app') { if (push.parentNode !== icons) icons.insertBefore(push, icons.firstChild); }
      else if (push.parentNode !== home) home.insertBefore(push, next && next.parentNode === home ? next : null);
    }
    function set(v, save) {
      root.setAttribute('data-view', v);
      if (save !== false) { try { localStorage.setItem(KEY, v); } catch (e) {} }
      closeSheet(); place(); if (c.onView) c.onView(v); paint(); window.scrollTo(0, 0);
    }

    /* the switch to App view, shown in Website view */
    var sw = document.createElement('button');
    sw.type = 'button'; sw.className = 'ap-switch'; sw.innerHTML = svg('phone') + 'App view';
    sw.title = 'Switch to the phone app layout';
    sw.onclick = function () { set('app'); };
    var slot = q(c.switchSlot); if (slot) slot.insertBefore(sw, slot.firstChild);

    if (app) new MutationObserver(function () { live(); paint(); }).observe(app, { attributes: true, attributeFilter: ['hidden'] });
    if (c.watch) new MutationObserver(paint).observe(q(c.watch), { attributes: true, subtree: true, childList: true, attributeFilter: ['class'] });
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    if (window.matchMedia) matchMedia('(max-width: 820px)').addEventListener('change', function () { if (!pref()) set(auto(), false); });
    live(); place(); if (c.onView) c.onView(view()); paint();
    return { paint: paint, set: set, sheet: openSheet };
  };
  /* run in <head> before paint so the page opens in the right view */
  window.IIApp.early = function () { var v = pref() || auto(); root.setAttribute('data-view', v === 'app' ? 'app' : 'web'); };
  window.IIApp.icon = svg;
})();
