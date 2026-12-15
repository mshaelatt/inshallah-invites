/* Pewter Etch (Silver anniversary): a plate of brushed pewter. The years are etched into it as a great Roman numeral
   (XXV, or the number in the event's name) that bites in from left to right; the invitation lies over it on a sheet of
   vellum, so the numeral shows softly through. A band of light slides along the brushing, and an engraved double rule
   with corner flourishes frames the plate. */
import { TAU, rng, noise, fbm, field, cached, canvas, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const roman = n => { let s = ''; for (const [v, r] of [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { s += r; n -= v; } return s; };
export default {
  name: 'Pewter Etch', theme: '#8d9196',
  fn: "'Cinzel',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#55595e', '#8d9196', '#d6d9dc'],
  demo: { groom: { name: 'Yusuf Rahman', short: 'Yusuf', parents: ' ' }, bride: { name: 'Khadija Yusuf', short: 'Khadija', parents: ' ' }, event: { label: '25th Anniversary' },
    intro: { line1: 'By the grace of Almighty Allah', line2: 'Please join us to celebrate the silver anniversary of' }, closing: { english: 'Thank you for being part of our years together.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');
body.x-pewter-etch{--bg:#8d9196;--ink:#262a30;--soft:#4c525a;--name:#30353c;--acc:#5f6670;--door:#eeeee9;--seal:#6d737b;--seal2:#c9cdd2;--sealInk:#f4f4f1;--uiSoft:#262a30;
 --mk:linear-gradient(170deg,#4c525a,#c9cdd2 40%,#6d737b 60%,#e2e4e6)}
body.x-pewter-etch #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(175deg,rgba(250,250,246,.74),rgba(240,241,236,.68));
 -webkit-backdrop-filter:blur(2.5px) brightness(1.08);backdrop-filter:blur(2.5px) brightness(1.08);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),inset 0 0 40px rgba(255,255,255,.35),0 12px 30px rgba(20,22,26,.35),0 2px 4px rgba(20,22,26,.2)}
body.x-pewter-etch #card:after{content:"";position:absolute;inset:12px;border:1px solid rgba(76,82,90,.45);outline:1px solid rgba(76,82,90,.25);outline-offset:3px;pointer-events:none}
body.x-pewter-etch .nm{font-family:'Cinzel',serif;font-weight:600;letter-spacing:.06em;line-height:1.1;font-size:calc(clamp(28px,9.5cqw,54px)*var(--fs,1))}
body.x-pewter-etch .k{font-family:'Cinzel',serif;letter-spacing:.32em;color:var(--acc);font-size:calc(clamp(10px,2.5cqw,13px)*var(--fs,1))}
body.x-pewter-etch .day,body.x-pewter-etch .tm,body.x-pewter-etch .vn{font-family:'Cinzel',serif;font-weight:500;letter-spacing:.06em}
body.x-pewter-etch .rule{background:linear-gradient(90deg,transparent,#5f6670,transparent)}
body.x-pewter-etch .door{background:linear-gradient(175deg,#f4f4f0,#e6e7e2);box-shadow:inset 0 0 0 1px rgba(76,82,90,.4),0 12px 30px rgba(20,22,26,.35)}
body.x-pewter-etch .btn{background:rgba(244,244,240,.94);color:#262a30}body.x-pewter-etch .btn.solid{background:#3a3f46;border-color:#3a3f46;color:#f4f4f1}`,

  draw(api) {
    /* brushed metal: long horizontal streaks over a soft cloudiness, made once */
    const metal = () => cached(api, 'metal', () => { const w = Math.ceil(api.W / 2), h = Math.ceil(api.H / 2), n = noise(3), n2 = noise(8), r = rng(2), row = new Float32Array(h);
      for (let y = 0; y < h; y++) row[y] = r();
      return field(w, h, (x, y, px, py) => { const st = fbm(n, x * 3, py * .9, 3) * .55 + row[py] * .25 + fbm(n2, x * 1.5, y * 1.5, 3) * .35, k = .78 + st * .32; return [142 * k, 146 * k, 151 * k]; }); });
    const years = () => { const m = String(api.G('event.label', '')).match(/(\d{1,3})/); const n = m ? +m[1] : 25; return roman(n > 0 && n < 200 ? n : 25); };
    /* the numeral, etched: a recessed matte fill with a dark lip on the upper edge and a bright one below */
    const etch = () => cached(api, 'etch' + (document.fonts.check("12px 'Cinzel'") ? 'f' : ''), () => { const W = api.W, H = api.H, C = api.CR, txt = years(), [c, q] = canvas(W, H);
      let fs = Math.min(H * .78, C.h * 1.05); q.font = `600 ${fs}px 'Cinzel',Georgia,serif`; const mw = q.measureText(txt).width, lim = Math.max(C.w * 1.5, W * .92); if (mw > lim) fs *= lim / mw;
      q.font = `600 ${fs}px 'Cinzel',Georgia,serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; const x = C.x + C.w / 2, y = C.y + C.h / 2 + fs * .04;
      q.fillStyle = 'rgba(20,22,26,.55)'; q.fillText(txt, x, y - 2); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillText(txt, x, y + 2);
      const fl = q.createLinearGradient(0, y - fs / 2, 0, y + fs / 2); fl.addColorStop(0, '#6b7077'); fl.addColorStop(.5, '#80858c'); fl.addColorStop(1, '#6a6f76'); q.fillStyle = fl; q.fillText(txt, x, y);
      /* stipple inside the etched area, like acid-bitten metal */
      q.globalCompositeOperation = 'source-atop'; const r = rng(5); for (let i = 0; i < 5000; i++) { q.fillStyle = r() < .5 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.12)'; q.fillRect(r() * W, r() * H, 1, 1); }
      return { c, fs }; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      g.drawImage(metal(), 0, 0, W, H);
      /* the numeral bites in from left to right */
      const E = etch(), bite = smooth(0, 1, prog(api, u, 'card', .8, 4) * .4 + prog(api, u, 'open', 0, 5) * .6);
      if (bite > 0) { const x1 = -40 + (W + 80) * bite; g.save(); g.beginPath(); g.rect(0, 0, x1, H); g.clip(); g.drawImage(E.c, 0, 0); g.restore();
        if (bite < 1) { const fr = g.createLinearGradient(x1 - 50, 0, x1 + 4, 0); fr.addColorStop(0, 'rgba(255,255,255,0)'); fr.addColorStop(1, 'rgba(225,235,240,.3)'); g.fillStyle = fr; g.fillRect(x1 - 50, 0, 54, H); } }
      /* anisotropic highlight: horizontal brushing throws a vertical band of light that drifts slowly */
      const bx = W * (.5 + .55 * Math.sin(t * .09 + 1)), hb = g.createLinearGradient(bx - W * .22, 0, bx + W * .22, 0);
      hb.addColorStop(0, 'rgba(255,255,255,0)'); hb.addColorStop(.42, 'rgba(255,255,255,.16)'); hb.addColorStop(.5, 'rgba(255,255,255,.32)'); hb.addColorStop(.58, 'rgba(255,255,255,.16)'); hb.addColorStop(1, 'rgba(255,255,255,0)');
      g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = hb; g.fillRect(0, 0, W, H); g.restore();
      /* the engraved frame round the plate, cut in as the couple appear */
      const fr = smooth(0, 1, prog(api, u, 'couple', 0, 5)), m = Math.max(14, Math.min(W, H) * .035);
      if (fr > 0) { const L = (W + H) * 2; for (const [k, a] of [[0, .6], [7, .35]]) { const x0 = m + k, y0 = m + k, w = W - (m + k) * 2, h = H - (m + k) * 2;
          for (const [col, o] of [['rgba(30,32,36,' + a + ')', -.6], ['rgba(255,255,255,' + a * .8 + ')', .8]]) { g.save(); g.translate(o, o); g.strokeStyle = col; g.lineWidth = 1; g.setLineDash([L * fr, L]); g.strokeRect(x0, y0, w, h); g.restore(); } }
        /* corner flourishes: a small engraved laurel of four leaves and a dot */
        g.globalAlpha = fr; [[m, m, 0], [W - m, m, 1], [W - m, H - m, 2], [m, H - m, 3]].forEach(([x, y, q]) => { g.save(); g.translate(x, y); g.rotate(q * Math.PI / 2); for (let i = 0; i < 4; i++) { const a = .25 + i * .32, rr = m * 1.1 + i * m * .3;
            g.save(); g.translate(Math.cos(a) * rr * .9 + m * .6, Math.sin(a) * rr * .9 + m * .6); g.rotate(a + 1.3); g.beginPath(); g.ellipse(0, 0, m * .28, m * .1, 0, 0, TAU); g.strokeStyle = 'rgba(30,32,36,.5)'; g.lineWidth = 1; g.stroke(); g.restore(); }
          g.fillStyle = 'rgba(30,32,36,.5)'; g.beginPath(); g.arc(m * .7, m * .7, 2, 0, TAU); g.fill(); g.restore(); }); g.globalAlpha = 1; }
      /* tiny glints in the brushing */
      const r = rng(7); for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, f = Math.pow(Math.max(0, Math.sin(t * (.6 + r()) + i * 2.1)), 30); if (f > .05) glow(g, x, y, 10 + f * 14, '#ffffff', .5 * f); }
      vignette(api, .45, '20,22,26', .4); grain(api, .04, t);
    };
  }
};
