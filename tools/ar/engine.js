/* Arabic website: theme.js loads this file only when a visitor has chosen العربية, on the pages that have Arabic wording
   (the homepage, the designer pages and the policy pages). It swaps every English text, placeholder, title and label for
   the Arabic in D (written by tools/build-ar.py from tools/ar/*.tsv) and keeps doing so as scripts change the page.
   Text that is not in D stays as it is. The invitations themselves, the couple's own words and the event names are never
   changed here: they follow the designer's Language panel. */
(function(){
var d=document.documentElement;
/* parts of a page that are never translated: the typed sample paper on the homepage, Arabic text, the font lists,
   the event names that are printed on the invitation, and anything marked data-noar */
var SKIP='script,style,noscript,textarea,code,pre,svg,#pp,.paper,[data-noar],#eLab,.fpick,.fpv,[translate=no]';
function norm(s){return s.replace(/\s+/g,' ').trim()}
function name(s){return D[s]||s}
/* texts that scripts build with a number or a name inside */
var P=[
 [/^(\d+) to choose from, or ask for your own$/,function(m){return m[1]+' تصميمًا للاختيار، أو اطلب تصميمك الخاص'}],
 [/^(\d+) styles$/,function(m){return m[1]+' طرازًا'}],
 [/^Show all designs \((\d+) more\)$/,function(m){return 'عرض كل التصاميم ('+m[1]+' أخرى)'}],
 [/^results for ‘(.*)’$/,function(m){return 'نتيجة للبحث عن ‘'+m[1]+'’'}],
 [/^(.+) (designs|invitations|Save the Date cards)$/,function(m){return D[m[1]]?name(m[2])+' '+D[m[1]]:null}],
 [/^Customize (.+) for (.+), (.+)$/,function(m){return 'خصّص '+name(m[1])+' لمناسبة '+name(m[2])+'، '+m[3]}],
 [/^Preview (.+)$/,function(m){return 'معاينة '+name(m[1])}],
 [/^was (.+)$/,function(m){return 'كان '+m[1]}],
 [/^✓ (.+) is available$/,function(m){return '✓ '+m[1]+' متاح'}],
 [/^(.+) is taken\. Try another\.$/,function(m){return m[1]+' محجوز. جرّب عنوانًا آخر.'}],
 [/^(\S+) is already taken, so yours is (\S+)\. You can also choose:$/,function(m){return m[1]+' محجوز، لذلك عنوانك هو '+m[2]+'. يمكنك أيضًا اختيار:'}],
 [/^(\S+) applied · your invitation is free\.$/,function(m){return 'تم تطبيق '+m[1]+' · دعوتك مجانية.'}],
 [/^(\S+) applied · (.*)\. You pay (.+)\.$/,function(m){return 'تم تطبيق '+m[1]+' · '+m[2]+'. المبلغ المطلوب '+m[3]+'.'}],
 [/^(Code accepted|Paid)\. Your invitation goes live in about two minutes( and the link is in your email)?\. It stays live until (.+)\.$/,function(m){
   return (m[1]==='Paid'?'تم الدفع.':'تم قبول الرمز.')+' ستُنشر دعوتك خلال دقيقتين تقريبًا'+(m[2]?' والرابط في بريدك الإلكتروني':'')+'، وتبقى متاحة حتى '+m[3]+'.'}],
 [/^Uploading your photos… (\d+) of (\d+)$/,function(m){return 'جارٍ رفع صورك… '+m[1]+' من '+m[2]}],
 [/^Ready-made (.+) wording has filled in, and (\d+) fonts can write (.+)\. Change any line you like, and ask a (.+) speaker to read it before you share\.$/,
  function(m){return 'مُلئت صياغة جاهزة بلغة '+m[1]+'، و'+m[2]+' خطًا تكتب هذه اللغة. غيّر أي سطر تريده، واطلب من متحدّث بها قراءتها قبل المشاركة.'}],
 [/^Default for (.+) · (.+)$/,function(m){return 'الافتراضي للغة '+m[1]+' · '+m[2]}],
 [/^(\d+)\. ([^·]+?)((?: · .+)?)$/,function(m){return D[m[2]]?m[1]+'. '+D[m[2]]+m[3]:null}],
 [/^Search (\d+) fonts$/,function(m){return 'ابحث في '+m[1]+' خطًا'}],
 [/^About (\d) minutes left$/,function(m){return 'بقي نحو '+m[1]+' دقائق'}],
 [/^Creating as (.+)$/,function(m){return 'تُنشئ باسم '+m[1]}],
 [/^Your code (\S+) is ready\. Pick any Save the Date design and it is applied at the last step\.$/,function(m){return 'رمزك '+m[1]+' جاهز. اختر أي تصميم لحفظ التاريخ وسيُطبَّق في الخطوة الأخيرة.'}],
 [/^(\S+) applied · a gift from (.+)\. Your card is free\.$/,function(m){return 'تم تطبيق '+m[1]+' · هدية من '+m[2]+'. بطاقتك مجانية.'}],
 [/^Business account: (.+)\. Save the Date cards in your plan are free\.$/,function(m){return 'حساب أعمال: '+m[1]+'. بطاقات حفظ التاريخ المشمولة في باقتك مجانية.'}],
 [/^Collaborator account: (.+)\. Pages you make are saved to your account\.$/,function(m){return 'حساب شريك: '+m[1]+'. الصفحات التي تنشئها تُحفظ في حسابك.'}],
 [/^Make your (.+) online · (.+)$/,function(m){var t=m[1],best='';for(var i=0;i<NAMES.length;i++){var n=NAMES[i];if(t.indexOf(n)===0&&n.length>best.length)best=n}
   return 'اصنع '+(best?D[best]:'دعوتك')+' عبر الإنترنت · '+m[2]}]
];
var NAMES=[];
function tr(s){
 var k=norm(s);if(!k||!/[A-Za-z]/.test(k))return null;
 var v=D[k];
 if(v==null)for(var i=0;i<P.length;i++){var m=k.match(P[i][0]);if(m){v=P[i][1](m);if(v!=null)break}}
 if(v==null)return null;
 var a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];return (a?' ':'')+v+(b?' ':'')}
function skip(el){return !el||(el.closest&&el.closest(SKIP))}
function text(n){var p=n.parentNode;if(!p||skip(p))return;
 if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.value);
 var v=tr(n.nodeValue);
 /* "and" alone is translated only between two links ("terms and refund policy"), never between a couple's names */
 if(v==null&&norm(n.nodeValue)==='and'&&n.previousSibling&&n.previousSibling.tagName==='A'&&n.nextSibling&&n.nextSibling.tagName==='A')v=' و';
 if(v!=null&&v!==n.nodeValue)n.nodeValue=v}
var AT=['placeholder','title','aria-label','alt'];
function attrs(el){if(skip(el))return;for(var i=0;i<AT.length;i++){var a=el.getAttribute(AT[i]);if(a){var v=D['@'+norm(a)];if(v==null){v=tr(a);}if(v!=null&&v!==a)el.setAttribute(AT[i],v)}}
 if(el.tagName==='INPUT'&&/^(text|search|email|tel|url|)$/.test(el.type||'')&&!el.hasAttribute('dir'))el.setAttribute('dir','auto');
 if(el.tagName==='TEXTAREA'&&!el.hasAttribute('dir'))el.setAttribute('dir','auto')}
function walk(root){
 if(root.nodeType===3){text(root);return}
 if(root.nodeType!==1||skip(root))return;
 attrs(root);
 var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:function(n){return n.nodeType===1&&n.matches(SKIP)?2:1}}),n;
 while((n=w.nextNode())){if(n.nodeType===3)text(n);else attrs(n)}}
function title(){var t=document.title,v=D['#TITLE '+norm(t)];if(v==null){var x=tr(t);if(x!=null)v=x}if(v!=null&&v!==t)document.title=v}
/* the homepage search also finds designs by their Arabic name and description */
function hay(){var T=window.INVITE_TEMPLATES||[],by={};T.forEach(function(t){by[t.id]=t});
 document.querySelectorAll('.wt[data-id]').forEach(function(e){if(e.__ar)return;var t=by[e.dataset.id];if(!t)return;e.__ar=1;
  e.dataset.hay=(e.dataset.hay||'')+' '+(D[t.name]||'')+' '+(D[t.sub]||'')})}
function run(){
 for(var k in D)if(D.hasOwnProperty(k)&&k.charAt(0)!=='@'&&k.charAt(0)!=='#')NAMES.push(k);
 walk(document.body);title();hay();
 new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];
   if(m.type==='characterData')text(m.target);
   else if(m.type==='attributes')attrs(m.target);
   else for(var j=0;j<m.addedNodes.length;j++)walk(m.addedNodes[j])}
  hay()}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:AT});
 var tt=document.querySelector('title');if(tt)new MutationObserver(title).observe(tt,{childList:true,characterData:true,subtree:true});
 d.removeAttribute('data-ar-wait')}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
window.siteAr={t:function(s){var v=tr(String(s));return v==null?s:v.trim()}};
})();
