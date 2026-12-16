/* Glass & Mist (Perfume launch): the card is the frosted glass of a perfume bottle standing on a pale stone shelf,
   with a gold collar and an atomiser above it. Pale lilac scent shows through the frosting and sways a little.
   With each part of the invitation the atomiser is pressed and a fine mist sprays out, spreads and fades into the
   lilac air; light through the glass lays a soft caustic on the shelf. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, grainCSS } from '../lib.js';

const PARTS = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'];

export default {
  name: 'Glass & Mist', theme: '#efe9f4',
  fn: "'Cormorant Garamond',Georgia,serif", ft: "'Jost','Helvetica Neue',Arial,sans-serif",
  vcol: ['#d9cfe6', '#efe9f4', '#ffffff'],
  demo: { groom: { name: 'Noor Lilac', short: 'Lilac', parents: 'a new fragrance by Al Noor Perfumes' }, solo: true, event: { label: 'Perfume launch' },
    bismillah: false, arabic: false, ending: 'Wear it well', blessing: { show: false },
    intro: { line1: 'A scent you will remember', line2: 'You are invited to the launch of' }, closing: { english: 'Every guest leaves with a sample.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&family=Jost:wght@300;400;500&display=swap');
body.x-glass-mist{--bg:#efe9f4;--ink:#3b2f4a;--soft:#6c5f7c;--name:#3a2a52;--acc:#9a7a3e;--door:rgba(250,247,253,.85);--seal:#c9a35a;--seal2:#f3dfae;--sealInk:#3b2f4a;--uiSoft:#3b2f4a;
 --mk:linear-gradient(110deg,#9a7a3e,#e8cf8e 45%,#9a7a3e)}
body.x-glass-mist #card{top:56%;height:min(64svh,600px);width:min(80vw,400px)}
@media(max-width:600px){body.x-glass-mist #card{top:57%;height:min(64svh,560px);width:min(84vw,380px)}}
body.x-glass-mist #card:before{content:"";position:absolute;inset:0;border-radius:38px 38px 30px 30px;background:${grainCSS(.12, 1.6)},linear-gradient(160deg,rgba(255,255,255,.5),rgba(244,238,252,.32) 45%,rgba(255,255,255,.42));
 -webkit-backdrop-filter:blur(16px) saturate(1.25);backdrop-filter:blur(16px) saturate(1.25);
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.85),inset 16px 0 26px -6px rgba(255,255,255,.6),inset -14px 0 26px -6px rgba(140,110,180,.28),inset 0 -18px 30px -10px rgba(150,120,190,.35),0 30px 60px rgba(90,70,120,.22)}
body.x-glass-mist #card:after{content:"";position:absolute;left:9%;top:6%;width:7%;height:62%;border-radius:40px;background:linear-gradient(180deg,rgba(255,255,255,.7),rgba(255,255,255,0));filter:blur(3px);pointer-events:none}
body.x-glass-mist .door{background:linear-gradient(160deg,rgba(255,255,255,.75),rgba(240,234,250,.65));-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 14px 30px rgba(90,70,120,.18)}
body.x-glass-mist .door.l{border-radius:38px 0 0 30px}body.x-glass-mist .door.r{border-radius:0 38px 30px 0}
body.x-glass-mist .k{font-family:'Jost',sans-serif;font-weight:400;letter-spacing:.34em;color:var(--acc)}
body.x-glass-mist .nm{font-weight:500;color:var(--name)}
body.x-glass-mist .l1,body.x-glass-mist .en,body.x-glass-mist .msg,body.x-glass-mist .par{font-weight:300}
body.x-glass-mist .rule{height:1px;background:linear-gradient(90deg,transparent,#c9a35a,transparent)}
body.x-glass-mist .orn{color:var(--acc)}
body.x-glass-mist .btn{background:rgba(255,255,255,.85);color:#3b2f4a}body.x-glass-mist .btn.solid{background:#3b2f4a;border-color:#3b2f4a;color:#fff}`,

  draw(api) {
    const R = rng(9), DROPS = Array.from({ length: 140 }, () => ({ a: (R() - .5) * .5, v: .4 + R() * .9, s: .5 + R() * 1.4, k: R() }));
    const PUFF = Array.from({ length: 12 }, () => ({ a: (R() - .5) * .6, v: .3 + R() * .7, s: .6 + R() * .8, k: R() }));
    const shelf = () => cached(api, 'shelf', () => { const [w, h] = lowres(api, .45), n = noise(5); return field(w, h, (x, y) => { const m = fbm(n, x * 5, y * 14, 4), k = .96 + (m - .5) * .06; return [238 * k, 233 * k, 240 * k]; }); });
    const puffImg = () => cached(api, 'puff', () => { const s = 128, [c, q] = canvas(s, s), gr = q.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); gr.addColorStop(0, 'rgba(196,172,236,.75)'); gr.addColorStop(.5, 'rgba(206,186,240,.3)'); gr.addColorStop(1, 'rgba(220,205,248,0)'); q.fillStyle = gr; q.fillRect(0, 0, s, s); return c; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile, cx = C.x + C.w / 2, floor = C.y + C.h;
      /* the room: pale lilac air, lighter above, and a stone shelf the bottle stands on */
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6f2fa'); bg.addColorStop(.6, '#e9e1f1'); bg.addColorStop(1, '#ddd2e8'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      glow(g, W * .2, H * .15, Math.max(W, H) * .5, '#ffffff', .5, 'source-over');
      const sy = floor - C.h * .03; g.save(); g.beginPath(); g.rect(0, sy, W, H - sy); g.clip(); g.drawImage(shelf(), 0, 0, W, H); const sg = g.createLinearGradient(0, sy, 0, H); sg.addColorStop(0, 'rgba(255,255,255,.5)'); sg.addColorStop(1, 'rgba(120,100,150,.15)'); g.fillStyle = sg; g.fillRect(0, sy, W, H); g.restore();
      g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(0, sy, W, 1);
      /* the bottle's shadow and the caustic its glass throws on the shelf */
      g.save(); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(80,60,110,.28)'; g.beginPath(); g.ellipse(cx + C.w * .18, floor + 4, C.w * .6, Math.max(8, C.h * .03), 0, 0, TAU); g.fill(); g.restore();
      glow(g, cx - C.w * .05, floor + Math.min(30, (H - floor) * .4), C.w * .55, '#b48ee0', .35, 'source-over'); glow(g, cx - C.w * .1, floor + 10, C.w * .2, '#ffffff', .5);
      /* the scent inside, seen through the frosting: a lilac fill with a gently swaying surface */
      const lvl = C.y + C.h * .32, sw = Math.sin(t * .7) * C.h * .008; g.save(); g.beginPath(); g.roundRect(C.x + 6, C.y, C.w - 12, C.h - 6, [32, 32, 26, 26]); g.clip();
      g.beginPath(); g.moveTo(C.x, lvl + sw); for (let x = 0; x <= 1.001; x += .05) g.lineTo(C.x + x * C.w, lvl + sw * (1 - 2 * x) + Math.sin(x * 9 + t * 1.3) * 1.5); g.lineTo(C.x + C.w, floor); g.lineTo(C.x, floor); g.closePath();
      const lq = g.createLinearGradient(C.x, lvl, C.x + C.w, floor); lq.addColorStop(0, '#c7a9ec'); lq.addColorStop(.5, '#a983dc'); lq.addColorStop(1, '#d8c2f4'); g.fillStyle = lq; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.stroke(); g.restore();
      /* neck, gold collar and the atomiser, standing on the card's top edge */
      const nw = C.w * .2, nh = Math.min(C.y * .12, 16), cw = C.w * .3, ch = Math.min(C.y * .3, 44), pw = C.w * .17, ph = Math.min(C.y * .2, 30);
      const press = PARTS.reduce((m, k) => { const s = api.seg(k); if (!s) return m; const d = T.raw - s.a; return Math.max(m, d > 0 && d < .6 ? Math.sin(d / .6 * Math.PI) : 0); }, 0);
      const ny = C.y - nh, cy = ny - ch, py = cy - ph + press * ph * .25;
      const metal = (x, w) => { const m = g.createLinearGradient(x, 0, x + w, 0); m.addColorStop(0, '#8a6a32'); m.addColorStop(.2, '#f6e2a8'); m.addColorStop(.4, '#c9a35a'); m.addColorStop(.7, '#fff3cf'); m.addColorStop(1, '#7a5c28'); return m; };
      g.fillStyle = 'rgba(240,234,250,.85)'; g.fillRect(cx - nw / 2, ny, nw, nh + 2); g.strokeStyle = 'rgba(255,255,255,.9)'; g.strokeRect(cx - nw / 2, ny, nw, nh + 2);
      g.save(); g.shadowColor = 'rgba(80,60,40,.3)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillStyle = metal(cx - cw / 2, cw); g.beginPath(); g.roundRect(cx - cw / 2, cy, cw, ch, 4); g.fill(); g.restore();
      g.strokeStyle = 'rgba(110,80,30,.35)'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { const y = cy + ch * i / 5; g.beginPath(); g.moveTo(cx - cw / 2, y); g.lineTo(cx + cw / 2, y); g.stroke(); }
      g.fillStyle = metal(cx - pw * .25, pw * .5); g.fillRect(cx - pw * .12, py + ph * .6, pw * .24, cy - py - ph * .6 + 1);
      g.fillStyle = metal(cx - pw / 2, pw); g.beginPath(); g.roundRect(cx - pw / 2, py, pw, ph * .75, [8, 8, 3, 3]); g.fill();
      const nx = cx - pw / 2, nyz = py + ph * .36; g.fillStyle = '#3a2a14'; g.beginPath(); g.arc(nx + 3, nyz, 1.8, 0, TAU); g.fill();
      /* the mist: each press sends a cone of fine droplets out of the nozzle, then a slow cloud that spreads and fades */
      const dir = -1, reach = Math.max(C.x - 20, W * .4);
      for (const k of PARTS) { const s = api.seg(k); if (!s) continue; const d = T.raw - s.a; if (d < 0 || d > 9) continue;
        g.save(); g.globalCompositeOperation = 'source-over';
        for (const p of PUFF) { const e = 1 - Math.exp(-d * p.v * .9), x = nx + dir * e * reach * (.5 + p.k * .7), y = nyz + Math.sin(p.a) * e * reach * .5 - d * 4, r = 20 + e * reach * .45 * p.s, a = Math.max(0, 1 - d / 9) * Math.min(1, d * 3) * .6;
          if (a <= 0) continue; g.globalAlpha = a; g.drawImage(puffImg(), x - r, y - r, r * 2, r * 2); }
        if (d < 2.2) { const n = mob ? 70 : 140; g.fillStyle = '#a98bd6';
          for (let i = 0; i < n; i++) { const p = DROPS[i], e = 1 - Math.exp(-d * 2.4 * p.v), x = nx + dir * e * reach * .9 * p.v, y = nyz + Math.tan(p.a) * e * reach * .9 * p.v + d * d * 6 * p.k;
            g.globalAlpha = Math.max(0, 1 - d / 2.2) * .75; g.beginPath(); g.arc(x, y, p.s * (1 + e), 0, TAU); g.fill(); } }
        g.restore(); }
      /* a lilac haze that slowly fills the air as the scent spreads */
      glow(g, C.x * .5, C.y + C.h * .3, Math.max(W * .45, 240), '#cdb4ee', .12 + T.P * .18, 'source-over');
      vignette(api, .12, '80,60,110', .5); grain(api, .03, t);
    };
  }
};
