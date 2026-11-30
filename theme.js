/* Light or dark mode for the website. Runs in <head> so the page paints in the chosen mode straight away.
   The site opens dark (its own look); a visitor's choice is remembered on their device. */
(function(){
var K='ii-theme',d=document.documentElement,t=null;
try{t=localStorage.getItem(K)}catch(e){}
if(t!=='light'&&t!=='dark')t='dark';
d.setAttribute('data-theme',t);
var SUN='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>',
    MOON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
function meta(){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#f6f1e7':'#070605')}
function show(b){var l=t==='light';b.innerHTML=l?MOON:SUN;b.setAttribute('aria-label',l?'Switch to dark mode':'Switch to light mode');b.title=l?'Dark mode':'Light mode';b.setAttribute('aria-pressed',String(l))}
function set(v){t=v;d.setAttribute('data-theme',v);try{localStorage.setItem(K,v)}catch(e){}meta();var bs=document.querySelectorAll('.theme-tg');for(var i=0;i<bs.length;i++)show(bs[i])}
function add(){if(document.querySelector('.theme-tg'))return;
 var host=document.querySelector('.front .hdr')||document.querySelector('nav.nav .wrap')||document.querySelector('header.hdr'),b=document.createElement('button');
 b.type='button';b.className='theme-tg'+(host?'':' float');show(b);b.addEventListener('click',function(){set(t==='light'?'dark':'light')});(host||document.body).appendChild(b);meta()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
window.siteTheme={get:function(){return t},set:set};
})();
