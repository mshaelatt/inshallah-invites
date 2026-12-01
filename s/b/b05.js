/* Save the Date · batch 5 (templates 56-65). Each design: the cover (D) and how its six cards look (AT).
   Uses the shared helpers from designs.js (STD_LIB). Styles in b05.css. */
(function(){
const L=window.STD_LIB,{esc,star8,leaf,olive,rnd,mk,bis,note,place,two}=L,D={},AT={};
const f2=n=>n.toFixed(2);

/* arabesque scrollwork: a waving vine with curls and leaves along each edge, big spirals in the corners */
function curl(x,y,r,dir,rot,turns){let p='';for(let i=0;i<=36;i++){const t=i/36,a=rot+dir*t*Math.PI*(turns||2.4),rr=r*(1-t*.8);p+=(i?'L':'M')+f2(x+Math.cos(a)*rr)+' '+f2(y+Math.sin(a)*rr)}return p}
function vine(x0,y0,x1,y1,n,amp){const dx=x1-x0,dy=y1-y0,Ln=Math.hypot(dx,dy),nx=-dy/Ln,ny=dx/Ln;let p='',c='',lv='';
 const P=t=>{const s=Math.sin(t*n*Math.PI)*amp;return [x0+dx*t+nx*s,y0+dy*t+ny*s]};
 for(let i=0;i<=n*12;i++){const [x,y]=P(i/(n*12));p+=(i?'L':'M')+f2(x)+' '+f2(y)}
 const ang=Math.atan2(dy,dx);
 for(let k=0;k<n;k++){const t=(k+.5)/n,[x,y]=P(t),sg=k%2?-1:1;
  c+=`<path d="${curl(x-nx*sg*amp*1.15,y-ny*sg*amp*1.15,amp*.95,sg,ang+(sg>0?Math.PI/2:-Math.PI/2),2.2)}"/>`;
  const [lx,ly]=P(k/n+.02);if(k)lv+=`<path d="${leaf(lx,ly,amp*1.5,ang+sg*1.1,.42)}"/>`}
 return {p:`<path d="${p}"/>${c}`,lv}}
function arabesque(){const e=[vine(22,7.5,78,7.5,5,1.8),vine(22,132.5,78,132.5,5,1.8),vine(7.5,24,7.5,116,8,1.8),vine(92.5,24,92.5,116,8,1.8)];
 const corner=`<path d="${curl(14,14,6.2,1,Math.PI,2.6)}"/><path d="${curl(14,14,9.2,-1,Math.PI*1.25,.9)}"/><path d="M14 4.8C18 6 20 7 22 7.5M4.8 14C6 18 7 20 7.5 24"/>`;
 const cl=`<path d="${leaf(20,14,5,.5,.45)}"/><path d="${leaf(14,20,5,1.07,.45)}"/><path d="${star8(14,14,1.6,.5)}"/>`;
 return `<g fill="none" stroke="url(#g-gold)" stroke-width=".42" stroke-linecap="round">${e.map(v=>v.p).join('')}
 ${[0,1,2,3].map(i=>`<g transform="${['','translate(100 0) scale(-1 1)','translate(0 140) scale(1 -1)','translate(100 140) scale(-1 -1)'][i]}">${corner}</g>`).join('')}</g>
 <g fill="url(#g-gold)">${e.map(v=>v.lv).join('')}${[0,1,2,3].map(i=>`<g transform="${['','translate(100 0) scale(-1 1)','translate(0 140) scale(1 -1)','translate(100 140) scale(-1 -1)'][i]}">${cl}</g>`).join('')}</g>
 <rect x="11.5" y="11.5" width="77" height="117" fill="none" stroke="url(#g-gold)" stroke-width=".18"/>`}
const arabFrame=`<svg class="ab" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${arabesque()}</svg>`;
const arabHead=`<svg class="ah" viewBox="0 0 60 12" aria-hidden="true"><g fill="none" stroke="url(#g-gold)" stroke-width=".4" stroke-linecap="round"><path d="${curl(22,6,4,-1,0,2.4)}"/><path d="${curl(38,6,4,1,Math.PI,2.4)}"/><path d="M2 6H18M42 6H58"/></g><path d="${star8(30,6,3,.45)}" fill="url(#g-gold)"/></svg>`;

/* coral branches and shells */
function coralBr(x,y,a,len,dep,seed){if(!dep||len<1)return '';const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len,b=(rnd(seed)-.5)*len*.3;
 return `<path d="M${f2(x)} ${f2(y)}Q${f2((x+x2)/2-Math.sin(a)*b)} ${f2((y+y2)/2+Math.cos(a)*b)} ${f2(x2)} ${f2(y2)}" stroke-width="${f2(.35+dep*.42)}"/>`+
  coralBr(x2,y2,a-.38-rnd(seed+3)*.35,len*(.66+rnd(seed+5)*.12),dep-1,seed*2+1)+coralBr(x2,y2,a+.36+rnd(seed+7)*.35,len*(.62+rnd(seed+9)*.12),dep-1,seed*2+2)}
function shell(x,y,s,a,col){let r='';for(let i=0;i<=8;i++){const t=-1+i/4,ex=t*s*.92,ey=-s*.8-Math.cos(t*Math.PI/2)*s*.48;r+=`<path d="M0 ${f2(s*.08)}L${f2(ex)} ${f2(ey)}"/>`}
 return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 ${f2(s*.1)}L${f2(-s*.95)} ${f2(-s*.8)}Q0 ${f2(-s*1.55)} ${f2(s*.95)} ${f2(-s*.8)}Z" fill="${col}"/><g stroke="#fff" stroke-opacity=".5" stroke-width="${f2(s*.05)}">${r}</g><path d="M${f2(-s*.32)} ${f2(s*.28)}H${f2(s*.32)}L${f2(s*.18)} 0H${f2(-s*.18)}Z" fill="${col}"/></g>`}
function snail(x,y,s){return `<path d="${curl(x,y,s,1,0,2.6)}" fill="none" stroke="#c9a68a" stroke-width="${f2(s*.28)}" stroke-linecap="round"/>`}
function reef(){return `<g fill="none" stroke="#e07a5f" stroke-linecap="round">${coralBr(10,60,-1.35,14,5,3)}</g><g fill="none" stroke="#ee9a7c" stroke-linecap="round">${coralBr(24,60,-1.75,10,4,11)}</g>
 <g fill="none" stroke="#e07a5f" stroke-linecap="round">${coralBr(90,60,-1.8,13,5,21)}</g><g fill="none" stroke="#f0b49a" stroke-linecap="round">${coralBr(78,60,-1.3,8,4,7)}</g>
 ${shell(40,59,4.2,-12,'#f4d6c2')}${shell(64,59.5,3.2,16,'#eebfa6')}${snail(53,57,2)}${[[32,56],[71,55],[46,54]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${.5+rnd(i)*.4}" fill="none" stroke="#22344f" stroke-opacity=".25" stroke-width=".15"/>`).join('')}`}
const reefSvg=c=>`<svg class="rf ${c||''}" viewBox="0 0 100 62" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${reef()}</svg>`;

/* the teal dip: a wavering dye line with a gold edge */
const dipSvg=h=>`<svg class="dp" viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="dp-t${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a7a7f"/><stop offset=".25" stop-color="#1b5e63"/><stop offset="1" stop-color="#123f43"/></linearGradient></defs>
 <path d="M0 4.6C14 3.4 24 5.8 38 4.4S66 2.8 78 4.8 94 5.2 100 3.8V${h}H0Z" fill="url(#dp-t${h})"/><path d="M0 4.6C14 3.4 24 5.8 38 4.4S66 2.8 78 4.8 94 5.2 100 3.8" fill="none" stroke="url(#g-gold)" stroke-width="1.1"/><path d="M0 6C14 4.9 24 7.2 38 5.9S66 4.3 78 6.2 94 6.6 100 5.3" fill="none" stroke="#e7d7a4" stroke-opacity=".35" stroke-width=".25"/></svg>`;

/* a jasmine garland in swags: small white star flowers, buds and leaves strung along a thread */
function jflower(x,y,s,a){let p='';for(let i=0;i<5;i++){const an=a+i*Math.PI*2/5;p+=`<path d="${leaf(x,y,s,an,.5)}"/>`}return `<g fill="#fffdf6" stroke="#b9bfa8" stroke-width=".14">${p}</g><circle cx="${f2(x)}" cy="${f2(y)}" r="${f2(s*.2)}" fill="#e6dfa4"/>`}
function swag(x0,y0,x1,y1,sag,n,seed){const cx=(x0+x1)/2,cy=Math.max(y0,y1)+sag;let s='';const B=t=>[(1-t)*(1-t)*x0+2*(1-t)*t*cx+t*t*x1,(1-t)*(1-t)*y0+2*(1-t)*t*cy+t*t*y1];
 let th='';for(let i=0;i<=20;i++){const [x,y]=B(i/20);th+=(i?'L':'M')+f2(x)+' '+f2(y)}
 for(let i=0;i<n;i++){const t=(i+.5)/n,[x,y]=B(t),j=rnd(seed+i);
  if(i%3===1)s+=`<path d="${leaf(x,y,3.6,1.2+j*1.4+(i%2?0:Math.PI),.36)}" fill="#6f8a5a"/>`;
  s+=i%4===2?`<ellipse cx="${f2(x)}" cy="${f2(y)}" rx=".8" ry="1.9" transform="rotate(${f2(j*80-40)} ${f2(x)} ${f2(y)})" fill="#f7f3e6" stroke="#b9bfa8" stroke-width=".12"/>`:jflower(x+(j-.5)*1.2,y+(rnd(seed+i*3)-.5)*1.4,2.1+j*.7,j*6)}
 return `<path d="${th}" fill="none" stroke="#8a9a76" stroke-width=".35"/>${s}`}
function strand(x,y,n,seed){let s=`<path d="M${x} ${y}V${y+n*3.4}" stroke="#8a9a76" stroke-width=".3"/>`;for(let i=0;i<n;i++)s+=i===n-1?`<ellipse cx="${x}" cy="${f2(y+i*3.4+1.8)}" rx=".8" ry="1.9" fill="#f7f3e6" stroke="#b9bfa8" stroke-width=".12"/>`:jflower(x,y+i*3.4+1.4,1.9,rnd(seed+i)*6);return s}
const garland=`${swag(4,48,30,18,10,13,1)}${swag(30,18,70,18,12,18,7)}${swag(70,18,96,48,10,13,13)}${swag(36,22,64,22,6,9,19)}${strand(30,18,4,3)}${strand(70,18,4,9)}${[[30,18],[70,18]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.4" fill="url(#g-gold)"/>`).join('')}`;
const garSvg=c=>`<svg class="jg ${c||''}" viewBox="0 0 100 60" aria-hidden="true">${garland}</svg>`;

/* hanging lanterns that glow */
function lantern(cx,top,s,id){const b=top+s*.62,m=top+s*1.5,e=top+s*2.3;
 return `<path d="M${cx} 0V${top}" stroke="url(#g-gold)" stroke-width=".28"/><circle cx="${cx}" cy="${f2(m)}" r="${f2(s*1.7)}" fill="url(#lg-h)"/>
 <circle cx="${cx}" cy="${f2(top+s*.08)}" r="${f2(s*.12)}" fill="none" stroke="url(#g-gold)" stroke-width=".25"/>
 <path d="M${f2(cx-s*.55)} ${f2(m)}L${f2(cx-s*.38)} ${f2(b)}H${f2(cx+s*.38)}L${f2(cx+s*.55)} ${f2(m)}L${f2(cx+s*.34)} ${f2(e)}H${f2(cx-s*.34)}Z" fill="url(#lg-b)" stroke="url(#g-gold)" stroke-width=".4"/>
 <path d="M${cx} ${f2(b)}V${f2(e)}M${f2(cx-s*.2)} ${f2(b)}L${f2(cx-s*.3)} ${f2(m)}L${f2(cx-s*.18)} ${f2(e)}M${f2(cx+s*.2)} ${f2(b)}L${f2(cx+s*.3)} ${f2(m)}L${f2(cx+s*.18)} ${f2(e)}M${f2(cx-s*.55)} ${f2(m)}H${f2(cx+s*.55)}" fill="none" stroke="url(#g-gold)" stroke-width=".22"/>
 <path d="${star8(cx,m,s*.2,.45)}" fill="#fff3c8"/>
 <path d="M${f2(cx-s*.42)} ${f2(b)}Q${cx} ${f2(top+s*.02)} ${f2(cx+s*.42)} ${f2(b)}Z" fill="url(#g-gold)"/>
 <path d="M${f2(cx-s*.38)} ${f2(e)}H${f2(cx+s*.38)}L${f2(cx+s*.2)} ${f2(e+s*.25)}H${f2(cx-s*.2)}Z" fill="url(#g-gold)"/><path d="M${cx} ${f2(e+s*.25)}l${f2(s*.12)} ${f2(s*.22)}l${f2(-s*.12)} ${f2(s*.22)}l${f2(-s*.12)} ${f2(-s*.22)}Z" fill="url(#g-gold)"/>`}
const LDEF=`<defs><radialGradient id="lg-h"><stop offset="0" stop-color="#ffcf6a" stop-opacity=".55"/><stop offset=".5" stop-color="#e39a3a" stop-opacity=".16"/><stop offset="1" stop-color="#e39a3a" stop-opacity="0"/></radialGradient>
 <radialGradient id="lg-b" cy=".55"><stop offset="0" stop-color="#fff1c0"/><stop offset=".5" stop-color="#f5bd5a"/><stop offset="1" stop-color="#b8682a"/></radialGradient></defs>`;
const lanterns=k=>`<svg class="ln${k?' s':''}" viewBox="0 0 100 56" aria-hidden="true">${LDEF}${k?lantern(30,10,5.2)+lantern(70,16,4.4)+lantern(50,4,4):lantern(26,16,6)+lantern(74,10,6.6)+lantern(50,8,8.6)+lantern(12,30,3.6)+lantern(88,30,3.8)}</svg>`;

/* an olive leaf crown: two branches curving up to meet above the names */
function crown(sc){const cx=50,cy=60,R=36,a0=Math.PI+.36,a1=Math.PI*1.5-.07;let st='',lv='',ol='';
 [-1,1].forEach(sd=>{const X=x=>sd>0?100-x:x;let p='';
  for(let i=0;i<=24;i++){const a=a0+(a1-a0)*i/24;p+=(i?'L':'M')+f2(X(cx+Math.cos(a)*R))+' '+f2(cy+Math.sin(a)*R)}st+=`<path d="${p}"/>`;
  for(let i=0;i<12;i++){const t=i/11,a=a0+(a1-a0)*t,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,len=(7.4-t*3.4)*(.85+rnd(i*3+sd*7)*.3);
   [1,-1].forEach(sg=>{let an=a+Math.PI/2+sg*(.5+rnd(i+sg*5)*.25);if(sd>0)an=Math.PI-an;lv+=`<path d="${leaf(X(x),y,len,an,.3)}" fill="${sg>0?'#5f6b3a':'#7a8550'}" fill-opacity="${f2(.82+rnd(i*sd)*.18)}"/>`});
   if(i%4===1){const ox=X(cx+Math.cos(a)*(R-3.2)),oy=cy+Math.sin(a)*(R-3.2);ol+=`<ellipse cx="${f2(ox)}" cy="${f2(oy)}" rx="1.25" ry="1.75" transform="rotate(${f2(sd*25)} ${f2(ox)} ${f2(oy)})" fill="#3f4a24"/><ellipse cx="${f2(ox-.35)}" cy="${f2(oy-.55)}" rx=".35" ry=".5" fill="#a9b07a" fill-opacity=".7"/>`}}});
 return `<svg class="oc${sc?' s':''}" viewBox="0 0 100 60" aria-hidden="true"><g fill="none" stroke="#5a5230" stroke-width=".5" stroke-linecap="round">${st}</g>${lv}${ol}<path d="${star8(50,21.5,1.4,.45)}" fill="#5f6b3a"/></svg>`}

/* an architect's elevation of an arch, in white blueprint line */
function elevation(){const W='stroke="#fff"',dim=(x0,y,x1,t)=>`<path d="M${x0} ${y}H${x1}M${x0} ${y-1.4}V${y+1.4}M${x1} ${y-1.4}V${y+1.4}M${x0-.8} ${y+.8}l1.6 -1.6M${x1-.8} ${y+.8}l1.6 -1.6"/><text x="${(x0+x1)/2}" y="${y-1}" text-anchor="middle">${t}</text>`;
 return `<g fill="none" ${W} stroke-width=".32" stroke-opacity=".9">
 <path d="M18 62V30H82V62"/><path d="M14 62H86M16 30H84M16 27.4H84V30"/><path d="M30 62V40A20 20 0 0 1 70 40V62"/><path d="M33 62V40.4A17 17 0 0 1 67 40.4V62"/>
 <path d="M50 20.6V23.4M47.6 22.2L50 19.6 52.4 22.2"/><path d="M46.6 20.2l3.4 -3 3.4 3" stroke-opacity=".7"/>
 <path d="M22 62V34H28V62M72 62V34H78V62M21 34H29M71 34H79M21 36H29M71 36H79" stroke-opacity=".7"/>
 ${[0,1,2,3,4,5].map(i=>`<path d="M${36+i*5.6} 62V${f2(43.5+Math.abs(i-2.5)*2.2)}" stroke-opacity=".35"/>`).join('')}
 <path d="M50 12V66" stroke-dasharray="3 1 .6 1" stroke-opacity=".6"/></g>
 <g fill="none" ${W} stroke-width=".22" stroke-opacity=".75" font-family="'Josefin Sans',sans-serif" font-size="2.2" letter-spacing=".3">${dim(18,70,82,'12 400')}${dim(30,66,70,'7 600')}
 <path d="M90 62V30M88.6 62H91.4M88.6 30H91.4"/><text x="92" y="47" transform="rotate(-90 92 47)" text-anchor="middle">6 000</text></g>
 <g fill="#fff" fill-opacity=".85" font-family="'Josefin Sans',sans-serif" font-size="2" letter-spacing=".4"><text x="18" y="8">ELEVATION A · MAIN ARCH</text><text x="82" y="8" text-anchor="end">SCALE 1:50</text></g>`}
const bpSvg=`<svg class="bp" viewBox="0 0 100 74" aria-hidden="true">${elevation()}</svg>`;
const sheet=k=>`<div class="sh"></div><p class="shn" aria-hidden="true">SHEET 0${k+2} / 07</p>`;

/* rose gold geometric terrarium lines */
const TV={A:[50,4],B:[37,14],C:[63,14],D:[27,29],E:[50,25],F:[73,29],G:[37,43],H:[63,43],I:[50,49]};
const TE='AB AC AE BE CE BD DE EF CF DG EG EH FH GH GI HI'.split(' ');
function terra(x,y,sc,plants){const P=k=>[x+(TV[k][0]-50)*sc,y+TV[k][1]*sc];
 return `<g fill="none" stroke="url(#g-copper)" stroke-width="${f2(.32*Math.max(sc,.7))}" stroke-linejoin="round">${TE.map(e=>{const a=P(e[0]),b=P(e[1]);return `<path d="M${f2(a[0])} ${f2(a[1])}L${f2(b[0])} ${f2(b[1])}"/>`}).join('')}</g>
 <g fill="url(#g-copper)">${Object.keys(TV).map(k=>{const p=P(k);return `<circle cx="${f2(p[0])}" cy="${f2(p[1])}" r="${f2(.55*sc)}"/>`}).join('')}</g>
 ${plants?[[-4,46,-2.2],[-1,46,-1.75],[2,46,-1.2],[4.5,46,-.9],[-6.5,46,-2.6]].map(([dx,dy,a],i)=>`<path d="${leaf(x+dx*sc,y+dy*sc,(5+rnd(i)*3)*sc,a,.36)}" fill="${i%2?'#8fa28a':'#a9b9a0'}" fill-opacity=".85"/>`).join('')+`<path d="M${f2(x-9*sc)} ${f2(y+46.6*sc)}H${f2(x+9*sc)}" stroke="#c9b6a4" stroke-width="${f2(.8*sc)}" stroke-linecap="round"/>`:''}`}
const terraSvg=k=>k?`<svg class="tr s" viewBox="0 0 100 60" aria-hidden="true">${terra(16,6,.36,1)}${terra(86,22,.24,0)}</svg>`:`<svg class="tr" viewBox="0 0 100 60" aria-hidden="true">${terra(50,2,1,1)}${terra(14,26,.34,0)}${terra(88,14,.28,1)}</svg>`;

/* ivory lace: a die-cut border of eyelets, fans and picot loops just inside the scalloped edge */
function lace(){let s='',h='';const st='stroke="#c9b99c" stroke-width=".22" fill="none"';
 const edge=(x0,y0,x1,y1,n,o)=>{const dx=(x1-x0)/n,dy=(y1-y0)/n,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
  for(let i=0;i<=n;i++){const x=x0+dx*i,y=y0+dy*i;h+=`<circle cx="${f2(x)}" cy="${f2(y)}" r=".72"/>`;
   if(i<n){const mx=x+dx/2+nx*o,my=y+dy/2+ny*o,ang=Math.atan2(ny,nx);
    s+=`<path d="M${f2(x)} ${f2(y)}Q${f2(mx+nx*o*.8)} ${f2(my+ny*o*.8)} ${f2(x+dx)} ${f2(y+dy)}" ${st}/>`;
    for(let j=-2;j<=2;j++){const a=ang+j*.42;s+=`<path d="M${f2(mx-nx*o*.6)} ${f2(my-ny*o*.6)}L${f2(mx-nx*o*.6+Math.cos(a)*o*1.35)} ${f2(my-ny*o*.6+Math.sin(a)*o*1.35)}" ${st}/>`}
    s+=`<circle cx="${f2(mx+nx*o*.3)}" cy="${f2(my+ny*o*.3)}" r=".42" fill="#fffaf0" stroke="#c9b99c" stroke-width=".18"/>`}}};
 edge(8.5,8.5,91.5,8.5,14,2.2);edge(91.5,131.5,8.5,131.5,14,2.2);edge(8.5,131.5,8.5,8.5,20,2.2);edge(91.5,8.5,91.5,131.5,20,2.2);
 [[8.5,8.5],[91.5,8.5],[8.5,131.5],[91.5,131.5]].forEach(([x,y])=>{s+=`<path d="${star8(x,y,2.4,.45)}" fill="#fffaf0" stroke="#c9b99c" stroke-width=".2"/>`});
 return `${s}<g fill="#8c7b68" fill-opacity=".9" stroke="#6e604f" stroke-width=".12">${h}</g><rect x="14" y="14" width="72" height="112" fill="none" stroke="#c9b99c" stroke-width=".18" stroke-dasharray=".8 .8"/>`}
const laceSvg=`<svg class="lc" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">${lace()}</svg>`;

/* 56 · Arabesque Scroll: ivory stock in a gold arabesque scroll border, deep green ink */
D['std-arabesque']={name:'Arabesque Scroll',sub:'paper-ivory56',cut:'',sur:'#d1c6b2',
 html:d=>`${arabFrame}${bis(d)}${arabHead}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-arabesque']={cal:'foil',f:'ruqaa',ink:'#1f4a3a',acc:'#8c6a2a',fin:'',mk:'gold',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,deco:arabFrame};

/* 57 · Coral Reef: sea-foam stock with a wave-cut bottom edge, coral branches and shells */
D['std-coral']={name:'Coral Reef',sub:'paper-seafoam',cut:'cut-wave',sur:'#f2ece2',
 html:d=>`${reefSvg()}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-coral']={cal:'dot',f:'amiri',ink:'#22344f',acc:'#d0674c',fin:'',pd:"'DM Serif Display',serif",ps:"'Allura',cursive",scr:1,deco:k=>reefSvg('s')};

/* 58 · Teal Gold Dip: white stock with the bottom third dipped in teal, edged in gold */
D['std-tealgold']={name:'Teal Gold Dip',sub:'paper-white58',cut:'',sur:'#2b2f30',
 html:d=>`${dipSvg(46)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><i class="gap"></i><p class="dt foil-gold">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>`};
AT['std-tealgold']={cal:'foil',f:'amiri',ink:'#1b4e52',acc:'#a7843a',fin:'',mk:'gold',pd:"'Playfair Display',serif",ps:"'Great Vibes',cursive",scr:1,deco:k=>dipSvg(22)};

/* 59 · Jasmine Garland: pale green arch with a garland of jasmine draped across the crown */
D['std-jasminegarland']={name:'Jasmine Garland',sub:'paper-palegreen',cut:'cut-arch59',sur:'#c8cdbc',
 html:d=>`${garSvg()}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-jasminegarland']={cal:'heart',f:'amiri',ink:'#2e3a2b',acc:'#5d7350',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Parisienne',cursive",scr:1,up:1,deco:k=>garSvg('s')};

/* 60 · Black & White Graphic: bright white in a bold black frame, a giant ampersand between the names */
D['std-blackwhite']={name:'Black & White Graphic',sub:'paper-bright',cut:'',sur:'#8a8a8a',
 html:d=>`<div class="bf"></div><p class="k">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${two(d.D)}.${two(d.M)}.${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-blackwhite']={cal:'stamp',f:'kufi',ink:'#111111',acc:'#111111',fin:'',mk:'ink',pd:"'Abril Fatface',serif",ps:"'Mrs Saint Delafield',cursive",ss:"'Josefin Sans',sans-serif",scr:1,deco:`<div class="bf"></div>`};

/* 61 · Lantern Night: a plum arch with glowing gold lanterns hanging in the crown */
D['std-lantern']={name:'Lantern Night',sub:'paper-plum',cut:'cut-arch61',sur:'#d6cbbb',
 html:d=>`${lanterns(0)}${bis(d)}<p class="sd foil-gold">Save the Date</p><h1 class="nm">${esc(d.g)}<span class="foil-gold">&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk('gold')}`};
AT['std-lantern']={cal:'foil',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#f3e8d6',acc:'#e2c27c',fin:'foil-gold',mk:'gold',pd:"'Cinzel',serif",ps:"'Great Vibes',cursive",scr:1,up:1,deco:k=>lanterns(1)};

/* 62 · Olive Leaf Crown: an ivory cotton oval with an olive leaf crown above the names */
D['std-oliveleaf']={name:'Olive Leaf Crown',sub:'paper-cotton62',cut:'cut-oval',sur:'#dcd6c8',
 html:d=>`${crown(0)}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-oliveleaf']={cal:'brush',f:'amiri',ink:'#2e2b22',acc:'#5f6b3a',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Pinyon Script',cursive",scr:1,deco:k=>crown(1)};

/* 63 · Venue Blueprint: blueprint blue with a white-line elevation of an arch and a drawing title block */
D['std-blueprint']={name:'Venue Blueprint',sub:'paper-blueprint',cut:'',sur:'#e4e1da',
 html:d=>`${bpSvg}<p class="sd">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt"><small>Date</small>${two(d.D)} · ${two(d.M)} · ${d.Y}</p><p class="vn"><small>Site</small>${place(d)}</p>${note(d)}`};
AT['std-blueprint']={cal:'ring',f:'kufi',ink:'#f2f6fb',acc:'#bcd3f0',fin:'',mk:'cream',pd:"'Josefin Sans',sans-serif",ps:"'Allura',cursive",ss:"'Josefin Sans',sans-serif",scr:1,up:1,light:1,deco:k=>sheet(k)};

/* 64 · Rose Gold Geometric: blush white with rose-gold geometric terrarium lines */
D['std-rosegold']={name:'Rose Gold Geometric',sub:'paper-blush64',cut:'',sur:'#2c2626',
 html:d=>`${terraSvg(0)}${bis(d)}<p class="sd foil-copper">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};
AT['std-rosegold']={cal:'ring',f:'amiri',arf:"'El Messiri',sans-serif",ink:'#3d2b2b',acc:'#a8624e',fin:'',pd:"'Tenor Sans',sans-serif",ps:"'Parisienne',cursive",scr:1,up:1,deco:k=>terraSvg(1)};

/* 65 · Ivory Lace: a scalloped ivory card with a die-cut lace border of eyelets and fans */
D['std-ivorylace']={name:'Ivory Lace',sub:'paper-ivory65',cut:'cut-lace',sur:'#8c7b68',
 html:d=>`${laceSvg}${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}${mk()}`};
AT['std-ivorylace']={cal:'heart',f:'amiri',ink:'#3a3026',acc:'#8a6f52',fin:'',pd:"'Cormorant Garamond',serif",ps:"'Great Vibes',cursive",scr:1,deco:laceSvg};

Object.assign(window.STD_DESIGNS,D);Object.assign(window.STD_AT,AT);
})();
