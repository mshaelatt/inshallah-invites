/* The website's look is off-white (see theme.css). Runs in <head> so the page paints light straight away,
   and loads the heading font, Montserrat. Body text uses Helvetica / Helvetica Neue, falling back to Arial. */
(function(){
var d=document.documentElement,h=document.head;
d.setAttribute('data-theme','light');
try{localStorage.removeItem('ii-theme')}catch(e){}
var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#f8f6f2');
if(!document.getElementById('ii-fonts')&&h){
 var p=document.createElement('link');p.rel='preconnect';p.href='https://fonts.gstatic.com';p.crossOrigin='';h.appendChild(p);
 var l=document.createElement('link');l.id='ii-fonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&display=swap';h.appendChild(l)}
window.siteTheme={get:function(){return 'light'},set:function(){}};
/* a signed-in collaborator (partner.html) sees who they are working as, on every public page */
var pn='';try{if(localStorage.getItem('partnerSession'))pn=localStorage.getItem('partnerName')||'Collaborator'}catch(e){}
if(pn){var bar=function(){if(document.getElementById('ii-pbar'))return;var b=document.createElement('div');b.id='ii-pbar';
 b.style.cssText='position:relative;z-index:300;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;align-items:center;padding:8px 14px;background:#1d1c1a;color:#fff;font:600 13.5px Montserrat,"Helvetica Neue",Arial,sans-serif';
 var t=document.createElement('span');t.textContent='Collaborator account: '+pn+'. Pages you make are saved to your account.';b.appendChild(t);
 var a=document.createElement('a');a.href='/partner.html';a.textContent='Your dashboard';a.style.cssText='color:#f0d29a;text-decoration:underline';b.appendChild(a);
 document.body.insertBefore(b,document.body.firstChild)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar()}
})();
