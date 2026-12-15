/* Hello My Name Is (Freshers' Party): a tangerine wall in afternoon light. All round the card, "HELLO my name is"
   stickers are slapped on at crooked angles as the invitation goes on, red, blue, green, purple and black, each with
   a first name written in marker the moment it lands. They are glossy vinyl with a corner or two lifting, casting
   soft shadows. The last one, at the ending, is left for the guest: "You!". */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, prog, smooth, rr } from '../lib.js';

const BANDS = ['#d9262f', '#1f5fbf', '#23944a', '#7b3fb8', '#1b1b1b', '#e0137a'];
const NAMES = ['Zayd', 'Amira', 'Hana', 'Rayan', 'Noor', 'Sami', 'Leena', 'Omar', 'Maya', 'Adil', 'Sara', 'Yusuf', 'Huda', 'Bilal', 'Iman', 'Faris', 'Dina', 'Karim', 'Aisha', 'Zara'];
export default {
  name: 'Hello My Name Is', theme: '#f08a2c',
  fn: "'Permanent Marker','Marker Felt',cursive", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#f08a2c', '#d8701a', '#1b1b1b'],
  demo: { groom: { name: 'Al Noor Arts & Science College', short: 'Al Noor', parents: 'Freshers’ Day 2027' }, solo: true, event: { label: 'Freshers’ party' },
    bismillah: false, arabic: false, ending: 'See you there!', blessing: { show: false },
    intro: { line1: 'New faces, new friends', line2: 'First-years are welcome at the freshers’ party of' }, closing: { english: 'Come as you are. Leave with friends.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Montserrat:wght@400;500;600;800;900&display=swap');
body.x-hello-my-name-is{--bg:#f08a2c;--ink:#1b1b1b;--soft:#5a5048;--name:#1a1a1a;--acc:#d9262f;--door:#ffffff;--seal:#d9262f;--seal2:#f0444c;--sealInk:#ffffff;--uiSoft:#1b1b1b;
 --mk:linear-gradient(90deg,#d9262f,#d9262f)}
body.x-hello-my-name-is #card{transform-origin:50% 50%}
body.x-hello-my-name-is #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:linear-gradient(180deg,#d9262f 0 52px,#ffffff 52px calc(100% - 18px),#d9262f calc(100% - 18px));
 box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 2px 3px rgba(90,40,0,.25),0 20px 40px rgba(90,40,0,.28)}
body.x-hello-my-name-is #card:after{content:"HELLO";position:absolute;left:0;right:0;top:9px;text-align:center;pointer-events:none;font:900 26px/1 'Montserrat',Arial,sans-serif;letter-spacing:.12em;color:#fff}
body.x-hello-my-name-is .nm{font-weight:400;line-height:1.05;color:#141414;letter-spacing:.005em}
body.x-hello-my-name-is .k{font-family:'Montserrat',sans-serif;font-weight:800;letter-spacing:.22em;color:#d9262f}
body.x-hello-my-name-is .day{font-family:'Permanent Marker',cursive;font-weight:400}
body.x-hello-my-name-is .tm,body.x-hello-my-name-is .vn{font-family:'Montserrat',sans-serif;font-weight:600;letter-spacing:-.01em}
body.x-hello-my-name-is .l1,body.x-hello-my-name-is .par,body.x-hello-my-name-is .wd,body.x-hello-my-name-is .pl,body.x-hello-my-name-is .en,body.x-hello-my-name-is .msg{font-style:normal;font-weight:500}
body.x-hello-my-name-is .mkt{font-family:'Permanent Marker',cursive;color:#1f5fbf}
body.x-hello-my-name-is .rule{height:3px;border-radius:2px;background:#d9262f}
body.x-hello-my-name-is .orn{color:#d9262f}
body.x-hello-my-name-is .door{background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}
body.x-hello-my-name-is .door.l{border-radius:14px 0 0 14px}body.x-hello-my-name-is .door.r{border-radius:0 14px 14px 0}
body.x-hello-my-name-is #seal{font-family:'Permanent Marker',cursive}
body.x-hello-my-name-is #cardHint{color:#5a3010}
body.x-hello-my-name-is .btn{background:#fff;color:#1b1b1b;border-color:rgba(0,0,0,.15)}body.x-hello-my-name-is .btn.solid{background:#1b1b1b;color:#fff;border-color:#1b1b1b}`,

  draw(api) {
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .4), n = noise(19);
      return field(w, h, (x, y) => { const v = fbm(n, x * 7, y * 7 * h / w, 5), roll = fbm(n, x * 1.2 + 9, y * 1.2, 3), k = .9 + v * .12 + (roll - .5) * .08; return [240 * k, 138 * k, 44 * k]; }); });
    /* where the stickers go: a loose grid over the wall, leaving out places hidden under the card */
    const plan = () => cached(api, 'plan', () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile, r = rng(31), sw = mob ? 108 : 172, sh = sw * .7, L = [];
      const cols = Math.max(3, Math.round(W / (sw * 1.15))), rows = Math.max(3, Math.round(H / (sh * 1.5)));
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = (i + .5 + (r() - .5) * .5) / cols * W, y = (j + .5 + (r() - .5) * .45) / rows * H;
        if (x > C.x + sw * .25 && x < C.x + C.w - sw * .25 && y > C.y + sh * .25 && y < C.y + C.h - sh * .25) continue;
        L.push({ x, y, rot: (r() - .5) * .55, band: BANDS[Math.floor(r() * BANDS.length)], curl: r() < .45 ? Math.floor(r() * 4) : -1, ink: r() < .75 ? '#151515' : '#183c94', o: r() }); }
      L.sort((a, b) => a.o - b.o); L.forEach((s, i) => { s.name = NAMES[i % NAMES.length]; s.i = i; }); if (L.length) L[L.length - 1].name = 'You!';
      return { L, sw, sh }; });
    const base = (s, sw, sh) => cached(api, 'b' + s.i + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const w = sw * 2, h = sh * 2, [c, g] = canvas(w, h);
      g.save(); rr(g, 0, 0, w, h, 16); g.clip(); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.fillStyle = s.band; g.fillRect(0, 0, w, h * .36); g.fillRect(0, h * .9, w, h * .1);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `900 ${h * .17}px 'Montserrat',Arial,sans-serif`; g.fillText('HELLO', w / 2, h * .2); g.font = `600 ${h * .075}px 'Montserrat',Arial,sans-serif`; g.fillText('my name is', w / 2, h * .31);
      /* vinyl gloss */
      const gl = g.createLinearGradient(0, 0, w, h); gl.addColorStop(0, 'rgba(255,255,255,.28)'); gl.addColorStop(.35, 'rgba(255,255,255,0)'); gl.addColorStop(.8, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = gl; g.fillRect(0, 0, w, h);
      g.restore(); return c; });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile;
      g.drawImage(wall(), 0, 0, W, H);
      const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,240,200,.22)'); lt.addColorStop(1, 'rgba(120,40,0,.18)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const { L, sw, sh } = plan(), s0 = api.seg('open'), se = api.seg('end'), a0 = s0 ? s0.a + .3 : 1, a1 = se ? se.a + .4 : 30, raw = T.raw;
      L.forEach((s, i) => { const t0 = i === L.length - 1 ? a1 : a0 + i / Math.max(1, L.length - 1) * (a1 - a0 - 1.2), k = smooth(0, 1, (raw - t0) / .28); if (k <= 0) return;
        const wr = smooth(0, 1, (raw - t0 - .3) / .9), sc = 1 + (1 - k) * .18, im = base(s, sw, sh);
        g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.5);
        g.shadowColor = 'rgba(80,30,0,.35)'; g.shadowBlur = 4 + (1 - k) * 20; g.shadowOffsetY = 2 + (1 - k) * 14; g.fillStyle = '#fff'; rr(g, -sw / 2, -sh / 2, sw, sh, 8); g.fill(); g.shadowColor = 'transparent';
        g.drawImage(im, -sw / 2, -sh / 2, sw, sh);
        /* the name, written in marker from left to right */
        if (wr > 0) { const fs = sh * .3 * (s.name.length > 6 ? .85 : 1); g.save(); g.beginPath(); g.rect(-sw / 2, -sh / 2, sw * (.08 + wr * .92), sh); g.clip();
          g.fillStyle = s.ink; g.font = `${fs}px 'Permanent Marker','Marker Felt',cursive`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(-.04); g.fillText(s.name, 0, sh * .18); g.restore(); }
        /* a lifting corner: the folded-back flap and the light under it */
        if (s.curl >= 0) { const cx2 = s.curl % 2 ? sw / 2 : -sw / 2, cy2 = s.curl > 1 ? sh / 2 : -sh / 2, d = sw * .13, dx = -Math.sign(cx2) * d, dy = -Math.sign(cy2) * d;
          g.fillStyle = 'rgba(240,138,44,1)'; g.beginPath(); g.moveTo(cx2, cy2); g.lineTo(cx2 + dx, cy2); g.lineTo(cx2, cy2 + dy); g.closePath(); g.fill();
          const fg = g.createLinearGradient(cx2, cy2, cx2 + dx * .5, cy2 + dy * .5); fg.addColorStop(0, '#d9d6cf'); fg.addColorStop(1, '#ffffff'); g.fillStyle = fg;
          g.shadowColor = 'rgba(80,30,0,.35)'; g.shadowBlur = 5; g.shadowOffsetX = dx * .1; g.shadowOffsetY = dy * .1;
          g.beginPath(); g.moveTo(cx2 + dx, cy2); g.lineTo(cx2 + dx * .55, cy2 + dy * .55); g.lineTo(cx2, cy2 + dy); g.closePath(); g.fill(); }
        g.restore(); });
      vignette(api, .28, '110,40,0', .45); grain(api, .045, t);
    };
  }
};
