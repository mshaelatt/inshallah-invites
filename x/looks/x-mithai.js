/* Sweet Box Reveal (Muttayi Kodukkal / engagement): a pistachio-green mithai box seen from above. The ribbon slips
   off and the lid lifts away as the invitation opens, showing rows of sweets in gold paper cups round the card:
   ladoos, silver-leaf kaju katli, pistachio barfi. Sugar dust drifts in the light. */
import { TAU, rng, cached, canvas, paperTile, fillTile, glow, grain, vignette, motes, shadow, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Sweet Box Reveal', theme: '#b9d4a4',
  fn: "'Fraunces',Georgia,serif", ft: "'Quicksand',system-ui,sans-serif",
  vcol: ['#7fa86a', '#b9d4a4', '#f4f8ee'],
  css: `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,500&family=Quicksand:wght@500;600&display=swap');
body.x-mithai{--bg:#b9d4a4;--ink:#3a2a30;--soft:#7a5a64;--name:#b23a62;--acc:#6f9a52;--door:#fbf3f4;--seal:#d24a7a;--seal2:#f08cb0;--sealInk:#fff4f8;--uiSoft:#3a2a30;
 --mk:linear-gradient(160deg,#b23a62,#f08cb0 45%,#b23a62 70%,#e86a98);--sans:'Quicksand',system-ui,sans-serif}
body.x-mithai #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:${grainCSS(.08,1.6)},radial-gradient(circle at 30% 20%,rgba(255,255,255,.7) 0 1px,transparent 1.5px) 0 0/9px 11px,linear-gradient(170deg,#fffafb,#fbeff3);
 box-shadow:inset 0 0 0 1px rgba(178,58,98,.35),inset 0 0 0 6px #fffafb,inset 0 0 0 7px rgba(111,154,82,.45),0 14px 30px rgba(60,40,30,.28)}
body.x-mithai .door{background:#fbf3f4;box-shadow:inset 0 0 0 1px rgba(178,58,98,.35),0 12px 28px rgba(60,40,30,.25)}
body.x-mithai .k{letter-spacing:.24em;font-weight:600;color:var(--acc)}
body.x-mithai .nm{font-style:italic}
body.x-mithai .rule{background:linear-gradient(90deg,transparent,#d24a7a,transparent)}
body.x-mithai .btn.solid{background:#b23a62;border-color:#b23a62;color:#fff4f8}`,

  draw(api) {
    const R = rng(12);
    /* sweets, each drawn once at its size */
    const cup = s => { const [c, q] = canvas(s * 1.4, s * 1.4), o = s * .7; const gr = q.createRadialGradient(o - s * .2, o - s * .2, s * .1, o, o, s * .7);
      gr.addColorStop(0, '#fff1b8'); gr.addColorStop(.5, '#d9ab4a'); gr.addColorStop(1, '#8a6420'); q.fillStyle = gr; q.beginPath();
      for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = s * (.64 + (i % 2) * .05); q.lineTo(o + Math.cos(a) * r, o + Math.sin(a) * r); } q.fill();
      q.strokeStyle = 'rgba(90,60,10,.35)'; q.lineWidth = 1; for (let i = 0; i < 48; i += 2) { const a = i / 48 * TAU; q.beginPath(); q.moveTo(o + Math.cos(a) * s * .45, o + Math.sin(a) * s * .45); q.lineTo(o + Math.cos(a) * s * .66, o + Math.sin(a) * s * .66); q.stroke(); }
      q.fillStyle = 'rgba(80,50,10,.3)'; q.beginPath(); q.arc(o, o, s * .46, 0, TAU); q.fill(); return c; };
    const ladoo = s => { const [c, q] = canvas(s, s), o = s / 2, r = s * .42, rr = rng(Math.round(s)); const gr = q.createRadialGradient(o - r * .35, o - r * .4, r * .1, o, o, r);
      gr.addColorStop(0, '#ffd27a'); gr.addColorStop(.6, '#f0962a'); gr.addColorStop(1, '#a8501a'); q.fillStyle = gr; q.beginPath(); q.arc(o, o, r, 0, TAU); q.fill();
      for (let i = 0; i < 160; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * .95, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d; q.fillStyle = rr() < .5 ? 'rgba(255,230,150,.7)' : 'rgba(150,60,10,.5)'; q.beginPath(); q.arc(x, y, .6 + rr() * 1.2, 0, TAU); q.fill(); }
      for (let i = 0; i < 6; i++) { q.fillStyle = '#7fae4a'; q.beginPath(); q.ellipse(o + (rr() - .5) * r, o + (rr() - .5) * r, 2.2, 1.1, rr() * TAU, 0, TAU); q.fill(); } return c; };
    const katli = s => { const [c, q] = canvas(s, s), o = s / 2, r = s * .44, rr = rng(Math.round(s * 3)); q.beginPath(); q.moveTo(o, o - r); q.lineTo(o + r * .8, o); q.lineTo(o, o + r); q.lineTo(o - r * .8, o); q.closePath();
      const gr = q.createLinearGradient(o - r, o - r, o + r, o + r); gr.addColorStop(0, '#f4ede0'); gr.addColorStop(.5, '#d9d2c6'); gr.addColorStop(1, '#f6f2ea'); q.fillStyle = gr; q.fill(); q.save(); q.clip();
      for (let i = 0; i < 26; i++) { q.fillStyle = `rgba(255,255,255,${.3 + rr() * .5})`; q.beginPath(); q.moveTo(o + (rr() - .5) * s, o + (rr() - .5) * s); for (let k = 0; k < 4; k++) q.lineTo(o + (rr() - .5) * s, o + (rr() - .5) * s); q.fill(); } q.restore();
      q.strokeStyle = 'rgba(120,110,95,.45)'; q.lineWidth = 1; q.stroke(); return c; };
    const barfi = s => { const [c, q] = canvas(s, s), o = s / 2, r = s * .36, rr = rng(Math.round(s * 5)); const gr = q.createLinearGradient(0, o - r, 0, o + r); gr.addColorStop(0, '#d8e8b0'); gr.addColorStop(1, '#a8c47a');
      q.fillStyle = gr; q.beginPath(); q.roundRect(o - r, o - r, r * 2, r * 2, r * .18); q.fill(); for (let i = 0; i < 9; i++) { q.fillStyle = i % 2 ? '#5f8f2e' : '#8bbd4a'; q.beginPath(); q.ellipse(o + (rr() - .5) * r * 1.4, o + (rr() - .5) * r * 1.4, r * .16, r * .06, rr() * TAU, 0, TAU); q.fill(); }
      q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(o - r, o - r, r * 2, r * .3); return c; };
    const paper = () => cached(api, 'pp', () => paperTile('#a9cc8e', 22, .5, 256));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      /* the box: pistachio printed board with a pink-lined well */
      fillTile(g, paper(), 0, 0, W, H); g.save(); g.globalAlpha = .07; g.strokeStyle = '#2f5a1c'; g.lineWidth = 1.2; const st = 46;
      for (let y = 0; y < H + st; y += st) for (let x = (y / st % 2) * st / 2; x < W + st; x += st) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); } g.closePath(); g.stroke(); } g.restore();
      const m = Math.min(28, W * .03), well = { x: m, y: m, w: W - m * 2, h: H - m * 2 };
      g.save(); g.shadowColor = 'rgba(60,20,40,.35)'; g.shadowBlur = 18; g.fillStyle = '#f4b6c8'; g.beginPath(); g.roundRect(well.x, well.y, well.w, well.h, 12); g.fill(); g.restore();
      const lin = g.createLinearGradient(0, well.y, 0, well.y + 30); lin.addColorStop(0, 'rgba(120,30,60,.35)'); lin.addColorStop(1, 'rgba(120,30,60,0)'); g.fillStyle = lin; g.fillRect(well.x, well.y, well.w, 30);
      /* sweets in rows round the card */
      const s = Math.max(28, Math.min(50, Math.min(W, H) * .062)), step = s * 1.22, kinds = cached(api, 'sw' + Math.round(s), () => [ladoo(s), katli(s), barfi(s)]), cp = cached(api, 'cup' + Math.round(s), () => cup(s));
      let n = 0;
      for (let y = well.y + step * .6; y < well.y + well.h - s * .4; y += step) for (let x = well.x + step * .6; x < well.x + well.w - s * .4; x += step) {
        if (x > C.x - s * .7 && x < C.x + C.w + s * .7 && y > C.y - s * .7 && y < C.y + C.h + s * .7) continue; n++;
        const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1, k = (Math.floor(x / step) + Math.floor(y / step * 2)) % 3, jx = (h - .5) * s * .14, jy = ((h * 7) % 1 - .5) * s * .14, rot = (h - .5) * .9, sz = 1.02 + h * .14;
        g.save(); g.translate(x + jx, y + jy); g.rotate(rot * .3); g.drawImage(cp, -cp.width / 2, -cp.height / 2 + 2); g.rotate(rot); g.scale(sz, sz);
        g.shadowColor = 'rgba(80,40,10,.45)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.drawImage(kinds[k], -s / 2, -s / 2); g.restore(); }
      /* the lid: lifts, turns a little and slides away as the card opens; the ribbon goes first */
      const lift = smooth(0, 1, prog(api, u, 'card', .2, 3.2)), rib = smooth(0, 1, prog(api, u, 'card', 0, 1.6));
      if (lift < 1) { g.save(); const sc = 1 + lift * .12, dx = lift * W * .9, dy = -lift * H * .25; g.translate(W / 2 + dx, H / 2 + dy); g.rotate(lift * .25); g.scale(sc, sc); g.translate(-W / 2, -H / 2);
        g.shadowColor = `rgba(40,20,10,${.45 * (1 - lift * .4)})`; g.shadowBlur = 20 + lift * 60; g.shadowOffsetY = 8 + lift * 50; g.fillStyle = '#b9d4a4'; g.fillRect(-4, -4, W + 8, H + 8); g.shadowColor = 'transparent';
        fillTile(g, paper(), -4, -4, W + 8, H + 8); g.strokeStyle = 'rgba(178,58,98,.5)'; g.lineWidth = 3; g.strokeRect(m, m, W - m * 2, H - m * 2);
        if (rib < 1) { const rw = Math.max(26, W * .035), a = 1 - rib; g.globalAlpha = a; const rg = (x0, x1) => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, '#c23a6a'); q.addColorStop(.5, '#ff8ab4'); q.addColorStop(1, '#a42a58'); return q; };
          g.fillStyle = rg(W / 2 - rw / 2, W / 2 + rw / 2); g.fillRect(W / 2 - rw / 2 + rib * W * .3, 0, rw, H); g.save(); g.translate(0, H / 2); g.rotate(-Math.PI / 2); g.translate(-H / 2, -W / 2); g.fillStyle = rg(0, 0); g.restore();
          const rh = g.createLinearGradient(0, H / 2 - rw / 2, 0, H / 2 + rw / 2); rh.addColorStop(0, '#c23a6a'); rh.addColorStop(.5, '#ff8ab4'); rh.addColorStop(1, '#a42a58'); g.fillStyle = rh; g.fillRect(-rib * W * .3, H / 2 - rw / 2, W, rw);
          g.fillStyle = '#e0508a'; for (const sgn of [-1, 1]) { g.beginPath(); g.ellipse(W / 2 + sgn * rw * 1.1, H / 2, rw * 1.2, rw * .7, sgn * .3, 0, TAU); g.fill(); } g.fillStyle = '#ff9ac0'; g.beginPath(); g.arc(W / 2, H / 2, rw * .45, 0, TAU); g.fill(); g.globalAlpha = 1; }
        g.restore(); }
      glow(g, W * .3, H * .2, Math.max(W, H) * .6, '#fff6e0', .3, 'soft-light');
      motes(api, t, api.mobile ? 25 : 45, '#ffffff', 4, .35);
      vignette(api, .3, '40,30,20', .5); grain(api, .035, t);
    };
  }
};
