/* Save the Date · batch 4 (templates 46-55). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b04.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);

/* small drawings */
/* a gold tassel hanging from a knotted cord */
function tassel(cx,top,s){let fr='';for(let i=0;i<13;i++){const x=cx-s*.55+i*s*1.1/12;fr+=`<path d="M${f2(x)} ${f2(top+s*2.2)}Q${f2(x+(i-6)*s*.012)} ${f2(top+s*3.4)} ${f2(x+(i-6)*s*.04)} ${f2(top+s*4.4+rnd(i+3)*s*.25)}"/>`}
 return `<g fill="none" stroke="url(#g-gold)" stroke-width=".45" stroke-linecap="round"><path d="M${cx} 0V${top}"/>${fr}</g>
 <g fill="url(#g-gold)"><circle cx="${cx}" cy="${top+s*.3}" r="${s*.32}"/><path d="M${cx-s*.35} ${top+s*.6}Q${cx} ${top+s*.45} ${cx+s*.35} ${top+s*.6}L${cx+s*.6} ${top+s*2.2}H${cx-s*.6}Z"/><rect x="${cx-s*.66}" y="${top+s*2}" width="${s*1.32}" height="${s*.36}" rx="${s*.1}"/></g>
 <path d="M${cx-s*.5} ${top+s*1.1}H${cx+s*.5}M${cx-s*.55} ${top+s*1.5}H${cx+s*.55}" stroke="#6a0f1e" stroke-opacity=".5" stroke-width=".25"/>`}
const rubyArch=`<svg class="ra" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M6 140V50A44 44 0 0 1 94 50V140" fill="none" stroke="url(#g-gold)" stroke-width="1.1" vector-effect="non-scaling-stroke"/><path d="M9 140V50A41 41 0 0 1 91 50V140" fill="none" stroke="url(#g-gold)" stroke-width=".4" vector-effect="non-scaling-stroke"/></svg>`;

/* lemons, leaves and orange blossom */
function lemon(x,y,s,a){return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${-s*1.15} 0Q${-s} ${-s*.78} 0 ${-s*.8}Q${s} ${-s*.78} ${s*1.15} 0Q${s} ${s*.78} 0 ${s*.8}Q${-s} ${s*.78} ${-s*1.15} 0Z" fill="#e9c44a"/><path d="M${-s*1.15} 0l${-s*.18} ${-s*.06}l${s*.1} ${s*.14}Z" fill="#d4a92e"/><path d="M${s*1.15} 0l${s*.16} ${s*.05}l${-s*.1} ${s*.12}Z" fill="#d4a92e"/><ellipse cx="${-s*.3}" cy="${-s*.34}" rx="${s*.42}" ry="${s*.14}" fill="#fff6c8" fill-opacity=".7"/><path d="M${-s*.9} ${s*.3}Q0 ${s*.9} ${s*.9} ${s*.3}" fill="none" stroke="#c99a26" stroke-opacity=".5" stroke-width="${s*.06}"/></g>`}
function blossom(x,y,s){let p='';for(let i=0;i<5;i++){const a=i*Math.PI*2/5-Math.PI/2;p+=`<path d="${leaf(x,y,s,a,.5)}" fill="#fffdf6" stroke="#c9c2ad" stroke-width=".18"/>`}
 return p+`<circle cx="${x}" cy="${y}" r="${f2(s*.22)}" fill="#e9c44a"/><circle cx="${x}" cy="${y}" r="${f2(s*.09)}" fill="#8a9a4a"/>`}
function citrusBranch(){const lv=[[14,10,9,.3],[22,6,8,-.6],[30,16,10,.9],[40,8,8,-.3],[48,15,7,.6],[8,22,8,1.3],[56,10,6,-.1]];
 return `<path d="M-4 4C10 8 24 10 36 12S54 12 62 9M24 10C24 18 26 24 30 28M12 7C10 14 10 20 12 24" fill="none" stroke="#5a4a32" stroke-width=".8" stroke-linecap="round"/>
 ${lv.map(([x,y,l,a],i)=>`<path d="${leaf(x,y,l,a,.32)}" fill="${i%2?'#5f7a3a':'#76924a'}"/><path d="M${x} ${y}l${f2(Math.cos(a)*l*.9)} ${f2(Math.sin(a)*l*.9)}" stroke="#4a6030" stroke-width=".2"/>`).join('')}
 ${lemon(30,32,4.6,20)}${lemon(13,27,4,-10)}${blossom(46,18,2.4)}${blossom(52,14,2)}${blossom(38,20,1.8)}${blossom(20,14,2)}<circle cx="58" cy="11" r="1.1" fill="#fffdf6" stroke="#c9c2ad" stroke-width=".18"/><circle cx="43" cy="12.4" r=".9" fill="#fffdf6" stroke="#c9c2ad" stroke-width=".18"/>`}

/* silver star border */
function starBorder(){let s='<g fill="url(#g-silver)">';const sx=[],sy=[];for(let x=12;x<=88;x+=6.33)sx.push(x);for(let y=12;y<=128;y+=6.44)sy.push(y);
 sx.forEach(x=>{s+=`<path d="${star8(x,7,1.6,.5)}"/><path d="${star8(x,133,1.6,.5)}"/>`});sy.forEach(y=>{s+=`<path d="${star8(7,y,1.6,.5)}"/><path d="${star8(93,y,1.6,.5)}"/>`});
 [[7,7],[93,7],[7,133],[93,133]].forEach(([x,y])=>{s+=`<path d="${star8(x,y,3.4,.55)}"/>`});
 return s+'</g><rect x="11" y="11" width="78" height="118" fill="none" stroke="url(#g-silver)" stroke-width=".35"/><rect x="12.4" y="12.4" width="75.2" height="115.2" fill="none" stroke="url(#g-silver)" stroke-width=".15"/>'}
const starFrame=`<svg class="sb" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${starBorder()}</svg>`;

/* a sheaf of wheat tied with ribbon */
function ear(x,y,a,len,seed){let g='',aw='';const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<7;i++){const t=i/7,px=x+c*len*t,py=y+s*len*t,sz=len*.13*(1-t*.35);
  [1,-1].forEach(sg=>{const ga=a+sg*.5,gx=px+Math.cos(ga)*sz*.45,gy=py+Math.sin(ga)*sz*.45;g+=`<ellipse cx="${f2(gx)}" cy="${f2(gy)}" rx="${f2(sz*.55)}" ry="${f2(sz*.28)}" transform="rotate(${f2(ga*57.3)} ${f2(gx)} ${f2(gy)})" fill="${rnd(seed+i*sg)>.5?'#c49a45':'#b0873a'}"/>`;
   aw+=`<path d="M${f2(gx)} ${f2(gy)}l${f2(Math.cos(a+sg*.22)*len*.4)} ${f2(Math.sin(a+sg*.22)*len*.4)}"/>`})}
 return `<g stroke="#b9934a" stroke-width=".12" fill="none">${aw}</g>${g}`}
function sheaf(cx,cy,s){let st='',ea='';for(let i=0;i<9;i++){const k=(i-4)/4,a=-Math.PI/2+k*.55,bx=cx+k*s*.25,by=cy+s*1.2,tx=cx+Math.cos(a)*s*1.7,ty=cy+Math.sin(a)*s*1.4;
  st+=`<path d="M${f2(bx)} ${f2(by)}Q${f2(cx+k*s*.05)} ${f2(cy)} ${f2(tx)} ${f2(ty)}"/>`;ea+=ear(tx,ty,a+k*.15,s*.9,i*7)}
 return `<g fill="none" stroke="#a88a4e" stroke-width=".35">${st}</g>${ea}<path d="M${cx-s*.3} ${cy+s*.05}Q${cx} ${cy+s*.22} ${cx+s*.3} ${cy+s*.05}" stroke="#8a2c2c" stroke-width="${f2(s*.16)}" fill="none"/>
 <path d="M${cx} ${cy+s*.12}C${cx-s*.5} ${cy-s*.3} ${cx-s*.7} ${cy+s*.3} ${cx} ${cy+s*.12}C${cx+s*.5} ${cy-s*.3} ${cx+s*.7} ${cy+s*.3} ${cx} ${cy+s*.12}" fill="#9b3434"/><path d="M${cx} ${cy+s*.12}l${-s*.35} ${s*.6}M${cx} ${cy+s*.12}l${s*.3} ${s*.62}" stroke="#9b3434" stroke-width="${f2(s*.1)}"/>`}

/* the instant photo: a dusk sky over dunes with a crescent */
const photo=`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${[[14,12],[30,22],[70,10],[86,24],[52,6],[8,34],[92,40],[40,14]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${.35+rnd(i)*.4}" fill="#fff" fill-opacity=".8"/>`).join('')}
 <path d="M74 26a9 9 0 1 0 6 15a7.4 7.4 0 1 1-6-15Z" fill="#fbf1d6"/><path d="M0 78Q22 64 46 74T100 70V100H0Z" fill="#5a3b4a"/><path d="M0 88Q30 76 60 86T100 84V100H0Z" fill="#3a2738"/></svg>`;
const tape=(c)=>`<i class="tp ${c||''}"></i>`;

/* a jaali lattice of interlocking circles filling the crown of an arch */
function jaali(){const cx=50,cy=56,R=40;let s='<g fill="none" stroke="url(#g-gold)" stroke-width=".3">';const st=5.4;
 for(let y=12;y<=58;y+=st)for(let x=10+((Math.round((y-12)/st))%2?st/2:0);x<=90;x+=st){const dd=Math.hypot(x-cx,(y-cy)*1);if(dd>R-4||y>cy-2)continue;s+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(st*.72)}"/>`}
 s+='</g><g fill="url(#g-gold)">';for(let y=12;y<=58;y+=st)for(let x=10+((Math.round((y-12)/st))%2?st/2:0);x<=90;x+=st){const dd=Math.hypot(x-cx,y-cy);if(dd>R-4||y>cy-2)continue;s+=`<path d="${star8(x,y,.9,.5)}"/>`}
 return s+`</g><path d="M${cx-R} ${cy}A${R} ${R} 0 0 1 ${cx+R} ${cy}Z" fill="none" stroke="url(#g-gold)" stroke-width=".9"/><path d="M${cx-R-2.4} ${cy}A${R+2.4} ${R+2.4} 0 0 1 ${cx+R+2.4} ${cy}" fill="none" stroke="url(#g-gold)" stroke-width=".3"/><path d="M${cx-R} ${cy}H${cx+R}" stroke="url(#g-gold)" stroke-width=".9"/>`}
const jaaliSvg=k=>`<svg class="jl${k?' s':''}" viewBox="0 0 100 60" aria-hidden="true">${jaali()}</svg>`;

/* phases of the moon */
function phase(cx,cy,r,p){/* p from 0 (new) to 1 (full) to 2 (new), lit side moves left to right */
 const w=Math.cos(Math.PI*(p<=1?p:2-p)),rx=f2(Math.abs(w)*r),waxing=p<=1;
 const outer=waxing?`M${cx} ${cy-r}A${r} ${r} 0 0 1 ${cx} ${cy+r}`:`M${cx} ${cy-r}A${r} ${r} 0 0 0 ${cx} ${cy+r}`;
 const inner=`A${rx} ${r} 0 0 ${(waxing?w>0:w<0)?1:0} ${cx} ${cy-r}Z`;
 return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f4ecd8" fill-opacity=".14" stroke="#f4ecd8" stroke-opacity=".35" stroke-width=".15"/><path d="${outer}${inner}" fill="url(#g-gold)"/>`}
const phases=(y,r)=>[.25,.5,.75,1,1.25,1.5,1.75].map((p,i)=>phase(14+i*12,y+Math.abs(i-3)*Math.abs(i-3)*1.3,r,p)).join('');
const moonSvg=k=>`<svg class="mn${k?' s':''}" viewBox="0 0 100 34" aria-hidden="true">${phases(8,3.6)}${[[6,26],[94,26],[50,28],[30,30],[70,30]].map(([x,y],i)=>`<path d="${star8(x,y,.9,.35)}" fill="#f4ecd8" fill-opacity="${.5+rnd(i)*.4}"/>`).join('')}</svg>`;

/* a wildflower meadow */
function meadow(seed,h){let g='',f='';for(let i=0;i<70;i++){const x=rnd(seed+i)*104-2,hh=h*(.35+rnd(seed+i*3)*.5),lean=(rnd(seed+i*5)-.5)*6;
  g+=`<path d="M${f2(x)} 60Q${f2(x+lean*.3)} ${f2(60-hh*.5)} ${f2(x+lean)} ${f2(60-hh)}" stroke="${rnd(seed+i*7)>.5?'#6f8a4f':'#8ea064'}" stroke-width="${f2(.3+rnd(i)*.25)}" fill="none"/>`}
 for(let i=0;i<26;i++){const x=4+rnd(seed+i*11)*92,y=60-h*(.45+rnd(seed+i*13)*.55),kind=i%4;
  f+=`<path d="M${f2(x)} 60Q${f2(x+1)} ${f2((60+y)/2)} ${f2(x)} ${f2(y)}" stroke="#5f7a45" stroke-width=".35" fill="none"/>`;
  if(kind===0){for(let j=0;j<6;j++)f+=`<ellipse cx="${f2(x+(j%2?.5:-.5))}" cy="${f2(y-j*.9)}" rx=".75" ry=".55" fill="${j%2?'#a68bc6':'#b9a1d6'}"/>`}
  else if(kind===1){for(let j=0;j<8;j++){const a=j*Math.PI/4;f+=`<path d="${leaf(x,y,1.6,a,.4)}" fill="#f2cf4a"/>`}f+=`<circle cx="${f2(x)}" cy="${f2(y)}" r=".55" fill="#b98a2a"/>`}
  else if(kind===2){f+=`<path d="M${f2(x-1.6)} ${f2(y-1.6)}Q${f2(x)} ${f2(y+2.4)} ${f2(x+1.6)} ${f2(y-1.6)}Q${f2(x)} ${f2(y-.4)} ${f2(x-1.6)} ${f2(y-1.6)}Z" fill="#e8765f"/><circle cx="${f2(x)}" cy="${f2(y-.6)}" r=".45" fill="#4a2a20"/>`}
  else {for(let j=0;j<5;j++){const a=j*Math.PI*2/5;f+=`<circle cx="${f2(x+Math.cos(a)*.8)}" cy="${f2(y+Math.sin(a)*.8)}" r=".6" fill="#fff8ec" stroke="#d8cfc0" stroke-width=".1"/>`}f+=`<circle cx="${f2(x)}" cy="${f2(y)}" r=".35" fill="#e2b84a"/>`}}
 return g+f}
const meadowSvg=(s,h,cls)=>`<svg class="wf ${cls||''}" viewBox="0 0 100 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${meadow(s,h)}</svg>`;

const block=d=>`<div class="mono blk"><span>${esc(d.m1)}</span><span>${esc(d.m2)}</span></div>`;

/* 46 · Ruby Velvet & Gold: a ruby velvet arch, a double gold-foil arch frame and a gold tassel hanging in the crown */
D['std-ruby']={name:'Ruby Velvet & Gold',sub:'paper-ruby',cut:'cut-arch46',sur:'#d6c8b6',
 html:d=>`${rubyArch}<svg class="ts" viewBox="0 0 20 40" aria-hidden="true">${tassel(10,9,5)}</svg>
 ${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};
AT['std-ruby']={cal:'foil',f:'ruqaa',ink:'#f6ead2',acc:'#e2c27c',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,
 deco:k=>`${rubyArch}${k===0||k===5?`<svg class="ts s" viewBox="0 0 20 40" aria-hidden="true">${tassel(10,9,5)}</svg>`:''}`};

/* 47 · Citrus Grove: white stock with a lemon branch and orange blossom across the top corner */
D['std-citrus']={name:'Citrus Grove',sub:'paper-white47',cut:'',sur:'#eae6dc',
 html:d=>`<svg class="ci" viewBox="0 0 64 40" aria-hidden="true">${citrusBranch()}</svg><svg class="ci b" viewBox="0 0 64 40" aria-hidden="true">${citrusBranch()}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-citrus']={cal:'dot',f:'amiri',ink:'#3a3a2a',acc:'#5f7a3a',fin:'',pd:"'DM Serif Display',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:k=>`<svg class="ci${k%2?' b':''}" viewBox="0 0 64 40" aria-hidden="true">${citrusBranch()}</svg>`};

/* 48 · Sapphire & Silver: deep sapphire stock in a border of silver eight-pointed stars */
D['std-sapphire']={name:'Sapphire & Silver',sub:'paper-sapphire',cut:'',sur:'#cfd5dd',
 html:d=>`${starFrame}<p class="k">save the date</p>${bis(d)}<h1 class="nm"><b class="foil-silver">${esc(d.g)}</b><span class="foil-silver">&amp;</span><b class="foil-silver">${esc(d.b)}</b></h1><p class="dt">${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="vn">${place(d)}</p>${mk('silver')}`};
AT['std-sapphire']={cal:'ring',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#eef1f6',acc:'#c3cad4',fin:'foil-silver',mk:'silver',pd:"'Bodoni Moda',serif",ps:"'Allura',cursive",scr:1,deco:starFrame};

/* 49 · Golden Wheat: oat stock with a sheaf of wheat tied in a red ribbon */
D['std-wheat']={name:'Golden Wheat',sub:'paper-oat',cut:'',sur:'#2f2a23',
 html:d=>`<svg class="wh" viewBox="0 0 40 40" aria-hidden="true">${sheaf(20,22,11)}</svg>
 ${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-wheat']={cal:'brush',f:'amiri',ink:'#3b301f',acc:'#9a7230',fin:'',pd:"'Playfair Display',serif",ps:"'Italianno',cursive",scr:1,
 deco:k=>`<svg class="wh s${k%2}" viewBox="0 0 40 40" aria-hidden="true">${sheaf(20,22,11)}</svg>`};

/* 50 · Instant Photo Frame: a white instant-photo frame, a dusk picture and the names written in marker on the strip */
D['std-polaroid']={name:'Instant Photo Frame',sub:'paper-photo',cut:'cut-photo',sur:'#d9d4cb',
 html:d=>`${tape()}<div class="ph">${photo}${d.bis?`<p class="bis" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>`:''}</div>
 <p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)}.${two(d.M)}.${d.Y}</p><p class="vn">${place(d)}</p>`};
AT['std-polaroid']={cal:'heart',f:'kufi',ink:'#222222',acc:'#2a3b6a',fin:'',pd:"'Josefin Sans',sans-serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,light:1,
 deco:k=>`${tape(k%2?'r':'')}<i class="pw"></i>`};

/* 51 · Emerald Jaali Screen: an emerald arch with a gold jaali lattice filling its crown */
D['std-emeraldjaali']={name:'Emerald Jaali Screen',sub:'paper-emerald51',cut:'cut-arch51',sur:'#e7dfcf',
 html:d=>`${jaaliSvg(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-emeraldjaali']={cal:'foil',f:'ruqaa',ink:'#f3ead6',acc:'#e2c27c',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>jaaliSvg(1)};

/* 52 · Blush Pinstripe: blush stock with fine vertical pinstripes, a plain label panel and a rose-gold rule */
D['std-blushstripe']={name:'Blush Pinstripe',sub:'paper-blushstripe',cut:'',sur:'#2f2a2a',
 html:d=>`<div class="lbl"></div>${bis(d)}<p class="sd foil-copper">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><i class="rg"></i><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-blushstripe']={cal:'ring',f:'amiri',ink:'#4b2c2a',acc:'#a8624e',fin:'',pd:"'Bodoni Moda',serif",ps:"'Parisienne',cursive",scr:1,deco:`<div class="lbl"></div>`};

/* 53 · Moon Arch: dusk-blue stock with a rounded moon top and the phases of the moon across it */
D['std-moonarch']={name:'Moon Arch',sub:'paper-dusk',cut:'cut-moon',sur:'#d8cfc0',
 html:d=>`${moonSvg(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)}</p><p class="yr foil-gold">${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-moonarch']={cal:'foil',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f4ecd8',acc:'#e2c27c',fin:'',mk:'cream',pd:"'Italiana',serif",ps:"'Allura',cursive",scr:1,up:1,deco:k=>moonSvg(1)};

/* 54 · Wildflower Meadow: deckled cream with a meadow of lilac, yellow and coral wildflowers along the bottom */
D['std-wildflower']={name:'Wildflower Meadow',sub:'paper-cream54',cut:'deckle',sur:'#dcd5c4',
 html:d=>`${meadowSvg(4,34)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-wildflower']={cal:'brush',f:'amiri',ink:'#3a3226',acc:'#8a5a7a',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Great Vibes',cursive",scr:1,
 deco:k=>meadowSvg(10+k*7,18,'s')};

/* 55 · Concrete & Copper: concrete-grey stock, a block monogram, a copper rule and the date set in a bold modern face */
D['std-concrete']={name:'Concrete & Copper',sub:'paper-concrete',cut:'',sur:'#efeae2',
 html:d=>`${block(d)}<p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><i class="cu"></i><p class="dt">${two(d.D)}.${two(d.M)}.${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-concrete']={cal:'stamp',f:'kufi',ink:'#2b2b2b',acc:'#a2593a',fin:'',pd:"'Syne',sans-serif",ps:"'Cormorant Garamond',serif",ss:"'Syne',sans-serif",up:1,deco:`<i class="cu s"></i>`};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
