/* ============ PLATFORM SETTINGS (edit these) ============ */
window.SITE = {
  brand: "Inshallah Invites",     // your platform's name
  brandAr: "إن شاء الله",          // Arabic part of the logo
  domain: "inshallahinvites.com",  // your domain: invitations live at <name>.inshallahinvites.com
  whatsapp: "917012182827",                 // your WhatsApp number, digits only with country code, e.g. "919876543210"
  email: "hello@inshallahinvites.com",
  instagram: "inshallahinvites",              // Instagram username, without @
  notice: "",                       // a short notice shown at the top of the homepage (empty = none). Set from the admin panel.
  ordersOpen: true,                 // false = the designer stops taking orders (admin panel switch)
  price: 199,                       // one price for every template
  days: 30,                        // how long a published invitation stays live
  currency: "₹",
  /* PAYMENT. Simple: put your UPI ID below. Customers pay in their UPI app (or scan a QR on a computer), type the
     12-digit reference, and the order reaches your WhatsApp. You check the payment and publish from admin.html. */
  upiId: "",                       // e.g. "yourname@okhdfc"
  upiName: "Inshallah Invites",   // the name customers see in their UPI app
  paymentLink: "",                 // optional: a Razorpay / Instamojo payment page, used only if there is no upiId
  /* AUTOMATIC (optional): Razorpay checkout; the link goes live and is emailed by itself. Needs the setup in the
     README ("Automatic payments"). Then set autoPay: true and your Razorpay Key ID (starts with rzp_live_). */
  statusVideo: false, /* the free Status / Story video: on hold. To bring it back set this and STATUS_VIDEO in api/_lib.js to true */
  autoPay: true,
  razorpayKey: "rzp_live_U5GnDMnI8MZ5Mo",
  studioPass: "change-me"          // passcode for studio.html (keeps casual visitors out; not real security)
};

/* ============ PRICE BY COUNTRY ============
   India pays in rupees, the UAE in dirhams, everyone else in US dollars; business events (tier 'biz' in occasions.js) pay biz. The server charges from ZONES in
   api/_lib.js, so keep the two in step. The page first guesses from the visitor's time zone (remembered after
   that), then asks /api/quote once per visit; if the guess was wrong it reloads with the right price. */
/* was: the old price shown struck through beside the standard price (not on business events) */
/* premium: templates marked premium in templates.js (keep in step with PREMIUM in api/_lib.js) */
window.ZONES = { IN: { currency: "₹", price: 199, biz: 499, was: 499, premium: 299 }, AE: { currency: "AED ", price: 19, biz: 49, was: 49, premium: 39 }, XX: { currency: "$", price: 8, biz: 15, was: 49, premium: 15 } };
(function () {
  var S = window.SITE, Z = window.ZONES, z = "", tz = "";
  try { z = localStorage.getItem("ii-zone") || ""; } catch (e) {}
  if (!Z[z]) {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    z = /^Asia\/(Kolkata|Calcutta)$/.test(tz) ? "IN" : tz === "Asia/Dubai" ? "AE" : "XX";
  }
  S.zone = z; S.price = Z[z].price; S.currency = Z[z].currency;
  /* a template's price for this visitor (per-template prices in templates.js apply in India) */
  window.iiPrice = function (t, occ) {
    var o = occ && window.OCC ? OCC.byId(occ) : null;
    if (t && t.premium) return o && o.tier === "biz" ? Math.max(Z[S.zone].biz, Z[S.zone].premium) : Z[S.zone].premium;   /* premium templates */
    if (o && o.tier === "biz") return Z[S.zone].biz;   /* business events (occasions.js tier) */
    return S.zone === "IN" && t && t.price ? +t.price : S.price;
  };
  /* wherever the standard price is shown, the old price goes in front of it, struck through */
  (function () {
    if (/^\/(i|t|b|k|g|m|v|n|c|j|r|w|e|h|s|x|a)\//.test(location.pathname)) return;   /* not inside the invitations themselves */
    var SEL = '[data-site="price"],.pz,.ov span,#wpprice,a small';
    function strike() {
      var zz = Z[S.zone], P = zz.currency + zz.price, W = zz.currency + zz.was;
      if (!zz.was || zz.was <= zz.price || !document.querySelectorAll) return;
      var els = document.querySelectorAll(SEL);
      for (var i = 0; i < els.length; i++) {
        var e = els[i], t = (e.textContent || "").replace(/\s+/g, " ").trim();
        if (e.querySelector && e.querySelector(".ii-was") && t === W + " " + P) continue;
        if (t === P || t === W + " " + P) e.innerHTML = '<s class="ii-was" aria-label="was ' + W + '">' + W + '</s> ' + P;
      }
    }
    var st = document.createElement("style");
    st.textContent = ".ii-was{opacity:.6;font-weight:400;text-decoration-thickness:1.5px;margin-right:.15em}.pz,#wpprice{white-space:nowrap}.pz:has(.ii-was){display:flex;align-items:center;gap:4px}";
    var q = 0, soon = function () { if (!q) q = setTimeout(function () { q = 0; strike(); }, 30); };
    var go = function () { (document.head || document.documentElement).appendChild(st); strike();
      if (window.MutationObserver) new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  })();
  if (!/(^|\.)inshallahinvites\.com$|\.vercel\.app$/.test(location.hostname)) return;
  try { if (sessionStorage.getItem("ii-zone-ok") === "1") return; } catch (e) {}
  fetch("/api/quote", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !Z[j.zone]) return;
    try {
      localStorage.setItem("ii-zone", j.zone); sessionStorage.setItem("ii-zone-ok", "1");
      if (j.zone !== z && localStorage.getItem("ii-zone") === j.zone) location.reload();
    } catch (e) {}
  }).catch(function () {});
})();
