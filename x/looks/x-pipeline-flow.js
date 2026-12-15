/* Pipeline Flow (Cloud & DevOps summit): a night-blue isometric board round the card, with a conveyor track running
   all the way round it and four stage blocks on the corners: COMMIT, BUILD, TEST, DEPLOY. Small glowing packets ride
   the track. Each stage's lamp goes from grey to amber (running) to green (passed) in step with the invitation, and
   at the end the whole loop runs green. */
import { TAU, rng, cached, canvas, glow, grain, vignette, at, prog, smooth, grainCSS } from '../lib.js';

const GR = '#3ee08f', AM = '#ffb347', BLU = '#5aa9ff';

export default {
  name: 'Pipeline Flow', theme: '#0d1524',
  fn: "'Sora','Helvetica Neue',Arial,sans-serif", ft: "'Sora','Helvetica Neue',Arial,sans-serif",
  vcol: ['#0d1524', '#18243a', BLU],
  demo: { groom: { name: 'Kerala Cloud & DevOps Summit', short: 'KCDS', parents: 'organised by Al Noor Ventures' }, solo: true, event: { label: 'Summit' },
    bismillah: false, arabic: false, ending: 'Deployed. See you there.', blessing: { show: false },
    intro: { line1: 'Build. Test. Ship.', line2: 'You are invited to' }, closing: { english: 'Register early. Seats are limited.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700&family=JetBrains+Mono:wght@500;700&display=swap');
body.x-pipeline-flow{--bg:#0d1524;--ink:#eaf2ff;--soft:#bccbe0;--name:#ffffff;--acc:${GR};--door:#132037;--seal:${BLU};--seal2:#a9d0ff;--sealInk:#0d1524;--uiSoft:#eaf2ff;
 --mk:linear-gradient(120deg,${BLU},#ffffff 45%,${GR} 85%)}
body.x-pipeline-flow #card{width:min(74vw,420px);height:min(62svh,580px)}
@media(max-width:600px){body.x-pipeline-flow #card{width:78vw;height:min(64svh,600px);top:47%}}
body.x-pipeline-flow #card:before{content:"";position:absolute;inset:0;border-radius:16px;background:linear-gradient(rgba(90,169,255,.06) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,rgba(90,169,255,.06) 1px,transparent 1px) 0 0/20px 20px,linear-gradient(165deg,#16233b,#0f192b);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 0 0 1px rgba(90,169,255,.3),0 6px 0 #0a1120,0 7px 0 rgba(90,169,255,.25),0 30px 60px rgba(0,0,0,.55)}
body.x-pipeline-flow #card:after{content:"● pipeline #2027  ·  main";position:absolute;left:18px;top:14px;font:500 11px/1 'JetBrains Mono',monospace;color:${GR};opacity:.8;pointer-events:none}
body.x-pipeline-flow .nm{font-family:var(--fn);font-weight:700;line-height:1.05;letter-spacing:-.02em;font-size:calc(clamp(28px,9.5cqw,54px)*var(--fs,1))}
body.x-pipeline-flow .k{font-family:'JetBrains Mono',monospace;font-weight:700;letter-spacing:.2em;color:${GR}}
body.x-pipeline-flow .day{font-weight:300}
body.x-pipeline-flow .tm,body.x-pipeline-flow .vn,body.x-pipeline-flow .mkt{font-family:'Sora',sans-serif;font-weight:600}
body.x-pipeline-flow .l1,body.x-pipeline-flow .par,body.x-pipeline-flow .wd,body.x-pipeline-flow .pl,body.x-pipeline-flow .en,body.x-pipeline-flow .msg{font-style:normal;font-weight:300}
body.x-pipeline-flow .rule{height:2px;background:linear-gradient(90deg,${BLU},${GR})}
body.x-pipeline-flow .orn{color:${BLU}}
body.x-pipeline-flow .door{background:linear-gradient(165deg,#16233b,#0f192b);box-shadow:inset 0 0 0 1px rgba(90,169,255,.3)}
body.x-pipeline-flow .door.l{border-radius:16px 0 0 16px}body.x-pipeline-flow .door.r{border-radius:0 16px 16px 0}
body.x-pipeline-flow #seal{font-family:'Sora',sans-serif;font-weight:700;border-radius:14px}body.x-pipeline-flow #seal:before{border-radius:10px}
body.x-pipeline-flow #cardHint{font-family:'JetBrains Mono',monospace;color:${GR}}
body.x-pipeline-flow .btn{background:rgba(19,32,55,.92);color:#eaf2ff;border-color:rgba(90,169,255,.4)}body.x-pipeline-flow .btn.solid{background:${GR};color:#0d1524;border-color:${GR}}`,

  draw(api) {
    /* an isometric block: top, left and right faces lit from the top left */
    const block = (g, x, y, w, d, h, top, left, right) => { const a = w * .5, b = w * .29, c = d * .5, e = d * .29;
      const T = [[x, y - h], [x + a, y - h + b], [x + a - c, y - h + b + e], [x - c, y - h + e]];
      const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.fill(); };
      poly([T[3], T[2], [T[2][0], T[2][1] + h], [T[3][0], T[3][1] + h]], left); poly([T[2], T[1], [T[1][0], T[1][1] + h], [T[2][0], T[2][1] + h]], right); poly(T, top);
      g.strokeStyle = 'rgba(160,200,255,.35)'; g.lineWidth = 1; g.beginPath(); T.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.closePath(); g.stroke(); return T; };
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P;
      const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0f1a2e'); bg.addColorStop(1, '#080e1a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      /* the isometric floor grid */
      g.strokeStyle = 'rgba(90,169,255,.07)'; g.lineWidth = 1; const gs = 36, sl = .577;
      g.beginPath(); for (let k = -H; k < W + H; k += gs) { g.moveTo(k, 0); g.lineTo(k + H / sl, H); g.moveTo(k, 0); g.lineTo(k - H / sl, H); } g.stroke();
      glow(g, W / 2, H / 2, Math.max(W, H) * .6, BLU, .08);
      /* the track: a loop round the card with rounded corners; it is drawn as a raised channel */
      const side = (W - C.w) / 2, m = Math.max(16, Math.min(side * .45, Math.min(C.y, H - C.y - C.h) * .55, 90)), x0 = C.x - m, y0 = C.y - m, x1 = C.x + C.w + m, y1 = C.y + C.h + m, rr = m * .9, tw = Math.max(10, m * .34);
      const loop = q => { q.beginPath(); q.roundRect(x0, y0, x1 - x0, y1 - y0, rr); };
      g.save(); g.lineJoin = 'round'; loop(g); g.strokeStyle = '#060b14'; g.lineWidth = tw + 6; g.stroke(); g.translate(0, -3); loop(g); g.strokeStyle = '#1b2a45'; g.lineWidth = tw; g.stroke();
      g.strokeStyle = 'rgba(160,200,255,.25)'; g.lineWidth = 1; g.setLineDash([2, 10]); g.lineDashOffset = -t * 40; loop(g); g.stroke(); g.setLineDash([]); g.restore();
      /* how far along the loop: perimeter positions for the packets */
      const Wd = x1 - x0, Hd = y1 - y0, per = 2 * (Wd + Hd), posAt = s => { s = ((s % per) + per) % per; if (s < Wd) return [x0 + s, y0]; s -= Wd; if (s < Hd) return [x1, y0 + s]; s -= Hd; if (s < Wd) return [x1 - s, y1]; s -= Wd; return [x0, y1 - s]; };
      /* the stages and their states */
      const names = ['COMMIT', 'BUILD', 'TEST', 'DEPLOY'], ks = ['invite', 'couple', 'date', 'venue'], corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const st = ks.map(k => { const s = api.seg(k); if (!s) return 2; const p = (u + 2.8 - s.a) / s.n; return p < 0 ? 0 : p < 1 ? 1 : 2; });
      const allDone = prog(api, u, 'end', .5, 2);
      /* packets ride the track; their colour tells which stage they last passed */
      const np = api.mobile ? 10 : 16, sp = per / 12;
      for (let i = 0; i < np; i++) { const s = t * sp + i * per / np, [px, py] = posAt(s), seg = Math.floor((((s % per) + per) % per) / (per / 4)), ok = st[seg] === 2 || allDone > .5, col = ok ? GR : st[seg] === 1 ? AM : BLU, z = Math.max(5, tw * .5);
        g.save(); g.translate(px, py - 3); block(g, 0, z * .3, z, z, z * .7, ok ? '#7fffbf' : st[seg] === 1 ? '#ffd28a' : '#a9d0ff', ok ? '#1f9a5f' : st[seg] === 1 ? '#c07a22' : '#2e6bb0', ok ? '#28bd75' : st[seg] === 1 ? '#e0952f' : '#3f86d4'); g.restore();
        glow(g, px, py - 3, z * 2.2, col, .3); }
      /* the stage blocks on the corners, with a lamp and a label */
      const bs = Math.max(28, Math.min(m * 1.4, 70));
      corners.forEach(([cx, cy], i) => { const s = allDone > .5 ? 2 : st[i], col = s === 2 ? GR : s === 1 ? AM : '#4a5a74', pulse = s === 1 ? .5 + .5 * Math.sin(t * 6) : 1;
        g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.shadowOffsetY = 8; const Tp = block(g, cx, cy + bs * .2, bs, bs, bs * .55, '#2a3c5e', '#16223a', '#1d2c48'); g.restore();
        block(g, cx, cy + bs * .2, bs, bs, bs * .55, '#2a3c5e', '#16223a', '#1d2c48');
        const lx = (Tp[0][0] + Tp[2][0]) / 2, ly = (Tp[0][1] + Tp[2][1]) / 2; glow(g, lx, ly, bs * (s ? 1.2 : .5), col, (s ? .55 : .15) * pulse);
        g.fillStyle = col; g.beginPath(); g.ellipse(lx, ly, bs * .16, bs * .09, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(lx - bs * .04, ly - bs * .03, bs * .05, bs * .025, 0, 0, TAU); g.fill();
        const fs = Math.max(9, Math.min(13, bs * .22)); g.font = `700 ${fs}px 'JetBrains Mono',monospace`; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = s ? col : '#7f8fa8';
        const ty = cy + bs * .2 + bs * .3 + 6, lbl = names[i] + (s === 2 ? ' ✓' : s === 1 ? ' …' : '');
        g.fillText(lbl, Math.min(W - g.measureText(lbl).width / 2 - 6, Math.max(g.measureText(lbl).width / 2 + 6, cx)), i < 2 && y0 < bs * 1.4 ? Math.min(ty, C.y - fs - 4) : ty); });
      vignette(api, .55, '0,0,0', .4); grain(api, .04, t);
    };
  }
};
