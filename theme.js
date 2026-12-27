/* The website's look (see theme.css): Morning (off-white, the default) or Night, chosen with the switch in the top bar and
   remembered on the visitor's device. Runs in <head> so the page paints in the right mode straight away,
   and loads the heading font, Montserrat. Body text uses Helvetica / Helvetica Neue, falling back to Arial. */
(function(){
var d=document.documentElement,h=document.head,K='ii-mode',t='light';
try{var v=localStorage.getItem(K);if(v==='dark'||v==='light')t=v;localStorage.removeItem('ii-theme')}catch(e){}
d.setAttribute('data-theme',t);
function meta(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#161711':'#dddbd7')}
meta();
if(!document.getElementById('ii-fonts')&&h){
 var p=document.createElement('link');p.rel='preconnect';p.href='https://fonts.gstatic.com';p.crossOrigin='';h.appendChild(p);
 var l=document.createElement('link');l.id='ii-fonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap';h.appendChild(l)}
/* Language: English (the default) or Arabic, chosen with the English / العربية switch beside Morning / Night and
   remembered on the visitor's device (?lang=ar or ?lang=en in an address sets it too). Arabic turns the page right to
   left and loads ar.js, which swaps the wording (see tools/build-ar.py). Only the homepage, the designer pages and the
   policy pages have Arabic; the guides and occasion pages stay English and show no switch. */
var LK='ii-lang',lg='en',lq=/[?&]lang=(ar|en)(&|$)/.exec(location.search);
try{if(lq)localStorage.setItem(LK,lq[1]);if(localStorage.getItem(LK)==='ar')lg='ar'}catch(e){if(lq&&lq[1]==='ar')lg='ar'}
var hn=location.hostname.toLowerCase(),
    AROK=!(/\.inshallahinvites\.com$/.test(hn)&&!/^www\./.test(hn))&&!/^\/(invitations|templates|guides|save-the-date|wedding-invitations)(\/|$)/.test(location.pathname)&&!/^\/(venues?|booking-form|choose|join)(\.html)?$/.test(location.pathname);
if(lg==='ar'&&AROK&&h){d.lang='ar';d.dir='rtl';d.setAttribute('data-ar-wait','');
 var hs=document.createElement('style');hs.textContent='html[data-ar-wait] body{opacity:0}';h.appendChild(hs);
 var af=document.createElement('link');af.rel='stylesheet';af.href='https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Amiri:wght@400;700&display=swap';h.appendChild(af);
 var as=document.createElement('script');as.src='/ar.js';h.appendChild(as);
 setTimeout(function(){d.removeAttribute('data-ar-wait')},3000)}
else lg='en';
function setLang(v){var ok=true;try{localStorage.setItem(LK,v)}catch(e){ok=false}
 var q=location.search.replace(/([?&])lang=(ar|en)(&|$)/,function(m,a,b,c){return c?a:''}).replace(/[?&]$/,'');
 if(!ok)q+=(q?'&':'?')+'lang='+v;location.replace(location.pathname+q+location.hash)}
function addLang(host,before){if(!AROK||document.querySelector('.lang-tg'))return;var g=document.createElement('button');
 g.type='button';g.className='lang-tg'+(host?'':' float');g.setAttribute('data-noar','');
 g.innerHTML=lg==='ar'?'<span lang="en" dir="ltr">English</span>':'<span lang="ar" dir="rtl">العربية</span>';
 g.setAttribute('aria-label',lg==='ar'?'Switch to English':'التبديل إلى العربية');g.title=lg==='ar'?'English':'العربية';
 g.addEventListener('click',function(){setLang(lg==='ar'?'en':'ar')});
 if(host&&before)host.insertBefore(g,before);else (host||document.body).appendChild(g)}
window.siteLang={get:function(){return lg},set:setLang};
/* Morning / Night switch, in the page's top bar */
var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
function show(b){var n=t==='dark';b.innerHTML=(n?SUN:MOON)+'<span>'+(n?'Morning':'Night')+'</span>';b.setAttribute('aria-label',n?'Switch to morning mode':'Switch to night mode');b.title=n?'Morning mode':'Night mode';b.setAttribute('aria-pressed',String(n))}
function set(v){t=v;d.setAttribute('data-theme',v);try{localStorage.setItem(K,v)}catch(e){}meta();var bs=document.querySelectorAll('.theme-tg');for(var i=0;i<bs.length;i++)show(bs[i]);try{window.dispatchEvent(new Event('themechange'))}catch(e){}}
function add(){if(document.querySelector('.theme-tg'))return;
 var host=document.querySelector('.front .hdr')||document.querySelector('nav.nav .wrap')||document.querySelector('header.hdr')||document.querySelector('.hdr'),b=document.createElement('button');
 b.type='button';b.className='theme-tg'+(host?'':' float');show(b);b.addEventListener('click',function(){set(t==='dark'?'light':'dark')});(host||document.body).appendChild(b);addLang(host,b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
window.siteTheme={get:function(){return t},set:set};
/* a signed-in collaborator (partner.html) sees who they are working as, on every public page */
/* a Save the Date code from a venue (?code=…) is kept for 30 days; the designer fills it in at the last step */
var cq='';try{var q=new URLSearchParams(location.search).get('code');if(q&&/^[A-Za-z0-9_-]{3,30}$/.test(q)){localStorage.setItem('ii-code',JSON.stringify({c:q.toUpperCase(),t:Date.now()}))}var ks=JSON.parse(localStorage.getItem('ii-code')||'null');if(ks&&Date.now()-ks.t<2592e6)cq=ks.c;else localStorage.removeItem('ii-code')}catch(e){}
/* the gift link opens the design chooser, also from messages sent earlier with the old address */
if(cq&&/^\/save-the-date\/(index\.html)?$/.test(location.pathname)&&/[?&]code=/.test(location.search))location.replace('/choose.html?code='+encodeURIComponent(cq));
if(cq&&/^\/(index\.html)?$|^\/(save-the-date|templates|wedding-invitations|invitations)(\/|$)/.test(location.pathname))document.addEventListener('DOMContentLoaded',function(){if(document.getElementById('ii-cbar'))return;var b=document.createElement('div');b.id='ii-cbar';b.setAttribute('role','status');b.style.cssText='position:sticky;top:0;z-index:60;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;padding:10px 16px;background:#53583e;color:#fff;font:600 14px Montserrat,Helvetica,Arial,sans-serif;text-align:center';
 var t=document.createElement('span');t.textContent='Your code '+cq+' is ready. Pick any Save the Date design and it is applied at the last step.';b.appendChild(t);
 if(!/^\/save-the-date\//.test(location.pathname)){var a=document.createElement('a');a.href='/choose.html?code='+encodeURIComponent(cq);a.textContent='See the designs';a.style.cssText='color:#f1e6cf;text-decoration:underline';b.appendChild(a)}
 document.body.insertBefore(b,document.body.firstChild)});
/* opened in a sheet over a dashboard (stay.js): no website header, no way out to the homepage */
var inn=window.name==='ii-stay'&&window.top!==window;
if(inn&&h){var is=document.createElement('style');is.textContent='#ii-pbar,.vfoot,header.hdr:has(.vbrand){display:none!important}a[href="/"],a[href="./"],a[href="index.html"],a[href="/index.html"]{pointer-events:none}';h.appendChild(is)}
var pn='',pk='';try{if(localStorage.getItem('partnerSession')){pn=localStorage.getItem('partnerName')||'Collaborator';pk=localStorage.getItem('partnerKind')||''}}catch(e){}
if(pn&&!inn){var bar=function(){if(document.getElementById('ii-pbar'))return;var b=document.createElement('div');b.id='ii-pbar';
 b.style.cssText='position:relative;z-index:300;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;align-items:center;padding:8px 14px;background:#25261f;color:#fff;font:600 13.5px Montserrat,"Helvetica Neue",Arial,sans-serif';
 var t=document.createElement('span');t.textContent=pk==='business'?'Business account: '+pn+'. Save the Date cards in your plan are free.':'Collaborator account: '+pn+'. Pages you make are saved to your account.';b.appendChild(t);
 var a=document.createElement('a');a.href=pk==='business'?'/business.html':'/partner.html';a.textContent='Your dashboard';a.style.cssText='color:#d9cfb8;text-decoration:underline';b.appendChild(a);
 document.body.insertBefore(b,document.body.firstChild)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar()}
})();
