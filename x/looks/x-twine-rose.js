/* Twine & Rose: a deckle-edged cotton card on crumpled oatmeal linen, tied both ways with real jute twine, its bow over
   an oxblood rose wax seal. The camera moves in, the knot lets go, the twine slides off the card and coils on the linen,
   and the front leaf bends open like a real sheet of paper. Linen, paper, seal and rope are photographs (assets/twine). */
import { grain, vignette, glow } from '../lib.js';

const A = f => new URL('../../assets/twine/' + f + '.webp', import.meta.url).href;

export default {
  name: 'Twine & Rose', theme: '#cfc5b5', opening: 'leaf', cardTime: 8,
  fn: "'Pinyon Script','Great Vibes',cursive", ft: "'Cormorant Garamond',Georgia,serif",
  vcol: ['#b5a895', '#cfc5b5', '#ddd5c7'],
  tie: { release: 2.0, drop: 3.5, lift: [5.5, 7.4], fade: [7.35, 8.0], g: 2.1, pre: .012, kick: 2.2, pull: 5, r: .0135, rMax: 7.5, paper: .993, land: .97, floor: .75, curl: .07, landFr: .16, img: A('rope'), core: .618 },
  camera: [[0, 1, 0, 0], [1.8, 1.14, 0, 0], [3.8, 1.2, 0, -.02], [5.6, 1.14, 0, -.05], [7.2, 1.04, 0, -.01], [8, 1, 0, 0]],
  css: `@import url('https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Montserrat:wght@400;500&display=swap');
body.x-twine-rose{--bg:#cfc5b5;--ink:#231f1d;--soft:#5f554b;--name:#7e1d1b;--acc:#8c6232;--door:#f5f2eb;--uiSoft:#3b2814;
 --leafF:url("${A('cover')}");--leafB:url("${A('paper')}");--mk:linear-gradient(110deg,#4e0e0c,#7e1d1b 45%,#c85a53 60%,#7e1d1b)}
body.x-twine-rose #card{width:min(84vw,calc(min(68svh,660px) * .738));height:auto;aspect-ratio:816/1106}
@media(max-width:600px){body.x-twine-rose #card{width:min(80vw,calc(64svh * .738));height:auto}}
body.x-twine-rose #card:before{content:"";position:absolute;inset:0;background:url("${A('paper')}") center/100% 100% no-repeat;
 filter:drop-shadow(0 1px 1px rgba(60,45,25,.35)) drop-shadow(0 14px 22px rgba(60,45,25,.28))}
body.x-twine-rose #card .sc{padding:13cqh 14cqw 12cqh}
body.x-twine-rose #seal,body.x-twine-rose #cardHint{display:none}
body.x-twine-rose .door.cover{border-radius:0!important}
body.x-twine-rose .k{font-family:'Montserrat',sans-serif;font-weight:500;letter-spacing:.3em;color:var(--acc)}
body.x-twine-rose .nm{color:var(--name);font-weight:400;line-height:1.05}
body.x-twine-rose .l1,body.x-twine-rose .en,body.x-twine-rose .msg,body.x-twine-rose .par,body.x-twine-rose .pl,body.x-twine-rose .l2{color:var(--ink)}
body.x-twine-rose .day{font-family:'Cormorant Garamond',serif;font-weight:500;color:var(--name)}
body.x-twine-rose .tm,body.x-twine-rose .vn{font-family:'Cormorant Garamond',serif;font-weight:600;color:var(--ink)}
body.x-twine-rose .rule{height:1px;background:linear-gradient(90deg,transparent,#8c6232,transparent)}
body.x-twine-rose .orn{color:#8c6232}
body.x-twine-rose .btn{background:rgba(245,242,235,.95);color:#3b2814;border-color:rgba(140,98,50,.45)}body.x-twine-rose .btn.solid{background:#7e1d1b;border-color:#7e1d1b;color:#fbf4ea}`,
  demo: {},

  draw(api) {
    const L = new Image(); L.decoding = 'async'; L.src = A('linen');
    return (u, t) => {
      const g = api.cx, W = api.W, H = api.H;
      g.fillStyle = '#cfc5b5'; g.fillRect(0, 0, W, H);
      if (L.complete && L.naturalWidth) { const s = Math.max(W / L.naturalWidth, H / L.naturalHeight), w = L.naturalWidth * s, h = L.naturalHeight * s; g.drawImage(L, (W - w) / 2, (H - h) / 2, w, h); }
      /* soft window light from the upper left */
      const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, 'rgba(255,248,232,.16)'); lg.addColorStop(.6, 'rgba(255,248,232,0)'); lg.addColorStop(1, 'rgba(60,45,25,.12)'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
      glow(g, W * .3, H * .2, Math.max(W, H) * .5, '#fff6e2', .06);
      vignette(api, .3, '70,55,35', .45); grain(api, .03, t);
    };
  }
};
