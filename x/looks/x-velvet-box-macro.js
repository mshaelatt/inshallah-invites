/* Velvet Box Macro (Jewellery launch): a close look at a midnight-blue velvet ring box on velvet cloth. As the card
   opens the lid swings up behind it, showing the ivory satin lining, and the ring in its cushion catches the light:
   the stone flashes facet by facet and throws little rainbows of refracted light across the velvet. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Velvet Box Macro', theme: '#070b1c',
  fn: "'Bodoni Moda',Didot,Georgia,serif", ft: "'Montserrat','Helvetica Neue',Arial,sans-serif",
  vcol: ['#070b1c', '#121a3a', '#4a5a9a'],
  demo: { groom: { name: 'The Noor Collection', short: 'Noor', parents: 'fine jewellery by Al Noor Jewellers' }, solo: true, event: { label: 'Collection launch' },
    bismillah: false, arabic: false, ending: 'Made to be kept', blessing: { show: false },
    intro: { line1: 'Made to be kept for ever', line2: 'You are invited to the launch of' }, closing: { english: 'Every piece can be tried on during the evening.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,400;0,500;1,400&family=Montserrat:wght@300;400;500&display=swap');
body.x-velvet-box-macro{--bg:#070b1c;--ink:#f2efe8;--soft:#b9bccb;--name:#ffffff;--acc:#d8c08a;--door:#101734;--seal:#d8c08a;--seal2:#f6e7bf;--sealInk:#101734;--uiSoft:#dfe1ea;
 --mk:linear-gradient(110deg,#c9ccd8,#ffffff 35%,#bfc6e0 55%,#ffffff 75%,#c9ccd8)}
body.x-velvet-box-macro #card{top:41%;height:min(58svh,540px);width:min(84vw,420px)}
@media(max-width:600px){body.x-velvet-box-macro #card{top:40%;height:min(60svh,540px)}}
body.x-velvet-box-macro #card:before{content:"";position:absolute;inset:0;border-radius:4px;background:${grainCSS(.06, 1.4)},linear-gradient(170deg,rgba(18,26,58,.93),rgba(9,13,32,.95));
 box-shadow:inset 0 0 0 1px rgba(216,192,138,.5),inset 0 0 0 6px rgba(9,13,32,.9),inset 0 0 0 7px rgba(216,192,138,.25),0 26px 60px rgba(0,0,10,.6)}
body.x-velvet-box-macro .door{background:linear-gradient(170deg,#18214a,#0b1028);box-shadow:inset 0 0 0 1px rgba(216,192,138,.45),0 18px 40px rgba(0,0,10,.5)}
body.x-velvet-box-macro .k{font-family:'Montserrat',sans-serif;font-weight:400;letter-spacing:.36em;color:var(--acc)}
body.x-velvet-box-macro .nm{font-weight:400;background:linear-gradient(110deg,#c9ccd8,#ffffff 35%,#bfc6e0 55%,#ffffff 75%,#c9ccd8);-webkit-background-clip:text;background-clip:text;color:transparent}
body.x-velvet-box-macro .l1,body.x-velvet-box-macro .en,body.x-velvet-box-macro .msg,body.x-velvet-box-macro .par{font-weight:300}
body.x-velvet-box-macro .rule{height:1px;background:linear-gradient(90deg,transparent,#d8c08a,transparent)}
body.x-velvet-box-macro .orn{color:var(--acc)}
body.x-velvet-box-macro .btn{background:rgba(16,23,52,.9);color:#f2efe8;border-color:rgba(216,192,138,.4)}body.x-velvet-box-macro .btn.solid{background:#d8c08a;color:#101734;border-color:#d8c08a}`,

  draw(api) {
    /* velvet: soft pile with a sheen that follows the folds of the cloth */
    const velvet = (key, w, h, base, sheen, seed) => cached(api, key, () => { const n = noise(seed), n2 = noise(seed + 5), r = rng(seed), [B0, B1, B2] = base, [S0, S1, S2] = sheen;
      return field(w, h, (x, y) => { const f = fbm(n, x * 2.2, y * 2.2, 4), s = Math.pow(Math.max(0, Math.sin((f * 3 + x * .8) * Math.PI)), 3), p = fbm(n2, x * 160, y * 160, 2) * .14 + r() * .06, k = .75 + f * .4 + p;
        return [B0 * k + S0 * s * .35, B1 * k + S1 * s * .35, B2 * k + S2 * s * .35]; }); });
    const cloth = () => { const [w, h] = lowres(api, .4); return velvet('cloth', w, h, [9, 14, 36], [70, 90, 160], 7); };
    const satin = () => cached(api, 'satin', () => { const n = noise(12); return field(160, 220, (x, y) => { const f = fbm(n, x * 3, y * 2, 3), s = Math.pow(.5 + .5 * Math.sin((x * 2.4 + y * .6 + f * 1.4) * Math.PI * 2), 2), k = .82 + s * .18;
      return [238 * k, 230 * k, 214 * k]; }); });
    const R = rng(4), SP = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * TAU + R() * .4, w: .02 + R() * .03, l: .5 + R() * .5, h: R() }));
    const facets = (g, x, y, s, t, alpha) => {
      /* a round brilliant seen from the front and a little above: girdle ellipse, table, kite and star facets */
      const ry = s * .5, tab = s * .45, k = 8;
      for (let i = 0; i < k * 2; i++) { const a0 = i / (k * 2) * TAU, a1 = (i + 1) / (k * 2) * TAU, am = (a0 + a1) / 2;
        const p0 = [x + Math.cos(a0) * s, y + Math.sin(a0) * ry], p1 = [x + Math.cos(a1) * s, y + Math.sin(a1) * ry], q = [x + Math.cos(am) * tab, y - s * .18 + Math.sin(am) * tab * .45];
        const v = .5 + .5 * Math.sin(t * 2.3 + i * 2.1 + Math.sin(t * .7 + i) * 2), hue = (i * 47 + t * 40) % 360, b = 40 + v * 60;
        g.fillStyle = v > .86 ? `hsla(${hue},80%,${b}%,${alpha})` : `hsla(220,12%,${b}%,${alpha})`; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.lineTo(...q); g.closePath(); g.fill(); }
      g.beginPath(); for (let i = 0; i < k; i++) { const a = i / k * TAU + TAU / 16; g.lineTo(x + Math.cos(a) * tab, y - s * .18 + Math.sin(a) * tab * .45); } g.closePath();
      const tg = g.createLinearGradient(x - tab, y - s * .4, x + tab, y); tg.addColorStop(0, `rgba(255,255,255,${alpha})`); tg.addColorStop(.5, `rgba(190,200,225,${alpha})`); tg.addColorStop(1, `rgba(245,248,255,${alpha})`); g.fillStyle = tg; g.fill();
      g.strokeStyle = `rgba(255,255,255,${.35 * alpha})`; g.lineWidth = .6; g.stroke(); };
    const star = (g, x, y, r, a) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${a})`; for (const ang of [0, Math.PI / 2]) { g.save(); g.translate(x, y); g.rotate(ang + .3); g.beginPath(); g.ellipse(0, 0, r, r * .06, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); glow(g, x, y, r * .5, '#ffffff', a * .6); };

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), mob = api.mobile, cx = C.x + C.w / 2;
      g.drawImage(cloth(), 0, 0, W, H);
      glow(g, cx, C.y + C.h * .4, Math.max(W, H) * .6, '#3c4f9a', .14);
      /* the box: base below the card, the lid hinged at its back edge */
      const bw = Math.min(W * .94, C.w * 1.42), sp = H - C.y - C.h, hinge = C.y + C.h + Math.max(18, sp * .36), bh = Math.min(Math.max(40, sp * .5), bw * .42), bx = cx - bw / 2;
      const op = smooth(2.8, 8.5, T.raw), lidH = (C.h + (hinge - C.y - C.h) + C.h * .06) * op;
      /* soft shadow under the box */
      g.save(); g.filter = 'blur(18px)'; g.fillStyle = 'rgba(0,0,8,.7)'; g.fillRect(bx + 10, hinge + bh * .7, bw - 20, bh * .45); g.restore();
      /* lid: rises behind the card as it opens, ivory satin inside a velvet frame */
      if (lidH > 4) { const ly = hinge - lidH, inset = Math.min(22, bw * .05);
        g.save(); g.shadowColor = 'rgba(0,0,10,.6)'; g.shadowBlur = 30; g.fillStyle = '#0f1532'; g.beginPath(); g.roundRect(bx, ly, bw, lidH, [16, 16, 0, 0]); g.fill(); g.restore();
        const vg = g.createLinearGradient(bx, 0, bx + bw, 0); vg.addColorStop(0, '#0b1028'); vg.addColorStop(.5, '#1b2552'); vg.addColorStop(1, '#0a0e24'); g.fillStyle = vg; g.beginPath(); g.roundRect(bx, ly, bw, lidH, [16, 16, 0, 0]); g.fill();
        g.save(); g.beginPath(); g.roundRect(bx + inset, ly + inset, bw - inset * 2, lidH - inset, [10, 10, 0, 0]); g.clip(); g.drawImage(satin(), bx + inset, ly + inset, bw - inset * 2, lidH - inset);
        const sh = g.createLinearGradient(0, ly, 0, hinge); sh.addColorStop(0, 'rgba(60,50,30,.35)'); sh.addColorStop(.3, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,30,20,.3)'); g.fillStyle = sh; g.fillRect(bx, ly, bw, lidH);
        g.strokeStyle = 'rgba(150,120,70,.5)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(bx + inset + 6, ly + inset + 6, bw - inset * 2 - 12, lidH - inset - 6); g.setLineDash([]); g.restore();
        g.strokeStyle = 'rgba(216,192,138,.5)'; g.lineWidth = 1.2; g.beginPath(); g.roundRect(bx + .5, ly + .5, bw - 1, lidH, [16, 16, 0, 0]); g.stroke(); }
      /* the closed lid lying on the base before it opens */
      if (op < .5) { const ch = bh * .32 * (1 - op * 2); if (ch > 1) { g.fillStyle = '#18214a'; g.beginPath(); g.roundRect(bx, hinge - ch, bw, ch + 2, [14, 14, 0, 0]); g.fill(); g.strokeStyle = 'rgba(216,192,138,.35)'; g.stroke(); } }
      /* the base: cushion on top, velvet front, a thin gold line where lid meets base */
      const cush = bh * .34; g.fillStyle = '#0d1330'; g.fillRect(bx, hinge, bw, bh);
      const fr = g.createLinearGradient(0, hinge + cush, 0, hinge + bh); fr.addColorStop(0, '#202b5e'); fr.addColorStop(.25, '#141c42'); fr.addColorStop(1, '#070a1c'); g.fillStyle = fr; g.beginPath(); g.roundRect(bx, hinge + cush, bw, bh - cush, [0, 0, 12, 12]); g.fill();
      g.save(); g.globalAlpha = .55; g.drawImage(cloth(), 0, 0, W * .4, H * .4, bx, hinge + cush, bw, bh - cush); g.restore();
      const cg = g.createLinearGradient(0, hinge, 0, hinge + cush); cg.addColorStop(0, '#232f66'); cg.addColorStop(.5, '#121a3e'); cg.addColorStop(1, '#0a0f26'); g.fillStyle = cg; g.fillRect(bx, hinge, bw, cush);
      g.fillStyle = '#04060f'; g.beginPath(); g.ellipse(cx, hinge + cush * .55, bw * .07, cush * .14, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(216,192,138,.7)'; g.fillRect(bx, hinge + cush - 1, bw, 1.4);
      /* the ring: band dropping into the slit, the stone on top */
      const gs = Math.min(bw * .09, Math.max(22, sp * .24), 54), gy = hinge + cush * .4 - gs * .95, rv = smooth(3.5, 9, T.raw);
      g.save(); g.lineWidth = gs * .22; const bg = g.createLinearGradient(cx - gs, 0, cx + gs, 0); bg.addColorStop(0, '#7d6a3e'); bg.addColorStop(.3, '#f3dc9c'); bg.addColorStop(.55, '#b8954e'); bg.addColorStop(.8, '#fff0c0'); bg.addColorStop(1, '#6d5a32');
      g.strokeStyle = bg; g.beginPath(); g.ellipse(cx, hinge + cush * .5, gs * .95, gs * 1.05, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      g.fillStyle = '#d9c189'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * gs * .25, gy + gs * .5); g.lineTo(cx + s * gs * .5, gy + gs * 1.0); g.lineTo(cx + s * gs * .36, gy + gs * 1.02); g.closePath(); g.fill(); }
      g.restore();
      facets(g, cx, gy, gs * .7, t, 1);
      /* refractions: spectral streaks thrown from the stone across the velvet, turning slowly */
      const fire = rv * (.7 + .3 * Math.sin(t * .9)) * (1 + prog(api, u, 'end', 0, 2) * .4);
      if (fire > 0) { g.save(); g.globalCompositeOperation = 'screen'; const Lmax = Math.hypot(W, H) * .7;
        for (const s of SP) { const a = s.a + Math.sin(t * .15 + s.h * 6) * .25 + t * .02, len = Lmax * s.l, x2 = cx + Math.cos(a) * len, y2 = gy + Math.sin(a) * len * .8;
          const gr = g.createLinearGradient(cx, gy, x2, y2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.15, `rgba(255,255,255,${.06 * fire})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr;
          g.beginPath(); g.moveTo(cx, gy); g.lineTo(cx + Math.cos(a - s.w) * len, gy + Math.sin(a - s.w) * len * .8); g.lineTo(cx + Math.cos(a + s.w) * len, gy + Math.sin(a + s.w) * len * .8); g.closePath(); g.fill();
          /* the little rainbow where the streak lands */
          const d = .35 + s.h * .4, rx = cx + Math.cos(a) * len * d, ry = gy + Math.sin(a) * len * d * .8, rr = (mob ? 16 : 26) * (.6 + s.l * .6);
          g.save(); g.translate(rx, ry); g.rotate(a); const sp = g.createLinearGradient(-rr, 0, rr, 0); ['#ff3b3b', '#ffb23b', '#f6ff3b', '#3bff7a', '#3bd2ff', '#6b3bff'].forEach((c, i) => sp.addColorStop(i / 5, c));
          g.globalAlpha = .32 * fire * (.5 + .5 * Math.sin(t * 1.3 + s.h * 9)); g.filter = mob ? 'none' : 'blur(2px)'; g.fillStyle = sp; g.beginPath(); g.ellipse(0, 0, rr, rr * .18, 0, 0, TAU); g.fill(); g.restore(); }
        g.restore();
        glow(g, cx, gy, gs * 2.2, '#cfe0ff', .22 * fire);
        for (let i = 0; i < 4; i++) { const ph = (t * .6 + i * .25) % 1, a = Math.sin(ph * Math.PI); star(g, cx + Math.cos(i * 2.4) * gs * .4, gy - gs * .15 + Math.sin(i * 1.7) * gs * .12, gs * (.6 + i * .15), a * fire * .55); } }
      vignette(api, .6, '0,0,8', .35); grain(api, .045, t);
    };
  }
};
