/* The business and collaborator dashboards stay on their own page: our own pages (the design chooser, the designer, the customer page,
   a couple's card) open in a sheet over it with a Back button. WhatsApp, phone and map links still open their own apps.
   The frame is named ii-stay, which theme.js uses to hide the website's own header there. */
(function(){
var box=null,site=function(u){return u.origin===location.origin||/(^|\.)inshallahinvites\.com$/i.test(u.hostname)};
function shut(){if(!box)return;box.remove();box=null;document.documentElement.style.overflow='';window.dispatchEvent(new Event('ii-stay-closed'))}
function show(href,title){if(box)box.remove();else history.pushState({stay:1},'');
 box=document.createElement('div');box.id='ii-stay';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label',title);
 box.style.cssText='position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;background:var(--bg,#dddbd7)';
 var bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:12px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:var(--card,#fff);border-bottom:1px solid var(--line,#ccc)';
 var b=document.createElement('button');b.type='button';b.textContent='‹ Back';b.style.cssText='min-height:44px;padding:0 16px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--card,#fff);color:var(--ink,#25261f);font:700 15px Montserrat,Arial,sans-serif;cursor:pointer';b.onclick=shut;
 var t=document.createElement('b');t.textContent=title;t.style.cssText='flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 15px Montserrat,Arial,sans-serif;color:var(--ink,#25261f)';
 var f=document.createElement('iframe');f.name='ii-stay';f.title=title;f.allow='payment; clipboard-write; web-share; autoplay; fullscreen';f.style.cssText='flex:1;width:100%;border:0;min-height:0';f.src=href;
 bar.append(b,t);box.append(bar,f);document.body.appendChild(box);document.documentElement.style.overflow='hidden';b.focus()}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.hasAttribute('download')||e.defaultPrevented)return;var h=a.getAttribute('href');if(h.charAt(0)==='#')return;
 var u;try{u=new URL(a.href)}catch(_){return}if(!/^https?:$/.test(u.protocol)||!site(u))return;e.preventDefault();show(u.href,(a.dataset.title||a.textContent).trim().replace(/^\+\s*/,'').slice(0,60)||'Inshallah Invites')});
addEventListener('popstate',shut);addEventListener('keydown',function(e){if(e.key==='Escape'&&box){e.stopImmediatePropagation();shut()}},true);
})();
