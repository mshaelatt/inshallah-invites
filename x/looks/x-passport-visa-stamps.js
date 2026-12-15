/* Passport & Visa Stamps (Destination wedding): an open passport in sea-glass green. The pages carry a fine guilloche
   security print; with each part of the invitation a rubber stamp comes down on the paper in its own ink (the date, the
   time, the venue, arrival and departure), slightly crooked, with the uneven coverage of a real stamp. */
import { TAU, rng, noise, fbm, field, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Passport & Visa Stamps', theme: '#8fbcb0',
  fn: "'Special Elite','Courier New',monospace", ft: "'Special Elite','Courier New',monospace",
  vcol: ['#3e6e66', '#8fbcb0', '#d8ece6'],
  demo: { event: { label: 'Destination Wedding' }, intro: { line2: 'Pack your bags for the wedding of' }, closing: { english: 'Travel with us, celebrate with us, and bless us with your du’as.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Special+Elite&family=Cormorant+Garamond:ital,wght@0,600;1,500&display=swap');
body.x-passport-visa-stamps{--bg:#8fbcb0;--ink:#1f3a37;--soft:#4a6862;--name:#17423c;--acc:#b0403a;--door:#f4f1e6;--seal:#2f5d8a;--seal2:#4f84b8;--sealInk:#f4f1e6;--uiSoft:#1f3a37;
 --mk:linear-gradient(160deg,#17423c,#3e7a70 45%,#17423c 70%,#5c9a8e)}
body.x-passport-visa-stamps #card:before{content:"";position:absolute;inset:0;border-radius:3px 10px 10px 3px;
 background:${grainCSS(.12, 1.2)},repeating-radial-gradient(circle at 50% 40%,rgba(80,150,135,.07) 0 1px,transparent 1px 7px),repeating-linear-gradient(60deg,rgba(80,150,135,.05) 0 1px,transparent 1px 9px),linear-gradient(170deg,#f6f4ea,#ece9da);
 box-shadow:inset 14px 0 18px -12px rgba(40,60,55,.35),0 18px 36px rgba(20,40,36,.35),0 2px 0 #dcd8c6,0 4px 0 #ebe8da,0 6px 0 #dcd8c6}
body.x-passport-visa-stamps #card:after{content:"";position:absolute;left:8%;right:8%;bottom:5%;height:7%;pointer-events:none;
 background:repeating-linear-gradient(90deg,rgba(31,58,55,.28) 0 7px,transparent 7px 10px) top/100% 2px no-repeat,repeating-linear-gradient(90deg,rgba(31,58,55,.28) 0 7px,transparent 7px 10px) bottom/100% 2px no-repeat}
body.x-passport-visa-stamps .nm{font-family:'Cormorant Garamond',serif;font-weight:600;line-height:1.05}
body.x-passport-visa-stamps .amp{font-family:'Cormorant Garamond',serif;font-style:italic}
body.x-passport-visa-stamps .k{letter-spacing:.24em;color:var(--acc);font-size:calc(clamp(10px,2.6cqw,13px)*var(--fs,1))}
body.x-passport-visa-stamps .day,body.x-passport-visa-stamps .tm,body.x-passport-visa-stamps .vn{font-family:'Special Elite',monospace;font-weight:400}
body.x-passport-visa-stamps .rule{background:repeating-linear-gradient(90deg,#b0403a 0 5px,transparent 5px 9px);height:1.5px}
body.x-passport-visa-stamps .door{background:${grainCSS(.12, 1.2)},#f4f1e6;box-shadow:0 14px 30px rgba(20,40,36,.3)}
body.x-passport-visa-stamps .btn{background:rgba(244,241,230,.95);color:#1f3a37}body.x-passport-visa-stamps .btn.solid{background:#17423c;border-color:#17423c;color:#f4f1e6}`,

  draw(api) {
    const up = s => String(s || '').toUpperCase();
    /* the passport paper: pale sea-glass with a guilloche rosette and wave lines, printed once for the screen */
    const page = () => cached(api, 'page', () => { const W = api.W, H = api.H, C = api.CR, [c, q] = canvas(W, H); fillTile(q, paperTile('#e6efe9', 23, .5, 320), 0, 0, W, H);
      q.strokeStyle = 'rgba(70,140,125,.16)'; q.lineWidth = .8;
      for (let k = 0; k < 26; k++) { q.beginPath(); for (let x = 0; x <= W; x += 4) { const y = H * (k / 25) + Math.sin(x * .012 + k * .5) * 14 + Math.sin(x * .031 + k) * 5; x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); }
      const ros = (x, y, R) => { q.strokeStyle = 'rgba(60,130,118,.2)'; for (let j = 0; j < 14; j++) { q.beginPath(); for (let i = 0; i <= 720; i++) { const a = i / 720 * TAU, r = R * (.62 + .28 * Math.cos(a * 9 + j * .45) + .1 * Math.cos(a * 27)); i ? q.lineTo(x + Math.cos(a + j * .02) * r, y + Math.sin(a + j * .02) * r) : q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } q.stroke(); } };
      const R = Math.min(W, H) * .32; ros(C.x > 240 ? C.x * .5 : W * .5, C.x > 240 ? H * .5 : C.y * .5, Math.min(R, C.x > 240 ? C.x * .42 : C.y * .48 + 30));
      if (C.x > 240) ros(C.x + C.w + (W - C.x - C.w) * .5, H * .5, Math.min(R, (W - C.x - C.w) * .42));
      return c; });
    /* the cover's sea-glass leather showing round the edge of the pages */
    const leather = () => cached(api, 'lea', () => { const n = noise(5); return field(256, 256, (x, y) => { const v = fbm(n, x * 24, y * 24, 3), k = .82 + v * .3; return [88 * k, 150 * k, 136 * k]; }); });
    /* one stamp, drawn in ink then eaten away by the paper's tooth */
    const stamp = (i, kind, lines, col, s) => cached(api, 'st' + i + ':' + Math.round(s) + (document.fonts.check("12px 'Special Elite'") ? 'f' : ''), () => { const w = s * (kind === 'rect' ? 1.6 : 1.25), h = s * (kind === 'rect' ? .95 : kind === 'oval' ? .9 : 1.25), [c, q] = canvas(w + 20, h + 20), x = c.width / 2, y = c.height / 2;
      q.strokeStyle = col; q.fillStyle = col; q.textAlign = 'center'; q.textBaseline = 'middle'; const ft = q.fillText.bind(q); q.fillText = (l, xx, yy) => { const m = q.measureText(l).width, lim = w * (kind === 'circle' ? .66 : .78); q.save(); if (m > lim) { q.translate(xx, yy); q.scale(lim / m, 1); ft(l, 0, 0); } else ft(l, xx, yy); q.restore(); };
      if (kind === 'circle') { q.lineWidth = s * .035; q.beginPath(); q.arc(x, y, h / 2 - 2, 0, TAU); q.stroke(); q.lineWidth = s * .015; q.beginPath(); q.arc(x, y, h / 2 - s * .09, 0, TAU); q.stroke();
        q.fillRect(x - w * .32, y - h * .08, w * .64, s * .012); q.fillRect(x - w * .32, y + h * .08, w * .64, s * .012);
        q.font = `${s * .1}px 'Special Elite',monospace`; lines.forEach((l, k) => q.fillText(l, x, y + (k - (lines.length - 1) / 2) * s * .19 * (k === 1 ? 1 : 1.05))); }
      else if (kind === 'oval') { q.lineWidth = s * .03; q.beginPath(); q.ellipse(x, y, w / 2 - 2, h / 2 - 2, 0, 0, TAU); q.stroke(); q.lineWidth = s * .012; q.beginPath(); q.ellipse(x, y, w / 2 - s * .07, h / 2 - s * .07, 0, 0, TAU); q.stroke();
        q.font = `${s * .11}px 'Special Elite',monospace`; lines.forEach((l, k) => q.fillText(l, x, y + (k - (lines.length - 1) / 2) * s * .17)); }
      else { q.lineWidth = s * .03; q.beginPath(); q.roundRect(x - w / 2 + 2, y - h / 2 + 2, w - 4, h - 4, s * .08); q.stroke(); q.lineWidth = s * .012; q.beginPath(); q.roundRect(x - w / 2 + s * .07, y - h / 2 + s * .07, w - s * .14, h - s * .14, s * .04); q.stroke();
        q.font = `${s * .12}px 'Special Elite',monospace`; lines.forEach((l, k) => q.fillText(l, x, y + (k - (lines.length - 1) / 2) * s * .18)); }
      /* uneven ink: a noise mask with pale patches and a heavier edge on one side */
      const n = noise(i * 7 + 3), r = rng(i), m = field(c.width >> 1, c.height >> 1, (u, v) => { const k = fbm(n, u * 6, v * 6, 4) * .7 + .2 + u * .08 + r() * .2; return [0, 0, 0, 255 * smooth(.3, .52, k)]; });
      q.globalCompositeOperation = 'destination-in'; q.drawImage(m, 0, 0, c.width, c.height); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, EV = api.EV(), G = api.G;
      /* leather edge, then the pages a little in from it, and the spine down the middle of the spread */
      fillTile(g, leather(), 0, 0, W, H); const e = Math.max(10, Math.min(W, H) * .025);
      g.save(); g.shadowColor = 'rgba(20,40,36,.45)'; g.shadowBlur = 14; g.drawImage(page(), e, e, W - e * 2, H - e * 2, e, e, W - e * 2, H - e * 2); g.restore();
      for (let k = 1; k <= 3; k++) { g.strokeStyle = `rgba(150,170,160,${.35 / k})`; g.strokeRect(e - k * 1.5, e - k * 1.5, W - e * 2 + k * 3, H - e * 2 + k * 3); }
      if (C.x > 240) { const sx = C.x - 10, sp = g.createLinearGradient(sx - 40, 0, sx + 30, 0); sp.addColorStop(0, 'rgba(40,60,55,0)'); sp.addColorStop(.6, 'rgba(40,60,55,.28)'); sp.addColorStop(.75, 'rgba(255,255,255,.2)'); sp.addColorStop(1, 'rgba(40,60,55,0)'); g.fillStyle = sp; g.fillRect(sx - 40, e, 70, H - e * 2); }
      /* the stamps */
      const place = up(G('venue.place', '') || G('venue.name', 'Venue')).slice(0, 26), dd = `${String(EV.D).padStart(2, '0')} ${up(EV.month).slice(0, 3)} ${EV.Y}`, ev = up(G('event.label', 'Wedding')).slice(0, 26);
      const S = [
        ['open', 'circle', ['ARRIVED', dd, '★ ★ ★'], '#2f5d8a'], ['couple', 'rect', ['ADMIT TWO', ev], '#b0403a'], ['date', 'oval', ['SAVE THE DATE', dd], '#6a3f8a'],
        ['time', 'circle', ['ENTRY', EV.ap(EV.S), 'APPROVED'], '#2f7a52'], ['venue', 'rect', ['DESTINATION', place], '#2f5d8a'], ['verse', 'oval', ['WELCOME', 'WITH LOVE'], '#b0403a'], ['end', 'circle', ['DEPARTED', 'HAPPILY', 'EVER AFTER'], '#6a3f8a']];
      const s0 = Math.max(70, Math.min(150, Math.min(W, H) * .17)), wide = C.x > s0 * 1.2;
      /* spots round the card: down the left page and the right margin when wide, above and below it on a phone */
      const rx = W - (W - C.x - C.w) * .5, spots = wide ? [[C.x * .5, H * .15], [rx, H * .2], [C.x * .46, H * .4], [rx * 1.01, H * .48], [C.x * .54, H * .65], [rx * .99, H * .77], [C.x * .48, H * .88]]
        : [[W * .17, C.y * .5], [W * .83, C.y * .55], [W * .2, (C.y + C.h + H) / 2], [W * .8, (C.y + C.h + H) / 2], [W * .5, C.y * .45], [W * .5, (C.y + C.h + H) / 2], [W * .34, C.y * .6]];
      const sc = wide ? 1 : Math.max(.55, Math.min(1, Math.min(C.y, H - C.y - C.h) / (s0 * 1.05)));
      S.forEach(([k, kind, lines, col], i) => { const sg = api.seg(k); if (!sg) return; const d = raw - sg.a - .4; if (d <= 0) return;
        const im = stamp(i, kind, lines, col, s0 * sc), [x, y] = spots[i], r = rng(i * 13 + 5), rot = (r() - .5) * .5, down = Math.min(1, d / .22), z = 1 + (1 - down) * .35;
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); g.globalAlpha = down * (.82 + r() * .12); g.globalCompositeOperation = 'multiply'; g.drawImage(im, -im.width / 2, -im.height / 2); g.restore();
        /* the thud: a small shiver of the paper's light as it lands */
        if (d < .5) glow(g, x, y, s0 * sc, '#ffffff', .25 * (1 - d * 2), 'soft-light'); });
      glow(g, W * .3, H * .15, Math.max(W, H) * .7, '#fff7e0', .25, 'soft-light');
      vignette(api, .35, '20,40,36', .45); grain(api, .045, t);
    };
  }
};
