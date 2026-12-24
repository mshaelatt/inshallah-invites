# Inshallah Invites: setup & running guide

**What's here**

| Path | What it is |
|---|---|
| `index.html` | Your shop homepage (styles, demo, ₹199 price, FAQ) |
| `create.html` | The designer: customers pick a style and lighting, type details, see a live preview, choose their address and order on WhatsApp |
| `admin.html` | Your back-office page: paste an order, get the couple's file (not linked anywhere; keep the address to yourself) |
| `studio.html` | **Design Studio (owners only)**: create new card styles, edit the existing ones, hide/show and reorder them, then publish |
| `ui.css`, `ui.js`, `fonts.js` | The site's look, the font picker and the 145-font open-source library |
| `site.js` | **Your settings**: brand, domain, WhatsApp number, price, payment link |
| `i/` | **Template 1, The Letter**: envelope engine; styles in `i/themes-data.js` (edited by the Studio), ornaments in `i/ornaments.js`, lighting in `i/themes.js` |
| `t/` | **Template 2, Typewriter**: retro typewriter engine |
| `templates.js` | The list of templates customers can choose (add new ones here) |
| `invites/` | One `<address>.json` per paying couple (plus an optional song folder) |

Everything is static files; there's no server or database to run.

---

## 1. Settings (5 minutes)

Open `site.js` and fill in:

* `brand`: your platform name ("Zaffa Invites" is a placeholder; check your chosen name is free to use).
* `domain`: the domain you buy, e.g. `nikahcards.in`.
* `whatsapp`: your number, digits only with country code (`919876543210`). Orders arrive here.
* `brand` / `brandAr`: "Inshallah Invites" and the Arabic logo text "إن شاء الله" (shown in Aref Ruqaa calligraphy).
* `price`: 199, and `days`: 30 (how long each paid invitation stays live).
* `paymentLink`: a fixed-amount Razorpay Payment Page / Payment Link for ₹199 (recommended), and/or `upiId`.

## 2. Put it online with your domain (one time)

Wildcard subdomains (`anything.yourdomain`) need a host that supports them. Vercel does, free, when your
domain uses Vercel's nameservers.

1. Create a free GitHub account and a new repository; upload **all files in this folder** (keep the folders).
2. Create a free Vercel account → *Add New → Project* → import the repository → *Deploy* (no build settings needed).
3. In the project → *Settings → Domains* add **both** `yourdomain.com` and `*.yourdomain.com`.
4. Vercel will show two nameservers (`ns1.vercel-dns.com`, `ns2.vercel-dns.com`). At the shop where you
   bought the domain (GoDaddy, Hostinger, Namecheap…), replace the domain's nameservers with these. Wildcards
   only work with this nameserver method.
5. Wait for DNS (minutes to a few hours). Then `yourdomain.com` shows your shop and
   `demo-couple.yourdomain.com` shows the sample invitation.

## 3. Daily routine: turning an order into a live link

1. A customer designs their invitation on `create.html` and taps **Order on WhatsApp**. You receive a message
   with their address, style, details, a preview link and a line starting `ORDER:`.
2. Check the payment arrived (Razorpay dashboard or UPI app).
3. Open `yourdomain.com/admin.html`, paste the whole WhatsApp message, tap **Read order**. Live from/until fill in
   automatically (today + 30 days). If they sent a song, the name `song.mp3` is suggested; their chosen start time is already
   in the order. Tap **Download file**.
4. In GitHub, open the `invites` folder → *Add file → Upload files* → drop in `<address>.json`.
   For a song: rename the file they sent on WhatsApp to `song.mp3` and upload it to `invites/<address>/song.mp3`
   (type `invites/<address>/` before the file name, or create the folder first). *Commit changes.*
5. Vercel redeploys in about a minute. Send the couple `https://<address>.yourdomain.com`.

**Changes later:** edit the couple's `.json` in GitHub (pencil icon) and commit. The link stays the same.

**30 days & renewals:** each file has `activeUntil`. After that date the invitation shows "This invitation has ended".
To renew, paste the couple's current `.json` into admin.html, tap Read order (the end date moves 30 days later),
download and replace the file. You can also delete expired files from `invites/` to keep things tidy. The check runs in
the browser, so it is a polite stop, not a lock.

## 4. Templates

* **The Letter** (`i/`): envelope, wax seal and printed cards; ten styles (Studio), three moods, 145 fonts.
* **Typewriter** (`t/`): the camera pans to a typewriter desk and types "We are welcoming you to the wedding of"
  and the couple's details. The camera then tilts up to the
  wall: a calendar with the date circled in red, a clock whose hands turn to the reception time (with a pinned note of
  the timings), and a gilt frame with the venue. Back at the desk, the finished card is pulled from the machine and flies
  to the camera, and the invitation ends on the golden Inshallah calligraphy with a countdown.
  Looks: **Vintage parchment** (default) or **Classic desk**. Card options: paper, edges, ink, names, desk and machine
  colour, plus the opening line. Fonts are typewriter faces plus Times New Roman (Tinos on phones without it).
* **Adding a template later:** build a new engine folder (copy `t/` as a starting point; it reads the same couple file),
  add an entry to `templates.js` with a thumbnail in `assets/`, and set `"template": "<id>"` in couples' files.
  The Letter engine forwards any couple whose file says `typewriter` to `t/`; add the same one-line forward for new ids.

## 5. Design Studio: adding and editing styles

1. Open `yourdomain.com/studio.html` and enter the passcode from `site.js` (`studioPass`). Change it from `change-me`.
   The passcode only keeps casual visitors out; the page itself is a public file, so keep its address private.
2. Pick a style to edit, or tap **New** / **Duplicate**. Change paper and ink colours, foil, fonts (145, with bold/italic),
   capitals, letter spacing, weight, ornament design and its colours, the space above the text, envelope and wax-seal colour.
   The phone shows every change live, in Dark, Warm or Light.
3. New styles start **hidden** from customers; tick **Show to customers** when ready. Use ▲▼ to reorder.
4. Your work is kept as a draft on that device. Tap **Publish…** → **Download themes-data.js**, then replace
   `i/themes-data.js` in GitHub and commit. Customers see the new styles about a minute later.
5. Don't change the **ID** of a style that couples already use. Their invitations look it up by ID. If a style is
   deleted, those invitations fall back to the first style.

New styles show a live mini card on the homepage. For a photo-style thumbnail, add an image to `assets/` and type its path in
the style's **Shop thumbnail** field.

## 6. Good to know

* **Fonts:** the site uses Aptos when the visitor already has it (Windows/Office) and the open font Figtree otherwise, with
  Apple's system font on Apple devices. Aptos itself is licensed by Microsoft and can't be bundled.
* **Customer fonts:** customers can override the names font and the text font (145 open-source Google Fonts, bold/italic).
  Their choice is saved inside their invitation file, and fonts download only when used.

* **Address check:** the designer marks an address "taken" if `invites/<address>.json` already exists.
  Two people could still pick the same free address before either is published; confirm when you publish.
* **Previews are free and unlimited:** they run in the customer's browser. Only published couples use
  space in your repository (about 1 KB each, plus any song).
* **Cost to you:** the domain (yearly) + optional Vercel/GitHub paid plans if you grow very large. The free
  tiers comfortably handle many invitations; check Vercel's current fair-use limits as you grow.
* **Music:** customers choose their MP3 and start point in the designer; it can't upload by itself (a static site has
  nowhere to store files), so they send the same file on WhatsApp. Only publish songs the couple has the right to share.
* **3D venue walkthrough:** still supported by the engine (`venue.shots` in a couple's file, depth maps from
  `make-depth.py` in the earlier seller kit). Not offered in the ₹199 designer by default.
* **Automating later:** payment-then-publish can be fully automated (Razorpay webhook → a small serverless
  function that writes the file through the GitHub API). That needs a backend and API keys; ask when ready.

## The Inshallah calligraphy

The logo and the ending of both templates use the calligraphy in `assets/inshaallah.svg` (copies in `i/` and `t/img/`),
traced from the artwork you supplied. Make sure you hold a licence that allows it in a product you sell. To swap it,
replace those three SVG files. The ending uses the calligraphy only when the final words are إن شاء الله; any other
ending is typed in Arabic text as before.

## How customers order (about four minutes)

The homepage shows the two templates. "Use The Letter" opens `letter.html`, "Use Typewriter" opens `typewriter.html`.
Each designer has four steps: **Names → Date & venue → Look & music → Pay & share**. The phone preview updates live.
`letter.html` and `typewriter.html` are made from `create.html`: if you edit `create.html`, run
`python3 tools/build-pages.py` to update both.

## Payments

**Simple (works today): UPI.** Put your UPI ID in `site.js` (`upiId`, `upiName`) and your WhatsApp number.
The customer taps "Pay ₹199": on a phone it opens their UPI app with the amount filled in; on a computer it shows a QR.
They type the 12-digit UPI reference and press "I've paid". Their order, the reference and their WhatsApp number and
email reach your WhatsApp. In `admin.html`, paste the message: check the reference in your UPI app, publish the file as
usual, then press "Send on WhatsApp" (or "Send by email") to send them their link.

**Automatic (optional): Razorpay.** The customer pays by card, UPI or netbanking in Razorpay's window, and the site
publishes the invitation and emails the link by itself, with no work from you. Setup, once:

1. Razorpay account (KYC done). Dashboard → Account & Settings → API Keys → generate Live keys.
2. GitHub: create a fine-grained token with "Contents: Read and write" on this repository only.
3. Vercel → your project → Storage → create a **Blob** store and connect it (for customers' songs).
4. Optional email: a free Resend account (resend.com), verify your domain, create an API key.
5. Vercel → Settings → Environment Variables: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `GITHUB_TOKEN`,
   `GITHUB_REPO` (e.g. yourname/inshaallah-invites), `GITHUB_BRANCH` (main), `SITE_DOMAIN` (yourdomain.com),
   `PRICE` (249), `DAYS` (30), and for email `RESEND_API_KEY`, `MAIL_FROM` ("Inshallah Invites <hello@yourdomain.com>"),
   `OWNER_EMAIL` (where you get a copy of each order), and `RAZORPAY_WEBHOOK_SECRET` (step 7). Redeploy.
6. In `site.js` set `autoPay: true` and `razorpayKey: "rzp_live_..."` (the Key ID, never the secret).
7. Razorpay → Webhooks → add `https://inshallahinvites.com/api/webhook`, event `order.paid`, with a secret of your
   choice; put the same secret in `RAZORPAY_WEBHOOK_SECRET`. This publishes the invitation even if the customer closes
   the page right after paying. Keep payment capture on Automatic in Razorpay settings.

Each paid order adds `invites/<address>.json` to GitHub, and Vercel redeploys (about a minute). Vercel's free plan allows
100 deploys a day. The code is in `api/` (order.js, confirm.js, webhook.js, song.js). The design is kept in Blob under `pending/` until
payment, and each published file records its Razorpay order ID so the same order is never published twice. Test with Razorpay Test keys first.

## Business accounts (venues, halls and event teams)

A business account is a collaborator account of the kind **Business**. Make one in the admin panel (Collaborators →
**+ Add business**), then **Create account** on its page to get the id and password to send them. They sign in at
`business.html`: a calendar by session (morning, evening or full day) for each hall or team, bookings with the customer,
total, advance and later payments, expenses, weekly / monthly / yearly reports with CSV and print, and Save the Date
cards for their customers (the number a month you set is included; after that the usual price). Their customer page
is `venue.html?v=<id>` (**My page** in the dashboard): pictures, details, contact, free and taken sessions, and a form for a
quote or a question, which arrives under **Enquiries**. It never shows other customers' names or amounts.
**New booking** offers two ways: *Add yourself*, or *Form to the customer*, a one-time link (`booking-form.html`, 30 days) sent
on WhatsApp; the customer's answer arrives as an enquiry with a notification and takes the date only once confirmed.
From any confirmed booking they can also make a free Save the Date code for that customer (one card, any Save the
Date design, until the event day, counted in their monthly cards) and send the link on WhatsApp; the customer makes the
card themselves and the code is filled in at checkout.

**Accounts.** Each business keeps full books in the Accounts tab: cash, bank and UPI accounts with opening balances, a
day book with running balances, booking payments (each with a receipt number), other income (shop rent, catering…),
vendor bills that can wait with a due date and be marked paid, transfers, monthly budgets, and statements (profit and
loss, cash flow, balances, GST summary) with CSV and print. GST is off unless the business turns it on in Settings →
GST and invoices (GSTIN, rate, SAC); then booking totals include GST and each booking can print a numbered tax invoice
(CGST + SGST, or IGST when chosen). Numbers run by financial year (`INV/2026-27/0001`). The GST figures are a helper,
not tax filing: the business should confirm its rate, SAC and returns with its accountant.

The first month is free (the **Free trial until** date). Then ₹1000 a month by Razorpay autopay (card or UPI mandate):
1. Razorpay → Subscriptions must be on for your account (ask Razorpay support if the menu is missing).
2. Razorpay → Webhooks → on the same webhook as above, also tick `subscription.activated`, `subscription.charged`,
   `subscription.pending`, `subscription.halted`, `subscription.cancelled` and `subscription.completed`.
3. Nothing else: the ₹1000 monthly plan is made in Razorpay the first time a business starts it (kept in Blob under
   `admin/bizplan`). To use a plan of your own instead, put its id in the Vercel variable `RAZORPAY_BIZ_PLAN`.
A business can set up autopay during the trial; the first ₹1000 is taken when the trial ends. If a renewal fails, the
account stays open for 3 more days; after that it is read-only (data kept) until they pay. **Free plan** on their admin
page turns the fee off. The fee is `BIZ_FEE` in `api/_biz.js`.

## Status videos and the WhatsApp agent

**Status / Story video.** Every paid invitation gets a free 1080×1920, 60 fps video (under 59 s and under 15.4 MB, with the couple's song) sent to their WhatsApp and email about 20 minutes after it goes live. It is made by the GitHub workflow *Invitation video* (`.github/workflows/video.yml`, using `tools/render_video.py`), started by the site after publishing. For orders you publish by hand, press **Send their Status video** on `admin.html` (sign in on `insights.html` first). To make one yourself without sending it: GitHub → Actions → Invitation video → Run workflow, enter the address and leave *job* empty; the video is kept on the run page for 7 days.

One-time setup:
1. Make a long random text (a password generator is fine). In Vercel → Settings → Environment Variables add it as `VIDEO_SECRET`. In GitHub → the repository → Settings → Secrets and variables → Actions add the same text as `VIDEO_SECRET`, and also `BLOB_READ_WRITE_TOKEN` (copy it from Vercel → Storage → your Blob store → `.env.local` tab).
2. The `GITHUB_TOKEN` in Vercel must be allowed to start workflows: a fine-grained token for this repository with **Contents: Read and write** and **Actions: Read and write**.

**WhatsApp agent** (`api/wa.js`). Couples order on WhatsApp with menus and buttons: choose a design, answer the questions, see a preview, choose their link, pay on `pay.html` (Razorpay), and receive the link and the video in the chat. It runs on its own number through the WhatsApp Business Platform (Cloud API), so 7012182827 stays in your normal WhatsApp.
1. **Redis**: Vercel → Storage → Create → Upstash (Redis), free plan, connect it to this project. (This also switches on the visit counter.)
2. **Meta**: on developers.facebook.com create an app (type *Business*), add *WhatsApp*, and add your new number (it must not be on the WhatsApp app). Verify your business in Meta Business Manager so you can message customers freely.
3. **Token**: Business Settings → Users → System users → add one (Admin), give it the app and your WhatsApp account, and *Generate token* with `whatsapp_business_messaging` and `whatsapp_business_management`, never expiring.
4. In Vercel add: `WA_TOKEN` (that token), `WA_PHONE_ID` (WhatsApp → API Setup → *Phone number ID*), `WA_APP_SECRET` (App settings → Basic → *App secret*), `WA_VERIFY_TOKEN` (any word you choose), and optionally `OWNER_WHATSAPP` (default 917012182827). Redeploy.
5. **Webhook**: WhatsApp → Configuration → Webhook: Callback URL `https://inshallahinvites.com/api/wa`, Verify token = your `WA_VERIFY_TOKEN`; then subscribe to **messages**.
6. **Video template** (so the video also reaches couples who ordered on the website): WhatsApp Manager → Message templates → Create: name `invitation_video`, category *Utility*, language *English*; header **Video**; body:
   `Assalamu alaikum! The invitation for {{1}} is ready 🎉 Here is your video for WhatsApp Status and Instagram Story. Your invitation: {{2}}`
   footer `Inshallah Invites`. Use another name with `WA_VIDEO_TEMPLATE` if you like.

Vercel's free plan allows 12 functions; with `wa.js` and `video.js` the site uses all 12, so new server features must go into an existing file.

## Look
`film.css` is the house style for every page (black screening room, gold hairlines, square corners, typewriter labels). It loads after each page's own styles; change colours and fonts there.
