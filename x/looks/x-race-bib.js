/* Race Bib (Marathon): race-day kit laid out on a navy mesh running shirt. Your card is the Tyvek bib, held by four
   safety pins, the timing chip strip peeking out under it. A running watch counts the race time, the course card fills
   in kilometre by kilometre, energy gels are set out, and at the end the finisher's medal swings in on its ribbon. */
import { TAU, rng, noise, fbm, field, cached, canvas, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const PIN = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='18' viewBox='0 0 64 18'><defs><linearGradient id='m' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f4f6f8'/><stop offset='.5' stop-color='#9aa1a8'/><stop offset='1' stop-color='#5d636a'/></linearGradient></defs>
<g fill='none' stroke='rgba(0,0,0,.28)' stroke-width='3' transform='translate(1.5,2)'><path d='M8 9 L50 4 M8 9 L50 13'/><circle cx='7' cy='9' r='5'/></g>
<g fill='none' stroke='url(#m)' stroke-width='1.8' stroke-linecap='round'><path d='M8 8 L50 3'/><path d='M8 10 L52 12'/><circle cx='7' cy='9' r='4.6'/></g>
<path d='M47 1 h12 a3 3 0 0 1 3 3 v4 a3 3 0 0 1 -3 3 h-12 z' fill='url(#m)' stroke='#5d636a' stroke-width='.8'/></svg>`;
const pin = encodeURIComponent(PIN);
const TYVEK = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.0153846 .1' numOctaves='3' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .55 0 0 0 0 .56 0 0 0 0 .6 0 0 0 .2 0'/></filter><rect width='260' height='260' filter='url(#n)'/></svg>`);

export default {
  name: 'Race Bib', theme: '#16224f',
  fn: "'Archivo Black','Helvetica Neue',Arial,sans-serif", ft: "'Archivo','Helvetica Neue',Arial,sans-serif",
  vcol: ['#16224f', '#1d2f6e', '#ff5a3c'],
  demo: { groom: { name: 'Calicut Beach Run', short: 'Beach Run', parents: '5K, 10K and half marathon' }, solo: true, event: { label: 'Half marathon' },
    bismillah: false, arabic: false, ending: 'See you at the start line', blessing: { show: false },
    intro: { line1: 'On your marks', line2: 'Runners are invited to' }, closing: { english: 'Bib collection the day before. Water every two kilometres.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=Archivo:wght@400;500;700&family=Share+Tech+Mono&display=swap');
body.x-race-bib{--bg:#16224f;--ink:#15182a;--soft:#4a4e66;--name:#15182a;--acc:#e8462a;--door:#f9f9f6;--seal:#e8462a;--seal2:#ff8a6a;--sealInk:#ffffff;--uiSoft:#eef0ff;
 --mk:linear-gradient(90deg,#e8462a,#ff8a3c)}
body.x-race-bib #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:linear-gradient(180deg,#e8462a 0 30px,#ffffff 30px 33px,transparent 33px),linear-gradient(0deg,#16224f 0 22px,transparent 22px),url("data:image/svg+xml,${TYVEK}"),linear-gradient(175deg,#fbfbf8,#f1f1ec);
 box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 3px 4px rgba(0,0,10,.25),0 22px 40px rgba(0,0,20,.45)}
body.x-race-bib #card:after{content:"";position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,${pin}") no-repeat 8px 40px/62px 18px,url("data:image/svg+xml,${pin}") no-repeat calc(100% - 8px) 40px/62px 18px,
 url("data:image/svg+xml,${pin}") no-repeat 8px calc(100% - 30px)/62px 18px,url("data:image/svg+xml,${pin}") no-repeat calc(100% - 8px) calc(100% - 30px)/62px 18px}
body.x-race-bib .door{background:linear-gradient(180deg,#e8462a 0 26px,transparent 26px),url("data:image/svg+xml,${TYVEK}"),#f9f9f6;box-shadow:0 14px 30px rgba(0,0,20,.35)}
body.x-race-bib .k{font-family:'Archivo',sans-serif;font-weight:700;letter-spacing:.24em;color:var(--acc)}
body.x-race-bib .nm{text-transform:uppercase;letter-spacing:-.01em;line-height:.98}
body.x-race-bib .day{font-family:'Archivo Black',sans-serif}
body.x-race-bib .tm,body.x-race-bib .vn{font-family:'Archivo',sans-serif;font-weight:700}
body.x-race-bib .l1,body.x-race-bib .en,body.x-race-bib .msg,body.x-race-bib .par,body.x-race-bib .pl,body.x-race-bib .wd{font-style:normal}
body.x-race-bib .rule{height:3px;background:repeating-linear-gradient(90deg,#15182a 0 8px,transparent 8px 12px)}
body.x-race-bib .orn{color:var(--acc)}
body.x-race-bib .btn{background:#f9f9f6;color:#15182a}body.x-race-bib .btn.solid{background:#e8462a;border-color:#e8462a;color:#fff}`,

  draw(api) {
    /* the shirt: knitted mesh with small holes, laid in soft folds */
    const mesh = () => cached(api, 'mesh', () => field(96, 96, (x, y, px, py) => { const cx = (px % 12) - 6, cy = (py % 12) - 6, ox = ((px + 6) % 12) - 6, oy = ((py + 6) % 12) - 6,
      h = Math.min(Math.hypot(cx, cy * 1.2), Math.hypot(ox, oy * 1.2)), hole = smooth(2.6, 1.6, h), knit = .9 + .1 * Math.sin(px * 1.6) * Math.sin(py * .8);
      return [29 * knit * (1 - hole * .7), 47 * knit * (1 - hole * .7), 110 * knit * (1 - hole * .65)]; }));
    const folds = () => cached(api, 'folds', () => { const W = api.W, H = api.H, [w, h] = [Math.ceil(W / 4), Math.ceil(H / 4)], n = noise(3);
      return field(w, h, (x, y) => { const v = fbm(n, x * 2.2 + Math.sin(y * 3) * .3, y * 1.4, 4), k = Math.sin((x * 3 + v * 2.5) * Math.PI); return k > 0 ? [255, 255, 255, k * 40 * v] : [0, 0, 20, -k * 90 * v]; }); });
    /* the running watch: a matte bezel, a silicone strap, and an LCD with the race time and distance */
    const watch = (g, x, y, R, secs, km) => {
      g.save(); g.translate(x, y); g.rotate(-.35);
      g.fillStyle = 'rgba(0,0,20,.4)'; g.beginPath(); g.roundRect(-R * .62 + 6, -R * 3 + 10, R * 1.24, R * 6, R * .3); g.fill();
      const st = g.createLinearGradient(-R * .6, 0, R * .6, 0); st.addColorStop(0, '#20232a'); st.addColorStop(.5, '#3a3e48'); st.addColorStop(1, '#1a1c22'); g.fillStyle = st; g.beginPath(); g.roundRect(-R * .6, -R * 3, R * 1.2, R * 6, R * .3); g.fill();
      g.fillStyle = '#121418'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(0, R * (1.4 + i * .26), R * .07, R * .05, 0, 0, TAU); g.fill(); }
      g.shadowColor = 'rgba(0,0,20,.5)'; g.shadowBlur = R * .2; g.shadowOffsetY = R * .08; const bz = g.createRadialGradient(-R * .3, -R * .3, R * .2, 0, 0, R); bz.addColorStop(0, '#6a707a'); bz.addColorStop(.7, '#2c3038'); bz.addColorStop(1, '#14161a');
      g.fillStyle = bz; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, l = i % 5 ? .06 : .12; g.beginPath(); g.moveTo(Math.cos(a) * R * .94, Math.sin(a) * R * .94); g.lineTo(Math.cos(a) * R * (.94 - l), Math.sin(a) * R * (.94 - l)); g.stroke(); }
      const lcd = g.createRadialGradient(-R * .2, -R * .3, 0, 0, 0, R * .78); lcd.addColorStop(0, '#c8ccbc'); lcd.addColorStop(1, '#9aa090'); g.fillStyle = lcd; g.beginPath(); g.arc(0, 0, R * .76, 0, TAU); g.fill();
      const hh = Math.floor(secs / 3600), mm = Math.floor(secs / 60) % 60, ss = Math.floor(secs) % 60, p = n => String(n).padStart(2, '0');
      g.fillStyle = '#1c2018'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${R * .36}px 'Share Tech Mono',monospace`; g.fillText(`${hh}:${p(mm)}:${p(ss)}`, 0, -R * .05);
      g.font = `${R * .17}px 'Share Tech Mono',monospace`; g.fillText(`${km.toFixed(2)} KM`, 0, R * .32); g.fillText('TIME', 0, -R * .4);
      g.strokeStyle = 'rgba(28,32,24,.6)'; g.lineWidth = R * .05; g.beginPath(); g.arc(0, 0, R * .66, -Math.PI / 2, -Math.PI / 2 + (km / 21.1) * TAU); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-R * .25, -R * .45, R * .35, R * .12, -.5, 0, TAU); g.fill();
      g.fillStyle = '#e8462a'; g.beginPath(); g.roundRect(R * .92, -R * .12, R * .14, R * .24, 3); g.fill(); g.restore(); };
    /* the course card: the elevation of the route, filled in as the runner goes */
    const course = (g, x, y, w, h, f, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,20,.45)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.fillStyle = '#fbfbf6'; g.fillRect(-w / 2, -h / 2, w, h); g.shadowColor = 'transparent';
      g.fillStyle = '#15182a'; g.font = `700 ${h * .08}px Archivo,Arial,sans-serif`; g.textAlign = 'left'; g.fillText('COURSE · 21.1 KM', -w / 2 + w * .07, -h / 2 + h * .15);
      const px = i => -w / 2 + w * .07 + (w * .86) * i, py = i => h * .3 - (Math.sin(i * 7) * .25 + Math.sin(i * 17 + 1) * .12 + Math.sin(i * 3.1) * .3 + .6) * h * .38;
      g.beginPath(); g.moveTo(px(0), h * .3); for (let i = 0; i <= 1.001; i += .01) g.lineTo(px(i), py(i)); g.lineTo(px(1), h * .3); g.closePath(); g.fillStyle = '#e4e6ee'; g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(232,70,42,.28)'; g.fillRect(px(0), -h, w * .86 * f, h * 2); g.restore();
      g.beginPath(); for (let i = 0; i <= f + .001; i += .01) i ? g.lineTo(px(i), py(i)) : g.moveTo(px(0), py(0)); g.strokeStyle = '#e8462a'; g.lineWidth = 2.5; g.stroke();
      g.fillStyle = '#e8462a'; g.beginPath(); g.arc(px(f), py(f), 4.5, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
      g.fillStyle = '#4a4e66'; g.font = `500 ${h * .065}px Archivo,Arial,sans-serif`; g.textAlign = 'center'; [0, 5, 10, 15, 21].forEach(k => { const i = k / 21.1; g.fillText(k, px(i), h * .41); g.fillRect(px(i) - .5, h * .3, 1, 4); });
      g.restore(); };
    const gel = (g, x, y, s, rot, col) => { g.save(); g.translate(x, y); g.rotate(rot); g.shadowColor = 'rgba(0,0,20,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 5;
      const f = g.createLinearGradient(-s * .5, 0, s * .5, 0); f.addColorStop(0, '#8a9098'); f.addColorStop(.3, '#eef0f2'); f.addColorStop(.55, '#a8aeb6'); f.addColorStop(1, '#d8dce0'); g.fillStyle = f; g.beginPath(); g.roundRect(-s * .3, -s * .6, s * .6, s * 1.2, s * .06); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = col; g.fillRect(-s * .3, -s * .2, s * .6, s * .5); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-s * .2, -s * .05, s * .4, s * .05); g.fillRect(-s * .2, s * .06, s * .26, s * .04);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-s * .3, -s * .58 + i * 3); g.lineTo(s * .3, -s * .58 + i * 3); g.stroke(); g.beginPath(); g.moveTo(-s * .3, s * .58 - i * 3); g.lineTo(s * .3, s * .58 - i * 3); g.stroke(); }
      g.restore(); };
    /* the finisher's medal on a striped ribbon */
    const medal = (g, x, y, R, sw) => { g.save(); g.translate(x, y); g.rotate(sw);
      g.fillStyle = 'rgba(0,0,20,.35)'; g.beginPath(); g.moveTo(-R * .4 + 8, -R * 3.2 + 12); g.lineTo(R * .4 + 8, -R * 3.2 + 12); g.lineTo(R * .3 + 8, -R * .8 + 12); g.lineTo(-R * .3 + 8, -R * .8 + 12); g.fill();
      const rb = g.createLinearGradient(-R * .4, 0, R * .4, 0); rb.addColorStop(0, '#e8462a'); rb.addColorStop(.32, '#e8462a'); rb.addColorStop(.33, '#ffffff'); rb.addColorStop(.66, '#ffffff'); rb.addColorStop(.67, '#16224f'); rb.addColorStop(1, '#16224f');
      g.fillStyle = rb; g.beginPath(); g.moveTo(-R * .4, -R * 3.2); g.lineTo(R * .4, -R * 3.2); g.lineTo(R * .3, -R * .8); g.lineTo(-R * .3, -R * .8); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(-R * .4, -R * 3.2, R * .1, R * 2.4);
      g.shadowColor = 'rgba(0,0,20,.55)'; g.shadowBlur = R * .3; g.shadowOffsetX = R * .08; g.shadowOffsetY = R * .14;
      const au = g.createRadialGradient(-R * .35, -R * .35, R * .05, 0, 0, R); au.addColorStop(0, '#fff3c0'); au.addColorStop(.35, '#e4b448'); au.addColorStop(.8, '#a8781e'); au.addColorStop(1, '#6a4a10');
      g.fillStyle = au; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(100,70,10,.6)'; g.lineWidth = R * .04; g.beginPath(); g.arc(0, 0, R * .82, 0, TAU); g.stroke();
      for (let i = 0; i < 14; i++) { const a = Math.PI * .6 + i / 13 * Math.PI * 1.8; g.save(); g.rotate(a); g.fillStyle = i % 2 ? '#f4d27a' : '#b8862a'; g.beginPath(); g.ellipse(R * .68, 0, R * .1, R * .045, .6, 0, TAU); g.fill(); g.restore(); }
      g.fillStyle = '#8a6216'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .18 : R * .42; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - R * .05); } g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,248,210,.6)'; g.save(); g.translate(-1, -1); g.fill(); g.restore();
      g.fillStyle = '#7a5410'; g.font = `700 ${R * .16}px Archivo,Arial,sans-serif`; g.textAlign = 'center'; g.fillText('FINISHER', 0, R * .55);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-R * .35, -R * .45, R * .3, R * .1, -.7, 0, TAU); g.fill(); g.restore(); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), tall = W < C.w * 1.6, cx = C.x + C.w / 2;
      const p = g.createPattern(mesh(), 'repeat'); g.fillStyle = p; g.fillRect(0, 0, W, H); g.drawImage(folds(), 0, 0, W, H);
      glow(g, W * .25, H * .2, Math.max(W, H) * .7, '#7f9aff', .12, 'soft-light');
      /* the timing chip strip under the bib */
      { const cw = Math.min(C.w * .5, 200), ch = tall ? 22 : 30, y = C.y + C.h - 6, x = cx - cw / 2; g.save(); g.shadowColor = 'rgba(0,0,20,.45)'; g.shadowBlur = 8; g.shadowOffsetY = 4; g.fillStyle = '#f2f2ee'; g.fillRect(x, y, cw, ch); g.restore();
        g.strokeStyle = '#a8aeb6'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 24; i++) { const xx = x + 10 + i / 24 * (cw - 50); g.lineTo(xx, y + (i % 2 ? ch - 6 : 8)); } g.stroke();
        g.fillStyle = '#c8ccd2'; g.fillRect(x + cw - 34, y + 6, 24, ch - 12); g.fillStyle = '#15182a'; for (let i = 0; i < 10; i++) g.fillRect(x + cw - 32 + i * 2.2, y + 8, i % 3 ? 1 : 1.6, ch - 16); }
      /* race time and distance run with the invitation */
      const km = 21.1 * smooth(0, 1, T.P * 1.04), secs = T.P * 7360 + (t % 60) * .2 + 1;
      const op = smooth(0, 1, prog(api, u, 'card', .6, 1.2));
      if (!tall) { const R = Math.min(C.x * .22, 86, H * .12), wx = C.x * .42, wy = C.y + C.h * .2; g.globalAlpha = op; watch(g, wx, wy, R, secs, km); g.globalAlpha = 1;
        const f1 = smooth(0, 1, prog(api, u, 'invite', 0, 1.2)); if (f1 > 0) { g.globalAlpha = f1; const w = Math.min(C.x * .78, 300); course(g, C.x / 2 + (1 - f1) * -40, C.y + C.h * .7, w, w * .58, km / 21.1, .06); g.globalAlpha = 1; }
        const f2 = smooth(0, 1, prog(api, u, 'date', 0, 1)), rx = C.x + C.w, rw = W - rx; if (f2 > 0) { g.globalAlpha = f2; gel(g, rx + rw * .24, C.y + C.h * .12 - (1 - f2) * 30, Math.min(70, rw * .2), -.3, '#ff8a3c'); gel(g, rx + rw * .44, C.y + C.h * .15 - (1 - f2) * 40, Math.min(70, rw * .2), .2, '#3cc8a0'); g.globalAlpha = 1; }
        const f3 = prog(api, u, 'end', .3, 1.6); if (f3 > 0) { const sw = Math.sin(t * 1.6) * .05 * (1 - f3 * .5) + (1 - smooth(0, 1, f3)) * .5, R2 = Math.min(rw * .2, 80); medal(g, rx + rw * .62, C.y + C.h * .74 - (1 - smooth(0, 1, f3)) * H * .4, R2, sw); } }
      else { const R = Math.min(48, (H - C.y - C.h) * .36), by = C.y + C.h + (H - C.y - C.h) * .48; g.globalAlpha = op; watch(g, W * .17, by, R, secs, km); g.globalAlpha = 1;
        const f2 = smooth(0, 1, prog(api, u, 'date', 0, 1)); if (f2 > 0) { g.globalAlpha = f2; gel(g, W * .5, by + 8 - (1 - f2) * 20, 40, -.25, '#ff8a3c'); gel(g, W * .62, by + 14 - (1 - f2) * 20, 40, .3, '#3cc8a0'); g.globalAlpha = 1; }
        const f3 = prog(api, u, 'end', .3, 1.6); if (f3 > 0) medal(g, W * .84, by + 6 - (1 - smooth(0, 1, f3)) * 120, 32, Math.sin(t * 1.6) * .05 + (1 - smooth(0, 1, f3)) * .5);
        /* the distance run, as a thin progress line along the top of the screen */
        const ty = Math.max(14, C.y * .5); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(24, ty, W - 48, 3); g.fillStyle = '#ff5a3c'; g.fillRect(24, ty, (W - 48) * km / 21.1, 3);
        g.fillStyle = '#eef0ff'; g.font = "500 11px 'Share Tech Mono',monospace"; g.textAlign = 'left'; g.fillText('0', 24, ty - 6); g.textAlign = 'right'; g.fillText(km.toFixed(1) + ' / 21.1 KM', W - 24, ty - 6); }
      vignette(api, .45, '0,0,16', .45); grain(api, .05, t);
    };
  }
};
