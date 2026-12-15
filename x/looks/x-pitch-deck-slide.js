/* Pitch Deck Slide (Startup Demo Day): a dim hall with a projector screen. The invitation is the slide; behind it the
   projected chart's axes are ruled in, the growth line creeps along flat and then turns up into a hockey stick as the
   evening's details arrive. Paper sticky notes with handwritten speaker notes are stuck round the screen's edge and
   lift a little in the projector's draught; dust floats in the beam. */
import { TAU, rng, cached, canvas, glow, grain, vignette, motes, at, prog, smooth, rgba } from '../lib.js';

const ACC = '#ff5a36', NOTES = [['TAM', '$4.2B'], ['traction!', '3x QoQ'], ['the ask:', 'seed round'], ['team', '+ 2 hires'], ['demo', 'live!'], ['Q&A', '5 min']];
const STICK = ['#ffe36e', '#ffb3c7', '#9fe3c8', '#ffd08a', '#b9d8ff', '#ffe36e'];
export default {
  name: 'Pitch Deck Slide', theme: '#16181d',
  fn: "'Archivo','Helvetica Neue',Arial,sans-serif", ft: "'Archivo','Helvetica Neue',Arial,sans-serif",
  vcol: ['#16181d', '#2a2d35', ACC],
  demo: { groom: { name: 'Malabar Startup Demo Day', short: 'Demo Day', parents: 'presented by Al Noor Ventures' }, solo: true, event: { label: 'Demo day' },
    bismillah: false, arabic: false, ending: 'Pitch. Meet. Invest.', blessing: { show: false },
    intro: { line1: 'Ten startups. Ten minutes each.', line2: 'You are invited to' }, closing: { english: 'Investors, founders and friends welcome.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,300;0,400;0,600;0,800;1,400&family=Caveat:wght@500;700&display=swap');
body.x-pitch-deck-slide{--bg:#16181d;--ink:#1d2029;--soft:#5b6170;--name:#14161c;--acc:${ACC};--door:#fbfbf9;--seal:${ACC};--seal2:#ff9a7a;--sealInk:#ffffff;--uiSoft:#e7e8ec;
 --mk:linear-gradient(120deg,#14161c,#3a3f4c 50%,#14161c)}
body.x-pitch-deck-slide #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:linear-gradient(180deg,#ffffff,#f6f6f3);box-shadow:0 0 0 1px rgba(0,0,0,.06),0 24px 60px rgba(0,0,0,.45),0 0 120px rgba(255,250,235,.12)}
body.x-pitch-deck-slide #card:after{content:"DEMO DAY  ·  CONFIDENTIAL";position:absolute;left:22px;right:22px;bottom:14px;padding-top:8px;border-top:1px solid #e3e3df;font:600 9px/1 'Archivo',sans-serif;letter-spacing:.18em;color:#9aa0ab;pointer-events:none;
 background:linear-gradient(90deg,${ACC} 0 34px,transparent 34px) top left/100% 3px no-repeat}
body.x-pitch-deck-slide .nm{font-weight:800;letter-spacing:-.02em;line-height:1.02}
body.x-pitch-deck-slide .k{font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${ACC}}
body.x-pitch-deck-slide .day{font-weight:800;letter-spacing:-.04em;color:#14161c}
body.x-pitch-deck-slide .tm,body.x-pitch-deck-slide .vn{font-weight:600;letter-spacing:-.01em}
body.x-pitch-deck-slide .l1,body.x-pitch-deck-slide .par,body.x-pitch-deck-slide .en,body.x-pitch-deck-slide .msg,body.x-pitch-deck-slide .pl{font-style:normal;font-weight:400;color:#4b5060}
body.x-pitch-deck-slide .mkt{font-family:'Caveat',cursive;font-weight:700;color:${ACC}}
body.x-pitch-deck-slide .rule{height:3px;width:34px!important;background:${ACC}}
body.x-pitch-deck-slide .orn{color:${ACC}}
body.x-pitch-deck-slide .door{background:linear-gradient(180deg,#ffffff,#f1f1ed);box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
body.x-pitch-deck-slide #seal{font-family:'Archivo',sans-serif;font-weight:800}
body.x-pitch-deck-slide .btn{background:rgba(255,255,255,.95);color:#14161c;border-color:rgba(0,0,0,.12)}body.x-pitch-deck-slide .btn.solid{background:${ACC};color:#fff;border-color:${ACC}}`,

  draw(api) {
    let F = 0; document.fonts.load("700 20px 'Caveat'").then(() => { F = 1; }, () => {});
    /* a sticky note: square paper with a darker glued strip, a curled lower edge and its own shadow, drawn once */
    const note = (i, s) => cached(api, 'note' + i + (F ? 'f' : ''), () => { const [c, q] = canvas(s * 1.3, s * 1.3), o = s * .12, col = STICK[i % STICK.length], r = rng(40 + i);
      q.save(); q.shadowColor = 'rgba(0,0,0,.35)'; q.shadowBlur = s * .08; q.shadowOffsetY = s * .05; q.fillStyle = col;
      q.beginPath(); q.moveTo(o, o); q.lineTo(o + s, o); q.lineTo(o + s, o + s * .9); q.quadraticCurveTo(o + s * .55, o + s * 1.03, o, o + s * .97); q.closePath(); q.fill(); q.restore();
      const sh = q.createLinearGradient(0, o, 0, o + s); sh.addColorStop(0, 'rgba(0,0,0,.08)'); sh.addColorStop(.18, 'rgba(0,0,0,0)'); sh.addColorStop(.8, 'rgba(255,255,255,.12)'); sh.addColorStop(1, 'rgba(0,0,0,.1)'); q.fillStyle = sh; q.fill();
      for (let k = 0; k < 120; k++) { q.fillStyle = `rgba(0,0,0,${r() * .03})`; q.fillRect(o + r() * s, o + r() * s * .9, 1, 1); }
      q.fillStyle = '#232634'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `700 ${s * .2}px ${F ? "'Caveat'" : 'cursive'}`; q.fillText(NOTES[i][0], o + s / 2, o + s * .36);
      q.font = `500 ${s * .17}px ${F ? "'Caveat'" : 'cursive'}`; q.fillStyle = '#35394a'; q.fillText(NOTES[i][1], o + s / 2, o + s * .62);
      q.strokeStyle = 'rgba(35,38,52,.7)'; q.lineWidth = s * .012; q.beginPath(); q.moveTo(o + s * .25, o + s * .74); q.quadraticCurveTo(o + s * .5, o + s * .79, o + s * .76, o + s * .72); q.stroke(); return c; });
    /* the growth curve, flat for a long time then sharply up */
    const curve = x => .06 + .04 * Math.sin(x * 9) * (1 - x) + Math.pow(Math.max(0, x - .55) / .45, 2.4) * .86;
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      /* the hall: dark wall, the screen with a projector's warm hot-spot and falloff */
      g.fillStyle = '#121419'; g.fillRect(0, 0, W, H);
      const m = Math.min(W, H) * .035, sx = m, sy = m, sw = W - m * 2, sh = H - m * 2.6;
      const on = smooth(0, .05, P), scr = g.createRadialGradient(W / 2, H * .42, 0, W / 2, H * .42, Math.hypot(sw, sh) * .62);
      scr.addColorStop(0, rgba('#f3f1ea', .95 * on + .1)); scr.addColorStop(.6, rgba('#d9d7d0', .85 * on + .08)); scr.addColorStop(1, rgba('#8d8c88', .7 * on + .06));
      g.fillStyle = scr; g.fillRect(sx, sy, sw, sh);
      g.fillStyle = '#0b0c0f'; g.fillRect(sx - 4, sy - 6, sw + 8, 6); g.fillRect(sx - 4, sy + sh, sw + 8, m * .5);
      /* the chart, scaled to the screen: grid, axes, the line drawing in with the invitation */
      g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
      const px = sx + sw * .07, py = sy + sh * .9, pw = sw * .86, ph = sh * .76;
      g.strokeStyle = 'rgba(30,34,45,.09)'; g.lineWidth = 1;
      for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo(px + pw * i / 10, py); g.lineTo(px + pw * i / 10, py - ph); g.stroke(); }
      for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(px, py - ph * i / 6); g.lineTo(px + pw, py - ph * i / 6); g.stroke(); }
      const ax = smooth(.02, .12, P); g.strokeStyle = 'rgba(30,34,45,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py - ph * ax); g.lineTo(px, py); g.lineTo(px + pw * ax, py); g.stroke();
      g.fillStyle = 'rgba(30,34,45,.5)'; g.font = `600 ${mob ? 9 : 11}px Archivo,Arial,sans-serif`; g.textAlign = 'center';
      ['Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2', 'Q3', 'Q4', 'Q1', 'Q2'].forEach((q, i) => { if (i / 10 < ax) g.fillText(q, px + pw * (i + .5) / 10, py + 16); });
      const reach = smooth(.08, .9, P), N = 120, pts = []; for (let i = 0; i <= N * reach; i++) { const x = i / N; pts.push([px + pw * x, py - ph * curve(x)]); }
      if (pts.length > 1) { const ar = new Path2D(); ar.moveTo(pts[0][0], py); pts.forEach(p => ar.lineTo(p[0], p[1])); ar.lineTo(pts[pts.length - 1][0], py); ar.closePath();
        const af = g.createLinearGradient(0, py - ph, 0, py); af.addColorStop(0, rgba(ACC, .28)); af.addColorStop(1, rgba(ACC, 0)); g.fillStyle = af; g.fill(ar);
        g.strokeStyle = ACC; g.lineWidth = mob ? 3 : 4; g.lineJoin = g.lineCap = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke();
        const e = pts[pts.length - 1]; g.fillStyle = '#fff'; g.beginPath(); g.arc(e[0], e[1], mob ? 5 : 6, 0, TAU); g.fill(); g.strokeStyle = ACC; g.lineWidth = 3; g.stroke();
        glow(g, e[0], e[1], 30, ACC, .25 + .1 * Math.sin(t * 4), 'source-over'); }
      /* projector light: a faint flicker and a soft keystone falloff at the bottom */
      g.fillStyle = `rgba(255,248,230,${.025 + .015 * Math.sin(t * 31) * Math.sin(t * 7)})`; g.fillRect(sx, sy, sw, sh);
      const kf = g.createLinearGradient(0, sy, 0, sy + sh); kf.addColorStop(0, 'rgba(0,0,0,.08)'); kf.addColorStop(.7, 'rgba(0,0,0,0)'); kf.addColorStop(1, 'rgba(0,0,0,.16)'); g.fillStyle = kf; g.fillRect(sx, sy, sw, sh);
      g.restore();
      /* sticky notes stuck round the screen where the card leaves room, slapped on one by one */
      let s = mob ? Math.min(78, W * .2) : Math.min(132, (W - C.w) / 2 * .55); const side = (W - C.w) / 2 > s * 1.3; if (!side) s = Math.max(30, Math.min(s, C.y - 10, W * .2));
      const spots = side ? [[C.x - s * 1.25, C.y + C.h * .06], [C.x - s * 1.1, C.y + C.h * .42], [C.x - s * 1.3, C.y + C.h * .74], [C.x + C.w + s * .25, C.y + C.h * .1], [C.x + C.w + s * .12, C.y + C.h * .46], [C.x + C.w + s * .3, C.y + C.h * .78]]
        : [[sx + 10, C.y - s - 8], [W / 2 - s / 2, C.y - s - 5], [sx + sw - s - 10, C.y - s - 7], [sx + 10, C.y + C.h + 14], [W / 2 - s / 2, C.y + C.h + 20], [sx + sw - s - 10, C.y + C.h + 12]];
      spots.forEach(([x, y], i) => { if (y < 0 || y + s > H) return; const k = prog(api, u, ['open', 'invite', 'couple', 'date', 'time', 'venue'][i], .4, 1.2); if (k <= 0) return;
        const im = note(i, s), r = rng(70 + i)() - .5, fl = Math.sin(t * 1.3 + i * 2) * .012, sc = 1 + (1 - smooth(0, 1, k)) * .25;
        g.save(); g.globalAlpha = smooth(0, .4, k); g.translate(x + s / 2, y + s * .1); g.rotate(r * .16 + fl); g.scale(sc, sc); g.drawImage(im, -s * .62, -s * .22); g.restore(); });
      motes(api, t, mob ? 26 : 50, '#fff6e2', 12, .28, { x: 0, y: 0, w: W, h: H * .5 });
      vignette(api, .45, '6,7,10', .45); grain(api, .045, t);
    };
  }
};
