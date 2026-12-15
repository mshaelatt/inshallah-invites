/* Wooden Blocks (First birthday): a sunny playroom, a soft painted wall and a pale maple floor. Natural beech alphabet
   blocks with painted letters tumble down one after another and land in a row that spells the little one's name;
   more blocks stack into towers beside the invitation as it goes on, under a cotton bunting that sways a little. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, wood, glow, grain, vignette, at, prog, smooth, rr, grainCSS } from '../lib.js';

const CHILD = { label: 'A verse on children', ayah: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ', ayahMeaning: 'My Lord, grant me from Yourself a good offspring. You hear every prayer.', ayahRef: 'Surah Aal-Imran · 3:38', short: 'رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً', shortMeaning: 'My Lord, grant me from Yourself a good offspring.', dua: 'بَارَكَ اللَّهُ لَكَ فِي الْمَوْهُوبِ لَكَ، وَشَكَرْتَ الْوَاهِبَ، وَبَلَغَ أَشُدَّهُ، وَرُزِقْتَ بِرَّهُ', duaMeaning: 'May Allah bless you in the gift He has given you. May you thank the Giver, may the child grow strong, and may you be granted its goodness.' };
const PAINT = ['#d8352a', '#2c62b5', '#f2b31d', '#3a9a4a'];

export default {
  name: 'Wooden Blocks', theme: '#f4efe6',
  fn: "'Baloo 2','Nunito',sans-serif", ft: "'Nunito','Helvetica Neue',Arial,sans-serif",
  vcol: ['#e3d9c8', '#f4efe6', '#c9a77a'],
  demo: { groom: { name: 'Ibrahim Zayd', short: 'Ibrahim', parents: 'turns one' }, solo: true, event: { label: 'First birthday' },
    intro: { line1: 'Alhamdulillah for a wonderful first year', line2: 'Join us to celebrate the first birthday of' }, closing: { english: 'Come and make his first birthday special.' }, blessing: CHILD },
  css: `@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:ital,wght@0,400;0,700;1,400&display=swap');
body.x-wooden-blocks{--bg:#f4efe6;--ink:#2f3540;--soft:#5d6470;--name:#2c62b5;--acc:#d8352a;--door:#fffaf1;--seal:#d8352a;--seal2:#f07a5a;--sealInk:#fffaf1;--uiSoft:#2f3540;
 --mk:linear-gradient(120deg,#d8352a,#f2b31d 35%,#3a9a4a 65%,#2c62b5)}
body.x-wooden-blocks #card{height:min(74svh,700px);top:46%}
body.x-wooden-blocks #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:${grainCSS(.08, 1.2)},#fffaf1;box-shadow:0 2px 0 #eadfcc,0 20px 38px rgba(90,60,20,.2),0 4px 8px rgba(90,60,20,.12)}
body.x-wooden-blocks #card:after{content:"";position:absolute;inset:10px;border-radius:8px;pointer-events:none;border:6px solid transparent;
 border-image:repeating-linear-gradient(90deg,#d8352a 0 24px,#f2b31d 24px 48px,#3a9a4a 48px 72px,#2c62b5 72px 96px) 6;opacity:.85}
body.x-wooden-blocks .nm{font-family:'Baloo 2',sans-serif;font-weight:800;line-height:1;letter-spacing:.01em}
body.x-wooden-blocks .amp{color:var(--acc)}
body.x-wooden-blocks .k{font-family:'Nunito',sans-serif;font-weight:700;letter-spacing:.26em;color:#d8352a}
body.x-wooden-blocks .day,body.x-wooden-blocks .tm,body.x-wooden-blocks .vn{font-family:'Baloo 2',sans-serif;font-weight:800;color:#2c62b5}
body.x-wooden-blocks .rule{height:6px;border-radius:3px;background:linear-gradient(90deg,#d8352a 0 25%,#f2b31d 25% 50%,#3a9a4a 50% 75%,#2c62b5 75%)}
body.x-wooden-blocks .door{background:${grainCSS(.08, 1.2)},#fffaf1;box-shadow:0 16px 30px rgba(90,60,20,.18)}
body.x-wooden-blocks .door.l{border-radius:14px 0 0 14px}body.x-wooden-blocks .door.r{border-radius:0 14px 14px 0}
body.x-wooden-blocks .btn{background:rgba(255,250,241,.96);color:#2f3540}body.x-wooden-blocks .btn.solid{background:#2c62b5;border-color:#2c62b5;color:#fffaf1}`,

  draw(api) {
    let F = 0; document.fonts.load("800 40px 'Baloo 2'").then(() => { F = 1; }, () => {});
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(4); return field(w, h, (x, y) => { const m = fbm(n, x * 4, y * 4, 4), k = .95 + m * .06; return [246 * k, 240 * k, 230 * k]; }); });
    const floor = (w, h) => cached(api, 'floor' + Math.round(h), () => { const [c, q] = canvas(w, h), pw = 26, tile = wood(512, pw, ['#e2c39a', '#c79f6e'], 7); for (let y = 0, i = 0; y < h; y += pw, i++) { const off = (i * 173) % 512; q.drawImage(tile, -off, y); q.drawImage(tile, 512 - off, y); q.drawImage(tile, 1024 - off, y); q.drawImage(tile, 1536 - off, y); q.fillStyle = 'rgba(80,50,20,.25)'; q.fillRect(0, y, w, 1); }
      const sh = q.createLinearGradient(0, 0, 0, h); sh.addColorStop(0, 'rgba(60,40,20,.25)'); sh.addColorStop(.25, 'rgba(60,40,20,0)'); sh.addColorStop(1, 'rgba(255,255,255,.1)'); q.fillStyle = sh; q.fillRect(0, 0, w, h); return c; });
    const grainT = () => cached(api, 'bw', () => wood(128, 128, ['#ecd2a8', '#d6b27e'], 3));
    /* a beech block seen from the front and a little above: painted letter on the face in a routed border, end grain on top */
    const block = (ch, col, s) => cached(api, 'b' + ch + col + Math.round(s) + F, () => { const d = s * .26, pad = 4, [c, q] = canvas(s + d + pad * 2, s + d + pad * 2); q.translate(pad, pad + d);
      const tp = new Path2D(); tp.moveTo(0, 0); tp.lineTo(d, -d); tp.lineTo(s + d, -d); tp.lineTo(s, 0); tp.closePath(); const sd = new Path2D(); sd.moveTo(s, 0); sd.lineTo(s + d, -d); sd.lineTo(s + d, s - d); sd.lineTo(s, s); sd.closePath();
      for (const [P, k] of [[tp, 1.08], [sd, .78]]) { q.save(); q.clip(P); q.drawImage(grainT(), 0, -d, s + d, s + d); q.fillStyle = k > 1 ? 'rgba(255,255,255,.18)' : 'rgba(60,30,0,.22)'; q.fill(P); q.restore(); }
      q.save(); rr(q, 0, 0, s, s, s * .04); q.clip(); q.drawImage(grainT(), 0, 0, s, s); q.restore();
      q.strokeStyle = col; q.lineWidth = s * .06; rr(q, s * .09, s * .09, s * .82, s * .82, s * .05); q.stroke(); q.strokeStyle = 'rgba(60,30,0,.18)'; q.lineWidth = 1; rr(q, s * .09 - s * .03, s * .09 - s * .03, s * .88, s * .88, s * .07); q.stroke();
      q.font = `800 ${Math.round(s * .66)}px 'Baloo 2','Nunito',sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = 'rgba(60,30,0,.25)'; q.fillText(ch, s / 2 + 1, s * .56 + 1.5); q.fillStyle = col; q.fillText(ch, s / 2, s * .56);
      q.strokeStyle = 'rgba(255,240,210,.6)'; q.lineWidth = 1; q.beginPath(); q.moveTo(0, s); q.lineTo(0, 0); q.lineTo(d, -d); q.lineTo(s + d, -d); q.stroke(); return { c, pad, d }; });
    /* a block that falls from above, tumbling, and lands with a small bounce at (x, y) = its front face's lower left */
    const drop = (g, ch, col, s, x, y, d, spin) => { if (d <= 0) return; const fall = Math.min(1, d / .55), e = fall * fall, B = block(ch, col, s), hgt = (y + s) * (1 - e), bounce = d > .55 ? Math.abs(Math.sin(Math.min(1, (d - .55) / .35) * Math.PI)) * s * .12 * (1 - Math.min(1, (d - .55) / .35)) : 0;
      const rot = (1 - fall) * spin, cy = y - hgt - bounce;
      g.save(); g.globalAlpha = .28 * fall; g.fillStyle = '#4a3010'; g.beginPath(); g.ellipse(x + s * .6, y + s * .99, s * .62 * (.5 + .5 * fall), s * .08, 0, 0, TAU); g.fill(); g.restore();
      g.save(); g.translate(x + s / 2, cy + s / 2); g.rotate(rot); g.drawImage(B.c, -s / 2 - B.pad, -s / 2 - B.pad - B.d); g.restore(); };
    const flag = (g, x, y, w, h, col, sw) => { g.save(); g.translate(x, y); g.rotate(sw); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(0, h); g.closePath(); g.shadowColor = 'rgba(80,50,20,.25)'; g.shadowBlur = 4; g.shadowOffsetY = 3; g.fillStyle = col; g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 6; i++) g.fillRect(-w / 2 + i * w / 6, 0, w / 12, h * .1); g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, side = (W - C.w) / 2, wide = side > 140, below = H - C.y - C.h;
      g.drawImage(wall(), 0, 0, W, H);
      /* sunlight from a window on the right */
      g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,220,150,.5)'; g.beginPath(); g.moveTo(W, H * .05); g.lineTo(W * .55, H * .2); g.lineTo(W * .45, H * .75); g.lineTo(W, H * .6); g.fill(); g.restore();
      /* the floor: the blocks' row sits on it */
      const nm = (api.G('groom.short', '') || api.G('groom.name', '') || 'One').replace(/\s+/g, '').toUpperCase().slice(0, wide ? 10 : 7), ch = [...nm], n = ch.length;
      const s = Math.max(26, Math.min(wide ? 62 : 52, below * .62, (W - 24) / (n * 1.12 + .3))), fy = wide ? H - Math.max(s * .55, Math.min(below * .5, s * 1.1)) : H - Math.max(8, (below - s * 1.15) / 2), fh = H - fy + s * .25;
      g.drawImage(floor(W, Math.ceil(fh)), 0, fy - s * .25); g.fillStyle = '#efe6d6'; g.fillRect(0, fy - s * .25 - 6, W, 6); g.fillStyle = 'rgba(90,60,20,.15)'; g.fillRect(0, fy - s * .25, W, 2);
      /* bunting along the top */
      const nb = Math.ceil(W / 46), by = Math.min(C.y * .4, 26), sag = Math.min(C.y * .3, 22); g.strokeStyle = '#a98e6a'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = i / 40 * W; g.lineTo(x, by + Math.sin(i / 40 * Math.PI) * sag); } g.stroke();
      const fl = Math.min(34, Math.max(16, C.y * .7)); for (let i = 0; i < nb; i++) { const f = (i + .5) / nb, x = f * W, y = by + Math.sin(f * Math.PI) * sag; flag(g, x, y, fl * .9, fl, PAINT[i % 4], Math.sin(t * 1.3 + i) * .05); }
      /* the name: one block per letter, tumbling in through the opening */
      const gap = s * .12, rowW = n * s + (n - 1) * gap + s * .26;
      const op = (api.seg('open') || api.seg('invite')), t0 = op ? op.a + .2 : 1;
      for (let i = 0; i < n; i++) drop(g, ch[i], PAINT[i % 4], s, W / 2 - rowW / 2 + i * (s + gap), fy - s, raw - t0 - i * .32, (i % 2 ? 1 : -1) * (2.2 + (i % 3) * .6));
      /* towers beside the card, a block for each later part */
      if (wide) { const ts = Math.min(side * .34, 86), seq = [['couple', 'A', 0], ['date', 'B', 1], ['time', '1', 0], ['venue', 'C', 1], ['verse', '★', 0]], base = [0, 0];
        for (const [k, c2, sd] of seq) { const sg = api.seg(k); if (!sg) continue; const lvl = base[sd]++, x = sd ? C.x + C.w + side * .5 - ts * .6 + (lvl % 2 ? 5 : -3) : C.x - side * .5 - ts * .6 + (lvl % 2 ? -4 : 3);
          drop(g, c2, PAINT[(lvl + sd * 2 + 1) % 4], ts, x, fy - ts * (lvl + 1) - ts * .02 * lvl, raw - sg.a - .3, (sd ? 1 : -1) * 1.6); } }
      glow(g, W * .85, H * .25, Math.max(W, H) * .6, '#fff1d0', .14);
      vignette(api, .18, '90,60,20', .5); grain(api, .03, t);
    };
  }
};
