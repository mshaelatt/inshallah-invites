/* Your own design: the card the couple made in the card editor (make-your-own.html), from cfg.own (see x/own-kit.js).
   The background is one of the template scenes, a photograph or a colour; the front cover carries their own wording and
   decorations, placed where they put them; the cover lifts away and the usual pages play on the inside of their card,
   with the inside decorations under the wording and the ones around the card swaying a little. */
import '../own-kit.js';
import '../own-els.js';
import '../own-pro.js';
import { grain, vignette } from '../lib.js';

export default {
  name: 'Your own design', theme: '#ddd5c7',
  fn: "'Alex Brush',cursive", ft: "'Italiana',serif",
  vcol: ['#c9bfae', '#ddd5c7', '#eee7da'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Alex+Brush&family=Italiana&family=Montserrat:wght@400;500&family=Amiri&display=swap');
body.x-own{--bg:#ddd5c7;--ink:#3b2a20;--soft:#6d5b4c;--name:#3b2a20;--acc:#9b625d;--uiSoft:#3b2a20;--mk:linear-gradient(110deg,#5a1210,#9b2a24 40%,#c0473d 58%,#801f1b)}
body.x-own #card{width:min(84vw,calc(min(78svh,720px) * .738));height:auto;aspect-ratio:816/1106;top:50%;container-type:size}
@media(max-width:600px){body.x-own #card{width:min(82vw,calc(68svh * .738));top:47%}}
body.x-own #card:before{content:"";position:absolute;inset:0;z-index:0;background:var(--ownBg,#f7f1e4);border-radius:var(--ownRad,2px);filter:var(--ownF,none) drop-shadow(0 1px 1px rgba(60,44,22,.3)) drop-shadow(0 16px 26px rgba(30,22,12,.32))}
body.x-own.own-glass #card:before{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.35);filter:none}
body.x-own #card .sc{position:absolute;inset:0;z-index:2;width:auto;height:auto;padding:14cqh 13cqw 13cqh}
body.x-own .own-b{position:absolute;inset:0;z-index:-1;pointer-events:none}
body.x-own .own-i{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:visible}
body.x-own .own-cv{position:absolute;inset:0;pointer-events:none}
body.x-own .door.cover{background:var(--ownBg,#f7f1e4)!important;border-radius:var(--ownRad,2px)!important;box-shadow:none!important;filter:var(--ownF,none) drop-shadow(0 1px 1px rgba(60,44,22,.25)) drop-shadow(0 10px 16px rgba(30,22,12,.2));overflow:visible;container-type:inline-size}
body.x-own.own-glass .door.cover{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);filter:none}
body.x-own .door.cover .own-cv{filter:var(--ownUF,none)}
body.x-own #seal,body.x-own #cardHint{display:none!important}
body.x-own .nm,body.x-own .amp,body.x-own .day{font-family:var(--fn);color:var(--name);font-weight:400;line-height:1.1}
body.x-own .l1,body.x-own .l2,body.x-own .en,body.x-own .msg,body.x-own .par,body.x-own .pl,body.x-own .wd,body.x-own .mon,body.x-own .tm,body.x-own .vn,body.x-own .mkt{font-family:var(--ft);color:var(--ink)}
body.x-own .par,body.x-own .pl{color:var(--soft)}
body.x-own .tm,body.x-own .vn,body.x-own .mon,body.x-own .wd{letter-spacing:.14em;text-transform:uppercase}
body.x-own .bis,body.x-own .ay{color:var(--ink)}
body.x-own .k{font-family:'Montserrat',sans-serif;font-weight:500;letter-spacing:.28em;color:var(--acc)}
body.x-own .rule{height:1px;background:linear-gradient(90deg,transparent,var(--acc),transparent)}body.x-own .orn{color:var(--acc)}
body.x-own .btn{background:rgba(250,247,240,.95);color:#3b2a20;border-color:rgba(155,98,93,.4)}body.x-own .btn.solid{background:#7e1d1b;border-color:#7e1d1b;color:#fbf4ea}`,

  draw(api) {
    const O = window.OWN, IM = {};
    let key = '', D = O.DEFAULT, sway = [];
    const img = id => { if (!IM[id]) { const i = new Image(); i.decoding = 'async'; i.src = O.A + 'bg/' + id + '.webp'; IM[id] = i } return IM[id] };
    /* the wording tokens from the invitation's settings */
    const vals = () => { const G = api.G, ev = api.EV(), gN = G('groom.name', 'Zayd Yusuf'), bN = G('bride.name', 'Amira Ibrahim'), place = [G('venue.landmark', ''), G('venue.place', '')].filter(Boolean).join(', ');
      return { groom: G('groom.short', '') || gN.split(' ')[0], bride: G('bride.short', '') || bN.split(' ')[0], groomFull: gN, brideFull: bN, date: ev.long, day: ev.weekday,
        time: ev.ap(ev.S) + (ev.hasEnd ? ' – ' + ev.ap(ev.E) : ''), event: G('event.label', 'Nikah'), venue: G('venue.name', ''), place, line1: G('intro.line1', ''), line2: G('intro.line2', '') } };
    /* lay the design into the card; again whenever the design or the card changes */
    function mount() {
      const card = document.getElementById('card'), cover = document.querySelector('#doors .cover');
      const raw = api.G('own', null), k = JSON.stringify(raw || 0) + '|' + (card ? card.childElementCount : 0);
      if (!card || (k === key && card.querySelector('.own-i'))) return;
      key = k; D = O.clean(raw || O.DEFAULT);
      card.querySelectorAll('.own-b,.own-i').forEach(e => e.remove()); document.querySelectorAll('.own-cv').forEach(e => e.remove());
      const p = O.paperCSS(D), b = document.body.style, v = vals();
      b.setProperty('--ownBg', p.bg); b.setProperty('--ownF', p.filter || 'none'); b.setProperty('--ownUF', p.filter ? 'none' : 'none'); b.setProperty('--ownRad', p.radius);
      document.body.classList.toggle('own-glass', !!p.glass);
      b.setProperty('--ink', D.ink); b.setProperty('--name', D.ink); b.setProperty('--soft', O.shade(D.ink, O.lum(D.ink) < .5 ? .3 : -.2)); b.setProperty('--acc', D.acc);
      b.setProperty('--fn', O.family(D.fn)); b.setProperty('--ft', O.family(D.ft));
      const href = O.fontsURL(O.usedFonts(D)); if (href && !document.querySelector(`link[data-own="${href}"]`)) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.dataset.own = href; document.head.appendChild(l) }
      const lay = (cls, l, host) => { const d = document.createElement('div'); d.className = cls; D.items.filter(i => i.l === l).forEach(i => d.appendChild(O.node(i, v))); host.appendChild(d); return d };
      const B = lay('own-b', 'b', card); lay('own-i', 'i', card); if (cover) lay('own-cv', 'c', cover);
      card.insertBefore(B, card.firstChild);
      sway = [...B.children].map((el, j) => ({ el, it: D.items.filter(i => i.l === 'b')[j] })).filter(s => s.it && s.it.k === 'e' && /^(rose|ranun|anem|jas|pet|spray|bouquet|garland|wreath|euca|leaf|cloud)/.test(s.it.id));
      if (/^#/.test(D.bg)) document.documentElement.style.setProperty('--bg', D.bg);
    }
    /* ---------- designs from the card studio (v2): their own background, paper, elements, animations and keyframes ---------- */
    const P = window.OWNP;
    let D2 = null, k2 = '', bgC = null, bgKey = '', live = [], pS = -1, lastT = 0, born = 0;
    function mount2(raw) {
      const card = document.getElementById('card'), cover = document.querySelector('#doors .cover'), k = JSON.stringify(raw) + '|' + (card ? card.childElementCount : 0);
      if (!card || (k === k2 && card.querySelector('.own-i'))) return;
      k2 = k; D2 = P.clean(raw); bgKey = ''; if (!born) born = performance.now() / 1000;
      card.querySelectorAll('.own-b,.own-i').forEach(e => e.remove()); document.querySelectorAll('.own-cv').forEach(e => e.remove());
      const b = document.body.style, v = vals(), R = { rect: '2px', round: '5cqw', arch: '50% 50% 2px 2px / 37% 37% 2px 2px', oval: '50% 50% 50% 50% / 28% 28% 28% 28%' };
      const edged = P.edged(D2.pp);
      b.setProperty('--ownRad', edged ? '0' : R[D2.shape] || '2px'); b.setProperty('--ownF', 'none'); document.body.classList.toggle('own-glass', !!D2.glass);
      if (D2.glass) b.setProperty('--ownBg', 'rgba(255,255,255,.16)');
      else P.paper(D2.pp, 640).then(cv => { let u; try { u = cv.toDataURL('image/webp', .92) } catch (_) { u = cv.toDataURL() } b.setProperty('--ownBg', `url(${u}) center/100% 100% no-repeat`) });
      /* each page's standard wording, as set in the studio */
      let st = document.getElementById('own-pw'); if (!st) { st = document.createElement('style'); st.id = 'own-pw'; document.head.appendChild(st) }
      st.textContent = Object.entries(D2.pw || {}).map(([k, w]) => `#card .sc[data-k="${k}"]{translate:0 ${(w.y || 0) * 100}cqw;scale:${w.s || 1}}` + (w.h ? `#card .sc[data-k="${k}"]>*{visibility:hidden!important}` : '')).join('');
      b.setProperty('--ink', D2.ink); b.setProperty('--name', D2.ink); b.setProperty('--soft', O.shade(D2.ink, O.lum(D2.ink) < .5 ? .3 : -.2)); b.setProperty('--acc', D2.acc);
      b.setProperty('--fn', P.family(D2.fn)); b.setProperty('--ft', P.family(D2.ft)); P.loadFont(D2.fn); P.loadFont(D2.ft);
      const cw = card.clientWidth || 400; live = [];
      const lay = (cls, l, host) => { const d = document.createElement('div'); d.className = cls; D2.items.forEach(it => { if (it.l !== l) return; const el = P.node(it, v, cw); d.appendChild(el); live.push({ el, it }) }); host.appendChild(d); return d };
      const B = lay('own-b', 'b', card); lay('own-i', 'i', card); if (cover) lay('own-cv', 'c', cover);
      card.insertBefore(B, card.firstChild);
    }
    function frame2(U, t) {
      const g = api.cx, W = api.W, H = api.H, key = JSON.stringify(D2.bx) + W + 'x' + H;
      if (key !== bgKey) { bgKey = key; const k = key; P.background(D2.bx, W * Math.min(api.DPR || 1, 1.5), H * Math.min(api.DPR || 1, 1.5)).then(c => { if (bgKey === k) bgC = c }) }
      if (bgC) g.drawImage(bgC, 0, 0, W, H); else { g.fillStyle = D2.bx.c || '#ddd5c7'; g.fillRect(0, 0, W, H) }
      grain(api, .02, t);
      /* how far through the scroll, followed smoothly: the design's slow motion makes every move glide */
      const S = api.segs, total = S.length ? S[S.length - 1].a + S[S.length - 1].n : 60, p = Math.min(1, Math.max(0, U / total)), now = performance.now() / 1000, dt = 1 / 60; lastT = now; /* per drawn frame, so captured videos follow the scroll the same way */
      if (pS < 0 || api.reduce || Math.abs(p - pS) > .05) pS = p; else pS += (p - pS) * (1 - Math.exp(-dt / (.05 + (D2.sm || 0) * .9)));
      const card = document.getElementById('card'), cw = card ? card.clientWidth : 400, time = api.reduce ? 0 : now;
      const pages = S.map(g => ({ k: g.k, a: g.a / total, b: (g.a + g.n) / total }));
      for (const { el, it } of live) P.apply(el, it, P.state(it, pS, time, api.reduce ? 1e9 : now - born, pages), cw, false);
    }
    return (u, t, U) => {
      const raw = api.G('own', null);
      if (raw && raw.v === 2) { mount2(raw); if (D2) frame2(U == null ? u + 2.8 : U, t); return }
      mount();
      const g = api.cx, W = api.W, H = api.H;
      if (/^#/.test(D.bg)) { g.fillStyle = D.bg; g.fillRect(0, 0, W, H); const lg = g.createRadialGradient(W / 2, H * .4, 0, W / 2, H / 2, Math.max(W, H) * .75); lg.addColorStop(0, 'rgba(255,255,255,.1)'); lg.addColorStop(1, 'rgba(0,0,0,.18)'); g.fillStyle = lg; g.fillRect(0, 0, W, H) }
      else { g.fillStyle = '#ddd5c7'; g.fillRect(0, 0, W, H); const im = img(D.bg); if (im.complete && im.naturalWidth) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; g.drawImage(im, (W - w) / 2, (H - h) / 2, w, h) } }
      vignette(api, .22, '40,30,20', .5); grain(api, .025, t);
      /* the flowers around the card sway a little */
      if (!api.reduce) sway.forEach((s, j) => { const it = s.it, a = Math.sin(t * .7 + j * 1.7) * (/cloud/.test(it.id) ? 0 : 1.4), dx = /cloud/.test(it.id) ? Math.sin(t * .15 + j) * 1.2 : 0;
        s.el.style.transform = `translate(calc(-50% + ${dx.toFixed(2)}cqw),-50%) rotate(${((it.r || 0) + a).toFixed(2)}deg)${it.f ? ' scaleX(-1)' : ''}` });
    };
  }
};
