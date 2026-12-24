/* The Save the Date picture: one image with the couple's names, their parents, the date, time and venue, in the colours, fonts and
   shape of the chosen design. The designer makes two when a card is published: `post` (1080x1350, sent on WhatsApp with the link)
   and `wide` (1200x630, shown on top of the link by WhatsApp and others, see middleware.js).
   SHARECARD.make(cfg, template, address) -> { post, wide } (canvases); SHARECARD.message(cfg, link) -> the WhatsApp text. */
window.SHARECARD=(()=>{
const js=src=>new Promise(res=>{if([...document.scripts].some(s=>s.getAttribute('src')===src))return res();const e=document.createElement('script');e.src=src;e.onload=e.onerror=()=>res();document.head.appendChild(e)});
const pic=src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src});
const has=v=>typeof v==='string'&&!!v.trim(),fam=s=>String(s||'').split(',')[0].replace(/['"]/g,'').trim();
const lum=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const hex=h=>{h=String(h||'').replace('#','');if(h.length===3)h=[...h].map(x=>x+x).join('');return /^[0-9a-f]{6}$/i.test(h)?[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)):null};
const con=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)},rgb=(c,a=1)=>`rgba(${c.map(Math.round).join(',')},${a})`,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
/* the paper and the surface behind it, read from the design's own picture (the middle colour of each area) */
async function colours(t){let paper=[246,241,231],back=[214,207,194];try{const im=await pic('/'+t.thumb),c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,64,48);
  const mid=(a,b,w,h)=>{const d=x.getImageData(a,b,w,h).data,p=[];for(let i=0;i<d.length;i+=4)p.push([d[i],d[i+1],d[i+2]]);p.sort((m,n)=>lum(m)-lum(n));return p[p.length>>1]};paper=mid(22,8,20,30);back=mid(1,4,10,40)}catch(e){}return {paper,back}}
const FOIL={'foil-gold':['#9b7430','#f2dc9c','#c39a45','#f6e6b4','#a67c34'],'foil-silver':['#8d949c','#f2f5f8','#aab2bb','#ffffff','#949ba4'],'foil-copper':['#9a5a3c','#efc0a2','#bd7a57','#f4cfb6','#9a5a3c']};
const AR={amiri:'Amiri',ruqaa:'Aref Ruqaa',kufi:'Reem Kufi'};
async function fonts(list){const L=[...new Set(list.filter(Boolean))],id='sc-fonts-'+L.join('-').replace(/\W/g,'');
  if(!document.getElementById(id)){await Promise.all(L.map(f=>new Promise(res=>{const l=document.createElement('link');l.rel='stylesheet';l.href=`https://fonts.googleapis.com/css2?family=${encodeURIComponent(f).replace(/%20/g,'+')}${{'Cormorant Garamond':':ital,wght@0,400;0,500;1,400;1,500',Montserrat:':wght@600'}[f]||''}&display=swap`;l.onload=l.onerror=()=>res();document.head.appendChild(l);setTimeout(res,5000)})));const m=document.createElement('meta');m.id=id;document.head.appendChild(m)}
  await Promise.race([Promise.all(L.flatMap(f=>['','italic ','500 ','italic 500 ','600 '].map(v=>document.fonts.load(`${v}40px "${f}"`,/Amiri|Ruqaa|Kufi/.test(f)?'بسم':'Aa&').catch(()=>{})))),new Promise(r=>setTimeout(r,6000))])}
function details(c){const g=(c.groom||{}).name||'',b=c.solo?'':(c.bride||{}).name||'',ev=c.event||{},v=c.venue||{},lang=/^[a-z]{2,3}$/i.test(c.lang||'')?c.lang:'en',loc=lang==='en'?'en-GB':lang;
  const D=/^\d{4}-\d{2}-\d{2}$/.test(ev.date||'')?new Date(ev.date+'T00:00:00Z'):null;let date='';if(D)try{date=D.toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}catch(e){date=D.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
  const tm=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(s||'');return m?`${(+m[1]%12)||12}:${m[2]} ${+m[1]<12?'AM':'PM'}`:''},time=[tm(ev.start),tm(ev.end)].filter(Boolean).join(' – ');
  return {g,b,gs:(c.groom||{}).short||g.split(' ')[0],bs:c.solo?'':(c.bride||{}).short||b.split(' ')[0],gp:(c.groom||{}).parents||'',bp:c.solo?'':(c.bride||{}).parents||'',label:ev.label||'',date,time,venue:v.name||'',place:[v.landmark,v.place].filter(has).join(', '),
    top:c.bismillah===false||c.bismillah===''?'':has(c.bismillah)&&c.bismillah!=='true'&&c.bismillah!=='false'?c.bismillah:c.bismillah==='false'?'':'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',cal:window.FAITH?FAITH.ending(c)==='cal':c.ending!==false&&!has(c.ending),note:(c.std||{}).note||''}}
async function style(t){if(!(window.STD_AT||{})[t.id]){await js('/s/arabic.js');if(!window.STD_LIB)await js('/s/designs.js');if(t.batch)await js(`/s/b/${t.batch}.js`)}
  const a=(window.STD_AT||{})[t.id]||{},d=(window.STD_DESIGNS||{})[t.id]||{},col=await colours(t),back=col.back,paper=t.id==='std-tidal'?[34,50,61]:lum(col.paper)>.35?mix(col.paper,[255,253,248],.42):col.paper;let ink=hex(a.ink)||[59,42,32],acc=hex(a.acc)||[140,104,58];
  if(con(ink,paper)<4.5)ink=lum(paper)>.3?[45,36,28]:[246,238,222];if(con(acc,paper)<3)acc=mix(acc,ink,.65);if(con(acc,paper)<3)acc=ink;
  const foil=FOIL[a.fin]&&con(hex(FOIL[a.fin][2]),paper)>=2.6?FOIL[a.fin]:null;
  return {paper,back,ink,acc,foil,pd:fam(a.pd)||'Cormorant Garamond',ps:fam(a.ps)||'Cormorant Garamond',scr:!!a.scr,up:!!a.up,ar:AR[a.f]||'Amiri',arch:/arch|ogee|dome|moon|gh1/.test(d.cut||'')}}
/* a line of text: { s text, z size, f font, c colour, i italic, u capitals, sp letter spacing, foil, n most lines, a space above } */
function lay(x,S,w,B){const out=[];for(const b of B){let z=b.z,L;const txt=b.u?b.s.toLocaleUpperCase():b.s,set=()=>{x.font=`${b.i?'italic ':''}${b.b||400} ${z}px "${b.f}",${/Amiri|Ruqaa|Kufi/.test(b.f)?'Amiri,serif':'"Cormorant Garamond",Amiri,serif'}`;if('letterSpacing' in x)x.letterSpacing=(b.sp||0)*z+'px'};
   for(;;){set();L=[];let l='';for(const q of txt.split(/\s+/)){const n=l?l+' '+q:q;if(l&&x.measureText(n).width>w){L.push(l);l=q}else l=n}if(l)L.push(l);if((L.length<=(b.n||1)&&L.every(k=>x.measureText(k).width<=w))||z<b.z*.42)break;z*=.95}
   out.push({...b,z,L,h:L.length*z*(b.lh||1.22),a:b.a||0})}return out}
function text(x,S,cx,y,w,h,B){let P=lay(x,S,w,B),H=P.reduce((s,p)=>s+p.h+p.a,0);for(let k=0;k<14&&H>h;k++){B=B.map(b=>({...b,z:b.z*.95,a:(b.a||0)*.93}));P=lay(x,S,w,B);H=P.reduce((s,p)=>s+p.h+p.a,0)}
  let t=y+(h-H)/2;x.textAlign='center';x.textBaseline='middle';for(const p of P){t+=p.a;if(p.draw){p.draw(cx,t+p.h/2);t+=p.h;continue}x.font=`${p.i?'italic ':''}${p.b||400} ${p.z}px "${p.f}",${/Amiri|Ruqaa|Kufi/.test(p.f)?'Amiri,serif':'"Cormorant Garamond",Amiri,serif'}`;if('letterSpacing' in x)x.letterSpacing=(p.sp||0)*p.z+'px';const lh=p.h/p.L.length;
    p.L.forEach((l,i)=>{if(p.foil&&S.foil){const m=x.measureText(l).width/2,g=x.createLinearGradient(cx-m,0,cx+m,p.z*.5);S.foil.forEach((c,j)=>g.addColorStop(j/(S.foil.length-1),c));x.fillStyle=g}else x.fillStyle=rgb(p.c||S.ink);x.fillText(l,cx+(p.sp||0)*p.z/2,t+lh*(i+.5))});t+=p.h}if('letterSpacing' in x)x.letterSpacing='0px'}
/* the card: its shape, paper, grain, frame and shadow on the design's surface */
function shape(x,X,Y,W,H,arch,k=0){x.beginPath();X+=k;Y+=k;W-=2*k;H-=2*k;if(arch){const r=W/2,ry=Math.min(r,H*.34);x.moveTo(X,Y+H);x.lineTo(X,Y+ry);x.ellipse(X+r,Y+ry,r,ry,0,Math.PI,0);x.lineTo(X+W,Y+H);x.closePath()}else x.rect(X,Y,W,H)}
let GR=null;function grain(){if(GR)return GR;const c=document.createElement('canvas');c.width=c.height=220;const x=c.getContext('2d'),d=x.createImageData(220,220);let s=7;for(let i=0;i<d.data.length;i+=4){s=(s*16807)%2147483647;const v=s%2?255:0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=(s%13)}x.putImageData(d,0,0);return GR=c}
function board(w,h,S,X,Y,W,H,arch){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,rgb(mix(S.back,[255,255,255],.1)));g.addColorStop(1,rgb(mix(S.back,[0,0,0],.16)));x.fillStyle=g;x.fillRect(0,0,w,h);
  x.save();x.shadowColor='rgba(20,14,8,.42)';x.shadowBlur=w*.045;x.shadowOffsetX=w*.008;x.shadowOffsetY=w*.02;shape(x,X,Y,W,H,arch);x.fillStyle=rgb(S.paper);x.fill();x.restore();
  x.save();shape(x,X,Y,W,H,arch);x.clip();const l=x.createLinearGradient(X,Y,X+W,Y+H);l.addColorStop(0,'rgba(255,255,255,.10)');l.addColorStop(.5,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=l;x.fillRect(X,Y,W,H);x.restore();
  const q=x.createPattern(grain(),'repeat');x.fillStyle=q;x.fillRect(0,0,w,h);
  const line=(k,t)=>{shape(x,X,Y,W,H,arch,k);if(S.foil){const f=x.createLinearGradient(X,Y,X+W,Y+H);S.foil.forEach((c2,j)=>f.addColorStop(j/(S.foil.length-1),c2));x.strokeStyle=f}else x.strokeStyle=rgb(S.acc,.75);x.lineWidth=t;x.stroke()},m=Math.min(W,H);line(m*.032,m*.0042);line(m*.045,m*.0016);return {c,x}}
async function mark(col){try{const im=await pic('/assets/inshaallah.svg'),c=document.createElement('canvas');c.width=240;c.height=308;const x=c.getContext('2d');x.drawImage(im,0,0,240,308);x.globalCompositeOperation='source-in';if(Array.isArray(col[0])||typeof col[0]==='string'){const g=x.createLinearGradient(0,0,240,308);col.forEach((k,i)=>g.addColorStop(i/(col.length-1),k));x.fillStyle=g}else x.fillStyle=rgb(col);x.fillRect(0,0,240,308);return c}catch(e){return null}}
async function make(cfg,t,address){const S=await style(t),d=details(cfg);await fonts([S.pd,S.ps,S.ar,'Cormorant Garamond','Montserrat']);const M=d.cal?await mark(S.foil||S.acc):null;
  const nm=S.up?{u:1,sp:.06}:{},it=S.scr?{}:{i:1},arT=/[\u0600-\u06ff]/.test(d.top),soft=mix(S.ink,S.paper,.12),B=(...a)=>a.filter(Boolean).filter(b=>b.draw||has(b.s));
  const rule=z=>({s:'',z,h0:z,draw:null});
  const draw=(w,h,X,Y,W,H,arch,blocks,padT,padB,foot)=>{const {c,x}=board(w,h,S,X,Y,W,H,arch);text(x,S,w/2,Y+padT,W*.78,H-padT-padB,blocks);if(M){const mh=foot.m,mw=mh*240/308;x.drawImage(M,w/2-mw/2,Y+H-foot.b-mh,mw,mh)}
    if(address&&foot.u){x.font=`600 ${foot.u}px Montserrat,Arial,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillStyle=rgb(S.ink,.9);let z=foot.u;while(x.measureText(address).width>W*.8&&z>12){z-=1;x.font=`600 ${z}px Montserrat,Arial,sans-serif`}x.fillText(address,w/2,Y+H-foot.uy)}return c};
  const post=draw(1080,1350,100,70,880,1210,S.arch,B(
    {s:d.top,z:arT?46:32,f:arT?S.ar:S.ps,c:S.acc,lh:1.6},{s:'Save the Date',z:S.scr?92:70,f:S.ps,c:S.acc,...it,a:4,lh:1.2},
    {s:d.g,z:76,f:S.pd,foil:1,n:2,a:34,lh:1.12,...nm},{s:d.gp,z:S.scr?35:31,f:S.scr?'Cormorant Garamond':S.ps,c:soft,i:1,n:2,a:8},
    d.b&&{s:'&',z:58,f:S.ps,c:S.acc,...it,a:14,lh:1.05},{s:d.b,z:76,f:S.pd,foil:1,n:2,a:10,lh:1.12,...nm},{s:d.bp,z:S.scr?35:31,f:S.scr?'Cormorant Garamond':S.ps,c:soft,i:1,n:2,a:8},
    {s:d.date,z:44,f:S.pd,n:2,a:44,lh:1.2},{s:[d.label,d.time].filter(has).join('  ·  '),z:32,f:'Cormorant Garamond',b:500,c:soft,n:2,a:8},
    {s:d.venue,z:44,f:S.pd,foil:0,c:S.ink,n:2,a:30,lh:1.16},{s:d.place,z:32,f:'Cormorant Garamond',b:500,c:soft,n:2,a:6}),S.arch?120:64,address?(M?204:112):(M?166:70),{m:84,b:address?104:70,u:address?23:0,uy:72});
  const names=[d.gs,d.bs].filter(has).join(' & '),par=[d.gp,d.bp].filter(has);
  const wide=draw(1200,630,60,36,1080,558,false,B({s:'Save the Date',z:S.scr?66:48,f:S.ps,c:S.acc,...it,lh:1.2},{s:names,z:96,f:S.pd,foil:1,a:6,lh:1.12,...nm},{s:par.join('   ·   '),z:27,f:'Cormorant Garamond',b:500,i:1,c:soft,n:2,a:8},
    {s:d.date,z:42,f:S.pd,a:26},{s:[d.time,d.venue,d.place].filter(has).join('  ·  '),z:30,f:'Cormorant Garamond',b:500,c:soft,n:2,a:6}),46,M?112:46,{m:64,b:40,u:0});
  return {post,wide}}
const blob=(c,q=.9)=>new Promise((res,rej)=>{try{c.toBlob(b=>b?res(b):rej(new Error('picture')),'image/jpeg',q)}catch(e){rej(e)}});
function message(cfg,link){const d=details(cfg),n=[d.gs,d.bs].filter(has).join(' & ');return `Assalamu alaikum! Please save the date${d.label?` for our ${d.label}`:''}.\n\n${n}\n${d.date}${d.time?`, ${d.time}`:''}${d.venue?`\n${[d.venue,d.place].filter(has).join(', ')}`:''}\n\nOpen our card: ${link}`}
return {make,blob,message}})();
