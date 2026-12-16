/* Craft Kit Flat Lay (Workshop): a green self-healing cutting mat seen from above. The card rests in an opened kraft
   envelope, and the workshop kit is laid out round it part by part: a kraft supplies tag, coloured pencils, scissors,
   a spool of jute twine, a ball of yarn, a watercolour tin and a steel rule. Each one is ticked off on the tag. */
import { TAU, rng, noise, fbm, field, cached, canvas, paperTile, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const KIT = [['invite', 'pencils', 'Pencils'], ['couple', 'scissors', 'Scissors'], ['date', 'spool', 'Twine'], ['time', 'yarn', 'Yarn'], ['venue', 'paints', 'Paints'], ['verse', 'ruler', 'Steel rule']];

export default {
  name: 'Craft Kit Flat Lay', theme: '#2b5e4c',
  fn: "'Bitter',Georgia,serif", ft: "'Karla','Helvetica Neue',Arial,sans-serif",
  vcol: ['#2b5e4c', '#3a7560', '#e8dcc4'],
  demo: { groom: { name: 'Hand Lettering Workshop', short: 'Lettering', parents: 'led by Amira Ibrahim' }, solo: true, event: { label: 'Workshop' },
    bismillah: false, arabic: false, ending: 'Make something', blessing: { show: false },
    intro: { line1: 'Learn by doing', line2: 'You are invited to' }, closing: { english: 'Spaces are limited. All materials are provided.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bitter:ital,wght@0,500;0,700;1,400&family=Karla:wght@400;500&family=Caveat:wght@500;700&display=swap');
body.x-craft-kit-flat-lay{--bg:#2b5e4c;--ink:#2a2620;--soft:#5e564a;--name:#2a2620;--acc:#c8553a;--door:#faf6ee;--seal:#c8553a;--seal2:#e8826a;--sealInk:#fff;--uiSoft:#f3efe4;
 --mk:linear-gradient(90deg,#c8553a,#e0a040)}
body.x-craft-kit-flat-lay #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:${grainCSS(.12, 1.2)},linear-gradient(175deg,#fdfbf6,#f4efe4);box-shadow:0 2px 3px rgba(0,0,0,.2),0 20px 36px rgba(0,30,20,.4)}
body.x-craft-kit-flat-lay #card:after{content:"";position:absolute;top:-11px;left:50%;width:120px;height:26px;margin-left:-60px;transform:rotate(-2.5deg);pointer-events:none;opacity:.88;
 background:repeating-linear-gradient(45deg,rgba(255,255,255,.35) 0 6px,transparent 6px 12px),linear-gradient(#e8a8a0,#e09890);clip-path:polygon(0 8%,4% 0,8% 10%,12% 0,100% 0,96% 12%,100% 24%,96% 40%,100% 58%,96% 76%,100% 92%,94% 100%,0 100%,4% 86%,0 70%,4% 52%,0 34%,4% 18%);box-shadow:0 1px 2px rgba(0,0,0,.15)}
body.x-craft-kit-flat-lay .door{background:${grainCSS(.12, 1.2)},#faf6ee;box-shadow:0 14px 30px rgba(0,30,20,.3)}
body.x-craft-kit-flat-lay .k{font-family:'Caveat',cursive;font-weight:700;letter-spacing:.04em;text-transform:none;font-size:calc(clamp(16px,4.6cqw,22px)*var(--fs,1));color:var(--acc)}
body.x-craft-kit-flat-lay .nm{font-weight:700;line-height:1.05}
body.x-craft-kit-flat-lay .rule{height:2px;background:repeating-linear-gradient(90deg,#c8553a 0 10px,transparent 10px 16px)}
body.x-craft-kit-flat-lay .orn{color:var(--acc)}
body.x-craft-kit-flat-lay .btn{background:#faf6ee;color:#2a2620}body.x-craft-kit-flat-lay .btn.solid{background:#c8553a;border-color:#c8553a;color:#fff}`,

  draw(api) {
    /* the mat: green with a printed grid, every fifth line heavier, faint cut marks */
    const mat = () => cached(api, 'mat', () => { const W = api.W, H = api.H, n = noise(4), [w, h] = [Math.ceil(W / 2), Math.ceil(H / 2)];
      const base = field(w, h, (x, y) => { const v = fbm(n, x * 8, y * 8 * h / w, 3), k = .92 + v * .12; return [44 * k, 96 * k, 76 * k]; });
      const [c, q] = canvas(W, H), cs = Math.max(16, Math.min(W, H) / 26), r = rng(8); q.drawImage(base, 0, 0, W, H);
      for (let i = 0; i * cs < Math.max(W, H); i++) { q.strokeStyle = i % 5 ? 'rgba(210,235,220,.22)' : 'rgba(225,245,232,.45)'; q.lineWidth = i % 5 ? .8 : 1.4;
        q.beginPath(); q.moveTo(i * cs + .5, 0); q.lineTo(i * cs + .5, H); q.moveTo(0, i * cs + .5); q.lineTo(W, i * cs + .5); q.stroke(); }
      q.strokeStyle = 'rgba(225,245,232,.18)'; q.lineWidth = 1; for (const a of [Math.PI / 4, -Math.PI / 4]) { q.beginPath(); q.moveTo(0, a > 0 ? 0 : H); q.lineTo(W, a > 0 ? W : H - W); q.stroke(); }
      q.fillStyle = 'rgba(225,245,232,.5)'; q.font = `${cs * .38}px Karla,Arial`; for (let i = 1; i * cs < W; i++) q.fillText(i, i * cs + 3, cs * .45);
      for (let i = 0; i < 40; i++) { const x = r() * W, y = r() * H, a = r() * 3, l = 20 + r() * 90; q.strokeStyle = 'rgba(20,50,40,.35)'; q.lineWidth = .7; q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); }
      return c; });
    const kraft = () => cached(api, 'kraft', () => paperTile('#b9895a', 12, 1.2, 256));
    const S = (key, s, fn, sh = .4) => cached(api, key + Math.round(s), () => { const [c, q] = canvas(s * 2.4, s * 2.4); q.translate(c.width / 2, c.height / 2); q.shadowColor = `rgba(0,25,15,${sh})`; q.shadowBlur = s * .07; q.shadowOffsetX = s * .03; q.shadowOffsetY = s * .05; fn(q, s); return c; });
    const ITEM = {
      pencils(q, s) { ['#c8553a', '#e0a040', '#3a7aa8'].forEach((col, i) => { q.save(); q.translate(-s * .1 + i * s * .14, i * s * .08); q.rotate(-.5 + i * .08); const L = s * 1.6, w = s * .1;
        const b = q.createLinearGradient(0, -w / 2, 0, w / 2); b.addColorStop(0, col); b.addColorStop(.35, '#ffffff'); b.addColorStop(.38, col); b.addColorStop(1, '#00000000'); q.fillStyle = col; q.fillRect(-L / 2, -w / 2, L * .82, w);
        q.shadowColor = 'transparent'; q.fillStyle = b; q.globalAlpha = .35; q.fillRect(-L / 2, -w / 2, L * .82, w); q.globalAlpha = 1; q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(-L / 2, w * .2, L * .82, w * .3);
        q.fillStyle = '#e8c89a'; q.beginPath(); q.moveTo(L * .32, -w / 2); q.lineTo(L * .47, -w * .1); q.lineTo(L * .47, w * .1); q.lineTo(L * .32, w / 2); q.fill(); q.fillStyle = col; q.beginPath(); q.moveTo(L * .43, -w * .22); q.lineTo(L * .5, 0); q.lineTo(L * .43, w * .22); q.fill();
        q.fillStyle = '#e8c89a'; q.beginPath(); q.arc(-L / 2, 0, w * .48, Math.PI / 2, -Math.PI / 2); q.fill(); q.fillStyle = col; q.beginPath(); q.arc(-L / 2 - 1, 0, w * .2, 0, TAU); q.fill(); q.restore(); }); },
      scissors(q, s) { q.rotate(.6); const steel = q.createLinearGradient(0, -s * .1, 0, s * .1); steel.addColorStop(0, '#f4f6f8'); steel.addColorStop(.5, '#9aa2aa'); steel.addColorStop(1, '#d8dce0');
        for (const sd of [-1, 1]) { q.save(); q.rotate(sd * .12); q.fillStyle = steel; q.beginPath(); q.moveTo(0, 0); q.lineTo(s * .95, sd * s * .02); q.quadraticCurveTo(s * .45, sd * s * .15, 0, sd * s * .11); q.fill(); q.strokeStyle = steel; q.lineWidth = s * .07; q.lineCap = 'round'; q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-s * .12, sd * s * .04, -s * .2, sd * s * .14); q.stroke();
          q.fillStyle = '#c8553a'; q.beginPath(); q.ellipse(-s * .36, sd * s * .19, s * .22, s * .13, sd * .3, 0, TAU); q.fill(); q.shadowColor = 'transparent'; q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.ellipse(-s * .38, sd * s * .19, s * .14, s * .075, sd * .3, 0, TAU); q.fill(); q.globalCompositeOperation = 'source-over';
          q.fillStyle = 'rgba(255,255,255,.3)'; q.beginPath(); q.ellipse(-s * .42, sd * s * .07, s * .1, s * .02, sd * .3, 0, TAU); q.fill(); q.restore(); }
        q.fillStyle = '#6a7078'; q.beginPath(); q.arc(0, 0, s * .045, 0, TAU); q.fill(); q.fillStyle = '#e8ecef'; q.beginPath(); q.arc(-s * .01, -s * .01, s * .02, 0, TAU); q.fill(); },
      spool(q, s) { q.rotate(-.25); const w = s * .9, h = s * .5; const wd = q.createLinearGradient(0, -h * .7, 0, h * .7); wd.addColorStop(0, '#d8b07a'); wd.addColorStop(.5, '#a87a44'); wd.addColorStop(1, '#7a5430');
        q.fillStyle = wd; q.beginPath(); q.roundRect(-w / 2, -h * .7, s * .1, h * 1.4, 4); q.roundRect(w / 2 - s * .1, -h * .7, s * .1, h * 1.4, 4); q.fill(); q.shadowColor = 'transparent';
        const tw = q.createLinearGradient(0, -h / 2, 0, h / 2); tw.addColorStop(0, '#d8c08a'); tw.addColorStop(.5, '#b89a5e'); tw.addColorStop(1, '#8a7040'); q.fillStyle = tw; q.fillRect(-w / 2 + s * .1, -h / 2, w - s * .2, h);
        q.strokeStyle = 'rgba(90,60,20,.45)'; q.lineWidth = 1; for (let x = -w / 2 + s * .1; x < w / 2 - s * .1; x += 2.6) { q.beginPath(); q.moveTo(x, -h / 2); q.lineTo(x + 1.5, h / 2); q.stroke(); }
        q.strokeStyle = '#c8aa70'; q.lineWidth = 2; q.beginPath(); q.moveTo(w * .2, h / 2); q.bezierCurveTo(w * .3, h * 1.2, -w * .3, h * .9, -w * .1, h * 1.5); q.stroke(); },
      yarn(q, s) { const R = s * .42, r = rng(5); const b = q.createRadialGradient(-R * .3, -R * .3, R * .1, 0, 0, R); b.addColorStop(0, '#f0c050'); b.addColorStop(1, '#a8741a'); q.fillStyle = b; q.beginPath(); q.arc(0, 0, R, 0, TAU); q.fill(); q.shadowColor = 'transparent';
        q.save(); q.beginPath(); q.arc(0, 0, R, 0, TAU); q.clip(); for (let i = 0; i < 70; i++) { const a = r() * Math.PI, o = (r() - .5) * R * 1.6; q.save(); q.rotate(a); q.strokeStyle = r() < .5 ? 'rgba(255,230,150,.5)' : 'rgba(120,70,10,.45)'; q.lineWidth = 1.6; q.beginPath(); q.ellipse(0, o * .3, R * 1.1, Math.abs(o) + R * .2, 0, 0, Math.PI); q.stroke(); q.restore(); } q.restore();
        q.strokeStyle = '#d8a030'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(R * .7, R * .7); q.bezierCurveTo(R * 1.4, R * 1.1, R * .4, R * 1.6, R * 1.5, R * 1.7); q.stroke(); },
      paints(q, s) { q.rotate(.08); const w = s * 1.1, h = s * .5; const tin = q.createLinearGradient(0, -h / 2, 0, h / 2); tin.addColorStop(0, '#f2f4f6'); tin.addColorStop(1, '#a8aeb4'); q.fillStyle = tin; q.beginPath(); q.roundRect(-w / 2, -h / 2, w, h, s * .05); q.fill(); q.shadowColor = 'transparent';
        q.fillStyle = '#e6e8ea'; q.beginPath(); q.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, s * .04); q.fill();
        ['#c8302a', '#e8782a', '#f0c83a', '#5aa04a', '#2a6ab0', '#6a3a8a', '#8a4a2a', '#e090a0', '#3aa0a0', '#1a1a20', '#d8c8a0', '#a0c040'].forEach((c, i) => { const x = -w / 2 + w * .08 + (i % 6) * w * .145, y = i < 6 ? -h * .28 : h * .06, pw = w * .12, ph = h * .3;
          q.fillStyle = '#ffffff'; q.fillRect(x - 1, y - 1, pw + 2, ph + 2); q.fillStyle = c; q.fillRect(x, y, pw, ph); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(x + 2, y + 2, pw * .4, ph * .25); q.fillStyle = 'rgba(0,0,0,.15)'; q.beginPath(); q.ellipse(x + pw / 2, y + ph / 2, pw * .3, ph * .2, 0, 0, TAU); q.fill(); }); },
      ruler(q, s) { q.rotate(-.04); const L = s * 2.2, w = s * .2; const st = q.createLinearGradient(0, -w / 2, 0, w / 2); st.addColorStop(0, '#e8ecef'); st.addColorStop(.5, '#b8bec4'); st.addColorStop(1, '#d4d8dc'); q.fillStyle = st; q.fillRect(-L / 2, -w / 2, L, w); q.shadowColor = 'transparent';
        q.fillStyle = '#2a2e34'; q.font = `${w * .32}px Karla,Arial`; q.textAlign = 'center'; for (let i = 0; i <= 60; i++) { const x = -L / 2 + 8 + i * (L - 16) / 60, l = i % 10 ? (i % 5 ? .18 : .3) : .45; q.fillRect(x, -w / 2, .8, w * l); if (i % 10 === 0 && i) q.fillText(i / 10, x, w * .3); }
        q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(-L / 2, -w / 2, L, 1.5); q.fillStyle = '#2a2e34'; q.beginPath(); q.arc(L / 2 - 10, 0, 3, 0, TAU); q.fill(); }
    };
    /* where things go: wide screens use the space beside the card, phones the strips above and below it */
    const place = () => { const W = api.W, H = api.H, C = api.CR, tall = W < C.w * 1.6;
      if (!tall) { const L = C.x / 2, Rr = C.x + C.w + (W - C.x - C.w) / 2, s = Math.min(C.x * .36, 140, H * .17);
        return { s, tag: [L, C.y + C.h * .27, -.07], pencils: [L, C.y + C.h * .78], scissors: [Rr, C.y + C.h * .16], spool: [Rr - s * .45, C.y + C.h * .48], yarn: [Rr + s * .55, C.y + C.h * .52], paints: [Rr, C.y + C.h * .83], ruler: [L, C.y + C.h * .55] }; }
      const s = Math.min(54, W * .14), b = C.y + C.h + (H - C.y - C.h) * .42, a = C.y * .48;
      return { s, tag: [W * .2, b, -.05, .62], pencils: [W * .75, a, 0, .7], scissors: [W * .8, b], spool: [W * .22, a], yarn: [W * .5, b + 4], paints: [W * .5, a], ruler: [W * .5, b + s * .7] }; };
    const tag = (g, x, y, s, rot, ticks, k = 1) => { const w = s * 1.25 * k, h = s * 1.7 * k; g.save(); g.translate(x, y); g.rotate(rot);
      g.shadowColor = 'rgba(0,25,15,.4)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.beginPath(); g.moveTo(-w / 2 + w * .2, -h / 2); g.lineTo(w / 2 - w * .2, -h / 2); g.lineTo(w / 2, -h / 2 + w * .2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.lineTo(-w / 2, -h / 2 + w * .2); g.closePath();
      const p = g.createPattern(kraft(), 'repeat'); g.fillStyle = p; g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(0, -h / 2 + w * .17, w * .09, 0, TAU); g.fill(); g.fillStyle = '#2b5e4c'; g.beginPath(); g.arc(0, -h / 2 + w * .17, w * .045, 0, TAU); g.fill();
      g.strokeStyle = '#c8aa70'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -h / 2 + w * .17); g.bezierCurveTo(-w * .3, -h * .8, w * .4, -h * .9, w * .1, -h * .62); g.stroke();
      g.fillStyle = '#3a2a1a'; g.textAlign = 'left'; g.font = `700 ${h * .1}px Caveat,cursive`; g.fillText('Supplies', -w * .36, -h * .18);
      g.font = `500 ${h * .075}px Caveat,cursive`; KIT.forEach(([, , lab], i) => { const yy = -h * .04 + i * h * .085; g.strokeStyle = 'rgba(58,42,26,.7)'; g.lineWidth = 1; g.strokeRect(-w * .36, yy - h * .045, h * .05, h * .05); g.fillText(lab, -w * .2, yy);
        const f = ticks[i]; if (f > 0) { g.strokeStyle = '#c8553a'; g.lineWidth = 2; g.beginPath(); const x0 = -w * .37, y0 = yy - h * .02; g.moveTo(x0, y0); g.lineTo(x0 + h * .025 * Math.min(1, f * 2), y0 + h * .025 * Math.min(1, f * 2)); if (f > .5) g.lineTo(x0 + h * .025 + h * .05 * (f - .5) * 2, y0 + h * .025 - h * .07 * (f - .5) * 2); g.stroke(); } });
      g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = place(), tall = W < C.w * 1.6;
      g.drawImage(mat(), 0, 0);
      /* the kraft envelope the card came in, open behind it */
      { const e = smooth(0, 1, prog(api, u, 'card', 0, 1.2)), ew = C.w * 1.06, eh = C.h * (tall ? .5 : .62), ex = C.x - C.w * .03 + (1 - e) * -30, ey = C.y + C.h - eh + C.h * .05, pat = g.createPattern(kraft(), 'repeat');
        g.save(); g.globalAlpha = e; g.shadowColor = 'rgba(0,25,15,.45)'; g.shadowBlur = 20; g.shadowOffsetY = 10; g.fillStyle = pat; g.fillRect(ex, ey, ew, eh);
        g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + ew / 2, ey - eh * (tall ? .26 : .42) - C.h * .45); g.lineTo(ex + ew, ey); g.closePath(); g.fill(); g.shadowColor = 'transparent';
        g.fillStyle = 'rgba(60,30,10,.18)'; g.fill(); g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 1; g.stroke(); g.restore(); }
      /* the supplies tag arrives as the card opens, then each item is laid down and ticked */
      const ticks = KIT.map(([k]) => smooth(0, 1, prog(api, u, k, 1.1, .6)));
      const ft = smooth(0, 1, prog(api, u, 'open', 0, 1.2)); if (ft > 0) { const [x, y, r, k] = P.tag; g.globalAlpha = ft; tag(g, x - (1 - ft) * 60, y, P.s, r, ticks, k || 1); g.globalAlpha = 1; }
      for (const [k, it] of KIT) { const f = smooth(0, 1, prog(api, u, k, 0, 1.1)); if (f <= 0) continue; const [x, y] = P[it], from = x < W / 2 ? -1 : 1, img = cached(api, 'it' + it + Math.round(P.s), () => S(it, P.s, ITEM[it]));
        g.save(); g.globalAlpha = Math.min(1, f * 1.6); g.translate(x + from * (1 - f) * W * .25, y + (tall ? 0 : (1 - f) * 20)); g.rotate((1 - f) * from * .3); g.drawImage(img, -img.width / 2, -img.height / 2); g.restore(); }
      glow(g, W * .2, H * .1, Math.max(W, H) * .8, '#fff4dc', .14, 'soft-light');
      vignette(api, .4, '0,20,12', .45); grain(api, .045, t);
    };
  }
};
