/* The website's look (see theme.css): Morning (off-white, the default) or Night, chosen with the switch in the top bar and
   remembered on the visitor's device. Runs in <head> so the page paints in the right mode straight away,
   and loads the heading font, Montserrat. Body text uses Helvetica / Helvetica Neue, falling back to Arial. */
(function(){
var d=document.documentElement,h=document.head,K='ii-mode',t='light';
try{var v=localStorage.getItem(K);if(v==='dark'||v==='light')t=v;localStorage.removeItem('ii-theme')}catch(e){}
d.setAttribute('data-theme',t);
function meta(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#14120f':'#f8f6f2')}
meta();
if(!document.getElementById('ii-fonts')&&h){
 var p=document.createElement('link');p.rel='preconnect';p.href='https://fonts.gstatic.com';p.crossOrigin='';h.appendChild(p);
 var l=document.createElement('link');l.id='ii-fonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap';h.appendChild(l)}
/* Morning / Night switch, in the page's top bar */
var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
function show(b){var n=t==='dark';b.innerHTML=(n?SUN:MOON)+'<span>'+(n?'Morning':'Night')+'</span>';b.setAttribute('aria-label',n?'Switch to morning mode':'Switch to night mode');b.title=n?'Morning mode':'Night mode';b.setAttribute('aria-pressed',String(n))}
function set(v){t=v;d.setAttribute('data-theme',v);try{localStorage.setItem(K,v)}catch(e){}meta();var bs=document.querySelectorAll('.theme-tg');for(var i=0;i<bs.length;i++)show(bs[i]);try{window.dispatchEvent(new Event('themechange'))}catch(e){}}
function add(){if(document.querySelector('.theme-tg'))return;
 var host=document.querySelector('.front .hdr')||document.querySelector('nav.nav .wrap')||document.querySelector('header.hdr')||document.querySelector('.hdr'),b=document.createElement('button');
 b.type='button';b.className='theme-tg'+(host?'':' float');show(b);b.addEventListener('click',function(){set(t==='dark'?'light':'dark')});(host||document.body).appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
window.siteTheme={get:function(){return t},set:set};
/* a signed-in collaborator (partner.html) sees who they are working as, on every public page */
var pn='';try{if(localStorage.getItem('partnerSession'))pn=localStorage.getItem('partnerName')||'Collaborator'}catch(e){}
if(pn){var bar=function(){if(document.getElementById('ii-pbar'))return;var b=document.createElement('div');b.id='ii-pbar';
 b.style.cssText='position:relative;z-index:300;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;align-items:center;padding:8px 14px;background:#1d1c1a;color:#fff;font:600 13.5px Montserrat,"Helvetica Neue",Arial,sans-serif';
 var t=document.createElement('span');t.textContent='Collaborator account: '+pn+'. Pages you make are saved to your account.';b.appendChild(t);
 var a=document.createElement('a');a.href='/partner.html';a.textContent='Your dashboard';a.style.cssText='color:#f0d29a;text-decoration:underline';b.appendChild(a);
 document.body.insertBefore(b,document.body.firstChild)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar()}
})();
