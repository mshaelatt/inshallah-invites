/* =========================================================
   Ivory Arch: a 3D velvet curtain opens onto the couple under an ivory floral arch,
   then the verse, the couple, the date, a countdown, the venue, the programme and a closing du'a.

   Where the details come from:
     <slug>.<domain> -> /invites/<slug>.json, ?i=<slug> for testing, else invite.json (the sample couple);
     ?p=<draft> overlays a customer's draft; inside the designer (#builder) the designer sends them live.
   The couple's settings use the site's usual shape (groom, bride, event, venue, intro, closing, blessing,
   bismillah, music) plus arch.story and arch.programme, and fromCfg() turns them into this page's data.
   Hash flags: #builder (inside the designer), #embed (silent preview that plays by itself), #capture (video).
   ========================================================= */
(function () {
  "use strict";

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const flag = (f) => new URLSearchParams(location.search).get(f) === "1" || new RegExp("(^#|[#&,])" + f + "\\b").test(location.hash);
  const BUILDER = flag("builder"), EMBED = flag("embed"), CAPTURE = flag("capture");
  const reduceMotion = !CAPTURE && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ORIGIN = location.origin === "null" ? "*" : location.origin;
  if (BUILDER || EMBED || CAPTURE) document.documentElement.classList.add("embed");

  /* ---------- capture: one repeatable clock and the same "random" petals in every part of the video ---------- */
  let VT = 0;                                       // the page's clock in seconds (capture only)
  if (CAPTURE) {
    let seed = 20270115;
    Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  const queue = [];                                 // things that happen later, on the capture clock
  const later = (fn, ms) => { if (CAPTURE) queue.push({ at: VT + ms / 1000, fn }); else setTimeout(fn, ms); };
  const seeded = (n) => { let s = (n * 2654435761) >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  /* =========================================================
     DATA
     ========================================================= */
  const SITE = window.SITE || {};
  const QS = new URLSearchParams(location.search);
  const slugFromHost = () => {
    const d = String(SITE.domain || "").toLowerCase(), h = location.hostname.toLowerCase();
    if (!d || !h.endsWith("." + d)) return "";
    const s = h.slice(0, -(d.length + 1));
    return s && s !== "www" && !s.includes(".") ? s : "";
  };
  const SLUG = (QS.get("i") || slugFromHost()).replace(/[^a-z0-9-]/gi, "").toLowerCase();
  const merge = (a, b) => {
    for (const k in b) {
      const v = b[k];
      if (v && typeof v === "object" && !Array.isArray(v)) a[k] = merge(a[k] && typeof a[k] === "object" ? a[k] : {}, v);
      else if (v !== "" && v != null) a[k] = v;
    }
    return a;
  };
  const endPage = (big, small) => {
    document.body.className = "";
    document.body.innerHTML = `<div style="min-height:100vh;display:grid;place-items:center;background:#33050a;color:#f3e8d6;font:20px/1.5 Georgia,serif;text-align:center;padding:24px"><div><p style="font-size:30px;margin:0 0 8px">${big}</p><p style="opacity:.8;margin:0">${small}</p></div></div>`;
  };

  async function loadDemo() {
    if (window.INVITE_DATA) return window.INVITE_DATA;
    const res = await fetch("invite.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("invite.json");
    return res.json();
  }

  /* the couple's settings, or null for the sample */
  async function loadCfg() {
    let c = null;
    if (SLUG) {
      const r = await fetch(`/invites/${SLUG}.json`, { cache: "no-cache" });
      if (!r.ok) { endPage("Invitation not found", "Please check the link you were sent."); return false; }
      c = await r.json();
      if (c.activeUntil && Date.now() > new Date(c.activeUntil + "T23:59:59")) {
        endPage("This invitation has ended", "Thank you for celebrating with us."); return false;
      }
      if (slugFromHost() && location.pathname !== "/") history.replaceState(null, "", "/");
    }
    try {
      const q = QS.get("p");
      if (q) c = merge(c || {}, JSON.parse(decodeURIComponent(escape(atob(q.replace(/-/g, "+").replace(/_/g, "/"))))));
    } catch (e) {}
    return c;
  }

  /* minutes after midnight -> "4:30 PM" (or the invitation language's own way) */
  const toMin = (x) => { const [h, m] = String(x || "0:0").split(":").map(Number); return (h || 0) * 60 + (m || 0); };
  const clock12 = (m) => {
    const lt = window.inviteTime && inviteTime(m);
    if (lt) return lt;
    const h = Math.floor(m / 60) % 24, mm = m % 60;
    return `${h % 12 || 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  };
  const ICON_WORDS = [["rings", /nikah|nikkah|ceremony|vows|wedding|mahr/i], ["moon", /maghrib|isha|asr|prayer|salah|namaz/i],
    ["camera", /photo|picture/i], ["dinner", /walima|dinner|lunch|feast|food|reception/i], ["cake", /dessert|cake|sweet|farewell|rukhsat|goodbye/i],
    ["arrive", /arriv|welcome|gather|guests/i]];
  const iconFor = (t) => (ICON_WORDS.find(([, re]) => re.test(t)) || ["default"])[0];

  /* the site's settings -> this page's data */
  /* the bride and groom the couple chose (arch.couple); "classic" or none keeps the page's own couple */
  const COUPLES = ["muslim", "lehenga", "saree", "south-indian", "bengali", "pakistani", "gulf", "chinese", "japanese", "korean", "thai", "african", "persian", "turkish", "greek", "moroccan", "royal"];
  /* the premium looks (looks.js): a template arch-<id> or #arch-<id> in the address picks one */
  const LOOKS = window.ARCH_LOOKS || {};
  const lookOf = (c) => {
    const id = (c && /^arch-([a-z]+)$/.test(c.template || "") ? c.template : (location.hash.match(/arch-[a-z]+/) || [""])[0]).replace(/^arch-/, "");
    return LOOKS[id] ? id : "";
  };
  const LOOK_IMGS = ["archFrame", "archCloth", "archFlowers", "couple", "drape", "floralLeft", "floralRight"];
  const LOOK_FILE = { archFrame: "arch-frame", archCloth: "arch-cloth", archFlowers: "arch-flowers", couple: "couple", drape: "drape", floralLeft: "floral-left", floralRight: "floral-right" };
  let LOOK = "";
  function applyLook(d, id) {
    if (!id || !LOOKS[id]) return d;
    const L = LOOKS[id], dir = `/a/assets/looks/${id}/`;
    d.images = d.images || {};
    LOOK_IMGS.forEach((k) => {
      if (k === "couple" && d.images.couple && /^(?:\/a\/)?assets\/couples\//.test(d.images.couple)) return;   // a chosen bride & groom stays
      d.images[k] = dir + LOOK_FILE[k] + ".webp";
      if (["archFrame", "archCloth", "archFlowers", "couple"].includes(k)) d.images[k + "Small"] = dir + LOOK_FILE[k] + (k === "couple" ? "-560" : "-900") + ".webp";
    });
    d.theme = Object.assign({}, d.theme, L.theme);
    if (LOOK !== id) {
      LOOK = id;
      let st = document.getElementById("lookCss");
      if (!st) { st = document.createElement("style"); st.id = "lookCss"; document.head.appendChild(st); }
      st.textContent = `.page,.opening{background:radial-gradient(ellipse 90% 45% at 50% 0%,rgba(${L.spot},.38),transparent 70%),linear-gradient(90deg,rgba(0,0,0,.45),transparent 18%,transparent 82%,rgba(0,0,0,.45)),url("${dir}velvet.webp") 0 0/320px 320px repeat,var(--velvet)}`
        + `.petal,.petal-shower .rose i,.reveal-petals .rp i{background-image:url("${dir}petals.webp")!important}`
        + `.glass--story .arch-photo{background:radial-gradient(ellipse at 50% 35%,${L.theme.velvetLight},${L.theme.velvetDeep} 70%)}`;
      document.documentElement.dataset.curtain = "sheer";
      window.__archLook = { tint: L.tint, trim: L.trim };
      if (window.__curtainSheer) window.__curtainSheer(true, L.tint);
      if (window.__curtainTrim) window.__curtainTrim(L.trim);
    }
    return d;
  }
  // a look named in the address applies before anything is drawn (homepage and designer previews)
  if (lookOf(null)) { document.documentElement.dataset.curtain = "sheer"; window.__archLook = { tint: LOOKS[lookOf(null)].tint, trim: LOOKS[lookOf(null)].trim }; }

  /* the flower arch the couple chose (arch.frame): one of the owner's six arches, its flowers in the look's colours */
  const FRAMES = ["triangle", "circle", "octagon", "square", "rounded", "diamond"];
  /* each arch is two pictures, its frame and its flowers (cut from the same picture), so the flowers bloom like the ivory arch's */
  const FRAME_SIZE = { triangle: [855, 900], circle: [900, 876], octagon: [900, 775], square: [874, 900], rounded: [865, 900], diamond: [894, 900] };
  const frameOf = (d) => (FRAMES.includes(d && d.frame) ? d.frame : "");
  function applyFrame(d) {
    const f = frameOf(d), dir = f ? `/a/assets/arches/${f}/${LOOK || "classic"}` : "";
    const st = $(".stage"), ob = $(".opening__behind");
    if (st) {
      st.classList.toggle("has-frame", !!f);
      let w = st.querySelector(".stage__arch2");
      if (!f) { if (w) w.remove(); }
      else {
        if (!w) { w = document.createElement("div"); w.className = "stage__arch2"; w.setAttribute("aria-hidden", "true");
          w.innerHTML = '<img class="a2f" alt="" decoding="async"><div class="bloom" id="bloom2"></div><img class="a2fl" alt="" decoding="async">'; st.prepend(w); }
        w.style.aspectRatio = FRAME_SIZE[f].join(" / ");
        const a = w.querySelector(".a2f"), b = w.querySelector(".a2fl");
        if (a.getAttribute("src") !== dir + "-f.webp") a.src = dir + "-f.webp";
        if (b.getAttribute("src") !== dir + "-fl.webp") { b.src = dir + "-fl.webp"; w.dataset.built = ""; }
      }
    }
    if (ob) {
      ob.classList.toggle("has-frame", !!f);
      let im = ob.querySelector(".ob-arch2");
      if (!f) { if (im) im.remove(); }
      else { if (!im) { im = document.createElement("img"); im.className = "ob-arch2"; im.alt = ""; im.decoding = "async"; ob.prepend(im); }
        if (im.getAttribute("src") !== dir + "-f.webp") im.src = dir + "-f.webp"; }
    }
  }

  function fromCfg(c, base) {
    if (window.inviteLang && c && !c.__lng) { try { Object.defineProperty(c, "__lng", { value: 1 }); inviteLang(c); } catch (e) {} }
    const d = JSON.parse(JSON.stringify(base));
    const g = c.groom || {}, b = c.bride || {}, e = c.event || {}, v = c.venue || {}, i = c.intro || {}, a = c.arch || {};
    const short = (p, def) => String(p.short || String(p.name || "").trim().split(/\s+/)[0] || def).trim();
    d.solo = !!c.solo;
    d.frame = a.frame || "";
    if (a.couple && COUPLES.includes(a.couple) && d.images) d.images.couple = d.images.coupleSmall = `/a/assets/couples/${a.couple}.webp`;
    d.couple.groom = { name: short(g, d.couple.groom.name), fullName: g.name || d.couple.groom.fullName, parents: g.parents != null ? String(g.parents).trim() : d.couple.groom.parents };
    d.couple.bride = d.solo ? { name: "", fullName: "", parents: "" }
      : { name: short(b, d.couple.bride.name), fullName: b.name || d.couple.bride.fullName, parents: b.parents != null ? String(b.parents).trim() : d.couple.bride.parents };
    const gs = d.couple.groom.name, bs = d.couple.bride.name;
    const wedding = !c.occ || /wedding|nikah|walima|reception|mehndi|engagement|haldi|valima/i.test(c.occ);
    d.couple.hashtag = !d.solo && wedding ? `#${gs.replace(/\W/g, "")}Weds${bs.replace(/\W/g, "")}` : "";
    d.meta = { title: d.solo ? `${gs} · Invitation` : `${gs} & ${bs} · Invitation`, description: "" };

    // the top line: the Bismillah, another faith's line, or none
    d.opening.bismillah = c.bismillah === false ? "" : typeof c.bismillah === "string" && c.bismillah.trim() ? c.bismillah : d.opening.bismillah;
    d.hero.lead = i.line2 || i.line1 || d.hero.lead;

    // date and times
    const label = String(e.label || "Nikah").trim();
    if (e.date && /^\d{4}-\d{2}-\d{2}$/.test(e.date)) {
      const tz = /^[+-]\d{2}:\d{2}$/.test(e.tz || "") ? e.tz : "+05:30";
      const S = toMin(e.start || "16:00"), E = Math.max(toMin(e.end || e.start || "21:00"), S + 30);
      const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      const [Y, M, D] = e.date.split("-").map(Number);
      const loc = (window.inviteLocale && inviteLocale()) || "en-GB";
      const day = new Date(Date.UTC(Y, M - 1, D, 12));
      const fmt = (o) => { try { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: "UTC" }, o)).format(day); } catch (err) { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: "UTC" }, o)).format(day); } };
      const display = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
      d.date = { iso: `${e.date}T${hm(S)}:00${tz}`, display, short: `${String(D).padStart(2, "0")} · ${String(M).padStart(2, "0")} · ${Y}`, hijri: "" };
      d.calendar.note = `${fmt({ weekday: "long" })} · ${label}, ${clock12(S)}`;
      d.venue.dateDisplay = display;
      d.venue.time = `${label} ${clock12(S)} – ${clock12(E)}`;
      d.venue.start = d.date.iso;
      d.venue.end = `${e.date}T${hm(Math.min(E, 23 * 60 + 59))}:00${tz}`;
      d.eventName = label;
    }
    d.countdown.title = `Until the ${label}`;

    // the venue
    if (v.name) {
      d.venue.name = v.name;
      d.venue.address = [v.landmark, v.place].filter((x) => x && String(x).trim()).join(", ");
      d.hero.venueLine = [v.name, v.place].filter((x) => x && String(x).trim()).join(" · ");
      d.venue.map = /^https?:\/\//.test(v.mapLink || "") ? v.mapLink : `https://maps.google.com/?q=${encodeURIComponent([v.name, v.place].filter(Boolean).join(", "))}`;
    }

    // the verse and the du'a (the occasion's or the faith's, or none)
    const bl = c.blessing;
    if (bl && bl.show === false) { d.verse = null; if (bl.dua === false) d.closing.dua = d.closing.translation = ""; }
    else if (bl && bl.ayah) {
      d.verse = { eyebrow: bl.label || d.verse.eyebrow, arabic: bl.ayah, translation: bl.ayahMeaning || "", reference: bl.ayahRef || "" };
      d.closing.dua = bl.dua === false ? "" : bl.dua || "";
      d.closing.translation = bl.dua === false ? "" : bl.duaMeaning || "";
    }

    if (c.faith && c.faith !== "islamic") d.welcome.title = "Together, we begin";
    // our story and the programme (this design's own boxes in the designer)
    if (a.story && String(a.story).trim()) d.welcome.text = String(a.story).trim();
    if (a.programme != null) {                       // an empty programme box hides the programme
      d.programme.items = String(a.programme).split("\n").map((ln) => ln.trim()).filter(Boolean).slice(0, 12).map((ln) => {
        const m = ln.match(/^(.{1,12}?)\s*[-–—|·:]\s+(.+)$/) || ln.match(/^(\d{1,2}[:.]\d{2}\s*(?:[AaPp]\.?[Mm]\.?)?)\s+(.+)$/);
        const time = m ? m[1].trim() : "", title = m ? m[2].trim() : ln;
        return { time, title, icon: iconFor(title) };
      });
    }

    // the closing
    if (c.closing && c.closing.english) d.closing.note = c.closing.english;
    d.closing.from = d.solo ? `With love, the family of ${gs}` : `With love, the families of ${gs} & ${bs}`;

    // the song: a stored file (the couple's upload) plays; a song only chosen on this device does not
    const mf = String((c.music && c.music.file) || "");
    d.music = { src: /^(https?:|\/)/.test(mf) ? mf : SLUG && mf ? `/invites/${SLUG}/${encodeURI(mf)}` : "", startAt: +(c.music && c.music.startAt) || 0 };
    return d;
  }

  /* =========================================================
     RENDERING (safe to run again: the designer sends changes live)
     ========================================================= */
  function applyTheme(t = {}) {
    const map = { velvet: "--velvet", velvetDeep: "--velvet-deep", velvetLight: "--velvet-light", paper: "--paper",
      ivory: "--ivory", gold: "--gold", maroon: "--maroon", leaf: "--leaf", text: "--text", muted: "--muted" };
    Object.entries(map).forEach(([k, v]) => t[k] && document.documentElement.style.setProperty(v, t[k]));
  }

  function bindText(d) {
    $$("[data-bind]").forEach((el) => {
      const val = get(d, el.dataset.bind);
      const empty = val === undefined || val === null || String(val).trim() === "";
      el.classList.toggle("is-hidden", empty);
      if (empty) return;
      if (el.textContent !== String(val)) el.textContent = val;
      // a top line or verse that is not Arabic is written left to right, in the page's serif
      if (el.classList.contains("arabic")) {
        const ar = /[\u0600-\u06FF]/.test(val);
        el.dir = ar ? "rtl" : "auto";
        el.classList.toggle("not-arabic", !ar);
        if (window.FAITH && !ar && FAITH.set) { try { FAITH.set(el, val); } catch (e) {} }
      }
    });
    document.title = get(d, "meta.title") || document.title;
    document.body.classList.toggle("solo", !!d.solo);
  }

  const SIZES = {
    archFrame:   { small: 900, big: 1400, sizes: "(min-width: 960px) 55vw, min(132vw, 860px)" },
    archFlowers: { small: 900, big: 1400, sizes: "(min-width: 960px) 55vw, min(132vw, 860px)" },
    archCloth:   { small: 900, big: 1400, sizes: "(min-width: 960px) 55vw, min(132vw, 860px)" },
    couple: { small: 560, big: 818, sizes: "(min-width: 960px) 30vw, 70vw" }
  };
  function applyImages(d) {
    const imgs = d.images || {};
    $$("[data-img]").forEach((el) => {
      const key = el.dataset.img, src = imgs[key];
      if (!src) { el.classList.add("is-hidden"); return; }
      const aboveFold = !!el.closest(".stage, .opening");
      el.decoding = "async";
      el.loading = aboveFold || CAPTURE ? "eager" : "lazy";
      if (aboveFold && "fetchPriority" in el) el.fetchPriority = "high";
      const small = imgs[key + "Small"], sz = SIZES[key];
      if (el.getAttribute("src") === src) return;      // unchanged: no reload
      if (small && sz) { el.srcset = `${small} ${sz.small}w, ${src} ${sz.big}w`; el.sizes = sz.sizes; }
      else el.removeAttribute("srcset");
      el.src = src;
    });
  }

  /* FLOWER BLOOM: each cluster on the arch opens from nothing */
  /* the bloom only starts once its cells and their flower picture are ready, so it is never skipped on a slow phone,
     and it plays again whenever the designer changes the arch or the style */
  let bloomTotal = 0, bloomOk = false, bloomKey = "", bloomJob = 0, openedAt = 0;
  const clock = () => (CAPTURE ? VT : performance.now() / 1000);
  async function buildBloom(d) {
    const fr = frameOf(d), stage = $(".stage");
    const box = fr ? $("#bloom2") : $("#bloom");
    const imgs = d.images || {};
    const key = (fr || "") + "|" + (LOOK || "") + "|" + (imgs.archFlowers || "");
    if (key === bloomKey && box && box.childElementCount) return;
    bloomKey = key; const job = ++bloomJob; bloomOk = false;
    if (stage) stage.classList.remove("blooming", "bloomed");
    if (!box || (!fr && !imgs.archFlowers)) { stage && stage.classList.add("bloomed"); return; }
    let data = fr ? null : window.BLOOM_DATA;
    try { if (!data) data = await (await fetch(fr ? `/a/assets/arches/${fr}/bloom.json` : imgs.archBloom)).json(); } catch (e) { data = null; }
    if (job !== bloomJob) return;
    if (!data || !data.cells || reduceMotion) { stage.classList.add("bloomed"); return; }
    const src = fr ? `/a/assets/arches/${fr}/${LOOK || "classic"}-fl.webp` : window.innerWidth < 960 && imgs.archFlowersSmall ? imgs.archFlowersSmall : imgs.archFlowers;
    await new Promise((ok) => { const im = new Image(); im.onload = im.onerror = () => ok(); im.src = src; if (im.decode) im.decode().then(ok, ok); setTimeout(ok, 6000); });
    if (job !== bloomJob) return;
    let maxD = 0;
    box.innerHTML = "";
    box.style.setProperty("--flowers", `url("${String(src).replace(/"/g, "%22")}")`);
    data.cells.forEach((c) => {
      const el = document.createElement("i");
      el.className = "bloom__cell";
      el.style.cssText = `left:${c.l}%;top:${c.t}%;width:${c.w}%;height:${c.h}%;` +
        `background-size:${c.bw}% ${c.bh}%;background-position:${c.bx}% ${c.by}%;--d:${c.d}s`;
      maxD = Math.max(maxD, c.d);
      box.appendChild(el);
    });
    bloomTotal = (maxD + 1.5) * 1000;
    bloomOk = true;
    if (opened) playBloom();
  }
  /* buds start 1.3 s after the curtain is touched (as before); if the flowers arrived later they start at once */
  function playBloom() {
    const stage = $(".stage");
    if (!stage || !bloomOk) return;
    const wait = Math.max(0.15, 1.3 - (clock() - openedAt));
    stage.classList.remove("blooming", "bloomed");
    stage.style.setProperty("--b0", wait.toFixed(2) + "s");
    void stage.offsetWidth;
    stage.classList.add("blooming");
    const job = bloomJob;
    later(() => { if (job === bloomJob) stage.classList.add("bloomed"); }, wait * 1000 + bloomTotal + 200);
  }

  /* BLOOM EVERYWHERE: every floral picture marked data-bloom opens in soft round clusters when it comes into view */
  const floras = [];
  function bloomFlorals() {
    const imgs = $$("img[data-bloom]");
    const io = reduceMotion || CAPTURE ? null : new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { io.unobserve(en.target); startFlora(en.target); } });
    }, { threshold: 0.25 });
    imgs.forEach((img, n) => {
      if (img.classList.contains("is-hidden")) return;
      const wrap = document.createElement("div");
      wrap.className = img.className + " flora";
      img.className = "flora__img";
      img.removeAttribute("data-bloom");
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      if (reduceMotion) { wrap.classList.add("flora--done"); return; }
      const rnd = seeded(n + 7);
      const build = () => {
        const ar = img.naturalHeight / img.naturalWidth || 0.6;
        const cols = 7, cw = 100 / cols;
        const rows = Math.max(3, Math.round(cols * ar)), rh = 100 / rows;
        wrap.style.setProperty("--src", `url("${(img.currentSrc || img.src).replace(/"/g, "%22")}")`);
        let html = "", maxD = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols + (r % 2); c++) {
            const cx = (c + (r % 2 ? 0 : 0.5)) * cw + (rnd() - 0.5) * cw * 0.3;
            const cy = (r + 0.5) * rh + (rnd() - 0.5) * rh * 0.3;
            const W = cw * 1.9, H = (cw * 1.9) / ar;
            const L = cx - W / 2, T = cy - H / 2;
            const bx = W < 100 ? (L / (100 - W)) * 100 : 0, by = H < 100 ? (T / (100 - H)) * 100 : 0;
            const dl = (1 - cy / 100) * 1.2 + rnd() * 0.3;
            maxD = Math.max(maxD, dl);
            html += `<i style="left:${L.toFixed(2)}%;top:${T.toFixed(2)}%;width:${W.toFixed(2)}%;height:${H.toFixed(2)}%;` +
              `background-size:${(100 / W * 100).toFixed(2)}% ${(100 / H * 100).toFixed(2)}%;` +
              `background-position:${bx.toFixed(2)}% ${by.toFixed(2)}%;--d:${dl.toFixed(2)}s"></i>`;
          }
        }
        const cells = document.createElement("div");
        cells.className = "flora__cells";
        cells.innerHTML = html;
        wrap.appendChild(cells);
        wrap._total = maxD + 1.3;
        if (io) io.observe(wrap); else floras.push(wrap);
      };
      if (img.complete && img.naturalWidth) build(); else img.addEventListener("load", build, { once: true });
    });
  }
  function startFlora(wrap) {
    wrap.classList.add("flora--blooming");
    later(() => wrap.classList.add("flora--done"), (wrap._total || 2.4) * 1000 + 200);
  }

  /* red petals sweep down over the couple; the couple is unveiled behind them */
  function revealPetals() {
    const box = $(".reveal-petals");
    if (!box || reduceMotion) return;
    const fall = Math.max(200, box.getBoundingClientRect().height + 40);
    const n = window.innerWidth < 700 ? 20 : 30;
    for (let i = 0; i < n; i++) {
      const w = document.createElement("span");
      w.className = "rp";
      const delay = 2.3 + (i / n) * 2.4 + Math.random() * 0.4;
      w.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;--delay:${delay.toFixed(2)}s;` +
        `--t:${(3.4 + Math.random() * 1.2).toFixed(2)}s;--fall:${fall}px;`;
      const p = document.createElement("i");
      p.style.cssText = `--s:${(13 + Math.random() * 9).toFixed(1)}px;--v:${[0, 1, 0, 1, 2][i % 5]};` +
        `--f:${(1.8 + Math.random() * 1.4).toFixed(2)}s;--sway:${(10 + Math.random() * 18).toFixed(0)}px`;
      w.appendChild(p);
      box.appendChild(w);
    }
    later(() => (box.innerHTML = ""), 10000);
  }

  function petals() {
    const box = $(".petals");
    if (!box || reduceMotion) return;
    const count = window.innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("i");
      p.className = "petal";
      p.style.left = Math.random() * 100 + "%";
      p.style.setProperty("--drift", (Math.random() * 80 - 40).toFixed(0) + "px");
      p.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + "s";
      p.style.animationDelay = (-Math.random() * 16).toFixed(1) + "s";
      p.style.setProperty("--s", (9 + Math.random() * 8).toFixed(1) + "px");
      p.style.setProperty("--v", Math.random() < 0.6 ? 0 : 1);
      box.appendChild(p);
    }
    if ("IntersectionObserver" in window && !CAPTURE) {
      new IntersectionObserver(([en]) => box.classList.toggle("paused", !en.isIntersecting)).observe($(".hero"));
    }
  }

  /* rose petals drifting slowly down from the top as the curtain opens */
  function petalShower() {
    if (reduceMotion) return;
    const box = document.createElement("div");
    box.className = "petal-shower";
    box.setAttribute("aria-hidden", "true");
    const mix = [0, 1, 0, 1, 2];
    const n = window.innerWidth < 700 ? 22 : 36;
    for (let i = 0; i < n; i++) {
      const w = document.createElement("span");
      w.className = "rose";
      w.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;--t:${(11 + Math.random() * 5).toFixed(1)}s;` +
        `--delay:${(0.4 + Math.random() * 8).toFixed(2)}s;--drift:${(Math.random() * 120 - 60).toFixed(0)}px`;
      const p = document.createElement("i");
      p.style.cssText = `--s:${(15 + Math.random() * 11).toFixed(1)}px;--v:${mix[i % mix.length]};` +
        `--f:${(2.4 + Math.random() * 1.8).toFixed(2)}s;--sway:${(14 + Math.random() * 26).toFixed(0)}px`;
      w.appendChild(p);
      box.appendChild(w);
    }
    document.body.appendChild(box);
    later(() => box.remove(), 26000);
  }

  /* =========================================================
     OPENING
     ========================================================= */
  let opened = false;
  function openInvite() {
    const opening = $("#opening");
    if (opened || !opening) return;
    opened = true;
    opening.classList.add("open");
    document.body.classList.add("opened");
    petalShower();
    revealPetals();
    openedAt = clock();
    playBloom();
    document.dispatchEvent(new Event("invite:open"));
    document.body.classList.remove("locked");
    if (!CAPTURE) window.scrollTo(0, 0);
    playMusic();
    later(() => $$(".hero .reveal").forEach((el, i) => later(() => el.classList.add("in"), i * 160)), 1100);
    later(() => opening.remove(), document.documentElement.dataset.motion === "slide" ? 6500 : 4500);
    if (BUILDER) try { parent.postMessage({ type: "opened" }, ORIGIN); } catch (e) {}
  }

  /* =========================================================
     SECTIONS
     ========================================================= */
  function calendarLink(ev, d) {
    const fmt = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const who = d.solo ? get(d, "couple.groom.name") : `${get(d, "couple.groom.name")} & ${get(d, "couple.bride.name")}`;
    const p = new URLSearchParams({
      action: "TEMPLATE", text: `${ev.name} · ${who}`, dates: `${fmt(ev.start)}/${fmt(ev.end || ev.start)}`,
      location: [ev.venue, ev.address].filter(Boolean).join(", "), details: `${who} · ${ev.name}`
    });
    return "https://calendar.google.com/calendar/render?" + p.toString();
  }

  const ICONS = {
    arrive: '<path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-6h4v6"/>',
    rings: '<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M7.5 6.5 9 4h6l1.5 2.5L12 9z"/>',
    moon: '<path d="M15 3a8 8 0 1 0 6 13A7 7 0 0 1 15 3z"/><path d="m18 6 .6 1.4L20 8l-1.4.6L18 10l-.6-1.4L16 8l1.4-.6z"/>',
    camera: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
    dinner: '<circle cx="12" cy="13" r="6"/><path d="M3 4v6a2 2 0 0 0 2 2v8M5 4v5M21 4c-1.5 0-2.5 2-2.5 5s1 3 2.5 3v8"/>',
    cake: '<path d="M4 20h16v-7H4zM4 16c2 1.5 4 1.5 5.3 0 1.4 1.5 4 1.5 5.4 0 1.3 1.5 3.3 1.5 5.3 0M8 13V9h8v4M12 9V6"/><path d="M12 3.5c.8.8.8 1.7 0 2.5-.8-.8-.8-1.7 0-2.5z"/>',
    default: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.default}</svg>`;

  let progKey = "";
  function renderProgramme(d) {
    const items = get(d, "programme.items") || [];
    const key = JSON.stringify(items);
    $(".programme").classList.toggle("is-hidden", !items.length);
    if (key === progKey) return;
    progKey = key;
    $("#timeline").innerHTML = items.map((it) => `
      <li class="reveal">
        <span class="timeline__icon">${icon(it.icon)}</span>
        <span>${it.time ? `<span class="timeline__time">${esc(it.time)}</span><br>` : ""}
        <span class="timeline__title">${esc(it.title)}</span></span>
      </li>`).join("");
    watchReveal($$("#timeline .reveal"));
  }

  function renderWelcome(d) {
    const box = $("#welcomePhoto");
    let photo = get(d, "welcome.photo");
    // the sample photo is the couple: show the same bride and groom as under the arch (the look's, or the one chosen)
    if (!photo || /^(?:\/a\/)?assets\/couple(-560)?\.webp$/.test(photo)) photo = (d.images && (d.images.coupleSmall || d.images.couple)) || photo;
    let img = box.querySelector("img");
    if (!photo) { if (img) img.remove(); return; }
    if (!img) { img = new Image(); img.loading = CAPTURE ? "eager" : "lazy"; img.decoding = "async"; img.alt = ""; box.appendChild(img); }
    if (img.getAttribute("src") !== photo) img.src = photo;
  }

  function renderOptional(d) {
    $(".verse").classList.toggle("is-hidden", !d.verse);
    $(".save-date").classList.toggle("is-hidden", !d.calendar);
    $(".venue").classList.toggle("is-hidden", !d.venue);
  }

  /* SAVE THE DATE: desk calendar for the wedding month */
  function renderCalendar(d) {
    const iso = get(d, "date.iso"), box = $("#calDays");
    if (!iso || !box) return;
    const [Y, M, D] = iso.slice(0, 10).split("-").map(Number);
    const loc = (window.inviteLocale && inviteLocale()) || "en-GB";
    let month;
    try { month = new Intl.DateTimeFormat(loc, { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(Y, M - 1, 15))); }
    catch (e) { month = ["January","February","March","April","May","June","July","August","September","October","November","December"][M - 1]; }
    $("#calMonth").textContent = month;
    $("#calYear").textContent = Y;
    const wk = (window.inviteWeekInitials && inviteWeekInitials()) || null;
    const names = Array.isArray(wk) && wk.length === 7 ? wk : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    $("#calWeek").innerHTML = names.map((w, i) => `<span class="${i === 5 ? "is-fri" : ""}">${esc(w)}</span>`).join("");
    const first = new Date(Date.UTC(Y, M - 1, 1)).getUTCDay();
    const days = new Date(Date.UTC(Y, M, 0)).getUTCDate();
    let html = "";
    for (let i = 0; i < first; i++) html += `<span class="is-empty"></span>`;
    for (let day = 1; day <= days; day++) {
      html += day === D ? `<span class="is-day" aria-label="${esc(get(d, "date.display") || "")}">
          <b>${day}</b>
          <svg class="cal-ring" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 6c14 0 25 10 25 23s-11 25-26 25S4 44 5 30 17 5 33 7" pathLength="1"/></svg>
          <svg class="cal-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21s-9-5.6-9-12.2A5 5 0 0 1 12 6a5 5 0 0 1 9 2.8C21 15.4 12 21 12 21z"/></svg>
        </span>` : `<span>${day}</span>`;
    }
    if (box.innerHTML !== html) box.innerHTML = html;
  }

  /* VENUE: one venue, map + add-to-calendar */
  function renderVenue(d) {
    const v = d.venue;
    if (!v) return;
    const map = $("#venueMap"), cal = $("#venueCal");
    map.classList.toggle("is-hidden", !v.map);
    if (v.map) map.href = v.map;
    cal.classList.toggle("is-hidden", !v.start);
    if (v.start) cal.href = calendarLink({ name: d.eventName || "Nikah", venue: v.name, address: v.address, start: v.start, end: v.end }, d);
  }

  /* COUNTDOWN (in the video it counts from the start of the day the video was made, the same in every part) */
  let cdTimer = 0;
  const DAY0 = new Date().setHours(0, 0, 0, 0);
  function startCountdown(d) {
    clearInterval(cdTimer);
    const target = new Date(get(d, "date.iso")).getTime();
    $(".countdown").classList.toggle("is-hidden", isNaN(target));
    if (isNaN(target)) return;
    const pad = (n) => String(n).padStart(2, "0");
    const tick = () => {
      const diff = target - (CAPTURE ? DAY0 + VT * 1000 : Date.now());
      const done = diff <= 0;
      $("#countdown").hidden = done;
      $("#cd-done").hidden = !done;
      if (done) { $("#cd-done").textContent = get(d, "countdown.doneText") || ""; return; }
      $("#cd-days").textContent = pad(Math.floor(diff / 864e5));
      $("#cd-hours").textContent = pad(Math.floor((diff / 36e5) % 24));
      $("#cd-mins").textContent = pad(Math.floor((diff / 6e4) % 60));
      $("#cd-secs").textContent = pad(Math.floor((diff / 1e3) % 60));
    };
    tick();
    if (!CAPTURE) cdTimer = setInterval(tick, 1000);
    window.__cdTick = tick;
  }

  /* MUSIC: starts when the guest opens the invitation; the button turns it on and off */
  let audio, musicSrc = "";
  function initMusic(d) {
    const src = get(d, "music.src") || "";
    if (src === musicSrc || CAPTURE || BUILDER) return;
    musicSrc = src;
    audio = $("#bgm");
    const btn = $("#musicBtn");
    if (!src) { btn.hidden = true; return; }
    audio.src = src;
    const st = +get(d, "music.startAt") || 0;
    audio.addEventListener("loadedmetadata", () => { if (st && st < audio.duration) audio.currentTime = st; }, { once: true });
    audio.addEventListener("ended", () => { audio.currentTime = st; audio.play().catch(() => {}); });
    btn.hidden = false;
    btn.classList.add("paused");
    btn.onclick = () => (audio.paused ? audio.play().catch(() => {}) : audio.pause());
    audio.addEventListener("play", () => btn.classList.remove("paused"));
    audio.addEventListener("pause", () => btn.classList.add("paused"));
  }
  function playMusic() { if (audio && audio.src) audio.play().catch(() => {}); }
  document.addEventListener("visibilitychange", () => { if (audio && document.hidden) audio.pause(); });

  /* when a word has finished writing itself, drop its mask so nothing can replay it */
  document.addEventListener("animationend", (e) => { if (e.animationName === "ink") e.target.classList.add("inked"); });

  /* LIQUID GLASS LIGHT: the highlight follows finger / mouse / tilt */
  function initGlassLight() {
    if (reduceMotion || CAPTURE) return;
    const root = document.documentElement;
    let tx = 28, ty = 0, cx = 28, cy = 0, raf = 0;
    const step = () => {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      root.style.setProperty("--mx", cx.toFixed(1) + "%");
      root.style.setProperty("--my", cy.toFixed(1) + "%");
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2 ? requestAnimationFrame(step) : 0;
    };
    const aim = (x, y) => { tx = x; ty = y; if (!raf) raf = requestAnimationFrame(step); };
    window.addEventListener("pointermove", (e) => aim((e.clientX / window.innerWidth) * 100, (e.clientY / window.innerHeight) * 60 - 10), { passive: true });
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      aim(50 + Math.max(-1, Math.min(1, e.gamma / 30)) * 45, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 30);
    });
  }

  /* SCROLL REVEAL */
  const revIO = CAPTURE ? null : new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revIO.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  function watchReveal(els) { if (revIO) els.forEach((el) => { if (!el.closest(".hero")) revIO.observe(el); }); }

  let DEMO = null, DATA = null;
  function render(d) {
    DATA = d;
    applyTheme(d.theme);
    bindText(d);
    renderWelcome(d);
    renderCalendar(d);
    renderVenue(d);
    renderProgramme(d);
    renderOptional(d);
    startCountdown(d);
    initMusic(d);
  }

  /* =========================================================
     PLAYING BY ITSELF (designer preview, homepage preview): open the curtain, then glide down the page
     ========================================================= */
  const SECTIONS = ["#top", "#top", ".verse", "#story", "#date", ".countdown", "#venue", "#programme", ".closing"];
  /* the browser's compositor glides the page at the screen's own refresh rate, so nothing the page does can make it stutter;
     when it stops (or a finger lands) the page takes the same place with its real scroll */
  const SPEED = 50;                            // px a second
  let auto = false, run = null;
  const pageH = () => document.documentElement.scrollHeight;
  const maxY = () => Math.max(0, pageH() - window.innerHeight);
  const jump = (y) => window.scrollTo({ top: y, behavior: "instant" });
  const autoY = () => run ? run.y0 + Math.min(run.d, SPEED * (+run.a.currentTime || 0) / 1000) : window.scrollY;
  function startRun() {
    stopRun();
    const el = $("#page"), y0 = window.scrollY, d = maxY() - y0;
    if (d < 2 || !el.animate) return;
    el.style.willChange = "transform";
    run = { y0, d, h: pageH(), a: el.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0,${-d}px,0)` }], { duration: d / SPEED * 1000, easing: "linear", fill: "forwards" }) };
  }
  function stopRun() {
    if (!run) return;
    const y = autoY(), r = run;
    run = null; r.a.cancel(); $("#page").style.willChange = ""; jump(y);
  }
  function setAuto(on) {
    if (!on) { auto = false; stopRun(); return; }
    startRun();
    if (!auto) { auto = true; requestAnimationFrame(glide); }
  }
  /* keeps an eye on the glide: the page's height, and the end */
  function glide() {
    if (!auto) return;
    if (run && Math.abs(run.h - pageH()) > 1) startRun();
    if (autoY() >= maxY() - 1) {
      setAuto(false);
      if (BUILDER) try { parent.postMessage({ type: "ended" }, ORIGIN); } catch (e) {}
      if (EMBED) setTimeout(() => { jump(0); setTimeout(() => setAuto(true), 2500); }, 3000);
      return;
    }
    requestAnimationFrame(glide);
  }
  ["wheel", "touchstart", "keydown"].forEach((t) => addEventListener(t, () => { if (auto) setAuto(false); }, { passive: true }));
  addEventListener("scroll", () => { if (run && Math.abs(window.scrollY - run.y0) > 2) setAuto(false); }, { passive: true });

  function gotoScene(i) {
    setAuto(false);
    if (!opened) openInvite();
    const sel = SECTIONS[Math.max(0, Math.min(SECTIONS.length - 1, i | 0))];
    const el = $$(sel).find((x) => !x.classList.contains("is-hidden")) || $("#top");
    const top = i <= 1 ? 0 : el.getBoundingClientRect().top + window.scrollY - 20;
    // whatever is passed on the way is shown as written
    $$(".reveal").forEach((r) => { if (r.getBoundingClientRect().top + window.scrollY < top + window.innerHeight) r.classList.add("in"); });
    later(() => window.scrollTo({ top, behavior: "smooth" }), opened ? 0 : 1200);
  }

  /* =========================================================
     VIDEO CAPTURE: window.__cap.frame(t) shows the invitation at t seconds
     (the curtain opens at 0.6 s, the arch blooms, then the page glides to the end)
     ========================================================= */
  const CAP_OPEN = 0.6, CAP_HOLD = 9, CAP_END = 3;
  let capDur = 46, capMax = 0;
  const capScroll = (t) => {
    return capMax * clamp((t - CAP_HOLD) / (capDur - CAP_HOLD - CAP_END));   // an even speed reads best
  };
  const enterAt = (el, margin) => {          // the first moment the element is on screen
    const y = el.getBoundingClientRect().top + window.scrollY - (window.innerHeight - margin);
    if (y <= 0) return 0;
    if (y >= capMax) return capDur - CAP_END;
    return CAP_HOLD + (y / capMax) * (capDur - CAP_HOLD - CAP_END);
  };
  function setupCapture() {
    const born = new WeakMap();
    const stamp = (at) => document.getAnimations().forEach((a) => { if (!born.has(a)) born.set(a, at); });
    let lastT = -1;
    window.__vt = 0;
    stamp(0);
    window.__cap = {
      get dur() { return capDur; },
      frame(t) {
        if (t < lastT) return;                 // the video only moves forward
        lastT = t;
        // things due by t happen in order, each at its own moment
        queue.sort((a, b) => a.at - b.at);
        while (queue.length && queue[0].at <= t) {
          const q = queue.shift();
          VT = window.__vt = q.at;
          q.fn();
          stamp(q.at);
        }
        VT = window.__vt = t;
        if (!opened && t >= CAP_OPEN) { VT = window.__vt = CAP_OPEN; openInvite(); stamp(CAP_OPEN); VT = window.__vt = t;
          queue.sort((a, b) => a.at - b.at);
          while (queue.length && queue[0].at <= t) { const q = queue.shift(); VT = window.__vt = q.at; q.fn(); stamp(q.at); }
          VT = window.__vt = t; }
        capMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: capScroll(t), behavior: "instant" });
        // reveals and floral blooms start when each one comes on screen
        if (opened) {
          $$(".reveal:not(.in)").forEach((el) => { if (el.closest(".hero")) return; const at = enterAt(el, 40); if (at <= t) { el.classList.add("in"); stamp(at); } });
          floras.forEach((w) => { if (w.classList.contains("flora--blooming")) return; const at = enterAt(w, 60); if (at <= t) { const keep = VT; VT = at; startFlora(w); VT = keep; stamp(at); } });
          queue.sort((a, b) => a.at - b.at);
          while (queue.length && queue[0].at <= t) { const q = queue.shift(); VT = window.__vt = q.at; q.fn(); stamp(q.at); }
          VT = window.__vt = t;
        }
        stamp(t);
        document.getAnimations().forEach((a) => {
          try { a.pause(); a.currentTime = Math.max(0, (t - (born.get(a) ?? t)) * 1000); } catch (e) {}
        });
        if (window.__cdTick) window.__cdTick();
        if (window.__curtainFrame) window.__curtainFrame();
      }
    };
  }

  /* =========================================================
     BOOT
     ========================================================= */
  async function init() {
    let cfg;
    try {
      DEMO = await loadDemo();
      cfg = await loadCfg();
    } catch (err) {
      console.error(err);
      endPage("Sorry", "This invitation could not be loaded.");
      return;
    }
    if (cfg === false) return;
    const d = applyLook(cfg ? fromCfg(cfg, DEMO) : JSON.parse(JSON.stringify(DEMO)), lookOf(cfg));
    applyImages(d);
    applyFrame(d);
    render(d);
    buildBloom(d);
    bloomFlorals();
    petals();
    watchReveal($$(".reveal"));
    initGlassLight();

    const opening = $("#opening");
    opening.addEventListener("click", openInvite);
    opening.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openInvite(); } });

    if (CAPTURE) { setupCapture(); return; }
    if (BUILDER) {
      addEventListener("message", (e) => {
        if ((e.origin !== location.origin && e.source !== parent) || !e.data) return;
        const m = e.data;
        if (m.type === "cfg" && m.cfg) { const nd = applyLook(fromCfg(m.cfg, DEMO), lookOf(m.cfg)); applyImages(nd); applyFrame(nd); render(nd); buildBloom(nd); }
        if (m.type === "goto") gotoScene(m.i);
        if (m.type === "play") { setAuto(false); if (!opened) openInvite(); window.scrollTo({ top: 0, behavior: "instant" }); setTimeout(() => setAuto(true), opened ? 600 : 4200); }
        if (m.type === "pause") setAuto(false);
      });
      try { parent.postMessage({ type: "ready" }, ORIGIN); } catch (e) {}
      setTimeout(openInvite, 1400);
    } else if (EMBED) {
      setTimeout(openInvite, 1400);
      setTimeout(() => setAuto(true), 6500);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
