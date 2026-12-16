/* Delegate Placard (Model UN): an old printed world map in pale blue and cream, latitude and longitude lines curving
   across it, laid under glass on the chair's table. The card is the conference's own placard in diplomatic blue.
   Along the front of the table the delegates' white tent placards are set down one by one as the invitation goes on
   (Brazil, Japan, Kenya, France, India, Canada, Egypt, Norway), and at the ending every placard is raised on end,
   as delegates do to ask for the floor. A slow light moves over the glass. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth, wood } from '../lib.js';

const NATIONS = ['BRAZIL', 'JAPAN', 'KENYA', 'FRANCE', 'INDIA', 'CANADA', 'EGYPT', 'NORWAY', 'MEXICO', 'OMAN', 'PERU', 'GHANA'];

export default {
  name: 'Delegate Placard', theme: '#1c3f74',
  fn: "'Libre Baskerville','Baskerville',Georgia,serif", ft: "'Libre Franklin','Helvetica Neue',Arial,sans-serif",
  vcol: ['#1c3f74', '#122a50', '#e9e1cb'],
  demo: { groom: { name: 'Al Noor Model United Nations', short: 'ANMUN 2027', parents: 'hosted by Al Noor Public School' }, solo: true, event: { label: 'Model UN' },
    bismillah: false, arabic: false, ending: 'The floor is yours.', blessing: { show: false },
    intro: { line1: 'Diplomacy begins here', line2: 'Delegates are invited to' }, closing: { english: 'Formal dress. Position papers are due a week before.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Libre+Franklin:wght@400;500;600;700&display=swap');
body.x-delegate-placard{--bg:#1c3f74;--ink:#ffffff;--soft:#c9d6ea;--name:#ffffff;--acc:#e3c77a;--door:#1c3f74;--seal:#e9e1cb;--seal2:#ffffff;--sealInk:#1c3f74;--uiSoft:#ffffff;
 --mk:linear-gradient(90deg,#e3c77a,#fff2c8 50%,#e3c77a)}
body.x-delegate-placard #card:before{content:"";position:absolute;inset:0;border-radius:3px;
 background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0) 30%,rgba(0,0,0,.12)),repeating-linear-gradient(0deg,rgba(255,255,255,.012) 0 1px,transparent 1px 3px),#1c3f74;
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 2px 4px rgba(0,10,30,.35),0 24px 48px rgba(0,10,30,.4)}
body.x-delegate-placard #card:after{content:"";position:absolute;inset:16px;border:1px solid rgba(255,255,255,.55);pointer-events:none}
body.x-delegate-placard .nm{font-weight:700;line-height:1.12;letter-spacing:.01em;font-size:calc(clamp(26px,8.6cqw,50px)*var(--fs,1))}
body.x-delegate-placard .amp{font-family:'Libre Baskerville',serif;font-style:italic;color:#e3c77a}
body.x-delegate-placard .k{font-family:'Libre Franklin',sans-serif;font-weight:700;letter-spacing:.34em;color:#e3c77a}
body.x-delegate-placard .day{font-family:'Libre Baskerville',serif;font-weight:400}
body.x-delegate-placard .tm,body.x-delegate-placard .vn{font-family:'Libre Baskerville',serif;font-weight:400}
body.x-delegate-placard .mon{font-family:'Libre Franklin',sans-serif;font-weight:600}
body.x-delegate-placard .l1,body.x-delegate-placard .par,body.x-delegate-placard .wd,body.x-delegate-placard .pl,body.x-delegate-placard .en,body.x-delegate-placard .msg{font-family:'Libre Baskerville',serif}
body.x-delegate-placard .rule{height:1px;background:#e3c77a}
body.x-delegate-placard .orn{color:#e3c77a}
body.x-delegate-placard .door{background:#1c3f74;box-shadow:inset 0 0 0 1px rgba(255,255,255,.15)}
body.x-delegate-placard #seal{font-family:'Libre Baskerville',serif;font-weight:700}
body.x-delegate-placard #cardHint{color:#c9d6ea}
body.x-delegate-placard .btn{background:#fff;color:#1c3f74;border-color:rgba(0,0,0,.12)}body.x-delegate-placard .btn.solid{background:#e3c77a;color:#10264a;border-color:#e3c77a}`,

  draw(api) {
    /* the printed map: sea in pale blue with a fine print screen, land in cream with a darker coast, the graticule */
    const map = () => cached(api, 'map', () => { const [w, h] = lowres(api, .8), n = noise(61), m = noise(8), asp = h / w;
      const c = field(w, h, (x, y) => { const v = fbm(n, x * 1.7 + 3, y * 1.7 * asp + 1, 6), lat = Math.abs(y - .5) * 2, land = v - .525 + lat * lat * .03, p = (fbm(m, x * 90, y * 90 * asp, 2) - .5) * .05;
        const L = smooth(-.0012, .0012, land), coast = Math.exp(-Math.pow(land / .0022, 2)), sh = Math.max(0, 1 + land * 18);
        const sea = [(196 - sh * 26) * (1 + p), (214 - sh * 12) * (1 + p), (226 - sh * 2) * (1 + p)], k = .97 + p - Math.min(.07, Math.max(0, land) * .35), ld = [238 * k, 228 * k, 202 * k];
        return [0, 1, 2].map(i => (sea[i] * (1 - L) + ld[i] * L) * (1 - coast * .55) + [96, 84, 66][i] * coast * .55); });
      const g = c.getContext('2d'); g.strokeStyle = 'rgba(40,70,110,.32)'; g.lineWidth = .6;
      for (let la = -75; la <= 75; la += 15) { g.beginPath(); for (let i = 0; i <= 60; i++) { const lo = -180 + i * 6, X = w / 2 + lo / 180 * w * .55 * Math.cos(la * Math.PI / 180 * .55), Y = h / 2 - la / 90 * h * .52; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
      for (let lo = -180; lo <= 180; lo += 20) { g.beginPath(); for (let i = 0; i <= 40; i++) { const la = -90 + i * 4.5, X = w / 2 + lo / 180 * w * .55 * Math.cos(la * Math.PI / 180 * .55), Y = h / 2 - la / 90 * h * .52; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); }
      g.strokeStyle = 'rgba(160,40,40,.35)'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
      g.fillStyle = 'rgba(40,70,110,.55)'; g.font = `500 ${Math.max(6, w * .007)}px 'Libre Franklin',sans-serif`;
      for (let la = -60; la <= 60; la += 30) if (la) g.fillText(Math.abs(la) + '°' + (la > 0 ? 'N' : 'S'), 4, h / 2 - la / 90 * h * .52 - 2);
      return c; });
    const desk = () => cached(api, 'desk', () => wood(api.W * .5, 80, ['#5a3820', '#2c1a0e'], 7));
    const tent = (name, w) => cached(api, 'tn' + name + Math.round(w) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const h = w * .42, [c, g] = canvas(w, h);
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d9d6ce'); gr.addColorStop(.08, '#ffffff'); gr.addColorStop(1, '#e4e0d6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(28,63,116,.8)'; g.lineWidth = Math.max(1, w * .012); g.strokeRect(w * .04, h * .1, w * .92, h * .8);
      g.fillStyle = '#10264a'; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = h * .36; g.font = `700 ${fs}px 'Libre Baskerville',serif`;
      while (g.measureText(name).width > w * .8 && fs > 6) { fs -= 1; g.font = `700 ${fs}px 'Libre Baskerville',serif`; } g.fillText(name, w / 2, h * .54); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || api.W < 600;
      g.drawImage(map(), 0, 0, W, H);
      /* a little light from the window passing over the glass */
      const lx = W * (.2 + .6 * (.5 + .5 * Math.sin(t * .05))), lg = g.createRadialGradient(lx, H * .25, 0, lx, H * .25, Math.max(W, H) * .6);
      lg.addColorStop(0, 'rgba(255,250,235,.18)'); lg.addColorStop(1, 'rgba(255,250,235,0)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      /* the front of the table, and the placards along it */
      const dh = mob ? Math.max(40, (H - C.y - C.h) * .55) : Math.max(60, (H - C.y - C.h) * .6), dy = H - dh;
      g.save(); g.shadowColor = 'rgba(0,10,30,.45)'; g.shadowBlur = 18; g.shadowOffsetY = -4; g.drawImage(desk(), 0, dy, W, dh); g.restore();
      g.fillStyle = 'rgba(255,230,190,.18)'; g.fillRect(0, dy, W, 1.5);
      const parts = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'].map(k => api.seg(k)).filter(Boolean), se = api.seg('end');
      const n = mob ? 4 : Math.max(6, Math.min(10, Math.floor(W / 150))), tw = mob ? Math.min(84, W / 4.6) : Math.min(150, W / (n + 1.5)), th = tw * .42;
      const raise = se ? smooth(0, 1, (raw - se.a - 1.2) / .9) : 0;
      for (let i = 0; i < n; i++) { const p = parts[Math.min(parts.length - 1, Math.floor(i / n * parts.length))], d = p ? raw - p.a - .3 - (i % Math.max(1, Math.round(n / parts.length))) * .6 : -1; if (d <= 0) continue;
        const k = smooth(0, 1, d / .6), x = (i + .5) / n * W, base = dy + dh * .62;
        /* lying as a tent (seen from the front, a foreshortened face), then raised upright for the floor */
        const ri = smooth(0, 1, raise * 1.6 - i / n * .6), lean = 1 - ri, hgt = th * (.8 + ri * .45), yy = base - hgt - (1 - k) * 22 - ri * th * .5;
        g.save(); g.globalAlpha = Math.min(1, k * 1.6); g.translate(x, yy + hgt); g.rotate((i % 2 ? .04 : -.03) * lean + (ri ? Math.sin(i * 2.1) * .06 * ri : 0)); g.translate(-tw / 2, -hgt);
        g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8 + ri * 10; g.shadowOffsetY = 4 + ri * 8; g.drawImage(tent(NATIONS[i % NATIONS.length], tw), 0, 0, tw, hgt); g.shadowColor = 'transparent';
        g.fillStyle = `rgba(0,0,0,${.08 * lean})`; g.fillRect(0, hgt * .9, tw, hgt * .1); g.restore(); }
      vignette(api, .35, '8,20,40', .45); grain(api, .04, t);
    };
  }
};
