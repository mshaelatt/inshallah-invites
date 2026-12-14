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
})();
