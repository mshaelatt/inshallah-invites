/* Save the Date · batch 3 (templates 36-45). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b03.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);

/* small drawings */
/* a cypress: a tall flame of dark green with a trunk */
const cypress=(x,y,h,w,col)=>`<path d="M${x} ${y-h}C${x+w*.7} ${y-h*.7} ${x+w} ${y-h*.25} ${x+w*.35} ${y-h*.04}L${x+.25} ${y}L${x-.25} ${y}L${x-w*.35} ${y-h*.04}C${x-w} ${y-h*.25} ${x-w*.7} ${y-h*.7} ${x} ${y-h}Z" fill="${col}"/>`;
function cypressRow(y,ref){const T=[[14,26,4.2],[25,34,5],[36,30,4.4],[64,30,4.4],[75,34,5],[86,26,4.2]];let s='',r='';
 T.forEach(([x,h,w],i)=>{s+=cypress(x,y,h,w,i%2?'#2f4a3a':'#3b5a47');r+=cypress(x,y,h,w,'#2f4a3a')});
 return s+(ref?`<rect x="30" y="${y}" width="40" height="7" fill="#9fb8b0" fill-opacity=".45"/><g transform="translate(0 ${y*2}) scale(1 -1)" opacity=".1">${r}</g><path d="M30 ${y}H70M30 ${y+7}H70" stroke="url(#g-gold)" stroke-width=".35"/>`:'')}

/* Iznik tulip and carnation */
function tulip(x,y,s,c1,c2){return `<path d="M${x} ${y}V${y-s*1.1}" stroke="#2a9d8f" stroke-width="${s*.08}"/><path d="${leaf(x,y-s*.2,s*.8,-2.2,.3)}" fill="#2a9d8f"/><path d="${leaf(x,y-s*.3,s*.7,-.95,.3)}" fill="#2a9d8f"/>
 <path d="M${x} ${y-s*1.05}C${x-s*.5} ${y-s*1.1} ${x-s*.55} ${y-s*1.6} ${x-s*.35} ${y-s*2}C${x-s*.15} ${y-s*1.75} ${x-s*.1} ${y-s*1.9} ${x} ${y-s*2.15}C${x+s*.1} ${y-s*1.9} ${x+s*.15} ${y-s*1.75} ${x+s*.35} ${y-s*2}C${x+s*.55} ${y-s*1.6} ${x+s*.5} ${y-s*1.1} ${x} ${y-s*1.05}Z" fill="${c1}" stroke="#1d3f8a" stroke-width=".25"/><path d="M${x} ${y-s*1.15}V${y-s*1.9}" stroke="${c2}" stroke-width="${s*.07}"/>`}
function carnation(x,y,s){let p='';for(let i=0;i<7;i++){const a=Math.PI*(1.1+i*.8/6),ex=x+Math.cos(a)*s*.7,ey=y-s*1.3+Math.sin(a)*s*.6;p+=`<circle cx="${f2(ex)}" cy="${f2(ey)}" r="${f2(s*.2)}" fill="#c0392b"/>`}
 return `<path d="M${x} ${y}V${y-s*1.1}" stroke="#2a9d8f" stroke-width="${s*.07}"/><path d="M${x-s*.4} ${y-s*1.05}Q${x} ${y-s*1.5} ${x+s*.4} ${y-s*1.05}Z" fill="#1d3f8a"/>${p}`}
const iznikBand=(y,flip)=>`<g transform="${flip?`translate(0 ${y*2}) scale(1 -1)`:''}"><rect x="0" y="${y-1}" width="100" height="1.1" fill="#1d3f8a"/>${[10,30,50,70,90].map((x,i)=>i%2?carnation(x,y-2,4.4):tulip(x,y-2,5,i===2?'#c0392b':'#1d3f8a',i===2?'#f2c94c':'#2a9d8f')).join('')}${[20,40,60,80].map(x=>`<path d="${star8(x,y-7,1.6,.5)}" fill="#2a9d8f"/>`).join('')}</g>`;

/* chandelier in gold line */
function chandelier(cx,top,s){let a='',dr='';const arms=[-3,-2,-1,0,1,2,3];
 arms.forEach(k=>{const x=cx+k*s*.95,y=top+s*3.3+Math.abs(k)*s*.22;a+=`<path d="M${cx} ${top+s*2.6}Q${f2(cx+k*s*.5)} ${f2(top+s*4.4)} ${f2(x)} ${f2(y)}" />`;
  a+=`<path d="M${f2(x-s*.18)} ${f2(y)}h${f2(s*.36)}M${f2(x)} ${f2(y)}v${f2(-s*.5)}"/>`;dr+=`<path d="M${f2(x)} ${f2(y+s*.1)}l${f2(s*.14)} ${f2(s*.3)}l${f2(-s*.14)} ${f2(s*.32)}l${f2(-s*.14)} ${f2(-s*.32)}z"/>`;
  if(k!==3){const nx=x+s*.95,ny=top+s*3.3+Math.abs(k+1)*s*.22,my=Math.max(y,ny)+s*.9;for(let j=1;j<4;j++){const t=j/4;dr+=`<circle cx="${f2(x+(nx-x)*t)}" cy="${f2(y+(ny-y)*t+Math.sin(t*Math.PI)*(my-Math.max(y,ny)))}" r="${f2(s*.07)}"/>`}}});
 return `<g fill="none" stroke="url(#g-gold)" stroke-width=".35"><path d="M${cx} 0V${top}"/><circle cx="${cx}" cy="${top+s*.35}" r="${s*.35}"/><path d="M${cx} ${top+s*.7}V${top+s*2.6}"/><ellipse cx="${cx}" cy="${top+s*2.6}" rx="${s*.8}" ry="${s*.25}"/>${a}<path d="M${cx-s*.5} ${top+s*4.3}Q${cx} ${top+s*5.4} ${cx+s*.5} ${top+s*4.3}"/></g>
 <g fill="url(#g-gold)">${dr}<path d="M${cx} ${top+s*5.2}l${s*.22} ${s*.45}l${-s*.22} ${s*.55}l${-s*.22} ${-s*.55}z"/></g>`}

/* dunes, filled */
const duneFill=k=>`<path d="M0 ${104+k}Q24 ${92+k} 52 ${102+k}T100 ${98+k}V140H0Z" fill="#e2b98e" fill-opacity=".8"/><path d="M0 ${118+k}Q30 ${106+k} 60 ${116+k}T100 ${110+k}V140H0Z" fill="#d39d6f" fill-opacity=".85"/><path d="M0 ${130}Q40 ${120} 70 ${128}T100 ${126}V140H0Z" fill="#b97f52" fill-opacity=".9"/>`;

/* silver filigree corner scroll */
function scrollCorner(){return `<g fill="none" stroke="#868a92" stroke-width=".6"><path d="M2 30C2 14 8 6 22 4H40"/><path d="M6 30C6 16 12 10 24 8"/><path d="M24 8c4 0 6 3 4 6s-6 2-6-1 3-3 4-1"/><path d="M8 26c3-1 5 2 3 4s-5 0-4-2 3-2 3 0"/><path d="M14 14c-5 2-4 9 1 9s5-6 1-7-4 3-2 4"/><path d="M40 4c4 0 7 2 7 5s-3 4-5 3"/><path d="M2 30v6c0 3 3 4 5 3"/></g><g fill="#868a92"><circle cx="16" cy="18" r="1"/><circle cx="31" cy="6.2" r=".7"/><circle cx="4.8" cy="40" r=".7"/></g>`}
const filFrame=(id)=>`<svg class="fil" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><rect x="7" y="7" width="86" height="126" fill="none" stroke="#868a92" stroke-width=".35"/></svg>${['tl','tr','bl','br'].map(c=>`<svg class="sc ${c}" viewBox="0 0 50 50" aria-hidden="true">${scrollCorner()}</svg>`).join('')}`;

/* magnolia */
function magnolia(cx,cy,s,a){let p='';[[-.9,1.1,'#e9c6bd'],[.9,1.1,'#e9c6bd'],[-.45,1.25,'#f3dcd5'],[.45,1.25,'#f3dcd5'],[0,1.35,'#f8e9e4']].forEach(([da,k,c])=>{p+=`<path d="${leaf(cx,cy,s*k,a-Math.PI/2+da,.42)}" fill="${c}" stroke="#c79b90" stroke-width=".2"/>`});
 return p+`<path d="${leaf(cx,cy,s*.4,a-Math.PI/2,.5)}" fill="#c7a56b"/>`}
const branch=(sc)=>`<g filter="url(#watercolour)"><path d="M-4 ${30*sc}C20 ${26*sc} 40 ${16*sc} 62 ${12*sc}S96 ${4*sc} 106 ${2*sc}" stroke="#5a4636" stroke-width="1.2" fill="none"/><path d="M34 ${20*sc}C38 ${26*sc} 42 ${30*sc} 46 ${32*sc}" stroke="#5a4636" stroke-width=".7" fill="none"/>
 <path d="${leaf(20,27*sc,12,.55,.3)}" fill="#6e7d5e" fill-opacity=".85"/><path d="${leaf(56,13*sc,11,-2.4,.3)}" fill="#6e7d5e" fill-opacity=".75"/><path d="${leaf(80,7*sc,10,.6,.3)}" fill="#6e7d5e" fill-opacity=".8"/>
 ${magnolia(34,19*sc,11,-.3)}${magnolia(70,9*sc,9,.4)}${magnolia(47,33*sc,7,.9)}<ellipse cx="92" cy="${3*sc}" rx="2.4" ry="4" transform="rotate(50 92 ${3*sc})" fill="#e9c6bd"/></g>`;

/* gold mosaic band round an arch */
function mosaicArch(i0,rows){let s='';const cx=50,cy=50;for(let r=0;r<rows;r++){const R=46-i0-r*2.3;
  for(let k=0;k<=Math.round(R*1.6);k++){const a=Math.PI+k/Math.round(R*1.6)*Math.PI,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;s+=`<rect x="${f2(x-.95)}" y="${f2(y-.95)}" width="1.8" height="1.8" transform="rotate(${f2(a*57.3+90+(rnd(k+r*99)-.5)*12)} ${f2(x)} ${f2(y)})" fill="${['#d8b45c','#f0d58c','#b08a3a','#e8c770','#8f6f2e'][Math.floor(rnd(k*3+r)*5)]}"/>`}
  for(let y=cy;y<138;y+=2.3){[cx-R,cx+R].forEach((x,j)=>s+=`<rect x="${f2(x-.95)}" y="${f2(y-.95)}" width="1.8" height="1.8" fill="${['#d8b45c','#f0d58c','#b08a3a','#e8c770','#8f6f2e'][Math.floor(rnd(y*7+j+r*5)*5)]}"/>`)}}return s}

/* a paper crane outline */
const crane=`<g fill="none" stroke="#222" stroke-width=".35" stroke-linejoin="round"><path d="M10 22L22 16L30 4L28 18L38 20L30 22L22 28Z"/><path d="M22 16L28 18L22 28M30 22L36 14L40 13"/><path d="M10 22L4 14L2 15"/></g>`;

/* mehndi lacework for a corner */
function mehndi(){let s='<g fill="none" stroke="#7a3e1d" stroke-width=".45" stroke-linecap="round">';
 for(let i=0;i<5;i++){const r=8+i*4;s+=`<path d="M${r} 0A${r} ${r} 0 0 1 0 ${r}"/>`}
 for(let i=0;i<9;i++){const a=i/8*Math.PI/2,x=Math.cos(a)*28,y=Math.sin(a)*28;s+=`<path d="M${f2(x)} ${f2(y)}q${f2(Math.cos(a)*4-Math.sin(a)*2.5)} ${f2(Math.sin(a)*4+Math.cos(a)*2.5)} ${f2(Math.cos(a)*7)} ${f2(Math.sin(a)*7)}q${f2(-Math.cos(a)*3+Math.sin(a)*2.5)} ${f2(-Math.sin(a)*3-Math.cos(a)*2.5)} ${f2(-Math.cos(a)*7)} ${f2(-Math.sin(a)*7)}"/>`}
 s+=`<path d="M38 10c6-6 14-2 12 5s-11 8-15 3c3 1 7 0 7-4s-4-5-6-3"/><path d="M10 38c-6 6-2 14 5 12s8-11 3-15c1 3 0 7-4 7s-5-4-3-6"/><path d="${leaf(6,6,10,.78,.4)}"/></g><g fill="#7a3e1d">`;
 for(let i=0;i<14;i++){const a=i/13*Math.PI/2;s+=`<circle cx="${f2(Math.cos(a)*36)}" cy="${f2(Math.sin(a)*36)}" r=".6"/>`}
 return s+'<circle cx="44" cy="14" r="1"/><circle cx="14" cy="44" r="1"/></g>'}
const henna=['tl','tr','bl','br'].map(c=>`<svg class="hn ${c}" viewBox="0 0 54 54" aria-hidden="true">${mehndi()}</svg>`).join('');

/* a fern frond */
function fern(x0,y0,len,ang,seed,col){let s=`<path d="M${x0} ${y0}`,lv='',x=x0,y=y0,a=ang;const n=16;
 for(let i=1;i<=n;i++){a+=.025*(rnd(seed+i)-.3);const st=len/n,nx=x+Math.cos(a)*st,ny=y+Math.sin(a)*st;s+=`L${f2(nx)} ${f2(ny)}`;const l=len*.2*Math.sin(Math.PI*(1-i/(n+1))*.95+.1);
  [1,-1].forEach(sg=>{lv+=`<path d="${leaf(nx,ny,l,a+sg*1.15,.22)}" fill="${col}" fill-opacity="${(.6+rnd(seed+i*sg)*.3).toFixed(2)}"/>`});x=nx;y=ny}
 return s+`" fill="none" stroke="${col}" stroke-width=".4"/>${lv}`}

const ring=d=>`<div class="mono"><span>${esc(d.m1)}</span><span>${esc(d.m2)}</span></div>`;

/* 36 · Cypress Garden: a tall ivory arch, a row of cypress trees and a reflecting pool */
D['std-cypress']={name:'Cypress Garden',sub:'paper-ivory36',cut:'cut-tallarch',sur:'#d9d4c6',
 html:d=>`<svg class="cy" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M8 140V40A42 36 0 0 1 92 40V140" fill="none" stroke="url(#g-gold)" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg><svg class="row" viewBox="0 0 100 46" aria-hidden="true">${cypressRow(36,1)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-cypress']={cal:'brush',f:'amiri',ink:'#26352b',acc:'#2f4a3a',fin:'',mk:'gold',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,
 deco:k=>`<svg class="cy" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M8 140V40A42 36 0 0 1 92 40V140" fill="none" stroke="url(#g-gold)" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg><svg class="row s" viewBox="0 0 100 46" aria-hidden="true">${cypressRow(44,0)}</svg>`};

/* 37 · Iznik Tulip: white stock edged top and bottom with Iznik tulips and carnations in cobalt, tomato red and turquoise */
D['std-tulip']={name:'Iznik Tulip',sub:'paper-white37',cut:'',sur:'#e8e2d8',
 html:d=>`<svg class="iz" viewBox="0 0 100 140" aria-hidden="true">${iznikBand(16,0)}${iznikBand(124,1)}</svg>
 ${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-tulip']={cal:'dot',f:'amiri',ink:'#1b2a55',acc:'#c0392b',fin:'',pd:"'Libre Caslon Display',serif",ps:"'Allura',cursive",scr:1,
 deco:k=>`<svg class="iz" viewBox="0 0 100 140" aria-hidden="true">${k%2?iznikBand(124,1):iznikBand(16,0)}</svg>`};

/* 38 · Crystal Chandelier: a champagne arch with a crystal chandelier hanging in gold line */
D['std-chandelier']={name:'Crystal Chandelier',sub:'paper-champagne',cut:'cut-arch38',sur:'#2d2723',
 html:d=>`<svg class="ch" viewBox="0 0 100 60" aria-hidden="true">${chandelier(50,4,8)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-chandelier']={cal:'foil',f:'ruqaa',ink:'#3b2f22',acc:'#8a6a35',fin:'',mk:'gold',pd:"'Bodoni Moda',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:k=>`<svg class="ch s" viewBox="0 0 100 50" aria-hidden="true">${chandelier(50,3,6.6)}</svg>`};

/* 39 · Sand Dune Gradient: dune-gradient stock with layered dunes along the bottom */
D['std-sand']={name:'Sand Dune Gradient',sub:'paper-dune',cut:'',sur:'#efe7dc',
 html:d=>`<svg class="du" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${duneFill(0)}<circle cx="80" cy="14" r="6" fill="#fff6e8" fill-opacity=".7"/></svg>
 <p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)}</p><p class="yr">${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-sand']={cal:'ring',f:'kufi',ink:'#4a2c18',acc:'#7d4a28',fin:'',pd:"'Italiana',serif",ps:"'Italianno',cursive",scr:1,up:1,
 deco:k=>`<svg class="du s" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${duneFill(14+k%3*3)}</svg>`};

/* 40 · Silver Filigree: dove-grey stock framed in silver filigree with scroll corners */
D['std-filigree']={name:'Silver Filigree',sub:'paper-dove',cut:'',sur:'#2f3033',
 html:d=>`${filFrame()}${ring(d)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-filigree']={cal:'ring',f:'amiri',ink:'#2e2f33',acc:'#5d6068',fin:'',pd:"'Cinzel',serif",ps:"'Parisienne',cursive",scr:1,up:1,deco:filFrame()};

/* 41 · Magnolia Blossom: deckled warm white with a magnolia branch painted across the top */
D['std-magnolia']={name:'Magnolia Blossom',sub:'paper-warmwhite',cut:'deckle',sur:'#d8cfc4',
 html:d=>`<svg class="mg" viewBox="0 0 100 46" aria-hidden="true">${branch(1)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-magnolia']={cal:'heart',f:'amiri',ink:'#3e3530',acc:'#a8675a',fin:'',pd:"'Playfair Display',serif",ps:"'Pinyon Script',cursive",scr:1,
 deco:k=>`<svg class="mg s${k%2}" viewBox="0 0 100 46" aria-hidden="true">${branch(.8)}</svg>`};

/* 42 · Byzantine Mosaic: a charcoal arch with a band of gold tesserae round it */
D['std-mosaic']={name:'Byzantine Mosaic',sub:'paper-charcoal',cut:'cut-arch42',sur:'#c9bfae',
 html:d=>`<svg class="mo" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${mosaicArch(0,3)}</svg>
 ${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-mosaic']={cal:'foil',f:'ruqaa',ink:'#f1e8d6',acc:'#d8b45c',fin:'foil-gold',mk:'gold',pd:"'Cinzel Decorative',serif",ps:"'Cormorant Garamond',serif",up:1,
 deco:`<svg class="mo" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${mosaicArch(0,2)}</svg>`};

/* 43 · Folded Origami: crisp white with one corner folded over to show sage, and a paper crane in outline */
D['std-origami']={name:'Folded Origami',sub:'paper-crisp',cut:'cut-fold',sur:'#c9ccc7',
 html:d=>`<div class="fold"></div><svg class="cr" viewBox="0 0 42 30" aria-hidden="true">${crane}</svg>
 <p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="sd">${two(d.D)} / ${two(d.M)} / ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-origami']={cal:'stamp',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#222222',acc:'#5f7a5f',fin:'',pd:"'Josefin Sans',sans-serif",ps:"'Allura',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,
 deco:k=>`<div class="fold"></div>${k===5?`<svg class="cr s" viewBox="0 0 42 30" aria-hidden="true">${crane}</svg>`:''}`};

/* 44 · Henna Mehndi: henna-toned paper with rounded corners and mehndi lacework in every corner */
D['std-henna']={name:'Henna Mehndi',sub:'paper-henna',cut:'cut-round44',sur:'#e9dfcf',
 html:d=>`${henna}<div class="hb"></div>${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-henna']={cal:'brush',f:'amiri',ink:'#4a2512',acc:'#7a3e1d',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Great Vibes',cursive",scr:1,deco:henna};

/* 45 · Pressed Fern: cream cotton with pressed fern fronds under a glassine strip */
const fernStrip=(s)=>`<svg class="fn" viewBox="0 0 30 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${fern(16,138,120,-1.62,s,'#3f5a35')}${fern(10,140,70,-1.35,s+9,'#5d7a4f')}</svg><div class="glassine"></div>`;
D['std-fern']={name:'Pressed Fern',sub:'paper-cream45',cut:'',sur:'#c8c4b6',
 html:d=>`${fernStrip(2)}<div class="txt">${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)}.${two(d.M)}.${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`};
AT['std-fern']={cal:'dot',f:'amiri',ink:'#2a2a24',acc:'#3f5a35',fin:'',pd:"'EB Garamond',serif",ps:"'Mrs Saint Delafield',cursive",scr:1,deco:k=>fernStrip(20+k*3)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
