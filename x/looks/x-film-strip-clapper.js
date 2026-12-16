/* Film Strip & Clapper (Film Festival): an editor's light table in a dark cutting room. Lengths of 35mm print film lie
   across the glowing frosted glass, sprocket holes bright, little colour frames (sea at dusk, a lit street, desert,
   rain on a window, a field at noon) slowly drawn along as if through a viewer. A chalked clapperboard sits at the edge;
   on every new part of the invitation its striped stick claps shut and the scene number on the slate goes up.
   The card is a page of screenplay in Courier. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth, rr, glow } from '../lib.js';

const FRAMES = [
  (q, w, h) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2d3e74'); s.addColorStop(.5, '#e8876a'); s.addColorStop(.6, '#f5c88e'); s.addColorStop(.61, '#33476e'); s.addColorStop(1, '#1b2440'); q.fillStyle = s; q.fillRect(0, 0, w, h); q.fillStyle = '#ffe2b0'; q.beginPath(); q.arc(w * .6, h * .6, w * .1, Math.PI, 0); q.fill(); },
  (q, w, h, r) => { q.fillStyle = '#16110f'; q.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (.2 + r() * .5), g = q.createRadialGradient(x, y, 0, x, y, w * .12); g.addColorStop(0, ['#ffb347', '#ff6a4a', '#ffe07a'][i % 3]); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); } q.fillStyle = '#2a2220'; q.fillRect(0, h * .8, w, h * .2); },
  (q, w, h) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#8cc0e0'); s.addColorStop(.55, '#f3dcb0'); s.addColorStop(.56, '#d9a464'); s.addColorStop(1, '#a8743e'); q.fillStyle = s; q.fillRect(0, 0, w, h); q.fillStyle = '#c4884a'; q.beginPath(); q.moveTo(0, h * .7); q.quadraticCurveTo(w * .4, h * .45, w, h * .68); q.lineTo(w, h); q.lineTo(0, h); q.fill(); },
  (q, w, h, r) => { q.fillStyle = '#34475a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { q.strokeStyle = `rgba(200,220,240,${.2 + r() * .4})`; q.lineWidth = 1; const x = r() * w, y = r() * h; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 1, y + h * .1 * r()); q.stroke(); } const g = q.createRadialGradient(w * .7, h * .4, 0, w * .7, h * .4, w * .5); g.addColorStop(0, 'rgba(255,200,120,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#a9d2f0'); s.addColorStop(.5, '#eef3e2'); s.addColorStop(.51, '#86b04e'); s.addColorStop(1, '#3f6e26'); q.fillStyle = s; q.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { q.fillStyle = ['#f5d24a', '#fff', '#e8735a'][i % 3]; q.fillRect(r() * w, h * (.55 + r() * .45), 1.5, 1.5); } },
  (q, w, h, r) => { q.fillStyle = '#0a0d1e'; q.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { q.fillStyle = `rgba(255,255,255,${r()})`; q.fillRect(r() * w, r() * h * .7, 1, 1); } q.fillStyle = '#f2ecd8'; q.beginPath(); q.arc(w * .3, h * .3, w * .08, 0, TAU); q.fill(); q.fillStyle = '#05060c'; q.fillRect(0, h * .78, w, h * .22); }
];

export default {
  name: 'Film Strip & Clapper', theme: '#0d0d0f',
  fn: "'Courier Prime','Courier New',monospace", ft: "'Courier Prime','Courier New',monospace",
  vcol: ['#141418', '#0b0b0d', '#e8e4da'],
  demo: { groom: { name: 'Malabar Short Film Festival', short: 'MSFF', parents: 'by Al Noor Film Society' }, solo: true, event: { label: 'Film festival' },
    bismillah: false, arabic: false, ending: 'Roll credits.', blessing: { show: false },
    intro: { line1: 'Lights down, screens up', line2: 'You are invited to' }, closing: { english: 'Screenings are followed by a talk with the filmmakers.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Permanent+Marker&display=swap');
body.x-film-strip-clapper{--bg:#0d0d0f;--ink:#1b1b1b;--soft:#4f4c46;--name:#111111;--acc:#b3261e;--door:#fbfaf6;--seal:#1b1b1b;--seal2:#3a3a3a;--sealInk:#fbfaf6;--uiSoft:#e8e4da;
 --mk:linear-gradient(90deg,#1b1b1b,#444)}
body.x-film-strip-clapper #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(175deg,#ffffff,#f6f4ee);
 box-shadow:0 1px 0 #e2ded4,0 2px 0 #fbfaf6,0 3px 0 #dcd8ce,0 26px 50px rgba(0,0,0,.6)}
body.x-film-strip-clapper #card:after{content:"FADE IN:";position:absolute;left:10%;top:6%;font:700 13px/1 'Courier Prime',monospace;letter-spacing:.06em;color:#1b1b1b;pointer-events:none}
body.x-film-strip-clapper .sc{padding-top:13cqh}
body.x-film-strip-clapper .nm{font-weight:700;text-transform:uppercase;letter-spacing:.02em;line-height:1.12;font-size:calc(clamp(22px,7.4cqw,42px)*var(--fs,1))}
body.x-film-strip-clapper .amp{font-family:'Courier Prime',monospace;color:#b3261e}
body.x-film-strip-clapper .k{font-family:'Courier Prime',monospace;font-weight:700;letter-spacing:.12em;color:#1b1b1b;text-decoration:underline}
body.x-film-strip-clapper .day{font-family:'Courier Prime',monospace;font-weight:700;letter-spacing:-.04em}
body.x-film-strip-clapper .tm,body.x-film-strip-clapper .vn{font-family:'Courier Prime',monospace;font-weight:700;text-transform:uppercase;letter-spacing:.01em}
body.x-film-strip-clapper .l1,body.x-film-strip-clapper .par,body.x-film-strip-clapper .wd,body.x-film-strip-clapper .pl,body.x-film-strip-clapper .msg{font-style:normal}
body.x-film-strip-clapper .l1:before{content:"("}body.x-film-strip-clapper .l1:after{content:")"}
body.x-film-strip-clapper .en{font-family:'Courier Prime',monospace;font-style:normal;font-weight:700;text-transform:uppercase}
body.x-film-strip-clapper .rule{height:1px;background:#1b1b1b}
body.x-film-strip-clapper .orn{color:#b3261e}
body.x-film-strip-clapper .door{background:#fbfaf6}
body.x-film-strip-clapper #seal{font-family:'Courier Prime',monospace;font-weight:700}
body.x-film-strip-clapper .btn{background:#fbfaf6;color:#1b1b1b;border-color:rgba(0,0,0,.12)}body.x-film-strip-clapper .btn.solid{background:#b3261e;color:#fff;border-color:#b3261e}`,

  draw(api) {
    const ORDER = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'];
    /* the frosted glass of the light table, brightest in the middle */
    const table = () => cached(api, 'tbl', () => { const [w, h] = lowres(api, .4), n = noise(3);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 4, py / 4, 2), d = Math.hypot(x - .5, (y - .5) * h / w), k = Math.max(.55, 1 - d * .55) * (.97 + v * .05); return [238 * k, 242 * k, 246 * k]; }); });
    /* one length of film: black rebate, bright sprocket holes, frames */
    const strip = (L, fh, seed) => cached(api, 'st' + seed + ':' + Math.round(fh), () => { const fw = fh * 1.33, rb = fh * .2, hh = fh + rb * 2, n = Math.ceil(L / (fw + 4)) + FRAMES.length * 3, [c, g] = canvas(n * (fw + 4), hh), r = rng(seed);
      g.fillStyle = 'rgba(16,12,10,.93)'; g.fillRect(0, 0, c.width, hh);
      for (let i = 0; i < n; i++) { const x = i * (fw + 4) + 2, [fc, fq] = canvas(fw, fh); FRAMES[(i + seed) % FRAMES.length](fq, fw, fh, rng(seed * 31 + i));
        g.globalAlpha = .9; g.drawImage(fc, x, rb); g.globalAlpha = 1; }
      const hs = rb * .5, step = (fw + 4) / 4; for (let x = step / 2; x < c.width; x += step) { g.fillStyle = '#f4f6f8'; rr(g, x - hs * .35, rb * .25, hs * .7, hs, hs * .15); g.fill(); rr(g, x - hs * .35, hh - rb * .25 - hs, hs * .7, hs, hs * .15); g.fill(); }
      g.fillStyle = 'rgba(240,200,120,.55)'; g.font = `600 ${rb * .32}px 'Courier Prime',monospace`; for (let i = 0; i < n; i += 2) g.fillText(`${12 + i} ▸`, i * (fw + 4) + fw * .1, rb * .92);
      return { c, w: c.width, h: hh, period: (fw + 4) * FRAMES.length }; });
    const clap = (s) => cached(api, 'cl' + Math.round(s) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const w = s, h = s * .78, [c, g] = canvas(w, h);
      const sl = g.createLinearGradient(0, 0, w, h); sl.addColorStop(0, '#2a2a2c'); sl.addColorStop(1, '#151516'); g.fillStyle = sl; rr(g, 0, 0, w, h, s * .03); g.fill();
      g.strokeStyle = 'rgba(240,240,232,.7)'; g.lineWidth = Math.max(1, s * .008); const ln = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
      ln(0, h * .34, w, h * .34); ln(0, h * .62, w, h * .62); ln(w * .5, h * .34, w * .5, h * .62); ln(w * .5, h * .62, w * .5, h * .82); ln(0, h * .82, w, h * .82);
      g.fillStyle = 'rgba(240,240,232,.85)'; g.font = `700 ${s * .045}px 'Courier Prime',monospace`; g.fillText('PROD.', w * .04, h * .1); g.fillText('ROLL', w * .04, h * .41); g.fillText('SCENE', w * .54, h * .41); g.fillText('TAKE', w * .04, h * .69); g.fillText('DATE', w * .54, h * .69);
      g.font = `400 ${s * .085}px 'Permanent Marker',cursive`; g.fillText('FESTIVAL', w * .12, h * .25); g.fillText('A', w * .26, h * .56); g.fillText('1', w * .22, h * .78);
      return c; });
    const sticks = (g, s, ang) => { const w = s, th = s * .12; const draw = (y) => { g.save(); g.beginPath(); g.rect(0, y, w, th); g.clip(); g.fillStyle = '#f2f0ea'; g.fillRect(0, y, w, th);
      g.fillStyle = '#121214'; for (let x = -th; x < w + th; x += th * 1.6) { g.beginPath(); g.moveTo(x, y + th); g.lineTo(x + th * .8, y + th); g.lineTo(x + th * 1.6, y); g.lineTo(x + th * .8, y); g.fill(); } g.restore(); };
      draw(-th - 1); g.save(); g.translate(0, -th - 1); g.rotate(-ang); draw(-th); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || W < 600;
      g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, W, H);
      const m = mob ? 0 : Math.min(40, W * .03); g.drawImage(table(), m, m, W - m * 2, H - m * 2);
      /* the strips, drawn slowly along their length */
      const fh = mob ? 46 : Math.min(92, H * .11), on = smooth(0, 1, T.raw / 2.5);
      (mob ? [[-.12, .035, 1, 3], [.1, .965, -1, 7], [-.2, .5, 1, 11]] : [[-.32, .2, 1, 3], [.18, .82, -1, 7], [-.08, .5, 1, 11]]).forEach(([ang, fy, dir, seed], i) => { const S = strip(Math.hypot(W, H) * 1.4, fh, seed), off = ((raw * 22 + t * 4) * dir) % S.period;
        g.save(); g.translate(W / 2, H * fy); g.rotate(ang); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.globalAlpha = on;
        g.drawImage(S.c, -S.w / 2 - off - S.period, -S.h / 2); g.restore(); });
      /* the clapper: claps shut at the start of each part */
      const s = mob ? Math.min(130, W * .34) : Math.min(260, C.x * .78), cx0 = mob ? W - s - 14 : C.x * .5 - s / 2, cy0 = mob ? C.y - s * .78 * .52 : C.y + C.h - s * .78 - 10;
      let ang = .5, scene = 1; ORDER.forEach((k, i) => { const sg = api.seg(k); if (!sg) return; const d = raw - sg.a - .1; if (d < 0) return; scene = i + 1;
        ang = d < .35 ? .5 * (1 - smooth(0, 1, d / .35)) : d < .6 ? 0 : Math.min(.5, smooth(.6, 1.6, d) * .5); });
      g.save(); g.translate(cx0, cy0); g.rotate(mob ? .05 : -.06); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 10; g.drawImage(clap(s), 0, 0); g.shadowColor = 'transparent';
      g.fillStyle = 'rgba(240,240,232,.9)'; g.font = `400 ${s * .1}px 'Permanent Marker',cursive`; g.fillText(String(scene), s * .7, s * .78 * .57);
      sticks(g, s, ang); g.restore();
      if (ang < .03) glow(g, cx0 + s * .1, cy0, s * .5, '#ffffff', .12);
      vignette(api, .5, '0,0,0', .4); grain(api, .06, t);
    };
  }
};
