# Animated designs pipeline (x/)

100 new animated invitations (the studio's 100 ideas) are added in 10 batches of 10 (`x01` … `x10`). Batch `x01` was built by
hand as the pattern; a scheduled task runs every hour and builds, checks and publishes the next pending batch until all 10 are live.

## Files

| File | What it is |
|---|---|
| `concepts.json` | The plan for all 100: number `n`, `id` (x-…), `name`, `event`, `batch`, `occ` (the occasion it opens on; `any` = the universal 3D designs, which open on `wedding`), `lane` (heritage, editorial, tech, motion) and `brief` (palette, material, motif). Build each design to its brief; do not repeat another design's scene. |
| `status.json` | `next` and one entry per batch: `pending`, `building` (with `at`, the time), `published` (with `commit`) or `failed` (with `why`). |
| `log.md` | A dated line for every run: what was built, the check result, the commit, or why it stopped. |

## How a design is made

Every design is one file, `x/looks/<id>.js`, an ES module whose default export is
`{ name, theme, fn, ft, vcol, css, demo?, draw(api) }`. Read the ten in batch `x01` first (`x-mihrab` … `x-henna`); they are the bar.

- `css`: the look of the card and text for `body.<id>` (colours as the variables `--bg --ink --soft --name --acc --door --seal --seal2 --sealInk --uiSoft --mk`,
  the card in `#card:before`/`#card:after`, door, buttons), with its Google fonts in an `@import` at the top. `fn`/`ft` are the default name and text fonts
  (the couple's own font choice still wins). The card may be resized for the design (`body.<id> #card{…}`), as `x-rosewindow` and `x-flapboard` do to make room.
- `draw(api)` returns `(u, t) => {…}` and paints the whole scene behind the card on `api.cx` every frame. `u` follows the scroll, `t` keeps running when idle.
  Use `at(api, u)` (the current part and overall progress) and `prog(api, u, 'part')` so the scene changes smoothly with the invitation
  (parts: card, open, invite, couple, date, time, venue, verse, end). `api.CR` is the card's rectangle; keep the words readable and leave the card clear.
- Realism: lifelike materials and light. Use the helpers in `x/lib.js` (seamless paper, marble, wood, woven cloth, noise, light, glow, dust, grain,
  vignette, soft shadows) and make anything costly once with `cached(api, key, …)` (cleared on resize). Keep phones smooth: lower resolution or fewer
  particles when `api.mobile`, and nothing heavy per frame.
- `demo` (optional): sample wording for previews when the design is for another faith or another occasion (names, `bismillah` text or `false`,
  `blessing`, `ending`, `arabic:false`, event label, closing). The designer and couples' links never use it.
- No people, no brands, no logos. The Inshallah calligraphy only ever comes from the engine (`assets/inshaallah.svg`), never typed.
- The engine is `tools/engine2d.html`, written to `x/index.html` by `python3 tools/build-2d.py` (also writes the ten original 2D engines). Do not edit `x/index.html` by hand.

## What one run does

1. `git pull` on `main`. Read `status.json`. If every batch is `published`, write a log line and stop.
   If the next batch is `building` and its `at` is under 50 minutes old, another run is still working: log and stop.
2. Mark the batch `building` (time now) in `status.json`.
3. For each of its 10 concepts write `x/looks/<id>.js` to the brief.
4. Occasions: every concept's `occ` must exist in `occasions.js`. Add the missing ones in the right group with careful wording
   (`labels`, `l1`, `l2`, `closing`, sample names `d`/`d2` or the one-name fields, `bis`, a verse key or `versesOff`, `tier: 'biz'` for business and tech events,
   and `faith: 'hindu' | 'christian' | 'sikh' | 'none'` where the event belongs to another faith, e.g. Diwali `hindu`, Christmas `christian`; secular events `none`).
   No new Qur'an verse or du'a without the owner checking it.
5. Add the 10 entries to `templates.js` after the last `x-` entry: `{id, batch:"xNN", occ, keys, price: 199, tags:[…from TAGN in index.html…], mood, name, sub, engine:"x/index.html#<id>", thumb:"assets/x/<id>.webp", enabled:true}`.
6. `python3 tools/build-2d.py && python3 tools/build-pages.py && python3 tools/build-seo.py`.
7. Look at every design: `python3 tools/x_capture.py sheet <ids> /tmp/sheet.jpg` and `… /tmp/sheet-phone.jpg 390x844`, and open the pictures.
   Fix anything unreadable, cut off, empty, cartoonish or broken, and look again.
8. `python3 tools/x_capture.py thumbs <ids>` (homepage pictures, `assets/x/`), then `python3 tools/x_capture.py check <ids>` must report 0 errors.
9. In CLAUDE.md, update the count of x designs. Mark the batch `published` with the commit, set `next`, add a line to `log.md`.
10. Commit with a plain message (no AI attribution) as `mshaelatt <hello@inshallahinvites.com>` and push to `main`. Vercel deploys it.

If a step cannot be fixed, mark the batch `failed` with the reason, log it, commit only the pipeline files and stop; the next run tries again.
