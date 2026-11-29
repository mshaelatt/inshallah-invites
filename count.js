/* Anonymous visit counting for the owner's insights page: a random id kept in this browser, the page, where the visit
   came from and the steps towards buying. No names, numbers or emails are sent from here. */
(function () {
  var W = window, L = location, ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } },
    ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } },
    rid = function () { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); };
  if (/(^|\.)localhost$|^127\.|^\[::1\]$|\.vercel\.app$/.test(L.hostname) || L.protocol === 'file:') return;
  var h = L.hash || '';
  if (/#(embed|builder|capture)/.test(h)) return;                      // previews inside the site are not visits
  var vid = ls('ivid'); if (!vid) { vid = rid(); ls('ivid', vid); }
  var sid = ss('isid'); if (!sid) { sid = rid(); ss('isid', sid); }
  var q = new URLSearchParams(L.search), ref = '', src = '';
  try { var r = document.referrer ? new URL(document.referrer) : null; if (r && r.hostname !== L.hostname && !/(^|\.)inshallahinvites\.com$/.test(r.hostname)) ref = r.hostname.replace(/^www\./, ''); } catch (e) {}
  var ua = navigator.userAgent || '', utm = (q.get('utm_source') || q.get('ref') || '').toLowerCase();
  if (utm) src = utm;
  else if (/Instagram/.test(ua) || /instagram/.test(ref)) src = 'instagram';
  else if (/FBAN|FBAV/.test(ua) || /facebook|fb\.com|fb\.me/.test(ref)) src = 'facebook';
  else if (/whatsapp|wa\.me/.test(ref) || /WhatsApp/.test(ua)) src = 'whatsapp';
  else if (/google\./.test(ref)) src = 'google';
  else if (/bing\.|duckduckgo|yahoo\.|yandex|ecosia/.test(ref)) src = 'other search';
  else if (/youtube|youtu\.be/.test(ref)) src = 'youtube';
  else if (/t\.co$|twitter|x\.com/.test(ref)) src = 'x / twitter';
  else if (/pinterest/.test(ref)) src = 'pinterest';
  else if (/linkedin|lnkd/.test(ref)) src = 'linkedin';
  else if (/snapchat/.test(ref)) src = 'snapchat';
  else if (/telegram|t\.me/.test(ref)) src = 'telegram';
  else if (ref) src = ref;
  /* the source of a session sticks for the session; the first source of a visitor sticks for good */
  if (src) ss('isrc', src); else src = ss('isrc') || 'direct';
  var fs = ls('ifs'); if (!fs) { fs = src; ls('ifs', fs); }
  var send = function (e, x) {
    var b = { e: e, p: L.pathname.replace(/\.html$/, '') || '/', v: vid, s: sid, src: src, fs: fs, ref: ref, cmp: q.get('utm_campaign') || '' };
    for (var k in x || {}) b[k] = x[k];
    var body = JSON.stringify(b);
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return; } catch (er) {}
    try { fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true }); } catch (er) {}
  };
  var once = {};
  W.countStep = function (e, x) { var k = e + (x && x.tpl || ''); if ((e === 'design' || e === 'checkout') && once[k]) return; once[k] = 1; send(e, x); };
  W.countVid = function () { return vid; };
  /* a couple's own address counts as a view of their invitation, not of the shop */
  var host = L.hostname, sub = host.split('.')[0];
  if (/\.inshallahinvites\.com$/.test(host) && sub !== 'www' && /^\/(index\.html)?$/.test(L.pathname)) return;   // the address page only forwards to the invitation
  if (/\.inshallahinvites\.com$/.test(host) && sub !== 'www') send('invite', { slug: sub });
  else send('view');
})();
