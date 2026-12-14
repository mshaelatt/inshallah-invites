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
  price: 249,                       // the standard price (The Letter, Typewriter, Boarding Pass); others are set per template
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
