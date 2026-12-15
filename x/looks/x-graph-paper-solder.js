/* Graph Paper & Solder (Maker Workshop): a sheet of pale-blue graph paper on a workbench, with a hand-drawn circuit
   sketch taped onto it. The pencil draws the circuit one part at a time with the invitation: battery, resistor, LED,
   chip, then the traces that join them, and the LED glows when the loop closes. Real parts lie on the sheet: a striped
   resistor, a red LED and a curl of solder wire, with soft workbench light and shadows. */
import { TAU, rng, cached, canvas, paperTile, fillTile, wood, glow, grain, vignette, shadow, at, prog, smooth } from '../lib.js';

const BL = '#2f6fb0';
export default {
  name: 'Graph Paper & Solder', theme: '#3a2a1c',
  fn: "'Kalam','Comic Neue',cursive", ft: "'Work Sans','Helvetica Neue',Arial,sans-serif",
  vcol: ['#3a2a1c', '#5a422c', '#c89a5a'],
  demo: { groom: { name: 'Build Your First Circuit', short: 'Circuits', parents: 'a hands-on workshop by Al Noor Makers' }, solo: true, event: { label: 'Maker workshop' },
    bismillah: false, arabic: false, ending: 'Make something', blessing: { show: false },
    intro: { line1: 'Learn by doing', line2: 'You are invited to' }, closing: { english: 'All parts and tools provided. Bring your curiosity.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Work+Sans:ital,wght@0,300;0,400;0,600;1,300&display=swap');
body.x-graph-paper-solder{--bg:#3a2a1c;--ink:#24282f;--soft:#5b6470;--name:#1b1f26;--acc:${BL};--door:#fbfaf4;--seal:#c0392b;--seal2:#ff7a68;--sealInk:#ffffff;--uiSoft:#f3efe6;
 --mk:linear-gradient(100deg,#1b1f26,#4a5260 50%,#1b1f26)}
body.x-graph-paper-solder #card:before{content:"";position:absolute;inset:0;border-radius:2px;background:linear-gradient(#e2ebf5 1px,transparent 1px) 0 0/100% 22px,#fffefa;
 box-shadow:0 1px 0 rgba(0,0,0,.05),0 18px 36px rgba(30,15,5,.35),0 3px 6px rgba(30,15,5,.2)}
body.x-graph-paper-solder #card:after{content:"";position:absolute;left:50%;top:-14px;width:110px;height:30px;transform:translateX(-50%) rotate(-2deg);pointer-events:none;
 background:linear-gradient(90deg,rgba(0,0,0,.04),transparent 8%,transparent 92%,rgba(0,0,0,.04)),rgba(238,226,190,.82);box-shadow:0 1px 2px rgba(0,0,0,.15);
 clip-path:polygon(0 8%,4% 0,8% 10%,12% 2%,88% 0,92% 9%,96% 1%,100% 10%,100% 92%,96% 100%,92% 90%,88% 99%,12% 100%,8% 91%,4% 99%,0 90%)}
body.x-graph-paper-solder .nm{font-weight:700;line-height:1.05;color:#1b1f26}
body.x-graph-paper-solder .k{font-family:'Work Sans',sans-serif;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:${BL}}
body.x-graph-paper-solder .day,body.x-graph-paper-solder .tm,body.x-graph-paper-solder .vn{font-family:'Kalam',cursive;font-weight:700}
body.x-graph-paper-solder .l1,body.x-graph-paper-solder .par,body.x-graph-paper-solder .en,body.x-graph-paper-solder .msg,body.x-graph-paper-solder .pl,body.x-graph-paper-solder .wd{font-style:normal;font-weight:400}
body.x-graph-paper-solder .mkt{font-family:'Kalam',cursive;font-weight:700;color:#c0392b}
body.x-graph-paper-solder .rule{height:2px;background:repeating-linear-gradient(90deg,${BL} 0 6px,transparent 6px 10px)}
body.x-graph-paper-solder .orn{color:#c0392b}
body.x-graph-paper-solder .door{background:linear-gradient(#e2ebf5 1px,transparent 1px) 0 0/100% 22px,#fbfaf4;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
body.x-graph-paper-solder #seal{font-family:'Kalam',cursive}
body.x-graph-paper-solder .btn{background:#fffefa;color:#1b1f26;border-color:rgba(0,0,0,.15)}body.x-graph-paper-solder .btn.solid{background:#1b1f26;color:#fffefa;border-color:#1b1f26}`,

  draw(api) {
    /* the circuit, laid out round the card in card units: parts at positions, then the traces joining them */
    const parts = C => { const L = C.x - C.w * .22, Rr = C.x + C.w * 1.22, T = C.y - C.h * .06, B = C.y + C.h * 1.06;
      return { bat: [L, C.y + C.h * .5], res: [C.x + C.w * .5, T], led: [Rr, C.y + C.h * .35], chip: [Rr, C.y + C.h * .72], gnd: [C.x + C.w * .5, B], L, Rr, T, B }; };
    const pencil = (g, pts, f, w = 1.6) => { if (f <= 0) return; const n = pts.length - 1, upto = f * n; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= Math.ceil(upto); i++) { const k = Math.min(1, upto - (i - 1)), a = pts[i - 1], b = pts[i]; g.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); }
      g.lineWidth = w; g.strokeStyle = 'rgba(52,56,66,.78)'; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile, s = Math.min(C.w, C.h) * .09;
      /* bench and the graph paper sheet with its shadow */
      g.drawImage(cached(api, 'bench', () => wood(Math.ceil(W / 2), Math.ceil(H / 2), ['#8a6440', '#4b3420'], 21)), 0, 0, W, H);
      const pad = Math.min(W, H) * .04, px = pad, py = pad, pw = W - pad * 2, ph = H - pad * 2;
      shadow(g, q => { q.fillStyle = '#fbfaf3'; q.fillRect(px, py, pw, ph); }, 30, 10, .45);
      fillTile(g, cached(api, 'pp', () => paperTile('#f7f6ee', 6, .35, 320)), px, py, pw, ph);
      const gr = cached(api, 'grid', () => { const st = 10, [c, q] = canvas(st * 5, st * 5); for (let i = 0; i <= 5; i++) { q.fillStyle = i % 5 ? 'rgba(80,140,200,.22)' : 'rgba(80,140,200,.45)'; q.fillRect(i * st, 0, 1, st * 5); q.fillRect(0, i * st, st * 5, 1); } return c; });
      g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); const pt = g.createPattern(gr, 'repeat'); pt.setTransform(new DOMMatrix().translate(px, py)); g.fillStyle = pt; g.fillRect(px, py, pw, ph);
      /* the pencil sketch: parts in order, then the loop of traces */
      const Q = parts(C), pr = k => prog(api, u, k, 0, 2.2);
      const fb = pr('open'), fr = pr('invite'), fl = pr('couple'), fc = pr('date'), fw = smooth(0, 1, prog(api, u, 'time', 0, 4)), closed = prog(api, u, 'venue', 0, 2);
      g.save(); g.translate(Q.bat[0], Q.bat[1]); pencil(g, [[-s * .9, -s * .25], [s * .9, -s * .25]], fb, 2.2); pencil(g, [[-s * .5, s * .25], [s * .5, s * .25]], fb, 3.2);
      pencil(g, [[0, -s * .25], [0, -s * 1.6]], fb); pencil(g, [[0, s * .25], [0, s * 1.6]], fb); g.restore();
      g.save(); g.translate(Q.res[0], Q.res[1]); const zz = [[-s * 1.6, 0], [-s * .9, 0]]; for (let i = 0; i < 6; i++) zz.push([-s * .9 + (i + .5) * s * .3, (i % 2 ? 1 : -1) * s * .35]); zz.push([s * .9, 0], [s * 1.6, 0]); pencil(g, zz, fr); g.restore();
      g.save(); g.translate(Q.led[0], Q.led[1]); pencil(g, [[0, -s * 1.4], [0, -s * .4], [-s * .5, -s * .4], [0, s * .4], [s * .5, -s * .4], [0, -s * .4]], fl); pencil(g, [[-s * .55, s * .4], [s * .55, s * .4]], fl); pencil(g, [[0, s * .4], [0, s * 1.4]], fl);
      pencil(g, [[s * .7, -s * .1], [s * 1.2, -s * .5]], fl, 1.1); pencil(g, [[s * .8, s * .25], [s * 1.3, -s * .15]], fl, 1.1); g.restore();
      g.save(); g.translate(Q.chip[0], Q.chip[1]); pencil(g, [[-s * .7, -s], [s * .7, -s], [s * .7, s], [-s * .7, s], [-s * .7, -s]], fc); for (let i = 0; i < 4; i++) { const y = -s * .75 + i * s * .5; pencil(g, [[-s * .7, y], [-s * 1.1, y]], fc, 1.2); pencil(g, [[s * .7, y], [s * 1.1, y]], fc, 1.2); } g.restore();
      pencil(g, [[Q.bat[0], Q.bat[1] - s * 1.6], [Q.L, Q.T], [Q.res[0] - s * 1.6, Q.T]], fw); pencil(g, [[Q.res[0] + s * 1.6, Q.T], [Q.Rr, Q.T], [Q.led[0], Q.led[1] - s * 1.4]], fw);
      pencil(g, [[Q.led[0], Q.led[1] + s * 1.4], [Q.chip[0], Q.chip[1] - s]], fw); pencil(g, [[Q.chip[0], Q.chip[1] + s], [Q.Rr, Q.B], [Q.L, Q.B], [Q.bat[0], Q.bat[1] + s * 1.6]], fw);
      /* labels in pencil */
      if (fr > .5) { g.fillStyle = 'rgba(52,56,66,.7)'; g.font = `${mob ? 11 : 14}px Kalam,cursive`; g.textAlign = 'center'; g.fillText('220Ω', Q.res[0], Q.res[1] - s * .7); g.fillText('9V', Q.bat[0] - s * 1.3, Q.bat[1] + 4); g.fillText('555', Q.chip[0], Q.chip[1] + 4); }
      /* the LED glows once the loop closes */
      if (closed > 0) { const fl2 = .85 + .15 * Math.sin(t * 6); glow(g, Q.led[0], Q.led[1], s * 4, '#ff3b2f', .35 * closed * fl2, 'multiply'); glow(g, Q.led[0], Q.led[1], s * 2.4, '#ff6a4a', .5 * closed * fl2, 'source-over'); }
      g.restore();
      /* strips of masking tape holding the sketch */
      const tape = (x, y, a, w) => { g.save(); g.translate(x, y); g.rotate(a); shadow(g, q => { q.fillStyle = 'rgba(236,224,186,.85)'; q.fillRect(-w / 2, -w * .16, w, w * .32); }, 4, 1, .2); g.restore(); };
      const tw = Math.max(50, s * 3.2); tape(Q.L, Q.T, -.7, tw); tape(Q.Rr, Q.B, -.7, tw);
      /* real parts on the paper: a resistor with colour bands, an LED, a curl of solder */
      const part = (x, y, a, fn) => { if (x < px || y < py || x > px + pw || y > py + ph) return; g.save(); g.translate(x, y); g.rotate(a); fn(); g.restore(); };
      const rx = Math.min(px + pw - s * 2, C.x + C.w + (W - C.x - C.w) * .55), ry = Math.max(py + s * 2, C.y - s * 1.8);
      part(rx, mob ? Math.max(py + s, C.y - s * 1.3) : C.y + C.h * 1.02, .4, () => { g.strokeStyle = '#b9bcc2'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-s * 2.2, 0); g.lineTo(s * 2.2, 0); g.stroke();
        shadow(g, q => { rr0(q, -s * .8, -s * .26, s * 1.6, s * .52); const bd = q.createLinearGradient(0, -s * .26, 0, s * .26); bd.addColorStop(0, '#f1d7a6'); bd.addColorStop(.5, '#d7b27a'); bd.addColorStop(1, '#a9854f'); q.fillStyle = bd; q.fill(); }, 6, 3, .35);
        ['#7a4a1e', '#111', '#a0522d', '#d4af37'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-s * .55 + i * s * .32 + (i === 3 ? s * .12 : 0), -s * .25, s * .12, s * .5); }); });
      part(mob ? px + s * 2 : C.x - (C.x - px) * .55, mob ? Math.max(py + s, C.y - s * 1.6) : C.y + C.h * .15, -.6, () => { g.strokeStyle = '#b9bcc2'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-s * .15, 0); g.lineTo(-s * .15, s * 2.4); g.moveTo(s * .15, 0); g.lineTo(s * .15, s * 2); g.stroke();
        shadow(g, q => { q.beginPath(); q.moveTo(-s * .3, 0); q.lineTo(-s * .3, -s * .5); q.arc(0, -s * .5, s * .3, Math.PI, 0); q.lineTo(s * .3, 0); q.closePath(); const lg = q.createLinearGradient(-s * .3, 0, s * .3, 0); lg.addColorStop(0, 'rgba(200,20,20,.95)'); lg.addColorStop(.35, 'rgba(255,120,110,.95)'); lg.addColorStop(1, 'rgba(150,10,10,.95)'); q.fillStyle = lg; q.fill(); }, 6, 3, .3);
        g.fillStyle = 'rgba(160,15,15,.9)'; g.fillRect(-s * .38, -s * .05, s * .76, s * .12); });
      if (!mob) part(C.x - (C.x - px) * .5, C.y + C.h * .85, 0, () => { g.lineWidth = s * .14; g.lineCap = 'round'; const sp = new Path2D(); for (let a = 0; a < TAU * 2.6; a += .1) { const r = s * (.4 + a * .14); a ? sp.lineTo(Math.cos(a) * r, Math.sin(a) * r * .8) : sp.moveTo(r, 0); }
        g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 4; g.shadowOffsetY = 2; g.strokeStyle = '#8f949c'; g.stroke(sp); g.restore(); g.lineWidth = s * .05; g.strokeStyle = 'rgba(255,255,255,.55)'; g.save(); g.translate(-1, -1); g.stroke(sp); g.restore(); });
      /* warm desk lamp from the top left */
      const lamp = g.createRadialGradient(W * .15, -H * .1, 0, W * .15, -H * .1, Math.hypot(W, H)); lamp.addColorStop(0, 'rgba(255,236,200,.16)'); lamp.addColorStop(.6, 'rgba(255,236,200,0)'); lamp.addColorStop(1, 'rgba(40,20,5,.18)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
      vignette(api, .35, '30,15,5', .5); grain(api, .04, t);
    };
    function rr0(q, x, y, w, h) { q.beginPath(); q.roundRect ? q.roundRect(x, y, w, h, h / 2) : q.rect(x, y, w, h); }
  }
};
