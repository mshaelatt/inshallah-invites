/* Save the Date · batch 7 (templates 76-85). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b07.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);

/* golden dome skyline: the same outline is the card's top edge (mask in b07.css) and its gilded rim */
const SKY='M0 30H5V15L7 9.6L9 15V30H14V27C11 21 19 19 20 13.4C21 19 29 21 26 27V30H33V25C29 16 47 13 49.6 6.2L50 2L50.4 6.2C53 13 71 16 67 25V30H74V27C71 21 79 19 80 13.4C81 19 89 21 86 27V30H91V15L93 9.6L95 15V30H100';
function skyline(){let w='';[[40,27.4],[45,26.4],[50,26],[55,26.4],[60,27.4]].forEach(([x,y])=>{w+=`<path d="M${x-1.4} 30V${y+1.4}A1.4 1.4 0 0 1 ${x+1.4} ${y+1.4}V30Z"/>`});
 [[20,26.4],[80,26.4]].forEach(([x,y])=>{w+=`<path d="M${x-1} 30V${y+1}A1 1 0 0 1 ${x+1} ${y+1}V30Z"/>`});
 return `<svg class="sky" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="${SKY}" fill="none" stroke="url(#g-gold)" stroke-width="1.5"/>
 <path d="M5 33.2H95" stroke="url(#g-gold)" stroke-width=".6"/><path d="M5 34.6H95" stroke="url(#g-gold)" stroke-width=".22"/>
 <g fill="#263042" fill-opacity=".3">${w}</g><path d="M7 12.4V17M93 12.4V17" stroke="url(#g-gold)" stroke-width=".4"/>
 <path d="M5 135.6H95" stroke="url(#g-gold)" stroke-width=".6"/><path d="M5 134.2H95" stroke="url(#g-gold)" stroke-width=".22"/></svg>`}

/* peony: rings of cupped petals, pale outside and deeper towards the heart */
function peony(cx,cy,r,seed){const cols=['#f6d3d9','#efb8c4','#e4a0b1','#d9879a','#c46a80'];let s='';
 for(let l=0;l<5;l++){const n=11-l*1.6|0,rr=r*(1-l*.17);for(let i=0;i<n;i++){const a=(i+rnd(seed+l*13+i)*.5+l*.37)/n*Math.PI*2,len=rr*(.62+rnd(seed+i*7+l)*.2),w=rr*(.36-l*.03);
  const x=cx+Math.cos(a)*len*.5,y=cy+Math.sin(a)*len*.5;s+=`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(len*.55)}" ry="${f2(w)}" transform="rotate(${f2(a*180/Math.PI)} ${f2(x)} ${f2(y)})" fill="${cols[l]}" fill-opacity=".9" stroke="#fff3f4" stroke-opacity=".55" stroke-width=".25"/>`}}
 for(let i=0;i<7;i++){const a=i*.9+seed,x=cx+Math.cos(a)*r*.08,y=cy+Math.sin(a)*r*.08;s+=`<path d="M${f2(x)} ${f2(y)}q${f2(Math.cos(a+1)*r*.12)} ${f2(Math.sin(a+1)*r*.12)} ${f2(Math.cos(a)*r*.16)} ${f2(Math.sin(a)*r*.16)}" fill="none" stroke="#a9536a" stroke-width=".45" stroke-linecap="round"/>`}
 return s}
function bud(x,y,r,a){return `<path d="M${f2(x)} ${f2(y+r)}C${f2(x-r*1.1)} ${f2(y+r*.2)} ${f2(x-r*.6)} ${f2(y-r)} ${f2(x)} ${f2(y-r*1.1)}C${f2(x+r*.6)} ${f2(y-r)} ${f2(x+r*1.1)} ${f2(y+r*.2)} ${f2(x)} ${f2(y+r)}Z" fill="#d9879a" transform="rotate(${a} ${x} ${y})"/><path d="M${f2(x-r*.8)} ${f2(y+r*.3)}Q${f2(x)} ${f2(y+r*1.6)} ${f2(x+r*.8)} ${f2(y+r*.3)}" fill="#6f8a6a" transform="rotate(${a} ${x} ${y})"/>`}
function peonies(k,id){const lv=(x,y,len,a)=>`<path d="${leaf(x,y,len,a,.3)}" fill="#6f8a6a" fill-opacity=".85"/><path d="M${f2(x)} ${f2(y)}L${f2(x+Math.cos(a)*len*.9)} ${f2(y+Math.sin(a)*len*.9)}" stroke="#4f6a4c" stroke-width=".3"/>`;
 const top=k?`${lv(66,16,18,2.9)}${lv(84,30,16,1.9)}${lv(98,2,14,2.4)}${peony(89,10,15,3)}${bud(62,6,3.6,-30)}`:`${lv(52,18,26,2.95)}${lv(86,40,18,1.65)}${lv(98,2,20,2.4)}${lv(62,2,18,3.5)}${peony(80,16,27,3)}${bud(50,6,5,-35)}${bud(96,40,4,-60)}`;
 const bot=k?`${lv(18,128,16,-.3)}${lv(4,114,15,-1.2)}${peony(8,134,15,17)}`:`${lv(36,126,22,-.25)}${lv(8,100,22,-1.3)}${lv(40,140,18,.2)}${peony(12,126,23,17)}${peony(34,142,13,23)}${bud(48,120,4.4,40)}`;
 return `<svg class="po" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="1.4"/></filter><g filter="url(#${id})">${top}${bot}</g></svg>`}

/* copper autumn leaves: maple and beech leaves in copper foil, drifting down */
const CU=id=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a3a14"/><stop offset=".3" stop-color="#d98a4a"/><stop offset=".48" stop-color="#f6c38e"/><stop offset=".62" stop-color="#c06a30"/><stop offset="1" stop-color="#8a4519"/></linearGradient></defs>`;
function maple(x,y,s,a,id){const T=[[0,1],[.18,.55],[.42,.78],[.5,.5],[.78,.62],[.66,.32],[.82,.18],[.55,.12],[.6,-.1],[.3,.02],[.18,-.08],[0,-.2]];
 const pts=T.map(([u,v])=>[u,v]).concat(T.slice(0,-1).reverse().map(([u,v])=>[-u,v]));const c=Math.cos(a),sn=Math.sin(a);
 const P=pts.map(([u,v])=>[x+(u*c-(-v)*sn)*s,y+(u*sn+(-v)*c)*s]);const tip=P[0],base=[x+(0*c-(.2)*sn)*s,y+(0*sn+(.2)*c)*s],stem=[x+(-(.42)*sn)*s,y+((.42)*c)*s];
 const vein=[[.5,.5],[-.5,.5],[.78,.62],[-.78,.62]].map(([u,v])=>`M${f2(base[0])} ${f2(base[1])}L${f2(x+(u*c+v*sn)*s*.8)} ${f2(y+(u*sn-v*c)*s*.8)}`).join('');
 return `<path d="M${P.map(p=>f2(p[0])+' '+f2(p[1])).join('L')}Z" fill="url(#${id})" stroke="#6b3a1c" stroke-opacity=".35" stroke-width=".2" stroke-linejoin="round"/><path d="M${f2(stem[0])} ${f2(stem[1])}L${f2(tip[0])} ${f2(tip[1])}${vein}" fill="none" stroke="#5a2c10" stroke-opacity=".5" stroke-width=".28"/>`}
function beech(x,y,s,a,id){const c=Math.cos(a),sn=Math.sin(a),pt=(u,v)=>`${f2(x+(u*c-v*sn)*s)} ${f2(y+(u*sn+v*c)*s)}`;
 let ve='';for(let i=1;i<5;i++){const v=-.7+i*.32;ve+=`M${pt(0,v)}L${pt(.32,v-.2)}M${pt(0,v)}L${pt(-.32,v-.2)}`}
 return `<path d="M${pt(0,-1)}C${pt(.42,-.6)} ${pt(.46,.3)} ${pt(0,.8)}C${pt(-.46,.3)} ${pt(-.42,-.6)} ${pt(0,-1)}Z" fill="url(#${id})" stroke="#6b3a1c" stroke-opacity=".3" stroke-width=".2"/><path d="M${pt(0,1.1)}L${pt(0,-.9)}${ve}" fill="none" stroke="#5a2c10" stroke-opacity=".45" stroke-width=".25"/>`}
function leaves(k){const id='cu'+k,P=k?[[10,9,7,.5,1],[30,5,4.5,-.7,0],[88,11,7.6,-.4,1],[72,22,4,1.1,0],[7,30,4.4,2,0],[94,34,5,.7,1],[92,128,5.6,-1.2,1],[8,130,4.4,.5,0]]:
 [[12,12,9,.4,1],[32,6,6,-.6,0],[52,14,4.6,2.2,1],[70,6,7,-.2,0],[88,16,10,-.5,1],[22,30,5.4,1.2,0],[80,34,5.8,1.6,1],[7,50,6.4,2.6,0],[94,60,5.6,.8,1],[6,86,5,-.9,1],[95,100,6,2,0],[11,120,8,.3,1],[88,126,7.4,-1.2,1],[50,134,4.4,1,0]];
 return `<svg class="cl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${CU(id)}<g filter="drop-shadow(0 .5px .6px rgba(60,30,10,.35))">${P.map(([x,y,s,a,m])=>m?maple(x,y,s,a,id):beech(x,y,s,a,id)).join('')}</g></svg>`}

/* moroccan tiles: a band of square tiles, an eight-point star in each and quarter circles that meet at the corners */
function tile(x,y,s,i){const c=x+s/2,m=y+s/2,q=s*.34;return `<rect x="${f2(x)}" y="${f2(y)}" width="${f2(s)}" height="${f2(s)}" fill="#fbfbfa"/>
 ${[[x,y],[x+s,y],[x,y+s],[x+s,y+s]].map(([a,b])=>`<circle cx="${f2(a)}" cy="${f2(b)}" r="${f2(s*.2)}" fill="#2a7a5a"/>`).join('')}
 <path d="${star8(c,m,s*.36,.7)}" fill="#1c4a7a"/><path d="${star8(c,m,s*.25,.68)}" fill="${i%2?'#d9a83a':'#fbfbfa'}"/><circle cx="${f2(c)}" cy="${f2(m)}" r="${f2(s*.07)}" fill="${i%2?'#1c4a7a':'#d9a83a'}"/>
 <path d="M${f2(c)} ${f2(y)}V${f2(y+s*.1)}M${f2(c)} ${f2(y+s)}V${f2(y+s*.9)}M${f2(x)} ${f2(m)}H${f2(x+s*.1)}M${f2(x+s)} ${f2(m)}H${f2(x+s*.9)}" stroke="#d9a83a" stroke-width="${f2(s*.05)}"/>`}
function band(y,n,w,id){const s=w/n;let t='';for(let i=0;i<n;i++)t+=tile(i*s,y,s,i);
 return `<clipPath id="${id}"><rect x="0" y="${f2(y)}" width="${w}" height="${f2(s)}"/></clipPath><g clip-path="url(#${id})">${t}</g><path d="M0 ${f2(y-.6)}H${w}M0 ${f2(y+s+.6)}H${w}" stroke="#1c4a7a" stroke-width=".8"/>`}
const tiles=(k,id)=>{const n=k?8:7,s=100/n;return `<svg class="tl" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${band(1.6,n,100,id+'a')}${band(140-1.6-s,n,100,id+'b')}</svg>`};

/* bamboo: segmented stalks with nodes and slender leaves, in ink wash greens */
function stalk(x,w,top,seg,seed){let s='',y=142;while(y>top){const h=Math.min(seg*(.85+rnd(seed+y)*.3),y-top),t=(142-y)/142,ww=w*(1-t*.25);
  s+=`<path d="M${f2(x-ww/2)} ${f2(y)}L${f2(x-ww/2*.96)} ${f2(y-h+.6)}H${f2(x+ww/2*.96)}L${f2(x+ww/2)} ${f2(y)}Z" fill="#5f7d56" fill-opacity="${f2(.75+rnd(seed+y*3)*.2)}"/><path d="M${f2(x-ww*.22)} ${f2(y-.8)}V${f2(y-h+1.4)}" stroke="#a9c19c" stroke-opacity=".5" stroke-width="${f2(ww*.16)}"/>`;
  s+=`<path d="M${f2(x-ww/2-.4)} ${f2(y-h+.5)}H${f2(x+ww/2+.4)}" stroke="#2f452c" stroke-width=".7" stroke-linecap="round"/>`;y-=h}
 return s}
function blades(x,y,dir,n,len,seed){let s='';for(let i=0;i<n;i++){const a=(dir>0?-.35:Math.PI+.35)+(i-(n-1)/2)*.42*dir+rnd(seed+i)*.2,l=len*(.75+rnd(seed+i*5)*.4);
  s+=`<path d="${leaf(x,y,l,a,.13)}" fill="${i%2?'#3e5a3a':'#56744f'}" fill-opacity=".82"/>`}return s}
function bamboo(k,id){const S=k?[[10,2.6,4,16,3],[16.5,1.9,18,13,11]]:[[9,3.4,-2,19,3],[16.5,2.6,12,16,11],[23,1.8,34,13,19]];
 const B=k?[[11.3,40,1,3,10,1],[17.4,70,1,3,9,5],[9,96,1,2,8,9]]:[[10.7,36,1,4,13,1],[17.6,58,1,3,12,5],[24,80,1,3,10,9],[8,100,1,2,10,13],[17.8,118,1,3,11,17]];
 return `<svg class="bm" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><filter id="${id}" x="-10%" y="-5%" width="120%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale=".9"/></filter>
 <g filter="url(#${id})">${S.map(t=>stalk(...t)).join('')}${B.map(([x,y,d,n,l,sd])=>`<path d="M${x} ${y}q4 -3 7 -2" fill="none" stroke="#3e5a3a" stroke-width=".35"/>`+blades(x+7,y-2,d,n,l,sd)).join('')}</g></svg>`}

/* night sky: a field of stars and one constellation that runs from the groom's initial to the bride's */
function sky(d,k){let s='';const N=k?40:80;for(let i=0;i<N;i++){const x=rnd(i*3+7)*100,y=rnd(i*5+1)*(k?140:140),r=.15+rnd(i*11)*.35;s+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="#dfe3ee" fill-opacity="${f2(.35+rnd(i*13)*.5)}"/>`}
 const P=k?[[20,22],[28,15],[38,12.5],[46,16],[50,13],[54,16],[62,12.5],[72,15],[80,22]]:[[18,34],[26,22],[36,16],[45,20],[50,14],[55,20],[64,16],[74,22],[82,34]];
 const ln=P.map((p,i)=>(i?'L':'M')+p.join(' ')).join('')+(k?'M50 13L50 7':'M50 14L50 6');
 const spark=(x,y,r,c)=>`<path d="M${x} ${f2(y-r)}Q${x} ${y} ${f2(x+r)} ${y}Q${x} ${y} ${x} ${f2(y+r)}Q${x} ${y} ${f2(x-r)} ${y}Q${x} ${y} ${x} ${f2(y-r)}Z" fill="${c}"/>`;
 const A=P[0],B=P[P.length-1],ty=k?6:8,fs=k?5:7.4;
 return `<svg class="cs" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${s}<path d="${ln}" fill="none" stroke="#c9cfdc" stroke-opacity=".75" stroke-width=".22" stroke-dasharray=".9 .5"/>
 ${P.slice(1,-1).map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75" fill="#eef1f7"/><circle cx="${x}" cy="${y}" r="1.6" fill="#eef1f7" fill-opacity=".14"/>`).join('')}${spark(50,k?7:6,k?1.8:2.4,'#eef1f7')}
 ${spark(A[0],A[1],k?3:3.8,'url(#g-gold)')}${spark(B[0],B[1],k?3:3.8,'url(#g-gold)')}<circle cx="${A[0]}" cy="${A[1]}" r="${k?4.6:6}" fill="#f3d78c" fill-opacity=".12"/><circle cx="${B[0]}" cy="${B[1]}" r="${k?4.6:6}" fill="#f3d78c" fill-opacity=".12"/>
 <g font-family="'Cormorant Garamond',serif" font-style="italic" font-size="${fs}" fill="#e7cf92" text-anchor="middle"><text x="${A[0]}" y="${f2(A[1]+ty+1)}">${esc(d.m1)}</text><text x="${B[0]}" y="${f2(B[1]+ty+1)}">${esc(d.m2)}</text></g></svg>`}

/* satin bow: a sage ribbon across the top, tied in a bow with folded loops and cut tails */
function bow(k){const g=`sat${k}`,h=`sat2${k}`,y=k?12:16;
 return `<svg class="rb${k?' s':''}" viewBox="0 0 100 ${k?34:42}" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f927a"/><stop offset=".35" stop-color="#c6d3c1"/><stop offset=".55" stop-color="#a8b9a3"/><stop offset="1" stop-color="#7a8d75"/></linearGradient>
 <linearGradient id="${h}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d6c4"/><stop offset=".5" stop-color="#9aab95"/><stop offset="1" stop-color="#6f8269"/></linearGradient></defs>
 <g filter="drop-shadow(0 .5px .6px rgba(40,50,35,.35))"><rect x="-2" y="${y-3}" width="104" height="6" fill="url(#${g})"/>
 <path d="M48.6 ${y+1}L41 ${y+24}L43.6 ${y+21.6}L45.2 ${y+25.4}L51 ${y+2}Z" fill="url(#${h})"/><path d="M51.4 ${y+1}L59 ${y+23}L56.4 ${y+20.8}L54.6 ${y+24.4}L49.4 ${y+2}Z" fill="url(#${h})"/>
 <path d="M50 ${y}C42 ${y-12} 28 ${y-11} 30 ${y-2}C31 ${y+6} 42 ${y+6} 50 ${y}Z" fill="url(#${h})"/><path d="M50 ${y}C58 ${y-12} 72 ${y-11} 70 ${y-2}C69 ${y+6} 58 ${y+6} 50 ${y}Z" fill="url(#${h})"/>
 <path d="M50 ${y}C44 ${y-6} 36 ${y-6} 34.4 ${y-2.6}C38 ${y-4} 44 ${y-3} 50 ${y}ZM50 ${y}C56 ${y-6} 64 ${y-6} 65.6 ${y-2.6}C62 ${y-4} 56 ${y-3} 50 ${y}Z" fill="#5e7059" fill-opacity=".45"/>
 <path d="M33 ${y-5}C38 ${y-9} 44 ${y-8} 47 ${y-3}M67 ${y-5}C62 ${y-9} 56 ${y-8} 53 ${y-3}" fill="none" stroke="#eef3ec" stroke-opacity=".6" stroke-width=".5" stroke-linecap="round"/>
 <rect x="46.8" y="${y-3.6}" width="6.4" height="7.2" rx="1.8" fill="url(#${g})"/></g></svg>`}

/* gold arabic border: a du'a for the couple repeated round the card, with eight-point stars at the corners */
const DUA='بارك الله لكما وبارك عليكما';
const strip=n=>Array(n).fill(DUA).join(' ✦ ');
const corner=`<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${star8(5,5,4.6,.62)}" fill="url(#g-gold)"/><path d="${star8(5,5,2.2,.6)}" fill="#141414"/></svg>`;
const aborder=k=>`<div class="ab${k?' s':''}"><p class="t" lang="ar">${strip(4)}</p><p class="b" lang="ar">${strip(4)}</p><p class="l" lang="ar">${strip(6)}</p><p class="r" lang="ar">${strip(6)}</p><i class="c1">${corner}</i><i class="c2">${corner}</i><i class="c3">${corner}</i><i class="c4">${corner}</i><i class="fr"></i></div>`;

/* hydrangea: domed clusters of four-petal florets in washed blues and lilacs */
function florets(cx,cy,R,n,seed){const C=['#8ea8d1','#a9bde0','#7d97c6','#b7b4e0','#9fb6dc','#c4d2ec'];let s='';
 for(let i=0;i<n;i++){const a=rnd(seed+i)*Math.PI*2,rr=R*Math.sqrt(rnd(seed+i*3)),x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr*.86,p=R*(.13+rnd(seed+i*7)*.05),ro=rnd(seed+i*11)*90,c=C[(i+seed)%C.length];
  s+=`<g transform="rotate(${f2(ro)} ${f2(x)} ${f2(y)})" fill="${c}" fill-opacity=".8">${[0,1,2,3].map(j=>{const an=j*Math.PI/2;return `<ellipse cx="${f2(x+Math.cos(an)*p*.62)}" cy="${f2(y+Math.sin(an)*p*.62)}" rx="${f2(p*.62)}" ry="${f2(p*.46)}" transform="rotate(${j*90} ${f2(x+Math.cos(an)*p*.62)} ${f2(y+Math.sin(an)*p*.62)})"/>`}).join('')}</g><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(p*.14)}" fill="#3f5588" fill-opacity=".7"/>`}
 return s}
function hydrangea(k,id){const lf=(x,y,l,a)=>`<path d="${leaf(x,y,l,a,.42)}" fill="#7a9a78" fill-opacity=".7"/><path d="M${x} ${y}l${f2(Math.cos(a)*l*.9)} ${f2(Math.sin(a)*l*.9)}" stroke="#5a7858" stroke-width=".3"/>`;
 const art=k?`${lf(20,18,14,.5)}${lf(10,26,12,1.3)}${florets(12,12,12,36,4)}${lf(86,126,12,-2.4)}${florets(92,130,9,24,9)}`
  :`${lf(30,20,18,.45)}${lf(16,34,16,1.25)}${lf(40,6,14,-.2)}${florets(16,14,21,90,4)}${florets(38,4,11,34,21)}${lf(76,122,16,-2.5)}${lf(88,114,14,-1.9)}${florets(88,128,16,60,9)}`;
 return `<svg class="hy" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".08" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="1.6"/><feGaussianBlur stdDeviation=".18"/></filter><g filter="url(#${id})">${art}</g></svg>`}

/* modern grid: hairline columns and rows, with the date as big numerals */
const grid=k=>`<svg class="gd" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><g stroke="#111" stroke-width=".6" vector-effect="non-scaling-stroke"><path d="M7 0V140M93 0V140M0 8H100M0 132H100"/>${k?'':'<path d="M50 8V20M0 20H100"/>'}</g><rect x="${k?86:86}" y="${k?8:8}" width="7" height="${k?4:4}" fill="#c8322a"/></svg>`;

/* 76 · Golden Dome Skyline: sky-blue stock cut along a skyline of domes and minarets, gilded on the edge */
D['std-dome']={name:'Golden Dome Skyline',sub:'paper-sky76',cut:'cut-sky76',sur:'#efe9df',
 html:d=>`${skyline()}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-dome']={cal:'foil',f:'ruqaa',ink:'#263042',acc:'#8a6a2c',fin:'',mk:'gold',pd:"'Cinzel',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>skyline()};

/* 77 · Peony Bloom: blush stock with big peonies and buds gathered in two corners */
D['std-peony']={name:'Peony Bloom',sub:'paper-blush77',cut:'',sur:'#e6ddd8',
 html:d=>`${peonies(0,'pf')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-peony']={cal:'heart',f:'amiri',ink:'#4a2f33',acc:'#b45d74',fin:'',pd:"'Playfair Display',serif",ps:"'Pinyon Script',cursive",scr:1,deco:k=>peonies(1,'pf'+k)};

/* 78 · Copper Autumn Leaves: oat stock with copper foil leaves drifting down round the words */
D['std-copperleaf']={name:'Copper Autumn Leaves',sub:'paper-oat78',cut:'',sur:'#2f2a24',
 html:d=>`${leaves(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-copperleaf']={cal:'brush',f:'amiri',ink:'#4a2f1c',acc:'#a5582c',fin:'',pd:"'EB Garamond',serif",ps:"'Italianno',cursive",scr:1,deco:k=>leaves(1)};

/* 79 · Moroccan Tiles: white stock with a band of blue, green and saffron tiles at the top and the foot */
D['std-tiles']={name:'Moroccan Tiles',sub:'paper-white79',cut:'',sur:'#e3ddd2',
 html:d=>`${tiles(0,'tb')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-tiles']={cal:'stamp',f:'ruqaa',ink:'#1c3552',acc:'#1c4a7a',fin:'',pd:"'Libre Caslon Display',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>tiles(1,'tb'+k)};

/* 80 · Bamboo Calm: a tall celadon card with bamboo stalks and leaves rising along the left side */
D['std-bamboo']={name:'Bamboo Calm',sub:'paper-celadon80',cut:'cut-tall80',sur:'#d6d0c2',
 html:d=>`${bamboo(0,'bf')}${bis(d)}<p class="sd">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><i class="rl"></i><p class="dt">${esc(d.wd)}<br>${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-bamboo']={cal:'dot',dotInk:'#e8efe3',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#2a2a24',acc:'#3e5a3a',fin:'',pd:"'Tenor Sans',sans-serif",ps:"'Allura',cursive",up:1,light:1,deco:k=>bamboo(1,'bf'+k)};

/* 81 · Night Sky Constellation: indigo stock, a field of stars and a constellation drawn from one initial to the other */
D['std-sapphirenight']={name:'Night Sky Constellation',sub:'paper-indigo81',cut:'',sur:'#cbc6bb',
 html:d=>`${sky(d,0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm foil-silver">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('cream')}`};
AT['std-sapphirenight']={cal:'ring',f:'amiri',ink:'#eef1f7',acc:'#e7cf92',fin:'foil-silver',mk:'cream',pd:"'Cormorant Garamond',serif",ps:"'Great Vibes',cursive",scr:1,deco:(k,d)=>sky(d,1)};

/* 82 · Satin Bow: ivory stock with a sage satin ribbon across the top, tied in a bow */
D['std-ribbonbow']={name:'Satin Bow',sub:'paper-ivory82',cut:'',sur:'#2f2b28',
 html:d=>`${bow(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-ribbonbow']={cal:'heart',f:'amiri',ink:'#3b2f2a',acc:'#6f8269',fin:'',pd:"'Bodoni Moda',serif",ps:"'Parisienne',cursive",scr:1,deco:k=>bow(1)};

/* 83 · Gold Arabic Border: black stock framed by a gold border of a repeated du'a for the couple */
D['std-goldarabic']={name:'Gold Arabic Border',sub:'paper-black83',cut:'',sur:'#e3dccf',
 html:d=>`${aborder(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-goldarabic']={cal:'foil',f:'ruqaa',ink:'#f3ead6',acc:'#d9b86c',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>aborder(1)};

/* 84 · Hydrangea Blue: deckled white stock with hydrangea clusters washed in blue and lilac */
D['std-hydrangea']={name:'Hydrangea Blue',sub:'paper-white84',cut:'deckle',sur:'#e2e4e6',
 html:d=>`${hydrangea(0,'hf')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-hydrangea']={cal:'brush',f:'amiri',ink:'#26344a',acc:'#5a77aa',fin:'',pd:"'Gilda Display',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>hydrangea(1,'hf'+k)};

/* 85 · Modern Grid: off-white stock set on an editorial grid, the day in big signal-red numerals */
D['std-brutalist']={name:'Modern Grid',sub:'paper-offwhite85',cut:'',sur:'#a9a59d',
 html:d=>`${grid(0)}<p class="k">Save the Date</p>${bis(d)}<p class="num">${two(d.D)}</p><p class="yr">${two(d.M)} / ${d.Y}</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${esc(d.mon)}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-brutalist']={cal:'dot',dotInk:'#f2f0eb',f:'kufi',ink:'#111111',acc:'#c8322a',fin:'',pd:"'Syne',sans-serif",ps:"'Cormorant Garamond',serif",ss:"'Syne',sans-serif",up:1,deco:k=>grid(1)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();