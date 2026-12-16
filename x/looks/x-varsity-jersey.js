/* Varsity Jersey (Sports Meet): a close-up of a maroon athletic jersey, polyester mesh with tiny breathing holes and
   soft folds, ribbed gold-and-white sleeve stripes in the corners. As the invitation goes on, chenille patches are
   pressed on round the card one at a time: a varsity letter, the number 27, a star, "GO", "1st" and a winged shoe's
   lightning bolt. Each patch is fuzzy chenille on a felt border, and a zig-zag stitch runs round it as it is sewn. */
import { TAU, rng, cached, canvas, lowres, field, noise, fbm, grain, vignette, at, smooth, rr } from '../lib.js';

const PATCH = [
  { k: 'open', alt: 'invite', txt: 'A', col: '#f3c234', felt: '#fbf6ea', rim: '#6d1220', font: "900 1px 'Graduate',serif", sc: 1.12 },
  { k: 'couple', txt: '27', col: '#fbf6ea', felt: '#f3c234', rim: '#6d1220', font: "900 1px 'Graduate',serif", sc: 1 },
  { k: 'date', txt: '★', col: '#f3c234', felt: '#fbf6ea', rim: '#6d1220', font: "900 1px 'Graduate',serif", sc: 1 },
  { k: 'time', txt: 'GO', col: '#fbf6ea', felt: '#1d2a4a', rim: '#f3c234', font: "900 1px 'Graduate',serif", sc: .9 },
  { k: 'venue', txt: '1st', col: '#f3c234', felt: '#fbf6ea', rim: '#6d1220', font: "900 1px 'Graduate',serif", sc: .85 },
  { k: 'verse', alt: 'venue', late: 2.6, txt: '⚡', col: '#fbf6ea', felt: '#f3c234', rim: '#6d1220', font: "900 1px 'Graduate',serif", sc: .95 },
  { k: 'end', txt: 'MVP', col: '#f3c234', felt: '#fbf6ea', rim: '#1d2a4a', font: "900 1px 'Graduate',serif", sc: .72 }
];

export default {
  name: 'Varsity Jersey', theme: '#6d1220',
  fn: "'Graduate',serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#6d1220', '#4a0a14', '#f3c234'],
  demo: { groom: { name: 'Al Noor Public School', short: 'Al Noor', parents: 'Annual Sports Meet 2027' }, solo: true, event: { label: 'Sports meet' },
    bismillah: false, arabic: false, ending: 'Ready, steady, go!', blessing: { show: false },
    intro: { line1: 'Ready, steady, go', line2: 'You are invited to the Sports Day of' }, closing: { english: 'Come and cheer our athletes on.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Graduate&family=Montserrat:wght@400;500;600;700;800&display=swap');
body.x-varsity-jersey{--bg:#6d1220;--ink:#2a1216;--soft:#6a4a46;--name:#6d1220;--acc:#c99a14;--door:#f6efe0;--seal:#6d1220;--seal2:#9a2434;--sealInk:#f3c234;--uiSoft:#f6efe0;
 --mk:linear-gradient(90deg,#6d1220,#9a2434)}
body.x-varsity-jersey #card:before{content:"";position:absolute;inset:0;border-radius:10px;
 background:repeating-linear-gradient(90deg,rgba(0,0,0,.018) 0 2px,rgba(255,255,255,.02) 2px 4px),radial-gradient(120% 90% at 30% 20%,#fbf6ea,#efe5cf);
 box-shadow:inset 0 0 0 7px #6d1220,inset 0 0 0 10px #f3c234,inset 0 0 0 13px #6d1220,0 4px 8px rgba(30,0,6,.35),0 26px 50px rgba(30,0,6,.45)}
body.x-varsity-jersey .nm{line-height:1.05;letter-spacing:.01em;text-transform:uppercase;font-size:calc(clamp(28px,9.5cqw,54px)*var(--fs,1))}
body.x-varsity-jersey .amp{font-family:'Graduate',serif;color:#c99a14}
body.x-varsity-jersey .k{font-family:'Montserrat',sans-serif;font-weight:800;letter-spacing:.3em;color:#6d1220}
body.x-varsity-jersey .day{font-family:'Graduate',serif;color:#6d1220;text-shadow:2px 2px 0 #f3c234}
body.x-varsity-jersey .tm,body.x-varsity-jersey .vn{font-family:'Montserrat',sans-serif;font-weight:700;letter-spacing:-.01em}
body.x-varsity-jersey .mon{font-family:'Graduate',serif}
body.x-varsity-jersey .l1,body.x-varsity-jersey .par,body.x-varsity-jersey .wd,body.x-varsity-jersey .pl,body.x-varsity-jersey .en,body.x-varsity-jersey .msg{font-style:normal;font-weight:500}
body.x-varsity-jersey .rule{height:4px;background:linear-gradient(180deg,#6d1220 0 33%,#f3c234 33% 66%,#6d1220 66%)}
body.x-varsity-jersey .orn{color:#c99a14}
body.x-varsity-jersey .door{background:#f6efe0;box-shadow:inset 0 0 0 7px #6d1220}
body.x-varsity-jersey #seal{font-family:'Graduate',serif}
body.x-varsity-jersey .btn{background:#f6efe0;color:#2a1216;border-color:rgba(0,0,0,.15)}body.x-varsity-jersey .btn.solid{background:#f3c234;color:#2a1216;border-color:#f3c234}`,

  draw(api) {
    /* the mesh: rows of little holes in the knit, offset every other row */
    const mesh = () => cached(api, 'mesh', () => { const s = 12, [c, g] = canvas(s * 2, s * 2); g.fillStyle = '#7a1626'; g.fillRect(0, 0, s * 2, s * 2);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = i * s + (j % 2 ? s / 2 : 0), y = j * s / 2 + s / 4;
        g.fillStyle = 'rgba(255,170,170,.10)'; g.beginPath(); g.ellipse(x, y + .6, 2.6, 1.9, 0, 0, TAU); g.fill();
        g.fillStyle = '#2a040a'; g.beginPath(); g.ellipse(x, y, 2.1, 1.5, 0, 0, TAU); g.fill(); }
      for (let y = 0; y < s * 2; y += 2) { g.fillStyle = `rgba(255,255,255,${y % 4 ? .025 : 0})`; g.fillRect(0, y, s * 2, 1); } return c; });
    /* soft folds of the cloth: light and shade, made once */
    const folds = () => cached(api, 'folds', () => { const [w, h] = lowres(api, .25), n = noise(41);
      return field(w, h, (x, y) => { const v = fbm(n, x * 2.2 + y * .7, y * 1.1, 4), f = Math.sin((x * 3 + v * 2.4) * Math.PI) * .5 + .5, k = (f - .5) * 1.1 + (v - .5) * .6;
        return k > 0 ? [255, 220, 210, Math.min(255, k * 120)] : [20, 0, 4, Math.min(255, -k * 260)]; }); });
    const patch = (i, S) => cached(api, 'p' + i + ':' + Math.round(S) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const P = PATCH[i], pad = S * .14, w = S + pad * 2, [c, g] = canvas(w, w), r = rng(i * 13 + 3);
      const fs = S * .78 * P.sc; g.font = P.font.replace('1px', fs + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle'; const cy = w / 2 + fs * .04;
      /* felt border in two layers, then the chenille letter itself */
      g.lineJoin = 'round'; g.strokeStyle = P.rim; g.lineWidth = S * .2; g.strokeText(P.txt, w / 2, cy); g.strokeStyle = P.felt; g.lineWidth = S * .13; g.strokeText(P.txt, w / 2, cy);
      const [m, q] = canvas(w, w); q.font = g.font; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = P.col; q.fillText(P.txt, w / 2, cy);
      q.globalCompositeOperation = 'source-atop'; const n = 2600 * (S / 120) ** 2;
      for (let k = 0; k < n; k++) { const x = r() * w, y = r() * w, a = r() * TAU, l = S * (.012 + r() * .02); q.strokeStyle = r() < .5 ? 'rgba(255,255,255,.2)' : 'rgba(60,20,0,.17)'; q.lineWidth = S * .008 + r() * S * .008;
        q.beginPath(); q.arc(x, y, l, a, a + 2.4 + r() * 2); q.stroke(); }
      const sh = q.createRadialGradient(w * .35, w * .3, 0, w / 2, w / 2, w * .6); sh.addColorStop(0, 'rgba(255,255,255,.18)'); sh.addColorStop(1, 'rgba(0,0,0,.22)'); q.fillStyle = sh; q.fillRect(0, 0, w, w);
      g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = S * .03; g.shadowOffsetY = S * .02; g.drawImage(m, 0, 0); return c; });
    const stripes = (g, x0, y0, ang, len, wd) => { g.save(); g.translate(x0, y0); g.rotate(ang);
      const cols = ['#f6efe0', '#f3c234', '#f6efe0']; for (let i = 0; i < 3; i++) { const y = i * wd * 1.35; g.fillStyle = cols[i]; g.fillRect(-len, y, len * 2, wd);
        g.fillStyle = 'rgba(0,0,0,.12)'; for (let x = -len; x < len; x += 3) g.fillRect(x, y, 1.2, wd); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-len, y + wd - 1.5, len * 2, 1.5); }
      g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || api.W < 600;
      g.save(); g.fillStyle = g.createPattern(mesh(), 'repeat'); g.fillRect(0, 0, W, H); g.restore();
      g.drawImage(folds(), 0, 0, W, H);
      const sw = mob ? 9 : 16; stripes(g, 0, H * .9, -.62, W * .4, sw); stripes(g, W, H * .9, .62, W * .4, sw);
      /* the patches, round the card */
      const S = mob ? Math.min(62, (H - C.y - C.h) * .72, C.y * .72, C.w * .2) : Math.min(120, C.x * .42, H * .16);
      const by = C.y + C.h + (H - C.y - C.h) * .5, rx = C.x + C.w + C.x * .5;
      const spots = mob
        ? [[C.x + C.w * .1, C.y * .52, -.12], [C.x + C.w * .37, C.y * .52, .06], [C.x + C.w * .63, C.y * .52, -.08], [C.x + C.w * .9, C.y * .52, .1], [C.x + C.w * .2, by, .1], [C.x + C.w * .5, by, -.06], [C.x + C.w * .8, by, .12]]
        : [[C.x * .5, C.y + C.h * .08, -.12], [rx, C.y + C.h * .2, .1], [C.x * .45, C.y + C.h * .38, .08], [rx, C.y + C.h * .52, -.1], [C.x * .55, C.y + C.h * .66, .06], [rx, C.y + C.h * .84, -.05], [C.x * .5, C.y + C.h * .94, .04]];
      PATCH.forEach((P, i) => { const own = api.seg(P.k), sg = own || (P.alt && api.seg(P.alt)); if (!sg) return; const d = raw - sg.a - .25 - (own ? 0 : P.late || 0); if (d <= 0) return;
        const k = smooth(0, 1, d / .5), [x, y, rot] = spots[i], im = patch(i, S), w = im.width, lift = (1 - k);
        g.save(); g.translate(x, y - lift * 18); g.rotate(rot + lift * .2); g.scale(1 + lift * .25, 1 + lift * .25); g.globalAlpha = Math.min(1, k * 1.6);
        g.shadowColor = 'rgba(20,0,4,.55)'; g.shadowBlur = 6 + lift * 18; g.shadowOffsetY = 3 + lift * 16; g.drawImage(im, -w / 2, -w / 2); g.shadowColor = 'transparent';
        /* the zig-zag stitch going round, as it is sewn on */
        const st = smooth(0, 1, (d - .45) / 1.4); if (st > 0) { g.save(); g.font = PATCH[i].font.replace('1px', S * .78 * PATCH[i].sc + 'px'); g.textAlign = 'center'; g.textBaseline = 'middle';
          g.setLineDash([3, 2]); g.lineWidth = Math.max(.8, S * .01); g.strokeStyle = 'rgba(60,20,10,.32)'; g.globalAlpha = st; g.strokeText(PATCH[i].txt, 0, S * .78 * PATCH[i].sc * .04); g.restore(); }
        g.restore(); });
      vignette(api, .5, '20,0,4', .4); grain(api, .05, t);
    };
  }
};
