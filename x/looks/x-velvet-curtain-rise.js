/* Velvet Curtain Rise (Theatre Premiere): a proscenium hung with heavy crimson velvet. The house is dark and the
   curtain closed; as the invitation opens the two halves are drawn up and aside in deep swags, their folds bunching
   as they go, gold fringe swinging at the hem. Footlights come up along the edge of the boards, a follow-spot finds
   the card, and dust turns in its beam. A swagged pelmet with gold braid crowns the stage throughout. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, motes, at, smooth, wood } from '../lib.js';

export default {
  name: 'Velvet Curtain Rise', theme: '#140406',
  fn: "'Playfair Display',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#140406', '#3a070d', '#c9a24a'],
  demo: { groom: { name: 'The Lamp of Malabar', short: 'The Lamp', parents: 'a new play by Al Noor Theatre Company' }, solo: true, event: { label: 'Opening night' },
    bismillah: false, arabic: false, ending: 'Curtain up.', blessing: { show: false },
    intro: { line1: 'Curtain up', line2: 'You are invited to the opening night of' }, closing: { english: 'Please be seated ten minutes before curtain up.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;1,400&family=Playfair+Display+SC:wght@400;700&display=swap');
body.x-velvet-curtain-rise{--bg:#140406;--ink:#22150c;--soft:#6a5440;--name:#1a0f08;--acc:#8e1b22;--door:#f4ead4;--seal:#8e1b22;--seal2:#b8323a;--sealInk:#f7e7c4;--uiSoft:#f2e2c2;
 --mk:linear-gradient(100deg,#a57a2a,#f3dc9a 45%,#a57a2a 75%,#e9cc83)}
body.x-velvet-curtain-rise #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:radial-gradient(120% 80% at 50% 30%,#fbf4e2,#efe2c4);
 box-shadow:inset 0 0 0 9px #f7eed8,inset 0 0 0 10px #b8913f,inset 0 0 0 13px #f7eed8,inset 0 0 0 13.6px rgba(184,145,63,.6),0 30px 80px rgba(0,0,0,.7)}
body.x-velvet-curtain-rise .nm{font-weight:700;line-height:1.05;letter-spacing:-.01em;font-size:calc(clamp(28px,9cqw,54px)*var(--fs,1))}
body.x-velvet-curtain-rise .amp{font-style:italic;color:var(--acc)}
body.x-velvet-curtain-rise .k{font-family:'Playfair Display SC',serif;letter-spacing:.22em;color:var(--acc)}
body.x-velvet-curtain-rise .day{font-family:'Playfair Display',serif;font-weight:500}
body.x-velvet-curtain-rise .tm,body.x-velvet-curtain-rise .vn{font-family:'Playfair Display',serif;font-weight:500}
body.x-velvet-curtain-rise .rule{height:1px;background:linear-gradient(90deg,transparent,#b8913f,transparent)}
body.x-velvet-curtain-rise .orn{color:#b8913f}
body.x-velvet-curtain-rise .door{background:linear-gradient(90deg,#5a0910,#8e1b22 30%,#5a0910 60%,#8e1b22);box-shadow:inset 0 0 0 1px rgba(201,162,74,.5)}
body.x-velvet-curtain-rise #seal{font-family:'Playfair Display',serif;font-style:italic}
body.x-velvet-curtain-rise .btn{background:#f7eed8;color:#22150c;border-color:rgba(184,145,63,.5)}body.x-velvet-curtain-rise .btn.solid{background:#8e1b22;color:#f7eed8;border-color:#8e1b22}`,

  draw(api) {
    /* the velvet: deep vertical folds, crushed pile, and a soft sheen on the crest of each fold */
    const velvet = (w, h, folds, seed) => { const n = noise(seed), n2 = noise(seed + 5);
      return field(w, h, (x, y) => { const warp = fbm(n, x * 3, y * 1.2, 3) * .9, ph = (x * folds + warp) * TAU, c = Math.cos(ph), f = .5 + .5 * c;
        const crest = Math.pow(f, 1.6), deep = Math.pow(1 - f, 3), pile = fbm(n2, x * 90, y * 40, 2), k = .28 + crest * .72 - deep * .2 + (pile - .5) * .1, sh = Math.pow(f, 14) * .22;
        return [Math.min(255, 168 * k + 90 * sh), 20 * k + 40 * sh, 30 * k + 40 * sh]; }); };
    const half = () => cached(api, 'half', () => { const [w, h] = lowres(api, .32); return velvet(Math.ceil(w * .5), h, api.W < 600 ? 4.5 : 7, 3); });
    const pel = () => cached(api, 'pel', () => { const [w, h] = lowres(api, .32); return velvet(w, Math.ceil(h * .2), api.W < 600 ? 10 : 18, 9); });
    const boards = () => cached(api, 'boards', () => { const [w, h] = lowres(api, .4); return wood(w, Math.ceil(h * .25), ['#5b3a22', '#2a170b'], 4); });
    const fringe = (g, x0, x1, y, t, sw) => { const step = 3.2; g.lineWidth = 1.4; for (let x = x0; x < x1; x += step) { const s = Math.sin(x * .07 + t * 2) * sw;
      g.strokeStyle = (Math.floor(x / step) % 3) ? '#b8913f' : '#e8cb7c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + 14); g.stroke(); }
      g.fillStyle = '#c9a24a'; g.fillRect(x0, y - 3, x1 - x0, 4); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = W < 600, T = at(api, u), s0 = (api.seg('open') || api.seg('invite')).a, op = (d, n) => smooth(0, 1, (T.raw - s0 - d) / n), k = op(.2, 3.2), P = T.P;
      /* the dark stage and the back wall */
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#060203'); bg.addColorStop(1, '#1a0b07'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      const fy = mob ? C.y + C.h + (H - C.y - C.h) * .35 : Math.min(H * .9, C.y + C.h + 18);
      g.drawImage(boards(), 0, fy, W, H - fy); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, fy, W, H - fy);
      /* footlights along the front of the boards */
      const fl = op(.6, 2); if (fl > 0) { const n = mob ? 7 : 14; for (let i = 0; i < n; i++) { const x = (i + .5) / n * W, fk = .85 + .15 * Math.sin(t * 7 + i * 3);
        glow(g, x, H - 4, Math.min(220, W / n * 2.2), '#ffcf7a', .2 * fl * fk); g.fillStyle = `rgba(255,236,190,${.9 * fl})`; g.beginPath(); g.ellipse(x, H - 3, 9, 3, 0, 0, TAU); g.fill(); }
        const up = g.createLinearGradient(0, H, 0, H * .35); up.addColorStop(0, `rgba(255,190,110,${.18 * fl})`); up.addColorStop(1, 'rgba(255,190,110,0)'); g.fillStyle = up; g.fillRect(0, 0, W, H); }
      /* the follow-spot on the card */
      const sp = op(1.2, 1.5); if (sp > 0) { const cx = C.x + C.w / 2, cy = C.y + C.h * .5, R = Math.max(C.w, C.h) * .85;
        g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(cx, cy, R * .3, cx, cy, R); q.addColorStop(0, `rgba(255,236,200,${.22 * sp})`); q.addColorStop(.85, `rgba(255,236,200,${.12 * sp})`); q.addColorStop(1, 'rgba(255,236,200,0)');
        g.fillStyle = q; g.beginPath(); g.ellipse(cx, cy, R, R * 1.05, 0, 0, TAU); g.fill(); g.restore(); motes(api, t, mob ? 26 : 50, '#fff1d0', 5, .35 * sp, { x: cx - R, y: cy - R, w: R * 2, h: R * 2 }); }
      /* the two halves of the curtain, drawn up and aside */
      const tex = half(), top = mob ? H * .07 : H * .12, sway = Math.sin(t * .8) * 4 * (1 - k * .5);
      for (const side of [-1, 1]) { const full = W / 2 + 6, wd = full * (1 - k * (mob ? .82 : .78)), outer = side < 0 ? 0 : W, inner = outer - side * wd, lift = k * (H - top) * .5, hem = H + 2;
        g.save(); g.beginPath(); g.moveTo(outer, top - 2); g.lineTo(inner + sway * side, top - 2);
        g.bezierCurveTo(inner + side * wd * .06, top + (hem - top - lift) * .5, inner + side * wd * .02, hem - lift, inner + side * wd * .2, hem - lift);
        g.quadraticCurveTo(inner + side * wd * .6, hem - lift * .35, outer, hem); g.closePath(); g.clip();
        g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 30; g.translate(side < 0 ? 0 : W, 0); g.scale(-side, 1); g.drawImage(tex, 0, top - 2, wd + 2, H - top + 4); g.restore();
        /* the swag gathers towards the tie-back: shade the lifted corner and the inner edge */
        const sg = g.createLinearGradient(inner, 0, outer, 0); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(.25, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = sg; g.fillRect(0, 0, W, H);
        const lit = g.createLinearGradient(0, H, 0, H * .4); lit.addColorStop(0, `rgba(255,160,90,${.2 * fl})`); lit.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = lit; g.fillRect(0, 0, W, H);
        g.restore();
        /* gold fringe along the hem as it rises */
        g.save(); g.beginPath(); const steps = 24; for (let i = 0; i <= steps; i++) { const f = i / steps, x = inner + side * wd * .2 + (outer - (inner + side * wd * .2)) * f, y = (hem - lift) + (lift * .65) * f * f - 4; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.strokeStyle = '#c9a24a'; g.lineWidth = 3; g.stroke(); g.restore();
        if (k > .05) { const tx = outer - side * Math.min(wd * .55, W * .12), ty = hem - lift * .8; g.fillStyle = '#b8913f'; g.beginPath(); g.ellipse(tx, ty, 10, 6, 0, 0, TAU); g.fill();
          g.strokeStyle = '#d9b562'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + side * 4, ty + 18, tx, ty + 36 + Math.sin(t * 1.5) * 2); g.stroke();
          fringe(g, tx - 7, tx + 7, ty + 36 + Math.sin(t * 1.5) * 2, t, 1.5); } }
      /* the pelmet: three swags of velvet with gold braid and fringe */
      const ph = top + (mob ? 10 : 22), P2 = pel(); g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, ph);
      const sw = mob ? 3 : 5; for (let i = sw; i > 0; i--) { const x0 = W * i / sw, x1 = W * (i - 1) / sw; g.quadraticCurveTo((x0 + x1) / 2, ph + (mob ? 22 : 46), x1, ph); } g.closePath();
      g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 22; g.shadowOffsetY = 10; g.fillStyle = '#4a070c'; g.fill(); g.restore(); g.clip(); g.drawImage(P2, 0, 0, W, ph + 50);
      const pg = g.createLinearGradient(0, 0, 0, ph + 46); pg.addColorStop(0, 'rgba(0,0,0,.55)'); pg.addColorStop(.7, 'rgba(0,0,0,0)'); pg.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = pg; g.fillRect(0, 0, W, ph + 50); g.restore();
      for (let i = sw; i > 0; i--) { const x0 = W * i / sw, x1 = W * (i - 1) / sw; g.beginPath(); g.moveTo(x0, ph); g.quadraticCurveTo((x0 + x1) / 2, ph + (mob ? 22 : 46), x1, ph); g.strokeStyle = '#c9a24a'; g.lineWidth = mob ? 2.5 : 4; g.stroke();
        g.strokeStyle = 'rgba(255,240,190,.5)'; g.lineWidth = 1; g.stroke(); }
      /* the house dims at the end, leaving the stage lit */
      const e = smooth(.85, 1, P); if (e > 0) glow(g, C.x + C.w / 2, C.y + C.h * .5, Math.max(C.w, C.h), '#ffe2b0', .06 * e);
      vignette(api, .6, '4,0,1', .4); grain(api, .05, t);
    };
  }
};
