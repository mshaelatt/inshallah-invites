/* Engraved Score (Classical Concert): a sheet of heavy engraved music paper under a warm desk lamp. The staves are
   printed across the whole sheet from the start; as the invitation unfolds the music is engraved into them bar by bar,
   left to right and stave by stave, the newest notes still wet and glossy, a soft light following the bar being played.
   A plate mark is pressed round the sheet, as on a real intaglio print. The card is a page of the programme in Bodoni. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, paperTile, fillTile } from '../lib.js';

export default {
  name: 'Engraved Score', theme: '#1d1712',
  fn: "'Bodoni Moda',Didot,Georgia,serif", ft: "'Bodoni Moda',Didot,Georgia,serif",
  vcol: ['#1d1712', '#2c231b', '#c9b68e'],
  demo: { groom: { name: 'The Winter Strings', short: 'Strings', parents: 'a chamber concert by the Malabar Chamber Orchestra' }, solo: true, event: { label: 'Concert' },
    bismillah: false, arabic: false, ending: 'Until the last note.', blessing: { show: false },
    intro: { line1: 'An evening of chamber music', line2: 'You are invited to' }, closing: { english: 'Doors open thirty minutes before the first note.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;0,6..96,700;1,6..96,400&display=swap');
body.x-engraved-score{--bg:#1d1712;--ink:#17130f;--soft:#5d5246;--name:#120e0b;--acc:#8a6a32;--door:#f6f0e2;--seal:#17130f;--seal2:#3b3128;--sealInk:#f6f0e2;--uiSoft:#efe6d2;
 --mk:linear-gradient(90deg,#17130f,#4a3f33)}
body.x-engraved-score #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(170deg,#fbf7ec,#f1e9d7);
 box-shadow:inset 0 0 0 10px #fbf7ec,inset 0 0 0 11px rgba(23,19,15,.75),inset 0 0 0 14px #fbf7ec,inset 0 0 0 14.6px rgba(23,19,15,.5),0 2px 2px rgba(0,0,0,.18),0 26px 60px rgba(20,12,4,.45)}
body.x-engraved-score .nm{font-weight:500;letter-spacing:-.01em;line-height:1.04;font-size:calc(clamp(28px,9cqw,54px)*var(--fs,1))}
body.x-engraved-score .amp{font-style:italic;color:var(--acc)}
body.x-engraved-score .k{font-weight:500;letter-spacing:.28em;color:#5d5246;font-size:calc(clamp(9px,2.3cqw,12px)*var(--fs,1))}
body.x-engraved-score .day{font-weight:400;letter-spacing:-.04em}
body.x-engraved-score .tm,body.x-engraved-score .vn{font-weight:500}
body.x-engraved-score .l1,body.x-engraved-score .en,body.x-engraved-score .msg{font-style:italic}
body.x-engraved-score .rule{height:1px;background:linear-gradient(90deg,transparent,#17130f,transparent)}
body.x-engraved-score .orn{color:var(--acc)}
body.x-engraved-score .door{background:linear-gradient(180deg,#fbf7ec,#efe6d2);box-shadow:inset 0 0 0 1px rgba(23,19,15,.25)}
body.x-engraved-score #seal{font-family:'Bodoni Moda',serif;font-style:italic}
body.x-engraved-score .btn{background:#fbf7ec;color:#17130f;border-color:rgba(23,19,15,.2)}body.x-engraved-score .btn.solid{background:#17130f;color:#fbf7ec;border-color:#17130f}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, mob = W < 600, m = mob ? 10 : Math.min(54, W * .04), lg = mob ? 4.2 : Math.max(5, Math.min(8, H / 120)), sys = lg * (mob ? 11 : 12);
      const x0 = m + (mob ? 14 : 46), x1 = W - m - (mob ? 10 : 30), n = Math.floor((H - m * 2 - sys * .6) / sys); return { W, H, mob, m, lg, sys, x0, x1, n, y0: m + (H - m * 2 - n * sys) / 2 + sys * .35 }; };
    /* the notes of every stave, made once: heads, stems, beams, bar lines, accidentals, rests and dynamics */
    const music = () => cached(api, 'music', () => { const G = geo(), r = rng(71), out = [];
      for (let s = 0; s < G.n; s++) { const ev = []; let x = G.x0 + G.lg * (s === 0 ? 9 : 5.5); const top = G.y0 + s * G.sys;
        while (x < G.x1 - G.lg * 3) { const beat = 4, bw = G.lg * (14 + r() * 4), bx = x;
          for (let b = 0; b < beat; b++) { const kind = r(), step = Math.floor(r() * 11) - 2, nx = bx + (b + .5) * bw / beat;
            if (kind < .12) ev.push({ t: 'rest', x: nx, y: top + G.lg * 2 });
            else if (kind < .55) { const s2 = Math.max(-2, Math.min(9, step + Math.floor(r() * 5) - 2)); ev.push({ t: 'pair', x: nx - bw / beat * .22, x2: nx + bw / beat * .22, st: step, st2: s2, top, acc: r() < .12 }); }
            else ev.push({ t: 'note', x: nx, st: step, top, open: kind > .9, acc: r() < .1 }); }
          x += bw; ev.push({ t: 'bar', x, top }); if (r() < .08) ev.push({ t: 'dyn', x: bx + bw * .2, top, s: ['p', 'mf', 'f', 'pp'][Math.floor(r() * 4)] });
        } out.push(ev); }
      return out; });
    /* engrave one stave's notes onto g (in screen px); hy(step) gives the y of a line or space */
    const engrave = (g, G, ev, upto) => { const lg = G.lg; g.fillStyle = '#16110c'; g.strokeStyle = '#16110c';
      const hy = (top, st) => top + lg * 4 - st * lg / 2, head = (x, y, open) => { g.save(); g.translate(x, y); g.rotate(-.35); g.beginPath(); g.ellipse(0, 0, lg * .66, lg * .45, 0, 0, TAU);
        if (open) { g.lineWidth = lg * .18; g.stroke(); } else g.fill(); g.restore(); },
        ledger = (x, top, st) => { g.lineWidth = Math.max(.8, lg * .12); for (let k = -2; k >= st; k -= 2) { const y = hy(top, k); g.beginPath(); g.moveTo(x - lg, y); g.lineTo(x + lg, y); g.stroke(); }
          for (let k = 10; k <= st; k += 2) { const y = hy(top, k); g.beginPath(); g.moveTo(x - lg, y); g.lineTo(x + lg, y); g.stroke(); } },
        sharp = (x, y) => { g.lineWidth = Math.max(.7, lg * .1); for (const o of [-.22, .22]) { g.beginPath(); g.moveTo(x + o * lg, y - lg * 1.2); g.lineTo(x + o * lg, y + lg * 1.2); g.stroke(); }
          g.lineWidth = lg * .26; for (const o of [-.35, .35]) { g.beginPath(); g.moveTo(x - lg * .45, y + o * lg + lg * .12); g.lineTo(x + lg * .45, y + o * lg - lg * .12); g.stroke(); } };
      for (const e of ev) { if (e.x > upto) break;
        if (e.t === 'bar') { g.lineWidth = Math.max(1, lg * .14); g.beginPath(); g.moveTo(e.x, e.top); g.lineTo(e.x, e.top + lg * 4); g.stroke(); }
        else if (e.t === 'rest') { g.fillRect(e.x - lg * .5, e.y - lg * .5, lg, lg * .5); }
        else if (e.t === 'dyn') { g.font = `italic 700 ${lg * 1.9}px 'Bodoni Moda',serif`; g.fillText(e.s, e.x, e.top + lg * 7.2); }
        else if (e.t === 'note') { const y = hy(e.top, e.st), up = e.st < 4; ledger(e.x, e.top, e.st); if (e.acc) sharp(e.x - lg * 1.5, y); head(e.x, y, e.open);
          g.lineWidth = Math.max(.9, lg * .13); g.beginPath(); const sx = e.x + (up ? lg * .6 : -lg * .6); g.moveTo(sx, y); g.lineTo(sx, y + (up ? -lg * 3.4 : lg * 3.4)); g.stroke(); }
        else { const y1 = hy(e.top, e.st), y2 = hy(e.top, e.st2), up = (e.st + e.st2) / 2 < 4, d = up ? -1 : 1, sx1 = e.x + (up ? lg * .6 : -lg * .6), sx2 = e.x2 + (up ? lg * .6 : -lg * .6);
          ledger(e.x, e.top, e.st); ledger(e.x2, e.top, e.st2); if (e.acc) sharp(e.x - lg * 1.5, y1); head(e.x, y1); head(e.x2, y2);
          const by1 = (up ? Math.min(y1, y2) : Math.max(y1, y2)) + d * lg * 3.3 + (y1 - y2) * .15, by2 = by1 - (y1 - y2) * .3;
          g.lineWidth = Math.max(.9, lg * .13); g.beginPath(); g.moveTo(sx1, y1); g.lineTo(sx1, by1); g.moveTo(sx2, y2); g.lineTo(sx2, by2); g.stroke();
          g.beginPath(); g.moveTo(sx1 - .5, by1); g.lineTo(sx2 + .5, by2); g.lineTo(sx2 + .5, by2 - d * lg * .5); g.lineTo(sx1 - .5, by1 - d * lg * .5); g.closePath(); g.fill(); } } };
    /* the full engraved score at screen resolution (only revealed a little at a time) */
    const score = () => cached(api, 'score' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const G = geo(), D = Math.min(2, api.DPR || 1), [c, g] = canvas(G.W * D, G.H * D); g.scale(D, D); const M = music();
      for (let s = 0; s < G.n; s++) engrave(g, G, M[s], 1e9); return c; });
    const staves = () => cached(api, 'staves' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const G = geo(), D = Math.min(2, api.DPR || 1), [c, g] = canvas(G.W * D, G.H * D); g.scale(D, D);
      g.strokeStyle = 'rgba(22,17,12,.82)'; g.lineWidth = Math.max(.7, G.lg * .1);
      for (let s = 0; s < G.n; s++) { const top = G.y0 + s * G.sys; for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(G.x0, top + l * G.lg); g.lineTo(G.x1, top + l * G.lg); g.stroke(); }
        g.lineWidth = Math.max(1.2, G.lg * .3); g.beginPath(); g.moveTo(G.x0, top); g.lineTo(G.x0, top + G.lg * 4); g.stroke(); g.lineWidth = Math.max(.7, G.lg * .1);
        if (s % 2 === 0 && s + 1 < G.n) { g.lineWidth = G.lg * .5; g.beginPath(); g.moveTo(G.x0 - G.lg * 1.4, top); g.lineTo(G.x0 - G.lg * 1.4, top + G.sys + G.lg * 4); g.stroke(); g.lineWidth = Math.max(.7, G.lg * .1); }
        if (s === 0) { g.fillStyle = '#16110c'; g.font = `700 ${G.lg * 2.3}px 'Bodoni Moda',serif`; g.textAlign = 'center'; g.fillText('3', G.x0 + G.lg * 4, top + G.lg * 1.85); g.fillText('4', G.x0 + G.lg * 4, top + G.lg * 3.95); g.textAlign = 'left'; } }
      return c; });
    const sheet = () => cached(api, 'sheet', () => { const [w, h] = lowres(api, .45), n = noise(12);
      return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 3, 4), k = .97 + (v - .5) * .08; return [250 * k, 244 * k, 230 * k]; }); });
    const desk = () => cached(api, 'desk', () => { const [w, h] = lowres(api, .4), n = noise(3);
      return field(w, h, (x, y) => { const d = fbm(n, x * 2, y * 30, 4), k = .55 + .45 * Math.sin((y * 80 + d * 8) * Math.PI) * .3 + d * .4; return [58 * k, 38 * k, 24 * k]; }); });
    const fibres = () => cached(api, 'fib', () => paperTile('#f3ead8', 8, .6, 320));

    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = api.CR, T = at(api, u), P = T.P;
      g.drawImage(desk(), 0, 0, W, H);
      /* the sheet, with a soft shadow on the desk and the pressed plate mark */
      g.save(); g.shadowColor = 'rgba(10,5,0,.55)'; g.shadowBlur = 30; g.shadowOffsetY = 10; g.fillStyle = '#efe6d2'; g.fillRect(G.m, G.m, W - G.m * 2, H - G.m * 2); g.restore();
      g.save(); g.globalAlpha = .55; fillTile(g, fibres(), G.m, G.m, W - G.m * 2, H - G.m * 2); g.restore();
      g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(sheet(), G.m, G.m, W - G.m * 2, H - G.m * 2); g.restore();
      if (!G.mob) { const p = G.m + 18; g.strokeStyle = 'rgba(120,100,70,.35)'; g.lineWidth = 1; g.strokeRect(p + .5, p + .5, W - p * 2, H - p * 2); g.strokeStyle = 'rgba(255,255,255,.6)'; g.strokeRect(p + 1.5, p + 1.5, W - p * 2, H - p * 2); }
      const S = staves(); g.drawImage(S, 0, 0, W, H);
      /* engraving: complete staves in full, the current stave up to the playhead */
      const tot = G.n * (G.x1 - G.x0), done = smooth(0, 1, P * 1.06) * tot, cur = Math.min(G.n - 1, Math.floor(done / (G.x1 - G.x0))), cx = G.x0 + (done - cur * (G.x1 - G.x0)), SC = score(), D = SC.width / W;
      for (let s = 0; s <= cur; s++) { const top = G.y0 + s * G.sys - G.lg * 5, hh = G.lg * 15, w = s < cur ? W : cx; if (w <= 0) continue;
        g.drawImage(SC, 0, top * D, w * D, hh * D, 0, top, w, hh); }
      /* the newest ink still wet, and the warm light on the bar being played */
      if (done < tot) { const top = G.y0 + cur * G.sys; glow(g, cx, top + G.lg * 2, G.lg * 14, '#ffe2a8', .12); }
      /* the desk lamp, from the upper left, and a cool fall-off */
      const L = g.createRadialGradient(W * .22, -H * .1, 10, W * .3, H * .2, Math.hypot(W, H) * .95); L.addColorStop(0, 'rgba(255,214,150,.14)'); L.addColorStop(.5, 'rgba(255,214,150,0)'); L.addColorStop(1, 'rgba(20,10,0,.28)');
      g.fillStyle = L; g.fillRect(0, 0, W, H);
      /* the lamp warms a little more for the closing bars */
      const e = smooth(.8, 1, P); if (e > 0) glow(g, C.x + C.w / 2, C.y + C.h * .4, Math.max(W, H) * .6, '#ffcf8a', .07 * e);
      vignette(api, .5, '20,10,2', .45); grain(api, .045, t);
    };
  }
};
