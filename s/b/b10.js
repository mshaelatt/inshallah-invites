/* Save the Date · batch 10 (templates 106-115). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b10.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place}=L,D={},AT={};
const f2=n=>n.toFixed(2);
const SV=(cls,inner,vb='0 0 100 140')=>`<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
const names=(d,amp='&amp;',ac='')=>`<h1 class="nm">${esc(d.g)}<span${ac?` class="${ac}"`:''}>${amp}</span>${esc(d.b)}</h1>`;
const dline=d=>`<p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`;
const seal=d=>`<div class="seal"><b>${esc(d.m1)}</b><i>&amp;</i><b>${esc(d.m2)}</b></div>`;

/* mother-of-pearl arch: an opal sheen inside the arch, a string of small pearls round it */
const ARCH='M0 140V50A50 50 0 0 1 100 50V140Z';
const pearlDot=(x,y,r,id)=>`<circle cx="${f2(x)}" cy="${f2(y)}" r="${r}" fill="url(#${id})"/>`;
function pearl(k){const o='op106'+k,p='pr106'+k,b='pb106'+k;
 let g=`<defs><linearGradient id="${o}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3ea"/><stop offset=".25" stop-color="#e2edf6"/><stop offset=".5" stop-color="#e5f3ea"/><stop offset=".72" stop-color="#f4eedf"/><stop offset="1" stop-color="#ebe2f4"/></linearGradient>
 <radialGradient id="${p}" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ebe6ee"/><stop offset="1" stop-color="#b9b2c0"/></radialGradient>
 <filter id="${b}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>`;
 g+=`<path d="M6 134V50A44 44 0 0 1 94 50V134Z" fill="url(#${o})" fill-opacity=".7"/>`;
 g+=`<g filter="url(#${b})" fill="#fff" fill-opacity=".7"><path d="M14 40C30 22 58 18 82 32L80 40C58 28 34 30 18 48Z"/><path d="M10 96C34 84 66 88 92 74L92 84C66 98 34 94 10 106Z" fill-opacity=".55"/></g>`;
 g+=`<g filter="url(#${b})" fill-opacity=".22"><circle cx="24" cy="78" r="9" fill="#f3c9d8"/><circle cx="76" cy="60" r="10" fill="#c9e2f0"/><circle cx="62" cy="118" r="11" fill="#cfeadb"/></g>`;
 g+=`<path d="M6 134V50A44 44 0 0 1 94 50V134Z" fill="none" stroke="url(#g-silver)" stroke-width=".55"/><path d="M8.4 131.6V50A41.6 41.6 0 0 1 91.6 50V131.6Z" fill="none" stroke="#a7a0ad" stroke-width=".18"/>`;
 const n=k?18:24;for(let i=0;i<=n;i++){const a=Math.PI+i/n*Math.PI;g+=pearlDot(50+Math.cos(a)*47,50+Math.sin(a)*47*1,k?.9:1.15,p)}
 for(let y=56;y<=134;y+=k?7.6:6){g+=pearlDot(3,y,k?.9:1.15,p)+pearlDot(97,y,k?.9:1.15,p)}
 g+=pearlDot(50,k?4.6:4.4,k?1.6:2,p);
 return SV('pa',g)}

/* cobalt pottery: hand-brushed blue petals, a rosette medallion and banded rims, like painted glaze */
function brushRow(y,dir,n,s){let g='';const w=100/n;for(let i=0;i<n;i++){const x=w*(i+.5);g+=`<path d="${leaf(x,y,s,dir>0?Math.PI/2:-Math.PI/2,.42)}" fill-opacity="${f2(.75+rnd(i*3+y)*.25)}"/><circle cx="${f2(x+w/2)}" cy="${f2(y+dir*s*.35)}" r="${f2(s*.14)}"/>`}return g}
function rosette(cx,cy,r){let g=`<circle cx="${cx}" cy="${cy}" r="${f2(r)}" fill="none" stroke-width="${f2(r*.07)}"/><circle cx="${cx}" cy="${cy}" r="${f2(r*.86)}" fill="none" stroke-width="${f2(r*.025)}"/>`;
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;g+=`<path d="${leaf(cx,cy,r*.74,a,.4)}" fill-opacity=".9"/>`}
 for(let i=0;i<8;i++){const a=(i+.5)/8*Math.PI*2;g+=`<path d="${leaf(cx,cy,r*.46,a,.36)}" fill="#fafafa"/><path d="${leaf(cx,cy,r*.4,a,.28)}" fill-opacity=".55"/>`;
  g+=`<circle cx="${f2(cx+Math.cos(a)*r*.7)}" cy="${f2(cy+Math.sin(a)*r*.7)}" r="${f2(r*.05)}"/>`}
 return g+`<circle cx="${cx}" cy="${cy}" r="${f2(r*.2)}" fill="#fafafa"/><circle cx="${cx}" cy="${cy}" r="${f2(r*.12)}"/>`}
function cobalt(k){const C='#1f3f9a';let g=`<g fill="${C}" stroke="${C}" filter="url(#watercolour)">`;
 g+=`<path d="M4 4H96" stroke-width="1.4"/><path d="M4 6.8H96" stroke-width=".35"/>${brushRow(7.4,1,k?9:11,k?4.6:5.4)}`;
 g+=`<path d="M4 136H96" stroke-width="1.4"/><path d="M4 133.2H96" stroke-width=".35"/>${brushRow(132.6,-1,k?9:11,k?4.6:5.4)}`;
 if(!k)g+=rosette(50,31,13);else g+=`<g transform="translate(50 ${k%2?122:18})">${[0,1,2,3,4,5].map(i=>`<path d="${leaf(0,0,3.2,i/6*Math.PI*2,.42)}"/>`).join('')}</g>`;
 return SV('cb',g+'</g>')}

/* golden hour: low sun from the top corner, soft light streaks and lens glow */
function golden(k){const r='gr108'+k,b='gb108'+k,s='gs108'+k;const sx=k%2?14:86,sy=k?10:14,fl=sx>50?-1:1;
 let g=`<defs><radialGradient id="${r}"><stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/><stop offset=".35" stop-color="#f6cf86" stop-opacity=".55"/><stop offset="1" stop-color="#f0b45a" stop-opacity="0"/></radialGradient>
 <linearGradient id="${s}" x1="${sx>50?1:0}" y1="0" x2="${sx>50?0:1}" y2="1"><stop offset="0" stop-color="#fbe3a8" stop-opacity=".9"/><stop offset=".55" stop-color="#f2c474" stop-opacity=".35"/><stop offset="1" stop-color="#f0b45a" stop-opacity="0"/></linearGradient>
 <filter id="${b}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter></defs>`;
 g+=`<g filter="url(#${b})">`;[[-.9,8],[-.55,5],[-.2,10],[.15,4],[.45,7]].forEach(([a,w],i)=>{const ang=(fl<0?Math.PI*.72:Math.PI*.28)+a*.5*fl,L=k?120:170,ex=sx+Math.cos(ang)*L,ey=sy+Math.sin(ang)*L,nx=-Math.sin(ang)*w,ny=Math.cos(ang)*w;
  g+=`<path d="M${f2(sx)} ${f2(sy)}L${f2(ex+nx)} ${f2(ey+ny)}L${f2(ex-nx)} ${f2(ey-ny)}Z" fill="url(#${s})" fill-opacity="${i%2?.5:.75}"/>`});
 g+=`</g><circle cx="${sx}" cy="${sy}" r="${k?20:28}" fill="url(#${r})"/>`;
 const tx=100-sx,ty=k?120:118;[[.42,3.2,'#f2c46d',.22],[.6,1.6,'#fff1c9',.5],[.78,5.6,'#f0b45a',.14]].forEach(([t,rr,c,o])=>{const x=sx+(tx-sx)*t,y=sy+(ty-sy)*t;g+=`<circle cx="${f2(x)}" cy="${f2(y)}" r="${rr}" fill="${c}" fill-opacity="${o}"/>`});
 const t=.9,hx=sx+(tx-sx)*t,hy=sy+(ty-sy)*t;g+=`<polygon points="${[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return f2(hx+Math.cos(a)*3.4)+','+f2(hy+Math.sin(a)*3.4)}).join(' ')}" fill="none" stroke="#e9b867" stroke-opacity=".45" stroke-width=".35"/>`;
 return SV('gh8',g)}

/* charcoal & rose: one rose drawn in a continuous dusty-pink line */
function roseLine(x,y,s,a,stem){const R='#d9a9a3';let g=`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="none" stroke="${R}" stroke-linecap="round" stroke-linejoin="round" stroke-width="${f2(.55/s)}">`;
 g+=`<path d="M0 -1C2 -2 3 0 1.5 1.5C0 3 -3 2 -3 -.5C-3 -3.5 1 -5 3.5 -3.5C6 -2 5.5 2.5 3 4.5"/>`;
 g+=`<path d="M-6 -2C-7 -7 -1 -9 3 -7.5C7 -6 8 -2 7 1"/><path d="M-7 0C-9 5 -4 9 1 8.5C5 8 8 5 7.5 1"/><path d="M-3 -6.5C-5 -4 -6 0 -4 3"/>`;
 g+=`<path d="M-9 -3C-11 -10 -3 -13 4 -11C9 -9.5 11 -4 10 1C9 7 4 11 -2 10.5C-7 10 -10 6 -9.5 1"/><path d="M-9 -3C-8 -1 -8.5 0 -9.5 1"/>`;
 if(stem){g+=`<path d="M-3 10.4C-6 13 -8 12.6 -9.6 11.4M1 10.6C3 13.4 6 13.6 8 12.4"/><path d="M-1 10.8C-1.4 22 -4 32 -2 44"/>`;
  g+=`<path d="${leaf(-1.8,22,9,-2.6,.42)}"/><path d="M-1.8 22L-8.6 16.6"/><path d="${leaf(-2.6,31,8,-.4,.42)}"/><path d="M-2.6 31L4 28"/><path d="M-1.4 16C2 14.6 3.6 12.6 4.2 10.6"/>`}
 return g+'</g>'}
const bud=(x,y,s,a)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="none" stroke="#d9a9a3" stroke-width="${f2(.5/s)}" stroke-linecap="round"><path d="M0 -6C-3 -4 -3.4 1 0 3C3.4 1 3 -4 0 -6Z"/><path d="M0 -6C1 -3 1 0 0 3"/><path d="M-2.4 1.6C-3.6 3 -4 4 -4.4 5M2.4 1.6C3.6 3 4 4 4.4 5"/><path d="M0 3C0 10 1.4 16 0 22"/><path d="${leaf(0.4,12,5,.5,.42)}"/></g>`;
function charrose(k){let g='';
 if(!k)g=roseLine(84,116,1.7,-28,1)+bud(11,15,.95,24)+`<path d="M8 8H38M8 8V38M92 132H62M92 132V102" stroke="#d9a9a3" stroke-opacity=".5" stroke-width=".25"/>`;
 else g=k%2?roseLine(89,126,1.15,-30,1):bud(14,18,1.1,28)+bud(88,124,1,-150);
 return SV('cr',g)}

/* repeating archways: a terracotta arcade running along the foot of the card */
function arcade(top,n,ah,ow){const T='#a0522d',g0=(100-n*ow)/(n+1);let holes='',caps='';
 for(let i=0;i<n;i++){const x=g0+i*(ow+g0),r=ow/2,sp=top+ah+r;holes+=`M${f2(x)} 140V${f2(sp)}A${f2(r)} ${f2(r)} 0 0 1 ${f2(x+ow)} ${f2(sp)}V140Z`;
  caps+=`<path d="M${f2(x-.6)} ${f2(sp)}H${f2(x+ow+.6)}" stroke="${T}" stroke-width=".5"/><path d="M${f2(x+r)} ${f2(sp-r-.2)}l1.1 -1.5l-1.1 -1.5l-1.1 1.5Z" fill="#e8d9bd"/>`}
 const shade=`<path d="M0 ${top}H100V140H0Z" fill="#e8d9bd"/><path d="${holes}" fill="#d8c3a0" fill-opacity=".45"/>`;
 return `${shade}<path d="M0 ${top}H100V140H0Z${holes}" fill="${T}" fill-rule="evenodd"/>${caps}<path d="M0 ${f2(top-2.4)}H100" stroke="${T}" stroke-width=".7"/><path d="M0 ${f2(top-1)}H100" stroke="${T}" stroke-width=".2"/>`
  +Array.from({length:17},(_,i)=>`<path d="M${f2(3+i*5.875)} ${f2(top-5)}l1.2 1.4l-1.2 1.4l-1.2 -1.4Z" fill="${T}"/>`).join('')}
function archways(k){return SV('aw',k?arcade(118,9,6,7.4)+`<path d="M8 8H92" stroke="#a0522d" stroke-width=".3"/>`:arcade(100,7,14,9.6)+`<path d="M8 8H92M8 9.6H92" stroke="#a0522d" stroke-width=".3"/>`)}

/* royal blue velvet: a fine silver border, star corners and a silver crest */
function vborder(k){let g=`<rect x="5" y="5" width="90" height="130" fill="none" stroke="url(#g-silver)" stroke-width=".5"/><rect x="6.6" y="6.6" width="86.8" height="126.8" fill="none" stroke="url(#g-silver)" stroke-width=".18"/>`;
 [[5,5],[95,5],[5,135],[95,135]].forEach(([x,y])=>{g+=`<path d="${star8(x,y,2.4,.5)}" fill="url(#g-silver)"/><path d="${star8(x,y,.9,.5)}" fill="#1b2a6b"/>`});
 [[50,5],[50,135]].forEach(([x,y])=>{g+=`<path d="M${x-3.4} ${y}L${x} ${y-1.4}L${x+3.4} ${y}L${x} ${y+1.4}Z" fill="url(#g-silver)"/>`});
 if(k)g+=`<path d="M38 ${k%2?18:122}H46M54 ${k%2?18:122}H62" stroke="url(#g-silver)" stroke-width=".3"/><path d="${star8(50,k%2?18:122,1.8,.5)}" fill="url(#g-silver)"/>`;
 return SV('vb',g)}
function vcrest(d,cls=''){let lv='';for(let s=-1;s<=1;s+=2)for(let i=0;i<8;i++){const a=Math.PI/2+s*(.28+i*.22),x=30+Math.cos(a)*25,y=36+Math.sin(a)*29;lv+=`<path d="${leaf(x,y,6,a+s*1.85,.34)}"/>`}
 return `<div class="vcrest ${cls}"><svg viewBox="0 0 60 70" aria-hidden="true"><g fill="url(#g-silver)">${lv}<path d="${star8(30,4.4,3.6,.5)}"/></g><ellipse cx="30" cy="36" rx="19" ry="24" fill="none" stroke="url(#g-silver)" stroke-width="1"/><ellipse cx="30" cy="36" rx="16.4" ry="21.4" fill="none" stroke="url(#g-silver)" stroke-width=".35"/></svg><b class="foil-silver">${esc(d.m1)}</b><b class="foil-silver">${esc(d.m2)}</b></div>`}

/* woven rattan: a basket-weave border of cane strands round a cream panel */
function rattan(k){const id='wv112'+k,B='#7a5630';let t='';
 for(let i=0;i<3;i++){t+=`<rect x=".1" y="${f2(i+.08)}" width="2.8" height=".84" rx=".42" fill="#e3c590"/><rect x="${f2(3+i+.08)}" y=".1" width=".84" height="2.8" rx=".42" fill="#d4b175"/><rect x="${f2(i+.08)}" y="3.1" width=".84" height="2.8" rx=".42" fill="#d4b175"/><rect x="3.1" y="${f2(3+i+.08)}" width="2.8" height=".84" rx=".42" fill="#e3c590"/>`}
 const w=k?6:8,o=`M8 .6H92A7.4 7.4 0 0 1 99.4 8V132A7.4 7.4 0 0 1 92 139.4H8A7.4 7.4 0 0 1 .6 132V8A7.4 7.4 0 0 1 8 .6Z`,
  ix=w,iy=w,iw=100-2*w,ih=140-2*w,inn=`M${ix+2} ${iy}H${ix+iw-2}A2 2 0 0 1 ${ix+iw} ${iy+2}V${iy+ih-2}A2 2 0 0 1 ${ix+iw-2} ${iy+ih}H${ix+2}A2 2 0 0 1 ${ix} ${iy+ih-2}V${iy+2}A2 2 0 0 1 ${ix+2} ${iy}Z`;
 return SV('rt',`<defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#8e683c"/>${t}</pattern></defs><path d="${o}${inn}" fill="url(#${id})" fill-rule="evenodd"/><path d="${o}" fill="none" stroke="${B}" stroke-width=".7"/><path d="${inn}" fill="none" stroke="${B}" stroke-width=".9"/><path d="${inn}" fill="none" stroke="#f1e6cf" stroke-width=".25" transform="translate(.5 .5) scale(.99 .993)"/><path d="M${ix+1.6} ${iy+1.6}H${ix+iw-1.6}V${iy+ih-1.6}H${ix+1.6}Z" fill="none" stroke="${B}" stroke-width=".2" stroke-dasharray="1.2 .8"/>`)}

/* emerald marble: pale and gold veining across green stone, gilded edges */
function vein(seed,x0,y0,x1,y1,j,col,w,op){let p=`M${f2(x0)} ${f2(y0)}`;const n=9,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 for(let i=1;i<=n;i++){const t=i/n,o=(rnd(seed+i)-.5)*j,ct=(i-.5)/n,co=(rnd(seed+i*7)-.5)*j*1.4;p+=`Q${f2(x0+dx*ct+nx*co)} ${f2(y0+dy*ct+ny*co)} ${f2(x0+dx*t+nx*o)} ${f2(y0+dy*t+ny*o)}`}
 return `<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round"/>`}
function emarble(k){const b='mb113'+k,s=k*31;let soft='';
 [[-6,20,106,70,14],[-6,96,106,58,12],[10,-6,70,146,16],[60,-6,104,80,9],[-6,128,60,146,8]].forEach(([a,b2,c,d2,j],i)=>{soft+=vein(s+i*11,a,b2,c,d2,j,'#d3eadb',i%2?.9:.6,.32)+vein(s+i*13+5,a+4,b2+3,c+3,d2-4,j*.7,'#a9d0b8',.3,.4)});
 const gold=vein(s+70,-6,44,106,104,10,'url(#g-gold)',.45,.9)+vein(s+90,30,-6,96,60,8,'url(#g-gold)',.3,.8);
 return SV('em',`<defs><filter id="${b}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".6"/></filter></defs><g filter="url(#${b})">${soft}</g>${gold}<rect x="1.1" y="1.1" width="97.8" height="137.8" fill="none" stroke="url(#g-gold)" stroke-width="2.2"/><rect x="5.4" y="5.4" width="89.2" height="129.2" fill="none" stroke="url(#g-gold)" stroke-width=".3"/>`)}

/* quill & parchment: a long feather quill in iron-gall ink, a few blots, a red wax seal */
function quill(x0,y0,x1,y1,s){const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,I='#2a1e12';let vane='',barbs='',edgeA='',edgeB='';
 const P=t=>[x0+dx*t,y0+dy*t];const prof=(t,side)=>{if(t<.2)return 0;const u=(t-.2)/.8;return (side>0?7.4:4.6)*s*Math.pow(Math.sin(Math.PI*Math.min(1,u*1.08)),.7)*(1-u*.25)};
 const pts=[];for(let i=0;i<=40;i++){const t=.2+i/40*.8;pts.push(t)}
 [1,-1].forEach(side=>{let e='';pts.forEach((t,i)=>{const [px,py]=P(t),l=prof(t,side),bx=px+(nx*side*.86+ux*.5)*l,by=py+(ny*side*.86+uy*.5)*l;e+=(i?'L':'M')+f2(bx)+' '+f2(by);
   if(i%1===0&&!((side>0&&(i===14||i===15))||(side<0&&i===26)))barbs+=`<path d="M${f2(px)} ${f2(py)}L${f2(bx)} ${f2(by)}" stroke="${I}" stroke-width="${f2(.13*s)}" stroke-opacity=".6"/>`});
  side>0?edgeA=e:edgeB=e});
 const [ax,ay]=P(.2),[ex,ey]=P(1);
 vane=`<path d="${edgeA}L${f2(ex)} ${f2(ey)}L${edgeB.slice(1).split('L').reverse().join('L')}L${f2(ax)} ${f2(ay)}Z" fill="#e4d5b5" fill-opacity=".85"/>`;
 const [cx,cy]=P(.2);return `${vane}${barbs}<path d="${edgeA}" fill="none" stroke="${I}" stroke-width="${f2(.18*s)}" stroke-opacity=".55"/><path d="${edgeB}" fill="none" stroke="${I}" stroke-width="${f2(.18*s)}" stroke-opacity=".55"/>
 <path d="M${f2(x0+ux*2*s)} ${f2(y0+uy*2*s)}L${f2(ex)} ${f2(ey)}" stroke="${I}" stroke-width="${f2(.45*s)}" stroke-linecap="round"/><path d="M${f2(x0+ux*2*s)} ${f2(y0+uy*2*s)}L${f2(cx)} ${f2(cy)}" stroke="#c9b48a" stroke-width="${f2(.9*s)}" stroke-linecap="round"/>
 <path d="M${f2(x0)} ${f2(y0)}L${f2(x0+ux*2.4*s+nx*.6*s)} ${f2(y0+uy*2.4*s+ny*.6*s)}L${f2(x0+ux*2.4*s-nx*.6*s)} ${f2(y0+uy*2.4*s-ny*.6*s)}Z" fill="${I}"/>`}
function blots(x,y,s){return [[0,0,1.3],[2.4,1,.5],[-1.8,1.6,.35],[1,-2,.3],[3.6,-.6,.22]].map(([a,b,r])=>`<circle cx="${f2(x+a*s)}" cy="${f2(y+b*s)}" r="${f2(r*s)}" fill="#2a1e12" fill-opacity=".8"/>`).join('')}
function quillart(k){if(!k)return SV('qa',quill(12,32,92,8,1.2)+blots(9,35,1)+`<path d="M14 40C30 38 44 43 58 39" fill="none" stroke="#2a1e12" stroke-opacity=".55" stroke-width=".35" stroke-linecap="round"/>`);
 return SV('qa',k%2?quill(58,132,94,108,.7)+blots(56,134,.6):quill(42,128,6,104,.7)+blots(44,130,.6))}

/* gold foil finale: gilded arch frame, a hexagon window holding the monogram, corner stars */
const hexPts=(cx,cy,r)=>[0,1,2,3,4,5].map(i=>{const a=Math.PI/180*(60*i-90);return `${f2(cx+r*Math.cos(a))},${f2(cy+r*Math.sin(a))}`}).join(' ');
function finale(k){let g=`<path d="M4.5 135.5V50A45.5 45.5 0 0 1 95.5 50V135.5Z" fill="none" stroke="url(#g-gold)" stroke-width="1.1"/><path d="M7 133V50A43 43 0 0 1 93 50V133Z" fill="none" stroke="url(#g-gold)" stroke-width=".25"/>`;
 [[11,129],[89,129]].forEach(([x,y])=>{g+=`<path d="${star8(x,y,2.8,.5)}" fill="url(#g-gold)"/>`});
 if(k)g+=`<polygon points="${hexPts(50,k%2?16:124,4.2)}" fill="none" stroke="url(#g-gold)" stroke-width=".45"/><polygon points="${hexPts(50,k%2?16:124,2.4)}" fill="url(#g-gold)"/>`;
 return SV('fn',g)}
const hexwin=d=>`<div class="hexw"><svg viewBox="0 0 40 44" aria-hidden="true"><polygon points="${hexPts(20,22,20)}" fill="url(#g-gold)"/><polygon points="${hexPts(20,22,18.4)}" fill="#fbf7ee"/><polygon points="${hexPts(20,22,16.2)}" fill="#f2e7cf" stroke="url(#g-gold)" stroke-width=".4"/></svg><b>${esc(d.m1)}</b><i>&amp;</i><b>${esc(d.m2)}</b></div>`;

/* 106 · Mother-of-Pearl Arch */
D['std-pearlarch']={name:'Mother-of-Pearl Arch',sub:'paper-pearl106',cut:'cut-arch106',sur:'#2c2a2f',
 html:d=>`${pearl(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-pearlarch']={cal:'ring',f:'amiri',ink:'#34323a',acc:'#7d7488',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,deco:k=>pearl(k+1)};

/* 107 · Cobalt Pottery */
D['std-cobalt']={name:'Cobalt Pottery',sub:'paper-white107',cut:'',sur:'#e5e0d8',
 html:d=>`${cobalt(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-cobalt']={cal:'dot',f:'ruqaa',ink:'#1f3f9a',acc:'#1f3f9a',fin:'',mk:'cobalt',pd:"'Libre Caslon Display',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>cobalt(k+1)};

/* 108 · Golden Hour */
D['std-goldenhour']={name:'Golden Hour',sub:'paper-cream108',cut:'',sur:'#e9dcc5',
 html:d=>`${golden(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}`};
AT['std-goldenhour']={cal:'foil',f:'amiri',ink:'#3a2a16',acc:'#a8792e',fin:'',pd:"'Playfair Display',serif",ps:"'Allura',cursive",scr:1,deco:k=>golden(k+1)};

/* 109 · Charcoal & Rose */
D['std-charcoalrose']={name:'Charcoal & Rose',sub:'paper-charcoal109',cut:'',sur:'#e3dcd6',
 html:d=>`${charrose(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}${mk('cream')}`};
AT['std-charcoalrose']={cal:'heart',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f1e9e2',acc:'#d9a9a3',fin:'',mk:'cream',pd:"'Bodoni Moda',serif",ps:"'Parisienne',cursive",scr:1,deco:k=>charrose(k+1)};

/* 110 · Repeating Archways */
D['std-archways']={name:'Repeating Archways',sub:'paper-ivory110',cut:'',sur:'#d8cdb9',
 html:d=>`${archways(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d)}${dline(d)}`};
AT['std-archways']={cal:'brush',f:'kufi',ink:'#3b2618',acc:'#a0522d',fin:'',pd:"'Italiana',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>archways(k+1)};

/* 111 · Royal Blue Velvet */
D['std-velvetblue']={name:'Royal Blue Velvet',sub:'paper-velvet111',cut:'',sur:'#d8d4cc',
 html:d=>`${vborder(0)}${vcrest(d)}${bis(d)}<p class="sd foil-silver">Save the Date</p>${names(d,'&amp;','foil-silver')}${dline(d)}${mk('silver')}`};
AT['std-velvetblue']={cal:'ring',f:'ruqaa',ink:'#f1eee6',acc:'#c9cdd3',fin:'foil-silver',mk:'silver',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>vborder(k+1)};

/* 112 · Woven Rattan */
D['std-wovenbasket']={name:'Woven Rattan',sub:'paper-rattan112',cut:'cut-round112',sur:'#f1ece2',
 html:d=>`${rattan(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'and')}${dline(d)}`};
AT['std-wovenbasket']={cal:'stamp',f:'amiri',ink:'#3a2d1d',acc:'#8a6236',fin:'',pd:"'Josefin Sans',sans-serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,deco:k=>rattan(k+1)};

/* 113 · Emerald Marble */
D['std-emeraldmarble']={name:'Emerald Marble',sub:'paper-emerald113',cut:'',sur:'#ddd3c3',
 html:d=>`${emarble(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}${mk('gold')}`};
AT['std-emeraldmarble']={cal:'foil',f:'ruqaa',ink:'#f4eee0',acc:'#dcc48a',fin:'foil-gold',mk:'gold',pd:"'Bodoni Moda',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>emarble(k+1)};

/* 114 · Quill & Parchment */
D['std-quill']={name:'Quill & Parchment',sub:'paper-parch114',cut:'cut-torn114',sur:'#3a2c20',
 html:d=>`${quillart(0)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'and')}${dline(d)}${seal(d)}`};
AT['std-quill']={cal:'brush',f:'ruqaa',ink:'#2a1e12',acc:'#8e2a1e',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Mrs Saint Delafield',cursive",scr:1,deco:k=>quillart(k+1)};

/* 115 · Gold Foil Finale */
D['std-finale']={name:'Gold Foil Finale',sub:'paper-cotton115',cut:'cut-arch115',sur:'#2c2722',
 html:d=>`${finale(0)}${hexwin(d)}${bis(d)}<p class="sd">Save the Date</p>${names(d,'&amp;','foil-gold')}${dline(d)}${seal(d)}`};
AT['std-finale']={cal:'foil',f:'amiri',ink:'#2b241b',acc:'#94692a',fin:'',mk:'gold',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>finale(k+1)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
