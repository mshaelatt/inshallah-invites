/* The bell button on control.html and partner.html: turns this browser's notifications on or off.
   IIPush({ btn, api, toast }) where api(action, body) posts to /api/stats with the page's own sign-in and returns the JSON. */
(function () {
  var BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/></svg>';
  var ios = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var homeApp = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  var can = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  function keyBytes(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); var r = atob(s + '='.repeat((4 - s.length % 4) % 4)), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }

  window.IIPush = function (o) {
    var btn = o.btn, api = o.api, toast = o.toast || function (m) { alert(m); }, reg = null, on = false, menu = null;
    if (!btn) return {};
    if (!can && !ios) { btn.hidden = true; return { refresh: function () {}, off: function () { return Promise.resolve(); } }; }
    function draw() { btn.innerHTML = (on ? BELL : OFF) + '<span class="pl">' + (on ? 'Alerts on' : 'Alerts') + '</span>'; btn.setAttribute('aria-label', on ? 'Alerts on' : 'Alerts'); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.title = on ? 'Notifications are on in this browser' : 'Get notifications in this browser'; }
    function ready() { return reg ? Promise.resolve(reg) : navigator.serviceWorker.register('/sw.js').then(function (r) { reg = r; return navigator.serviceWorker.ready; }).then(function () { return reg; }); }
    function current() { return ready().then(function (r) { return r.pushManager.getSubscription(); }); }
    function close() { if (menu) { menu.remove(); menu = null; } }

    function enable() {
      if (ios && !homeApp) { toast('On iPhone, notifications need this page on your Home Screen: tap Share, then Add to Home Screen, open it from there and tap Alerts.'); return; }
      if (!can) { toast('This browser cannot show notifications. Try Chrome, Edge, Firefox or Safari.'); return; }
      if (Notification.permission === 'denied') { toast('Notifications are blocked for this site. Allow them in your browser\'s site settings, then tap Alerts again.'); return; }
      btn.disabled = true;
      Notification.requestPermission().then(function (p) {
        if (p !== 'granted') throw new Error('Notifications were not allowed.');
        return Promise.all([ready(), api('push.key')]);
      }).then(function (x) {
        var r = x[0], key = keyBytes(x[1].key);
        return r.pushManager.getSubscription().then(function (s) {
          if (s && s.options && s.options.applicationServerKey) {
            var a = new Uint8Array(s.options.applicationServerKey), same = a.length === key.length && a.every(function (v, i) { return v === key[i]; });
            if (same) return s;
            return s.unsubscribe().then(function () { return null; });
          }
          return s;
        }).then(function (s) { return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
      }).then(function (s) {
        return api('push.sub', { sub: s.toJSON(), on: true });
      }).then(function () {
        on = true; draw(); toast('Notifications are on. A test is on its way.');
        return api('push.test');
      }).catch(function (e) { toast(e.message || 'Could not turn on notifications.'); })
        .then(function () { btn.disabled = false; });
    }
    function disable(quiet) {
      return current().then(function (s) {
        if (!s) return;
        return Promise.resolve(quiet === 'local' ? 0 : api('push.sub', { sub: s.toJSON(), on: false })).catch(function () {}).then(function () { return s.unsubscribe(); });
      }).then(function () { on = false; draw(); if (!quiet) toast('Notifications are off in this browser.'); }).catch(function () {});
    }
    function openMenu() {
      close();
      menu = document.createElement('div');
      menu.className = 'pushmenu'; menu.setAttribute('role', 'menu');
      menu.innerHTML = '<button type="button" role="menuitem" data-x="test">Send a test</button><button type="button" role="menuitem" data-x="off">Turn off on this device</button>';
      var b = btn.getBoundingClientRect();
      menu.style.top = Math.round(b.bottom + 6) + 'px';
      menu.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - 228, b.left))) + 'px';
      document.body.appendChild(menu);
      menu.addEventListener('click', function (e) {
        var x = e.target.closest('[data-x]'); if (!x) return; close();
        if (x.dataset.x === 'off') disable(); else api('push.test').then(function (j) { toast(j && j.sent ? 'Test sent.' : 'Could not reach this device. Turn alerts off and on again.'); }).catch(function (e) { toast(e.message); });
      });
      setTimeout(function () { document.addEventListener('click', function f(e) { if (menu && !menu.contains(e.target)) { close(); } document.removeEventListener('click', f); }); }, 0);
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); if (on) { menu ? close() : openMenu(); } else enable(); });

    /* after sign-in: show the state and make sure the server has this browser under the signed-in account */
    function refresh() {
      if (!can || (ios && !homeApp)) { on = false; draw(); return; }
      current().then(function (s) {
        on = !!s && Notification.permission === 'granted'; draw();
        if (on) api('push.sub', { sub: s.toJSON(), on: true }).catch(function () {});
      }).catch(function () { on = false; draw(); });
    }
    draw();
    return { refresh: refresh, off: function () { return disable(true); } };
  };
})();
