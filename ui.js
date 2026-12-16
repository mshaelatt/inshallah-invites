/* Shared helpers: mini style cards and the font picker. */
(function(){
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.uiEsc=esc;

/* a small live rendering of a style (works for styles without a thumbnail too) */
window.miniCard=function(t,names){if(!t)return'';const v=t.vars;(t.fontsList||[]).forEach(f=>window.loadFontFamily&&loadFontFamily(f));
 const flr=t.flowers?'<img src="i/img/flr.webp" alt="" style="position:absolute;top:-8%;right:-12%;width:66%;opacity:.95"><img src="i/img/flr.webp" alt="" style="position:absolute;bottom:-8%;left:-12%;width:66%;transform:rotate(180deg)">':'';
 const [a,b]=(names||'Ayaan & Mehreen').split(' & ');
 return `<div class="mini" style="background:${v['--paper-bg']};color:${v['--ink']}">${flr}<svg viewBox="0 0 460 690" preserveAspectRatio="none" aria-hidden="true">${t.deco()}</svg>
  <div class="mn" style="font-family:${v['--fh']};font-weight:${v['--nm-w']};text-transform:${v['--nm-tt']};letter-spacing:${v['--nm-ls']};color:${v['--blush']}">${esc(a)}<small style="font-family:${v['--fb']};color:${v['--muted']};text-transform:none;letter-spacing:.1em">and</small>${esc(b||'')}</div></div>`};

/* font picker: onChange({family,cat,bold,italic}); family '' = style default */
window.makeFontPicker=function(root,opts){const LIB=opts.library||window.FONT_LIBRARY||[],cats=['All',...new Set(LIB.map(x=>x.c))];
 let val=Object.assign({family:'',cat:'',bold:false,italic:false},opts.value||{}),cat='All',q='';
 root.innerHTML=`<div class="fp"><button type="button" class="fp-btn" aria-expanded="false"><span class="fp-name"></span><small>Change</small></button>
  <button type="button" class="fp-tg" data-t="bold" aria-pressed="false" aria-label="Bold" style="font-weight:800">B</button><button type="button" class="fp-tg" data-t="italic" aria-pressed="false" aria-label="Italic" style="font-style:italic;font-family:Georgia,serif">I</button></div>
  <div class="fp-pop" hidden><input type="search" placeholder="Search ${LIB.length} fonts" aria-label="Search fonts"><div class="fp-cats">${cats.map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="${c==='All'}">${esc(c)}</button>`).join('')}</div><div class="fp-list" role="listbox"></div></div>`;
 const btn=root.querySelector('.fp-btn'),pop=root.querySelector('.fp-pop'),list=root.querySelector('.fp-list'),nameEl=root.querySelector('.fp-name'),search=root.querySelector('input');
 const show=()=>{nameEl.textContent=val.family||(opts.defaultLabel||'Style default');nameEl.style.fontFamily=val.family?fontStack(val.family,'serif'):'inherit';nameEl.style.fontWeight=val.bold?700:400;nameEl.style.fontStyle=val.italic?'italic':'normal';
  root.querySelectorAll('.fp-tg').forEach(b=>b.setAttribute('aria-pressed',!!val[b.dataset.t]))};
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const f=e.target.dataset.f;if(f){opts.sample?loadFontFamily(f):loadFontFamily(f,true);e.target.querySelector('span').style.fontFamily=fontStack(f,'serif')}io.unobserve(e.target)}}),{root:list});
 const render=()=>{const items=LIB.filter(x=>(cat==='All'||x.c===cat)&&(x.f.toLowerCase().includes(q)||x.c.toLowerCase().includes(q)));
  list.innerHTML=`<button type="button" role="option" data-f="" aria-selected="${!val.family}"><span style="font-family:inherit">${esc(opts.defaultLabel||'Style default')}</span><small>recommended</small></button>`+items.map(x=>`<button type="button" role="option" data-f="${esc(x.f)}" data-c="${esc(x.c)}" aria-selected="${val.family===x.f}"><span dir="auto">${esc(opts.sample||x.f)}</span><small>${esc(opts.sample?x.f+' · '+x.c:x.c)}</small></button>`).join('');
  list.querySelectorAll('[data-f]').forEach(b=>{if(b.dataset.f)io.observe(b)})};
 btn.addEventListener('click',()=>{const o=pop.hidden;pop.hidden=!o;btn.setAttribute('aria-expanded',o);if(o){render();search.focus()}});
 search.addEventListener('input',()=>{q=search.value.trim().toLowerCase();render()});
 root.querySelector('.fp-cats').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;cat=b.dataset.c;root.querySelectorAll('.fp-cats button').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
 list.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;val.family=b.dataset.f;val.cat=b.dataset.c||'';if(val.family)loadFontFamily(val.family);pop.hidden=true;btn.setAttribute('aria-expanded','false');show();opts.onChange&&opts.onChange({...val});btn.focus()});
 root.querySelectorAll('.fp-tg').forEach(b=>b.addEventListener('click',()=>{val[b.dataset.t]=!val[b.dataset.t];show();opts.onChange&&opts.onChange({...val})}));
 pop.addEventListener('keydown',e=>{if(e.key==='Escape'){pop.hidden=true;btn.focus()}});
 if(val.family)loadFontFamily(val.family);show();
 return{get:()=>({...val}),set:v=>{val=Object.assign(val,v);if(val.family)loadFontFamily(val.family);show()}}};
})();
