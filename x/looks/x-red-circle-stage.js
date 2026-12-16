/* Red Circle Stage (Talks): a dark theatre stage. Black acoustic panels behind, worn dark floorboards, and in the middle
   one round red wool rug. The house is dark at first; as the invitation opens a single spotlight snaps on from above,
   a cone of light in the haze with dust drifting through it, pooling on the rug. Footlights glow along the stage lip,
   and at the ending a warm wash comes up. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, motes, at, smooth, glow } from '../lib.js';

export default {
  name: 'Red Circle Stage', theme: '#0b0b0c',
  fn: "'Inter','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#141416', '#0a0a0b', '#d8231a'],
  demo: { groom: { name: 'Calicut Talks 2027', short: 'Calicut Talks', parents: 'by Al Noor Youth Forum' }, solo: true, event: { label: 'Talks evening' },
    bismillah: false, arabic: false, ending: 'See you in the front row.', blessing: { show: false },
    intro: { line1: 'Ten speakers, one stage', line2: 'You are invited to' }, closing: { english: 'Seats are limited. Please arrive 20 minutes early.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;800;900&display=swap');
body.x-red-circle-stage{--bg:#0b0b0c;--ink:#f4f2ee;--soft:#a9a6a0;--name:#ffffff;--acc:#e32b1f;--door:#141416;--seal:#d8231a;--seal2:#f0473b;--sealInk:#ffffff;--uiSoft:#f4f2ee;
 --mk:linear-gradient(90deg,#e32b1f,#ff5a4a)}
body.x-red-circle-stage #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:radial-gradient(120% 70% at 50% 0%,rgba(255,255,255,.07),rgba(255,255,255,0) 60%),#141416;
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),0 30px 60px rgba(0,0,0,.6)}
body.x-red-circle-stage #card:after{content:"";position:absolute;left:50%;top:6.5%;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#e32b1f;box-shadow:0 0 18px rgba(227,43,31,.6);pointer-events:none}
body.x-red-circle-stage .nm{font-weight:900;letter-spacing:-.035em;line-height:1;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-red-circle-stage .amp{font-weight:300;color:#e32b1f}
body.x-red-circle-stage .k{font-weight:800;letter-spacing:.3em;color:#e32b1f}
body.x-red-circle-stage .day{font-weight:900;letter-spacing:-.06em}
body.x-red-circle-stage .tm,body.x-red-circle-stage .vn{font-weight:800;letter-spacing:-.03em}
body.x-red-circle-stage .mon{font-weight:600}
body.x-red-circle-stage .l1,body.x-red-circle-stage .par,body.x-red-circle-stage .wd,body.x-red-circle-stage .pl,body.x-red-circle-stage .en,body.x-red-circle-stage .msg{font-style:normal;font-weight:400}
body.x-red-circle-stage .en{font-weight:800;letter-spacing:-.02em;color:#fff}
body.x-red-circle-stage .rule{height:3px;background:#e32b1f;width:40px}
body.x-red-circle-stage .orn{color:#e32b1f}
body.x-red-circle-stage .door{background:#141416;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
body.x-red-circle-stage #seal{font-weight:900}
body.x-red-circle-stage #cardHint{color:#8f8c86}
body.x-red-circle-stage .btn{background:#1d1d20;color:#f4f2ee;border-color:rgba(255,255,255,.14)}body.x-red-circle-stage .btn.solid{background:#e32b1f;color:#fff;border-color:#e32b1f}`,

  draw(api) {
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || W < 600, below = H - C.y - C.h;
      const rx = mob ? Math.min(W * .46, 190) : Math.min(W * .34, C.w * .95), ry = rx * .2, cy = mob ? C.y + C.h + below * .55 : Math.min(H - ry * 1.15, C.y + C.h + ry * .25);
      const floorY = cy - ry * 2.4; return { rx, ry, cy, cx: W / 2, floorY, mob }; };
    /* back wall: tall acoustic panels with fine fabric */
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(5), pw = Math.max(18, w / 14);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 3, py / 3, 2), seam = Math.min(px % pw, pw - px % pw) < 1 ? .55 : 1, k = (14 + v * 6) * seam; return [k, k, k * 1.08]; }); });
    /* worn floorboards in perspective, made once */
    const floor = () => cached(api, 'floor', () => { const W = api.W, H = api.H, G = geo(), [c, g] = canvas(W, H - G.floorY + 2), n = noise(17), r = rng(4);
      const fh = c.height; g.fillStyle = '#17110d'; g.fillRect(0, 0, W, fh);
      for (let i = -30; i <= 30; i++) { const x0 = W / 2 + i * W * .02, x1 = W / 2 + i * W * .09; g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x1, fh); g.stroke();
        g.strokeStyle = `rgba(120,90,60,${.05 + r() * .06})`; g.beginPath(); g.moveTo(x0 + 2, 0); g.lineTo(x1 + 5, fh); g.stroke(); }
      for (let k = 0; k < 900; k++) { const y = Math.pow(r(), .8) * fh, x = r() * W; g.fillStyle = `rgba(${r() < .5 ? '255,240,220' : '0,0,0'},${.03 + r() * .05})`; g.fillRect(x, y, 2 + r() * 30 * (y / fh + .2), 1); }
      const sh = g.createLinearGradient(0, 0, 0, fh); sh.addColorStop(0, 'rgba(0,0,0,.65)'); sh.addColorStop(1, 'rgba(0,0,0,.1)'); g.fillStyle = sh; g.fillRect(0, 0, W, fh); return c; });
    /* the red wool rug, seen at an angle */
    const rug = () => cached(api, 'rug', () => { const G = geo(), w = Math.ceil(G.rx * 2 + 8), h = Math.ceil(G.ry * 2 + 14), [c, g] = canvas(w, h), r = rng(9);
      g.save(); g.fillStyle = 'rgba(0,0,0,.55)'; g.filter = 'blur(4px)'; g.beginPath(); g.ellipse(w / 2, h / 2 + 4, G.rx, G.ry + 2, 0, 0, TAU); g.fill(); g.restore();
      g.fillStyle = '#7a0f0b'; g.beginPath(); g.ellipse(w / 2, h / 2 + 2.5, G.rx, G.ry, 0, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(w / 2, h / 2, G.rx, G.ry, 0, 0, TAU); g.clip(); g.fillStyle = '#c4160f'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < w * h * .5; k++) { g.fillStyle = r() < .5 ? `rgba(255,90,70,${r() * .12})` : `rgba(60,0,0,${r() * .16})`; g.fillRect(r() * w, r() * h, 1.2, 1.2); }
      g.strokeStyle = 'rgba(60,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, h / 2, G.rx - 3, G.ry - 1, 0, 0, TAU); g.stroke(); g.restore(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, G = geo();
      const s0 = api.seg('open') || api.seg('invite'), se = api.seg('end');
      /* the spotlight snaps on with a little flicker, then holds */
      const on0 = s0 ? raw - s0.a - .15 : 1, on = on0 <= 0 ? 0 : on0 < .25 ? (Math.sin(on0 * 90) > 0 ? .8 : .25) : smooth(.25, .7, on0) * .15 + .85, wash = se ? smooth(0, 1, (raw - se.a - .5) / 1.5) : 0;
      g.drawImage(wall(), 0, 0, W, G.floorY + 1); g.drawImage(floor(), 0, G.floorY);
      /* stage lip and footlights */
      g.fillStyle = '#060504'; g.fillRect(0, H - 6, W, 6);
      for (let i = 0; i < 9; i++) glow(g, (i + .5) / 9 * W, H + 4, G.mob ? 40 : 70, '#ffb060', .22 + .1 * on);
      const R = rug(); g.save(); g.globalAlpha = 1; g.drawImage(R, G.cx - R.width / 2, G.cy - R.height / 2); g.restore();
      /* the pool of light on the rug and floor */
      g.save(); g.globalCompositeOperation = 'lighter'; const pr = G.rx * 1.25, pg = g.createRadialGradient(G.cx, G.cy, 0, G.cx, G.cy, pr);
      pg.addColorStop(0, `rgba(255,236,210,${.42 * on})`); pg.addColorStop(.6, `rgba(255,220,190,${.18 * on})`); pg.addColorStop(1, 'rgba(255,220,190,0)');
      g.setTransform(g.getTransform().translate(G.cx, G.cy).scale(1, G.ry / G.rx).translate(-G.cx, -G.cy)); g.fillStyle = pg; g.fillRect(G.cx - pr, G.cy - pr, pr * 2, pr * 2); g.restore();
      /* the cone of light through the haze, from a lamp high above */
      if (on > 0) { const lx = G.mob ? W * .08 : Math.min(W * .2, C.x * .45), ly = -H * .08; g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 12; i++) { const sp = G.rx * (.22 + i * .045), lg = g.createLinearGradient(lx, ly, G.cx, G.cy), a = .022 * on * (1 + .12 * Math.sin(t * .6 + i));
          lg.addColorStop(0, `rgba(255,244,228,${a * 1.6})`); lg.addColorStop(.7, `rgba(255,240,220,${a})`); lg.addColorStop(1, `rgba(255,240,220,${a * .5})`);
          g.fillStyle = lg; g.beginPath(); g.moveTo(lx - 4 - i, ly); g.lineTo(lx + 4 + i, ly); g.lineTo(G.cx + sp, G.cy); g.lineTo(G.cx - sp, G.cy); g.closePath(); g.fill(); }
        glow(g, lx, ly + 6, 90, '#fff4e0', .5 * on);
        motes(api, t, G.mob ? 30 : 80, '#fff3e0', 5, .6 * on, { x: Math.min(lx, G.cx - G.rx), y: 0, w: Math.abs(G.cx + G.rx - Math.min(lx, G.cx - G.rx)), h: G.cy }); g.restore(); }
      /* the warm wash at the ending */
      if (wash > 0) glow(g, W / 2, H * .45, Math.max(W, H) * .8, '#ff9a50', .14 * wash);
      vignette(api, .55 + .25 * (1 - on), '0,0,0', .25); grain(api, .06, t);
    };
  }
};
