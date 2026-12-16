/* Yearbook Signatures (Farewell): the last spread of a school yearbook, glossy coated paper with a soft gutter down the
   middle and a printed "Autographs" band. As the invitation goes on, friends sign the page round the card one by one in
   ballpoint and gel pen: messages, names, hearts, stars, arrows and a smiley, each written stroke by stroke. A window's
   light slides slowly over the gloss. */
import { TAU, rng, cached, lowres, field, noise, fbm, grain, vignette, at, smooth } from '../lib.js';

const INKS = ['#1d3a96', '#1d3a96', '#1a1a22', '#c2306e', '#1f6e48', '#5a2aa0'];
const FONTS = ["'Caveat'", "'Reenie Beanie'", "'Nothing You Could Do'", "'Homemade Apple'", "'Caveat'", "'Shadows Into Light'"];
const NOTES = [['Stay in touch!', '– Rayan'], ['Never change :)', 'Huda'], ['Room 12 forever', '– Sami'], ['Best of luck!!', 'Leena'], ['See you at the top', 'Omar'],
  ['BFFs ♥', 'Noor & Sara'], ['Don’t forget me', '– Adil'], ['Bus trips >>>', 'Bilal'], ['Call me!!', 'Maya'], ['Proud of us', 'Iman'],
  ['Class of ’27', 'Faris'], ['Go conquer it', 'Dina'], ['Miss you already', 'Zara'], ['Keep smiling', 'Karim'], ['Friends for life', 'Aisha'], ['Sign here →', '']];
const DOODLES = ['heart', 'star', 'smile', 'arrow', 'swirl', 'heart', 'star', 'underline'];

function doodle(g, kind, s) {
  g.beginPath();
  if (kind === 'heart') { g.moveTo(0, s * .35); g.bezierCurveTo(-s * .9, -s * .2, -s * .45, -s * .85, 0, -s * .3); g.bezierCurveTo(s * .45, -s * .85, s * .9, -s * .2, 0, s * .35); }
  else if (kind === 'star') { for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * TAU * 2 / 5; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * s * .55, Math.sin(a) * s * .55); } }
  else if (kind === 'smile') { g.arc(0, 0, s * .5, 0, TAU); g.moveTo(-s * .17, -s * .12); g.lineTo(-s * .17, -s * .05); g.moveTo(s * .17, -s * .12); g.lineTo(s * .17, -s * .05); g.moveTo(-s * .28, s * .1); g.quadraticCurveTo(0, s * .38, s * .28, s * .1); }
  else if (kind === 'arrow') { g.moveTo(-s * .6, s * .2); g.quadraticCurveTo(0, -s * .4, s * .6, 0); g.moveTo(s * .35, -s * .2); g.lineTo(s * .6, 0); g.lineTo(s * .38, s * .2); }
  else if (kind === 'swirl') { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU * 2.2, r = s * .05 + i / 40 * s * .5; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } }
  else { g.moveTo(-s * .7, 0); g.quadraticCurveTo(0, s * .12, s * .7, -s * .05); g.moveTo(-s * .6, s * .12); g.quadraticCurveTo(0, s * .22, s * .6, s * .08); }
}

export default {
  name: 'Yearbook Signatures', theme: '#f4f2ec',
  fn: "'Caveat',cursive", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#f4f2ec', '#dcd8cf', '#1d3a96'],
  demo: { groom: { name: 'Class of 2027', short: 'Class of 2027', parents: 'Al Noor Public School' }, solo: true, event: { label: 'Farewell' },
    bismillah: false, arabic: false, blessing: { show: false },
    intro: { line1: 'Signing off, never signing out', line2: 'You are invited to the farewell of' }, closing: { english: 'Bring your yearbook and a pen.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Reenie+Beanie&family=Nothing+You+Could+Do&family=Homemade+Apple&family=Shadows+Into+Light&family=Montserrat:wght@400;500;600;800&display=swap');
body.x-yearbook-signatures{--bg:#f4f2ec;--ink:#22232a;--soft:#5d5f68;--name:#1d3a96;--acc:#c2306e;--door:#fdfdfb;--seal:#1d3a96;--seal2:#3a5cc4;--sealInk:#ffffff;--uiSoft:#2a2b33;
 --mk:linear-gradient(90deg,#1d3a96,#3a5cc4)}
body.x-yearbook-signatures #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:linear-gradient(135deg,rgba(255,255,255,.9),rgba(255,255,255,0) 40%,rgba(255,255,255,0) 70%,rgba(255,255,255,.5)),#fdfdfb;
 box-shadow:0 1px 2px rgba(40,40,60,.2),0 18px 40px rgba(40,40,70,.18),inset 0 0 0 1px rgba(0,0,0,.04)}
body.x-yearbook-signatures #card:after{content:"";position:absolute;left:6%;right:6%;top:4.5%;height:5px;border-radius:2px;background:linear-gradient(90deg,#1d3a96,#3a5cc4 60%,#c2306e);pointer-events:none}
body.x-yearbook-signatures .nm{font-weight:700;line-height:1.02;letter-spacing:.005em}
body.x-yearbook-signatures .amp{font-family:'Caveat',cursive;font-weight:700}
body.x-yearbook-signatures .k{font-family:'Montserrat',sans-serif;font-weight:800;letter-spacing:.26em;color:#1d3a96}
body.x-yearbook-signatures .day{font-family:'Montserrat',sans-serif;font-weight:800;letter-spacing:-.04em;color:#1d3a96}
body.x-yearbook-signatures .tm,body.x-yearbook-signatures .vn{font-family:'Montserrat',sans-serif;font-weight:600;letter-spacing:-.01em}
body.x-yearbook-signatures .l1,body.x-yearbook-signatures .par,body.x-yearbook-signatures .wd,body.x-yearbook-signatures .pl,body.x-yearbook-signatures .en,body.x-yearbook-signatures .msg{font-family:'Caveat',cursive;font-style:normal;font-weight:500;font-size:1.25em;color:#3a3d4a}
body.x-yearbook-signatures .rule{height:2px;background:#c2306e;border-radius:2px}
body.x-yearbook-signatures .orn{color:#c2306e}
body.x-yearbook-signatures .door{background:#fdfdfb;box-shadow:inset 0 0 0 1px rgba(0,0,0,.05)}
body.x-yearbook-signatures #seal{font-family:'Caveat',cursive;font-weight:700}
body.x-yearbook-signatures .btn.solid{background:#1d3a96;border-color:#1d3a96;color:#fff}`,

  draw(api) {
    const page = () => cached(api, 'page', () => { const [w, h] = lowres(api, .5), n = noise(23);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, px / 9, py / 9, 3), gut = Math.exp(-Math.pow((x - .5) * 30, 2)), edge = Math.exp(-Math.pow((x - .5) * 9, 2)) * .5,
        k = .985 + (v - .5) * .02 - gut * .16 - edge * .035; return [247 * k, 246 * k, 241 * k]; }); });
    /* where the notes go: measured in their own handwriting, kept on screen, off the card and apart */
    const plan = () => cached(api, 'plan' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const W = api.W, H = api.H, C = api.CR, mob = api.mobile || api.W < 600, r = rng(77), L = [], B = [];
      const g = api.cx, fs0 = mob ? 19 : 31, top = mob ? 30 : 46, max = mob ? 7 : 16;
      for (let i = 0; i < 500 && L.length < max; i++) { const s = { font: FONTS[Math.floor(r() * FONTS.length)], ink: INKS[Math.floor(r() * INKS.length)], dd: DOODLES[Math.floor(r() * DOODLES.length)], rot: (r() - .5) * .3, sz: .85 + r() * .3 };
        const note = L.length === max - 1 ? NOTES[NOTES.length - 1] : NOTES[L.length % (NOTES.length - 1)]; s.fs = fs0 * s.sz * (s.font.includes('Homemade') ? .7 : 1);
        g.font = `${s.fs}px ${s.font},cursive`; const tw = Math.max(g.measureText(note[0]).width, g.measureText(note[1]).width * .82), dw = s.fs * 1.2, w = tw + dw + 10, h = s.fs * 2.05;
        const x = w / 2 + 6 + r() * (W - w - 12), y = top + h * .45 + r() * (H - top - h - 4);
        const box = [x - w / 2, y - h * .55, x + w / 2, y + h * .45];
        if (box[2] > C.x - 6 && box[0] < C.x + C.w + 6 && box[3] > C.y - 6 && box[1] < C.y + C.h + 6) continue;
        if (B.some(q => box[0] < q[2] + 8 && box[2] > q[0] - 8 && box[1] < q[3] + 4 && box[3] > q[1] - 4)) continue;
        B.push(box); s.x = x - dw / 2; s.y = y; s.tw = tw; s.note = note; L.push(s); }
      return { L }; });
    const write = (g, s, txt, fs, y, k) => { if (k <= 0 || !txt) return; g.save(); g.font = `${fs}px ${s.font},cursive`; const w = g.measureText(txt).width;
      g.beginPath(); g.rect(-w / 2 - 4, y - fs, (w + 8) * k, fs * 1.6); g.clip(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.fillStyle = s.ink; g.globalAlpha = .9; g.fillText(txt, 0, y); g.globalAlpha = .25; g.fillText(txt, .6, y + .4); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || api.W < 600;
      g.drawImage(page(), 0, 0, W, H);
      /* the printed "Autographs" band along the top of the spread */
      const bh = mob ? 22 : 34; g.fillStyle = 'rgba(29,58,150,.88)'; g.fillRect(0, 0, W, bh); g.fillStyle = 'rgba(194,48,110,.9)'; g.fillRect(0, bh, W, 3);
      g.fillStyle = 'rgba(255,255,255,.92)'; g.font = `800 ${bh * .42}px 'Montserrat',Arial,sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
      const lab = 'A U T O G R A P H S'; g.fillText(lab, 18, bh / 2); g.textAlign = 'right'; g.fillText(lab, W - 18, bh / 2);
      g.fillStyle = 'rgba(40,40,50,.45)'; g.font = `500 ${mob ? 9 : 11}px 'Montserrat',Arial,sans-serif`; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillText('186', 16, H - 12); g.textAlign = 'right'; g.fillText('187', W - 16, H - 12);
      const { L } = plan(), s0 = api.seg('open') || api.seg('invite'), se = api.seg('end'), a0 = s0 ? s0.a + .2 : 1, a1 = se ? se.a + .3 : 30;
      L.forEach((s, i) => { const t0 = i === L.length - 1 ? a1 : a0 + i / Math.max(1, L.length - 1) * (a1 - a0 - 1), d = raw - t0; if (d <= 0) return;
        const fs = s.fs, k1 = smooth(0, 1, d / 1.1), k2 = smooth(0, 1, (d - .9) / .6), k3 = smooth(0, 1, (d - 1.3) / .8);
        g.save(); g.translate(s.x, s.y); g.rotate(s.rot);
        write(g, s, s.note[0], fs, 0, k1); write(g, s, s.note[1], fs * .82, fs * .95, k2);
        if (k3 > 0 && s.note[1] !== '') { const ds = fs * 1.05; g.save(); g.translate(s.tw / 2 + ds * .7, -fs * .2); g.strokeStyle = s.ink; g.lineWidth = mob ? 1.4 : 1.8; g.lineCap = 'round'; g.lineJoin = 'round';
          g.setLineDash([ds * 6 * k3, ds * 8]); doodle(g, s.dd, ds); g.globalAlpha = .85; g.stroke(); g.restore(); }
        g.restore(); });
      /* a window's light sliding over the glossy coating */
      const sx = ((t * .02) % 1.6 - .3) * W, gl = g.createLinearGradient(sx - W * .25, 0, sx + W * .25, H * .4);
      gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(.5, 'rgba(255,255,255,.22)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
      vignette(api, .16, '40,40,60', .55); grain(api, .03, t);
    };
  }
};
