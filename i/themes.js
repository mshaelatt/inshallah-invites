/* Turns style data (themes-data.js) + ornaments (ornaments.js) into what the invitation uses.
   Also defines the three lighting moods. */
(function(){
const FOILS={
 gold:'linear-gradient(100deg,#9a7432 0%,#e9cf8c 22%,#b88a3c 40%,#f4e2a8 55%,#a67c34 75%,#d9b66a 100%)',
 antique:'linear-gradient(100deg,#8e6a2a,#e9cf8c 30%,#b88a3c 50%,#f4e2a8 65%,#9c7430)',
 brightGold:'linear-gradient(100deg,#c79a3e,#fff0b8 35%,#d9b05a 55%,#fbe3a0 70%,#b88a36)',
 copper:'linear-gradient(100deg,#b4532a,#e2a33b 45%,#c8553d 70%,#e9b558)',
 rose:'linear-gradient(100deg,#b76e79,#f3c7c0 35%,#c98b8b 55%,#f7d9d2 70%,#a85d68)',
 silver:'linear-gradient(100deg,#7d8590,#eef1f4 35%,#a7aeb7 55%,#f7f9fb 70%,#848c96)'};
const ENV={kraft:'none',cream:'sepia(.25) saturate(.5) brightness(1.3)',ivory:'sepia(.2) saturate(.6) brightness(1.25)',white:'sepia(.1) saturate(.4) brightness(1.35)',
 mustard:'sepia(.5) saturate(1.6) hue-rotate(-12deg) brightness(1.05)',red:'sepia(1) saturate(4) hue-rotate(-35deg) brightness(.7)',emerald:'sepia(1) saturate(2.5) hue-rotate(90deg) brightness(.55)',
 sage:'sepia(.4) saturate(.9) hue-rotate(40deg) brightness(1.05)',blush:'sepia(.6) saturate(1.4) hue-rotate(-30deg) brightness(1.15)',navy:'sepia(1) saturate(3) hue-rotate(170deg) brightness(.5)',
 grey:'grayscale(1) brightness(1.6) contrast(.9)',black:'grayscale(1) brightness(.45) contrast(1.2)'};
const SEAL={ivory:['none','#d6cdbd'],orange:['sepia(1) saturate(6) hue-rotate(-28deg) brightness(.85)','#f6d7b8'],maroon:['sepia(1) saturate(5) hue-rotate(-40deg) brightness(.55)','#e8c9a8'],
 red:['sepia(1) saturate(6) hue-rotate(-45deg) brightness(.7)','#f3c9c0'],gold:['sepia(1) saturate(3) hue-rotate(5deg) brightness(.95)','#8a5a10'],green:['sepia(1) saturate(3) hue-rotate(80deg) brightness(.6)','#cfe3d4'],
 teal:['sepia(1) saturate(4) hue-rotate(160deg) brightness(.55)','#bfe3ee'],sage:['sepia(1) saturate(2) hue-rotate(60deg) brightness(.7)','#dbe8d2'],navy:['sepia(1) saturate(4) hue-rotate(185deg) brightness(.45)','#c9d6ee'],
 blush:['sepia(.8) saturate(2.5) hue-rotate(-35deg) brightness(1.05)','#fff1ee'],black:['grayscale(1) brightness(.35)','#e8e8e8']};
const fam=(f,fb)=>`'${String(f||'Cormorant Garamond').replace(/'/g,'')}',${fb}`;
function build(d){const O=window.INVITE_ORNAMENTS||{},orn=O[(d.orn||{}).type]||O.none;const sl=SEAL[d.seal]||SEAL.ivory;
 return{id:d.id,name:d.name,sub:d.sub||'',enabled:d.enabled!==false,thumb:d.thumb||'',dark:!!d.dark,flowers:!!d.flowers,
  sw:[(d.paper||[])[0]||'#fff',d.accent||'#333',((d.orn||{}).colors||[])[0]||d.accent||'#333'],
  fontsList:[d.namesFont,d.textFont].filter(Boolean),
  vars:{'--paper-bg':d.paperCss||`linear-gradient(160deg,${(d.paper||[])[0]||'#fffdf8'},${(d.paper||[])[1]||'#f8f3e9'})`,'--ink':d.ink,'--muted':d.muted,'--blush':d.accent,'--rule':d.rule,
   '--foil':FOILS[d.foil]||FOILS.gold,'--fh':fam(d.namesFont,'serif'),'--fb':fam(d.textFont,'serif'),'--nm-tt':d.namesUpper?'uppercase':'none','--nm-ls':(d.namesSpacing??.1)+'em',
   '--nm-w':String(d.namesWeight||500),'--nm-st':d.namesItalic?'italic':'normal','--env':ENV[d.env]||'none','--seal':sl[0],'--mono':sl[1],'--top-pad':(d.topPad||0)+'px'},
  deco:()=>orn.draw((d.orn||{}).colors||['#b48e47','#b48e47','#b48e47','#b48e47'])}}
function rebuild(list){const T={};(list||[]).forEach(d=>{if(d&&d.id)T[d.id]=build(d)});window.INVITE_THEMES=T;return T}
window.INVITE_STYLE_PRESETS={FOILS,ENV,SEAL};window.buildInviteTheme=build;window.rebuildInviteThemes=rebuild;
rebuild(window.INVITE_THEMES_DATA);
window.INVITE_LIGHTS={
 dark:{name:'Dark',sub:'Walnut at dusk',desk:'img/desk-dark.jpg',light:'radial-gradient(130% 105% at 50% 45%,transparent 40%,rgba(8,4,2,.7)),radial-gradient(75% 60% at 50% 44%,rgba(255,184,104,.17),transparent 70%)',fog:'radial-gradient(80% 65% at 50% 50%,#3b2414,#1c0f07 65%,#0d0603)',fogf:'sepia(1) brightness(.72)',bg:'#140b06'},
 warm:{name:'Warm',sub:'Honey oak, golden hour',desk:'img/desk-warm.jpg',light:'radial-gradient(130% 105% at 50% 45%,transparent 48%,rgba(60,28,6,.5)),radial-gradient(90% 70% at 30% 20%,rgba(255,206,130,.26),transparent 70%),radial-gradient(70% 55% at 50% 46%,rgba(255,214,150,.10),transparent 70%)',fog:'radial-gradient(80% 65% at 50% 50%,#8a5a2c,#5a3414 65%,#2e1a08)',fogf:'sepia(1) brightness(.95)',bg:'#5a3414'},
 light:{name:'Light',sub:'Whitewashed wood, daylight',desk:'img/desk-light.jpg',light:'radial-gradient(130% 105% at 50% 45%,transparent 55%,rgba(90,70,50,.22)),radial-gradient(90% 70% at 20% 0%,rgba(255,255,255,.35),transparent 70%)',fog:'radial-gradient(80% 65% at 50% 50%,#fffdf8,#f4eee3 70%,#e9e0d0)',fogf:'none',bg:'#e9e0d0'}};
})();
