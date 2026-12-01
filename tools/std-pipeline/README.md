# Save the Date batch pipeline

100 new Save the Date templates (numbers 16–115) are added in 10 batches of 10 (`b01` … `b10`). Batch 1 was built by hand as the
pattern; a scheduled task runs every 30 minutes and builds, checks and publishes the next pending batch, until all 10 are live.

## Files

| File | What it is |
|---|---|
| `concepts.json` | The plan for all 100 designs: number, id, name, batch, paper, die-cut, palette, accents, calendar mark, fonts (display \| script \| small caps \| Arabic). Build each design to its concept; do not repeat another design's layout. |
| `status.json` | One entry per batch: `pending`, `building`, `published` or `failed`, with the time and commit. `next` is the batch to build. The scheduled task reads and updates it. |
| `log.md` | A dated line for every run: what was built, the check result, the commit, or why it stopped. |

## What one run does

1. `git pull` on `main`. Read `status.json`. If every batch is `published`, write a log line and stop (the schedule can be turned off).
   If the next batch is `building` and its time is under 25 minutes old, another run is still working: log and stop.
2. Mark the batch `building` (time now), commit only `status.json` locally (do not push yet).
3. Build the 10 designs for that batch from `concepts.json`, in `s/b/<batch>.js` and `s/b/<batch>.css`, following `s/b/b01.js` and `s/b/b01.css`
   exactly: for each design a cover in `D['std-…']` (paper class, die-cut class, surface colour, artwork from the couple's details using the
   shared classes `.bis .k .sd .nm .dt .vn .nt .mono .seal .ribbon .mk` so the cover is printed part by part) and its six cards' look in
   `AT['std-…']` (`cal` mark, `f`/`arf` Arabic font, `ink`, `acc`, `fin`, `pd`, `ps`, `scr`, `up`, `deco`). New Google fonts go in the
   batch CSS `@import`. Use only the owner's Inshallah calligraphy file for إن شاء الله (`mk()`), never typed text. No brands, no people.
4. Add the 10 entries to the end of `templates.js` (`batch:"<batch>"`, `price:49`, `tags:["savedate", style]`, `mood`, `keys`, `sub`,
   `engine:"s/index.html#std-…"`, `thumb:"assets/std/std-….webp"`), then `python3 tools/build-pages.py`.
5. Look at every design: `python3 tools/std_capture.py sheet <ids> /tmp/sheet.jpg` (desktop) and the same with `390x844` (phone), and open
   the pictures. Fix anything unreadable, overlapping or cut off before going on.
6. `python3 tools/std_capture.py thumbs <ids>` for the homepage thumbnails.
7. `python3 tools/check_site.py` must end with no `ERROR` lines.
8. Mark the batch `published` (time, commit), add a log line, update the "Batch" count in `CLAUDE.md`, commit everything with a plain message
   such as `Save the Date batch 2: templates 26-35` (no co-author or attribution lines) and push to `main`. Vercel deploys it.
9. If any step fails and cannot be fixed in the run: do not push design files. Mark the batch `failed` with the reason, log it, push only
   `status.json` and `log.md`, and stop. The next run retries a `failed` batch once; after a second failure it moves on and the batch stays
   `failed` for the owner to look at.

## Manual control

- Run the next batch now: fire the scheduled task "Save the Date batches" from the scheduled tasks list (or ask in chat).
- Pause: turn the scheduled task off. Skip a batch: set it to `published` by hand with a note in `log.md`.
