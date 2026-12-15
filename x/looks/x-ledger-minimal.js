/* Ledger Minimal (Board Meeting): a sheet of ledger paper, set like a financial statement in a Swiss grotesk. Fine
   ruled lines and column rules run behind the card; to each side a statement of the meeting is set line by line as
   the invitation goes on (item numbers, dotted leaders, figures that roll up to their values), closed with the
   double rule of a total. Under a cool office light, everything else is white space. */
import { cached, paperTile, fillTile, grain, vignette, at, prog, smooth } from '../lib.js';

const INK = '#16202c', RED = '#b4232a', RULE = 'rgba(56,120,140,.28)';
const ROWS = [['1', 'Call to order', 'invite'], ['2', 'Minutes of last meeting', 'couple'], ['3', 'Chair’s report', 'couple'], ['4', 'Accounts for the year', 'date', 1284500], ['5', 'Auditor’s report', 'time'],
  ['6', 'Dividend proposed', 'time', 2.75], ['7', 'Election of directors', 'venue'], ['8', 'Any other business', 'verse'], ['', 'Total of business', 'end', 8]];
export default {
  name: 'Ledger Minimal', theme: '#f4f2ec',
  fn: "'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif", ft: "'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif",
  vcol: ['#f4f2ec', '#e6e3da', INK],
  demo: { groom: { name: 'Al Noor Group', short: 'Al Noor', parents: 'Annual General Meeting 2027' }, solo: true, event: { label: 'Annual general meeting' },
    bismillah: false, arabic: false, ending: 'Notice of meeting', blessing: { show: false },
    intro: { line1: 'Notice of meeting', line2: 'Members are invited to the meeting of' }, closing: { english: 'The agenda and reports are enclosed.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,300;0,400;0,500;0,700;1,300&family=IBM+Plex+Mono:wght@400&display=swap');
body.x-ledger-minimal{--bg:#f4f2ec;--ink:${INK};--soft:#59636f;--name:#0d141d;--acc:${RED};--door:#ffffff;--seal:${INK};--seal2:#3a4a5c;--sealInk:#ffffff;--uiSoft:${INK};
 --mk:linear-gradient(90deg,${INK},${INK})}
body.x-ledger-minimal #card:before{content:"";position:absolute;inset:0;border-radius:0;background:#ffffff;box-shadow:0 0 0 1px rgba(22,32,44,.1),0 18px 40px rgba(22,32,44,.12)}
body.x-ledger-minimal #card:after{content:"";position:absolute;left:22px;right:22px;top:20px;height:5px;pointer-events:none;border-top:2px solid ${INK};border-bottom:.5px solid ${INK}}
body.x-ledger-minimal .sc{text-align:left;align-items:flex-start;padding-left:9%;padding-right:9%}
body.x-ledger-minimal .nm{font-weight:700;letter-spacing:-.035em;line-height:.98}
body.x-ledger-minimal .k{font-weight:500;letter-spacing:.08em;text-transform:uppercase;color:${RED};font-size:calc(clamp(10px,2.6cqw,12px)*var(--fs,1))}
body.x-ledger-minimal .day{font-weight:300;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
body.x-ledger-minimal .tm{font-weight:400;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
body.x-ledger-minimal .vn{font-weight:500;letter-spacing:-.02em}
body.x-ledger-minimal .l1,body.x-ledger-minimal .par,body.x-ledger-minimal .en,body.x-ledger-minimal .msg,body.x-ledger-minimal .pl,body.x-ledger-minimal .wd{font-style:normal;font-weight:300}
body.x-ledger-minimal .mkt{font-weight:700;letter-spacing:-.03em;color:${INK}}
body.x-ledger-minimal .rule{height:5px;width:46px!important;margin-left:0;background:none;border-top:2px solid ${INK};border-bottom:.5px solid ${INK}}
body.x-ledger-minimal .orn{color:${RED}}
body.x-ledger-minimal .door{background:#fff;box-shadow:inset 0 0 0 1px rgba(22,32,44,.12)}
body.x-ledger-minimal #seal{font-family:'Inter Tight',sans-serif;font-weight:700;border-radius:0}
body.x-ledger-minimal .btn{background:#fff;color:${INK};border-color:rgba(22,32,44,.2);border-radius:0}body.x-ledger-minimal .btn.solid{background:${INK};color:#fff;border-color:${INK}}`,

  draw(api) {
    const fmt = v => v >= 1000 ? Math.round(v).toLocaleString('en-IN') : v.toFixed(v % 1 ? 2 : 0);
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, mob = api.mobile;
      fillTile(g, cached(api, 'pp', () => paperTile('#f6f4ee', 4, .25, 320)), 0, 0, W, H);
      /* ledger ruling: fine lines, a red margin, money columns */
      const lh = mob ? 20 : 26; g.fillStyle = RULE; for (let y = lh * 2; y < H; y += lh) g.fillRect(0, y, W, 1);
      g.fillStyle = 'rgba(180,35,42,.35)'; g.fillRect(mob ? 18 : 60, 0, 1, H); g.fillRect(mob ? 21 : 64, 0, 1, H);
      const side = (W - C.w) / 2, wide = side > 260;
      g.fillStyle = 'rgba(56,120,140,.22)'; if (wide) [C.x - 110, C.x - 40, C.x + C.w + side - 110, C.x + C.w + side - 40].forEach(x => g.fillRect(x, 0, 1, H));
      /* the statement: on wide screens split over both sides, otherwise a few lines in the bands above and below */
      const fs = mob ? 10 : 13; g.textBaseline = 'alphabetic';
      const col = wide ? [{ x: (mob ? 24 : 76), r: C.x - 46, y0: C.y + lh * 2, rows: ROWS.slice(0, 5) }, { x: C.x + C.w + 30, r: W - 46, y0: C.y + lh * 2, rows: ROWS.slice(5) }]
        : [{ x: 26, r: W - 20, y0: Math.max(lh * 2, C.y - lh * 1.4), rows: ROWS.slice(3, 4) }, ...(H - C.y - C.h > 150 ? [{ x: 26, r: W - 20, y0: C.y + C.h + lh * 1.2, rows: ROWS.slice(8) }] : [])];
      for (const c of col) { if (c.y0 > H - 10) continue; let y = c.y0;
        if (wide && c === col[0]) { g.font = `700 ${fs + 3}px 'Inter Tight',Arial,sans-serif`; g.fillStyle = INK; g.globalAlpha = smooth(0, 1, prog(api, u, 'open', 0, 2)); g.fillText('Agenda', c.x, y - lh); g.globalAlpha = 1; }
        for (const [n, label, k, v] of c.rows) { if (y > H - 6) break; const p = prog(api, u, k, 0, 2.4), a = smooth(0, .4, p); if (a <= 0) { y += lh; continue; }
          const last = label.startsWith('Total'); g.globalAlpha = a; g.fillStyle = INK; g.font = `${last ? 700 : 400} ${fs}px 'Inter Tight',Arial,sans-serif`; g.textAlign = 'left';
          if (n) { g.fillStyle = RED; g.fillText(n, c.x, y - 7); g.fillStyle = INK; }
          const tx = c.x + (n ? fs * 1.6 : 0), shown = label.slice(0, Math.ceil(label.length * smooth(0, .6, p))); g.fillText(shown, tx, y - 7);
          /* dotted leader to the figure */
          const lw2 = g.measureText(label).width, fx = c.r; if (p > .5) { g.fillStyle = 'rgba(22,32,44,.35)'; for (let x = tx + lw2 + 6; x < fx - 70; x += 5) g.fillRect(x, y - 8, 1, 1); }
          g.textAlign = 'right'; g.font = `${last ? 700 : 400} ${fs}px 'IBM Plex Mono',monospace`; g.fillStyle = INK;
          const fig = v == null ? '✓' : fmt(v * smooth(.3, 1, p)); if (p > .3) g.fillText(fig, fx, y - 7);
          if (last && p > .6) { g.fillStyle = INK; g.fillRect(fx - 70, y - lh + 4, 70, 1); g.fillRect(fx - 70, y - 2, 70, 1.5); g.fillRect(fx - 70, y + 1, 70, 1.5); }
          g.globalAlpha = 1; y += lh; } }
      /* page furniture: folio and a small company mark at top-left */
      g.fillStyle = 'rgba(22,32,44,.5)'; g.font = `400 ${fs - 1}px 'IBM Plex Mono',monospace`; g.textAlign = 'right'; if (!mob) g.fillText('Folio 01', W - 46, H - 24);
      /* a cool office light from the window, and a crease across the sheet */
      const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,255,255,.25)'); lt.addColorStop(1, 'rgba(160,170,180,.12)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      const cr = g.createLinearGradient(0, H * .62 - 6, 0, H * .62 + 6); cr.addColorStop(0, 'rgba(0,0,0,0)'); cr.addColorStop(.48, 'rgba(0,0,0,.05)'); cr.addColorStop(.52, 'rgba(255,255,255,.35)'); cr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cr; g.fillRect(0, H * .62 - 6, W, 12);
      vignette(api, .12, '40,50,60', .55); grain(api, .025, t);
    };
  }
};
