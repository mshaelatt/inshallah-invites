/* SAVE THE DATE designs. Each design is one physical card: a paper (sub), a die-cut (cut), the surface it is photographed
   on (sur) and its printed artwork (html), drawn from the couple's details in d. Styles for each are in designs.css
   under .d-<name>. To add a design: add it here, add its styles, and add an entry in templates.js with id "std-<name>". */
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const BIS='بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
const bis=d=>d.bis?`<p class="bis" lang="ar">${BIS}</p>`:'';
const mk=(cls='')=>`<i class="mk ${cls}" role="img" aria-label="إن شاء الله"></i>`;
const note=d=>d.note?`<p class="nt">${esc(d.note)}</p>`:'';
const place=d=>[d.venue,d.place].filter(Boolean).map(esc).join(' · ');
const two=n=>String(n).padStart(2,'0');

/* small drawing helpers (all SVG, no images) */
function star8(cx,cy,r,inner=.62){let p='';for(let i=0;i<16;i++){const a=-Math.PI/2+i*Math.PI/8,rr=i%2?r*inner:r;p+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(2)+' '+(cy+Math.sin(a)*rr).toFixed(2)}return p+'Z'}
function leaf(x,y,len,ang,w=.34){const c=Math.cos(ang),s=Math.sin(ang),px=-s*len*w,py=c*len*w,ex=x+c*len,ey=y+s*len;
 return `M${x.toFixed(2)} ${y.toFixed(2)}Q${(x+c*len*.5+px).toFixed(2)} ${(y+s*len*.5+py).toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}Q${(x+c*len*.5-px).toFixed(2)} ${(y+s*len*.5-py).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}Z`}
const rnd=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)};
/* an olive branch: a curved stem with paired leaves */
function olive(x0,y0,len,ang,bend,n,seed,col){let stem=`M${x0} ${y0}`,leaves='',x=x0,y=y0,a=ang;
 for(let i=1;i<=n;i++){const st=len/n;a+=bend;const nx=x+Math.cos(a)*st,ny=y+Math.sin(a)*st;stem+=`L${nx.toFixed(2)} ${ny.toFixed(2)}`;
  const L=st*(1.5+rnd(seed+i)*.5)*(1-i/(n*1.6));[1,-1].forEach(sg=>{leaves+=`<path d="${leaf(nx,ny,L,a+sg*(.7+rnd(seed+i*3)*.3))}" fill="${col}" fill-opacity="${(.55+rnd(seed+i*sg)*.35).toFixed(2)}"/>`});x=nx;y=ny}
 return `<path d="${stem}" fill="none" stroke="${col}" stroke-width=".55" stroke-linecap="round"/>${leaves}`}
/* a multi-foil (cusped) Mughal arch, viewBox 100 x 140 */
function cusped(ins){const L=8+ins,R=92-ins,B=134-ins,S=54+ins*.4,T=12+ins;const pts=[];const N=7;
 for(let i=0;i<=N;i++){const k=i/N,x=L+(50-L)*Math.pow(k,1.25),y=S-(S-T)*Math.sin(k*Math.PI/2);pts.push([x,y])}
 let p=`M${L} ${B}V${S}`;for(let i=1;i<pts.length;i++){const [x,y]=pts[i],r=Math.hypot(x-pts[i-1][0],y-pts[i-1][1])*.62;p+=`A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}`}
 for(let i=pts.length-2;i>=0;i--){const [x,y]=pts[i],xm=100-x,r=Math.hypot(xm-(100-pts[i+1][0]),y-pts[i+1][1])*.62;p+=`A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${xm.toFixed(2)} ${y.toFixed(2)}`}
 return p+`V${B}Z`}
/* the month as a grid, Monday first */
function calendar(d){const first=new Date(d.Y,d.M-1,1),days=new Date(d.Y,d.M,0).getDate(),lead=(first.getDay()+6)%7;let c='';
 ['M','T','W','T','F','S','S'].forEach(w=>c+=`<b>${w}</b>`);for(let i=0;i<lead;i++)c+='<i></i>';
 for(let n=1;n<=days;n++)c+=n===d.D?`<span class="on"><em class="foil-silver">${n}</em></span>`:`<span>${n}</span>`;return `<div class="cal">${c}</div>`}

const D={};

/* 1 · Cotton Letterpress: deep-impression black ink on 600gsm cotton, a blind-debossed frame */
D['std-cotton']={name:'Cotton Letterpress',sub:'paper-cotton-ivory',cut:'',sur:'#cfc6b8',
 html:d=>`<div class="frame"></div>${bis(d)}<p class="k letterpress-dark">Save the Date</p>
 <h1 class="nm letterpress-dark"><span>${esc(d.g)}</span><i>&amp;</i><span>${esc(d.b)}</span></h1><div class="rule"></div>
 <p class="dt letterpress-dark">${esc(d.wd)}, the ${esc(d.ord)} of ${esc(d.mon)}</p><p class="yr letterpress-dark">${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`};

/* 2 · Gilded Arch: an arch die-cut in matte obsidian with hot gold foil */
D['std-arch']={name:'Gilded Arch',sub:'paper-obsidian-matte',cut:'diecut-arch',sur:'#d8d0c4',
 html:d=>`<div class="ring r1"></div><div class="ring r2"></div><div class="mono"><span class="foil-gold">${esc(d.m1)}</span><span class="foil-gold">${esc(d.m2)}</span></div>
 <p class="sd foil-gold">Save the Date</p><h1 class="nm foil-gold">${esc(d.g)}<br><small>&amp;</small><br>${esc(d.b)}</h1>
 <p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}${note(d)}`};

/* 3 · Deckle & Ribbon: torn-edge handmade paper, a silk ribbon and a wax seal */
D['std-deckle']={name:'Deckle & Ribbon',sub:'paper-deckle-cream',cut:'deckle',sur:'#b9b0a4',
 html:d=>`<div class="top">${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)} <span>&amp;</span> ${esc(d.b)}</h1></div>
 <div class="ribbon"></div><div class="seal"><span>${esc(d.m1)}</span><span>${esc(d.m2)}</span></div>
 <div class="bot"><p class="dt">${d.D} . ${two(d.M)} . ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`};

/* 4 · Vellum Veil: printed olive branches on sage linen under a translucent vellum sheet, held by a brass brad */
D['std-vellum']={name:'Vellum Veil',sub:'paper-sage-linen',cut:'',sur:'#e6e0d6',
 html:d=>`<svg class="bot" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${olive(-4,120,70,-.9,.07,9,1,'#5d7a5b')}${olive(104,22,62,2.4,.08,8,9,'#5d7a5b')}${olive(96,138,48,-2.1,-.06,7,17,'#7b9478')}${olive(4,4,40,.7,-.05,6,23,'#7b9478')}</svg>
 <div class="vellum-sheet"></div><i class="brad"></i>
 <div class="txt"><p class="k">save the date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${d.D}.${two(d.M)}.${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`};

/* 5 · Emerald Crest: emerald velvet stock, a gold-foil frame with star corners and an interlaced crest */
D['std-emerald']={name:'Emerald Crest',sub:'paper-emerald-velvet',cut:'',sur:'#cdbfa8',
 html:d=>`<div class="ring r1"></div><div class="ring r2"></div>${['tl','tr','bl','br'].map(c=>`<svg class="cn ${c}" viewBox="0 0 20 20" aria-hidden="true"><path d="${star8(10,10,9)}" fill="url(#g-gold)"/><circle cx="10" cy="10" r="2.4" fill="#132a22"/></svg>`).join('')}
 <div class="crest"><span class="foil-gold">${esc(d.m1)}</span><span class="foil-gold">${esc(d.m2)}</span></div><p class="k foil-gold">Save the Date</p>
 <h1 class="nm foil-gold">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}`};

/* 6 · Editorial Issue: a magazine-cover layout on blush silk, oversized Bodoni numerals */
D['std-editorial']={name:'Editorial Issue',sub:'paper-blush-silk',cut:'',sur:'#2b2724',
 html:d=>`<header><span>Save the Date</span><span>Vol. 01 · ${d.Y}</span></header>
 <div class="cols"><div class="num"><b>${two(d.D)}</b><b>${two(d.M)}</b></div><div class="side"><h1 class="nm">${esc(d.g)}<i>&amp;</i>${esc(d.b)}</h1><p class="lede">are getting married${d.venue?` at ${esc(d.venue)}`:''}${d.place?`, ${esc(d.place)}`:''}.</p></div></div>
 <footer><span>${esc(d.wd)} · ${esc(d.mon)} ${d.Y}</span><span>${esc(d.note||'')}</span></footer>`};

/* 7 · Terracotta Sun: a half-arch die-cut in clay stock with a blind-debossed sun */
D['std-terracotta']={name:'Terracotta Sun',sub:'paper-terracotta-clay',cut:'diecut-half-arch',sur:'#e9dfd0',
 html:d=>`<div class="sun"><span>${esc(d.m1)}&amp;${esc(d.m2)}</span></div><p class="k">save the date</p>
 <h1 class="nm">${esc(d.g)}<br><span>&amp;</span> ${esc(d.b)}</h1><p class="dt">${two(d.D)} / ${two(d.M)} / ${String(d.Y).slice(2)}</p><p class="vn">${place(d)}</p>${note(d)}`};

/* 8 · Midnight Calendar: navy linen with chamfered corners and the day ringed in silver foil */
D['std-calendar']={name:'Midnight Calendar',sub:'paper-navy-linen',cut:'diecut-scallop',sur:'#c9c4bc',
 html:d=>`<p class="sd foil-silver">Save the Date</p><p class="mo">${esc(d.mon)} ${d.Y}</p>${calendar(d)}<h1 class="nm foil-silver">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="vn">${place(d)}</p>${note(d)}`};

/* 9 · Copper Monogram: a tall pill die-cut in ivory cotton with an oversized copper-foil monogram */
D['std-pill']={name:'Copper Monogram',sub:'paper-cotton-ivory',cut:'diecut-pill',sur:'#3a3430',
 html:d=>`${bis(d)}<div class="mono"><span class="foil-copper a">${esc(d.m1)}</span><i>&amp;</i><span class="foil-copper b">${esc(d.m2)}</span></div>
 <p class="k">save the date</p><h1 class="nm">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="dt">${two(d.D)} . ${two(d.M)} . ${d.Y}</p><p class="vn">${place(d)}</p>`};

/* 10 · Mughal Frame: deckled cream paper inside a gold-foil multi-foil arch with lattice corners */
D['std-mughal']={name:'Mughal Frame',sub:'paper-deckle-cream',cut:'deckle',sur:'#5a1e22',
 html:d=>`<svg class="arch" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true"><path d="${cusped(0)}" fill="none" stroke="url(#g-gold)" stroke-width="1.1"/><path d="${cusped(3)}" fill="none" stroke="url(#g-gold)" stroke-width=".45"/>
 ${[[14,124],[86,124]].map(([x,y])=>[0,1,2].map(i=>[0,1,2].map(j=>`<path d="${star8(x+(i-1)*5.2*(x<50?1:-1),y-j*5.2,2.2)}" fill="url(#g-gold)" fill-opacity="${(.9-.25*(i+j)/2).toFixed(2)}"/>`).join('')).join('')).join('')}</svg>
 <div class="txt">${bis(d)}<p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${mk('gold')}</div>`};

/* 11 · Blind Deboss: tone-on-tone impression with no ink, and only the date printed */
D['std-deboss']={name:'Blind Deboss',sub:'paper-cotton-ivory',cut:'',sur:'#8c8378',
 html:d=>`<p class="k blind-deboss">save the date</p><h1 class="nm blind-deboss"><span>${esc(d.g)}</span><span>${esc(d.b)}</span></h1><p class="dt">${two(d.D)}.${two(d.M)}.${d.Y}</p><p class="vn blind-deboss">${place(d)}</p>${d.note?`<p class="nt blind-deboss">${esc(d.note)}</p>`:''}`};

/* 12 · Copper Girih: obsidian stock with an Islamic girih lattice in copper foil fading down the card */
D['std-girih']={name:'Copper Girih',sub:'paper-obsidian-matte',cut:'',sur:'#d6cdc0',
 html:d=>{let g='';for(let y=-1;y<6;y++)for(let x=-1;x<7;x++){const cx=x*18+(y%2?9:0),cy=y*15.6;g+=`<path d="${star8(cx,cy,8.6,.7)}"/><circle cx="${cx}" cy="${cy}" r="2.6"/><path d="M${cx-9} ${cy}h4M${cx+5} ${cy}h4"/>`}
  return `<svg class="girih" viewBox="0 0 100 70" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke="url(#g-copper)" stroke-width=".55">${g}</g></svg>
  <div class="txt"><p class="k">save the date</p><h1 class="nm foil-copper">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="dt foil-copper">${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`}};

/* 13 · Perforated Stub: a ticket on sage linen, notched and perforated, with a tear-off date stub */
D['std-ticket']={name:'Perforated Stub',sub:'paper-sage-linen',cut:'ticket',sur:'#3d4a40',
 html:d=>`<div class="main"><p class="k">Save the Date</p><h1 class="nm">${esc(d.g)}<br><span>&amp;</span> ${esc(d.b)}</h1><p class="lede">are getting married</p><p class="vn">${place(d)}</p></div>
 <div class="perf"></div><div class="stub"><span>${esc(d.wd)}</span><b>${two(d.D)}.${two(d.M)}.${String(d.Y).slice(2)}</b><span>${esc(d.note||'Reserved for you')}</span></div>`};

/* 14 · Botanical Wreath: a hand-painted leaf wreath on blush silk, the names set inside it */
D['std-wreath']={name:'Botanical Wreath',sub:'paper-blush-silk',cut:'',sur:'#efe9e2',
 html:d=>{let w='';const G=['#7d9a7a','#9db39a','#5f7d5f','#b7c6ad'];for(let i=0;i<54;i++){const a=i/54*Math.PI*2,r=36+(rnd(i)-.5)*3,x=50+Math.cos(a)*r,y=50+Math.sin(a)*r;
   w+=`<path d="${leaf(x,y,6+rnd(i+3)*5,a+Math.PI/2+(i%2?.5:-.5)+(rnd(i+7)-.5)*.6,.38)}" fill="${G[i%4]}" fill-opacity="${(.5+rnd(i+9)*.4).toFixed(2)}"/>`}
  [[.15,1],[.62,2],[1.08,1],[2.6,2],[3.5,1],[4.3,2],[5.4,1]].forEach(([a,k],j)=>{const x=50+Math.cos(a)*36,y=50+Math.sin(a)*36;for(let p=0;p<5;p++){const pa=p/5*Math.PI*2;w+=`<circle cx="${(x+Math.cos(pa)*1.8*k).toFixed(2)}" cy="${(y+Math.sin(pa)*1.8*k).toFixed(2)}" r="${(1.5*k).toFixed(2)}" fill="${j%2?'#e3a9a0':'#f2cfc4'}" fill-opacity=".85"/>`}w+=`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(.8*k).toFixed(2)}" fill="#c9a24f"/>`});
  return `<div class="wr"><svg viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#watercolour)">${w}</g></svg><h1 class="nm">${esc(d.g)}<span>&amp;</span>${esc(d.b)}</h1></div>
  <p class="k">save the date</p><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}`}};

/* 15 · Airmail Postmark: airmail-striped border, a perforated stamp with the monogram and a dated postmark */
D['std-airmail']={name:'Airmail Postmark',sub:'paper-cotton-ivory',cut:'',sur:'#a9b5bf',
 html:d=>`<div class="air"></div><div class="stamp"><div><span>${esc(d.m1)}&amp;${esc(d.m2)}</span>${mk('cream')}<small>${d.Y}</small></div></div>
 <div class="pm"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="50" cy="50" r="33" fill="none" stroke="currentColor" stroke-width="1.2"/></svg><b>${esc((d.place||'With love').slice(0,14))}</b><span>${two(d.D)} ${esc(d.monS)} ${d.Y}</span></div>
 <svg class="cancel" viewBox="0 0 60 24" aria-hidden="true"><path d="M0 4q7.5-4 15 0t15 0 15 0 15 0M0 12q7.5-4 15 0t15 0 15 0 15 0M0 20q7.5-4 15 0t15 0 15 0 15 0" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
 <div class="txt"><p class="sd">Save the Date</p><h1 class="nm">${esc(d.g)} &amp; ${esc(d.b)}</h1><p class="dt">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${place(d)}</p>${note(d)}</div>`};

window.STD_DESIGNS=Object.assign(window.STD_DESIGNS||{},D);
})();
