/* Save the Date · batch 9 (templates 96-105). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b09.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);
const SV=(cls,inner,vb='0 0 100 140')=>`<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
const names=(d,amp='&amp;',ac='')=>`<h1 class="nm">${esc(d.g)}<span${ac?` class="${ac}"`:''}>${amp}</span>${esc(d.b)}</h1>`;
const dline=d=>`<p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`;

/* debossed monogram cotton: a deep blind crest of the couple's initials inside a laurel ring, one navy hairline */
function laurel(){let g='';for(let s=-1;s<=1;s+=2)for(let i=0;i<9;i++){const a=Math.PI/2+s*(.35+i*.27),x=50+Math.cos(a)*41,y=50+Math.sin(a)*41;g+=`<path d="${leaf(x,y,9,a+s*1.9,.32)}"/>`}return g}
const crest=(d,cls='')=>`<div class="crest ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke-width="1.4"/><circle cx="50" cy="50" r="33" fill="none" stroke-width=".8"/><g>${laurel()}</g></svg><b>${esc(d.m1)}</b><i>&amp;</i><b>${esc(d.m2)}</b></div>`;
const navyline=k=>SV('cn',`<rect x="6" y="6" width="88" height="128" rx="${k?2.6:3.2}" fill="none" stroke="#23324a" stroke-width=".32"/>`);

/* ottoman hatayi: a gold hatayi blossom with long saz leaves, illuminated inside an ogee arch on turquoise */
function hatayi(cx,cy,s){let g='';
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g+=`<path d="${leaf(cx,cy,s,a,.42)}" fill="url(#g-gold)"/>`}
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;g+=`<path d="${leaf(cx,cy,s*.72,a,.38)}" fill="#b8322c"/>`}
 for(let i=0;i<6;i++){const a=i/6*Math.PI*2;g+=`<path d="${leaf(cx,cy,s*.42,a,.5)}" fill="#fbf6ea"/>`}
 return g+`<circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(s*.16)}" fill="url(#g-gold)"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(s*.07)}" fill="#b8322c"/>`}
function saz(x,y,len,a,bend,flip){const c=Math.cos(a),s=Math.sin(a),n=-s*flip,m=c*flip,ex=x+c*len,ey=y+s*len;
 const p=`M${f2(x)} ${f2(y)}C${f2(x+c*len*.35+n*len*bend)} ${f2(y+s*len*.35+m*len*bend)} ${f2(x+c*len*.8+n*len*bend*.9)} ${f2(y+s*len*.8+m*len*bend*.9)} ${f2(ex)} ${f2(ey)}C${f2(x+c*len*.7+n*len*bend*.3)} ${f2(y+s*len*.7+m*len*bend*.3)} ${f2(x+c*len*.3+n*len*bend*.15)} ${f2(y+s*len*.3+m*len*bend*.15)} ${f2(x)} ${f2(y)}Z`;
 return `<path d="${p}" fill="#fbf6ea" fill-opacity=".92" stroke="url(#g-gold)" stroke-width=".45"/><path d="M${f2(x)} ${f2(y)}Q${f2(x+c*len*.5+n*len*bend*.5)} ${f2(y+s*len*.5+m*len*bend*.5)} ${f2(ex)} ${f2(ey)}" fill="none" stroke="#1f7a7a" stroke-width=".3"/>`}
const OGEE='M0 140V52C0 26 30 14 50 0C70 14 100 26 100 52V140Z',OGEEIN='M5 135V53C5 30 32 18 50 6.5C68 18 95 30 95 53V135Z',OGEEIN2='M7.4 132.6V54C7.4 32 33.4 21 50 9.6C66.6 21 92.6 32 92.6 54V132.6Z';
function ottoman(k){let g=`<path d="${OGEEIN}" fill="none" stroke="url(#g-gold)" stroke-width="1"/><path d="${OGEEIN2}" fill="none" stroke="url(#g-gold)" stroke-width=".3"/>`;
 for(let i=0;i<9;i++){const y=60+i*8.6;g+=`<path d="${star8(6.2,y,.9,.5)}" fill="#fbf6ea"/><path d="${star8(93.8,y,.9,.5)}" fill="#fbf6ea"/>`}
 if(k){g+=saz(50,26,15,Math.PI*.82,.18,1)+saz(50,26,15,Math.PI*.18,.18,-1)+hatayi(50,24,6.4)+hatayi(50,124,3.2)}
 else{g+=saz(50,32,24,Math.PI*.84,.2,1)+saz(50,32,24,Math.PI*.16,.2,-1)+saz(50,32,14,Math.PI*.62,.16,1)+saz(50,32,14,Math.PI*.38,.16,-1)+hatayi(50,30,10)+hatayi(50,122,4.2)+saz(46,122,10,Math.PI,.2,-1)+saz(54,122,10,0,.2,1)}
 return SV('ot',g)}

/* linocut: a block of ink with a botanical carved out of it, gouge marks and the grain of a hand pull */
function grain(id,seed){return `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.7 0 0 0 1.95"/><feComposite in="SourceGraphic" operator="in"/></filter>`}
function carve(cx,top,h,seed){const P='#ece3d2';let g=`<path d="M${cx} ${f2(top+h)}C${cx-1} ${f2(top+h*.6)} ${cx+1.2} ${f2(top+h*.3)} ${cx} ${f2(top+h*.08)}" fill="none" stroke="${P}" stroke-width="1"/>`;
 for(let i=0;i<5;i++){const t=.22+i*.15,y=top+h*t,l=h*(.3-i*.03);[1,-1].forEach(sg=>{const a=sg>0?-.55-i*.08:Math.PI+.55+i*.08;g+=`<path d="${leaf(cx,y,l,a,.3)}" fill="${P}"/><path d="M${cx} ${f2(y)}L${f2(cx+Math.cos(a)*l*.8)} ${f2(y+Math.sin(a)*l*.8)}" stroke="#2b3a4a" stroke-width=".35"/>`})}
 for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.42;g+=`<path d="${leaf(cx,top+h*.1,h*.12,a,.42)}" fill="${P}"/>`}
 for(let i=0;i<26;i++){const x=cx-34+rnd(seed+i)*68,y=top+3+rnd(seed+i*3)*(h-6),l=1.4+rnd(seed+i*5)*2.4,a=(rnd(seed+i*7)-.5)*.8;if(Math.abs(x-cx)<15)continue;g+=`<path d="M${f2(x)} ${f2(y)}l${f2(Math.cos(a)*l)} ${f2(Math.sin(a)*l)}" stroke="${P}" stroke-width=".45" stroke-linecap="round"/>`}
 return g}
function linoblock(k){const x=k?28:12,w=k?44:76,y=k?8:10,h=k?24:50,id='lg'+k;
 const blk=`M${x+.6} ${y}L${x+w-.4} ${y+.5}L${x+w} ${y+h-.3}L${x+.3} ${y+h}Z`;
 return SV('lc',`<defs>${grain(id,k+3)}</defs><g filter="url(#${id})"><path d="${blk}" fill="#2b3a4a"/>${carve(50,y,h,k*40+1)}</g><path d="M${x} ${y+h+2.4}H${x+w}" stroke="#2b3a4a" stroke-width=".25" stroke-dasharray="1.4 .8"/>`)}

/* palm frond shadow: the soft blurred shadow of palm leaves falling across ivory */
function frond(x,y,len,a,bend,n){let g='',px=x,py=y,ang=a;const st=len/n;let rach=`M${f2(x)} ${f2(y)}`;
 for(let i=0;i<n;i++){ang+=bend;const nx=px+Math.cos(ang)*st,ny=py+Math.sin(ang)*st;rach+=`L${f2(nx)} ${f2(ny)}`;const l=len*.34*Math.sin((i+1)/n*Math.PI*.9+.15);
  [1,-1].forEach(sg=>{g+=`<path d="${leaf(nx,ny,l,ang+sg*.9,.13)}"/>`});px=nx;py=ny}
 return `<path d="${rach}" fill="none" stroke-width=".9"/>`+g}
function palms(k){const id='pb'+k;let g='';
 if(!k)g=frond(112,-10,104,2.3,.025,17)+frond(112,30,70,2.75,.03,13)+frond(-10,154,66,-.95,.04,12);else g=k%2?frond(112,-10,70,2.3,.03,13):frond(-12,-10,70,.85,-.03,13);
 return SV('pp',`<defs><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.1"/></filter></defs><g filter="url(#${id})" fill="#3a4a2e" stroke="#3a4a2e" fill-opacity=".24" stroke-opacity=".24">${g}</g>`)}

/* garnet double arch: two arches side by side, each framed in gold with a star and lamp inside */
const DARCH='M0 140V44A25 25 0 0 1 50 44A25 25 0 0 1 100 44V140Z';
function garnet(k){const fr=`M5 135V44A20 20 0 0 1 45 44Q50 47 55 44A20 20 0 0 1 95 44V135Z`,fr2=`M7.4 132.6V44.4A17.6 17.6 0 0 1 42.6 44.4Q50 49.4 57.4 44.4A17.6 17.6 0 0 1 92.6 44.4V132.6Z`;
 let g=`<path d="${fr}" fill="none" stroke="url(#g-gold)" stroke-width=".8"/><path d="${fr2}" fill="none" stroke="#e9b7b0" stroke-opacity=".6" stroke-width=".25"/>`;
 [25,75].forEach(cx=>{g+=`<path d="M${cx} ${k?28:27}V${k?32:33}" stroke="url(#g-gold)" stroke-width=".25"/><path d="${star8(cx,k?36:39,k?3.4:4.6,.55)}" fill="url(#g-gold)"/><path d="${star8(cx,k?36:39,k?1.4:1.9,.55)}" fill="#5c1427"/>`});
 g+=`<path d="M50 46.4l1.2 1.7l-1.2 1.7l-1.2 -1.7Z" fill="#e9b7b0"/>`;
 g+=`<path d="M30 129H70" stroke="url(#g-gold)" stroke-width=".3"/><path d="${star8(50,129,1.6,.5)}" fill="url(#g-gold)"/>`;
 return SV('ga',g)}

/* glasshouse: a white-framed glasshouse window, fanlight above, plants pressed up against the panes */
const GHCUT='M0 140V58L8 50A42 42 0 0 1 92 50L100 58V140Z';
function monstera(x,y,s,a,col){const c=Math.cos(a),si=Math.sin(a);let g=`<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(a*180/Math.PI)}) scale(${s})"><path d="M0 0C3 -6 12 -8 16 -2C18 2 14 8 6 7C3 6.6 1 4 0 0Z" fill="${col}"/>`;
 [[4,-3,6,-5.6],[7,-3.6,10,-7],[10,-2.6,14.4,-5],[6,2,8,6],[10,1,13,5]].forEach(([a1,b1,a2,b2])=>{g+=`<path d="M${a1} ${b1}L${a2} ${b2}" stroke="#e4eee8" stroke-width=".9" stroke-linecap="round"/>`});
 return g+`<path d="M0 0C5 -1 10 -1 16 -2" fill="none" stroke="#2f4a38" stroke-width=".3"/></g>`}
function fern(x,y,len,a,bend,col){let g='',px=x,py=y,ang=a;const n=14,st=len/n;let p=`M${f2(x)} ${f2(y)}`;
 for(let i=0;i<n;i++){ang+=bend;const nx=px+Math.cos(ang)*st,ny=py+Math.sin(ang)*st;p+=`L${f2(nx)} ${f2(ny)}`;const l=len*.16*(1-i/n);[1,-1].forEach(sg=>{g+=`<path d="${leaf(nx,ny,l,ang+sg*1.2,.3)}" fill="${col}"/>`});px=nx;py=ny}
 return `<path d="${p}" fill="none" stroke="${col}" stroke-width=".4"/>`+g}
function glasshouse(k){const W='#fdfefd';let plants='';
 if(!k)plants=`<g opacity=".85">${monstera(4,124,1.4,-1.1,'#4e7a5a')}${monstera(10,134,1.1,-.6,'#6a9474')}${fern(96,134,30,-1.95,-.03,'#5d8a66')}${fern(92,136,24,-2.4,.02,'#7aa283')}${monstera(98,120,1,-2.4,'#4e7a5a')}</g><path d="M12 140L15 128H31L34 140Z" fill="#b5694a"/><path d="M78 140L80 130H94L96 140Z" fill="#b5694a"/>`;
 else plants=`<g opacity=".8">${k%2?monstera(4,132,1.1,-.9,'#4e7a5a')+fern(96,136,22,-2.1,-.03,'#5d8a66'):fern(4,136,22,-1.05,.03,'#5d8a66')+monstera(98,130,1,-2.2,'#4e7a5a')}</g>`;
 let fan=`<path d="M8 50H92" stroke="${W}" stroke-width="1.2"/>`;for(let i=1;i<8;i++){const a=Math.PI+i/8*Math.PI;fan+=`<path d="M50 50L${f2(50+Math.cos(a)*42)} ${f2(50+Math.sin(a)*42)}" stroke="${W}" stroke-width=".55"/>`}
 fan+=`<path d="M38 50A12 12 0 0 1 62 50" fill="none" stroke="${W}" stroke-width=".9"/>`;
 const frame=`<path d="M3 137V59L10.4 51.6A39.6 39.6 0 0 1 89.6 51.6L97 59V137Z" fill="none" stroke="${W}" stroke-width="2"/><path d="M17 50V137M83 50V137M3 94H17M83 94H97" stroke="${W}" stroke-width=".8"/>`;
 const sheen=`<path d="M60 4L100 44V60L52 12Z" fill="#fff" fill-opacity=".22"/><path d="M0 100L40 140H28L0 112Z" fill="#fff" fill-opacity=".18"/>`;
 let ring=`<path d="M22 50A28 28 0 0 1 78 50" fill="none" stroke="${W}" stroke-width=".7"/>`;for(let i=1;i<8;i++){const an=Math.PI+i/8*Math.PI;ring+=`<path d="M${f2(50+Math.cos(an)*28)} ${f2(50+Math.sin(an)*28)}L${f2(50+Math.cos(an)*42)} ${f2(50+Math.sin(an)*42)}" stroke="${W}" stroke-width=".5"/>`}
 return SV('gh',plants+sheen+(k?`<path d="M3 137V59L10.4 51.6A39.6 39.6 0 0 1 89.6 51.6L97 59V137Z" fill="none" stroke="${W}" stroke-width="2"/>${ring}`:fan+frame))}

/* vintage label: an old apothecary label, concave corners, ruled borders and a red band */
const LABEL='M7 0H93A7 7 0 0 0 100 7V133A7 7 0 0 0 93 140H7A7 7 0 0 0 0 133V7A7 7 0 0 0 7 0Z';
const lab=(i)=>`M${7+i} ${i}H${93-i}A${7} ${7} 0 0 0 ${100-i} ${7+i}V${133-i}A7 7 0 0 0 ${93-i} ${140-i}H${7+i}A7 7 0 0 0 ${i} ${133-i}V${7+i}A7 7 0 0 0 ${7+i} ${i}Z`;
function label(k){const I='#3a2617',R='#9c2f22';let g=`<path d="${lab(3.4)}" fill="none" stroke="${I}" stroke-width=".9"/><path d="${lab(5)}" fill="none" stroke="${I}" stroke-width=".25"/><path d="${lab(6.6)}" fill="none" stroke="${R}" stroke-width=".35" stroke-dasharray=".6 .6"/>`;
 [[50,4.2],[50,135.8],[4.2,70],[95.8,70]].forEach(([x,y])=>{g+=`<path d="M${x} ${y-2}L${x+2} ${y}L${x} ${y+2}L${x-2} ${y}Z" fill="#efe4cc" stroke="${I}" stroke-width=".3"/><circle cx="${x}" cy="${y}" r=".6" fill="${R}"/>`});
 if(!k)g+=`<path d="M10 ${22}H90" stroke="${I}" stroke-width=".25"/><path d="M10 ${23}H90" stroke="${I}" stroke-width=".7"/><path d="M10 117H90" stroke="${I}" stroke-width=".7"/><path d="M10 118H90" stroke="${I}" stroke-width=".25"/>`;
 return SV('vl',g)}
const band=t=>`<div class="ribbon"><span>${t}</span></div>`;

/* cherry blossom: a dark branch with five-petal blossoms, buds and a few falling petals */
function blossom(x,y,r,a,col){let g=`<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(a)})">`;
 for(let i=0;i<5;i++){g+=`<path d="M0 0C${f2(-r*.55)} ${f2(-r*.35)} ${f2(-r*.5)} ${f2(-r*1)} ${f2(-r*.16)} ${f2(-r*1.04)}L0 ${f2(-r*.86)}L${f2(r*.16)} ${f2(-r*1.04)}C${f2(r*.5)} ${f2(-r*1)} ${f2(r*.55)} ${f2(-r*.35)} 0 0Z" fill="${col}" stroke="#e39aab" stroke-width=".15" transform="rotate(${i*72})"/>`}
 for(let i=0;i<5;i++){const t=i*72+36;g+=`<path d="M0 0L${f2(Math.cos((t-90)*Math.PI/180)*r*.48)} ${f2(Math.sin((t-90)*Math.PI/180)*r*.48)}" stroke="#c0566e" stroke-width=".18"/><circle cx="${f2(Math.cos((t-90)*Math.PI/180)*r*.5)}" cy="${f2(Math.sin((t-90)*Math.PI/180)*r*.5)}" r="${f2(r*.07)}" fill="#a83b55"/>`}
 return g+`<circle r="${f2(r*.14)}" fill="#e06d88"/></g>`}
const bud=(x,y,r,a)=>`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(r*.55)}" ry="${f2(r)}" transform="rotate(${f2(a)} ${f2(x)} ${f2(y)})" fill="#e88ea2"/>`;
function sakura(k){const B='#4a3530';let g='';const P=['#f7cdd6','#f0b7c3','#fbe1e6'];
 if(!k){g=`<path d="M104 8C86 14 74 12 62 20C52 27 44 24 34 30C28 34 22 33 16 38" fill="none" stroke="${B}" stroke-width="1.5" stroke-linecap="round"/><path d="M62 20C58 12 52 9 46 8M74 13C76 6 82 3 88 2M34 30C32 36 34 42 30 46M86 11C90 18 96 20 100 26" fill="none" stroke="${B}" stroke-width=".7" stroke-linecap="round"/>`;
  [[46,8,4.6,10],[58,18,5.2,-20],[70,13,4,30],[88,3,3.8,0],[82,13,5,15],[96,22,4.4,-30],[34,28,4.6,25],[30,46,3.6,-10],[22,34,3.4,40],[100,28,3,10],[40,26,3.4,-35]].forEach(([x,y,r,a],i)=>{g+=blossom(x,y,r,a,P[i%3])});
  g+=bud(52,9,1.4,-40)+bud(18,37,1.2,60)+bud(91,1.6,1.2,30)+bud(64,22,1.1,-10);
  [[24,60,10],[80,48,-30],[14,74,50],[90,70,20]].forEach(([x,y,a],i)=>{g+=`<ellipse cx="${x}" cy="${y}" rx="1.3" ry=".8" transform="rotate(${a} ${x} ${y})" fill="${P[i%3]}"/>`})}
 else{const s=k%2;g=s?`<path d="M104 4C92 8 84 6 74 12C68 16 62 15 56 18" fill="none" stroke="${B}" stroke-width="1.1" stroke-linecap="round"/>`+blossom(74,10,3.8,10,P[0])+blossom(86,6,3.4,-20,P[1])+blossom(60,16,3.2,30,P[2])+blossom(97,9,2.8,0,P[1])+bud(66,13,1.1,-30)
  :`<path d="M-4 136C8 132 16 134 26 128C32 124 38 125 44 122" fill="none" stroke="${B}" stroke-width="1.1" stroke-linecap="round"/>`+blossom(26,128,3.8,10,P[0])+blossom(14,132,3.4,-20,P[1])+blossom(40,123,3.2,30,P[2])+blossom(4,131,2.8,0,P[1])+bud(34,125,1.1,-30)}
 return SV('sk',g)}

/* gold sunburst: a rising sun disc in the round top, gold rays fanning out over navy */
const SUNCUT='M0 140V46H14A36 36 0 0 1 86 46H100V140Z';
function sunburst(k){if(k)return sunsmall();let g='';const cx=50,cy=46;
 const n=k?24:36;for(let i=0;i<=n;i++){const a=Math.PI+i/n*Math.PI,r0=k?11:13,r1=(k?26:32)*(i%2?.82:1);g+=`<path d="M${f2(cx+Math.cos(a)*r0)} ${f2(cy+Math.sin(a)*r0)}L${f2(cx+Math.cos(a)*r1)} ${f2(cy+Math.sin(a)*r1)}" stroke="url(#g-gold)" stroke-width="${i%2?.3:.55}"/>`}
 g+=`<path d="M${cx-(k?9:11)} ${cy}A${k?9:11} ${k?9:11} 0 0 1 ${cx+(k?9:11)} ${cy}Z" fill="url(#g-gold)"/><path d="M14 46H86" stroke="url(#g-gold)" stroke-width=".5"/><path d="M4 49.6H96" stroke="url(#g-gold)" stroke-width=".2"/>`;
 g+=`<path d="M17 46A33 33 0 0 1 83 46" fill="none" stroke="url(#g-gold)" stroke-width=".3"/><path d="M5 136H95" stroke="url(#g-gold)" stroke-width=".3"/>`;
 return SV('sb',g)}

function sunsmall(){let g='';const cx=50,cy=26;for(let i=0;i<=20;i++){const a=Math.PI+i/20*Math.PI,r1=19*(i%2?.8:1);g+=`<path d="M${f2(cx+Math.cos(a)*8)} ${f2(cy+Math.sin(a)*8)}L${f2(cx+Math.cos(a)*r1)} ${f2(cy+Math.sin(a)*r1)}" stroke="url(#g-gold)" stroke-width="${i%2?.25:.45}"/>`}
 return SV('sb',g+`<path d="M43.4 26A6.6 6.6 0 0 1 56.6 26Z" fill="url(#g-gold)"/><path d="M28 26H72" stroke="url(#g-gold)" stroke-width=".45"/><path d="M4 29.4H96" stroke="url(#g-gold)" stroke-width=".2"/><path d="M5 136H95" stroke="url(#g-gold)" stroke-width=".3"/>`)}
/* herb garden: sprigs of rosemary, mint and thyme tied with twine */
function rosemary(x,y,len,a,seed){let g=`<path d="M${f2(x)} ${f2(y)}l${f2(Math.cos(a)*len)} ${f2(Math.sin(a)*len)}" stroke="#5a5030" stroke-width=".45"/>`;
 for(let i=2;i<26;i++){const t=i/26,px=x+Math.cos(a)*len*t,py=y+Math.sin(a)*len*t,l=4.2*(1-t*.45);[1,-1].forEach(sg=>{g+=`<path d="${leaf(px,py,l,a+sg*(.55+rnd(seed+i)*.2),.14)}" fill="${sg>0?'#3f5a3c':'#557552'}"/>`})}return g}
function mint(x,y,len,a,seed){let g=`<path d="M${f2(x)} ${f2(y)}l${f2(Math.cos(a)*len)} ${f2(Math.sin(a)*len)}" stroke="#4f6e3e" stroke-width=".55"/>`;
 for(let i=0;i<4;i++){const t=.3+i*.2,px=x+Math.cos(a)*len*t,py=y+Math.sin(a)*len*t,l=7*(1-i*.17);[1,-1].forEach(sg=>{const b=a+sg*(.9-i*.08);g+=`<path d="${leaf(px,py,l,b,.4)}" fill="#7aa363" stroke="#4f7a3e" stroke-width=".25"/><path d="M${f2(px)} ${f2(py)}l${f2(Math.cos(b)*l*.85)} ${f2(Math.sin(b)*l*.85)}" stroke="#4f7a3e" stroke-width=".2"/>`})}
 return g+`<path d="${leaf(x+Math.cos(a)*len,y+Math.sin(a)*len,3.4,a,.42)}" fill="#8fb878"/>`}
function thyme(x,y,len,a,seed){let g='';const br=[[0,len],[.35,len*.55],[.55,len*.45],[.25,len*.5]];
 br.forEach(([t,l],j)=>{const bx=x+Math.cos(a)*len*t,by=y+Math.sin(a)*len*t,b=a+(j?(j%2?.5:-.5):0);g+=`<path d="M${f2(bx)} ${f2(by)}l${f2(Math.cos(b)*l)} ${f2(Math.sin(b)*l)}" stroke="#6a5a3a" stroke-width=".3"/>`;
  for(let i=1;i<9;i++){const u=i/9,px=bx+Math.cos(b)*l*u,py=by+Math.sin(b)*l*u;[1,-1].forEach(sg=>{const c=b+sg*1.1,cx=px+Math.cos(c)*.9,cy=py+Math.sin(c)*.9;g+=`<ellipse cx="${f2(cx)}" cy="${f2(cy)}" rx=".85" ry=".5" transform="rotate(${f2(c*180/Math.PI)} ${f2(cx)} ${f2(cy)})" fill="${(i+j)%2?'#6f8a5a':'#88a06e'}"/>`})}});return g}
const twine=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 -1.4H3M-3.2 0H3.2M-3 1.4H3" stroke="#a98458" stroke-width=".6"/><path d="M0 0C-3 -4 -7 -3 -5 -.5C-4 .8 -2 .4 0 0ZM0 0C3 -4 7 -3 5 -.5C4 .8 2 .4 0 0Z" fill="none" stroke="#a98458" stroke-width=".5"/><path d="M0 0C-1 3 -2 5 -3.6 7.4M0 0C1 3 2.6 5 3 7.8" fill="none" stroke="#a98458" stroke-width=".5"/></g>`;
function herbs(k){if(!k)return SV('hb',`${rosemary(50,136,44,-1.95,1)}${thyme(50,136,40,-1.3,5)}${mint(50,136,40,-1.6,9)}${rosemary(50,136,34,-1.12,13)}${thyme(50,136,30,-2.1,17)}${twine(50,126,1.4)}`);
 return SV('hb',k%2?`${rosemary(102,140,30,-2.35,k)}${mint(102,140,26,-2.0,k+3)}${thyme(102,140,24,-2.7,k+6)}`:`${thyme(-2,140,28,-.85,k)}${mint(-2,140,26,-1.15,k+3)}${rosemary(-2,140,30,-.45,k+6)}`)}

/* 96 · Debossed Monogram Cotton */
D['std-cotton2']={name:'Debossed Monogram Cotton',sub:'paper-cotton96',cut:'cut-round96',sur:'#b9b3a8',
 html:d=>`${navyline(0)}${crest(d)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-cotton2']={cal:'ring',f:'amiri',ink:'#23324a',acc:'#5f6a7c',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Parisienne',cursive",scr:1,deco:(k,d)=>navyline(1)+crest(d,'sm')};

/* 97 · Ottoman Hatayi */
D['std-ottoman']={name:'Ottoman Hatayi',sub:'paper-turq97',cut:'cut-ogee97',sur:'#e7decf',
 html:d=>`${ottoman(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}${mk('gold')}`};
AT['std-ottoman']={cal:'foil',f:'ruqaa',ink:'#fbf6ea',acc:'#f0d79a',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>ottoman(1)};

/* 98 · Linocut Print */
D['std-linocut']={name:'Linocut Print',sub:'paper-oat98',cut:'',sur:'#c6beb0',
 html:d=>`${linoblock(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'and')}${dline(d)}`};
AT['std-linocut']={cal:'stamp',f:'kufi',ink:'#2b3a4a',acc:'#4f5f70',fin:'',pd:"'Josefin Sans',sans-serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,deco:k=>linoblock(k+1)};

/* 99 · Palm Frond Shadow */
D['std-ivorypalm']={name:'Palm Frond Shadow',sub:'paper-ivory99',cut:'',sur:'#e7dfd0',
 html:d=>`${palms(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-ivorypalm']={cal:'brush',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#2b2b24',acc:'#5a6a46',fin:'',pd:"'Tenor Sans',sans-serif",ps:"'Allura',cursive",scr:1,up:1,deco:k=>palms(k+1)};

/* 100 · Garnet Double Arch */
D['std-garnetarch']={name:'Garnet Double Arch',sub:'paper-garnet100',cut:'cut-darch100',sur:'#dacbbd',
 html:d=>`${garnet(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}${mk('gold')}`};
AT['std-garnetarch']={cal:'foil',f:'ruqaa',ink:'#f6e2dc',acc:'#e9b7b0',fin:'foil-gold',mk:'gold',pd:"'Bodoni Moda',serif",ps:"'Pinyon Script',cursive",scr:1,deco:k=>garnet(1)};

/* 101 · Glasshouse */
D['std-glasshouse']={name:'Glasshouse',sub:'paper-glass101',cut:'cut-gh101',sur:'#cfd6cc',
 html:d=>`${glasshouse(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-glasshouse']={cal:'ring',f:'amiri',ink:'#23352b',acc:'#3f6a4c',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>glasshouse(k+1)};

/* 102 · Vintage Label */
D['std-vintagelabel']={name:'Vintage Label',sub:'paper-aged102',cut:'cut-label102',sur:'#2f2720',
 html:d=>`${label(0)}${bis(d)}${band('Save the Date')}${names(d,'and')}${dline(d)}`};
AT['std-vintagelabel']={cal:'stamp',f:'amiri',ink:'#3a2617',acc:'#9c2f22',fin:'',pd:"'Libre Caslon Display',serif",ps:"'Italianno',cursive",scr:1,deco:k=>label(1)};

/* 103 · Cherry Blossom */
D['std-sakura']={name:'Cherry Blossom',sub:'paper-white103',cut:'',sur:'#e4dcdc',
 html:d=>`${sakura(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-sakura']={cal:'heart',f:'amiri',ink:'#3b2a2e',acc:'#c0566e',fin:'',pd:"'Gilda Display',serif",ps:"'Parisienne',cursive",scr:1,deco:k=>sakura(k+1)};

/* 104 · Gold Sunburst */
D['std-goldsun']={name:'Gold Sunburst',sub:'paper-navy104',cut:'cut-sun104',sur:'#e4dcca',
 html:d=>`${sunburst(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}${mk('gold')}`};
AT['std-goldsun']={cut:'cut-sun104s',cal:'foil',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f4ecd8',acc:'#e2c27c',fin:'foil-gold',mk:'gold',pd:"'Italiana',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>sunburst(1)};

/* 105 · Herb Garden */
D['std-herbal']={name:'Herb Garden',sub:'paper-kraftw105',cut:'',sur:'#c9c2b2',
 html:d=>`${herbs(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-herbal']={cal:'brush',f:'amiri',ink:'#2f3a28',acc:'#5d7a4a',fin:'',pd:"'EB Garamond',serif",ps:"'Allura',cursive",scr:1,deco:k=>herbs(k+1)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
