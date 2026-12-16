/* Vintage Planisphere (Stargazing night): an old printed star wheel lying on a walnut desk under a lamp.
   The star disc, printed in Prussian blue with constellations and the Milky Way, turns under the paper holder
   through the opening of the invitation until the event's date on its rim meets the event's hour at the brass
   pointer: the sky as it will be that night. A pencil ring marks it, and at the end the sky turns on a little. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, motes, at, prog, smooth, wood, paperTile, grainCSS } from '../lib.js';

const MON = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'], ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const SERIF = "'Cinzel',Georgia,serif";

export default {
  name: 'Vintage Planisphere', theme: '#1b130c',
  fn: "'Cinzel',Georgia,serif", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#1b130c', '#3a2616', '#8a6a44'],
  demo: { groom: { name: 'A Night Under the Stars', short: 'Under the Stars', parents: 'hosted by the Calicut Astronomy Club' }, solo: true, event: { label: 'Stargazing night', start: '20:00', end: '23:30' },
    bismillah: false, arabic: false, ending: 'Clear skies', blessing: { show: false },
    intro: { line1: 'Look up', line2: 'You are invited to' }, closing: { english: 'Telescopes are provided. Bring a warm layer and a mat.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
body.x-vintage-planisphere{--bg:#1b130c;--ink:#2a2114;--soft:#5e4e36;--name:#1d2a4a;--acc:#8a5a22;--door:#efe3c6;--seal:#8a5a22;--seal2:#d9b06a;--sealInk:#f3e8cf;--uiSoft:#efe3c6;
 --mk:linear-gradient(90deg,#1d2a4a,#3c5484)}
body.x-vintage-planisphere #card{top:52%;height:min(64svh,580px);width:min(84vw,400px)}
body.x-vintage-planisphere #card:before{content:"";position:absolute;inset:0;border-radius:3px;background:${grainCSS(.22, .95)},radial-gradient(130% 90% at 40% 30%,#f5ebd2,#e7d6b0 70%,#d6c094);
 box-shadow:inset 0 0 0 10px rgba(0,0,0,0),inset 0 0 0 11px rgba(42,33,20,.55),inset 0 0 0 14px rgba(0,0,0,0),inset 0 0 0 14.6px rgba(42,33,20,.35),inset 0 0 50px rgba(120,80,30,.25),0 18px 40px rgba(0,0,0,.55)}
body.x-vintage-planisphere .door{background:${grainCSS(.22, .95)},#ead9b4;box-shadow:inset 0 0 0 9px rgba(0,0,0,0),inset 0 0 0 10px rgba(42,33,20,.45),0 14px 30px rgba(0,0,0,.4)}
body.x-vintage-planisphere .k{font-family:'Cinzel',serif;font-weight:500;letter-spacing:.26em;color:var(--acc)}
body.x-vintage-planisphere .nm{font-weight:500;color:var(--name);letter-spacing:.03em}
body.x-vintage-planisphere .day{font-family:'Cinzel',serif}
body.x-vintage-planisphere .rule{height:1px;background:linear-gradient(90deg,transparent,#8a5a22,transparent)}
body.x-vintage-planisphere .orn{color:var(--acc)}
body.x-vintage-planisphere .btn{background:#efe3c6;color:#2a2114;border-color:rgba(42,33,20,.4)}body.x-vintage-planisphere .btn.solid{background:#1d2a4a;border-color:#1d2a4a;color:#f3e8cf}`,

  draw(api) {
    const ready = () => (document.fonts && document.fonts.check(`12px ${SERIF}`)) ? 'f' : 'n';
    const geo = () => { const W = api.W, H = api.H, C = api.CR, ox = C.x + C.w / 2, oy = C.y + C.h / 2, Rd = W > C.w * 1.8 ? Math.min(oy - 26, W * .46) : Math.max(C.h * .62, W * .62); return { ox, oy, Rd, Rh: Rd * .87, Rw: Rd * .7 }; };
    const desk = () => cached(api, 'desk', () => { const [w, h] = lowres(api, .4); return wood(w, h, ['#5a3a20', '#2a180b'], 23); });
    const paper = () => cached(api, 'pp', () => paperTile('#e9dbb8', 6, .6, 320));
    /* the star disc with its date rim, drawn once (it only turns) */
    const disc = G => cached(api, 'disc' + ready(), () => { const { Rd, Rh } = G, s = Math.ceil(Rd * 2 * Math.min(2, api.DPR)), k = s / (Rd * 2), [c, q] = canvas(s, s), o = s / 2, n = noise(14), r = rng(33);
      q.translate(o, o); q.scale(k, k);
      q.save(); q.beginPath(); q.arc(0, 0, Rd, 0, TAU); q.clip(); q.fillStyle = q.createPattern(paper(), 'repeat'); q.fillRect(-Rd, -Rd, Rd * 2, Rd * 2);
      /* the sky: Prussian blue printed ink with a Milky Way band */
      q.beginPath(); q.arc(0, 0, Rh, 0, TAU); const sk = q.createRadialGradient(0, 0, 0, 0, 0, Rh); sk.addColorStop(0, '#22345e'); sk.addColorStop(1, '#152241'); q.fillStyle = sk; q.fill();
      const mw = field(160, 160, (x, y) => { const X = x - .5, Y = y - .5, d = Math.abs(X * .8 + Y * .6 - .05), f = fbm(n, x * 6, y * 6, 4), a = Math.max(0, 1 - d * 6) * f * 140; return [200, 210, 235, a]; });
      q.save(); q.globalAlpha = .55; q.drawImage(mw, -Rh, -Rh, Rh * 2, Rh * 2); q.restore();
      q.strokeStyle = 'rgba(200,210,235,.2)'; q.lineWidth = .7; for (let i = 1; i < 4; i++) { q.beginPath(); q.arc(0, 0, Rh * i / 4, 0, TAU); q.stroke(); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; q.beginPath(); q.moveTo(Math.cos(a) * Rh * .25, Math.sin(a) * Rh * .25); q.lineTo(Math.cos(a) * Rh, Math.sin(a) * Rh); q.stroke(); }
      q.setLineDash([4, 4]); q.strokeStyle = 'rgba(230,190,120,.45)'; q.beginPath(); q.ellipse(Rh * .12, Rh * .05, Rh * .78, Rh * .7, .4, 0, TAU); q.stroke(); q.setLineDash([]);
      /* stars and constellation figures */
      const S = Array.from({ length: 420 }, () => { const a = r() * TAU, d = Math.sqrt(r()) * Rh * .98; return [Math.cos(a) * d, Math.sin(a) * d, Math.pow(r(), 4) * 3.2 + .5]; });
      for (let gN = 0; gN < 22; gN++) { const a = r() * TAU, d = Math.sqrt(r()) * Rh * .85; let x = Math.cos(a) * d, y = Math.sin(a) * d; const pts = [[x, y]];
        for (let i = 0; i < 3 + Math.floor(r() * 4); i++) { const b = r() * TAU, l = Rh * (.05 + r() * .07); x += Math.cos(b) * l; y += Math.sin(b) * l; pts.push([x, y]); }
        q.strokeStyle = 'rgba(220,228,245,.35)'; q.lineWidth = .8; q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.stroke(); pts.forEach(([x, y]) => S.push([x, y, 2 + r() * 2.2])); }
      for (const [x, y, m] of S) { q.fillStyle = '#f3f0e4'; q.beginPath(); q.arc(x, y, m * .55, 0, TAU); q.fill(); if (m > 2.6) { q.strokeStyle = 'rgba(243,240,228,.6)'; q.lineWidth = .6; q.beginPath(); q.moveTo(x - m * 1.3, y); q.lineTo(x + m * 1.3, y); q.moveTo(x, y - m * 1.3); q.lineTo(x, y + m * 1.3); q.stroke(); } }
      /* the date rim: months and days, printed in sepia; date angle grows clockwise from the top */
      q.strokeStyle = '#3a2a16'; q.lineWidth = 1.2; q.beginPath(); q.arc(0, 0, Rh, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, 0, Rd - 3, 0, TAU); q.stroke();
      let day = 0; const fs = Math.max(9, (Rd - Rh) * .3);
      for (let m = 0; m < 12; m++) { const a0 = day / 365 * TAU - Math.PI / 2;
        q.lineWidth = 1.2; q.beginPath(); q.moveTo(Math.cos(a0) * Rh, Math.sin(a0) * Rh); q.lineTo(Math.cos(a0) * (Rd - 3), Math.sin(a0) * (Rd - 3)); q.stroke();
        for (let d = 1; d <= ML[m]; d++) { const a = (day + d - .5) / 365 * TAU - Math.PI / 2, L = d % 5 === 0 ? .22 : .12; q.lineWidth = .7; q.beginPath(); q.moveTo(Math.cos(a) * Rh, Math.sin(a) * Rh); q.lineTo(Math.cos(a) * (Rh + (Rd - Rh) * L), Math.sin(a) * (Rh + (Rd - Rh) * L)); q.stroke();
          if (d % 5 === 0) { q.save(); q.rotate(a + Math.PI / 2); q.fillStyle = '#3a2a16'; q.font = `${fs * .62}px ${SERIF}`; q.textAlign = 'center'; q.fillText(String(d), 0, -(Rh + (Rd - Rh) * .38)); q.restore(); } }
        const am = (day + ML[m] / 2) / 365 * TAU - Math.PI / 2; q.save(); q.rotate(am + Math.PI / 2); q.fillStyle = '#5a2a14'; q.font = `600 ${fs}px ${SERIF}`; q.textAlign = 'center'; q.fillText(MON[m], 0, -(Rh + (Rd - Rh) * .7)); q.restore();
        day += ML[m]; }
      q.restore(); return { c, s }; });
    /* the holder: a paper ring over the disc with the hours, an open window onto the stars */
    const holder = (G, hTop) => cached(api, 'hold' + ready() + hTop, () => { const { Rh, Rw } = G, s = Math.ceil(Rh * 2 * Math.min(2, api.DPR)), k = s / (Rh * 2), [c, q] = canvas(s, s), o = s / 2;
      q.translate(o, o); q.scale(k, k); q.fillStyle = q.createPattern(paper(), 'repeat'); q.beginPath(); q.arc(0, 0, Rh - 1, 0, TAU); q.arc(0, 0, Rw, 0, TAU, true); q.fill();
      const sh = q.createRadialGradient(0, 0, Rw, 0, 0, Rh); sh.addColorStop(0, 'rgba(60,40,20,.35)'); sh.addColorStop(.15, 'rgba(60,40,20,0)'); sh.addColorStop(.9, 'rgba(60,40,20,0)'); sh.addColorStop(1, 'rgba(60,40,20,.3)'); q.fillStyle = sh; q.beginPath(); q.arc(0, 0, Rh - 1, 0, TAU); q.arc(0, 0, Rw, 0, TAU, true); q.fill();
      q.strokeStyle = '#3a2a16'; q.lineWidth = 1; for (const rr of [Rw + 2, Rw + 5, Rh - 4]) { q.beginPath(); q.arc(0, 0, rr, 0, TAU); q.stroke(); }
      const fs = Math.max(9, (Rh - Rw) * .2);
      for (let i = 0; i < 96; i++) { const a = (i / 96) * TAU - Math.PI / 2, L = i % 4 === 0 ? .2 : .09; q.lineWidth = i % 4 ? .6 : 1.1; q.beginPath(); q.moveTo(Math.cos(a) * (Rh - 4), Math.sin(a) * (Rh - 4)); q.lineTo(Math.cos(a) * (Rh - 4 - (Rh - Rw) * L), Math.sin(a) * (Rh - 4 - (Rh - Rw) * L)); q.stroke();
        if (i % 4 === 0) { const h = ((i / 4) + hTop) % 24, lab = `${(h % 12) || 12} ${h < 12 ? 'AM' : 'PM'}`; q.save(); q.rotate(a + Math.PI / 2); q.fillStyle = h >= 18 || h < 6 ? '#1d2a4a' : '#5e4e36'; q.font = `500 ${fs}px ${SERIF}`; q.textAlign = 'center'; q.fillText(lab, 0, -(Rh - 4 - (Rh - Rw) * .44)); q.restore(); } }
      q.fillStyle = '#5a2a14'; q.font = `600 ${fs * 1.1}px ${SERIF}`; q.textAlign = 'center'; q.save(); q.rotate(Math.PI); q.fillText('PLANISPHAERIUM CAELESTE', 0, -(Rw + (Rh - Rw) * .72)); q.restore();
      return { c, s }; });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), G = geo(), { ox, oy, Rd, Rh } = G, E = api.EV();
      g.drawImage(desk(), 0, 0, W, H); glow(g, W * .3, H * .1, Math.max(W, H) * .8, '#ffbf6a', .22);
      /* where the date sits on the rim, and the hour that is set at the top of the holder */
      let doy = E.D - 1; for (let m = 0; m < E.M - 1; m++) doy += ML[m]; const dA = (doy + .5) / 365 * TAU, hTop = Math.floor(E.S / 60) % 24 + (E.S % 60 >= 30 ? .5 : 0);
      const set = smooth(2.5, ((api.seg('date') || { a: 30 }).a + 2), T.raw), drift = prog(api, u, 'end', 0, 8) * .25, rot = -dA + (1 - set) * 2.6 + drift + Math.sin(t * .05) * .004;
      /* the wheel's shadow on the desk, then the disc and the holder */
      g.save(); g.filter = 'blur(20px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(ox + 14, oy + 22, Rd, 0, TAU); g.fill(); g.restore();
      const D = disc(G); g.save(); g.translate(ox, oy); g.rotate(rot); g.drawImage(D.c, -Rd, -Rd, Rd * 2, Rd * 2); g.restore();
      const Hd = holder(G, Math.round(hTop)); g.drawImage(Hd.c, ox - Rh, oy - Rh, Rh * 2, Rh * 2);
      /* brass edge and the pointer at the top */
      g.save(); g.lineWidth = Math.max(3, Rd * .012); const br = g.createLinearGradient(ox - Rd, oy - Rd, ox + Rd, oy + Rd); br.addColorStop(0, '#f2d58e'); br.addColorStop(.5, '#8a6324'); br.addColorStop(1, '#e8c477'); g.strokeStyle = br; g.beginPath(); g.arc(ox, oy, Rd, 0, TAU); g.stroke(); g.restore();
      const py = oy - Rd; g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 2; g.fillStyle = br; g.beginPath(); g.moveTo(ox, py + (Rd - Rh) * .55); g.lineTo(ox - 9, py - 14); g.lineTo(ox + 9, py - 14); g.closePath(); g.fill(); g.restore();
      /* pencil ring round the meeting point once it is set */
      const pr = prog(api, u, 'date', 1.2, 2); if (pr > 0) { const yy = oy - Rh, r0 = (Rd - Rh) * .9; g.save(); g.strokeStyle = 'rgba(150,40,30,.75)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.ellipse(ox, yy, r0 * 1.2, r0 * .9, -.08, -Math.PI / 2, -Math.PI / 2 + TAU * 1.05 * pr); g.stroke(); g.restore(); }
      /* lamplight and dust */
      g.save(); g.globalCompositeOperation = 'soft-light'; const lg = g.createRadialGradient(W * .3, H * .15, 0, W * .3, H * .15, Math.max(W, H)); lg.addColorStop(0, 'rgba(255,210,140,.6)'); lg.addColorStop(1, 'rgba(20,10,0,.6)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); g.restore();
      motes(api, t, api.mobile ? 20 : 40, '#ffe2b0', 4, .3);
      vignette(api, .55, '10,5,0', .35); grain(api, .05, t);
    };
  }
};
