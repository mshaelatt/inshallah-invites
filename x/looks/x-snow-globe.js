/* Snow Globe (Christmas): we look into a glass snow globe on a mantel. Inside, a small village at night with lit
   windows, snowy roofs and fir trees under a deep blue sky. When the card opens the globe is shaken: the snow is
   thrown up and settles slowly through the invitation, piling a little deeper on the ground. Outside the glass, the
   warm blur of a room with fairy lights. */
import { TAU, rng, noise, fbm, cached, canvas, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const PSALM = { label: 'A blessing', ayah: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', ayahMeaning: '', ayahRef: 'Psalm 118:24', short: 'This is the day which the LORD hath made; we will rejoice and be glad in it.', shortMeaning: '', dua: 'The LORD bless thee, and keep thee.', duaMeaning: 'Numbers 6:24' };

export default {
  name: 'Snow Globe', theme: '#0d1830',
  fn: "'Cinzel',Georgia,serif", ft: "'EB Garamond',Georgia,serif",
  vcol: ['#0d1830', '#1c2c52', '#c9d6ee'],
  demo: { groom: { name: 'The Thomas family', short: 'Thomases', parents: 'Merry Christmas' }, solo: true, event: { label: 'Christmas party' },
    bismillah: 'By the grace of God', topMeaning: '', arabic: false, ending: 'Merry Christmas', blessing: PSALM,
    intro: { line1: 'Merry Christmas', line2: 'Celebrate Christmas with' }, closing: { english: 'Come for carols, cake and good company.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
body.x-snow-globe{--bg:#0d1830;--ink:#2a1a14;--soft:#6a4e3e;--name:#8e1520;--acc:#a8802c;--door:#fbf7ef;--seal:#8e1520;--seal2:#c8303a;--sealInk:#fbf3e0;--uiSoft:#eef2fa;
 --mk:linear-gradient(160deg,#8a6420,#e8c56c 40%,#a67c2a 62%,#f0d488)}
body.x-snow-globe #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:${grainCSS(.12, 1.3)},linear-gradient(180deg,#fffdf8,#f5efe2);
 box-shadow:inset 0 0 0 8px #fffdf8,inset 0 0 0 10px #8e1520,inset 0 0 0 13px #fffdf8,inset 0 0 0 14px #2f5a3a,0 0 0 1px rgba(255,255,255,.4),0 26px 60px rgba(0,6,24,.55)}
body.x-snow-globe #card:after{content:"";position:absolute;inset:24px;border:1px solid rgba(168,128,44,.45);border-radius:3px;pointer-events:none}
body.x-snow-globe .door{background:${grainCSS(.12, 1.3)},#fbf7ef;box-shadow:inset 0 0 0 6px #fbf7ef,inset 0 0 0 8px #8e1520,0 20px 50px rgba(0,6,24,.45)}
body.x-snow-globe .k{font-family:'Cinzel',var(--serif);letter-spacing:.24em;color:#2f5a3a}
body.x-snow-globe .nm{font-weight:600;color:var(--name);letter-spacing:.02em}
body.x-snow-globe .amp{color:var(--acc)}
body.x-snow-globe .rule{background:linear-gradient(90deg,transparent,#a8802c,transparent)}
body.x-snow-globe .orn{color:#8e1520}
body.x-snow-globe .btn{background:rgba(251,247,239,.94);color:#2a1a14}body.x-snow-globe .btn.solid{background:#8e1520;border-color:#8e1520;color:#fbf3e0}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6, R = Math.hypot(W, H) * .47;
      return { R, cx: W / 2, cy: H * .52, ground: tall ? Math.min(H - 40, C.y + C.h + (H - C.y - C.h) * .62) : H * .86, tall, s: tall ? .55 : 1 }; };
    /* the room behind the glass: dark wood and the soft circles of fairy lights, out of focus */
    const room = () => cached(api, 'room', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), r = rng(8);
      const bg = q.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1610'); bg.addColorStop(.7, '#3a2014'); bg.addColorStop(1, '#1a0c06'); q.fillStyle = bg; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'lighter'; for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H * .7, rr = 10 + r() * 34, col = ['255,190,100', '255,150,80', '255,230,170'][i % 3];
        const g = q.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${col},.35)`); g.addColorStop(.8, `rgba(${col},.22)`); g.addColorStop(1, `rgba(${col},0)`); q.fillStyle = g; q.beginPath(); q.arc(x, y, rr, 0, TAU); q.fill(); }
      return c; });
    /* the village inside, drawn once: snow ground, houses with lit windows, fir trees */
    const village = G => cached(api, 'vil', () => { const W = api.W, H = api.H, [c, q] = canvas(W, H), r = rng(21), s = G.s, gy = G.ground;
      /* distant hills */
      q.fillStyle = '#25365e'; q.beginPath(); q.moveTo(0, gy); for (let x = 0; x <= W; x += 10) q.lineTo(x, gy - 60 * s - Math.sin(x * .006) * 40 * s - Math.sin(x * .017 + 2) * 16 * s); q.lineTo(W, gy); q.fill();
      q.fillStyle = '#c9d6ee'; q.globalAlpha = .25; q.fill(); q.globalAlpha = 1;
      const tree = (x, y, h) => { const w = h * .42; for (let k = 0; k < 4; k++) { const ty = y - h * (k * .22), tw = w * (1 - k * .2);
          q.fillStyle = k % 2 ? '#1c3a2a' : '#163224'; q.beginPath(); q.moveTo(x - tw, ty); q.lineTo(x, ty - h * .42); q.lineTo(x + tw, ty); q.closePath(); q.fill();
          q.fillStyle = 'rgba(240,246,255,.85)'; q.beginPath(); q.moveTo(x - tw, ty); q.quadraticCurveTo(x - tw * .5, ty - h * .05, x, ty - h * .02); q.quadraticCurveTo(x + tw * .5, ty - h * .07, x + tw, ty); q.quadraticCurveTo(x, ty - h * .1, x - tw, ty); q.fill();
          q.fillStyle = 'rgba(240,246,255,.9)'; q.beginPath(); q.moveTo(x - tw * .2, ty - h * .34); q.lineTo(x, ty - h * .42); q.lineTo(x + tw * .2, ty - h * .34); q.fill(); }
        q.fillStyle = '#2a1a10'; q.fillRect(x - h * .03, y, h * .06, h * .06); };
      const house = (x, y, w, h, col) => { const rh = h * .6;
        q.fillStyle = 'rgba(0,10,30,.35)'; q.beginPath(); q.ellipse(x + w * .55, y + 2, w * .75, h * .08, 0, 0, TAU); q.fill();
        const bd = q.createLinearGradient(x, 0, x + w, 0); bd.addColorStop(0, col); bd.addColorStop(1, '#141c30'); q.fillStyle = bd; q.fillRect(x, y - h, w, h);
        q.fillStyle = '#5a3a2a'; q.fillRect(x + w * .66, y - h - rh * .75, w * .12, rh * .5);
        q.fillStyle = '#3a2420'; q.beginPath(); q.moveTo(x - w * .08, y - h); q.lineTo(x + w / 2, y - h - rh); q.lineTo(x + w * 1.08, y - h); q.closePath(); q.fill();
        q.fillStyle = '#f2f6ff'; q.beginPath(); q.moveTo(x - w * .1, y - h + 2); q.lineTo(x + w / 2, y - h - rh - 3); q.lineTo(x + w * 1.1, y - h + 2); q.quadraticCurveTo(x + w * .8, y - h - rh * .3, x + w / 2, y - h - rh * .6); q.quadraticCurveTo(x + w * .2, y - h - rh * .35, x - w * .1, y - h + 2); q.fill();
        for (const [fx, fy] of [[.2, .35], [.6, .35], [.2, .7]]) { const wx = x + w * fx, wy = y - h * (1 - fy) - h * .12, ww = w * .2, wh = h * .22;
          q.save(); q.shadowColor = 'rgba(255,190,90,.9)'; q.shadowBlur = 12 * s; q.fillStyle = r() < .85 ? '#ffd07a' : '#6a5a50'; q.fillRect(wx, wy, ww, wh); q.restore();
          q.fillStyle = '#3a2a20'; q.fillRect(wx + ww / 2 - .6, wy, 1.2, wh); q.fillRect(wx, wy + wh / 2 - .6, ww, 1.2); q.fillStyle = '#f2f6ff'; q.fillRect(wx - 1, wy + wh, ww + 2, 2.5 * s + 1); }
        q.fillStyle = '#4a2a1a'; q.fillRect(x + w * .58, y - h * .4, w * .2, h * .4); q.save(); q.shadowColor = 'rgba(255,190,90,.8)'; q.shadowBlur = 8; q.fillStyle = '#ffcf7a'; q.fillRect(x + w * .66, y - h * .3, w * .04, w * .04); q.restore(); };
      /* trees behind, then houses along the street, then trees in front */
      for (let x = -20; x < W + 20; x += (18 + r() * 34) * s) tree(x, gy - (8 + r() * 26) * s, (40 + r() * 50) * s);
      let x = -10; const cols = ['#8a3a34', '#b8a88a', '#5a6a8a', '#7a4a3a', '#a89a7a', '#4a5a7a'];
      while (x < W) { const w = (44 + r() * 40) * s, h = (36 + r() * 30) * s; house(x, gy - r() * 10 * s, w, h, cols[Math.floor(r() * cols.length)]); x += w + (14 + r() * 46) * s; }
      /* a church with a steeple on one side */
      { const bx = G.tall ? W * .72 : W * .82, w = 60 * s, h = 70 * s; house(bx, gy - 4, w, h, '#c8bea8'); q.fillStyle = '#c8bea8'; q.fillRect(bx + w * .35, gy - h - 110 * s, w * .3, 80 * s);
        q.fillStyle = '#3a2420'; q.beginPath(); q.moveTo(bx + w * .3, gy - h - 110 * s); q.lineTo(bx + w * .5, gy - h - 170 * s); q.lineTo(bx + w * .7, gy - h - 110 * s); q.fill(); q.fillStyle = '#f2f6ff'; q.fillRect(bx + w * .3, gy - h - 112 * s, w * .4, 4 * s);
        q.save(); q.shadowColor = 'rgba(255,190,90,.9)'; q.shadowBlur = 10; q.fillStyle = '#ffd07a'; q.beginPath(); q.arc(bx + w * .5, gy - h - 92 * s, 7 * s, 0, TAU); q.fill(); q.restore(); }
      for (let x2 = -10; x2 < W + 10; x2 += (60 + r() * 120) * s) tree(x2, gy + (6 + r() * 14) * s, (50 + r() * 60) * s);
      /* the snow on the ground: soft drifts with blue shadow */
      const sn = q.createLinearGradient(0, gy, 0, H); sn.addColorStop(0, '#eef3ff'); sn.addColorStop(.4, '#c9d6ee'); sn.addColorStop(1, '#8a9cc4'); q.fillStyle = sn;
      q.beginPath(); q.moveTo(0, H); q.lineTo(0, gy + 10 * s); for (let x3 = 0; x3 <= W; x3 += 12) q.lineTo(x3, gy + 8 * s + Math.sin(x3 * .02) * 4 * s + Math.sin(x3 * .007) * 6 * s); q.lineTo(W, H); q.fill();
      return c; });
    const R0 = rng(77), FL = Array.from({ length: api.mobile ? 170 : 360 }, () => ({ x: R0(), y: R0(), up: .3 + R0() * .7, v: .015 + R0() * .03, s: .6 + Math.pow(R0(), 2) * 2.6, ph: R0() * TAU, sw: .3 + R0() }));
    const flakes = (g, G, shake, t, seed) => { const W = api.W, H = api.H, top = G.cy - G.R;
      for (const f of FL) { const dt = shake, x0 = f.x * W, yl = G.ground + 6 - (1 - f.y) * 6;
        /* thrown up by the shake, slowed by the water, then sinking with a slow swirl */
        const lift = (G.ground - top) * f.up * Math.exp(-dt * .9) * smooth(0, .4, dt), fall = dt * f.v * H * .9, y0 = top + f.y * (G.ground - top);
        let y = y0 - lift + fall; if (y > yl) y = top + ((y - top) % (yl - top)); let x = x0 + Math.sin(t * f.sw + f.ph) * 18 * f.sw + Math.sin(dt * 1.7 + f.ph) * 60 * Math.exp(-dt * .5);
        g.fillStyle = `rgba(255,255,255,${.55 + f.s * .15})`; g.beginPath(); g.arc(x, y, f.s * G.s * 1.3, 0, TAU); g.fill(); } };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), G = geo();
      g.drawImage(room(), 0, 0);
      /* the shakes: at the opening, and a gentle one at the end */
      const so = api.seg('open') || api.seg('invite'), se = api.seg('end'), d1 = so ? T.raw - so.a + .3 : 99, d2 = se ? T.raw - se.a : -1;
      const shake = d2 > 0 ? d2 : Math.max(0, d1), jig = (d => d > 0 && d < 1.4 ? Math.sin(d * 26) * (1 - d / 1.4) * 10 : 0)(d2 > 0 ? d2 : d1);
      g.save(); g.translate(jig, jig * .3);
      /* inside the glass */
      g.save(); g.beginPath(); g.arc(G.cx, G.cy, G.R, 0, TAU); g.clip();
      const sky = g.createLinearGradient(0, G.cy - G.R, 0, G.ground); sky.addColorStop(0, '#081028'); sky.addColorStop(.6, '#13244a'); sky.addColorStop(1, '#2c4070'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      glow(g, G.cx, G.ground - 30, G.R * .9, '#ffcf8a', .12, 'lighter');
      g.drawImage(village(G), 0, 0);
      /* new snow piles up on the ground as it settles */
      const pile = smooth(0, 1, T.P) * 10 * G.s; if (pile > .5) { g.fillStyle = 'rgba(244,248,255,.9)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 14) g.lineTo(x, G.ground + 10 * G.s - pile * (.7 + .3 * Math.sin(x * .03))); g.lineTo(W, H); g.fill(); }
      if (d1 < 99) flakes(g, G, d2 > 0 ? 3 + d2 * .4 : shake, t);
      else { /* before the shake a little snow already floats */ g.fillStyle = 'rgba(255,255,255,.7)'; const r = rng(3); for (let i = 0; i < 40; i++) { const x = r() * W, y = G.cy - G.R + r() * (G.ground - G.cy + G.R) + Math.sin(t * .5 + i) * 6; g.beginPath(); g.arc(x, y, 1 + r() * 1.5, 0, TAU); g.fill(); } }
      /* the glass: dark at the edge where it bends the light, a rim of light and the reflection of a window */
      const ed = g.createRadialGradient(G.cx, G.cy, G.R * .72, G.cx, G.cy, G.R); ed.addColorStop(0, 'rgba(10,20,40,0)'); ed.addColorStop(.85, 'rgba(10,20,40,.25)'); ed.addColorStop(1, 'rgba(200,220,255,.35)'); g.fillStyle = ed; g.fillRect(0, 0, W, H);
      g.restore();
      g.strokeStyle = 'rgba(230,240,255,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(G.cx, G.cy, G.R - 2, Math.PI * 1.05, Math.PI * 1.55); g.stroke();
      g.strokeStyle = 'rgba(230,240,255,.2)'; g.lineWidth = 6; g.beginPath(); g.arc(G.cx, G.cy, G.R - 8, Math.PI * .1, Math.PI * .4); g.stroke();
      g.save(); g.globalCompositeOperation = 'screen'; g.translate(G.cx - G.R * .55, G.cy - G.R * .55); g.rotate(-.6);
      const sp = g.createRadialGradient(0, 0, 0, 0, 0, G.R * .35); sp.addColorStop(0, 'rgba(255,255,255,.22)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.scale(1, .45); g.beginPath(); g.arc(0, 0, G.R * .35, 0, TAU); g.fill(); g.restore();
      g.restore();
      vignette(api, .45, '4,8,20', .45); grain(api, .04, t);
    };
  }
};
