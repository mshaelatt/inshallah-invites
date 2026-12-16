/* Contact Sheet (Photo Exhibition): a black-and-white contact sheet, strips of 35mm negatives printed edge to edge on
   glossy fibre paper, frame numbers along the rebates. As the invitation goes on, the photographer goes over it with a
   red grease pencil: a box round one frame, a circle round another, crop marks, an X through a reject, a tick. A
   chrome loupe glides from pick to pick, magnifying the print under its glass. */
import { TAU, rng, cached, canvas, noise, fbm, grain, vignette, at, smooth } from '../lib.js';

/* small black-and-white photographs: landscapes, sea, rain, buildings, trees (no people) */
const SHOTS = [
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#d8d8d8'); s.addColorStop(.55, '#9a9a9a'); s.addColorStop(.56, '#3a3a3a'); s.addColorStop(1, '#1a1a1a'); q.fillStyle = s; q.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) { q.fillStyle = `rgba(255,255,255,${.1 + r() * .3})`; q.fillRect(r() * w, h * (.58 + r() * .3), w * (.05 + r() * .2), 1); } },
  (q, w, h, r) => { q.fillStyle = '#bdbdbd'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a2a2a'; q.beginPath(); q.moveTo(0, h); q.lineTo(0, h * .6); q.quadraticCurveTo(w * .3, h * .3, w * .55, h * .55); q.quadraticCurveTo(w * .8, h * .4, w, h * .62); q.lineTo(w, h); q.fill(); q.fillStyle = '#5a5a5a'; q.beginPath(); q.moveTo(0, h); q.lineTo(0, h * .78); q.quadraticCurveTo(w * .5, h * .6, w, h * .8); q.lineTo(w, h); q.fill(); },
  (q, w, h, r) => { q.fillStyle = '#777'; q.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { const bx = w * (i * .2), bh = h * (.4 + r() * .5); q.fillStyle = ['#2a2a2a', '#444', '#333'][i % 3]; q.fillRect(bx, h - bh, w * .19, bh); for (let j = 0; j < 12; j++) { q.fillStyle = r() < .5 ? '#ddd' : '#111'; q.fillRect(bx + w * .03 + (j % 3) * w * .05, h - bh + h * .05 + Math.floor(j / 3) * h * .1, w * .025, h * .05); } } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#eee'); s.addColorStop(1, '#888'); q.fillStyle = s; q.fillRect(0, 0, w, h); q.strokeStyle = '#151515'; q.lineWidth = w * .03; q.beginPath(); q.moveTo(w * .5, h); q.quadraticCurveTo(w * .48, h * .6, w * .52, h * .35); q.stroke();
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .5; q.lineWidth = w * .015; q.beginPath(); q.moveTo(w * .52, h * .35); q.quadraticCurveTo(w * .52 + Math.cos(a) * w * .2, h * .35 + Math.sin(a) * h * .1 - h * .05, w * .52 + Math.cos(a) * w * .35, h * .35 + Math.sin(a) * h * .2 + h * .1); q.stroke(); } },
  (q, w, h, r) => { q.fillStyle = '#4a4a4a'; q.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { q.strokeStyle = `rgba(230,230,230,${.15 + r() * .4})`; q.lineWidth = .8; const x = r() * w, y = r() * h; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 1, y + h * .06); q.stroke(); } const g = q.createRadialGradient(w * .3, h * .7, 0, w * .3, h * .7, w * .3); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); },
  (q, w, h, r) => { q.fillStyle = '#cfcfcf'; q.fillRect(0, 0, w, h); q.fillStyle = '#9a9a9a'; q.beginPath(); q.moveTo(w * .5, h * .45); q.lineTo(w * .2, h); q.lineTo(w * .8, h); q.fill(); q.fillStyle = '#222'; for (let i = 0; i < 7; i++) { const x = i % 2 ? w * (.1 + i * .02) : w * (.9 - i * .02), y = h * (.5 + i * .07), s = h * (.08 + i * .04); q.fillRect(x - 1, y - s, 2, s); q.beginPath(); q.arc(x, y - s, s * .4, 0, TAU); q.fill(); } },
  (q, w, h, r) => { const s = q.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2a2a2a'); s.addColorStop(.6, '#888'); s.addColorStop(.61, '#555'); s.addColorStop(1, '#222'); q.fillStyle = s; q.fillRect(0, 0, w, h); q.fillStyle = '#111'; q.beginPath(); q.moveTo(w * .3, h * .62); q.lineTo(w * .7, h * .62); q.lineTo(w * .62, h * .7); q.lineTo(w * .36, h * .7); q.fill(); q.fillRect(w * .49, h * .3, 2, h * .32); q.beginPath(); q.moveTo(w * .5, h * .32); q.lineTo(w * .66, h * .58); q.lineTo(w * .5, h * .58); q.fill(); },
  (q, w, h, r) => { q.fillStyle = '#e4e4e4'; q.fillRect(0, 0, w, h); q.fillStyle = '#1b1b1b'; q.beginPath(); q.arc(w * .5, h * 1.1, w * .55, Math.PI, 0); q.fill(); q.fillStyle = '#e4e4e4'; q.beginPath(); q.arc(w * .5, h * 1.1, w * .3, Math.PI, 0); q.fill(); q.strokeStyle = '#555'; q.lineWidth = 1; for (let i = 0; i < 8; i++) { q.beginPath(); q.moveTo(w * .5, h * 1.1); q.lineTo(w * .5 + Math.cos(Math.PI + i / 7 * Math.PI) * w * .55, h * 1.1 + Math.sin(Math.PI + i / 7 * Math.PI) * w * .55); q.stroke(); } }
];
const MARKS = ['box', 'circle', 'crop', 'x', 'tick', 'box', 'star', 'circle'];

export default {
  name: 'Contact Sheet', theme: '#0e0e0e',
  fn: "'Bodoni Moda','Didot',Georgia,serif", ft: "'Inter','Helvetica Neue',Arial,sans-serif",
  vcol: ['#141414', '#0a0a0a', '#c8211b'],
  demo: { groom: { name: 'Monsoon Light', short: 'Monsoon Light', parents: 'photographs by Faris Rahman' }, solo: true, event: { label: 'Photo exhibition' },
    bismillah: false, arabic: false, ending: 'Come and see.', blessing: { show: false },
    intro: { line1: 'Pictures from a season of rain', line2: 'You are invited to the photo exhibition' }, closing: { english: 'Prints are available to order on the night.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,600;1,6..96,400&family=Inter:wght@400;500;600;700&family=Permanent+Marker&display=swap');
body.x-contact-sheet{--bg:#0e0e0e;--ink:#141414;--soft:#5e5e5e;--name:#0e0e0e;--acc:#c8211b;--door:#f7f7f5;--seal:#c8211b;--seal2:#e0453b;--sealInk:#ffffff;--uiSoft:#efefef;
 --mk:linear-gradient(90deg,#141414,#555)}
body.x-contact-sheet #card:before{content:"";position:absolute;inset:0;background:#f7f7f5;box-shadow:0 2px 4px rgba(0,0,0,.4),0 30px 60px rgba(0,0,0,.55)}
body.x-contact-sheet #card:after{content:"";position:absolute;inset:12px;border:1px solid rgba(0,0,0,.12);pointer-events:none}
body.x-contact-sheet .nm{font-weight:400;letter-spacing:-.01em;line-height:1.04}
body.x-contact-sheet .amp{font-style:italic;color:#c8211b}
body.x-contact-sheet .k{font-family:'Inter',sans-serif;font-weight:600;letter-spacing:.3em;color:#c8211b}
body.x-contact-sheet .day{font-family:'Bodoni Moda',serif;font-weight:400}
body.x-contact-sheet .tm,body.x-contact-sheet .vn{font-family:'Bodoni Moda',serif;font-weight:400}
body.x-contact-sheet .l1,body.x-contact-sheet .par,body.x-contact-sheet .pl,body.x-contact-sheet .en{font-family:'Bodoni Moda',serif}
body.x-contact-sheet .rule{height:2px;background:#c8211b;width:36px}
body.x-contact-sheet .orn{color:#c8211b}
body.x-contact-sheet .door{background:#f7f7f5}
body.x-contact-sheet #seal{font-family:'Bodoni Moda',serif}
body.x-contact-sheet #cardHint{color:#5e5e5e}
body.x-contact-sheet .btn{background:#f7f7f5;color:#141414;border-color:rgba(0,0,0,.12)}body.x-contact-sheet .btn.solid{background:#c8211b;color:#fff;border-color:#c8211b}`,

  draw(api) {
    /* the sheet, printed once: rows of six frames on black rebates with frame numbers */
    const sheet = () => cached(api, 'sheet' + (document.fonts.status === 'loaded' ? 'f' : ''), () => { const W = api.W, H = api.H, mob = api.mobile || W < 600, [c, g] = canvas(W, H), r = rng(4);
      g.fillStyle = '#efeeea'; g.fillRect(0, 0, W, H);
      const per = mob ? 4 : 6, m = mob ? 8 : 26, fw = (W - m * 2) / per, fh = fw * .66, rb = fh * .16, rowH = fh + rb * 2 + (mob ? 4 : 8), rows = Math.ceil((H - m) / rowH) + 1, F = [];
      for (let j = 0; j < rows; j++) { const y = m + j * rowH - (mob ? rowH * .3 : 0), tilt = (r() - .5) * .006;
        g.save(); g.translate(W / 2, y + rowH / 2); g.rotate(tilt); g.translate(-W / 2, -(y + rowH / 2));
        g.fillStyle = '#0d0d0d'; g.fillRect(m - 6, y, W - m * 2 + 12, fh + rb * 2);
        for (let x = m; x < W - m; x += fw / 4) { g.fillStyle = '#262626'; g.fillRect(x + fw * .05, y + rb * .25, fw * .1, rb * .5); g.fillRect(x + fw * .05, y + fh + rb * 1.25, fw * .1, rb * .5); }
        for (let i = 0; i < per; i++) { const x = m + i * fw + 2, [pc, pq] = canvas(fw - 4, fh); SHOTS[(i * 3 + j * 5) % SHOTS.length](pq, fw - 4, fh, rng(i * 17 + j * 101));
          const vg = pq.createRadialGradient((fw - 4) / 2, fh / 2, fh * .2, (fw - 4) / 2, fh / 2, fw * .65); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); pq.fillStyle = vg; pq.fillRect(0, 0, fw, fh);
          const gr = rng(i * 5 + j * 13); for (let k = 0; k < (fw * fh) / 6; k++) { pq.fillStyle = `rgba(${gr() < .5 ? '255,255,255' : '0,0,0'},${.06 + gr() * .08})`; pq.fillRect(gr() * fw, gr() * fh, 1.2, 1.2); }
          const [sc2, sq] = canvas(fw * .55, fh * .55); sq.drawImage(pc, 0, 0, sc2.width, sc2.height); g.imageSmoothingQuality = 'high'; g.drawImage(sc2, x, y + rb, fw - 4, fh); g.globalAlpha = .45; g.drawImage(pc, x, y + rb); g.globalAlpha = 1; F.push({ x: x + (fw - 4) / 2, y: y + rb + fh / 2, w: fw - 4, h: fh });
          g.fillStyle = 'rgba(225,225,215,.8)'; g.font = `600 ${rb * .55}px 'Inter',sans-serif`; g.fillText(`${j * per + i + 1}`, x + fw * .38, y + rb * .75); g.fillText(`▸ ${j * per + i + 1}A`, x + fw * .55, y + fh + rb * 1.8); }
        g.restore(); }
      /* the glossy paper's grain */
      const n = noise(3); for (let k = 0; k < W * H / 60; k++) { const x = r() * W, y = r() * H; g.fillStyle = `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},.05)`; g.fillRect(x, y, 1, 1); }
      return { c, F }; });
    /* the picks: frames clear of the card, spread round it */
    const picks = (F) => cached(api, 'picks' + F.length, () => { const C = api.CR, ok = F.filter(f => f.x + f.w / 2 < C.x - 4 || f.x - f.w / 2 > C.x + C.w + 4 || f.y + f.h / 2 < C.y - 2 || f.y - f.h / 2 > C.y + C.h + 2).filter(f => f.y - f.h * .2 > 0 && f.y + f.h * .2 < api.H);
      const r = rng(12), out = []; const pool = ok.slice(); while (out.length < MARKS.length && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]); return out; });
    const mark = (g, kind, f, k, i) => { if (k <= 0) return; const r = rng(i * 7 + 1), w = f.w, h = f.h, x = f.x, y = f.y, wob = () => (r() - .5) * w * .03;
      g.save(); g.strokeStyle = 'rgba(200,33,27,.88)'; g.lineWidth = Math.max(2, w * .028); g.lineCap = 'round'; g.lineJoin = 'round';
      const path = () => { g.beginPath();
        if (kind === 'box') { g.moveTo(x - w * .54 + wob(), y - h * .56); g.lineTo(x + w * .55, y - h * .55 + wob()); g.lineTo(x + w * .54 + wob(), y + h * .57); g.lineTo(x - w * .55, y + h * .55 + wob()); g.lineTo(x - w * .53, y - h * .6); }
        else if (kind === 'circle') { for (let a = 0; a <= TAU * 1.08; a += .15) { const rr = 1 + Math.sin(a * 3) * .03; g.lineTo(x + Math.cos(a - 1) * w * .5 * rr, y + Math.sin(a - 1) * h * .62 * rr); } }
        else if (kind === 'crop') { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + sx * w * .42, y + sy * h * .2); g.lineTo(x + sx * w * .42, y + sy * h * .42); g.lineTo(x + sx * w * .2, y + sy * h * .42); } }
        else if (kind === 'x') { g.moveTo(x - w * .4, y - h * .4); g.lineTo(x + w * .4, y + h * .4); g.moveTo(x + w * .4, y - h * .4); g.lineTo(x - w * .4, y + h * .4); }
        else if (kind === 'tick') { g.moveTo(x - w * .25, y); g.lineTo(x - w * .05, y + h * .3); g.lineTo(x + w * .35, y - h * .35); }
        else { for (let q = 0; q <= 5; q++) { const a = -Math.PI / 2 + q * TAU * 2 / 5; g.lineTo(x + w * .3 + Math.cos(a) * w * .1, y - h * .22 + Math.sin(a) * w * .1); } g.closePath(); g.moveTo(x - w * .55, y - h * .56); g.lineTo(x + w * .55, y - h * .56); g.lineTo(x + w * .55, y + h * .56); g.lineTo(x - w * .55, y + h * .56); g.closePath(); } };
      const L = (w + h) * 4; g.setLineDash([L * k, L]); path(); g.stroke(); g.globalAlpha = .35; g.lineWidth *= .6; g.setLineDash([2, 3]); g.lineDashOffset = 1; if (k > .98) { path(); g.stroke(); } g.restore(); };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), raw = T.raw, mob = api.mobile || W < 600;
      const S = sheet(); g.drawImage(S.c, 0, 0);
      const P = picks(S.F), parts = ['open', 'invite', 'couple', 'date', 'time', 'venue', 'verse', 'end'].map(k => api.seg(k)).filter(Boolean);
      const when = i => { const sg = parts[Math.min(parts.length - 1, Math.floor(i * parts.length / P.length))]; return sg ? sg.a + .5 + (i * parts.length / P.length % 1) * 3 : 1e9; };
      const drawMarks = () => P.forEach((f, i) => mark(g, MARKS[i], f, smooth(0, 1, (raw - when(i)) / .9), i));
      drawMarks();
      /* the loupe glides to the newest pick */
      let li = 0; P.forEach((f, i) => { if (raw > when(i) - .2) li = i; }); if (P.length) { const a = P[Math.max(0, li - 1)], b = P[li], k = smooth(0, 1, (raw - when(li) + .2) / 1.4), lx = a.x + (b.x - a.x) * k + Math.sin(t * .4) * 3, ly = a.y + (b.y - a.y) * k + Math.cos(t * .33) * 3;
        const R = mob ? Math.min(46, b.w * .7) : Math.min(80, b.w * .55), on = smooth(0, 1, raw / 3);
        if (on > 0) { g.save(); g.globalAlpha = on; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 24; g.shadowOffsetX = 10; g.shadowOffsetY = 14; g.fillStyle = '#222'; g.beginPath(); g.arc(lx, ly, R * 1.12, 0, TAU); g.fill(); g.restore();
          g.save(); g.globalAlpha = on; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.clip(); g.translate(lx, ly); g.scale(1.9, 1.9); g.translate(-lx, -ly); g.drawImage(S.c, 0, 0); drawMarks(); g.restore();
          g.save(); g.globalAlpha = on; const rim = g.createLinearGradient(lx - R, ly - R, lx + R, ly + R); rim.addColorStop(0, '#f4f4f4'); rim.addColorStop(.45, '#7a7a7a'); rim.addColorStop(.55, '#d8d8d8'); rim.addColorStop(1, '#3a3a3a');
          g.strokeStyle = rim; g.lineWidth = R * .14; g.beginPath(); g.arc(lx, ly, R * 1.05, 0, TAU); g.stroke();
          const gl = g.createRadialGradient(lx - R * .35, ly - R * .45, 0, lx - R * .35, ly - R * .45, R * .8); gl.addColorStop(0, 'rgba(255,255,255,.32)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.fill(); g.restore(); } }
      vignette(api, .35, '0,0,0', .45); grain(api, .05, t);
    };
  }
};
