/* Synthwave Grid (College Tech Fest): night falling over a neon landscape. A banded sun sinks behind wireframe
   mountains, a magenta grid races toward you across the floor and stars come out above. When the card opens the sun
   rises into place and the grid starts to move; it speeds up as the invitation goes on, the horizon glows hotter and
   a scan of light sweeps the floor at each new part. The names on the card are set in chrome. */
import { TAU, rng, cached, lowres, field, noise, fbm, glow, grain, vignette, at, prog, smooth } from '../lib.js';

const MAG = '#ff2bd6', CYA = '#29f0ff';
export default {
  name: 'Synthwave Grid', theme: '#0b0520',
  fn: "'Orbitron','Arial Black',sans-serif", ft: "'Space Grotesk','Helvetica Neue',Arial,sans-serif",
  vcol: ['#0b0520', '#1a0b3a', '#f6eaff'],
  demo: { groom: { name: 'Al Noor College of Engineering', short: 'Al Noor', parents: 'TechFest 2027' }, solo: true, event: { label: 'Tech fest' },
    bismillah: false, arabic: false, ending: 'Press start.', blessing: { show: false },
    intro: { line1: 'Code, circuits and the future', line2: 'You are invited to the tech fest of' }, closing: { english: 'Open to students of every college.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Space+Grotesk:wght@300;400;500;600&display=swap');
body.x-synthwave-grid{--bg:#0b0520;--ink:#f4e9ff;--soft:#c3a9e6;--name:#ffffff;--acc:${CYA};--door:#120830;--seal:${MAG};--seal2:#ff7be8;--sealInk:#1a0630;--uiSoft:#f4e9ff;
 --mk:linear-gradient(180deg,#f7fbff 0%,#b9d3ff 38%,#3b2a6e 50%,#ffd2f4 56%,#ffffff 80%)}
body.x-synthwave-grid #card:before{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(180deg,rgba(26,10,58,.86),rgba(10,4,30,.9));-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
 box-shadow:0 0 0 1px rgba(255,43,214,.55),0 0 18px rgba(255,43,214,.35),inset 0 0 30px rgba(41,240,255,.08),0 30px 70px rgba(0,0,0,.6)}
body.x-synthwave-grid .nm{font-weight:900;letter-spacing:.02em;line-height:1.08;text-transform:uppercase;background:var(--mk);-webkit-background-clip:text;background-clip:text;color:transparent;
 filter:drop-shadow(0 2px 0 rgba(255,43,214,.7)) drop-shadow(0 0 12px rgba(255,43,214,.35));font-size:calc(clamp(22px,7.4cqw,44px)*var(--fs,1))}
body.x-synthwave-grid .k{font-family:'Space Grotesk',sans-serif;font-weight:600;letter-spacing:.42em;color:${CYA};text-shadow:0 0 8px rgba(41,240,255,.7)}
body.x-synthwave-grid .day{font-family:'Orbitron',sans-serif;font-weight:700;color:#fff;text-shadow:0 0 14px rgba(255,43,214,.6)}
body.x-synthwave-grid .tm,body.x-synthwave-grid .vn{font-family:'Orbitron',sans-serif;font-weight:500;letter-spacing:.04em}
body.x-synthwave-grid .l1,body.x-synthwave-grid .par,body.x-synthwave-grid .wd,body.x-synthwave-grid .pl,body.x-synthwave-grid .en,body.x-synthwave-grid .msg{font-style:normal;font-weight:400}
body.x-synthwave-grid .mkt{font-family:'Orbitron',sans-serif;font-weight:700;color:${CYA};text-shadow:0 0 10px rgba(41,240,255,.6)}
body.x-synthwave-grid .rule{height:2px;background:linear-gradient(90deg,transparent,${MAG},${CYA},transparent)}
body.x-synthwave-grid .orn{color:${MAG}}
body.x-synthwave-grid .door{background:#120830;box-shadow:inset 0 0 0 1px rgba(255,43,214,.35)}
body.x-synthwave-grid #seal{font-family:'Orbitron',sans-serif;font-weight:900;box-shadow:0 0 18px rgba(255,43,214,.7)}
body.x-synthwave-grid #cardHint{color:#c3a9e6}
body.x-synthwave-grid .btn{background:rgba(18,8,48,.85);color:#f4e9ff;border-color:rgba(255,43,214,.5)}body.x-synthwave-grid .btn.solid{background:${MAG};color:#12052a;border-color:${MAG}}`,

  draw(api) {
    const R = rng(4), STARS = Array.from({ length: api.mobile ? 90 : 180 }, () => ({ x: R(), y: R(), s: .3 + R() * 1.2, p: R() * TAU }));
    const MT = (seed, amp) => { const n = noise(seed); return Array.from({ length: 64 }, (_, i) => fbm(n, i * .18, seed, 4) * amp * (1 - Math.abs(i / 63 - .5) * .9)); };
    const M1 = MT(3, 1), M2 = MT(9, .7);
    const haze = () => cached(api, 'haze', () => { const [w, h] = lowres(api, .25), n = noise(5); return field(w, h, (x, y) => { const v = fbm(n, x * 3, y * 6, 4); return [255, 80, 220, v * v * 120]; }); });
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile;
      const hz = Math.round(Math.min(H * .66, Math.max(H * .5, C.y + C.h * .55)));
      /* sky: indigo to hot pink at the horizon */
      const sk = g.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#07031a'); sk.addColorStop(.55, '#2a0b52'); sk.addColorStop(.85, '#7a1a78'); sk.addColorStop(1, `rgb(${200 + 40 * P | 0},60,140)`); g.fillStyle = sk; g.fillRect(0, 0, W, hz);
      const st = smooth(0, 1, prog(api, u, 'date', 0, 3)) * .8 + .2;
      for (const s of STARS) { const y = s.y * hz * .8; g.fillStyle = `rgba(255,240,255,${(.35 + .45 * Math.sin(t * 1.3 + s.p)) * st * (1 - y / hz)})`; g.fillRect(s.x * W, y, s.s, s.s); }
      /* the sun: rises when the card opens, banded at its foot */
      const rise = smooth(0, 1, prog(api, u, 'open', 0, 2.4)), sr = Math.min(W * .32, H * .26, 300), sx = W / 2, sy = hz - sr * (.15 + .55 * rise);
      glow(g, sx, sy, sr * 2.4, '#ff3fa8', .35 * rise + .1);
      g.save(); g.beginPath(); g.rect(0, 0, W, hz); g.clip(); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.clip();
      const sg = g.createLinearGradient(0, sy - sr, 0, sy + sr); sg.addColorStop(0, '#fff27a'); sg.addColorStop(.45, '#ff9a3c'); sg.addColorStop(.8, '#ff2b8a'); sg.addColorStop(1, '#c4128c'); g.fillStyle = sg; g.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
      g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 7; k++) { const y = sy + sr * (.1 + k * .13) + ((t * 6) % (sr * .13)), h = sr * .012 * (k + 1.5); g.fillRect(sx - sr, y, sr * 2, h); }
      g.restore();
      /* mountains: two ridges in wireframe, the near one darker with neon edges */
      const ridge = (M, base, hgt, fill, line, a) => { g.beginPath(); g.moveTo(0, base); M.forEach((v, i) => g.lineTo(i / 63 * W, base - v * hgt)); g.lineTo(W, base); g.closePath(); g.fillStyle = fill; g.fill();
        g.strokeStyle = line; g.globalAlpha = a; g.lineWidth = 1.2; g.beginPath(); M.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](i / 63 * W, base - v * hgt)); g.stroke();
        g.lineWidth = .6; for (let i = 0; i < 64; i += 3) { g.beginPath(); g.moveTo(i / 63 * W, base - M[i] * hgt); g.lineTo(i / 63 * W + (i - 32) * 2, base); g.stroke(); } g.globalAlpha = 1; };
      ridge(M2, hz, H * .2, '#1b0938', CYA, .35); ridge(M1, hz, H * .13, '#12052a', MAG, .7);
      /* the floor: a grid racing toward the viewer, faster as the invitation goes on */
      const fl = g.createLinearGradient(0, hz, 0, H); fl.addColorStop(0, '#2a0a45'); fl.addColorStop(1, '#090314'); g.fillStyle = fl; g.fillRect(0, hz, W, H - hz);
      const speed = .25 + rise * .5 + P * 1.4, z0 = (t * speed) % 1, fh = H - hz, cam = fh * .9;
      g.save(); g.beginPath(); g.rect(0, hz, W, fh); g.clip(); g.globalCompositeOperation = 'lighter';
      g.strokeStyle = MAG; g.shadowColor = MAG; g.shadowBlur = mob ? 4 : 8;
      for (let k = 0; k < 26; k++) { const z = k + 1 - z0, y = hz + cam / z * .9; if (y > H + 2) continue; g.globalAlpha = Math.min(1, 1.6 / z + .1) * (.5 + .5 * rise); g.lineWidth = Math.min(2.5, 2.2 / Math.sqrt(z)); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      g.lineWidth = 1.3; g.shadowBlur = 0; const nv = mob ? 4 : 9, S = mob ? W / 3.4 : W / 7;
      for (let k = -nv; k <= nv; k++) { const xb = W / 2 + k * S; g.globalAlpha = .75 * (.5 + .5 * rise) * Math.min(1, 2.2 * fh / Math.max(1, Math.abs(xb - W / 2))); g.beginPath(); g.moveTo(W / 2, hz); g.lineTo(xb, H); g.stroke(); }
      g.restore();
      /* the horizon line and a hot glow along it */
      const hg = g.createLinearGradient(0, hz - 30, 0, hz + 40); hg.addColorStop(0, 'rgba(255,60,180,0)'); hg.addColorStop(.42, `rgba(255,90,200,${.45 + .3 * P})`); hg.addColorStop(1, 'rgba(255,60,180,0)');
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = hg; g.fillRect(0, hz - 30, W, 70); g.fillStyle = '#ffd0f4'; g.fillRect(0, hz - .5, W, 1.2);
      g.globalAlpha = .5; g.drawImage(haze(), (t * 10) % W - W, hz - fh * .3, W * 2, fh * .6); g.restore();
      /* a scan of light sweeping the floor as each new part arrives */
      for (const k of ['couple', 'date', 'time', 'venue', 'verse', 'end']) { const p = prog(api, u, k, 0, 1.1); if (p <= 0 || p >= 1) continue;
        const y = hz + fh * p * p, a = Math.sin(p * Math.PI); g.save(); g.globalCompositeOperation = 'lighter'; const sc = g.createLinearGradient(0, y - 18, 0, y + 6); sc.addColorStop(0, 'rgba(41,240,255,0)'); sc.addColorStop(1, `rgba(41,240,255,${.5 * a})`); g.fillStyle = sc; g.fillRect(0, y - 18, W, 24); g.restore(); }
      /* screen scanlines, very faint */
      g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
      vignette(api, .5, '5,0,20', .4); grain(api, .05, t);
    };
  }
};
