/* Save the Date · batch 2 (templates 26-35). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b02.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};

/* small drawings */
/* a pomegranate: round fruit with a crown, a highlight and a leaf */
function pomegranate(cx,cy,r,rot,seed){const c=`<g transform="rotate(${rot} ${cx} ${cy})">
 <path d="M${cx-r*.28} ${cy-r*.9}l${r*.08} ${-r*.36}l${r*.12} ${r*.2}l${r*.08} ${-r*.3}l${r*.08} ${r*.3}l${r*.12} ${-r*.2}l${r*.08} ${r*.36}z" fill="#5e1520"/>
 <circle cx="${cx}" cy="${cy}" r="${r}" fill="#7a1f2b"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pmg)"/>
 <ellipse cx="${cx-r*.36}" cy="${cy-r*.34}" rx="${r*.22}" ry="${r*.13}" fill="#f1c4b4" fill-opacity=".45" transform="rotate(-35 ${cx-r*.36} ${cy-r*.34})"/></g>`;return c}
function halfPom(cx,cy,r){let s='';for(let i=0;i<38;i++){const a=rnd(i+3)*Math.PI*2,d=Math.sqrt(rnd(i+11))*r*.74;s+=`<ellipse cx="${(cx+Math.cos(a)*d).toFixed(2)}" cy="${(cy+Math.sin(a)*d).toFixed(2)}" rx="${(r*.085).toFixed(2)}" ry="${(r*.11).toFixed(2)}" transform="rotate(${(a*57).toFixed(0)} ${(cx+Math.cos(a)*d).toFixed(2)} ${(cy+Math.sin(a)*d).toFixed(2)})" fill="${i%3?'#b3263a':'#d4475a'}"/>`}
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#7a1f2b"/><circle cx="${cx}" cy="${cy}" r="${r*.88}" fill="#f2d9c8"/>${s}`}
const pomLeaf=(x,y,l,a)=>`<path d="${leaf(x,y,l,a,.3)}" fill="#4f6b3f" fill-opacity=".85"/><path d="M${x} ${y}l${(Math.cos(a)*l*.9).toFixed(2)} ${(Math.sin(a)*l*.9).toFixed(2)}" stroke="#3b5230" stroke-width=".3"/>`;
const PMG='<defs><radialGradient id="pmg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#c2414f" stop-opacity=".7"/><stop offset=".6" stop-color="#7a1f2b" stop-opacity="0"/><stop offset="1" stop-color="#3d0b14" stop-opacity=".6"/></radialGradient></defs>';
const pomCluster=`<svg class="pom" viewBox="0 0 60 60" aria-hidden="true">${PMG}<path d="M60 4C46 8 38 14 30 24" stroke="#4f6b3f" stroke-width=".8" fill="none"/>${pomLeaf(44,9,12,2.6)}${pomLeaf(36,16,11,1.3)}${pomLeaf(50,7,10,-.4)}${pomLeaf(30,24,10,2.2)}${pomegranate(42,26,9,12)}${pomegranate(26,34,7,-18)}${pomegranate(54,20,6,30)}</svg>`;

/* a palm silhouette */
function palm(x,y,h,lean,col){const tx=x+lean,ty=y-h;let f='';for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.5,l=h*.42,ex=tx+Math.cos(a)*l*1.1,ey=ty+Math.sin(a)*l*.55+l*.25;
 f+=`<path d="M${tx} ${ty}Q${(tx+Math.cos(a)*l*.6).toFixed(2)} ${(ty+Math.sin(a)*l*.6-l*.15).toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}Q${(tx+Math.cos(a)*l*.55).toFixed(2)} ${(ty+Math.sin(a)*l*.4).toFixed(2)} ${tx} ${ty}" fill="${col}"/>`}
 return `<path d="M${x-.7} ${y}Q${x+lean*.2} ${y-h*.5} ${tx} ${ty}L${tx+.5} ${ty}Q${x+lean*.2+1} ${y-h*.5} ${x+.7} ${y}Z" fill="${col}"/>${f}`}
const dunes=(y0,col)=>`<path d="M-2 ${y0}Q20 ${y0-6} 42 ${y0-1}T86 ${y0-3}T104 ${y0-2}" fill="none" stroke="${col}" stroke-width=".5"/><path d="M-2 ${y0+4}Q26 ${y0-1} 50 ${y0+3}T104 ${y0+1}" fill="none" stroke="${col}" stroke-width=".4" stroke-opacity=".7"/><path d="M-2 ${y0+8}Q30 ${y0+4} 60 ${y0+7}T104 ${y0+6}" fill="none" stroke="${col}" stroke-width=".3" stroke-opacity=".5"/>`;
const oasisArt=(y,s=1)=>`<svg class="oas" viewBox="0 0 100 40" aria-hidden="true">${dunes(26,'#5a3b22')}<g transform="translate(50 30) scale(${s}) translate(-50 -30)">${palm(30,30,22,-4,'#3f5d3a')}${palm(37,30,16,3,'#3f5d3a')}${palm(70,30,19,5,'#3f5d3a')}</g><ellipse cx="50" cy="31" rx="18" ry="1.6" fill="#7d9a94" fill-opacity=".5"/></svg>`;

/* a strand of pearls hanging in a swag */
function pearls(x0,x1,y,sag,n,r){let s='<defs><radialGradient id="prl" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#f4efe9"/><stop offset=".7" stop-color="#d9cfc8"/><stop offset=".88" stop-color="#e9d6d2"/><stop offset="1" stop-color="#a89c96"/></radialGradient></defs>';
 for(let i=0;i<n;i++){const t=i/(n-1),x=x0+(x1-x0)*t,yy=y+sag*4*t*(1-t);s+=`<circle cx="${x.toFixed(2)}" cy="${(yy+r*.25).toFixed(2)}" r="${r}" fill="rgba(40,30,30,.14)"/><circle cx="${x.toFixed(2)}" cy="${yy.toFixed(2)}" r="${r}" fill="url(#prl)"/>`}return s}

/* a peacock feather eye in gold */
function featherEye(cx,cy,s){let b='';for(let i=0;i<34;i++){const a=-Math.PI/2+(i-16.5)*.17,l=s*(1.5+rnd(i)*.25);b+=`<path d="M${cx} ${cy+s*.3}Q${(cx+Math.cos(a)*l*.5).toFixed(2)} ${(cy+Math.sin(a)*l*.5).toFixed(2)} ${(cx+Math.cos(a)*l).toFixed(2)} ${(cy+Math.sin(a)*l*.9).toFixed(2)}"/>`}
 return `<g fill="none" stroke="url(#g-gold)" stroke-width=".22">${b}</g><path d="M${cx} ${cy+s*1.6}V${cy+s*.4}" stroke="url(#g-gold)" stroke-width=".6"/>
 <ellipse cx="${cx}" cy="${cy}" rx="${s*.62}" ry="${s*.8}" fill="url(#g-gold)"/><ellipse cx="${cx}" cy="${cy+s*.06}" rx="${s*.48}" ry="${s*.6}" fill="#1f7a72"/><ellipse cx="${cx}" cy="${cy+s*.12}" rx="${s*.32}" ry="${s*.4}" fill="url(#g-gold)"/><ellipse cx="${cx}" cy="${cy+s*.16}" rx="${s*.2}" ry="${s*.26}" fill="#0c2a4a"/>`}
const ogee=i=>{const l=i,r=100-i,t=1+i*1.4;return `M${l} 140V46Q${l} ${24+i*.6} ${26+i*.5} ${18+i*.9}Q42 ${14+i*.9} 50 ${t}Q58 ${14+i*.9} ${74-i*.5} ${18+i*.9}Q${r} ${24+i*.6} ${r} 46V140`};

/* a field of small stars and a crescent */
function starField(n,seed,y0,y1){let s='';for(let i=0;i<n;i++){const x=4+rnd(seed+i)*92,y=y0+rnd(seed+i*7)*(y1-y0),r=.35+rnd(seed+i*3)*.9;
 s+=rnd(seed+i*5)>.82?`<path d="${star8(x,y,r*1.7,.35)}"/>`:`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(r*.45).toFixed(2)}"/>`}return s}
const crescent=(x,y,r)=>`<path d="M${x} ${y-r}A${r} ${r} 0 1 0 ${x} ${y+r}A${r*1.25} ${r*1.25} 0 0 1 ${x} ${y-r}Z"/>`;

/* terrazzo chips */
const CHIPS=['#c4704f','#8fa38a','#d6a443','#2c2c2c','#e2b9a4'];
function chips(n,seed,avoid){let s='';for(let i=0;i<n;i++){const x=rnd(seed+i)*100,y=rnd(seed+i*13)*140;if(avoid&&x>14&&x<86&&y>avoid[0]&&y<avoid[1])continue;
 const r=.7+rnd(seed+i*3)*2.4,k=3+Math.floor(rnd(seed+i*5)*3);let p='';for(let j=0;j<k;j++){const a=j/k*Math.PI*2+rnd(seed+i+j),rr=r*(.6+rnd(seed+i*j+2)*.5);p+=(j?'L':'M')+(x+Math.cos(a)*rr).toFixed(2)+' '+(y+Math.sin(a)*rr).toFixed(2)}
 s+=`<path d="${p}Z" fill="${CHIPS[i%5]}" fill-opacity="${i%5===3?.55:.85}"/>`}return s}

/* a ragged gold-leaf border and loose flakes */
function goldEdge(seed,w){const jag=(a,b,f)=>{let p='';for(let i=0;i<=24;i++){const t=i/24;p+=f(t,w*(.45+rnd(seed+i+a*31)*.9))}return p};
 const inner=`M${w} ${w}`+jag(1,0,(t,d)=>`L${(t*100).toFixed(2)} ${d.toFixed(2)}`)+jag(2,0,(t,d)=>`L${(100-d).toFixed(2)} ${(t*140).toFixed(2)}`)+jag(3,0,(t,d)=>`L${(100-t*100).toFixed(2)} ${(140-d).toFixed(2)}`)+jag(4,0,(t,d)=>`L${d.toFixed(2)} ${(140-t*140).toFixed(2)}`)+'Z';
 let fl='';for(let i=0;i<46;i++){const side=i%4,t=rnd(seed+i*9),o=w*(1.2+rnd(seed+i*5)*2.4),x=side===0?t*100:side===1?100-o:side===2?t*100:o,y=side===0?o:side===1?t*140:side===2?140-o:t*140,r=.25+rnd(seed+i*2)*.9;
  fl+=`<path d="M${x.toFixed(2)} ${(y-r).toFixed(2)}L${(x+r*.9).toFixed(2)} ${(y+r*.2).toFixed(2)}L${(x+r*.2).toFixed(2)} ${(y+r).toFixed(2)}L${(x-r).toFixed(2)} ${(y+r*.3).toFixed(2)}Z"/>`}
 return `<path d="M-2 -2H102V142H-2Z${inner}" fill-rule="evenodd" fill="url(#g-gold)"/><g fill="url(#g-gold)">${fl}</g>`}

/* lotus flowers and lily pads, painted */
function lotus(cx,cy,s){let p='';[[-1.35,.8],[-1.05,.95],[-.75,1.05],[-1.57,1.1],[-2.39,1.05],[-2.09,.95],[-1.79,.8]].forEach(([a,k],i)=>{p+=`<path d="${leaf(cx,cy,s*k,a,.36)}" fill="${i%2?'#e6a7ae':'#d98f9a'}" fill-opacity=".85" stroke="#b86a77" stroke-width=".2"/>`});
 return p+`<ellipse cx="${cx}" cy="${cy}" rx="${s*.42}" ry="${s*.12}" fill="#c9a24a" fill-opacity=".7"/>`}
const pad=(cx,cy,r,a)=>`<path d="M${cx} ${cy}L${(cx+Math.cos(a)*r).toFixed(2)} ${(cy+Math.sin(a)*r*.42).toFixed(2)}A${r} ${r*.42} 0 1 1 ${(cx+Math.cos(a+.5)*r).toFixed(2)} ${(cy+Math.sin(a+.5)*r*.42).toFixed(2)}Z" fill="#6f9a7c" fill-opacity=".7"/>`;
const pond=(seed,big)=>`<g filter="url(#watercolour)">${pad(22,128,big?16:12,-.3)}${pad(80,132,big?13:10,3.4)}${pad(56,138,9,1.2)}${lotus(26,124,big?13:10)}${big?lotus(78,129,9):''}</g><g stroke="#6f9a7c" stroke-width=".35" fill="none" opacity=".6"><path d="M4 ${118-seed}q10 -2 20 0"/><path d="M70 ${116+seed}q10 -2 22 0"/></g>`;

/* brass plate: engraved border with corner screws */
const screw=(x,y,a)=>`<g transform="rotate(${a} ${x} ${y})"><circle cx="${x}" cy="${y}" r="2.6" fill="url(#scr)"/><circle cx="${x}" cy="${y}" r="2.6" fill="none" stroke="rgba(40,30,10,.55)" stroke-width=".3"/><path d="M${x-2} ${y}h4" stroke="#3a2c12" stroke-width=".6"/><path d="M${x-2} ${y+.4}h4" stroke="rgba(255,240,200,.45)" stroke-width=".25"/></g>`;
const brass=`<svg class="eng" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="scr" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2dfa8"/><stop offset=".55" stop-color="#a88a4c"/><stop offset="1" stop-color="#5b4520"/></radialGradient></defs>
 <g fill="none" vector-effect="non-scaling-stroke"><path d="M12 9H88Q88 12 91 12V128Q88 128 88 131H12Q12 128 9 128V12Q12 12 12 9Z" stroke="#2b2213" stroke-width=".7" vector-effect="non-scaling-stroke"/><path d="M12 9.5H88" stroke="rgba(255,240,200,.5)" stroke-width=".3" transform="translate(0 .45)" vector-effect="non-scaling-stroke"/>
 <rect x="13.5" y="14" width="73" height="112" stroke="#2b2213" stroke-width=".35" vector-effect="non-scaling-stroke"/></g>
 ${screw(5.5,5,20)}${screw(94.5,5,-35)}${screw(5.5,135,60)}${screw(94.5,135,5)}</svg>`;

const tag=d=>`<div class="mono"><span>${esc(d.m1)}</span><i></i><span>${esc(d.m2)}</span></div>`;

/* 26 · Pomegranate Grove: cream cotton, rounded corners, painted pomegranates in a corner, the text set to the left */
D['std-pomegranate']={name:'Pomegranate Grove',sub:'paper-pom-cream',cut:'cut-round',sur:'#e8ded2',
 html:d=>`${pomCluster}<svg class="half" viewBox="0 0 40 40" aria-hidden="true">${halfPom(20,20,15)}${pomLeaf(30,8,10,-.6)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><div class="rule"></div>
 <p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-pomegranate']={cal:'heart',f:'amiri',ink:'#3a1418',acc:'#7a1f2b',fin:'',pd:"'Playfair Display',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:k=>k%2?`<svg class="half s" viewBox="0 0 40 40" aria-hidden="true">${halfPom(20,20,15)}${pomLeaf(30,8,10,-.6)}</svg>`:`<svg class="pom s" viewBox="0 0 60 60" aria-hidden="true">${PMG}${pomLeaf(44,9,12,2.6)}${pomLeaf(50,7,10,-.4)}${pomegranate(42,26,9,12)}${pomegranate(54,20,6,30)}</svg>`};

/* 27 · Desert Oasis: sand stock cut as an arch with a stepped base, palms over the dunes */
D['std-oasis']={name:'Desert Oasis',sub:'paper-sand',cut:'cut-steparch',sur:'#d8c4a2',
 html:d=>`<svg class="aline" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M10 126V47A40 40 0 0 1 90 47V126Z" fill="none" stroke="#5a3b22" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg>
 <div class="sun"></div>${oasisArt()}${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1>
 <p class="dt">${two(d.D)} · ${esc(d.mon)} · ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-oasis']={cal:'brush',f:'ruqaa',ink:'#3d2814',acc:'#7a5330',fin:'',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,
 deco:k=>`<svg class="aline" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M10 126V47A40 40 0 0 1 90 47V126Z" fill="none" stroke="#5a3b22" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg><svg class="dn" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">${dunes(8+k%3,'#5a3b22')}</svg>`};

/* 28 · Pearl Shimmer: pearlescent pill with a strand of pearls across the top */
D['std-pearl']={name:'Pearl Shimmer',sub:'paper-pearl',cut:'cut-pill2',sur:'#2c2b30',
 html:d=>`<svg class="prl" viewBox="0 0 100 40" aria-hidden="true">${pearls(8,92,6,22,25,2.1)}${pearls(20,80,4,10,15,1.4)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>and</span>${esc(d.b)}</h1><p class="dt"><b>${two(d.D)}</b><i></i><b>${two(d.M)}</b><i></i><b>${String(d.Y).slice(2)}</b></p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-pearl']={cal:'ring',f:'amiri',ink:'#3a3a40',acc:'#a07a72',fin:'',pd:"'Bodoni Moda',serif",ps:"'Parisienne',cursive",scr:1,
 deco:k=>`<svg class="prl" viewBox="0 0 100 40" aria-hidden="true">${pearls(14,86,5,14+k%2*4,19,1.7)}</svg>`};

/* 29 · Peacock Teal: an ogee-arch die-cut in teal with a gold peacock-feather eye at the point */
D['std-tealpeacock']={name:'Peacock Teal',sub:'paper-teal',cut:'cut-ogee',sur:'#cdbf9f',
 html:d=>`<svg class="og" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="${ogee(5)}" fill="none" stroke="url(#g-gold)" stroke-width=".7"/><path d="${ogee(7.5)}" fill="none" stroke="url(#g-gold)" stroke-width=".3"/></svg>
 <svg class="fe" viewBox="0 0 40 40" aria-hidden="true">${featherEye(20,22,9)}</svg>
 ${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-tealpeacock']={cal:'foil',f:'ruqaa',ink:'#f1e6cf',acc:'#d9c28c',fin:'foil-gold',mk:'gold',pd:"'Cinzel Decorative',serif",ps:"'Great Vibes',cursive",scr:1,up:1,
 deco:`<svg class="og" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="${ogee(5)}" fill="none" stroke="url(#g-gold)" stroke-width=".7"/></svg><svg class="fe s" viewBox="0 0 40 40" aria-hidden="true">${featherEye(20,22,9)}</svg>`};

/* 30 · Natural Linen Belly Band: linen stock wrapped in a linen band with a printed monogram tag */
D['std-linenbelly']={name:'Natural Linen Belly Band',sub:'paper-linen-natural',cut:'',sur:'#f1ede6',
 html:d=>`<div class="band"></div>${tag(d)}
 <div class="top">${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1></div>
 <div class="bot"><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`};
AT['std-linenbelly']={cal:'stamp',f:'amiri',ink:'#2f2a24',acc:'#6e604c',fin:'',pd:"'EB Garamond',serif",ps:"'Italianno',cursive",scr:1,
 deco:k=>k===0||k===5?'<div class="band s"></div>':''};

/* 31 · Midnight Stars: a midnight-navy arch with a silver-foil star field and a crescent */
D['std-midnightstars']={name:'Midnight Stars',sub:'paper-midnight',cut:'cut-arch2',sur:'#bfc6d1',
 html:d=>`<svg class="sky" viewBox="0 0 100 140" aria-hidden="true"><g fill="url(#g-silver)">${starField(70,4,4,58)}${starField(12,90,130,138)}${crescent(50,17,6)}</g></svg>
 <div class="ring r1"></div>${bis(d)}<p class="sd foil-silver">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-silver">&amp;</span>${esc(d.b)}</h1>
 <p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-midnightstars']={cal:'foil',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#eef0f4',acc:'#bfc6d1',fin:'foil-silver',mk:'cream',pd:"'Cormorant Garamond',serif",ps:"'Allura',cursive",scr:1,
 deco:k=>`<svg class="sky" viewBox="0 0 100 140" aria-hidden="true"><g fill="url(#g-silver)">${starField(40,10+k*9,4,40)}${k%2?'':crescent(50,16,5)}${starField(10,60+k*5,130,138)}</g></svg>`};

/* 32 · Terrazzo: speckled white with terrazzo chips in terracotta, sage and ochre */
D['std-terrazzo']={name:'Terrazzo',sub:'paper-terrazzo',cut:'cut-soft',sur:'#d7d1c8',
 html:d=>`<svg class="tz" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${chips(160,7,[30,118])}</svg>
 <div class="slab"><p class="k">save the date</p><p class="sd">${two(d.D)}.${two(d.M)}.${String(d.Y).slice(2)}</p><h1 class="nm">${esc(d.g)} <span>&amp;</span> ${esc(d.b)}</h1><p class="vn">${place(d)}</p>${note(d)}</div>`};
AT['std-terrazzo']={cal:'dot',f:'kufi',ink:'#2c2c2c',acc:'#b5603f',fin:'',pd:"'Josefin Sans',sans-serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,
 deco:k=>`<svg class="tz" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${chips(110,30+k*17,[12,128])}</svg>`};

/* 33 · Gold Leaf Edges: heavy black cotton with hand-gilded ragged edges and loose flakes */
D['std-goldleaf']={name:'Gold Leaf Edges',sub:'paper-black-cotton',cut:'',sur:'#e6ddd0',
 html:d=>`<svg class="gl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${goldEdge(3,2.6)}</svg>
 ${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><div class="leaf"></div>
 <p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-goldleaf']={cal:'foil',f:'amiri',ink:'#f3ead6',acc:'#d3b66f',fin:'foil-gold',mk:'gold',pd:"'Playfair Display',serif",ps:"'Pinyon Script',cursive",scr:1,
 deco:k=>`<svg class="gl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${goldEdge(10+k*7,2.2)}</svg>`};

/* 34 · Lotus Pond: pale aqua with a scalloped top edge, painted lotus flowers and lily pads */
D['std-lotus']={name:'Lotus Pond',sub:'paper-aqua',cut:'cut-scallop',sur:'#f1ece4',
 html:d=>`<svg class="pond" viewBox="0 0 100 140" aria-hidden="true">${pond(0,1)}</svg>
 ${bis(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-lotus']={cal:'heart',f:'amiri',ink:'#234040',acc:'#a34e64',fin:'',pd:"'Gilda Display',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:k=>`<svg class="pond" viewBox="0 0 100 140" aria-hidden="true">${pond(k,0)}</svg>`};

/* 35 · Brass Plate Engraving: brushed brass stock, a bevelled edge, an engraved border and corner screws */
D['std-brass']={name:'Brass Plate Engraving',sub:'paper-brass',cut:'',sur:'#2a2622',
 html:d=>`<div class="bevel"></div>${brass}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><div class="rule"></div>
 <p class="dt">${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="wd">${esc(d.wd)}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-brass']={cal:'stamp',f:'kufi',ink:'#2b2213',acc:'#4a3a1c',fin:'',pd:"'Cinzel',serif",ps:"'Cormorant Garamond',serif",up:1,
 deco:'<div class="bevel"></div>'+brass};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
