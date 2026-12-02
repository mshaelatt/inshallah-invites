/* Save the Date · Tidal Mirror: ten cinematic beach cards, each with a photograph (the couple's own, or a painted beach scene),
   a slow camera move, a water or glass reflection and a film grade, then the Save the Date cover and the suite.
   Every picture setting is per card in cfg.beach.c<n> (c0 is the cover): photo, zoom, x, y (focal point), cam, mir, grade, cap.
   The wording lives in cfg.beach too; names, date, times and venue come from the usual fields. Styles in tidal.css. */
(function(){
const L=window.STD_LIB||{},{esc,mk,calCard}=L,D={};/* the designer loads this file too, for the defaults in window.TIDAL */
const CAMS=['cam-slow-drift','cam-slow-push-in','cam-pan-right-gentle','cam-pan-left-gentle','cam-parallax-float','cam-gentle-breathe','cam-still'];
const MIRS=['mirror-bottom-tide','mirror-top-reflection','mirror-glass-split','mirror-horizon-ripple','mirror-none'];
const GRADES=['film-beach-golden','film-sea-mist','film-dusk-horizon','film-natural'];
const MARKS=['ring','heart','stamp','brush','dot','foil'];
/* the default for each card: picture, chapter line, caption, camera, reflection, grade, zoom and focal point, and how tall the picture sits */
const SLOT=[
 {img:'cover',cap:'',cam:'cam-slow-push-in',mir:'mirror-bottom-tide',grade:'film-beach-golden',zoom:1.04,x:50,y:45},
 {img:'01',ch:'Scene 01 · First light on water',cap:'Where morning tide meets quiet prayer',cam:'cam-pan-right-gentle',mir:'mirror-horizon-ripple',grade:'film-beach-golden',zoom:1.06,x:50,y:50,h:62},
 {img:'02',ch:'Scene 02 · Two souls by the shore',cap:'Footprints side by side in warm coastal sand',cam:'cam-slow-push-in',mir:'mirror-glass-split',grade:'film-beach-golden',zoom:1.05,x:50,y:58,h:58},
 {img:'03',ch:'Scene 03 · Golden hour memory',cap:'Every wave carries a memory we chose to keep',cam:'cam-parallax-float',mir:'mirror-bottom-tide',grade:'film-dusk-horizon',zoom:1.08,x:50,y:58,h:80},
 {img:'04',ch:'Scene 04 · Mark the tide',cap:'The day the ocean breeze felt like celebration',cam:'cam-gentle-breathe',mir:'mirror-top-reflection',grade:'film-sea-mist',zoom:1.05,x:50,y:40,h:36},
 {img:'05',ch:'Scene 05 · Golden hour timeline',cap:'When afternoon light turns liquid gold',cam:'cam-pan-left-gentle',mir:'mirror-bottom-tide',grade:'film-beach-golden',zoom:1.06,x:50,y:45,h:46},
 {img:'06',ch:'Scene 06 · The coastal venue',cap:'Where palm silhouettes meet open sea',cam:'cam-slow-push-in',mir:'mirror-glass-split',grade:'film-beach-golden',zoom:1.07,x:50,y:62,h:62},
 {img:'07',ch:'Scene 07 · Sacred blessing',cap:'Peace like still water at dusk',cam:'cam-gentle-breathe',mir:'mirror-horizon-ripple',grade:'film-sea-mist',zoom:1.05,x:50,y:50,h:44},
 {img:'08',ch:'Scene 08 · Tranquility & mercy',cap:'Sakinah — a sky mirrored on wet sand',cam:'cam-pan-right-gentle',mir:'mirror-bottom-tide',grade:'film-dusk-horizon',zoom:1.08,x:50,y:46,h:52},
 {img:'09',ch:'Scene 09 · Thoughts for the shore',cap:'Warm lanterns lit as the evening breeze arrives',cam:'cam-parallax-float',mir:'mirror-top-reflection',grade:'film-dusk-horizon',zoom:1.05,x:50,y:72,h:54},
 {img:'10',ch:'Scene 10 · Into the horizon',cap:'Grateful for every wave that brought you here',cam:'cam-slow-push-in',mir:'mirror-bottom-tide',grade:'film-beach-golden',zoom:1.06,x:50,y:64,h:58}];
/* the wording, as it reads until the couple changes it */
const TXT={line1:'Two tides rising toward one calm horizon',quote:'Like the tide returning to the shore, our hearts found their stillness in each other.',subnote:'A quiet beginning under warm coastal skies',
 badge:'Save the date',attire:'Breezy coastal formal · linen, ivory & sand',coords:'',heading:'Coastal details',
 n1:'Soft sea breeze in the evening — bring a light wrap or shawl.',n2:'Footwear-friendly pathways from courtyard to lawn.',n3:'Your presence and du’as are our most cherished gift.',
 msg:'As the sun dips into the sea and the horizon glows, we look forward to sharing joy, warmth and prayers with you.',sign:'With love, peace & du’as',
 duaAr:'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',duaTr:'Barakallahu lakuma wa baraka ‘alaykuma wa jama‘a baynakuma fi khayr',duaEn:'May Allah bless you both, shower His blessings upon you, and unite you both in goodness.',
 verseAr:'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا',verseTr:'Wa min ayatihi an khalaqa lakum min anfusikum azwajan litaskunu ilayha',verseEn:'And of His signs is that He created for you from yourselves mates that you may find tranquility in them.',verseRef:'Qur’an 30:21'};
window.TIDAL={SLOT,TXT,CAMS,MARKS,MIRS,GRADES};

const num=(v,dflt,a,b)=>{const n=parseFloat(v);return isFinite(n)?Math.min(b,Math.max(a,n)):dflt};
const one=(v,list,dflt)=>list.includes(v)?v:dflt;
/* only the couple's uploaded photo (here in the designer, or stored with their order) or the painted default */
const okPhoto=u=>typeof u==='string'&&/^(blob:|data:image\/(jpeg|png|webp);|https:\/\/[a-z0-9.-]+\.public\.blob\.vercel-storage\.com\/)/i.test(u);
const T=(d,k)=>d.get('beach.'+k,'')||TXT[k];
const srcOf=(d,n)=>{const u=d.get(`beach.c${n}.photo`,'');return okPhoto(u)?u:`/assets/tidal/${SLOT[n].img}.webp`};
/* the frosted glass behind a card: its own photo, softened (baked once in prepare) and darkened so white writing reads */
const glass=(d,n,cls='')=>`<div class="tg ${cls}" aria-hidden="true"><img class="gb" src="${esc(srcOf(d,n))}" alt="" decoding="async"></div>`;
function shot(d,n,extra=''){const s=SLOT[n],g=k=>d.get(`beach.c${n}.${k}`,''),z=num(g('zoom'),s.zoom,1,2),x=num(g('x'),s.x,0,100),y=num(g('y'),s.y,0,100),
  cam=one(g('cam'),CAMS,s.cam),mir=one(g('mir'),MIRS,s.mir),gr=one(g('grade'),GRADES,s.grade),src=srcOf(d,n),
  im=`<span class="zm" style="transform-origin:${x}% ${y}%;transform:scale(${z.toFixed(3)})"><img class="ph" src="${esc(src)}" alt="" decoding="async" style="object-position:${x}% ${y}%"></span>`;
 return `<div class="cv ${cam} ${mir} ${gr} ${extra}"><div class="cvp">${im}</div>${mir==='mirror-none'?'':`<div class="mir"><div class="mi">${im}</div><i class="tint"></i></div>`}<i class="fx"></i></div>`}
const cap=(d,n)=>{const c=d.get(`beach.c${n}.cap`,'')||SLOT[n].cap;return c?`<p class="tcap tx">${esc(c)}</p>`:''};
const head=n=>`<p class="tk tx">${esc(SLOT[n].ch)}</p>`;
const ap=m=>{const h=Math.floor(m/60)%24;return `${(h%12)||12}:${String(((m%60)+60)%60).padStart(2,'0')} ${h<12?'AM':'PM'}`},mins=x=>{const [h,m]=String(x||'16:00').split(':').map(Number);return h*60+(m||0)};
function hijriEn(d){try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d.Y,d.M-1,d.D)).replace(/\s*AH$/,'')+' AH'}catch(_){return ''}}

/* the ten cards */
function pages(d){const A=window.STD_AR,st=mins(d.get('event.start','16:00')),en=d.get('event.end','')?mins(d.get('event.end','')):st+300,
  mark=one(d.get('beach.mark',''),MARKS,'ring'),hj=A?A.dates(d.Y,d.M,d.D).hijri:'',place=[d.landmark,d.town].filter(Boolean).map(esc).join(', '),
  slot=(k,m,w)=>{const v=d.get('beach.'+k,'');return v||`${ap(m)} — ${w}`},attire=d.dress||T(d,'attire');
 const P=[
  /* 1 Bismillah */
  `${head(1)}${shot(d,1)}${cap(d,1)}<div class="tb">${d.bis?`<p class="tar big tx" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p><p class="ttl tx">Bismillah-ir-Rahman-ir-Rahim</p><p class="tme tx">In the name of Allah, the Most Gracious, the Most Merciful</p>`:''}<p class="tln tx">${esc(T(d,'line1'))}</p></div>`,
  /* 2 bride & groom */
  `${head(2)}${shot(d,2)}${cap(d,2)}<div class="tb"><p class="tpre tx">${esc(d.preface)}</p><p class="tnm tx">${esc(d.G)}</p>${d.gp?`<p class="tpar tx">${esc(d.gp)}</p>`:''}<p class="tamp tx">&amp;</p><p class="tnm tx">${esc(d.B)}</p>${d.bp?`<p class="tpar tx">${esc(d.bp)}</p>`:''}</div>`,
  /* 3 our story */
  `${head(3)}${shot(d,3)}${cap(d,3)}<div class="tb"><p class="tq tx">&ldquo;${esc(T(d,'quote'))}&rdquo;</p><p class="tsub tx">${esc(T(d,'subnote'))}</p></div>`,
  /* 4 the calendar */
  `${head(4)}${shot(d,4)}${cap(d,4)}<div class="tb"><p class="tbadge tx">${esc(T(d,'badge'))}</p><p class="tmy tx">${esc(d.mon)} ${d.Y}</p><div class="tcal tx">${calCard(d,mark,'')}</div>${hj?`<p class="thj tx" lang="ar">${hj}</p>`:''}<p class="the tx">${esc(hijriEn(d))}</p></div>`,
  /* 5 golden hour timing */
  `${head(5)}${shot(d,5)}${cap(d,5)}<div class="tb"><p class="tdate tx">${esc(d.wd)}, ${d.D} ${esc(d.mon)} ${d.Y}</p><ul class="tsl">${[
   slot('t1',st-30,'Guests arrive by the breeze'),slot('t2',st,`${d.label} ceremony`),slot('t3',st+90,'Sunset & coastal tea'),slot('t4',Math.max(st+180,en-90),'Evening feast')].map(x=>{const [a,b]=x.split(/\s+—\s+/);return `<li class="tx"><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</li>`}).join('')}</ul>${d.time2?`<p class="tsub tx">${esc(d.time2)}</p>`:''}</div>`,
  /* 6 the venue */
  `${head(6)}${shot(d,6)}${cap(d,6)}<div class="tb"><p class="tvn tx">${esc(d.venue||'The venue')}</p>${place?`<p class="tpl tx">${place}</p>`:''}${T(d,'coords')?`<p class="tco tx">${esc(T(d,'coords'))}</p>`:''}${attire?`<p class="tat tx">${esc(attire)}</p>`:''}</div>`,
  /* 7 the du'a */
  `${head(7)}${shot(d,7)}${cap(d,7)}<div class="tb">${d.gAr?`<p class="tan tx" lang="ar">${esc(d.gAr)} و ${esc(d.bAr)}</p>`:''}<p class="tar tx" lang="ar">${esc(T(d,'duaAr'))}</p><p class="ttl tx">${esc(T(d,'duaTr'))}</p><p class="tme tx">${esc(T(d,'duaEn'))}</p></div>`,
  /* 8 the verse */
  `${head(8)}${shot(d,8)}${cap(d,8)}<div class="tb"><p class="tar tx" lang="ar">${esc(T(d,'verseAr'))}</p><p class="ttl tx">${esc(T(d,'verseTr'))}</p><p class="tme tx">&ldquo;${esc(T(d,'verseEn'))}&rdquo; <span>${esc(T(d,'verseRef'))}</span></p></div>`,
  /* 9 coastal notes */
  `${head(9)}${shot(d,9)}${cap(d,9)}<div class="tb"><p class="thd tx">${esc(T(d,'heading'))}</p><ul class="tnt">${['n1','n2','n3'].map(k=>{const v=d.get('beach.'+k,'');return v==='-'?'':v||TXT[k]}).filter(Boolean).map(x=>`<li class="tx">${esc(x)}</li>`).join('')}</ul>${d.rsvp?`<p class="trs tx">${esc(d.rsvp)}</p>`:''}</div>`,
  /* 10 the conclusion */
  `${head(10)}${shot(d,10)}${cap(d,10)}<div class="tb"><p class="tmsg tx">${esc(T(d,'msg'))}</p><p class="tso tx">${esc(T(d,'sign'))}</p><p class="tsig tx">${esc(d.hosts)}</p>${mk('tx')}</div>`];
 return P.map((html,k)=>({html:glass(d,k+1)+html,cut:'',f:'tidal',ink:'#ffffff',acc:'#f3ddb0',vars:`--ph:${SLOT[k+1].h}cqw;--pd:'Cormorant Garamond',Georgia,serif;--ps:'Cormorant Garamond',Georgia,serif;--pss:'Montserrat',sans-serif;--arf:'Amiri','Noto Naskh Arabic',serif`,cls:' tdl'}))}

/* the cover: the photograph fills the card, the save the date is printed over the water */
D['std-tidal']={name:'Tidal Mirror',sub:'paper-glass',cut:'',sur:'#e4dccf',
 html:d=>`${shot(d,0,'full')}${glass(d,0,'tgc')}<div class="tcv"><p class="k">${esc(d.get('beach.badge','')||'Save the date')}</p><p class="sd">Save the Date</p><p class="nm">${esc(d.g)} <span>&amp;</span> ${esc(d.b)}</p><p class="dt">${esc(d.wd)} · ${d.D} ${esc(d.mon)} ${d.Y}</p><p class="vn">${esc([d.venue,d.town].filter(Boolean).join(' · '))}</p>${d.note?`<p class="nt">${esc(d.note)}</p>`:''}${mk('light')}</div>`,
 pages,
 /* the closing suite: ten cards round the cover, in three rows */
 suite:{cover:[0,0,0,.27],pages:[[-38,-25.5,-2,.22],[-12.7,-26.5,1.2,.22],[12.7,-25.5,-1,.22],[38,-26.5,2,.22],[-38,0,1.5,.22],[38,0,-1.5,.22],[-38,25.5,-1.2,.22],[-12.7,26.5,1.6,.22],[12.7,25.5,-1.8,.22],[38,26.5,1,.22]]},
 /* before the first scroll: each picture gets its film colour baked in once (a moving picture with a live colour filter is costly on phones) */
 prepare:async root=>{const G={'film-beach-golden':'contrast(1.04) saturate(1.14) sepia(.16) brightness(1.03)','film-sea-mist':'contrast(.96) saturate(.92) brightness(1.05)','film-dusk-horizon':'contrast(1.1) saturate(1.18) sepia(.22) brightness(.96)'};
  const t=document.createElement('canvas').getContext('2d'),CF=t&&('filter' in t);const C=window.__tdlBake||(window.__tdlBake=new Map()),jobs=[];
  if(CF)root.querySelectorAll('.cv').forEach(cv=>{const gr=[...cv.classList].find(c=>G[c]);if(!gr||cv.classList.contains('baked'))return;const ims=[...cv.querySelectorAll('img.ph')];if(!ims.length)return;const src=ims[0].getAttribute('src'),key=src+'|'+gr;
   if(!C.has(key))C.set(key,new Promise(res=>{const im=new Image();im.onload=()=>{try{const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
     const g=c.getContext('2d');g.filter=G[gr];g.drawImage(im,0,0,c.width,c.height);c.toBlob(b=>res(b?URL.createObjectURL(b):null),'image/jpeg',.9)}catch(_){res(null)}};im.onerror=()=>res(null);im.src=src}));
   jobs.push(C.get(key).then(u=>{if(!u)return;return Promise.all(ims.map(i=>{i.src=u;return i.decode?i.decode().catch(()=>{}):0})).then(()=>cv.classList.add('baked'))}))});
  root.querySelectorAll('.tg').forEach(tg=>{if(tg.classList.contains('baked'))return;const im=tg.querySelector('img');if(!im)return;const src=im.getAttribute('src');
   if(!C.has('glass|'+src))C.set('glass|'+src,new Promise(res=>{const I=new Image();I.onload=()=>{try{const w=30,h=Math.max(1,Math.round(w*I.naturalHeight/I.naturalWidth)),a=document.createElement('canvas');a.width=w;a.height=h;const ga=a.getContext('2d');ga.imageSmoothingQuality='high';ga.drawImage(I,0,0,w,h);
     const b=document.createElement('canvas');b.width=480;b.height=Math.round(480*h/w);const gb=b.getContext('2d');gb.imageSmoothingQuality='high';gb.drawImage(a,0,0,b.width,b.height);b.toBlob(x=>res(x?URL.createObjectURL(x):null),'image/jpeg',.9)}catch(_){res(null)}};I.onerror=()=>res(null);I.src=src}));
   jobs.push(C.get('glass|'+src).then(u=>{if(!u)return;im.src=u;return(im.decode?im.decode().catch(()=>{}):0)}).then(()=>tg.classList.add('baked')))});
  await Promise.all(jobs)},
 suiteZoom:w=>Math.min(.98,innerWidth*.96/(w*1.0),innerHeight*.92/(w*1.04))};
window.STD_DESIGNS=Object.assign(window.STD_DESIGNS||{},D);
})();
