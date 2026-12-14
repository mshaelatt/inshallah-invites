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
  autoPay: true,
  razorpayKey: "rzp_live_U5GnDMnI8MZ5Mo",
  studioPass: "change-me"          // passcode for studio.html (keeps casual visitors out; not real security)
};

/* ============ PRICE BY COUNTRY ============
   India pays in rupees, the UAE in dirhams, everyone else in US dollars; business events (tier 'biz' in occasions.js) pay biz. The server charges from ZONES in
   api/_lib.js, so keep the two in step. The page first guesses from the visitor's time zone (remembered after
   that), then asks /api/quote once per visit; if the guess was wrong it reloads with the right price. */
window.ZONES = { IN: { currency: "₹", price: 199, biz: 499 }, AE: { currency: "AED ", price: 19, biz: 49 }, XX: { currency: "$", price: 8, biz: 15 } };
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
    if (o && o.tier === "biz") return Z[S.zone].biz;   /* business events (occasions.js tier) */
    return S.zone === "IN" && t && t.price ? +t.price : S.price;
  };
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
