/* Mandap Canopy (Hindu wedding): layered die-cut card stock in saffron, vermilion and banana-leaf green forms a
   mandap round the invitation; strings of marigold torans with mango leaves and small brass bells sway in front. */
import { TAU, rng, cached, canvas, paperTile, fillTile, glow, grain, vignette, at, prog, grainCSS } from '../lib.js';

export default {
  name: 'Mandap Canopy', theme: '#f3a63a',
  fn: "'Playfair Display',Georgia,serif", ft: "'Playfair Display',Georgia,serif",
  vcol: ['#c2551f', '#f0a23a', '#ffe3a6'],
  demo: { groom: { name: 'Arjun Menon', short: 'Arjun', parents: 'son of Ravi & Lakshmi' }, bride: { name: 'Meera Nair', short: 'Meera', parents: 'daughter of Suresh & Anjali' }, event: { label: 'Vivah' },
    bismillah: 'श्री गणेशाय नमः', topMeaning: 'Salutations to Lord Ganesha', arabic: false, ending: 'शुभ विवाह', intro: { line1: 'With the blessings of the Almighty', line2: 'We invite you to the wedding of' },
    blessing: { label: 'A prayer', ayah: 'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥', short: 'निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा', shortMeaning: 'O Lord, remove every obstacle from all that we do, always.', ayahRef: 'Ganesha shloka' },
    closing: { english: 'Your presence and blessings will make our day complete.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Tiro+Devanagari+Hindi&family=Cormorant+SC:wght@600&display=swap');
body.x-mandap{--bg:#f3a63a;--ink:#5a1a12;--soft:#8a3e22;--name:#a3241a;--acc:#c0601c;--door:#fff6e4;--seal:#a3241a;--seal2:#de4c2e;--sealInk:#fff1d6;--uiSoft:#5a1a12;
 --mk:linear-gradient(160deg,#a3241a,#de6a2e 45%,#a3241a 70%,#e0892e);--ar:'Tiro Devanagari Hindi','Amiri',serif}
body.x-mandap #card:before{content:"";position:absolute;inset:0;border-radius:50% 50% 10px 10px/22% 22% 10px 10px;background:${grainCSS(.16)},linear-gradient(180deg,#fffaf0,#fbefd9);
 box-shadow:inset 0 0 0 2px #c0601c,inset 0 0 0 7px #fff6e4,inset 0 0 0 8px rgba(163,36,26,.55),0 16px 30px rgba(90,30,10,.35),0 3px 0 #e9d9b8}
body.x-mandap .door{background:${grainCSS(.16)},#fff6e4;box-shadow:inset 0 0 0 2px #c0601c,0 14px 30px rgba(90,30,10,.3)}
body.x-mandap .door.l{border-radius:100% 0 0 10px/22% 0 0 10px}body.x-mandap .door.r{border-radius:0 100% 10px 0/0 22% 10px 0}
body.x-mandap .k{font-family:'Cormorant SC',var(--serif);letter-spacing:.24em;color:var(--acc);font-size:calc(clamp(10px,2.5cqw,13px)*var(--fs,1))}
body.x-mandap .nm{font-weight:600;letter-spacing:.01em}
body.x-mandap .amp{font-style:italic}
body.x-mandap .rule{background:linear-gradient(90deg,transparent,#c0601c,transparent)}
body.x-mandap .btn{background:rgba(255,246,228,.92)}body.x-mandap .btn.solid{background:#a3241a;border-color:#a3241a;color:#fff1d6}`,

  draw(api) {
    const R = rng(44), tiles = {};
    const tex = c => tiles[c] || (tiles[c] = paperTile(c, c.length * 7 + c.charCodeAt(2), .7, 256));
    /* one die-cut layer: a scalloped canopy over two pillars, opening round the card */
    const layer = (g, C, pad, scal, col, depth, sway) => {
      const x0 = C.x - pad, x1 = C.x + C.w + pad, top = C.y - pad * 1.2, cx = (x0 + x1) / 2, W = api.W, H = api.H;
      g.save();
      const p = new Path2D(); p.rect(-50, -50, W + 100, H + 100);
      const o = new Path2D(); const sp = top + C.h * .16 + pad * .4; o.moveTo(x0 + pad * .5, H + 50); o.lineTo(x0 + pad * .5, sp);
      const n = Math.max(5, Math.round((x1 - x0) / scal)), w = (x1 - x0 - pad) / n;
      o.bezierCurveTo(x0 + pad * .5, top + C.h * .05, cx - (x1 - x0) * .25, top - pad * .2, cx, top - pad * .55);
      o.bezierCurveTo(cx + (x1 - x0) * .25, top - pad * .2, x1 - pad * .5, top + C.h * .05, x1 - pad * .5, sp); o.lineTo(x1 - pad * .5, H + 50); o.closePath();
      p.addPath(o);
      g.translate(sway * depth * 6, 0);
      g.shadowColor = 'rgba(80,20,5,.4)'; g.shadowBlur = 10 + depth * 6; g.shadowOffsetY = 3 + depth * 3; g.shadowOffsetX = 1;
      g.fillStyle = col; g.fill(p, 'evenodd'); g.shadowColor = 'transparent';
      g.save(); g.clip(p, 'evenodd'); fillTile(g, tex(col), -60, -60, W + 120, H + 120); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.globalAlpha = .8; g.fillRect(-60, -60, W + 120, H + 120); g.restore();
      /* scallops cut along the inner edge */
      g.fillStyle = 'rgba(255,240,210,.18)'; g.lineWidth = 1; g.strokeStyle = 'rgba(255,240,210,.35)'; g.stroke(o);
      g.restore();
    };
    /* a marigold: a ball of ruffled petals, shaded */
    const flower = (r, hue) => { const [c, q] = canvas(r * 2.6, r * 2.6), o = r * 1.3, rr = rng(Math.round(r * 13 + hue));
      for (let i = 0; i < 70; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * r * .9, x = o + Math.cos(a) * d, y = o + Math.sin(a) * d, s = r * (.22 + rr() * .18), l = 1 - d / r;
        const gg = q.createRadialGradient(x - s * .3, y - s * .3, 0, x, y, s); gg.addColorStop(0, `hsl(${hue + 8},100%,${62 + l * 14}%)`); gg.addColorStop(1, `hsl(${hue - 6},95%,${34 + l * 14}%)`);
        q.fillStyle = gg; q.beginPath(); q.ellipse(x, y, s, s * .7, a, 0, TAU); q.fill(); }
      const sh = q.createRadialGradient(o - r * .35, o - r * .35, r * .1, o, o, r * 1.1); sh.addColorStop(0, 'rgba(255,255,220,.25)'); sh.addColorStop(.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,10,0,.45)');
      q.fillStyle = sh; q.beginPath(); q.arc(o, o, r, 0, TAU); q.fill(); return c; };
    const leaf = (L) => { const [c, q] = canvas(L * .5, L * 1.1), w = L * .25; const gr = q.createLinearGradient(0, 0, w * 2, 0); gr.addColorStop(0, '#2f5e1c'); gr.addColorStop(.5, '#5f9a2c'); gr.addColorStop(1, '#2a5418');
      q.fillStyle = gr; q.beginPath(); q.moveTo(w, 2); q.quadraticCurveTo(w * 2, L * .4, w, L); q.quadraticCurveTo(0, L * .4, w, 2); q.fill(); q.strokeStyle = 'rgba(220,240,180,.5)'; q.lineWidth = 1; q.beginPath(); q.moveTo(w, 4); q.lineTo(w, L * .95); q.stroke(); return c; };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u);
      /* the backing sheet: warm saffron card stock lit from above */
      fillTile(g, tex('#f2a43a'), 0, 0, W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, 'rgba(255,214,140,.35)'); bg.addColorStop(1, 'rgba(160,60,10,.35)'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      glow(g, W / 2, C.y + C.h * .35, Math.max(W, H) * .5, '#fff0c0', .25, 'soft-light');
      /* three layers, back to front, each a little nearer: they slide apart as the invitation opens */
      const open = prog(api, u, 'open', -3, 5), sway = Math.sin(t * .35) * .5, M = Math.min(C.w, C.h);
      layer(g, C, M * (.1 + open * .02), 20, '#e8892a', 1, sway);
      layer(g, C, M * (.22 + open * .04), 26, '#c0301f', 2, sway);
      layer(g, C, M * (.36 + open * .06), 34, '#2e6b2a', 3, sway);
      /* torans: marigold strings hanging across the top, with mango leaves between, swinging gently */
      const fr = Math.max(9, Math.min(W, H) * .024), fl = cached(api, 'mg', () => [flower(fr, 32), flower(fr, 44), flower(fr * .9, 26)]), lf = cached(api, 'lf', () => leaf(fr * 3.2));
      const strings = Math.max(4, Math.round(W / 170)), drop = prog(api, u, 'card', 0, 3.4);
      for (let s = 0; s < strings; s++) { const x = (s + .5) / strings * W, len = (H * .18 + (s % 2) * H * .06) * (.3 + .7 * drop), ph = s * 1.3, n = Math.floor(len / (fr * 1.55));
        const sw = Math.sin(t * .9 + ph) * .04 + Math.sin(t * .37 + ph) * .02;
        for (let i = 0; i < n; i++) { const y = i * fr * 1.55, a = sw * (i / n), px = x + Math.sin(a) * y, py = Math.cos(a) * y; g.drawImage(fl[(i + s) % 3], px - fl[0].width / 2, py - fl[0].height / 2); }
        /* a brass bell at the end */
        const by = n * fr * 1.55, a = sw, bx = x + Math.sin(a) * by, byy = Math.cos(a) * by; const bg2 = g.createLinearGradient(bx - fr, 0, bx + fr, 0); bg2.addColorStop(0, '#7a5216'); bg2.addColorStop(.4, '#f3d27a'); bg2.addColorStop(1, '#8a5d1a');
        g.fillStyle = bg2; g.beginPath(); g.moveTo(bx - fr * .9, byy + fr * 1.6); g.quadraticCurveTo(bx - fr * .8, byy, bx, byy - fr * .2); g.quadraticCurveTo(bx + fr * .8, byy, bx + fr * .9, byy + fr * 1.6); g.closePath(); g.fill(); }
      /* a garland of leaves along the very top */
      for (let x = -fr; x < W + fr * 2; x += fr * 2.4) { g.save(); g.translate(x, -fr * .4); g.rotate(Math.sin(t * .6 + x) * .06 + (x / fr % 2 ? .25 : -.25)); g.drawImage(lf, -lf.width / 2, 0); g.restore(); }
      for (let x = 0; x < W; x += fr * 1.9) g.drawImage(fl[Math.floor(x / fr) % 3], x - fl[0].width / 2, -fl[0].height * .35);
      vignette(api, .35, '90,25,5', .45); grain(api, .04, t);
    };
  }
};
