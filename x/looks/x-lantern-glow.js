/* Lantern Glow (Eid Dinner): a deep teal plastered wall at night. A pierced brass fanous hangs on its chain; when
   the invitation opens its candle is lit and the lantern's cut-out stars, arches and drops are thrown across the wall
   as a field of warm light, swinging gently as the lantern sways and flickering with the flame. Coloured glass
   panes glow amber, rose and green. The light grows richer through the evening. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, motes, at, smooth } from '../lib.js';

const EID = { label: 'A verse on Eid', ayah: 'وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ', ayahMeaning: 'Complete the number of days, and proclaim Allah’s greatness for guiding you, so that you may be grateful.', ayahRef: 'Surah Al-Baqarah · 2:185', short: 'وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ', shortMeaning: 'Proclaim Allah’s greatness for guiding you.', dua: 'تَقَبَّلَ اللَّهُ مِنَّا وَمِنْكُمْ', duaMeaning: 'May Allah accept from us and from you.' };
/* a pierced shape, centred on 0,0 with size 1 */
const SHAPES = [
  g => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? .42 : 1; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); },
  g => { g.beginPath(); g.moveTo(-.55, 1); g.lineTo(-.55, -.1); g.quadraticCurveTo(-.55, -.7, 0, -1); g.quadraticCurveTo(.55, -.7, .55, -.1); g.lineTo(.55, 1); g.closePath(); },
  g => { g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(.7, .1, 0, 1); g.quadraticCurveTo(-.7, .1, 0, -1); g.closePath(); },
  g => { g.beginPath(); g.arc(0, 0, .55, 0, TAU); }
];

export default {
  name: 'Lantern Glow', theme: '#0b2a2c',
  fn: "'Cinzel',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#0b2a2c', '#124145', '#e8b45e'],
  demo: { groom: { name: 'The Rahman family', short: 'Rahmans', parents: 'Eid Mubarak' }, solo: true, event: { label: 'Eid al-Fitr' },
    intro: { line1: 'Eid Mubarak', line2: 'Celebrate Eid with' }, closing: { english: 'Taqabbal Allahu minna wa minkum.' }, blessing: EID },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Amiri:wght@400;700&display=swap');
body.x-lantern-glow{--bg:#0b2a2c;--ink:#21302c;--soft:#5b6a64;--name:#1a2a26;--acc:#a8741f;--door:#f6eedb;--seal:#a8741f;--seal2:#e8b45e;--sealInk:#fff6e0;--uiSoft:#f4e7c8;
 --mk:linear-gradient(100deg,#a8741f,#f3d491 45%,#a8741f 75%,#e8c070)}
body.x-lantern-glow #card:before{content:"";position:absolute;inset:0;border-radius:50% 50% 10px 10px/22% 22% 10px 10px;background:radial-gradient(120% 70% at 50% 30%,#fdf8ec,#f1e6cc);
 box-shadow:inset 0 0 0 8px #fbf4e2,inset 0 0 0 9.5px #c9973f,inset 0 0 0 12px #fbf4e2,inset 0 0 0 12.6px rgba(201,151,63,.55),0 0 60px rgba(255,190,100,.2),0 30px 70px rgba(0,10,12,.6)}
body.x-lantern-glow .sc{padding-top:6cqh}
body.x-lantern-glow .nm{font-family:'Cinzel',serif;font-weight:600;line-height:1.08;font-size:calc(clamp(26px,8.6cqw,50px)*var(--fs,1));background:linear-gradient(100deg,#8a5d16,#c89a45 40%,#7a5012 70%,#b98a35);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-lantern-glow .amp{font-family:'Cormorant Garamond',serif;font-style:italic;color:var(--acc)}
body.x-lantern-glow .k{font-family:'Cinzel',serif;letter-spacing:.22em;color:var(--acc)}
body.x-lantern-glow .bis,body.x-lantern-glow .ay{color:#5a3f12}
body.x-lantern-glow .day,body.x-lantern-glow .tm,body.x-lantern-glow .vn{font-family:'Cinzel',serif;font-weight:600}
body.x-lantern-glow .rule{height:1px;background:linear-gradient(90deg,transparent,#c9973f,transparent)}
body.x-lantern-glow .orn{color:#c9973f}
body.x-lantern-glow .door{background:linear-gradient(180deg,#123f43,#0c2d30);box-shadow:inset 0 0 0 1px rgba(232,180,94,.5)}
body.x-lantern-glow .door.l{border-radius:100% 0 0 10px/22% 0 0 10px}body.x-lantern-glow .door.r{border-radius:0 100% 10px 0/0 22% 10px 0}
body.x-lantern-glow .btn{background:#fbf4e2;color:#21302c;border-color:rgba(201,151,63,.5)}body.x-lantern-glow .btn.solid{background:#0f3a3d;color:#fbf4e2;border-color:#0f3a3d}`,

  draw(api) {
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .45), n = noise(7), n2 = noise(18);
      return field(w, h, (x, y, px, py) => { const v = fbm(n, x * 5, y * 5, 5), t = fbm(n2, px * .4, py * .4, 2), k = .78 + (v - .5) * .35 + (t - .5) * .06; return [16 * k, 72 * k, 76 * k]; }); });
    /* the pattern of holes in the lantern (angle, height, shape, size), and where each throws light on the wall */
    const HOLES = (() => { const r = rng(12), o = []; for (let ring = 0; ring < 7; ring++) { const n = 9 + ring * 3; for (let i = 0; i < n; i++) o.push({ a: i / n * TAU + ring * .3, ring, s: ring % 4, sz: .55 + r() * .25, c: r() }); } return o; })();
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600, s = mob ? Math.min(.42, C.y / 150) : Math.min(1, C.x / 330, H / 760);
      return { W, H, C, mob, s, x: mob ? 40 : C.x * .5, y: mob ? Math.max(30, C.y * .6) : C.y + C.h * .3 }; };
    /* the fanous itself, drawn once; lit or unlit glass */
    const lantern = (lit) => cached(api, 'lan' + lit + Math.round(geo().s * 100), () => { const s = geo().s, w = 150 * s, h = 300 * s, [c, g] = canvas(w * 1.6, h * 1.3), ox = w * .8, oy = h * .12;
      const brass = (x0, x1) => { const b = g.createLinearGradient(x0, 0, x1, 0); b.addColorStop(0, '#5a3a12'); b.addColorStop(.3, '#e2b862'); b.addColorStop(.5, '#fff0b8'); b.addColorStop(.7, '#b98a35'); b.addColorStop(1, '#4a300e'); return b; };
      /* finial and dome */
      g.fillStyle = brass(ox - w * .05, ox + w * .05); g.beginPath(); g.arc(ox, oy - h * .02, w * .05, 0, TAU); g.fill(); g.fillRect(ox - w * .02, oy, w * .04, h * .06);
      g.fillStyle = brass(ox - w * .4, ox + w * .4); g.beginPath(); g.moveTo(ox - w * .42, oy + h * .24); g.quadraticCurveTo(ox - w * .4, oy + h * .07, ox, oy + h * .05); g.quadraticCurveTo(ox + w * .4, oy + h * .07, ox + w * .42, oy + h * .24); g.closePath(); g.fill();
      /* the body: glass panes behind a pierced brass skin */
      const by = oy + h * .24, bh = h * .46, bw = w * .84;
      const glass = g.createLinearGradient(ox - bw / 2, 0, ox + bw / 2, 0); [[0, '#8a3b1a'], [.25, lit ? '#ffb347' : '#5a3a1a'], [.5, lit ? '#ffe3a0' : '#6a4a22'], [.62, lit ? '#e05a4a' : '#4a2018'], [.8, lit ? '#6fd08c' : '#1e3a24'], [1, '#3a2010']].forEach(([p, cc]) => glass.addColorStop(p, cc));
      g.fillStyle = glass; g.fillRect(ox - bw / 2, by, bw, bh);
      g.fillStyle = brass(ox - bw / 2, ox + bw / 2); g.save(); g.beginPath(); g.rect(ox - bw / 2, by, bw, bh);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const x = ox - bw / 2 + (i + .5) * bw / 5 + (r % 2 ? bw / 10 : 0), y = by + (r + .5) * bh / 4, sc = Math.min(bw / 5, bh / 4) * .34 * Math.cos(((i + .5) / 5 - .5) * 1.8);
        g.save(); g.translate(x, y); g.scale(sc * .9, sc); SHAPES[(r + i) % 4](g); g.restore(); }
      g.fill('evenodd'); g.restore();
      const sh = g.createLinearGradient(ox - bw / 2, 0, ox + bw / 2, 0); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(.4, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(ox - bw / 2, by, bw, bh);
      g.fillStyle = brass(ox - bw * .55, ox + bw * .55); g.fillRect(ox - bw * .54, by - h * .012, bw * 1.08, h * .03); g.fillRect(ox - bw * .54, by + bh - h * .015, bw * 1.08, h * .03);
      /* the bottom: a cone and a drop */
      g.beginPath(); g.moveTo(ox - bw * .5, by + bh); g.quadraticCurveTo(ox - bw * .2, by + bh + h * .14, ox, by + bh + h * .2); g.quadraticCurveTo(ox + bw * .2, by + bh + h * .14, ox + bw * .5, by + bh); g.fill();
      g.beginPath(); g.arc(ox, by + bh + h * .23, w * .045, 0, TAU); g.fill();
      return c; });

    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw, P = T.P;
      g.drawImage(wall(), 0, 0, W, H);
      const s0 = (api.seg('open') || api.seg('invite')).a, d = raw - s0 - .3, lit = smooth(0, 1, d / 1.4), rich = .75 + .25 * smooth(.2, 1, P), fl = .86 + .08 * Math.sin(t * 9) + .06 * Math.sin(t * 23.7);
      const sway = Math.sin(t * .6) * .05, lx = G.x + Math.sin(sway) * 140 * G.s, ly = G.y + 150 * G.s * .2, cy = ly + G.s * 300 * .47, cx = lx;
      /* the thrown pattern: each hole projects outward from the flame, larger and softer the further it falls */
      if (lit > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const k = lit * rich * fl, base = Math.max(W, H);
        for (const h of HOLES) { const dist = base * (.09 + h.ring * .085), a = h.a + sway * 1.4, x = cx + Math.cos(a) * dist, y = cy + Math.sin(a) * dist * .82, sz = (11 + h.ring * 6) * (G.mob ? .55 : 1) * h.sz;
          if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; const col = h.c < .65 ? '255,186,92' : h.c < .82 ? '255,120,96' : '140,230,160';
          g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.scale(sz, sz * (1 + h.ring * .06)); SHAPES[h.s](g); g.restore();
          g.fillStyle = `rgba(${col},${(.5 - h.ring * .045) * k})`; g.fill(); }
        g.restore(); glow(g, cx, cy, base * .5, '#ffb04a', .14 * lit * fl * rich); glow(g, cx, cy, 90 * G.s + 30, '#ffd890', .35 * lit * fl); }
      /* chain from the ceiling */
      g.strokeStyle = '#8a6526'; g.lineWidth = Math.max(1.5, 3 * G.s); for (let y = -6, i = 0; y < ly + 6; y += 9 * G.s + 4, i++) { const f = y / (ly + 6), x = G.x + (lx - G.x) * f; g.beginPath(); i % 2 ? g.ellipse(x, y, 2 * G.s + 1, 5 * G.s + 2, 0, 0, TAU) : g.ellipse(x, y, 1, 5 * G.s + 2, 0, 0, TAU); g.stroke(); }
      /* the lantern, lit glass cross-fading in */
      const L0 = lantern(0), L1 = lantern(1); g.save(); g.translate(lx, ly); g.rotate(sway); g.shadowColor = 'rgba(0,8,10,.6)'; g.shadowBlur = 30 * G.s; g.shadowOffsetX = 20 * G.s; g.shadowOffsetY = 18 * G.s;
      g.drawImage(L0, -L0.width / 2, 0); g.shadowColor = 'transparent'; if (lit > 0) { g.globalAlpha = lit; g.drawImage(L1, -L1.width / 2, 0); } g.restore();
      if (lit > 0) { motes(api, t, G.mob ? 18 : 40, '#ffd8a0', 6, .3 * lit, { x: cx - W * .3, y: cy - H * .3, w: W * .6, h: H * .6 }); glow(g, C.x + C.w / 2, C.y + C.h * .3, C.w, '#ffc070', .06 * lit); }
      vignette(api, .6, '0,10,12', .4); grain(api, .045, t);
    };
  }
};
