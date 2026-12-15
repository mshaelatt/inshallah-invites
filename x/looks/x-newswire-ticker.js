/* Newswire Ticker (Press Conference): a broadsheet front page in grey newsprint fills the screen: a masthead, ruled
   columns of small type and halftone photographs whose dots you can see. As the invitation goes on the columns set
   themselves line by line, and a red news ticker runs under the card with a pulsing LIVE tag, carrying the event's
   own details as each part arrives (name, date, time, venue). Flat grey morning light with a slight fold in the paper. */
import { TAU, rng, cached, canvas, noise, fbm, paperTile, fillTile, grain, vignette, at, prog, smooth } from '../lib.js';

const RED = '#c8191f', INK = '#1c1c1c';
export default {
  name: 'Newswire Ticker', theme: '#e4e2dc',
  fn: "'Playfair Display',Georgia,serif", ft: "'Libre Franklin','Helvetica Neue',Arial,sans-serif",
  vcol: ['#e4e2dc', '#cfccc4', INK],
  demo: { groom: { name: 'Al Noor Ventures announces Noor Pay', short: 'Noor Pay', parents: 'a media briefing by Al Noor Ventures' }, solo: true, event: { label: 'Press conference' },
    bismillah: false, arabic: false, ending: 'On the record.', blessing: { show: false },
    intro: { line1: 'For immediate release', line2: 'Members of the press are invited to' }, closing: { english: 'Press kits provided. Please bring your media ID.' } },
  css: `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Libre+Franklin:wght@300;400;600;800&family=Oswald:wght@500;600&display=swap');
body.x-newswire-ticker{--bg:#e4e2dc;--ink:${INK};--soft:#555350;--name:#111111;--acc:${RED};--door:#f3f1ec;--seal:${RED};--seal2:#e0383d;--sealInk:#ffffff;--uiSoft:${INK};
 --mk:linear-gradient(90deg,${INK},${INK})}
body.x-newswire-ticker #card:before{content:"";position:absolute;inset:0;border-radius:1px;background:#f5f3ee;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 16px 34px rgba(0,0,0,.18)}
body.x-newswire-ticker #card:after{content:"";position:absolute;left:7%;right:7%;top:16px;height:4px;pointer-events:none;border-top:3px solid ${INK};border-bottom:1px solid ${INK}}
body.x-newswire-ticker .nm{font-weight:900;letter-spacing:-.02em;line-height:1}
body.x-newswire-ticker .k{font-family:'Oswald','Arial Narrow',sans-serif;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${RED}}
body.x-newswire-ticker .day{font-family:'Playfair Display',serif;font-weight:900}
body.x-newswire-ticker .tm{font-family:'Oswald','Arial Narrow',sans-serif;font-weight:500;letter-spacing:.04em}
body.x-newswire-ticker .vn{font-family:'Playfair Display',serif;font-weight:700}
body.x-newswire-ticker .l1,body.x-newswire-ticker .en,body.x-newswire-ticker .mkt{font-family:'Playfair Display',serif;font-style:italic}
body.x-newswire-ticker .par,body.x-newswire-ticker .wd,body.x-newswire-ticker .pl,body.x-newswire-ticker .msg{font-weight:400}
body.x-newswire-ticker .rule{height:2px;background:${RED}}
body.x-newswire-ticker .orn{color:${RED}}
body.x-newswire-ticker .door{background:#f3f1ec;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
body.x-newswire-ticker #seal{font-family:'Playfair Display',serif;font-weight:900;border-radius:2px}
body.x-newswire-ticker .btn{background:#f5f3ee;color:${INK};border-color:rgba(0,0,0,.2);border-radius:2px}body.x-newswire-ticker .btn.solid{background:${RED};color:#fff;border-color:${RED}}`,

  draw(api) {
    /* the page: columns of type and halftone photographs, drawn once */
    const page = () => cached(api, 'page', () => {
      const W = api.W, H = api.H, mob = api.mobile, [c, g] = canvas(W, H), r = rng(5), n = noise(12);
      const top = mob ? 64 : 96, gut = mob ? 10 : 18, cw = mob ? 88 : 150, nc = Math.max(2, Math.floor((W - 2 * gut) / (cw + gut))), x0 = (W - nc * (cw + gut) + gut) / 2, lh = mob ? 6 : 7.5;
      const cols = [];
      for (let i = 0; i < nc; i++) { const x = x0 + i * (cw + gut); let y = top + 18; const lines = [];
        if (i) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - gut / 2, top + 14, .7, H - top); }
        while (y < H - 10) { const kind = r();
          if (kind < .1 && H - y > 120) { /* a halftone photograph */ const ph = 70 + r() * 70, ox = r() * 50, oy = r() * 50, step = mob ? 3.4 : 4.2;
            g.fillStyle = '#d9d6cf'; g.fillRect(x, y, cw, ph);
            g.fillStyle = 'rgba(25,25,25,.85)';
            for (let yy = 0; yy < ph; yy += step) for (let xx = (yy / step) % 2 ? step / 2 : 0; xx < cw; xx += step) {
              const v = fbm(n, (xx + ox) * .018, (yy + oy) * .022, 4) * 1.2 - .1 + (yy / ph) * .2, rd = Math.max(0, Math.min(1, v)) * step * .55;
              if (rd > .25) { g.beginPath(); g.arc(x + xx, y + yy, rd, 0, TAU); g.fill(); } }
            g.fillStyle = 'rgba(0,0,0,.45)'; for (let k = 0; k < 2; k++) g.fillRect(x, y + ph + 5 + k * 5, cw * (k ? .6 : .95), 1.6);
            lines.push([y, ph + 16]); y += ph + 20; continue; }
          if (kind < .2) { /* a headline */ g.fillStyle = INK; const hh = mob ? 5 : 7; for (let k = 0; k < 2; k++) { let xx = x; while (xx < x + cw * (k ? .7 : 1) - 12) { const w = 10 + r() * 26; g.fillRect(xx, y + k * (hh + 4), Math.min(w, x + cw - xx), hh); xx += w + 4; } }
            lines.push([y, hh * 2 + 10]); y += hh * 2 + 14; continue; }
          /* a paragraph of small type, words as grey bars */
          const L = 4 + Math.floor(r() * 8);
          for (let k = 0; k < L && y < H - 10; k++) { let xx = x + (k ? 0 : 6); const end = k === L - 1 ? x + cw * (.3 + r() * .5) : x + cw;
            g.fillStyle = 'rgba(30,30,30,.55)'; while (xx < end - 3) { const w = 4 + r() * 16; g.fillRect(xx, y, Math.min(w, end - xx), 2.2); xx += w + 2.4; }
            lines.push([y, lh]); y += lh; }
          y += lh * .8; }
        cols.push({ x, w: cw, lines }); }
      return { c, cols, top, x0, nc, cw, gut };
    });
    const pap = () => cached(api, 'pap', () => paperTile('#e6e4de', 9, .35, 320));
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H, C = api.CR, T = at(api, u), P = T.P, mob = api.mobile, EV = api.EV(), G = api.G;
      fillTile(g, pap(), 0, 0, W, H);
      const pg = page();
      /* the columns set themselves as the invitation goes on: each column fills down in turn */
      const fill = .18 + .82 * smooth(0, 1, prog(api, u, 'open', 0, 1.2) * .25 + P * .9);
      pg.cols.forEach((c, i) => { const k = Math.min(1, Math.max(0, fill * pg.nc * 1.15 - i * .9)); if (k <= 0) return;
        const hgt = (H - pg.top) * k; g.drawImage(pg.c, c.x - 2, pg.top, c.w + 4, hgt, c.x - 2, pg.top, c.w + 4, hgt);
        if (i) g.drawImage(pg.c, c.x - pg.gut / 2 - 1, pg.top, 2, H - pg.top, c.x - pg.gut / 2 - 1, pg.top, 2, H - pg.top); });
      /* the masthead */
      const mh = mob ? 34 : 54, my = mob ? 14 : 22; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = INK;
      g.font = `900 ${mob ? 24 : 42}px 'Playfair Display',Georgia,serif`; g.fillText('The Morning Wire', W / 2, my + mh * .78);
      g.fillRect(pg.x0, my + mh + 4, W - pg.x0 * 2, 2.5); g.fillRect(pg.x0, my + mh + 9, W - pg.x0 * 2, .8);
      g.font = `600 ${mob ? 8 : 10}px 'Libre Franklin',Arial,sans-serif`; g.textAlign = 'left'; g.fillText(`${EV.weekday.toUpperCase()}, ${EV.long.toUpperCase()}`, pg.x0, my + mh + 22);
      g.textAlign = 'right'; g.fillText('LATE CITY EDITION', W - pg.x0, my + mh + 22);
      /* the ticker under the card */
      const th = mob ? 30 : 38, below = H - C.y - C.h, ty = below > th + 50 ? C.y + C.h + Math.max(10, (below - th) * .32) : H - th - 48;
      const tin = smooth(0, 1, prog(api, u, 'open', .2, 1.4));
      if (tin > 0) {
        g.save(); g.translate((1 - tin) * -W, 0);
        g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, ty + th, W, 4);
        const rg = g.createLinearGradient(0, ty, 0, ty + th); rg.addColorStop(0, '#d8262c'); rg.addColorStop(.5, RED); rg.addColorStop(1, '#9e1217'); g.fillStyle = rg; g.fillRect(0, ty, W, th);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, ty, W, 1);
        /* the stories: one more for each part reached */
        const nm = (G('groom.name', '') || '').toUpperCase(), lb = (G('event.label', '') || 'Press conference').toUpperCase();
        const items = [[0, `${lb}: ${nm}`], ['couple', `${nm}`], ['date', `${EV.weekday.toUpperCase()} ${EV.long.toUpperCase()}`], ['time', `DOORS ${EV.ap(EV.S)}`], ['venue', `${(G('venue.name', '') || '').toUpperCase()}${G('venue.place', '') ? ', ' + G('venue.place', '').toUpperCase() : ''}`], ['verse', 'MEDIA ACCREDITATION AT THE DOOR']]
          .filter(([k]) => !k || prog(api, u, k) > 0).map(x => x[1]).filter(Boolean);
        const fs = mob ? 13 : 17, tagW = mob ? 62 : 86; g.font = `500 ${fs}px 'Oswald','Arial Narrow',sans-serif`; g.textAlign = 'left'; g.textBaseline = 'middle';
        const str = items.join('   •   ') + '   •   ', sw = g.measureText(str).width, off = (t * (mob ? 46 : 62)) % sw;
        g.save(); g.beginPath(); g.rect(tagW, ty, W - tagW, th); g.clip(); g.fillStyle = '#fff';
        for (let x = tagW + 10 - off; x < W; x += sw) g.fillText(str, x, ty + th / 2 + 1); g.restore();
        /* the LIVE tag */
        g.fillStyle = '#16161a'; g.fillRect(0, ty, tagW, th); g.fillStyle = '#fff'; g.font = `600 ${fs}px 'Oswald','Arial Narrow',sans-serif`; g.fillText('LIVE', mob ? 22 : 32, ty + th / 2 + 1);
        g.fillStyle = `rgba(255,${60 + 40 * Math.sin(t * 5)},60,${.6 + .4 * Math.sin(t * 5)})`; g.beginPath(); g.arc(mob ? 12 : 17, ty + th / 2, mob ? 3.5 : 4.5, 0, TAU); g.fill();
        g.restore();
      }
      /* a red BREAKING slug on the page once the name is out */
      const bk = smooth(0, 1, prog(api, u, 'couple', 0, .8));
      if (bk > 0 && C.y > (mob ? 120 : 150)) { const bw = mob ? 90 : 120, bh = mob ? 18 : 22, bxp = pg.x0, byp = (mob ? 14 : 22) + (mob ? 34 : 54) + 34;
        g.globalAlpha = bk; g.fillStyle = RED; g.fillRect(bxp, byp, bw, bh); g.fillStyle = '#fff'; g.font = `600 ${mob ? 11 : 13}px 'Oswald',sans-serif`; g.textAlign = 'center'; g.fillText('BREAKING', bxp + bw / 2, byp + bh / 2 + 1); g.globalAlpha = 1; }
      /* flat daylight and a fold across the sheet */
      const fx = W * .5, fg = g.createLinearGradient(fx - 30, 0, fx + 30, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.48, 'rgba(0,0,0,.06)'); fg.addColorStop(.52, 'rgba(255,255,255,.25)'); fg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = fg; g.fillRect(fx - 30, 0, 60, H);
      const lt = g.createLinearGradient(0, 0, W, H); lt.addColorStop(0, 'rgba(255,255,255,.18)'); lt.addColorStop(1, 'rgba(60,60,60,.1)'); g.fillStyle = lt; g.fillRect(0, 0, W, H);
      vignette(api, .2, '40,40,40', .5); grain(api, .05, t);
    };
  }
};
