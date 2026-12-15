/* Out-of-Office Postcard (Retirement): the whole screen is a sun-faded holiday photograph of a quiet beach, printed
   on old card with a white border. Waves roll in, a small fishing boat bobs offshore, and through the invitation the
   sun sinks towards the sea as the colours warm. The card is the postcard's back: a stamp, a postmark, and a red
   rubber stamp that reads "Auto-reply: gone fishing". */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const STAMP = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='144' viewBox='0 0 120 144'><defs><mask id='m'><rect width='120' height='144' fill='white'/>${Array.from({ length: 10 }, (_, i) => `<circle cx='${6 + i * 12}' cy='0' r='3.6' fill='black'/><circle cx='${6 + i * 12}' cy='144' r='3.6' fill='black'/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<circle cx='0' cy='${6 + i * 12}' r='3.6' fill='black'/><circle cx='120' cy='${6 + i * 12}' r='3.6' fill='black'/>`).join('')}</mask><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='%23f2b36b'/><stop offset='.55' stop-color='%23f6d9a6'/><stop offset='.56' stop-color='%234f8fa6'/><stop offset='1' stop-color='%23336f86'/></linearGradient></defs><g mask='url(%23m)'><rect width='120' height='144' fill='%23fbf6ea'/><rect x='12' y='12' width='96' height='104' fill='url(%23s)'/><circle cx='60' cy='66' r='16' fill='%23f7743f' opacity='.9'/><path d='M30 92q12-6 24 0t24 0' stroke='%23eaf4f2' stroke-width='2' fill='none' opacity='.7'/><text x='60' y='134' font-family='Georgia,serif' font-size='13' text-anchor='middle' fill='%23704a2a'>25</text></g></svg>`).replace(/%2523/g, '%23')}")`;
const MARK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='200' height='110' viewBox='0 0 200 110'><g fill='none' stroke='%23314a66' stroke-width='2' opacity='.55'><circle cx='52' cy='55' r='38'/><circle cx='52' cy='55' r='31'/>${[0, 1, 2, 3, 4].map(i => `<path d='M96 ${33 + i * 11}q13-7 26 0t26 0t26 0t26 0'/>`).join('')}</g><text x='52' y='51' font-family='Courier New,monospace' font-size='10' text-anchor='middle' fill='%23314a66' opacity='.6'>LAST DAY</text><text x='52' y='66' font-family='Courier New,monospace' font-size='10' text-anchor='middle' fill='%23314a66' opacity='.6'>AT WORK</text></svg>`).replace(/%2523/g, '%23')}")`;
const RUB = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='74' viewBox='0 0 260 74'><filter id='r'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.6 1.45'/><feComposite in='SourceGraphic' operator='in'/></filter><g filter='url(%23r)' fill='%23b8261d' stroke='%23c4362d'><rect x='4' y='4' width='252' height='66' rx='6' fill='none' stroke-width='3.5'/><rect x='11' y='11' width='238' height='52' rx='3' fill='none' stroke-width='1.4'/><text x='130' y='34' font-family='Courier New,monospace' font-weight='700' font-size='17' text-anchor='middle' stroke='none'>AUTO-REPLY:</text><text x='130' y='54' font-family='Courier New,monospace' font-weight='700' font-size='17' text-anchor='middle' stroke='none'>GONE FISHING</text></g></svg>`).replace(/%2523/g, '%23')}")`;

export default {
  name: 'Out-of-Office Postcard', theme: '#d8c7a6',
  fn: "'Homemade Apple','Caveat',cursive", ft: "'Courier Prime','Courier New',monospace",
  vcol: ['#d8c7a6', '#b9a37c', '#4f8fa6'],
  demo: { groom: { name: 'Yusuf Rahman', short: 'Yusuf', parents: 'after 32 years of service' }, solo: true, event: { label: 'Retirement party' },
    intro: { line1: 'With gratitude to Almighty Allah', line2: 'Join us to celebrate the retirement of' }, closing: { english: 'Thank you for being part of the journey.' },
    blessing: { label: 'A verse on gratitude', ayah: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', ayahMeaning: 'If you are grateful, I will surely give you more.', ayahRef: 'Surah Ibrahim · 14:7', short: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', shortMeaning: 'If you are grateful, I will surely give you more.', dua: 'بَارَكَ اللَّهُ فِيكُمْ', duaMeaning: 'May Allah bless you all.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Homemade+Apple&family=Courier+Prime:ital,wght@0,400;0,700;1,400&family=Special+Elite&display=swap');
body.x-out-of-office-postcard{--bg:#d8c7a6;--ink:#2c3a4a;--soft:#5b6470;--name:#1f3f63;--acc:#c4362d;--door:#f3ead8;--seal:#c4362d;--seal2:#e8735f;--sealInk:#fff4ea;--uiSoft:#2c3a4a;
 --mk:linear-gradient(160deg,#1f3f63,#3b6c95 45%,#c4362d 80%,#1f3f63)}
body.x-out-of-office-postcard #card{width:min(90vw,560px);height:min(76svh,720px);transform:translate(-50%,-50%) rotate(-1.2deg);filter:drop-shadow(0 22px 28px rgba(40,30,15,.38)) drop-shadow(0 2px 3px rgba(40,30,15,.3))}
body.x-out-of-office-postcard #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${STAMP} right 18px top 18px/58px auto no-repeat,${MARK} right 54px top 44px/120px auto no-repeat,
 ${grainCSS(.2, .7)},radial-gradient(ellipse at 80% 90%,rgba(170,130,70,.16),transparent 55%),radial-gradient(ellipse at 10% 10%,rgba(170,130,70,.12),transparent 45%),linear-gradient(175deg,#f7f0e1,#efe4cd)}
body.x-out-of-office-postcard #card:after{content:"POST CARD";position:absolute;left:22px;top:20px;font:700 12px/1 'Courier Prime',monospace;letter-spacing:.5em;color:#7a6a52;opacity:.75;pointer-events:none;
 padding-bottom:30px;width:200px;background:${RUB} left 0 bottom 0/180px auto no-repeat;transform:rotate(-5deg);transform-origin:0 0;height:90px}
body.x-out-of-office-postcard .sc{padding-top:calc(9cqh + 70px)}
body.x-out-of-office-postcard .nm{font-family:var(--fn);font-weight:400;line-height:1.5;font-size:calc(clamp(24px,8cqw,46px)*var(--fs,1))}
body.x-out-of-office-postcard .k{font-family:'Special Elite','Courier New',monospace;letter-spacing:.22em;color:#c4362d}
body.x-out-of-office-postcard .l1,body.x-out-of-office-postcard .par,body.x-out-of-office-postcard .wd,body.x-out-of-office-postcard .pl,body.x-out-of-office-postcard .en,body.x-out-of-office-postcard .msg{font-style:italic}
body.x-out-of-office-postcard .day,body.x-out-of-office-postcard .tm,body.x-out-of-office-postcard .vn{font-family:'Special Elite','Courier New',monospace;font-weight:400}
body.x-out-of-office-postcard .rule{height:0;border-top:2px dashed #c4362d;background:none}
body.x-out-of-office-postcard .door{background:${grainCSS(.2, .7)},linear-gradient(175deg,#f7f0e1,#efe4cd);box-shadow:inset 0 0 0 1px rgba(120,100,70,.3)}
body.x-out-of-office-postcard .door.l{border-radius:4px 0 0 4px}body.x-out-of-office-postcard .door.r{border-radius:0 4px 4px 0}
body.x-out-of-office-postcard .btn{background:rgba(247,240,225,.94);color:#2c3a4a;border-color:rgba(120,100,70,.35)}body.x-out-of-office-postcard .btn.solid{background:#c4362d;color:#fff4ea;border-color:#c4362d}`,

  draw(api) {
    const R = rng(44), CLOUD = Array.from({ length: 7 }, () => ({ x: R(), y: .06 + R() * .22, w: .12 + R() * .2, s: .4 + R() }));
    /* the photo's ageing: a fade towards warm, uneven bleach, and a few creases, made once */
    const age = () => cached(api, 'age', () => { const [w, h] = lowres(api, .3), n = noise(14); return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 3, 4), e = Math.max(Math.abs(x - .5), Math.abs(y - .5)) * 2;
      return [244, 226, 190, Math.min(255, (.08 + v * .16 + Math.pow(e, 4) * .3) * 255)]; }); });
    const sand = () => cached(api, 'sand', () => { const [w, h] = lowres(api, .5), n = noise(3); return field(w, Math.ceil(h * .3), (x, y, px, py) => { const v = fbm(n, x * 60, y * 30, 3), r = ((px * 7919 + py * 104729) % 97) / 97, k = .86 + v * .2 + (r - .5) * .1; return [226 * k, 200 * k, 158 * k]; }); });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, set = smooth(.05, 1, P);
      const hz = H * .5, shore = H * .74;
      /* sky: afternoon blue to sunset as the invitation goes on */
      const sky = g.createLinearGradient(0, 0, 0, hz);
      sky.addColorStop(0, mixc('#7fb3c9', '#6c7fa8', set)); sky.addColorStop(.7, mixc('#bfdbe0', '#f0b48a', set)); sky.addColorStop(1, mixc('#e6efe6', '#f8d3a0', set));
      g.fillStyle = sky; g.fillRect(0, 0, W, hz);
      /* the sun sinks towards the horizon */
      const sx = W * .72, sy = hz - H * (.36 - .33 * set), sr = Math.min(W, H) * .045;
      glow(g, sx, sy, sr * 9, mixc('#fff6dc', '#ff9a5a', set), .45); g.fillStyle = mixc('#fffbe9', '#ffb070', set); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
      /* faded clouds drifting */
      for (const c of CLOUD) { const x = ((c.x * W + t * 4 * c.s) % (W * 1.3)) - W * .15, y = c.y * H; g.save(); g.globalAlpha = .55; for (let i = 0; i < 5; i++) { const q = g.createRadialGradient(x + i * c.w * W * .18, y + Math.sin(i * 2) * 6, 0, x + i * c.w * W * .18, y, c.w * W * .22);
        q.addColorStop(0, mixc('#ffffff', '#ffd9b8', set)); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - c.w * W, y - c.w * W, c.w * W * 3, c.w * W * 2); } g.restore(); }
      /* the sea, deeper further out, with a path of light under the sun */
      const sea = g.createLinearGradient(0, hz, 0, shore); sea.addColorStop(0, mixc('#3d7f9a', '#41618a', set)); sea.addColorStop(1, mixc('#6fb7b4', '#c48a6e', set * .7));
      g.fillStyle = sea; g.fillRect(0, hz, W, shore - hz);
      g.save(); g.globalCompositeOperation = 'lighter'; const n = api.mobile ? 70 : 130;
      for (let i = 0; i < n; i++) { const k = i / n, y = hz + (shore - hz) * Math.pow(k, 1.6), sp = (W * .02 + k * W * .12) * (1 + set), x = sx + Math.sin(i * 12.9 + t * (1.2 + k)) * sp, a = (.5 - k * .35) * (.6 + .4 * Math.sin(t * 3 + i));
        g.fillStyle = `rgba(255,${Math.round(240 - set * 70)},${Math.round(200 - set * 110)},${Math.max(0, a)})`; g.fillRect(x - 6 - k * 10, y, 12 + k * 20, 1 + k * 1.5); }
      g.restore();
      /* a small fishing boat bobbing offshore, heading home as the sun sets */
      { const bx = W * (.18 + .12 * set) + Math.sin(t * .3) * 6, by = hz + (shore - hz) * .22 + Math.sin(t * 1.3) * 1.5, bs = Math.min(W, H) * .028, rk = Math.sin(t * 1.1) * .05;
        g.save(); g.translate(bx, by); g.rotate(rk); g.fillStyle = mixc('#3a3530', '#2a2228', set); g.beginPath(); g.moveTo(-bs * 1.4, 0); g.lineTo(bs * 1.4, 0); g.lineTo(bs, bs * .45); g.lineTo(-bs, bs * .45); g.closePath(); g.fill();
        g.fillRect(-bs * .1, -bs * 1.6, bs * .08, bs * 1.6); g.strokeStyle = 'rgba(40,35,30,.6)'; g.lineWidth = .8; g.beginPath(); g.moveTo(0, -bs * 1.5); g.lineTo(bs * 1.8, -bs * .2); g.stroke();
        g.fillStyle = mixc('#f1ece0', '#e7b893', set); g.beginPath(); g.moveTo(bs * .02, -bs * 1.5); g.lineTo(bs * .9, -bs * .2); g.lineTo(bs * .02, -bs * .2); g.fill(); g.restore();
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx - bs * 1.2, by + bs * .5, bs * 2.4, 1); }
      /* the beach, and waves washing in and drawing back */
      g.drawImage(sand(), 0, shore, W, H - shore);
      for (let i = 0; i < 3; i++) { const ph = (t * .12 + i / 3) % 1, y = shore + (H - shore) * (.05 + ph * .35), a = Math.sin(ph * Math.PI);
        g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x * .012 + i * 2 + t * .4) * 6 + Math.sin(x * .031 + i) * 3); g.lineTo(W, shore); g.lineTo(0, shore); g.closePath();
        g.fillStyle = `rgba(${mixc('#8fd0c8', '#d6a184', set * .6).match(/\w\w/g).map(h => parseInt(h, 16)).join(',')},${.28 * a + .1})`; g.fill();
        g.strokeStyle = `rgba(255,252,240,${.7 * a})`; g.lineWidth = 2; g.stroke(); }
      /* the darker wet line on the sand */
      g.fillStyle = 'rgba(120,95,60,.12)'; g.fillRect(0, shore, W, (H - shore) * .45);
      /* a deckchair and a fishing rod on the sand */
      { const cx = W * .86, cy = H * .9, s = Math.min(W, H) * .07; g.save(); g.translate(cx, cy); g.strokeStyle = '#6d4e2f'; g.lineWidth = s * .06; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-s, 0); g.lineTo(-s * .2, -s * 1.1); g.moveTo(s * .3, 0); g.lineTo(-s * .5, -s * .5); g.moveTo(-s * .5, -s * .5); g.lineTo(s * .55, -s * .45); g.stroke();
        const st = g.createLinearGradient(-s, 0, s, 0); for (let i = 0; i < 8; i++) { st.addColorStop(i / 8, i % 2 ? '#f3efe4' : '#d45a4a'); st.addColorStop((i + 1) / 8 - .001, i % 2 ? '#f3efe4' : '#d45a4a'); }
        g.fillStyle = st; g.beginPath(); g.moveTo(-s * .25, -s * 1.05); g.lineTo(-s * .55, -s * .45); g.lineTo(s * .5, -s * .4); g.lineTo(s * .45, -s * .55); g.closePath(); g.fill();
        g.strokeStyle = '#3b3128'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s * .9, 0); g.quadraticCurveTo(s * .4, -s * 2.2, -s * 1.8, -s * 3); g.stroke();
        g.strokeStyle = 'rgba(60,50,40,.5)'; g.lineWidth = .7; g.beginPath(); g.moveTo(-s * 1.8, -s * 3); g.quadraticCurveTo(-s * 2.6, -s * 1.5, -s * 3.4 + Math.sin(t) * 3, -s * .2); g.stroke();
        g.fillStyle = 'rgba(60,40,20,.2)'; g.beginPath(); g.ellipse(0, s * .05, s * 1.2, s * .12, 0, 0, TAU); g.fill(); g.restore(); }
      /* the print has aged: warm bleach and a white border all round */
      g.drawImage(age(), 0, 0, W, H);
      g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.3)'; g.fillRect(0, 0, W, H); g.restore();
      const bw = Math.max(10, Math.min(W, H) * .025); g.fillStyle = '#f2ead8'; g.fillRect(0, 0, W, bw); g.fillRect(0, H - bw, W, bw); g.fillRect(0, 0, bw, H); g.fillRect(W - bw, 0, bw, H);
      g.strokeStyle = 'rgba(120,100,70,.25)'; g.strokeRect(bw, bw, W - bw * 2, H - bw * 2);
      vignette(api, .3, '90,60,30', .5); grain(api, .07, t);
    };
  }
};
const mixc = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = s => Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * k); return '#' + [16, 8, 0].map(s => c(s).toString(16).padStart(2, '0')).join(''); };
