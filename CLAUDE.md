# Inshallah Invites

Animated Muslim wedding invitations sold at https://inshallahinvites.com. A couple picks a template, adds names, date, venue and song, pays (₹49 for the ten 2D templates and every Save the Date card, ₹199 for The Letter, Typewriter and Boarding Pass, ₹299 for Café), and gets their own link for 30 days at `<name>.inshallahinvites.com`.

Plain static site: HTML, CSS and vanilla JavaScript. No framework, no build step, no npm.

## Hosting and deploys

- GitHub `mshaelatt/inshallah-invites`, branch `main`. Vercel project `inshallah-invites` (team `invites3`) deploys every push to `main` to production automatically. To ship a change: commit and push to `main`.
- Domains on the Vercel project: `inshallahinvites.com`, `www` (redirects to the apex) and `*.inshallahinvites.com` (one subdomain per couple).
- The domain is registered at Hostinger; its nameservers point to Vercel (`ns1/ns2.vercel-dns.com`), so all DNS lives in Vercel.
- Do not touch the Zoho Mail DNS records in Vercel (the 3 MX records `mx/mx2/mx3.zoho.in`, the SPF TXT, the DKIM TXT at `zmail._domainkey` and the `zoho-verification` TXT). They run hello@inshallahinvites.com.
- `.vercelignore` keeps `CLAUDE.md`, `README.md` and `tools/` off the live site.

## Files

| Path | What it is |
|---|---|
| `site.js` | All business settings: brand, domain, standard price (199), days (30), WhatsApp (917012182827), email (hello@inshallahinvites.com), Instagram (inshallahinvites), UPI ID (empty for now), payment link. Change settings here, not in pages. |
| `index.html` | Homepage. A full-screen "front" stage (sample invitation typed line by line on retro paper, caption "Watch it first. Then make it yours." and one **Make yours** button), then the Templates panel (a sticky search box and filter chips for style and light/dark mood, compact cards from `templates.js` `tags`/`mood`, and a "Your own design" card that leads to WhatsApp/email), then a "Questions? Talk to us." contact section and the footer. |
| `create.html` | Designer source (4 steps: customise, names, date and venue, pay and share). |
| `letter.html`, `typewriter.html`, `boarding.html`, `cafe.html`, `garden.html`, `moonlit.html`, `ivory.html`, `minimal.html`, `calligraphy.html`, `jaali.html`, `jasmine.html`, `velvet.html`, `ebru.html`, `sheesh.html`, and `std-*.html` (one per Save the Date card) | **Generated** from `create.html`. Never edit them by hand: edit `create.html`, then run `python3 tools/build-pages.py`. |
| `i/index.html` | The Letter invitation engine (envelope, wax seal, cards, calendar, clock, venue, calligraphy ending). |
| `t/index.html` | Typewriter invitation engine (typing on paper, wall calendar, clock, venue frame, calligraphy ending). |
| `b/index.html` | Boarding Pass invitation engine (blurred opening with a glassy Bismillah and the invitation line fading in word by word, overlapped passes on marble, split-flap departures board in 12-hour time, Arabic cards, pull-out to the calligraphy ending). Options in `cfg.bp`. |
| `k/index.html` | Café invitation engine, real 3D (three.js in `k/vendor`, models in `k/models/*.glb`). Blurred opening with the Bismillah, the invitation line typed on the coffee machine's dot-matrix display, the two cups turning to show the groom's and bride's names (badge text in `cfg.cafe.name` / `cfg.cafe.word`), the shelf calendar, the clock sweeping from start to end time, the venue and details chalk boards, a pull-out across the café and the Quran 30:21 ending. Close-ups use depth of field. `#viewer` opens a walk-around 360° view. |
| `g/`, `m/`, `v/`, `n/`, `c/`, `j/`, `r/`, `w/`, `e/`, `h/` | **Generated** 2D engines: Swaying Garden (flowers sway round an arch, petals drift), Calligrapher's Desk `c/` (each line written in on burnished paper resting on burgundy velvet), Jaali Light `j/` (sunlight through a carved marble screen on an ivory arch), Night Jasmine `r/` (strings of jasmine open through the night, fireflies), Velvet & Wax `w/` (velvet folio, oxblood wax seal, gold foil), Ebru Marbling `e/` (paint drops spread into rings and are combed, computed live), Sheesh Mahal `h/` (mirror-work on velvet lit by one candle), Moonlit Clouds (clouds part to a crescent moon, frosted-glass card), Embossed Ivory (raised Islamic geometric paper, gold foil), Minimal Type (lines slide in on a fine-lined card). All four share one timeline: a folded card whose seal (the couple's initials) breaks and opens, Bismillah, invitation line, couple, date, time, venue, Quran 30:21, Inshallah ending. Every one is drawn on realistic velvet cloth (folds, sheen and pile computed in `cloth()`, one colour per look in `VCOL`), with its own scene on top. Text size comes from `cfg.look.size` (70–140, the designer's Text size slider). Never edit them by hand: edit `tools/engine2d.html`, then run `python3 tools/build-2d.py`. |
| `s/` | Save the Date engine: one physical card photographed on a surface, scroll-driven like the other templates (auto-plays after 5 s; Play button, music). The blank card settles, then the camera moves in on each part as it is printed, in scenes Bismillah, title, monogram, couple, date, venue, ending (`SCN` in `s/index.html`, parts found by class), then pulls back to the whole card while the foil catches the light; it tilts with the pointer or phone. The designer's scene buttons for `std-*` are Card, Bismillah, Title, Monogram, Couple, Date, Venue, Ending. `s/index.html` holds the tactile realism SVG filters (cotton, deckle, linen, foil, watercolour, surface grain) and the loader; `s/designs.js` holds every design (`STD_DESIGNS`: paper, die-cut, surface and artwork from the couple's details) and `s/designs.css` their styles (`.d-<name>`). Template ids are `std-<name>`, the engine address is `s/index.html#std-<name>` (query goes before the `#`; `engUrl` in `create.html`, `eng_url` in `build-pages.py`). Fields: names, date, venue, Bismillah, `std.mono` (monogram letters) and `std.note` (line under the date), set in the designer's Monogram panel. Thumbnails in `assets/std/`. Batch 1 has 15 designs; add more in `designs.js`/`designs.css`, `templates.js` and `STD` in `tools/build-pages.py`. |
| `invites/<slug>.json` | One file per paid couple. A visitor to `<slug>.inshallahinvites.com` gets that couple's invitation. See `invites/README.txt`. |
| `api/` | Automatic Razorpay payments (Vercel functions): `order.js` keeps the design in Blob and creates the order, `confirm.js` (browser) and `webhook.js` (Razorpay `order.paid`) publish `invites/<slug>.json` through the GitHub API, `song.js` uploads songs. Discount and redeem codes: `quote.js` checks a code in the pay step, `order.js` charges the discounted price, `redeem.js` publishes straight away when a code covers the full price. Per-template prices: `price` in `templates.js`, `PRICES` in `api/_lib.js` (the server's, which is what is charged), `PRICE` in `tools/build-pages.py` and `price` in `tools/build-seo.py`; keep all four in step. Codes live in the Vercel env var `DISCOUNT_CODES` (JSON, format at the top of the codes section in `_lib.js`); each use is recorded in Blob under `codes/<CODE>/`. Changing codes needs a redeploy. Off until `autoPay` and `razorpayKey` are set in `site.js` and the env vars in the README are in Vercel. |
| `about.html`, `contact.html`, `pricing.html`, `terms.html`, `privacy.html`, `refunds.html`, `shipping.html` | Policy pages Razorpay asks for, linked in the homepage footer. Price and days come from `site.js`. |
| `admin.html`, `studio.html` | Owner tools for reading orders and replying to customers. |
| `insights.html` | Private analytics for the owner: sales by day/week/month/year, orders with status (paid, free with a code, failed, left at payment), buyers' contacts, codes used, the visit-to-purchase funnel, traffic sources, pages, devices, places and invitation views. Sign-in with username `inshallahadmin` and a password checked by `api/login.js` against `ADMIN_PASS_HASH` in Vercel (scrypt, the password itself is never stored; helpers in `api/_admin.js`); it returns a 7-day signed token. Data from `api/stats.js` (Razorpay, Blob code uses, and visits from Redis). |
| `count.js` | Anonymous visit counter on every public page and engine; sends to `api/track.js`, which stores events per day in Upstash Redis (`KV_REST_API_URL` / `KV_REST_API_TOKEN`). Off until the Redis store is connected. The designer also counts steps: design, checkout, code, paid. |
| `templates/`, `guides/`, `sitemap.xml` | **Generated** by `python3 tools/build-seo.py`: a page per template (`templates/the-letter.html`, `typewriter.html`, `boarding-pass.html`, `cafe.html` and an index) and wording guides (Nikah and Walima wording, Quran verses and du'as, sending on WhatsApp). Edit the content in `tools/build-seo.py` and run it again; add new pages there so they reach the sitemap. |
| `robots.txt`, `vercel.json` | Search settings. `vercel.json` sends `X-Robots-Tag: noindex` for the engines (`/i/ /t/ /b/ /k/ /g/ /m/ /v/ /n/ /c/ /j/ /r/ /w/ /e/ /h/ /s/`), `invites/`, `api/` and the owner pages, so couples' invitations never appear in search; `index.html` also adds noindex on couple subdomains. |
| `templates.js`, `fonts.js`, `ui.js`, `ui.css` | Shared template list, font list and helpers. |
| `film.css` | The site-wide theme. Loaded after each page's own styles. |
| `assets/` | Images. `assets/inshaallah.svg` is the owner's own إن شاء الله calligraphy: always use this file for the word, never type it in a font. `assets/share.jpg` is the WhatsApp/social link-preview image (1200x630). |

The engines read flags from the URL hash: `#embed` (silent preview inside a homepage card), `#builder` (inside the designer), `#capture`.

## Look and voice

- Dark "screening room" theme: near-black backgrounds, gold `#e2c27c` accents, hairline gold borders, square buttons, Georgia headings, Courier/typewriter labels. The paper in the front stage is aged retro paper, not black.
- Sample couple in demos: Zayd & Amira (son of Yusuf & Khadija, daughter of Ibrahim & Safiya), Friday 15 January 2027, 4–9 PM, Al Noor Convention Centre, Calicut. Use other random Arabic names if you need more; never use real customers' names in demos.
- No video/MP4 download anywhere. Invitations are shared as links on WhatsApp or email.
- Nothing on the site may mention Claude, Anthropic or AI, and leave no AI notes in comments. Keep commit messages plain and leave AI co-author/attribution lines out of them, as the owner asked.
- The owner prefers small, exact changes to what they point at. Keep all other content as it is.

## Check before pushing

Serve the folder locally (`python3 -m http.server`) and open `index.html`, every template page (`letter.html` … `sheesh.html` and the `std-*.html` pages) and every engine (`i/ t/ b/ k/ g/ m/ v/ n/ c/ j/ r/ w/ e/ h/`, and `s/` with each design, e.g. `s/index.html?d=std-arch`) on a desktop width and a 390px phone width. Make sure there are no console errors, then push.

## Still open

- Automatic Razorpay is built but off: waiting for Razorpay KYC and keys, the GitHub token, the Blob store and the env vars (README "Automatic"). Then set `autoPay: true` and `razorpayKey` in `site.js`.
- UPI ID not set yet in `site.js` (`upiId`). Until one of the two is on, orders arrive on WhatsApp.
- Vercel is on the free Hobby plan. Upgrade to Pro before taking paid orders, since Hobby doesn't allow commercial use.
