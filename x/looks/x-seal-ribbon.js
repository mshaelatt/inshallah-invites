/* Seal & Ribbon (Inauguration): thick ivory board under soft daylight. A broad satin ribbon in saffron, white and
   green is stretched across the board below the card and tied in a bow; a round blind-embossed seal of laurels and a
   star presses up out of the board above. At the end the ribbon is cut: the two halves fall away with a little swing,
   and the bow drops. The ribbon's satin carries a moving highlight. */
import { TAU, rng, cached, paperTile, fillTile, glow, grain, vignette, shadow, at, prog, smooth } from '../lib.js';

const SAF = '#f08a24', GRN = '#138a3c', WHT = '#fbfaf5', GOLD = '#b8954a';
export default {
  name: 'Seal & Ribbon', theme: '#efe8d8',
  fn: "'Cinzel','Trajan Pro',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#efe8d8', '#e2d8c2', GOLD],
  demo: { groom: { name: 'Al Noor Community Hall', short: 'Al Noor Hall', parents: 'by the Al Noor Trust' }, solo: true, event: { label: 'Inauguration' },
    bismillah: false, arabic: false, ending: 'Declared open', blessing: { show: false },
    intro: { line1: 'With pride and gratitude', line2: 'You are invited to the inauguration of' }, closing: { english: 'Your presence will honour the occasion.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap');
body.x-seal-ribbon{--bg:#efe8d8;--ink:#2c2a24;--soft:#5e584a;--name:#1f1d18;--acc:${GOLD};--door:#f8f4ea;--seal:${GOLD};--seal2:#e8d29a;--sealInk:#3a2c10;--uiSoft:#2c2a24;
 --mk:linear-gradient(170deg,#e8d29a,#9c7a36 45%,#f3e2b0 60%,#8a6a2c)}
body.x-seal-ribbon #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:linear-gradient(170deg,#fffdf7,#f6f1e4);box-shadow:0 1px 2px rgba(60,45,20,.18),0 16px 40px rgba(60,45,20,.22)}
body.x-seal-ribbon #card:after{content:"";position:absolute;inset:12px;pointer-events:none;border:1.5px solid ${GOLD};box-shadow:inset 0 0 0 4px #fffdf7,inset 0 0 0 5px rgba(184,149,74,.6)}
body.x-seal-ribbon .nm{font-family:'Cinzel',serif;font-weight:600;letter-spacing:.04em;line-height:1.1}
body.x-seal-ribbon .k{font-family:'Cinzel',serif;letter-spacing:.3em;text-transform:uppercase;color:${GOLD};font-size:calc(clamp(10px,2.6cqw,13px)*var(--fs,1))}
body.x-seal-ribbon .day,body.x-seal-ribbon .tm,body.x-seal-ribbon .vn{font-family:'Cinzel',serif;font-weight:400}
body.x-seal-ribbon .mkt{font-family:'Cinzel',serif;font-weight:600;letter-spacing:.12em;background:var(--mk);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-seal-ribbon .rule{height:3px;background:linear-gradient(90deg,transparent 0 10%,${SAF} 10% 37%,${WHT} 37% 63%,${GRN} 63% 90%,transparent 90%);box-shadow:0 0 0 .5px rgba(0,0,0,.06)}
body.x-seal-ribbon .orn{color:${GOLD}}
body.x-seal-ribbon .door{background:linear-gradient(170deg,#fffdf7,#f1ead9);box-shadow:inset 0 0 0 1px rgba(184,149,74,.5)}
body.x-seal-ribbon #seal{font-family:'Cinzel',serif}
body.x-seal-ribbon .btn{background:#fffdf7;color:#2c2a24;border-color:rgba(184,149,74,.5)}body.x-seal-ribbon .btn.solid{background:#2c2a24;color:#fffdf7;border-color:#2c2a24}`,

  draw(api) {
    /* satin: three stripes, each with a lengthwise sheen and a highlight that moves along with time */
    const satin = (g, x0, y0, x1, y1, w, t, sag) => { const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0); g.save(); g.translate(x0, y0); g.rotate(a);
      const path = new Path2D(); path.moveTo(0, -w / 2); path.quadraticCurveTo(len / 2, -w / 2 + sag, len, -w / 2); path.lineTo(len, w / 2); path.quadraticCurveTo(len / 2, w / 2 + sag, 0, w / 2); path.closePath();
      shadow(g, q => { q.fillStyle = WHT; q.fill(path); }, 10, 5, .28, '60,40,15'); g.clip(path);
      [[SAF, -w / 2], [WHT, -w / 6], [GRN, w / 6]].forEach(([c, y]) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(len / 2, y + sag, len, y); g.lineTo(len, y + w / 3 + .5); g.quadraticCurveTo(len / 2, y + w / 3 + sag + .5, 0, y + w / 3 + .5); g.fill(); });
      const lg = g.createLinearGradient(0, -w / 2, 0, w / 2 + sag); lg.addColorStop(0, 'rgba(0,0,0,.18)'); lg.addColorStop(.3, 'rgba(255,255,255,.18)'); lg.addColorStop(.55, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = lg; g.fillRect(0, -w, len, w * 2 + Math.abs(sag));
      const hx = ((t * 60) % (len + 400)) - 200, hg = g.createLinearGradient(hx - 120, 0, hx + 120, 0); hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(.5, 'rgba(255,255,255,.28)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hg; g.fillRect(hx - 120, -w, 240, w * 2 + Math.abs(sag));
      g.restore(); };
    /* the bow: two loops and two tails, satin-shaded */
    const bow = (g, x, y, w) => { g.save(); g.translate(x, y);
      const loop = s => { const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(s * w * 1.6, -w * 1.5, s * w * 2.4, w * .2, 0, 0); return p; }, tail = s => { const p = new Path2D(); p.moveTo(-w * .15 * s, 0); p.quadraticCurveTo(s * w * .6, w * 1.4, s * w * 1.1, w * 2.3); p.lineTo(s * w * .7, w * 2.1); p.lineTo(s * w * .5, w * 2.4); p.quadraticCurveTo(s * w * .2, w * 1.2, w * .15 * s, 0); return p; };
      [tail(-1), tail(1), loop(-1), loop(1)].forEach((p, i) => { shadow(g, q => { const gr = q.createLinearGradient(-w * 2, -w, w * 2, w); gr.addColorStop(0, SAF); gr.addColorStop(.45, '#ffd7a8'); gr.addColorStop(.5, WHT); gr.addColorStop(.62, '#7fd0a0'); gr.addColorStop(1, GRN); q.fillStyle = gr; q.fill(p); }, 8, 4, .3, '60,40,15');
        g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; g.stroke(p); });
      shadow(g, q => { q.fillStyle = WHT; q.beginPath(); q.ellipse(0, 0, w * .32, w * .4, 0, 0, TAU); q.fill(); }, 6, 3, .3); g.strokeStyle = 'rgba(0,0,0,.15)'; g.stroke(); g.restore(); };
    /* the embossed seal: laurel wreath, ring of dots and a star, as light and shadow on the board */
    const seal = r => cached(api, 'seal' + Math.round(r), () => { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(r * 2.4); const q = c.getContext('2d'), o = r * 1.2;
      const draw = col => { q.strokeStyle = q.fillStyle = col; q.lineWidth = r * .03; q.beginPath(); q.arc(o, o, r, 0, TAU); q.stroke(); q.beginPath(); q.arc(o, o, r * .88, 0, TAU); q.stroke();
        for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; q.beginPath(); q.arc(o + Math.cos(a) * r * .94, o + Math.sin(a) * r * .94, r * .016, 0, TAU); q.fill(); }
        for (const s of [-1, 1]) for (let i = 0; i < 11; i++) { const a = Math.PI / 2 + s * (.35 + i * .21), x = o + Math.cos(a) * r * .68, y = o + Math.sin(a) * r * .68; q.save(); q.translate(x, y); q.rotate(a + s * 1.1); q.beginPath(); q.ellipse(0, 0, r * .1, r * .04, 0, 0, TAU); q.fill(); q.restore(); }
        q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .17 : r * .4; q.lineTo(o + Math.cos(a) * rr, o + Math.sin(a) * rr); } q.closePath(); q.fill(); };
      q.save(); q.translate(2, 2.5); draw('rgba(90,70,35,.3)'); q.restore(); q.save(); q.translate(-1.5, -1.5); draw('rgba(255,255,255,.95)'); q.restore(); draw('rgba(246,240,226,1)'); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      fillTile(g, cached(api, 'board', () => paperTile('#efe8d8', 14, .6, 384)), 0, 0, W, H);
      const day = g.createLinearGradient(0, 0, W, H); day.addColorStop(0, 'rgba(255,250,235,.35)'); day.addColorStop(1, 'rgba(120,95,50,.12)'); g.fillStyle = day; g.fillRect(0, 0, W, H);
      /* seals: one above the card when there is room, otherwise a pair beside it */
      const side = C.x, press = smooth(0, 1, prog(api, u, 'open', 0, 2.5));
      const seals = C.y > 120 ? [[W / 2, C.y / 2, Math.min(80, C.y * .36)]] : side > 120 ? [[side / 2, C.y + C.h * .24, Math.min(85, side * .3)], [W - side / 2, C.y + C.h * .24, Math.min(85, side * .3)]] : [];
      seals.forEach(([x, y, r]) => { const im = seal(r); g.save(); g.globalAlpha = press; g.drawImage(im, x - im.width / 2, y - im.height / 2); g.restore(); });
      /* the ribbon across the lower part, below the card's words */
      const w = mob ? 30 : Math.min(54, H * .06), ry = Math.min(H - w * 3.2, C.y + C.h + w * .9 > H - w ? C.y + C.h * .86 : C.y + C.h + w * .9), cx = side > 160 ? C.x + C.w + side * .45 : W / 2;
      const draw = prog(api, u, 'invite', 0, 3), cut = smooth(0, 1, prog(api, u, 'end', .8, 2.2)), fall = cut * cut;
      if (draw > 0) { const reach = smooth(0, 1, draw);
        if (cut <= 0) { satin(g, cx - (cx + 20) * reach, ry, cx, ry, w, t, 0); satin(g, cx, ry, cx + (W - cx + 20) * reach, ry, w, t + 3, 0); }
        else { const sw = Math.sin(t * 3) * .03 * (1 - cut); g.save(); g.translate(-20, ry); g.rotate(fall * 1.2 + sw); satin(g, 0, 0, cx + 20 - 8, 0, w, t, w * fall * .6); g.restore();
          g.save(); g.translate(W + 20, ry); g.rotate(-fall * 1.2 - sw); satin(g, -(W - cx + 20 - 8), 0, 0, 0, w, t + 3, w * fall * .6); g.restore(); }
        if (reach > .9) { g.save(); g.globalAlpha = 1 - smooth(.4, 1, cut); bow(g, cx, ry + fall * H * .4, w * (mob ? .9 : 1)); g.restore(); }
        if (cut > 0 && cut < .4) glow(g, cx, ry, w * 2, '#fff7dc', (.4 - cut) * 1.5, 'screen'); }
      vignette(api, .22, '90,70,35', .5); grain(api, .035, t);
    };
  }
};
