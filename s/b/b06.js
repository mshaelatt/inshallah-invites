/* Save the Date · batch 6 (templates 66-75). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b06.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);

/* cedar trees in gold line: flat layered tiers on a straight trunk */
function cedar(cx,base,h,w,tiers,seed){let s=`<path d="M${f2(cx)} ${f2(base)}V${f2(base-h)}"/>`;
 for(let i=0;i<tiers;i++){const t=i/(tiers-1||1),y=base-h*(.18+t*.8),ww=w*(1-t*.78)*(.85+rnd(seed+i)*.3),dy=h*.07;
  s+=`<path d="M${f2(cx-ww)} ${f2(y+dy*.5)}C${f2(cx-ww*.6)} ${f2(y-dy*.2)} ${f2(cx-ww*.25)} ${f2(y-dy*.9)} ${f2(cx)} ${f2(y-dy*1.2)}C${f2(cx+ww*.25)} ${f2(y-dy*.9)} ${f2(cx+ww*.6)} ${f2(y-dy*.2)} ${f2(cx+ww)} ${f2(y+dy*.5)}"/>`;
  s+=`<path d="M${f2(cx-ww*.92)} ${f2(y+dy*.45)}Q${f2(cx)} ${f2(y+dy*.15)} ${f2(cx+ww*.92)} ${f2(y+dy*.45)}" stroke-opacity=".55"/>`;
  for(let k=1;k<5;k++){const xx=cx-ww+ww*2*k/5;s+=`<path d="M${f2(xx)} ${f2(y+dy*.3)}v${f2(dy*.7)}" stroke-opacity=".5"/>`}}
 return s}
function forest(k){const trees=k?[[50,60,46,17,5,3],[22,60,32,12,4,7],[78,60,30,11,4,11]]:[[50,60,54,20,6,3],[23,60,40,15,5,7],[78,60,42,15,5,11],[8,60,26,9,4,17],[93,60,24,8,4,19],[35,60,22,8,3,23],[64,60,20,7,3,29]];
 return `<svg class="cd${k?' s':''}" viewBox="0 0 100 64" aria-hidden="true"><g fill="none" stroke="url(#g-gold)" stroke-width=".42" stroke-linecap="round">${trees.map(t=>cedar(...t)).join('')}<path d="M2 60.4H98"/><path d="M14 62.2H86" stroke-opacity=".5"/></g></svg>`}

/* rising foil bubbles, more and smaller towards the bottom */
function bubbles(n,h,seed){let s='';for(let i=0;i<n;i++){const y=h*(1-Math.pow(rnd(seed+i*3),1.6)),x=4+rnd(seed+i*7)*92,r=.5+rnd(seed+i*11)*(3*(1-y/h)+.9);
 s+=r>1.1?`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="url(#g-gold)" fill-opacity=".14" stroke="url(#g-gold)" stroke-width=".42"/><circle cx="${f2(x-r*.35)}" cy="${f2(y-r*.38)}" r="${f2(r*.2)}" fill="#fff6d8" fill-opacity=".85"/>`:`<circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(r)}" fill="url(#g-gold)"/>`}
 return s}
const bubSvg=k=>`<svg class="bb${k?' s':''}" viewBox="0 0 100 ${k?70:140}" preserveAspectRatio="none" aria-hidden="true">${bubbles(k?30:70,k?70:140,k?41:5)}</svg>`;

/* a small cairn of river stones */
function stone(cx,cy,rx,ry,rot,c1,c2,id){return `<defs><radialGradient id="${id}" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="url(#${id})"/>`}
const cairn=k=>`<svg class="cn${k?' s':''}" viewBox="0 0 40 34" aria-hidden="true"><ellipse cx="20" cy="31.6" rx="15" ry="1.4" fill="#2c3436" fill-opacity=".35"/>
 ${stone(20,26,13,5.2,-2,'#d9ded6','#9aa69a','rs1'+k)}${stone(21,17.4,9.4,4.4,4,'#eef0ea','#a9b4a4','rs2'+k)}${stone(19.6,10.2,6.2,3.4,-6,'#b9c6ae','#7f9276','rs3'+k)}${stone(20.4,4.6,3.6,2.2,3,'#f2f1ea','#bfc6b9','rs4'+k)}</svg>`;

/* an orchid branch in watercolour */
function orchid(x,y,s,a,o){const P=(len,an,w,c)=>`<path d="${leaf(x,y,len*s,a+an,w)}" fill="${c}" fill-opacity="${o||.78}"/>`;
 return P(6.2,-Math.PI/2,.26,'#c48dbb')+P(5.6,Math.PI/2+.95,.26,'#c48dbb')+P(5.6,Math.PI/2-.95,.26,'#c48dbb')+P(5.4,-.25,.52,'#b878ad')+P(5.4,Math.PI+.25,.52,'#b878ad')+
  `<path d="M${f2(x-1.6*s)} ${f2(y+.6*s)}Q${f2(x)} ${f2(y+4.4*s)} ${f2(x+1.6*s)} ${f2(y+.6*s)}Q${f2(x)} ${f2(y+1.6*s)} ${f2(x-1.6*s)} ${f2(y+.6*s)}Z" fill="#8d3f82" fill-opacity=".85"/><circle cx="${f2(x)}" cy="${f2(y+.3*s)}" r="${f2(.7*s)}" fill="#f2d36b"/>`}
function branch(k,id){const fl=k?[[78,14,1.5,.2],[60,25,1.3,-.1],[45,34,1.05,.3]]:[[84,18,2,.1],[64,32,1.8,-.15],[45,45,1.5,.25]];
 const buds=k?[[36,39.6],[32,41.6]]:[[29,55],[24,58],[20,60.4]];
 return `<svg class="oh${k?' s':''}" viewBox="0 0 100 ${k?50:70}" aria-hidden="true"><filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="2.6"/><feGaussianBlur stdDeviation=".35"/></filter>
 <g filter="url(#${id})"><path d="M${k?'98 6':'102 8'}C${k?'80 14 60 26 38 42':'82 18 60 34 18 62'}" fill="none" stroke="#6b5a4a" stroke-width="${k?.7:.9}" stroke-linecap="round"/>
 <path d="${leaf(k?92:96,k?8:10,k?11:15,k?2.7:2.6,.3)}" fill="#7f9a6c" fill-opacity=".7"/>${k?'':`<path d="${leaf(90,14,13,2.25,.3)}" fill="#93ad80" fill-opacity=".6"/>`}
 ${buds.map(([bx,by],i)=>`<ellipse cx="${bx}" cy="${by}" rx="${f2(2.4-i*.5)}" ry="${f2(1.7-i*.3)}" fill="#c48dbb" fill-opacity=".8"/>`).join('')}${fl.map(([fx,fy,s,a])=>orchid(fx,fy,s,a)).join('')}</g></svg>`}

/* damask: a mirrored lily and scroll motif, repeated tone-on-tone */
function damaskTile(){const h=`M20 4C17 8 14 9 13 13S15 20 18 21C14 21 11 18 11 14S14 6 20 4ZM20 22C16 24 12 27 12 31S16 37 20 38M20 23C17 26 16 29 18 32M13 13C9 12 5 14 5 18S9 24 13 22C10 22 8 20 9 17S12 14 13 13ZM20 38C17 40 15 43 16 46M5 18C3 24 4 30 8 33`;
 return `<g fill="none" stroke="#7a2e38" stroke-width=".9"><path d="${h}"/><path d="${h}" transform="translate(40 0) scale(-1 1)"/></g><path d="M20 7C18 10 18 15 20 19C22 15 22 10 20 7Z" fill="#6e2530"/><circle cx="20" cy="22" r="1.2" fill="#7a2e38"/><path d="${star8(0,0,2.4,.45)}${star8(40,0,2.4,.45)}${star8(0,48,2.4,.45)}${star8(40,48,2.4,.45)}${star8(20,48,1.4,.45)}" fill="#6e2530"/>`}
const damask=id=>`<svg class="dm" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="${id}" width="20" height="24" patternUnits="userSpaceOnUse"><g transform="scale(.5)">${damaskTile()}</g></pattern></defs><rect width="100" height="140" fill="url(#${id})"/></svg>`;
const medal=`<svg class="md" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="M50 9C60 9 66 14 72 14S86 12 90 18V122C86 128 78 126 72 126S60 131 50 131 40 126 28 126 14 128 10 122V18C14 12 22 14 28 14S40 9 50 9Z" fill="#561821" fill-opacity=".88" stroke="url(#g-gold)" stroke-width=".7" vector-effect="non-scaling-stroke"/><path d="M50 12.4C59 12.4 65 17 72 17S84 15.4 87 20V120C84 124.6 77 123 72 123S59 127.6 50 127.6 41 123 28 123 16 124.6 13 120V20C16 15.4 21 17 28 17S41 12.4 50 12.4Z" fill="none" stroke="url(#g-gold)" stroke-width=".3" vector-effect="non-scaling-stroke"/></svg>`;

/* an ink brush stroke: one sweeping tapered stroke with dry-brush streaks and a splatter of drops */
function brush(k){const B=t=>[(1-t)*(1-t)*8+2*(1-t)*t*46+t*t*94,(1-t)*(1-t)*34+2*(1-t)*t*2+t*t*20],N=t=>{const dx=2*(1-t)*38+2*t*48,dy=2*(1-t)*-32+2*t*18,l=Math.hypot(dx,dy);return [-dy/l,dx/l]};
 const W=t=>6.4*Math.pow(Math.sin(Math.PI*Math.min(1,.06+t*1.02)),.55)*(1-.3*t);let L='',R=[];
 for(let i=0;i<=60;i++){const t=i/60,[x,y]=B(t),[nx,ny]=N(t),w=W(t);L+=(i?'L':'M')+f2(x+nx*w)+' '+f2(y+ny*w);R.unshift(f2(x-nx*w)+' '+f2(y-ny*w))}
 let st='';for(let j=0;j<9;j++){const o=-.9+j*.225,t0=.38+rnd(j*7+k)*.34;let p='';for(let i=0;i<=30;i++){const t=t0+(1-t0)*i/30,[x,y]=B(t),[nx,ny]=N(t),w=W(t)*o;p+=(i?'L':'M')+f2(x+nx*w)+' '+f2(y+ny*w)}
  st+=`<path d="${p}" stroke-width="${f2(.25+rnd(j+3)*.45)}" stroke-dasharray="${f2(2+rnd(j)*6)} ${f2(.6+rnd(j+9)*2.4)}"/>`}
 const drops=[[5,42,1.3],[12,45,.7],[3,36,.6],[18,44,.45],[9,49,.5],[26,40,.35],[97,26,.8],[90,28,.4],[99,18,.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
 return `<g fill="#151515"><path d="${L}L${R.join('L')}Z" fill-opacity=".94"/>${drops}</g><g fill="none" stroke="#f7f3ea" stroke-opacity=".85" stroke-linecap="round">${st}</g>`}
const splash=(k,id)=>`<svg class="sp${k?' s':''}" viewBox="0 0 100 52" aria-hidden="true"><filter id="${id}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="1.1"/></filter><g filter="url(#${id})">${brush(k)}</g></svg>`;
const hanko=d=>`<div class="seal"><span>${esc(d.m1)}</span><span>${esc(d.m2)}</span></div>`;

/* desert sunset: a sun disc setting behind layered mountains */
const ridges=k=>`<svg class="ms${k?' s':''}" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sun${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset="1" stop-color="#f3a56d"/></linearGradient></defs>
 <circle cx="${k?64:50}" cy="${k?24:18}" r="${k?8:15}" fill="url(#sun${k})"/><circle cx="${k?64:50}" cy="${k?24:18}" r="${k?8.8:16.2}" fill="none" stroke="url(#g-gold)" stroke-width=".35"/>
 <path d="M0 22L10 17 18 20 30 12 40 18 48 15 58 21 70 13 82 19 92 15 100 18V50H0Z" fill="#d98a6c"/><path d="M0 30L12 24 24 29 36 22 50 30 62 25 76 31 88 24 100 28V50H0Z" fill="#b8604f"/>
 <path d="M0 38L16 33 30 37 44 32 58 38 72 33 86 37 100 33V50H0Z" fill="#8c3f3a"/><path d="M0 45C20 41 34 44 50 42S80 40 100 43V50H0Z" fill="#5e2a2a"/></svg>`;

/* mint & gold polka: foil dots that shrink and fade down the card */
function polka(h){let s='';for(let r=0;r<h/7;r++)for(let c=0;c<=10;c++){const x=c*10+(r%2?5:0),y=3+r*7,t=y/h,rr=1.5*(1-t);if(rr<.18||x>102)continue;s+=`<circle cx="${x}" cy="${f2(y)}" r="${f2(rr)}" fill="url(#g-gold)" fill-opacity="${f2(1-t*.6)}"/>`}return s}
const dots=h=>`<svg class="mdots${h<60?' s':''}" viewBox="0 0 100 ${h}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${polka(h)}</svg>`;

/* heritage gilt frame: a moulded gold frame with beads and corner flourishes */
function curl(x,y,r,dir,rot,turns){let p='';for(let i=0;i<=30;i++){const t=i/30,a=rot+dir*t*Math.PI*(turns||2.2),rr=r*(1-t*.78);p+=(i?'L':'M')+f2(x+Math.cos(a)*rr)+' '+f2(y+Math.sin(a)*rr)}return p}
function gilt(){let beads='';const bead=(x0,y0,x1,y1,n)=>{for(let i=0;i<=n;i++)beads+=`<circle cx="${f2(x0+(x1-x0)*i/n)}" cy="${f2(y0+(y1-y0)*i/n)}" r=".42"/>`};
 bead(14,14,86,14,36);bead(14,126,86,126,36);bead(14,15.5,14,124.5,54);bead(86,15.5,86,124.5,54);
 const corner=`<path d="${curl(12,12,7,1,Math.PI*.25,2.2)}"/><path d="M8 22C8 16 10 12 14 10S20 8 26 8" /><path d="${leaf(26,8,7,0,.36)}" fill="url(#g-gold)" stroke="none"/><path d="${leaf(8,26,7,Math.PI/2,.36)}" fill="url(#g-gold)" stroke="none"/><path d="${leaf(17,17,6,Math.PI*.25,.4)}" fill="url(#g-gold)" stroke="none"/>`;
 const M=['','translate(100 0) scale(-1 1)','translate(0 140) scale(1 -1)','translate(100 140) scale(-1 -1)'];
 return `<rect x="5.5" y="5.5" width="89" height="129" fill="none" stroke="url(#g-gold)" stroke-width="3"/><rect x="5.5" y="5.5" width="89" height="129" fill="none" stroke="#5b4320" stroke-opacity=".45" stroke-width=".25"/>
 <rect x="9.5" y="9.5" width="81" height="121" fill="none" stroke="url(#g-gold)" stroke-width=".5"/><g fill="url(#g-gold)">${beads}</g><rect x="16.5" y="16.5" width="67" height="107" fill="none" stroke="url(#g-gold)" stroke-width=".25"/>
 <g fill="none" stroke="url(#g-gold)" stroke-width=".55" stroke-linecap="round">${M.map(t=>`<g transform="${t}">${corner}</g>`).join('')}</g>
 <g fill="url(#g-gold)"><path d="M44 5.5Q50 1 56 5.5Q50 9 44 5.5Z"/><path d="M44 134.5Q50 139 56 134.5Q50 131 44 134.5Z"/></g>`}
const giltSvg=`<svg class="gf" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${gilt()}</svg>`;

/* winter snow: six-armed silver snowflakes falling */
function flake(x,y,r,a){let p='';for(let i=0;i<6;i++){const an=a+i*Math.PI/3,c=Math.cos(an),s=Math.sin(an),ex=x+c*r,ey=y+s*r;p+=`M${f2(x)} ${f2(y)}L${f2(ex)} ${f2(ey)}`;
 [.45,.72].forEach((t,j)=>{const bx=x+c*r*t,by=y+s*r*t,bl=r*(j?.22:.32);[1,-1].forEach(sg=>{const ba=an+sg*.75;p+=`M${f2(bx)} ${f2(by)}L${f2(bx+Math.cos(ba)*bl)} ${f2(by+Math.sin(ba)*bl)}`})})}
 return `<path d="${p}" stroke-width="${f2(Math.max(.24,r*.085))}"/>`}
function snow(n,h,seed,big){let s='';for(let i=0;i<n;i++){const y=h*Math.pow(rnd(seed+i*5),2),x=3+rnd(seed+i*9)*94,r=(big&&i<4)?[8,6,5,6.6][i]:1+rnd(seed+i*13)*3.4*(1-y/h*.6);
 const X=(big&&i<4)?[13,86,64,9][i]:x,Y=(big&&i<4)?[13,26,8,40][i]:y;s+=r<1.1?`<circle cx="${f2(X)}" cy="${f2(Y)}" r="${f2(r*.35)}" fill="#a9b8ca" stroke="none"/>`:flake(X,Y,r,rnd(seed+i)*1)}
 return s}
const snowSvg=k=>`<svg class="sn${k?' s':''}" viewBox="0 0 100 ${k?50:70}" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke="#8ea2ba" stroke-linecap="round">${snow(k?16:34,k?50:70,k?61:2,!k)}</g></svg>`;

/* 66 · Cedar Forest: forest green stock with a grove of cedars drawn in gold line */
D['std-cedar']={name:'Cedar Forest',sub:'paper-forest66',cut:'',sur:'#dcd3c1',
 html:d=>`<div class="fr"></div>${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${forest(0)}`};
AT['std-cedar']={cal:'brush',f:'ruqaa',ink:'#f3ecdc',acc:'#d9bb76',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Allura',cursive",scr:1,up:1,deco:k=>`<div class="fr"></div>${forest(1)}`};

/* 67 · Champagne Bubbles: a champagne arch with gold foil bubbles rising from the base */
D['std-champagne']={name:'Champagne Bubbles',sub:'paper-champagne',cut:'cut-arch67',sur:'#2c2722',
 html:d=>`${bubSvg(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-champagne']={cal:'foil',f:'amiri',ink:'#3a2e1d',acc:'#9a7634',fin:'',mk:'gold',pd:"'Bodoni Moda',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>bubSvg(1)};

/* 68 · River Stone: a slate pebble-shaped card with a cairn of smooth stones and a sage rule */
D['std-riverstone']={name:'River Stone',sub:'paper-slate',cut:'cut-pebble',sur:'#e6e2da',
 html:d=>`${cairn(0)}<p class="sd">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><i class="rl"></i><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-riverstone']={cal:'dot',dotInk:'#3c4547',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f1eee6',acc:'#b9c9ad',fin:'',mk:'cream',pd:"'Tenor Sans',sans-serif",ps:"'Cormorant Garamond',serif",up:1,light:1,deco:k=>cairn(1)};

/* 69 · Orchid Branch: white stock with an orchid branch in watercolour arching from the corner */
D['std-orchid']={name:'Orchid Branch',sub:'paper-white69',cut:'',sur:'#e2dce2',
 html:d=>`${branch(0,'orw')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-orchid']={cal:'heart',f:'amiri',ink:'#3b2d3b',acc:'#a05a96',fin:'',pd:"'Gilda Display',serif",ps:"'Parisienne',cursive",scr:1,deco:k=>branch(1,'orw'+k)};

/* 70 · Damask Silk: burgundy silk with a tone-on-tone damask and a gold-edged cartouche */
D['std-damask']={name:'Damask Silk',sub:'paper-burgundy70',cut:'',sur:'#d9cdb9',
 html:d=>`${damask('dmp')}${medal}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-damask']={cal:'foil',f:'ruqaa',ink:'#f4e9d4',acc:'#dcbf7f',fin:'foil-gold',mk:'gold',pd:"'Cinzel Decorative',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:k=>damask('dmp'+k)+medal};

/* 71 · Ink Calligraphy Splash: torn rice paper, a black ink splash and a red seal stamp */
D['std-calligraphyink']={name:'Ink Calligraphy Splash',sub:'paper-rice',cut:'cut-torn71',sur:'#c8c1b4',
 html:d=>`${splash(0,'isp')}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${hanko(d)}`};
AT['std-calligraphyink']={cal:'stamp',f:'ruqaa',ink:'#151515',acc:'#b0241d',fin:'',mk:'ink',pd:"'Cormorant Garamond',serif",ps:"'Mrs Saint Delafield',cursive",scr:1,deco:k=>splash(1,'isp'+k)};

/* 72 · Desert Sunset: a sunset-gradient arch with a sun disc behind layered mountains */
D['std-sunset']={name:'Desert Sunset',sub:'paper-sunset',cut:'cut-arch72',sur:'#efe2d4',
 html:d=>`${ridges(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-sunset']={cal:'ring',f:'kufi',ink:'#3b1f1a',acc:'#8a3a2c',fin:'',mk:'',pd:"'Italiana',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>ridges(1)};

/* 73 · Mint & Gold Polka: a rounded mint card with gold foil dots fading down from the top */
D['std-mintgold']={name:'Mint & Gold Polka',sub:'paper-mint',cut:'cut-round73',sur:'#f2ede4',
 html:d=>`${dots(70)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-mintgold']={cal:'dot',f:'amiri',ink:'#2b3b34',acc:'#9a7a36',fin:'',mk:'gold',pd:"'Playfair Display',serif",ps:"'Allura',cursive",scr:1,deco:k=>dots(40)};

/* 74 · Heritage Gilt Frame: cream stock with cut-in corners inside a moulded gilt frame */
D['std-heritageframe']={name:'Heritage Gilt Frame',sub:'paper-cream74',cut:'cut-frame74',sur:'#3a312a',
 html:d=>`${giltSvg}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-heritageframe']={cal:'foil',f:'amiri',ink:'#2d241a',acc:'#8a6a2c',fin:'',mk:'gold',pd:"'Cinzel',serif",ps:"'Pinyon Script',cursive",scr:1,up:1,deco:giltSvg};

/* 75 · Winter Snow: icy white stock with silver snowflakes falling and navy ink */
D['std-snow']={name:'Winter Snow',sub:'paper-ice',cut:'',sur:'#c9d2db',
 html:d=>`${snowSvg(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-snow']={cal:'ring',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#24324a',acc:'#5f7088',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Allura',cursive",scr:1,deco:k=>snowSvg(1)};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
