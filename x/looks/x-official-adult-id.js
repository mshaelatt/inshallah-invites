/* Official Adult ID (18th birthday): a laminated mint ID card on a woven lanyard, lying on a cleft slate desk under
   a cool lamp. The card has a guilloche security print and a hologram that glints as the light moves; beside it an
   "Application for Adulthood" form is filled in and, at the venue, stamped APPROVED in red ink. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const GRAT = { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' };
/* guilloche: interlaced rosette lines as an SVG background */
const GUI = (() => { let d = ''; for (let k = 0; k < 18; k++) { let p = ''; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, r = 118 + 16 * Math.sin(a * 12 + k * .26); p += (i ? 'L' : 'M') + (160 + Math.cos(a) * r * (1 - k * .03)).toFixed(1) + ' ' + (160 + Math.sin(a) * r * (1 - k * .03)).toFixed(1); } d += p + 'Z'; }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><path d='${d}' fill='none' stroke='%23589c86' stroke-width='.5' opacity='.28'/></svg>`).replace(/%2523/g, '%23')}")`; })();

export default {
  name: 'Official Adult ID', theme: '#2f3a42',
  fn: "'Archivo Black','Arial Black',sans-serif", ft: "'IBM Plex Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#232c33', '#3a4750', '#9fd9c4'],
  demo: { groom: { name: 'Yahya Zayd', short: 'Yahya', parents: 'turns 18' }, solo: true, event: { label: '18th Birthday' },
    intro: { line1: 'Alhamdulillah for another year', line2: 'Join us to celebrate the birthday of' }, closing: { english: 'Your company is the best gift.' }, blessing: GRAT },
  css: `@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=IBM+Plex+Sans:ital,wght@0,400;0,600;1,400&family=IBM+Plex+Mono:wght@500&family=Caveat:wght@500&display=swap');
body.x-official-adult-id{--bg:#2f3a42;--ink:#1f2b30;--soft:#43575a;--name:#1f2b30;--acc:#2f7f68;--door:#d8f1e6;--seal:#2f7f68;--seal2:#6fc4a8;--sealInk:#eafaf3;--uiSoft:#e6f2ee;
 --mk:linear-gradient(120deg,#2f7f68,#5fb79a 40%,#2f3a42 75%,#2f7f68)}
body.x-official-adult-id #card{filter:drop-shadow(0 22px 34px rgba(0,0,0,.5)) drop-shadow(0 3px 5px rgba(0,0,0,.35))}
body.x-official-adult-id #card:before{content:"";position:absolute;inset:0;border-radius:22px;background:${GUI} 50% 40%/120% auto no-repeat,repeating-linear-gradient(115deg,rgba(47,127,104,.05) 0 2px,transparent 2px 7px),linear-gradient(165deg,#e6f7ef,#cdeedf 55%,#bfe6d5);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),inset 0 0 0 8px rgba(47,58,66,.0)}
body.x-official-adult-id #card:after{content:"LICENSED TO ADULT  ·  CLASS 18";position:absolute;left:0;right:0;top:0;height:34px;border-radius:22px 22px 0 0;pointer-events:none;
 background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 45%,rgba(200,170,255,.35) 50%,rgba(150,255,220,.35) 55%,transparent 70%) 0 0/300% 100%,#2f3a42;color:#bff0dd;font:500 10px/34px 'IBM Plex Mono',monospace;letter-spacing:.3em;text-align:center;animation:xoidH 6s ease-in-out infinite}
@keyframes xoidH{0%,100%{background-position:100% 0,0 0}50%{background-position:0 0,0 0}}
body.x-official-adult-id .sc{padding-top:calc(9cqh + 20px)}
body.x-official-adult-id .nm{font-family:'Archivo Black',sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:.01em;line-height:1;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-official-adult-id .amp{color:var(--acc)}
body.x-official-adult-id .k{font-family:'IBM Plex Mono',monospace;font-weight:500;letter-spacing:.24em;color:#2f7f68}
body.x-official-adult-id .day,body.x-official-adult-id .tm,body.x-official-adult-id .vn{font-family:'Archivo Black',sans-serif;font-weight:400}
body.x-official-adult-id .rule{height:2px;background:repeating-linear-gradient(90deg,#2f7f68 0 6px,transparent 6px 10px)}
body.x-official-adult-id .door{background:linear-gradient(165deg,#e6f7ef,#c6ead9)}
body.x-official-adult-id .door.l{border-radius:22px 0 0 22px}body.x-official-adult-id .door.r{border-radius:0 22px 22px 0}
body.x-official-adult-id .btn{background:rgba(230,247,239,.95);color:#1f2b30}body.x-official-adult-id .btn.solid{background:#2f7f68;border-color:#2f7f68;color:#eafaf3}`,

  draw(api) {
    let F = 0; Promise.all(["500 14px 'IBM Plex Mono'", "20px 'Archivo Black'", "500 20px 'Caveat'", "600 14px 'IBM Plex Sans'"].map(f => document.fonts.load(f))).then(() => { F = 1; }, () => {});
    /* cleft slate: layered, with fine split lines and a cool sheen */
    const slate = () => cached(api, 'slate', () => { const [w, h] = lowres(api, .5), n = noise(14), n2 = noise(3); return field(w, h, (x, y) => { const a = fbm(n, x * 3, y * 3, 5), s = fbm(n2, x * 2 + a * 2, y * 30, 3), ln = Math.pow(1 - Math.abs(Math.sin((y * 18 + a * 3) * Math.PI)), 30) * .5, k = .8 + a * .3 + (s - .5) * .25 - ln * .2;
      return [52 * k, 62 * k, 70 * k]; }); });
    /* the woven lanyard tile with its repeated text */
    const strap = w => cached(api, 'strap' + Math.round(w) + F, () => { const L = 360, [c, q] = canvas(w, L); q.fillStyle = '#7fcfb3'; q.fillRect(0, 0, w, L); q.fillStyle = 'rgba(30,70,60,.12)'; for (let y = 0; y < L; y += 2) q.fillRect(0, y, w, 1);
      q.fillStyle = 'rgba(255,255,255,.16)'; q.fillRect(0, 0, 1.5, L); q.fillRect(w - 1.5, 0, 1.5, L); q.save(); q.translate(w / 2, 0); q.rotate(Math.PI / 2); q.fillStyle = '#1f3a34'; q.font = `500 ${Math.round(w * .38)}px 'IBM Plex Mono',monospace`; q.textBaseline = 'middle';
      q.fillText('ADULT · 18 · ADULT · 18 · ADULT · 18 ·', 4, 0); q.restore(); return c; });
    /* the form: white bond paper with ruled fields; the fields fill in as the invitation goes on */
    const form = (w, h) => cached(api, 'form' + Math.round(w) + F, () => { const [c, q] = canvas(w, h); q.fillStyle = '#f6f6f2'; q.fillRect(0, 0, w, h); q.fillStyle = '#1f2b30'; q.font = `600 ${Math.round(w * .052)}px 'IBM Plex Sans',sans-serif`; q.fillText('APPLICATION FOR ADULTHOOD', w * .08, h * .08);
      q.font = `500 ${Math.round(w * .034)}px 'IBM Plex Mono',monospace`; q.fillStyle = '#5a6a6e'; q.fillText('FORM 18-A  ·  PLEASE PRINT CLEARLY', w * .08, h * .12);
      ['Full name', 'Date of birth', 'Years completed', 'Cake preference', 'Party attended', 'Signature'].forEach((l, i) => { const y = h * (.22 + i * .12); q.fillStyle = '#5a6a6e'; q.fillText(l.toUpperCase(), w * .08, y); q.fillStyle = 'rgba(31,43,48,.35)'; q.fillRect(w * .08, y + h * .045, w * .84, 1); q.strokeStyle = 'rgba(31,43,48,.3)'; q.strokeRect(w * .82, y - h * .03, h * .03, h * .03); });
      return c; });
    const ink = (q, s, x, y, w) => { q.save(); q.fillStyle = '#21409a'; q.font = `${Math.round(w * .065)}px 'Caveat','Segoe Print',cursive`; q.fillText(s, x, y); q.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 160;
      g.drawImage(slate(), 0, 0, W, H);
      glow(g, W * .5, H * .2, Math.max(W, H) * .65, '#d8f4ff', .16, 'soft-light'); glow(g, W * .5, H * .1, Math.max(W, H) * .4, '#e8fbff', .08);
      /* the form slides out from under the card */
      const fp = smooth(0, 1, prog(api, u, 'invite', .2, 2)), fw = wide ? Math.min(side * 1.3, 380) : C.w * .9, fh = fw * 1.3;
      if (fp > 0) { const F2 = form(fw, fh), x = wide ? C.x - fw * .6 * fp - fw * .1 : C.x + C.w * .05, y = wide ? C.y + C.h * .25 : C.y + C.h - fh * .55 + (H - C.y - C.h) * fp * .7, rot = wide ? -.08 : .04;
        g.save(); g.translate(x + fw / 2, y + fh / 2); g.rotate(rot); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.drawImage(F2, -fw / 2, -fh / 2); g.shadowColor = 'transparent';
        const fills = [['couple', (api.G('groom.name', '') || '').slice(0, 22)], ['date', (api.G('event.date', '') || '').replace(/-/g, ' / ')], ['time', 'Eighteen'], ['venue', 'Yes, please'], ['venue', 'See you there'], ['verse', '✓']];
        fills.forEach(([k, s], i) => { const a = smooth(0, .6, prog(api, u, k, .4 + i * .15, 1)); if (a <= 0) return; g.globalAlpha = a; ink(g, s, -fw / 2 + fw * .1, -fh / 2 + fh * (.22 + i * .12) + fh * .038, fw); g.globalAlpha = 1; });
        /* the stamp: pressed down at the venue, with a little uneven ink */
        const sp = prog(api, u, 'venue', 1, .4); if (sp > 0) { const sc = 1 + (1 - sp) * .4; g.save(); g.translate(-fw * .06, fh * .14); g.rotate(-.22); g.scale(sc, sc); g.globalAlpha = sp * .85; g.strokeStyle = '#c0262d'; g.lineWidth = fw * .018; rr(g, -fw * .3, -fw * .09, fw * .6, fw * .18, fw * .03); g.stroke();
          g.fillStyle = '#c0262d'; g.font = `${Math.round(fw * .1)}px 'Archivo Black',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('APPROVED', 0, fw * .005); g.globalCompositeOperation = 'destination-out'; const r = rng(9); for (let i = 0; i < 70; i++) { g.globalAlpha = .5; g.beginPath(); g.arc((r() - .5) * fw * .6, (r() - .5) * fw * .18, r() * 2.2, 0, TAU); g.fill(); } g.restore(); }
        g.restore(); }
      /* the lanyard: two straps from the top meeting at a metal clip just above the card */
      const lw = wide ? 30 : 22, cx = C.x + C.w / 2, cy = C.y + 6, sw = Math.sin(t * .6) * 3, S = strap(lw);
      for (const dx of [-1, 1]) { const x0 = cx + dx * Math.min(W * .3, C.w * .55) + sw, ang = Math.atan2(cx + dx * lw * .6 - x0, cy - 12), len = Math.hypot(cx + dx * lw * .6 - x0, cy - 12) + 20;
        g.save(); g.translate(x0, -20); g.rotate(-ang); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 8; g.shadowOffsetX = 4; for (let y = 0; y < len; y += 360) g.drawImage(S, -lw / 2, y, lw, Math.min(360, len - y)); g.restore(); }
      const mg = g.createLinearGradient(cx - 18, 0, cx + 18, 0); mg.addColorStop(0, '#6e767c'); mg.addColorStop(.4, '#f2f4f5'); mg.addColorStop(.6, '#9aa2a8'); mg.addColorStop(1, '#5c6368'); g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = mg; rr(g, cx - 16, cy - 34, 32, 26, 6); g.fill(); g.restore();
      g.strokeStyle = '#d8dde0'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy - 6, 7, Math.PI, 0); g.stroke();
      /* a hologram seal sticker beside the card that catches the light */
      if (wide) { const hx = C.x + C.w + side * .5, hy = C.y + C.h * .22, hr = Math.min(side * .25, 60), hp = smooth(0, 1, prog(api, u, 'date', .3, 1.2)); if (hp > 0) { g.save(); g.globalAlpha = hp; g.translate(hx, hy); g.rotate(t * .1);
        const hg = g.createConicGradient ? g.createConicGradient(t * .6, 0, 0) : null; if (hg) { ['#c9b6ff', '#9ff0d8', '#fff2a8', '#ffb6e0', '#a8d8ff', '#c9b6ff'].forEach((c2, i) => hg.addColorStop(i / 5, c2)); g.fillStyle = hg; } else g.fillStyle = '#c9e8ff';
        g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 8; g.shadowOffsetY = 3; g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? hr * .9 : hr; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = 'rgba(31,58,52,.75)'; g.font = `${Math.round(hr * .7)}px 'Archivo Black',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(-t * .1); g.fillText('18', 0, hr * .04); g.font = `500 ${Math.round(hr * .15)}px 'IBM Plex Mono',monospace`; g.fillText('CERTIFIED', 0, hr * .48); g.restore(); } }
      vignette(api, .45, '8,12,16', .4); grain(api, .05, t);
    };
  }
};
