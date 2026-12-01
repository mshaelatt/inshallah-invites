/* Save the Date · batch 8 (templates 86-95). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b08.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);
const SV=(cls,inner,vb='0 0 100 140')=>`<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;

/* mughal charbagh: a garden plan seen from above, four beds cut by water channels round a central pool, in a sandstone frame */
function plan(cx,cy,s){const h=s/2,w=s*.07,q=(h-w)/2;let g=`<rect x="${f2(cx-h-1)}" y="${f2(cy-h-1)}" width="${f2(s+2)}" height="${f2(s+2)}" fill="#a2492f"/><rect x="${f2(cx-h)}" y="${f2(cy-h)}" width="${f2(s)}" height="${f2(s)}" fill="#efe6d2"/>`;
 [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const x0=cx+(a<0?-h+s*.05:w),y0=cy+(b<0?-h+s*.05:w),bw=h-w-s*.05;
  g+=`<rect x="${f2(x0)}" y="${f2(y0)}" width="${f2(bw)}" height="${f2(bw)}" fill="#3a5a3a"/><path d="M${f2(x0+bw/2)} ${f2(y0)}V${f2(y0+bw)}M${f2(x0)} ${f2(y0+bw/2)}H${f2(x0+bw)}" stroke="#efe6d2" stroke-width="${f2(s*.025)}"/>`;
  [[.25,.25],[.75,.25],[.25,.75],[.75,.75]].forEach(([u,v])=>{g+=`<circle cx="${f2(x0+bw*u)}" cy="${f2(y0+bw*v)}" r="${f2(bw*.12)}" fill="#5f8a55"/>`})});
 g+=`<path d="M${f2(cx)} ${f2(cy-h+.4)}V${f2(cy+h-.4)}M${f2(cx-h+.4)} ${f2(cy)}H${f2(cx+h-.4)}" stroke="#6f9fb5" stroke-width="${f2(w*.8)}"/><path d="M${f2(cx)} ${f2(cy-h+.4)}V${f2(cy+h-.4)}M${f2(cx-h+.4)} ${f2(cy)}H${f2(cx+h-.4)}" stroke="#bcdbe6" stroke-width="${f2(w*.22)}"/>`;
 g+=`<path d="${star8(cx,cy,s*.13,.82)}" fill="#a2492f"/><path d="${star8(cx,cy,s*.1,.82)}" fill="#8fbccd"/><circle cx="${f2(cx)}" cy="${f2(cy)}" r="${f2(s*.025)}" fill="#fff"/>`;
 [[0,-1],[0,1],[-1,0],[1,0]].forEach(([a,b])=>{const x=cx+a*h,y=cy+b*h,r=s*.05;g+=`<rect x="${f2(x-r)}" y="${f2(y-r)}" width="${f2(r*2)}" height="${f2(r*2)}" fill="#a2492f"/><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r*.6)}" fill="url(#g-gold)"/>`});
 return g}
function sandframe(){let s=`<path d="M3 3H97V137H3ZM6.2 6.2V133.8H93.8V6.2Z" fill="#a2492f" fill-rule="evenodd"/><path d="M4.6 4.6H95.4V135.4H4.6Z" fill="none" stroke="#efe6d2" stroke-width=".35"/><path d="M8 8H92V132H8Z" fill="none" stroke="url(#g-gold)" stroke-width=".45"/>`;
 for(let i=0;i<9;i++){const x=10+i*10;s+=`<path d="${star8(x,4.6,1,.55)}" fill="#efe6d2"/><path d="${star8(x,135.4,1,.55)}" fill="#efe6d2"/>`}
 for(let i=0;i<13;i++){const y=10+i*10;s+=`<path d="${star8(4.6,y,1,.55)}" fill="#efe6d2"/><path d="${star8(95.4,y,1,.55)}" fill="#efe6d2"/>`}
 return s}
const charbagh=k=>SV('cb',`${sandframe()}${k?plan(50,17,15):plan(50,25,30)}`);

/* lavender: sprigs of buds on slim stems, gathered and tied with a lilac ribbon */
function sprig(x,y,len,a,seed){const c=Math.cos(a),s=Math.sin(a),ex=x+c*len,ey=y+s*len;let g=`<path d="M${f2(x)} ${f2(y)}L${f2(ex)} ${f2(ey)}" stroke="#7c8a6e" stroke-width=".45" stroke-linecap="round"/>`;
 const n=11;for(let i=0;i<n;i++){const t=.48+i/n*.52,px=x+c*len*t,py=y+s*len*t,sz=1.25*(1-i/n*.55);[1,-1].forEach(sg=>{const b=a+sg*(.5+rnd(seed+i)*.2),bx=px+Math.cos(b)*sz*.6,by=py+Math.sin(b)*sz*.6;
  g+=`<ellipse cx="${f2(bx)}" cy="${f2(by)}" rx="${f2(sz*.62)}" ry="${f2(sz*.38)}" transform="rotate(${f2(b*180/Math.PI)} ${f2(bx)} ${f2(by)})" fill="${(i+(sg>0?1:0))%2?'#8d7bb0':'#a796c7'}"/>`})}
 return g+`<ellipse cx="${f2(ex)}" cy="${f2(ey)}" rx=".8" ry=".5" transform="rotate(${f2(a*180/Math.PI)} ${f2(ex)} ${f2(ey)})" fill="#6f5d98"/>`}
function tie(x,y,sc){return `<g transform="translate(${x} ${y}) scale(${sc})"><path d="M0 0C-4 -4 -9 -3 -8 1C-7 4 -3 2 0 0ZM0 0C4 -4 9 -3 8 1C7 4 3 2 0 0Z" fill="#c2b3dc" stroke="#8d7bb0" stroke-width=".3"/><path d="M0 0C-2 4 -4 8 -6 11M0 0C1.5 4 3 8 5.4 11.4" fill="none" stroke="#c2b3dc" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="0" cy="0" rx="1.4" ry="1.1" fill="#a796c7"/></g>`}
function lavender(k){if(!k){let g='';const A=[-1.92,-1.8,-1.68,-1.57,-1.46,-1.34,-1.22];A.forEach((a,i)=>{const len=34+rnd(i+3)*6;g+=`<path d="M50 120L${f2(50-Math.cos(a)*14)} ${f2(120-Math.sin(a)*14)}" stroke="#7c8a6e" stroke-width=".45"/>`+sprig(50,120,len,a,i*7)});return SV('lv',g+tie(50,120,.9))}
 let g='';[-.22,-.1,.04,.16].forEach((a,i)=>{g+=sprig(52,130,26+rnd(i)*5,a,i*5)+sprig(48,130,26+rnd(i+9)*5,Math.PI-a,i*9)});return SV('lv',g+tie(50,130,.6))}

/* onyx & gold: black marble crossed by gold and smoke veins */
function vein(x,y,a,len,seed,w){let p=`M${f2(x)} ${f2(y)}`;for(let i=0;i<24;i++){a+=(rnd(seed+i)-.5)*.7;x+=Math.cos(a)*len/24;y+=Math.sin(a)*len/24;p+=`L${f2(x)} ${f2(y)}`}return p}
function onyx(k){const s=k*31;let g='';
 [[-4,20,.5,150,s+1,.25],[104,8,2.4,140,s+5,.18],[-4,96,-.3,130,s+9,.22],[30,144,-1.2,120,s+13,.15]].forEach(([x,y,a,l,sd,o])=>{g+=`<path d="${vein(x,y,a,l,sd)}" fill="none" stroke="#d8d4cc" stroke-opacity="${f2(o*.6)}" stroke-width="1"/>`});
 [[-4,30,.45,150,s+2,.45],[104,70,2.7,120,s+6,.35],[-4,118,-.35,110,s+11,.3],[60,-4,1.7,60,s+17,.25]].forEach(([x,y,a,l,sd,w])=>{const p=vein(x,y,a,l,sd);g+=`<path d="${p}" fill="none" stroke="url(#g-gold)" stroke-width="${w}" stroke-linejoin="round"/><path d="${vein(x+.6,y+.4,a+.15,l*.4,sd+40)}" fill="none" stroke="url(#g-gold)" stroke-width="${f2(w*.4)}"/>`});
 return SV('ox',`<defs><radialGradient id="oxr${k}" cx="50%" cy="50%" r="60%"><stop offset=".3" stop-color="#000"/><stop offset=".75" stop-color="#fff"/></radialGradient><mask id="oxm${k}"><rect width="100" height="140" fill="url(#oxr${k})"/></mask></defs><g mask="url(#oxm${k})">${g}</g><path d="M6 6H94V134H6Z" fill="none" stroke="url(#g-gold)" stroke-width=".35"/>`)}

/* seashell shore: the card's top is cut as a scallop shell, ribs fan down from it; shells rest on a wave line */
const SHELL='M0 22.0Q7.1 11.9 14.3 15.9Q21.4 6.3 28.6 11.1Q35.7 2.4 42.9 8.4Q50.0 1.0 57.1 8.4Q64.3 2.4 71.4 11.1Q78.6 6.3 85.7 15.9Q92.9 11.9 100.0 22.0';
const RIBX=[14.3,28.6,42.9,57.1,71.4,85.7],RIBY=[15.9,11.1,8.4,8.4,11.1,15.9];
function scallop(x,y,r,a){let g=`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})"><path d="M0 4L-4.6 -1.6Q-3 -5 0 -5.4Q3 -5 4.6 -1.6Z" fill="#f1d3c6" stroke="#c99482" stroke-width=".3"/>`;
 for(let i=-3;i<=3;i++)g+=`<path d="M0 4L${f2(i*1.4)} ${f2(-5+Math.abs(i)*.6)}" stroke="#c99482" stroke-width=".22"/>`;
 return g+`<path d="M-1.6 3.4L-2.6 5H2.6L1.6 3.4" fill="#e2b8a8" stroke="#c99482" stroke-width=".25"/></g>`}
function snail(x,y,r,a){return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})"><path d="M-5 2C-5 -3 0 -5 3 -3C6 -1 5 3 2 3C-.5 3 -1 0 1 -.6C2.4 -1 3 .6 2 1.2" fill="#f6e4da" stroke="#b88676" stroke-width=".35" stroke-linecap="round"/><path d="M-5 2L-6.4 3.6L-2 3Z" fill="#e2b8a8"/></g>`}
const wave=(y,amp)=>{let p=`M4 ${y}`;for(let x=4;x<96;x+=8)p+=`q2 ${-amp} 4 0t4 0`;return `<path d="${p}" fill="none" stroke="#9fb9bd" stroke-width=".5" stroke-linecap="round"/><path d="${p.replace(`M4 ${y}`,`M4 ${y+2.2}`)}" fill="none" stroke="#9fb9bd" stroke-opacity=".5" stroke-width=".3" stroke-linecap="round"/>`};
function shore(k){const ribs=`<defs><linearGradient id="sh-f${k}" x1="0" y1="0" x2="0" y2="140" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#c99482" stop-opacity=".55"/><stop offset=".32" stop-color="#c99482" stop-opacity="0"/></linearGradient></defs>`+
 RIBX.map((x,i)=>`<path d="M${x} ${RIBY[i]}L${f2(50+(x-50)*.2)} 150" stroke="url(#sh-f${k})" stroke-width=".5"/>`).join('')+`<path d="${SHELL}" fill="none" stroke="#e2b8a8" stroke-width="1.1"/>`;
 const sea=k?`${wave(128,1.6)}${scallop(84,121.6,1.1,12)}${snail(16,123.4,.9,-6)}`:`${wave(120,1.8)}${scallop(70,112,1.6,-10)}${scallop(31,113.4,1.1,16)}${snail(84,114.6,1.1,4)}${snail(18,115.6,.8,-14)}`;
 return SV('ss',ribs+sea)}

/* kashmiri shawl: a woven paisley border in gold, green and ivory on deep red */
function boteh(x,y,s,a,fill,inner){return `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${a}) scale(${s})"><path d="M0 1C-.62 1 -.8 .24 -.44 -.28C-.18 -.66 .2 -.8 .34 -1.14C.36 -.72 .58 -.3 .58 .2C.58 .7 .36 1 0 1Z" fill="${fill}" stroke="#f3e6c8" stroke-width=".05"/><path d="M0 .7C-.36 .7 -.48 .22 -.26 -.12C-.1 -.36 .16 -.42 .26 -.62C.28 -.32 .38 -.06 .38 .24C.38 .54 .22 .7 0 .7Z" fill="${inner}"/><circle cx=".03" cy=".3" r=".14" fill="#f3e6c8"/></g>`}
function shawl(k){let g=`<path d="M3 3H97V137H3ZM13 13V127H87V13Z" fill="#5c1212" fill-rule="evenodd"/><path d="M3.8 3.8H96.2V136.2H3.8ZM12.2 12.2H87.8V127.8H12.2Z" fill="none" stroke="url(#g-gold)" stroke-width=".4"/>`;
 for(let i=0;i<8;i++){const x=12+i*10.8;g+=boteh(x+1,8,3.6,90,'url(#g-gold)',i%2?'#3c6a3e':'#7a1b1b')+boteh(x+1,132,3.6,-90,'url(#g-gold)',i%2?'#7a1b1b':'#3c6a3e')}
 for(let i=0;i<11;i++){const y=17+i*10.6;g+=boteh(8,y,3.6,0,'url(#g-gold)',i%2?'#3c6a3e':'#7a1b1b')+boteh(92,y,3.6,180,'url(#g-gold)',i%2?'#7a1b1b':'#3c6a3e')}
 [[8,8],[92,8],[8,132],[92,132]].forEach(([x,y])=>{g+=`<path d="${star8(x,y,3.4,.55)}" fill="#f3e6c8"/><circle cx="${x}" cy="${y}" r="1.2" fill="#3c6a3e"/>`});
 if(!k)g+=boteh(50,30,7,0,'none','none').replace('fill="none" stroke="#f3e6c8" stroke-width=".05"','fill="none" stroke="url(#g-gold)" stroke-width=".06"')+`<path d="M38 38H62" stroke="url(#g-gold)" stroke-width=".3"/>`;
 return SV('ks',g)}

/* garden gingham: a sage gingham band with a single daisy */
function gingham(y0,h,id){return `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#fafaf6"/><rect width="2.5" height="5" fill="#9db497" fill-opacity=".45"/><rect width="5" height="2.5" fill="#9db497" fill-opacity=".45"/></pattern></defs><rect x="0" y="${y0}" width="100" height="${h}" fill="url(#${id})"/><path d="M0 ${y0+h}H100" stroke="#7d9a78" stroke-width=".5"/>`}
function daisy(x,y,r){let g='';for(let i=0;i<16;i++){const a=i/16*Math.PI*2;g+=`<path d="${leaf(x+Math.cos(a)*r*.18,y+Math.sin(a)*r*.18,r,a,.17)}" fill="#ffffff" stroke="#c9cfc2" stroke-width=".2"/>`}
 return `<g filter="drop-shadow(0 .4px .5px rgba(40,50,35,.25))">${g}<circle cx="${x}" cy="${y}" r="${f2(r*.28)}" fill="#e7b93c"/><circle cx="${x}" cy="${y}" r="${f2(r*.28)}" fill="none" stroke="#b98a1c" stroke-width=".3" stroke-dasharray=".3 .5"/></g>`}
const garden=k=>SV('gg',k?`${gingham(0,11,'gh'+k)}<path d="M74 22C72 16 70 13 68 9" stroke="#6f8a6a" stroke-width=".5" fill="none"/><path d="${leaf(70,15,6,-2.4,.3)}" fill="#7d9a78"/>${daisy(76,10,5)}`:
 `${gingham(0,30,'gh')}<path d="M18 50C16 40 15 33 14 26" stroke="#6f8a6a" stroke-width=".6" fill="none"/><path d="${leaf(15.4,38,9,-2.3,.3)}" fill="#7d9a78"/><path d="${leaf(16.4,44,8,-.7,.3)}" fill="#7d9a78"/>${daisy(14,27,8.6)}`);

/* sultan's seal: an imperial-style emblem of tall strokes and looping ovals in gold, and a red wax seal */
function emblem(cx,cy,s){const t=(x,y)=>`${f2(cx+x*s)} ${f2(cy+y*s)}`;
 const stroke=`<g fill="none" stroke="url(#g-gold)" stroke-linecap="round" filter="drop-shadow(0 0 .3px #5a3a12) drop-shadow(0 .3px .2px rgba(60,36,10,.5))">
 <path d="M${t(-2,6)}C${t(-2,0)} ${t(-2.4,-6)} ${t(-1.6,-10)}M${t(0,6)}C${t(0,0)} ${t(-.3,-7)} ${t(.5,-11)}M${t(2,6)}C${t(2,0)} ${t(1.8,-6)} ${t(2.6,-10)}" stroke-width="${f2(s*.42)}"/>
 <path d="M${t(-1.6,-10)}c${f2(s*1.4)} ${f2(-s*.2)} ${f2(s*1.6)} ${f2(-s*.7)} ${f2(s*2.2)} ${f2(-s*.6)}M${t(.5,-11)}c${f2(s*1.4)} ${f2(-s*.2)} ${f2(s*1.6)} ${f2(-s*.7)} ${f2(s*2.2)} ${f2(-s*.6)}M${t(2.6,-10)}c${f2(s*1.4)} ${f2(-s*.2)} ${f2(s*1.6)} ${f2(-s*.7)} ${f2(s*2.2)} ${f2(-s*.6)}" stroke-width="${f2(s*.22)}"/>
 <ellipse cx="${f2(cx-s*4.2)}" cy="${f2(cy+s*3.4)}" rx="${f2(s*4.4)}" ry="${f2(s*3.2)}" stroke-width="${f2(s*.34)}"/><ellipse cx="${f2(cx-s*3.4)}" cy="${f2(cy+s*3.6)}" rx="${f2(s*2.6)}" ry="${f2(s*1.9)}" stroke-width="${f2(s*.26)}"/>
 <path d="M${t(-2,6)}C${t(4,7)} ${t(9,5)} ${t(12,1)}M${t(0,6)}C${t(5,7.6)} ${t(10.6,6.4)} ${t(13.6,3)}" stroke-width="${f2(s*.3)}"/>
 <path d="M${t(-8.6,3.4)}C${t(-6,9)} ${t(4,9.6)} ${t(9,7.6)}" stroke-width="${f2(s*.2)}"/></g>`;
 let dots='';[[-4.2,3.4],[-6,2],[-3,1.6],[6,4.6],[-2.6,4.6]].forEach(([x,y],i)=>{dots+=`<circle cx="${f2(cx+x*s)}" cy="${f2(cy+y*s)}" r="${f2(s*(i?.28:.42))}" fill="${i%2?'#1e4f7a':'#8c1c1c'}"/>`});
 return stroke+dots}
const sultan=k=>SV('su',`<path d="M5 5H95V135H5Z" fill="none" stroke="#6a4a22" stroke-width=".5"/><path d="M7 7H93V133H7Z" fill="none" stroke="#6a4a22" stroke-width=".22"/>${[[5,5],[95,5],[5,135],[95,135]].map(([x,y])=>`<path d="${star8(x,y,2.2,.5)}" fill="url(#g-gold)"/>`).join('')}${k?emblem(50,16,.8):emblem(51,24,1.5)}`);
const seal=d=>`<div class="seal"><b>${esc((d.g||'').trim().charAt(0))}</b><i>&amp;</i><b>${esc((d.b||'').trim().charAt(0))}</b></div>`;

/* aurora: soft curtains of light in mint, lilac and blue drifting across the pill card */
function aurora(k,id){const C=['#a7e3d0','#c9b5ec','#9cc3ea','#f1c3dc'];let g='';
 for(let i=0;i<4;i++){const y=22+i*16+k*3,a=6+rnd(k*7+i)*6;let p=`M-10 ${y}`;for(let x=-10;x<=110;x+=20)p+=`Q${x+10} ${f2(y-a*(i%2?1:-1)*(rnd(i+x)+.4))} ${x+20} ${y}`;
  g+=`<path d="${p}L110 ${y+18+i*4}L-10 ${y+18+i*4}Z" fill="${C[(i+k)%4]}" fill-opacity=".5"/>`}
 return SV('au',`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter><g filter="url(#${id})">${g}</g><path d="M50 5A45 45 0 0 1 95 50V90A45 45 0 0 1 5 90V50A45 45 0 0 1 50 5Z" fill="none" stroke="url(#g-silver)" stroke-width=".5"/>`)}

/* golden acacia: feathery leaves and sprays of yellow pom-pom blossoms */
function puff(x,y,r){return `<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="#e2b93b"/><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r*1.12)}" fill="none" stroke="#f0d36a" stroke-width="${f2(r*.4)}" stroke-dasharray="${f2(r*.12)} ${f2(r*.2)}"/><circle cx="${f2(x-r*.3)}" cy="${f2(y-r*.3)}" r="${f2(r*.3)}" fill="#f6dc7a"/>`}
function frond(x,y,len,a,seed){const c=Math.cos(a),s=Math.sin(a);let g=`<path d="M${f2(x)} ${f2(y)}L${f2(x+c*len)} ${f2(y+s*len)}" stroke="#6b7a3e" stroke-width=".3"/>`;
 for(let i=1;i<14;i++){const t=i/14,px=x+c*len*t,py=y+s*len*t,l=len*.16*(1-t*.5);[1,-1].forEach(sg=>{const b=a+sg*1.2;g+=`<path d="M${f2(px)} ${f2(py)}l${f2(Math.cos(b)*l)} ${f2(Math.sin(b)*l)}" stroke="#7e8e48" stroke-width=".55" stroke-linecap="round"/>`})}return g}
function spray(x,y,len,a,seed,sc){let g=`<path d="M${f2(x)} ${f2(y)}q${f2(Math.cos(a+.3)*len*.5)} ${f2(Math.sin(a+.3)*len*.5)} ${f2(Math.cos(a)*len)} ${f2(Math.sin(a)*len)}" fill="none" stroke="#6b5a2e" stroke-width=".55"/>`,p='';
 for(let i=0;i<6;i++){const t=.2+i*.15,bx=x+Math.cos(a+.15)*len*t,by=y+Math.sin(a+.15)*len*t,sg=i%2?1:-1;
  g+=frond(bx,by,len*.32*sc,a+sg*.9,seed+i);const ca=a-sg*.7;
  for(let j=0;j<3;j++){const cx=bx+Math.cos(ca+(j-1)*.4)*(3+j*1.6)*sc,cy=by+Math.sin(ca+(j-1)*.4)*(3+j*1.6)*sc;p+=`<path d="M${f2(bx)} ${f2(by)}L${f2(cx)} ${f2(cy)}" stroke="#8a7a3a" stroke-width=".25"/>`+puff(cx,cy,(1.1+rnd(seed+i*3+j)*.5)*sc)}}
 return g+p}
const acacia=k=>SV('ac8',k?(k%2?spray(102,-2,28,2.3,k,.8)+spray(-2,142,22,-.75,k+5,.7):spray(-2,-2,28,.85,k,.8)+spray(102,142,22,-2.4,k+5,.7)):spray(-2,-4,40,.6,3,1.15)+spray(104,-2,34,2.35,9,1.05)+spray(104,144,36,-2.3,15,1.1)+spray(-4,140,26,-.7,21,.95));

/* mirror gold: a polished gold arch, printed only in black */
function blackline(k){return SV('mg',`<path d="M7 133V50A43 43 0 0 1 93 50V133Z" fill="none" stroke="#1a140a" stroke-width=".45"/><path d="M9.4 131V50.4A40.6 40.6 0 0 1 90.6 50.4V131Z" fill="none" stroke="#1a140a" stroke-width=".18"/>
 <path d="${star8(50,k?12.6:16,k?3.6:5.4,.6)}" fill="none" stroke="#1a140a" stroke-width=".4"/><path d="${star8(50,k?12.6:16,k?1.6:2.4,.6)}" fill="#1a140a"/>${k?'':`<path d="M30 126H70M38 128.4H62" stroke="#1a140a" stroke-width=".3"/>`}`)}

/* 86 · Mughal Charbagh */
D['std-mughalgarden']={name:'Mughal Charbagh',sub:'paper-ivory86',cut:'',sur:'#d7ccb6',
 html:d=>`${charbagh(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-mughalgarden']={cal:'foil',f:'ruqaa',ink:'#2f3f2c',acc:'#a2492f',fin:'',mk:'gold',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>charbagh(1)};

/* 87 · Lavender Field */
D['std-lavender']={name:'Lavender Field',sub:'paper-lilac87',cut:'',sur:'#e3dfd5',
 html:d=>`${lavender(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-lavender']={cal:'heart',f:'amiri',ink:'#3a3345',acc:'#7a68a0',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Allura',cursive",scr:1,deco:k=>lavender(1)};

/* 88 · Onyx & Gold Marble */
D['std-onyx']={name:'Onyx & Gold Marble',sub:'paper-onyx88',cut:'',sur:'#e5ded2',
 html:d=>`${onyx(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-onyx']={cal:'foil',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f3ecdd',acc:'#d9b86c',fin:'foil-gold',mk:'gold',pd:"'Bodoni Moda',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>onyx(k+1)};

/* 89 · Seashell Shore */
D['std-seashell']={name:'Seashell Shore',sub:'paper-sand89',cut:'cut-shell89',sur:'#d8d1c3',
 html:d=>`${shore(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-seashell']={cal:'ring',f:'amiri',ink:'#3b3a35',acc:'#b67c68',fin:'',pd:"'Gilda Display',serif",ps:"'Parisienne',cursive",scr:1,deco:k=>shore(k+1)};

/* 90 · Kashmiri Shawl */
D['std-kashmir']={name:'Kashmiri Shawl',sub:'paper-red90',cut:'',sur:'#e8dfcf',
 html:d=>`${shawl(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-kashmir']={cal:'foil',f:'ruqaa',ink:'#f6ead2',acc:'#e2c27c',fin:'foil-gold',mk:'gold',pd:"'Cinzel Decorative',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>shawl(1)};

/* 91 · Garden Gingham */
D['std-gingham']={name:'Garden Gingham',sub:'paper-white91',cut:'',sur:'#efe9df',
 html:d=>`${garden(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>and</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-gingham']={cal:'dot',dotInk:'#ffffff',f:'amiri',ink:'#2f3a2c',acc:'#5f7d5a',fin:'',pd:"'DM Serif Display',serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,deco:k=>garden(k+1)};

/* 92 · Sultan's Seal */
D['std-sultan']={name:"Sultan's Seal",sub:'paper-parch92',cut:'',sur:'#2d241b',
 html:d=>`${sultan(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${seal(d)}`};
AT['std-sultan']={cal:'stamp',f:'ruqaa',ink:'#3a2410',acc:'#8c1c1c',fin:'',pd:"'Cinzel',serif",ps:"'Cormorant Garamond',serif",up:1,deco:k=>sultan(1)};

/* 93 · Aurora Gradient */
D['std-aurora']={name:'Aurora Gradient',sub:'paper-aurora93',cut:'cut-pill93',sur:'#f0ece6',
 html:d=>`${aurora(0,'auf')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-aurora']={cal:'ring',f:'kufi',ink:'#2e2a3d',acc:'#6a6688',fin:'',pd:"'Italiana',serif",ps:"'Allura',cursive",scr:1,up:1,deco:k=>aurora(k+1,'auf'+k)};

/* 94 · Golden Acacia */
D['std-acacia']={name:'Golden Acacia',sub:'paper-ivory94',cut:'',sur:'#d9d2bf',
 html:d=>`${acacia(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-acacia']={cal:'brush',f:'amiri',ink:'#3a321e',acc:'#6b7a3e',fin:'',pd:"'Playfair Display',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>acacia(k+1)};

/* 95 · Mirror Gold */
D['std-mirrorgold']={name:'Mirror Gold',sub:'paper-mirror95',cut:'cut-arch95',sur:'#2a2620',
 html:d=>`${blackline(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('blk')}`};
AT['std-mirrorgold']={cal:'stamp',f:'ruqaa',ink:'#1a140a',acc:'#3d2e10',fin:'',mk:'blk',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>blackline(1)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
