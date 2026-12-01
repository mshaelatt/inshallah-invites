/* Save the Date · batch 1 (templates 16-25). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b01.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two,ORN}=L,D={},AT={};
const SANS="'Montserrat',sans-serif";

/* small drawings */
const hexPts=(cx,cy,r)=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/180*(60*i-90);return `${(cx+r*Math.cos(a)).toFixed(2)},${(cy+r*Math.sin(a)).toFixed(2)}`}).join(' ');
function eucalyptus(x0,y0,len,ang,n,seed,col){let p=`M${x0} ${y0}`,lv='',x=x0,y=y0,a=ang;
 for(let i=1;i<=n;i++){a+=.06*(rnd(seed+i)-.4);const st=len/n,nx=x+Math.cos(a)*st,ny=y+Math.sin(a)*st;p+=`L${nx.toFixed(2)} ${ny.toFixed(2)}`;
  [1,-1].forEach(sg=>{const la=a+sg*1.3,r=st*(.55+rnd(seed+i*sg)*.25)*(1-i/(n*2.2)),cx=nx+Math.cos(la)*r,cy=ny+Math.sin(la)*r;lv+=`<ellipse cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" rx="${r.toFixed(2)}" ry="${(r*.82).toFixed(2)}" fill="${col}" fill-opacity="${(.45+rnd(seed+i*7)*.35).toFixed(2)}"/>`});x=nx;y=ny}
 return `<path d="${p}" fill="none" stroke="${col}" stroke-width=".5"/>${lv}`}
function rose(cx,cy,r,col,leafCol){let p='';for(let i=0;i<5;i++){const rr=r*(1-i*.17),a0=i*1.25;p+=`<path d="M${(cx+Math.cos(a0)*rr).toFixed(2)} ${(cy+Math.sin(a0)*rr).toFixed(2)}A${rr.toFixed(2)} ${(rr*.86).toFixed(2)} 0 1 1 ${(cx+Math.cos(a0+4.6)*rr*.9).toFixed(2)} ${(cy+Math.sin(a0+4.6)*rr*.9).toFixed(2)}" fill="none" stroke="${col}" stroke-width="${(.9-i*.1).toFixed(2)}" stroke-linecap="round"/>`}
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".22"/>${p}<path d="M${cx} ${cy+r}C${cx+2} ${cy+r*3} ${cx-3} ${cy+r*4.4} ${cx-1} ${cy+r*6}" fill="none" stroke="${leafCol}" stroke-width=".8"/>${[[.4,2.2,-.9],[-.3,3.6,.8]].map(([dx,dy,a])=>`<path d="${leaf(cx+dx,cy+r*dy,r*1.3,a+1.57*(dx>0?-1:1)*.6,.42)}" fill="${leafCol}" fill-opacity=".7"/>`).join('')}`}
function zellige(cx,cy,R){let g='';for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const px=cx+x*8+(y%2?4:0),py=cy+y*7;if(Math.hypot(px-cx,py-cy)>R)continue;g+=`<path d="${star8(px,py,3.6,.62)}"/>`}return g}
function filigree(w){let p='';for(let i=0;i<7;i++){const t=i/6,x=10+t*80,y=26-Math.sin(t*Math.PI)*18;p+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}c-3 -4 -8 -1 -6 3s7 2 5 -1" fill="none" stroke="url(#g-gold)" stroke-width=".45"/>`}
 return p+'<path d="M10 26Q50 -10 90 26" fill="none" stroke="url(#g-gold)" stroke-width=".55"/>'}
const torn=(()=>{let p='0% 0%,100% 0%,100% 97%';for(let i=20;i>=0;i--){const x=i*5,y=96.4+rnd(i+77)*3.2;p+=`,${x}% ${y.toFixed(2)}%`}return `polygon(${p})`})();
const tag=(d,cls='')=>`<div class="mono ${cls}"><span>${esc(d.m1)}&amp;${esc(d.m2)}</span></div>`;
const seal=d=>`<div class="seal"><span>${esc(d.m1)}</span><span>${esc(d.m2)}</span></div>`;

/* 16 · Carrara Marble: veined marble stock, gold hairline frame with notched corners, a hexagon monogram */
D['std-marble']={name:'Carrara Marble',sub:'paper-marble',cut:'cut-notch',sur:'#cfd3d6',
 html:d=>`<div class="ring r1"></div><svg class="hex" viewBox="0 0 40 40" aria-hidden="true"><polygon points="${hexPts(20,20,18)}" fill="none" stroke="url(#g-gold)" stroke-width=".9"/></svg>
 <div class="mono"><span class="foil-gold">${esc(d.m1)}</span><span class="foil-gold">${esc(d.m2)}</span></div>${bis(d)}<p class="sd foil-gold">Save the Date</p>
 <h1 class="nm">${esc(d.g)}<small>&amp;</small>${esc(d.b)}</h1><p class="dt">${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-marble']={cal:'ring',f:'amiri',ink:'#2b2b2e',acc:'#8c7440',fin:'foil-gold',mk:'gold',pd:"'Marcellus',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:'<div class="ring r1"></div>'};

/* 17 · Sage Hexagon: a hexagon die-cut in sage cotton with eucalyptus sprigs */
D['std-hexagon']={name:'Sage Hexagon',sub:'paper-sage-cotton',cut:'cut-hex',sur:'#ece7df',
 html:d=>`<svg class="hexline" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,6 94,28 94,112 50,134 6,112 6,28" fill="none" stroke="#6f8566" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>
 <svg class="euc" viewBox="0 0 100 140" aria-hidden="true">${eucalyptus(18,34,40,-.25,9,3,'#6f8566')}${eucalyptus(84,108,36,2.9,8,11,'#7f9476')}</svg>
 ${tag(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${d.D} . ${two(d.M)} . ${d.Y}</p><p class="vn">${place(d)}</p>`};
AT['std-hexagon']={cal:'dot',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#33402f',acc:'#5f7557',fin:'',pd:"'Tenor Sans',sans-serif",ps:"'Parisienne',cursive",scr:1,
 deco:k=>`<svg class="euc" viewBox="0 0 100 140" aria-hidden="true">${eucalyptus(k%2?84:16,116,28,k%2?2.95:.2,7,20+k,'#7f9476')}</svg>`};

/* 18 · Kraft & Twine: recycled kraft with white ink, twine tied round and a tag */
D['std-kraft']={name:'Kraft & Twine',sub:'paper-kraft',cut:'cut-tag',sur:'#3d3631',
 html:d=>`<svg class="twine" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 9.5Q50 11 102 9" stroke="#e9dcc0" stroke-width="1.1" fill="none"/><path d="M-2 11Q50 12.4 102 10.6" stroke="#cdbb95" stroke-width=".9" fill="none"/><path d="M50 10.4c-5 -6 -9 2 -1 1.6M50 10.4c5 -6 9 2 1 1.6M50 10.6l-4 8M50 10.6l3 8.6" stroke="#e9dcc0" stroke-width=".8" fill="none"/></svg>
 ${tag(d,'kt')}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="dt">${two(d.D)}.${two(d.M)}.${String(d.Y).slice(2)}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-kraft']={cal:'brush',f:'kufi',ink:'#2a1d12',acc:'#fbf3e3',fin:'',mk:'cream',pd:"'Josefin Sans',sans-serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,
 deco:'<svg class="twine t2" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-2 9.5Q50 11 102 9" stroke="#e9dcc0" stroke-width="1.1" fill="none"/></svg>'};

/* 19 · Dusty Rose & Wax: dusty-rose handmade paper, a vellum band, a burgundy wax seal and a dried rose */
D['std-rose']={name:'Dusty Rose & Wax',sub:'paper-rose',cut:'deckle',sur:'#e9e4dc',
 html:d=>`<svg class="dr" viewBox="0 0 40 60" aria-hidden="true">${rose(14,12,6,'#8c4a45','#7d8a6a')}${rose(26,20,4.4,'#9e5b55','#7d8a6a')}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><div class="ribbon"></div><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1>${seal(d)}
 <p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-rose']={cal:'heart',f:'amiri',ink:'#4a2f2c',acc:'#9e533b',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,
 deco:k=>`<svg class="dr s" viewBox="0 0 40 60" aria-hidden="true">${rose(14,12,5,'#8c4a45','#7d8a6a')}</svg>`};

/* 20 · Lapis Zellige: lapis blue stock with gold-foil zellige stars in the corners */
D['std-lapis']={name:'Lapis Zellige',sub:'paper-lapis',cut:'',sur:'#d9d2c5',
 html:d=>`<svg class="zl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="url(#g-gold)" stroke-width=".42">${zellige(0,0,24)}${zellige(100,0,24)}${zellige(0,140,24)}${zellige(100,140,24)}</g></svg>
 <div class="ring r1"></div>${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1>
 <p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-lapis']={cal:'foil',f:'ruqaa',ink:'#f3ead6',acc:'#d8c08a',fin:'foil-gold',mk:'gold',pd:"'Forum',serif",ps:"'Allura',cursive",scr:1,up:1,
 deco:'<svg class="zl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="url(#g-gold)" stroke-width=".42">'+zellige(0,0,18)+zellige(100,0,18)+zellige(0,140,18)+zellige(100,140,18)+'</g></svg>'};

/* 21 · Envelope Flap: laid paper cut with a pointed envelope flap and a patterned lining */
D['std-envelope']={name:'Envelope Flap',sub:'paper-laid',cut:'cut-flap',sur:'#c8bba8',
 html:d=>`<div class="lining"></div><svg class="fold" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 19.6L50 0L100 19.6" fill="none" stroke="rgba(60,40,30,.28)" stroke-width=".4" vector-effect="non-scaling-stroke"/><path d="M0 19.6L50 38L100 19.6" fill="none" stroke="rgba(60,40,30,.35)" stroke-width=".6" vector-effect="non-scaling-stroke"/></svg>
 ${seal(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)} <span>&amp;</span> ${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-envelope']={cal:'stamp',f:'amiri',ink:'#2d2620',acc:'#7b2d26',fin:'',pd:"'Libre Caslon Display',serif",ps:"'Italianno',cursive",scr:1,
 deco:'<svg class="fold" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 19.6L50 38L100 19.6" fill="none" stroke="rgba(60,40,30,.3)" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>'};

/* 22 · Botanical Deckle Arch: deckled cotton with an arch top, gold filigree and pressed eucalyptus */
D['std-botanical']={name:'Botanical Deckle Arch',sub:'paper-deckle-cream',cut:'deckle cut-archsub',sur:'#e9e4dc',
 html:d=>`<svg class="fil" viewBox="0 0 100 30" aria-hidden="true">${filigree()}</svg><svg class="euc" viewBox="0 0 100 140" aria-hidden="true">${eucalyptus(4,136,38,-1.05,9,41,'#7d8f73')}${eucalyptus(10,138,26,-.55,6,52,'#97a68d')}</svg>
 ${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)}</p><p class="yr">${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-botanical']={cal:'brush',f:'amiri',ink:'#25221f',acc:'#9e533b',fin:'',mk:'gold',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,cut:'deckle cut-archsub',
 deco:k=>`<svg class="fil" viewBox="0 0 100 30" aria-hidden="true">${filigree()}</svg>${k%2?'':`<svg class="euc" viewBox="0 0 100 140" aria-hidden="true">${eucalyptus(4,136,30,-1.05,7,60+k,'#7d8f73')}</svg>`}`};

/* 23 · Noir Deco Silver: black pearl stock, stepped deco corners and silver fan rays */
D['std-deco']={name:'Noir Deco Silver',sub:'paper-noir',cut:'cut-step',sur:'#bfc1c3',
 html:d=>`<svg class="fan" viewBox="0 0 100 50" aria-hidden="true"><g stroke="url(#g-silver)" stroke-width=".45" fill="none">${Array.from({length:19},(_,i)=>{const a=Math.PI*(1+i/18);return `<path d="M50 50L${(50+Math.cos(a)*46).toFixed(2)} ${(50+Math.sin(a)*46).toFixed(2)}"/>`}).join('')}<path d="M8 50A42 42 0 0 1 92 50M18 50A32 32 0 0 1 82 50"/></g></svg>
 <div class="frame2"></div><p class="k">save the date</p><h1 class="nm foil-silver">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)} | ${two(d.M)} | ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-deco']={cal:'ring',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#ecebe8',acc:'#c4c6c9',fin:'foil-silver',mk:'cream',pd:"'Poiret One',sans-serif",ps:"'Cormorant Garamond',serif",up:1,deco:'<div class="frame2"></div>'};

/* 24 · Saffron Silk Band: saffron stock with an ivory silk band and small gold paisleys */
const paisley=(x,y,s,r)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0c4-6 12-4 11 3s-9 9-13 4c3 1 7 0 7-4s-4-5-5-3" fill="none" stroke="url(#g-gold)" stroke-width=".7"/>`;
D['std-saffron']={name:'Saffron Silk Band',sub:'paper-saffron',cut:'',sur:'#efe6d6',
 html:d=>`<svg class="pz" viewBox="0 0 100 140" aria-hidden="true">${paisley(12,14,.9,-20)}${paisley(80,10,.8,30)}${paisley(84,124,.9,160)}${paisley(10,126,.8,200)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><div class="ribbon"></div><h1 class="nm">${esc(d.g)} <span>&amp;</span> ${esc(d.b)}</h1>
 <p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-saffron']={cal:'dot',dotInk:'#fbf3e2',f:'amiri',arf:"'Lateef',serif",ink:'#3b2410',acc:'#6e3f0c',fin:'',mk:'',pd:"'DM Serif Display',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:'<svg class="pz" viewBox="0 0 100 140" aria-hidden="true">'+paisley(10,12,.8,-20)+paisley(86,128,.8,160)+'</svg>'};

/* 25 · Lilac Watercolour Wash: cold-press paper with a torn bottom edge and a lilac watercolour bloom */
D['std-lilac']={name:'Lilac Watercolour Wash',sub:'paper-watercolour',cut:'cut-torn',sur:'#e6e2e8',
 html:d=>`<svg class="wash" viewBox="0 0 100 100" aria-hidden="true"><filter id="wcl" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="5"/><feDisplacementMap in="SourceGraphic" scale="14"/><feGaussianBlur stdDeviation="2.2"/></filter><g filter="url(#wcl)"><ellipse cx="50" cy="50" rx="36" ry="30" fill="#b7a6c9" fill-opacity=".34"/><circle cx="36" cy="60" r="20" fill="#c9b8d8" fill-opacity=".4"/><circle cx="66" cy="38" r="16" fill="#a894c0" fill-opacity=".28"/><circle cx="58" cy="66" r="10" fill="#9d88b8" fill-opacity=".22"/></g></svg>
 ${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-lilac']={cal:'ring',f:'amiri',ink:'#3d3346',acc:'#7d6a96',fin:'',pd:"'Gilda Display',serif",ps:"'Allura',cursive",scr:1,
 deco:k=>`<svg class="wash s${k%3}" viewBox="0 0 100 100" aria-hidden="true"><filter id="wcl${k}" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="5"/><feDisplacementMap in="SourceGraphic" scale="14"/><feGaussianBlur stdDeviation="2.2"/></filter><g filter="url(#wcl${k})"><ellipse cx="50" cy="50" rx="32" ry="26" fill="#b7a6c9" fill-opacity=".26"/><circle cx="${36+k*4}" cy="60" r="16" fill="#c9b8d8" fill-opacity=".32"/></g></svg>`};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
