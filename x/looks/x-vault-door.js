/* Vault Door (Cybersecurity summit): a round bank-vault door of brushed gunmetal set in a riveted steel wall, the
   card on its face. Round the rim, heavy locking bolts sit in their keepers; a combination dial beside the door turns
   left and right with each part of the invitation, and when the date comes it lands on the last number: the bolts
   draw back one by one and light leaks through the seam. */
import { TAU, rng, noise, fbm, field, cached, canvas, lowres, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

export default {
  name: 'Vault Door', theme: '#15181c',
  fn: "'Saira Condensed','Arial Narrow',sans-serif", ft: "'Saira','Helvetica Neue',Arial,sans-serif",
  vcol: ['#15181c', '#2a2f35', '#9aa4ae'],
  demo: { groom: { name: 'Secure Kerala Summit 2027', short: 'SKS 2027', parents: 'organised by Al Noor Ventures' }, solo: true, event: { label: 'Cybersecurity summit' },
    bismillah: false, arabic: false, ending: 'Access granted.', blessing: { show: false },
    intro: { line1: 'Ideas worth protecting', line2: 'You are invited to' }, closing: { english: 'Register early. Seats are limited.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@500;700&family=Saira:ital,wght@0,400;0,500;1,400&family=Share+Tech+Mono&display=swap');
body.x-vault-door{--bg:#15181c;--ink:#e9edf1;--soft:#c6cdd4;--name:#ffffff;--acc:#d9a441;--door:#30363d;--seal:#9aa4ae;--seal2:#e2e7ec;--sealInk:#1b1f24;--uiSoft:#e9edf1;
 --mk:linear-gradient(160deg,#8e98a3,#f4f7fa 40%,#7b858f 65%,#d7dde3)}
body.x-vault-door #card{width:min(80vw,440px);height:min(70svh,640px)}
body.x-vault-door #card:before{content:"";position:absolute;inset:0;border-radius:18px;background:${grainCSS(.14, 1.1)},repeating-radial-gradient(circle at 50% 50%,rgba(255,255,255,.025) 0 1px,transparent 1px 3px),linear-gradient(160deg,#3a4048,#262b31 55%,#30363d);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -2px 0 rgba(0,0,0,.5),inset 0 0 0 1px rgba(255,255,255,.08),0 0 0 6px #1c2025,0 0 0 7px rgba(255,255,255,.1),0 25px 60px rgba(0,0,0,.6)}
body.x-vault-door #card:after{content:"";position:absolute;inset:14px;border-radius:10px;pointer-events:none;border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(0,0,0,.4);
 background:radial-gradient(circle,#8d969f 0 2.4px,#3c434a 3px,transparent 3.6px) 0 0/100% 100% no-repeat,radial-gradient(circle at 10px 10px,#9aa3ac 0 2.4px,#2b3036 3px,transparent 3.6px),radial-gradient(circle at calc(100% - 10px) 10px,#9aa3ac 0 2.4px,#2b3036 3px,transparent 3.6px),radial-gradient(circle at 10px calc(100% - 10px),#9aa3ac 0 2.4px,#2b3036 3px,transparent 3.6px),radial-gradient(circle at calc(100% - 10px) calc(100% - 10px),#9aa3ac 0 2.4px,#2b3036 3px,transparent 3.6px)}
body.x-vault-door .nm{font-family:var(--fn);font-weight:700;text-transform:uppercase;letter-spacing:.04em;line-height:1;font-size:calc(clamp(30px,10.5cqw,60px)*var(--fs,1));background:linear-gradient(180deg,#ffffff,#c4ccd4 55%,#8e98a3);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.6))}
body.x-vault-door .k{font-family:'Share Tech Mono',monospace;letter-spacing:.28em;color:#d9a441}
body.x-vault-door .day,body.x-vault-door .tm,body.x-vault-door .vn,body.x-vault-door .mkt{font-family:'Saira Condensed',sans-serif;font-weight:700;color:#f1f4f7;text-shadow:0 1px 0 rgba(0,0,0,.7),0 -1px 0 rgba(255,255,255,.12)}
body.x-vault-door .l1,body.x-vault-door .par,body.x-vault-door .wd,body.x-vault-door .pl,body.x-vault-door .en,body.x-vault-door .msg{font-style:normal}
body.x-vault-door .rule{height:3px;background:linear-gradient(90deg,transparent,#d9a441,transparent)}
body.x-vault-door .orn{color:#d9a441}
body.x-vault-door .door{background:${grainCSS(.14, 1.1)},linear-gradient(160deg,#3a4048,#262b31);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
body.x-vault-door .door.l{border-radius:18px 0 0 18px}body.x-vault-door .door.r{border-radius:0 18px 18px 0}
body.x-vault-door #seal{font-family:'Saira Condensed',sans-serif;font-weight:700}
body.x-vault-door #cardHint{font-family:'Share Tech Mono',monospace;color:#d9a441}
body.x-vault-door .btn{background:rgba(38,43,49,.94);color:#e9edf1;border-color:rgba(255,255,255,.2)}body.x-vault-door .btn.solid{background:#d9a441;color:#1b1f24;border-color:#d9a441}`,

  draw(api) {
    /* brushed metal turned on a lathe: fine concentric scratches, made once */
    const disc = (r, seed, base) => cached(api, 'disc' + Math.round(r) + seed, () => { const s = Math.ceil(r * 2 * (api.mobile ? 1 : 1.5)), [c, q] = canvas(s, s), k = s / (r * 2), R = rng(seed);
      const gr = q.createLinearGradient(0, 0, s, s); gr.addColorStop(0, base[0]); gr.addColorStop(.5, base[1]); gr.addColorStop(1, base[2]); q.fillStyle = gr; q.beginPath(); q.arc(s / 2, s / 2, s / 2, 0, TAU); q.fill();
      for (let i = 0; i < 900; i++) { const rr = R() * s / 2, a = R() * TAU; q.strokeStyle = R() < .5 ? `rgba(255,255,255,${R() * .07})` : `rgba(0,0,0,${R() * .1})`; q.lineWidth = .6 * k; q.beginPath(); q.arc(s / 2, s / 2, rr, a, a + .3 + R() * 1.6); q.stroke(); }
      /* the anisotropic sheen of turned metal: two bright sectors */
      q.save(); q.globalCompositeOperation = 'overlay'; const cg = q.createConicGradient(-.6, s / 2, s / 2); cg.addColorStop(0, 'rgba(255,255,255,.35)'); cg.addColorStop(.12, 'rgba(0,0,0,.25)'); cg.addColorStop(.5, 'rgba(255,255,255,.35)'); cg.addColorStop(.62, 'rgba(0,0,0,.25)'); cg.addColorStop(1, 'rgba(255,255,255,.35)');
      q.fillStyle = cg; q.beginPath(); q.arc(s / 2, s / 2, s / 2, 0, TAU); q.fill(); q.restore(); return c; });
    const wall = () => cached(api, 'wall', () => { const [w, h] = lowres(api, .5), n = noise(17); return field(w, h, (x, y, px, py) => { const v = fbm(n, x * 3, y * 18, 4), s = fbm(n, x * 90, y * 4, 2), k = .55 + v * .25 + (s - .5) * .12; return [62 * k, 68 * k, 75 * k]; }); });

    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      /* the wall: steel plates with seams and rivets under a cold top light */
      g.drawImage(wall(), 0, 0, W, H);
      const pw = Math.max(160, W / 5), ph = Math.max(120, H / 4); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 2;
      for (let x = pw; x < W; x += pw) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = ph; y < H; y += ph) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      for (let x = 0; x <= W; x += pw) for (let y = 0; y <= H; y += ph) for (const [dx, dy] of [[10, 10], [-10, 10], [10, -10], [-10, -10]]) { const rx = x + dx, ry = y + dy; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(rx + 1, ry + 1.5, 3.2, 0, TAU); g.fill(); g.fillStyle = '#7d868f'; g.beginPath(); g.arc(rx, ry, 3, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(rx - .8, ry - .8, 1.1, 0, TAU); g.fill(); }
      const top = g.createLinearGradient(0, 0, 0, H); top.addColorStop(0, 'rgba(210,225,240,.12)'); top.addColorStop(.6, 'rgba(0,0,0,0)'); top.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = top; g.fillRect(0, 0, W, H);
      /* the door: a frame ring, then the door disc with the bolts round its edge */
      const DR = Math.hypot(C.w, C.h) * .5 + Math.min(W, H) * .045, open = smooth(0, 1, prog(api, u, 'date', .4, 3.5));
      g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.drawImage(disc(DR * 1.12, 3, ['#4a525b', '#2b3037', '#3e454d']), cx - DR * 1.12, cy - DR * 1.12, DR * 2.24, DR * 2.24); g.restore();
      g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, DR * 1.005, 0, TAU); g.stroke();
      /* light leaking through the seam as the bolts draw back */
      if (open > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,210,140,${.55 * open})`; g.lineWidth = 2 + open * 3; g.shadowColor = '#ffcf87'; g.shadowBlur = 25 * open; g.beginPath(); g.arc(cx, cy, DR * 1.005, 0, TAU); g.stroke(); g.restore(); }
      g.drawImage(disc(DR, 8, ['#59616a', '#363c43', '#4b525a']), cx - DR, cy - DR, DR * 2, DR * 2);
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, DR * .985, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
      for (const k of [.9, .78]) { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, DR * k, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, DR * k - 2, 0, TAU); g.stroke(); }
      const nb = 16; for (let i = 0; i < nb; i++) { const a = i / nb * TAU + .1, d = smooth(i / nb * .6, i / nb * .6 + .4, open), bl = DR * .16, r0 = DR * (.94 - d * .12);
        g.save(); g.translate(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.rotate(a);
        const bg = g.createLinearGradient(0, -bl * .22, 0, bl * .22); bg.addColorStop(0, '#d9dee3'); bg.addColorStop(.45, '#8d969f'); bg.addColorStop(1, '#3d434a'); g.fillStyle = bg;
        g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.beginPath(); g.roundRect(-bl * .3, -bl * .2, bl, bl * .4, bl * .2); g.fill(); g.restore(); }
      /* the combination dial: beside the door on a wide screen, under it on a phone */
      const side = (W - C.w) / 2, wide = side > 200, dr = wide ? Math.min(side * .3, H * .14) : Math.min(W * .14, (H - C.y - C.h) * .42), dx = wide ? C.x + C.w + side * .55 : W * .78, dy = wide ? cy : C.y + C.h + (H - C.y - C.h) * .48;
      if (dr > 12) {
        /* turns: right to the first number, left past it, right to the last, landing at the date */
        const stops = [0, 2.6, -1.4, 3.9, 1.2], ks = ['card', 'invite', 'couple', 'date', 'time'], st = ks.map(k => prog(api, u, k, .3, 2.2));
        let ang = stops[0]; st.forEach((p, i) => { if (i) ang += (stops[i] - stops[i - 1]) * smooth(0, 1, p); }); ang += Math.sin(t * .7) * .004;
        g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 22; g.shadowOffsetY = 10; g.drawImage(disc(dr * 1.18, 21, ['#5c646d', '#30363c', '#474e56']), dx - dr * 1.18, dy - dr * 1.18, dr * 2.36, dr * 2.36); g.restore();
        g.save(); g.translate(dx, dy); g.rotate(ang); g.drawImage(disc(dr, 23, ['#cfd5db', '#7f8891', '#aeb6be']), -dr, -dr, dr * 2, dr * 2);
        g.fillStyle = '#1e2328'; g.font = `600 ${Math.max(7, dr * .13)}px 'Share Tech Mono',monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let i = 0; i < 100; i += 2) { const a = i / 100 * TAU - Math.PI / 2, l = i % 10 ? .06 : .12; g.strokeStyle = '#22272c'; g.lineWidth = i % 10 ? 1 : 1.6; g.beginPath(); g.moveTo(Math.cos(a) * dr * .95, Math.sin(a) * dr * .95); g.lineTo(Math.cos(a) * dr * (.95 - l), Math.sin(a) * dr * (.95 - l)); g.stroke();
          if (i % 10 === 0) { g.save(); g.translate(Math.cos(a) * dr * .72, Math.sin(a) * dr * .72); g.rotate(a + Math.PI / 2); g.fillText(String(i), 0, 0); g.restore(); } }
        const kn = g.createRadialGradient(-dr * .1, -dr * .1, 0, 0, 0, dr * .42); kn.addColorStop(0, '#e9edf0'); kn.addColorStop(.7, '#7b848d'); kn.addColorStop(1, '#3a4047'); g.fillStyle = kn; g.beginPath(); g.arc(0, 0, dr * .42, 0, TAU); g.fill();
        for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * dr * .34, Math.sin(a) * dr * .34); g.lineTo(Math.cos(a) * dr * .42, Math.sin(a) * dr * .42); g.stroke(); }
        g.restore();
        /* the index mark at the top, which glows green once the door is open */
        g.fillStyle = open > .5 ? '#5fe08a' : '#d9a441'; g.beginPath(); g.moveTo(dx, dy - dr * 1.02); g.lineTo(dx - dr * .07, dy - dr * 1.16); g.lineTo(dx + dr * .07, dy - dr * 1.16); g.closePath(); g.fill();
        if (open > 0) glow(g, dx, dy - dr * 1.1, dr * .5, '#5fe08a', .5 * open);
      }
      glow(g, W * .5, -H * .1, Math.max(W, H) * .7, '#cfe2ff', .08, 'screen');
      vignette(api, .6, '0,0,0', .4); grain(api, .05, t);
    };
  }
};
