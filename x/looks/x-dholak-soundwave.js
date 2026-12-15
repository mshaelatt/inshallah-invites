/* Dholak Soundwave (Sangeet): magenta cotton covered in teal-stitched shisha mirrors that catch the light as they
   move. A polished dholak lies below the invitation; every beat it plays sends a gold soundwave across the cloth,
   quiet at first and fuller as the evening builds. */
import { TAU, rng, cached, canvas, weave, fillTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Dholak Soundwave', theme: '#a3165f',
  fn: "'Yatra One','Rozha One',Georgia,serif", ft: "'Poppins','Helvetica Neue',Arial,sans-serif",
  vcol: ['#6e0c40', '#a3165f', '#1d8f8a'],
  demo: { event: { label: 'Sangeet' }, intro: { line2: 'Join us for the Sangeet of' }, closing: { english: 'Come with your songs and your dancing shoes, and your du’as.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Yatra+One&family=Poppins:ital,wght@0,400;0,500;1,400&display=swap');
body.x-dholak-soundwave{--bg:#a3165f;--ink:#2b1030;--soft:#5e3a5e;--name:#b0125f;--acc:#127a78;--door:#fff3e6;--seal:#127a78;--seal2:#2bb5ad;--sealInk:#fff3e6;--uiSoft:#fff3e6;
 --mk:linear-gradient(160deg,#127a78,#2bb5ad 45%,#127a78 70%,#7fe0d6)}
body.x-dholak-soundwave #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:${grainCSS(.14, 1.3)},radial-gradient(120% 90% at 50% 0%,#fffaf2,#fbead8);
 box-shadow:inset 0 0 0 3px #127a78,inset 0 0 0 8px #fff6ea,inset 0 0 0 9px rgba(176,18,95,.6),0 26px 60px rgba(40,0,25,.55),0 4px 12px rgba(40,0,25,.3)}
body.x-dholak-soundwave #card:after{content:"";position:absolute;inset:4px;border-radius:12px;pointer-events:none;
 background:radial-gradient(circle,#e8f6f5 0 2.2px,#7fa9b0 2.6px,transparent 3.4px) 0 0/22px 22px;-webkit-mask:linear-gradient(#000 0 0) top/100% 6px no-repeat,linear-gradient(#000 0 0) bottom/100% 6px no-repeat;mask:linear-gradient(#000 0 0) top/100% 6px no-repeat,linear-gradient(#000 0 0) bottom/100% 6px no-repeat;opacity:.9}
body.x-dholak-soundwave .nm{font-family:'Yatra One',serif;font-weight:400;line-height:1.1;text-shadow:0 1px 0 rgba(255,255,255,.6)}
body.x-dholak-soundwave .amp{color:#127a78}
body.x-dholak-soundwave .k{font-family:'Poppins',sans-serif;font-weight:500;letter-spacing:.26em;color:var(--acc);font-size:calc(clamp(10px,2.5cqw,13px)*var(--fs,1))}
body.x-dholak-soundwave .day,body.x-dholak-soundwave .tm,body.x-dholak-soundwave .vn{font-family:'Yatra One',serif;font-weight:400;color:#b0125f}
body.x-dholak-soundwave .rule{background:linear-gradient(90deg,transparent,#127a78,#d9a441,#127a78,transparent);height:2px}
body.x-dholak-soundwave .door{background:${grainCSS(.14, 1.3)},#fff3e6;box-shadow:inset 0 0 0 3px #127a78,0 20px 40px rgba(40,0,25,.45)}
body.x-dholak-soundwave .btn{background:rgba(255,243,230,.94);color:#2b1030}body.x-dholak-soundwave .btn.solid{background:#127a78;border-color:#127a78;color:#fff3e6}`,

  draw(api) {
    /* the cloth: magenta cotton with a lattice of shisha mirrors, each in a ring of teal and gold stitches */
    const MIR = () => cached(api, 'mirpos', () => { const W = api.W, H = api.H, s = Math.max(54, Math.min(W, H) * .12), L = [], r = rng(4);
      for (let y = -s * .5, row = 0; y < H + s; y += s * .86, row++) for (let x = (row % 2) * s * .5 - s * .5; x < W + s; x += s) L.push({ x, y, r: s * (.15 + r() * .02), p: r() * TAU, s });
      return L; });
    const cloth = () => cached(api, 'cloth', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), tile = weave('#a3165f', 192, 2, 8);
      fillTile(q, tile, 0, 0, W, H); const L = MIR(), r = rng(9);
      for (const m of L) { const { x, y, r: R, s } = m;
        /* stitched diamonds of teal between mirrors */
        q.strokeStyle = 'rgba(29,150,144,.85)'; q.lineWidth = 1.4; q.setLineDash([3, 2]);
        q.beginPath(); q.moveTo(x, y - s * .43); q.lineTo(x + s * .22, y - s * .21); q.lineTo(x, y); q.lineTo(x - s * .22, y - s * .21); q.closePath(); q.stroke(); q.setLineDash([]);
        /* buttonhole ring round the mirror */
        for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; q.strokeStyle = i % 2 ? 'rgba(25,140,136,.95)' : 'rgba(222,170,70,.95)'; q.lineWidth = 1.6;
          q.beginPath(); q.moveTo(x + Math.cos(a) * R * 1.05, y + Math.sin(a) * R * 1.05); q.lineTo(x + Math.cos(a) * R * 1.45, y + Math.sin(a) * R * 1.45); q.stroke(); }
        q.strokeStyle = 'rgba(255,220,140,.7)'; q.lineWidth = 1; q.beginPath(); q.arc(x, y, R * 1.5, 0, TAU); q.stroke();
        /* the mirror itself: dark glass reflecting the room */
        const mg = q.createRadialGradient(x - R * .3, y - R * .3, 0, x, y, R); mg.addColorStop(0, '#d9e4ea'); mg.addColorStop(.5, '#7a8c99'); mg.addColorStop(1, '#2c3440');
        q.fillStyle = mg; q.beginPath(); q.arc(x, y, R, 0, TAU); q.fill(); q.strokeStyle = 'rgba(0,0,0,.35)'; q.lineWidth = 1; q.stroke();
        for (let k = 0; k < 4; k++) { const a = r() * TAU; q.fillStyle = 'rgba(255,190,90,.9)'; q.beginPath(); q.arc(x + Math.cos(a) * R * 1.9, y + Math.sin(a) * R * 1.9, 1.3, 0, TAU); q.fill(); } }
      const sh = q.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.hypot(W, H) * .6); sh.addColorStop(0, 'rgba(255,120,180,.12)'); sh.addColorStop(1, 'rgba(40,0,20,.45)'); q.fillStyle = sh; q.fillRect(0, 0, W, H);
      return c; });
    /* the dholak, lying on its side: a polished sheesham barrel, two skins and a criss-cross of cotton rope with brass rings */
    const drum = (w) => cached(api, 'drum' + Math.round(w), () => { const h = w * .42, [c, q] = canvas(w * 1.1, h * 1.5), x0 = w * .05, y0 = h * .25, ex = w * .07;
      const body = new Path2D(); body.moveTo(x0 + ex, y0); body.bezierCurveTo(x0 + w * .35, y0 - h * .1, x0 + w * .65, y0 - h * .1, x0 + w - ex, y0); body.lineTo(x0 + w - ex, y0 + h);
      body.bezierCurveTo(x0 + w * .65, y0 + h * 1.1, x0 + w * .35, y0 + h * 1.1, x0 + ex, y0 + h); body.closePath();
      q.save(); q.shadowColor = 'rgba(30,0,15,.6)'; q.shadowBlur = w * .05; q.shadowOffsetY = w * .03; const wg = q.createLinearGradient(0, y0 - h * .1, 0, y0 + h * 1.1);
      wg.addColorStop(0, '#3a1608'); wg.addColorStop(.18, '#b06a34'); wg.addColorStop(.3, '#f1c08a'); wg.addColorStop(.42, '#8a4618'); wg.addColorStop(.8, '#4a1e08'); wg.addColorStop(1, '#220a02'); q.fillStyle = wg; q.fill(body); q.restore();
      /* wood grain */
      q.save(); q.clip(body); q.globalAlpha = .18; const r = rng(3); for (let i = 0; i < 40; i++) { const yy = y0 + r() * h; q.strokeStyle = r() < .5 ? '#1a0700' : '#ffd7a0'; q.lineWidth = .6 + r(); q.beginPath(); q.moveTo(x0, yy); q.bezierCurveTo(x0 + w * .3, yy - h * .05 * (yy - y0 - h / 2) / h, x0 + w * .7, yy - h * .05 * (yy - y0 - h / 2) / h, x0 + w, yy); q.stroke(); } q.restore();
      /* rope: cotton cord zig-zagging end to end, with brass tuning rings */
      const N = 9; for (let i = 0; i < N; i++) { const fa = i / N, fb = (i + .5) / N, ya = y0 + h * (.06 + fa * .88), yb = y0 + h * (.06 + fb * .88);
        for (const [xa, ya2, xb, yb2] of [[x0 + ex * 1.4, ya, x0 + w - ex * 1.4, yb], [x0 + w - ex * 1.4, yb, x0 + ex * 1.4, Math.min(y0 + h * .94, yb + h * .88 / N * .5)]]) {
          q.strokeStyle = 'rgba(60,30,20,.5)'; q.lineWidth = w * .009; q.beginPath(); q.moveTo(xa, ya2 + 1.5); q.lineTo(xb, yb2 + 1.5); q.stroke();
          const rg = q.createLinearGradient(xa, ya2 - 2, xa, ya2 + 2); rg.addColorStop(0, '#fff8ea'); rg.addColorStop(1, '#c9b9a0'); q.strokeStyle = rg; q.lineWidth = w * .007; q.beginPath(); q.moveTo(xa, ya2); q.lineTo(xb, yb2); q.stroke(); } }
      for (let i = 0; i < 7; i++) { const xx = x0 + w * (.3 + i * .015 * 0) + (i - 3) * w * .02 + w * .2, yy = y0 + h * (.15 + i * .12); const bg = q.createRadialGradient(xx - 2, yy - 2, 0, xx, yy, w * .02);
        bg.addColorStop(0, '#fff2b8'); bg.addColorStop(.5, '#c9962e'); bg.addColorStop(1, '#5a3a08'); q.strokeStyle = bg; q.lineWidth = w * .006; q.beginPath(); q.ellipse(xx, yy, w * .012, w * .02, 0, 0, TAU); q.stroke(); }
      /* the two skins: goat skin with a leather rim, the bass side with its dark paste */
      for (const [ex2, dir] of [[x0 + ex, -1], [x0 + w - ex, 1]]) { q.save(); const sk = q.createRadialGradient(ex2 + dir * ex * .3, y0 + h * .4, 0, ex2, y0 + h / 2, h * .55);
        sk.addColorStop(0, '#f6e7c8'); sk.addColorStop(1, '#bfa27a'); q.fillStyle = sk; q.beginPath(); q.ellipse(ex2, y0 + h / 2, ex * .9, h * .52, 0, 0, TAU); q.fill();
        q.strokeStyle = '#3a1a0a'; q.lineWidth = w * .014; q.stroke(); if (dir < 0) { q.fillStyle = 'rgba(30,20,15,.75)'; q.beginPath(); q.ellipse(ex2, y0 + h / 2, ex * .45, h * .24, 0, 0, TAU); q.fill(); } q.restore(); }
      return { c, h, x0, y0, ex }; });
    /* the rhythm: dha . ge na dha . ti na — eight steps a bar */
    const PAT = [1, 0, .6, .5, .9, 0, .55, .45], BPM = 104;
    const beat = t => { const st = t * BPM / 60 * 2, i = Math.floor(st), f = st - i; return PAT[((i % 8) + 8) % 8] * Math.exp(-f * 3.2); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      g.drawImage(cloth(), 0, 0, W, H);
      const live = smooth(0, 1, prog(api, u, 'card', 1, 3)), loud = live * (.35 + .65 * smooth(.1, .75, T.P)), b = beat(t) * loud;
      /* mirrors flash as the light moves */
      g.save(); g.globalCompositeOperation = 'lighter'; for (const m of MIR()) { const f = Math.pow(Math.max(0, Math.sin(t * .9 + m.p + m.x * .004 - m.y * .003)), 14) + b * .25 * (Math.sin(m.p * 3) > .3 ? 1 : 0);
        if (f > .04) { glow(g, m.x - m.r * .3, m.y - m.r * .3, m.r * (1.2 + f * 1.3), '#fff6e0', .6 * Math.min(1, f), 'lighter'); } } g.restore();
      /* the soundwave: gold bars mirrored round a line, across the cloth above and through the card */
      const bars = (y, amp, n) => { const bw = W / n; for (let i = 0; i < n; i++) { const x = i * bw + bw / 2, d = Math.abs(x - cx) / W, e = Math.exp(-d * d * 6),
          v = (.18 + .82 * Math.abs(Math.sin(i * 1.7 + t * 3.1) * Math.sin(i * .37 - t * 1.3))) * (0.25 + b * 1.1) * e * amp * loud; if (v < .5) continue;
          const gr = g.createLinearGradient(0, y - v, 0, y + v); gr.addColorStop(0, 'rgba(255,226,150,0)'); gr.addColorStop(.35, '#f4c25a'); gr.addColorStop(.5, '#fff1c4'); gr.addColorStop(.65, '#f4c25a'); gr.addColorStop(1, 'rgba(255,226,150,0)');
          g.fillStyle = gr; g.fillRect(x - bw * .3, y - v, bw * .6, v * 2); } };
      g.save(); g.shadowColor = 'rgba(255,200,90,.7)'; g.shadowBlur = 12; const n = Math.round(W / (api.mobile ? 9 : 7));
      bars(cy, Math.min(H * .2, C.h * .32), n); if (C.y > 70) bars(C.y * .48, C.y * .32, n); g.restore();
      /* the dholak below the card, rocking a little with each beat */
      const wide = C.x > 200, dw = wide ? Math.min(C.x * 1.25, 520) : Math.min(W * .9, Math.max(C.w * 1.35, 300)), D = drum(dw),
        ax = wide ? C.x * .52 : cx, ay = wide ? C.y + C.h * .72 : C.y + C.h + D.h * .25, rot = wide ? -.32 : 0, dx = ax - D.c.width / 2, dy = ay - D.c.height / 2;
      g.save(); g.translate(ax, ay); g.rotate(rot + Math.sin(t * 1.1) * .01 + b * .006); g.translate(-ax, -ay); g.drawImage(D.c, dx, dy);
      /* ripples off the bass skin on the strong beats */
      if (b > .05) { const sx = dx + D.x0 + D.ex, sy = dy + D.y0 + D.h / 2; for (let k = 1; k <= 3; k++) { g.strokeStyle = `rgba(255,230,170,${b * .35 / k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, D.h * .25 * k * (1 + (1 - b)), D.h * .55 * k * (1 + (1 - b)), 0, 0, TAU); g.stroke(); } }
      g.restore();
      glow(g, cx, cy, Math.max(W, H) * .5, '#ff6bb0', .12 + b * .12, 'soft-light');
      vignette(api, .5, '30,0,18', .4); grain(api, .05, t);
    };
  }
};
