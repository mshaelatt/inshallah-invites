/* On Air (Live Podcast Taping): a small recording studio lined with charcoal acoustic foam. A vintage ribbon
   microphone hangs in its shock-mount on a boom arm; above the door a glass ON AIR box is dark until the invitation
   opens, then flickers on and stays lit, washing the foam in red. A live waveform runs across the room, breathing
   like speech, with an LED level meter beside it. The card is a cue card on dark felt. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, smooth, rr } from '../lib.js';

export default {
  name: 'On Air', theme: '#141518',
  fn: "'Space Grotesk','Helvetica Neue',Arial,sans-serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#141518', '#1f2125', '#e8392b'],
  demo: { groom: { name: 'The Long Table Podcast', short: 'Long Table', parents: 'recorded live with Faris Rahman' }, solo: true, event: { label: 'Live podcast taping' },
    bismillah: false, arabic: false, ending: 'Stay tuned.', blessing: { show: false },
    intro: { line1: 'Recorded live, in front of you', line2: 'You are invited to a live taping of' }, closing: { english: 'Doors close when the red light goes on.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:ital,wght@0,400;0,500;0,600;1,400&display=swap');
body.x-on-air{--bg:#141518;--ink:#f3f1ec;--soft:#a9a7a2;--name:#ffffff;--acc:#ff4a3a;--door:#1e2024;--seal:#e8392b;--seal2:#ff5a4a;--sealInk:#ffffff;--uiSoft:#f3f1ec;
 --mk:linear-gradient(90deg,#e8392b,#ff7a5a)}
body.x-on-air #card:before{content:"";position:absolute;inset:0;border-radius:14px;background:radial-gradient(120% 80% at 50% 0%,#26282d,#191a1e 70%);
 box-shadow:inset 0 0 0 1px rgba(255,255,255,.07),inset 0 1px 0 rgba(255,255,255,.1),0 30px 70px rgba(0,0,0,.6)}
body.x-on-air #card:after{content:"";position:absolute;left:50%;top:18px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#ff4a3a;box-shadow:0 0 10px #ff4a3a,0 0 22px rgba(255,74,58,.6)}
body.x-on-air .nm{font-family:'Space Grotesk',sans-serif;font-weight:700;letter-spacing:-.035em;line-height:1.02;font-size:calc(clamp(30px,10cqw,58px)*var(--fs,1))}
body.x-on-air .amp{color:var(--acc)}
body.x-on-air .k{font-family:'Space Grotesk',sans-serif;font-weight:600;letter-spacing:.24em;color:var(--acc)}
body.x-on-air .day,body.x-on-air .tm,body.x-on-air .vn{font-family:'Space Grotesk',sans-serif;font-weight:600;letter-spacing:-.03em}
body.x-on-air .l1,body.x-on-air .en,body.x-on-air .msg,body.x-on-air .par,body.x-on-air .pl,body.x-on-air .wd{font-style:normal}
body.x-on-air .rule{height:2px;width:36px;border-radius:2px;background:var(--acc)}
body.x-on-air .orn{color:var(--acc)}
body.x-on-air .door{background:linear-gradient(180deg,#24262b,#1b1c20);box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
body.x-on-air #seal{font-family:'Space Grotesk',sans-serif;font-weight:700}
body.x-on-air .btn{background:#24262b;color:#f3f1ec;border-color:rgba(255,255,255,.14)}body.x-on-air .btn.solid{background:#e8392b;color:#fff;border-color:#e8392b}`,

  draw(api) {
    /* acoustic foam: wedge tiles turned alternately, each wedge lit on one face */
    const foam = () => cached(api, 'foam', () => { const [w, h] = lowres(api, .5), n = noise(2), cell = api.W < 600 ? 26 : 34;
      return field(w, h, (x, y, px, py) => { const X = px * 2, Y = py * 2, cx = Math.floor(X / cell), cy = Math.floor(Y / cell), fx = (X % cell) / cell, fy = (Y % cell) / cell, flip = (cx + cy) % 2;
        const ph = flip ? fx : fy, wedge = (ph * 4) % 1, lit = wedge < .5 ? .75 + wedge * .5 : 1.25 - (wedge - .5) * 1.1, pore = fbm(n, X * .35, Y * .35, 2), seam = (fx < .03 || fy < .03) ? .6 : 1;
        const k = lit * seam * (.85 + (pore - .5) * .4); return [40 * k, 42 * k, 47 * k]; }); });
    const geo = () => { const W = api.W, H = api.H, C = api.CR, mob = W < 600;
      return { W, H, C, mob, box: mob ? { x: 12, y: Math.max(8, C.y * .5 - 16), w: 84, h: 30 } : { x: C.x * .5 - Math.min(110, C.x * .36), y: C.y + 20, w: Math.min(220, C.x * .72), h: Math.min(76, C.x * .25) },
        mic: mob ? { x: W - 40, y: Math.max(18, C.y * .5), s: Math.min(.36, C.y / 190) } : { x: C.x + C.w + (W - C.x - C.w) * .5, y: C.y + C.h * .36, s: Math.min(1, (W - C.x - C.w) / 300, H / 820) } }; };
    /* the ribbon mic: a chrome capsule with a slotted grille, a dark window with the ribbon, in a sprung ring */
    const mic = () => cached(api, 'mic' + Math.round(geo().mic.s * 100), () => { const s = geo().mic.s, w = 120 * s, h = 220 * s, [c, g] = canvas(w * 2.4, h * 1.4), ox = w * .7, oy = h * .2;
      const ch = g.createLinearGradient(ox, 0, ox + w, 0); ch.addColorStop(0, '#5d6168'); ch.addColorStop(.18, '#f4f6f9'); ch.addColorStop(.35, '#a6abb3'); ch.addColorStop(.6, '#e4e7ec'); ch.addColorStop(1, '#4c4f55');
      g.fillStyle = ch; rr(g, ox, oy, w, h, w * .48); g.fill();
      g.save(); rr(g, ox + w * .12, oy + h * .1, w * .76, h * .8, w * .38); g.clip(); g.fillStyle = '#17181b'; g.fillRect(ox, oy, w, h);
      g.strokeStyle = 'rgba(210,214,220,.55)'; g.lineWidth = Math.max(1, s * 2.2); for (let y = oy + h * .1; y < oy + h * .9; y += 5 * s + 2) { g.beginPath(); g.moveTo(ox, y); g.lineTo(ox + w, y); g.stroke(); }
      const rb = g.createLinearGradient(ox + w * .45, 0, ox + w * .55, 0); rb.addColorStop(0, 'rgba(190,160,110,.2)'); rb.addColorStop(.5, 'rgba(255,230,180,.8)'); rb.addColorStop(1, 'rgba(190,160,110,.2)'); g.fillStyle = rb; g.fillRect(ox + w * .46, oy + h * .15, w * .08, h * .7); g.restore();
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2 * s; rr(g, ox + w * .12, oy + h * .1, w * .76, h * .8, w * .38); g.stroke();
      return c; });
    const box = (lit, G) => cached(api, 'box' + (lit ? 1 : 0) + Math.round(G.box.w) + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const { w, h } = G.box, [c, g] = canvas(w + 40, h + 40); g.translate(20, 20);
      g.fillStyle = '#1a1a1c'; rr(g, 0, 0, w, h, h * .12); g.fill(); const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, lit ? '#ff5a46' : '#4a1612'); gl.addColorStop(1, lit ? '#c41f14' : '#2a0c0a');
      g.fillStyle = gl; rr(g, h * .12, h * .12, w - h * .24, h * .76, h * .08); g.fill(); g.fillStyle = lit ? '#fff3ea' : 'rgba(255,200,190,.25)'; g.font = `700 ${h * .42}px 'Space Grotesk',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (lit) { g.shadowColor = 'rgba(255,200,170,.9)'; g.shadowBlur = h * .2; } g.fillText('ON AIR', w / 2, h * .53); g.shadowBlur = 0; g.fillStyle = 'rgba(255,255,255,.18)'; rr(g, h * .16, h * .14, w - h * .32, h * .2, h * .06); g.fill(); return c; });
    const n = noise(77);

    return (u, t) => {
      const g = api.cx, G = geo(), W = G.W, H = G.H, C = G.C, T = at(api, u), raw = T.raw;
      g.drawImage(foam(), 0, 0, W, H);
      const s0 = (api.seg('open') || api.seg('invite')).a, d = raw - s0 - .4, on = d < 0 ? 0 : d < .9 ? ((Math.sin(d * 40) > .2 || d > .75) ? 1 : .15) : 1;
      /* light: a cool key from above, red from the sign when lit */
      const k = g.createRadialGradient(W * .5, -H * .2, 0, W * .5, H * .3, Math.max(W, H)); k.addColorStop(0, 'rgba(200,215,255,.12)'); k.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = k; g.fillRect(0, 0, W, H);
      const bx = G.box.x + G.box.w / 2, by = G.box.y + G.box.h / 2; if (on > 0) { glow(g, bx, by, Math.max(W, H) * .55, '#ff3a26', .16 * on); glow(g, bx, by, G.box.w * 1.2, '#ff5a3a', .25 * on); }
      /* the waveform: speech-like, scrolling across the room behind the card */
      const wy = G.mob ? C.y + C.h + (H - C.y - C.h) * .5 : C.y + C.h * .7, amp = (G.mob ? (H - C.y - C.h) * .3 : C.h * .1) * smooth(0, 1, d / 1.2), step = G.mob ? 3 : 4;
      if (amp > .5) { g.save(); g.globalCompositeOperation = 'lighter'; for (let x = 0; x < W; x += step) { const p = (x + t * 120) * .012, env = Math.pow(fbm(n, p * .25, 3, 3), 2) * 2.4, v = Math.abs(Math.sin(p * 6.3) * fbm(n, p * 2, 7, 2)) * env * amp + 1;
        const a = .35 + .4 * (1 - Math.abs(x - W / 2) / W); g.fillStyle = `rgba(255,${110 + v / amp * 80},${80 + v / amp * 40},${a})`; g.fillRect(x, wy - v, step - 1.2, v * 2); } g.restore(); }
      /* LED meter */
      if (!G.mob && amp > .5) { const mx = C.x * .5 - 9, my = C.y + C.h * .12, segs = 16, lvl = Math.floor((.5 + .5 * fbm(n, t * 3, 1, 3)) * segs * smooth(0, 1, d / 1.2));
        for (let i = 0; i < segs; i++) { const y = my + (segs - i) * 11, c = i > 13 ? '#ff3a2a' : i > 10 ? '#ffc23a' : '#4ade80'; g.fillStyle = i < lvl ? c : 'rgba(255,255,255,.06)'; rr(g, mx, y, 18, 8, 2); g.fill(); if (i < lvl) glow(g, mx + 9, y + 4, 14, c, .25); } }
      /* the boom arm and the microphone */
      { const M = G.mic, mc = mic(), sway = Math.sin(t * .7) * .015; g.save(); g.strokeStyle = '#1b1c20'; g.lineCap = 'round'; g.lineWidth = Math.max(3, 9 * M.s);
        g.beginPath(); g.moveTo(W + 10, -10); g.lineTo(M.x + 60 * M.s, M.y - 140 * M.s); g.lineTo(M.x, M.y - 10 * M.s); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = Math.max(1, 2 * M.s); g.stroke();
        g.translate(M.x, M.y); g.rotate(sway); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 30 * M.s; g.shadowOffsetX = -14 * M.s; g.shadowOffsetY = 20 * M.s; g.drawImage(mc, -mc.width * .5 + 12 * M.s, 0); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10 * M.s; const yw = 120 * M.s * .72, yx = 12 * M.s, mid = 154 * M.s;
        g.strokeStyle = '#26272b'; g.lineWidth = Math.max(3, 9 * M.s); g.lineJoin = 'round'; g.beginPath(); g.moveTo(yx, -10 * M.s); g.lineTo(yx, 18 * M.s); g.moveTo(yx - yw, mid); g.lineTo(yx - yw, 18 * M.s); g.lineTo(yx + yw, 18 * M.s); g.lineTo(yx + yw, mid); g.stroke();
        g.shadowColor = 'transparent'; g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = Math.max(1, 2 * M.s); g.stroke();
        for (const sx of [-1, 1]) { const kg = g.createRadialGradient(yx + sx * yw - 4 * M.s, mid - 4 * M.s, 0, yx + sx * yw, mid, 14 * M.s); kg.addColorStop(0, '#6a6d74'); kg.addColorStop(1, '#141518'); g.fillStyle = kg; g.beginPath(); g.arc(yx + sx * yw, mid, 13 * M.s, 0, TAU); g.fill(); }
        g.restore();
        if (on > 0) glow(g, M.x - 30 * M.s, M.y + 100 * M.s, 120 * M.s, '#ff4a3a', .1 * on); }
      /* the sign */
      const B = box(on > .5, G); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 8; g.drawImage(B, G.box.x - 20, G.box.y - 20); g.restore();
      vignette(api, .55, '0,0,0', .4); grain(api, .05, t);
    };
  }
};
