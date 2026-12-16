/* INVITATION LANGUAGES. Shared by the designer pages and every template engine (i/, t/, b/, k/).
   A couple picks a language; the invitation then uses that language's wording, dates, times, text direction and fonts.
   The Arabic Bismillah, ayah, dua and closing words stay in Arabic in every language.
   Ready-made wording for all 35 languages lives in lang-packs.js; couples can still change any line. */
(function(){
const P=["With the blessings of Almighty Allah","We invite you to the wedding of","We invite you to the wedding reception of","and","Save the date","The venue","We look forward to welcoming you","A verse on marriage","and a prayer",
"And of His signs is that He created for you spouses from among yourselves, that you may find tranquillity in them, and He placed between you love and mercy.",
"May Allah bless you both, shower His blessings upon you, and unite you in goodness.","With love and duas","Your presence honours us, and with you our joy is complete.","May Allah reward you with goodness.",
"We are welcoming you to the wedding of","Join us as we begin our forever.","Reception","Nikah","Walima","Wedding","Engagement",
"Get directions","Add to calendar","Share","Open the invitation","Play","Pause","Music on","Music off","Link copied","Assalamu alaikum! You are warmly invited.",
"Days","Hours","Mins","Secs","Begins at","Until","Today","Forever","First","From","To","Passenger","Date","Two families","We would love your presence","Create yours"];
window.INVITE_PHRASES=P;
const IDX={};P.forEach((p,i)=>IDX[p.toLowerCase()]=i);
Object.assign(IDX,{"we are inviting you to the wedding ceremony of":1,"our venue":5});

/* [code, English name, own name, script, Intl locale (when it differs from the code)]
   script = the Google Fonts subset the language needs; 'latin' means basic Latin is enough */
const L=[
['en','English','English','latin','en-GB'],['zh-Hans','Mandarin Chinese','普通话 · 简体中文','chinese-simplified','zh-CN'],['hi','Hindi','हिन्दी','devanagari'],['es','Spanish','Español','latin'],
['ar','Arabic','العربية','arabic'],['fr','French','Français','latin'],['bn','Bengali','বাংলা','bengali'],['pt','Portuguese','Português','latin'],['id','Indonesian','Bahasa Indonesia','latin'],
['ur','Urdu','اردو','arabic'],['ru','Russian','Русский','cyrillic'],['de','German','Deutsch','latin'],['ja','Japanese','日本語','japanese'],['pcm','Nigerian Pidgin','Naijá','latin','en-NG'],
['mr','Marathi','मराठी','devanagari'],['vi','Vietnamese','Tiếng Việt','vietnamese'],['te','Telugu','తెలుగు','telugu'],['sw','Swahili','Kiswahili','latin'],['ha','Hausa','Hausa','latin-ext'],
['tr','Turkish','Türkçe','latin-ext'],['pa','Punjabi','ਪੰਜਾਬੀ','gurmukhi'],['tl','Tagalog (Filipino)','Filipino','latin','fil'],['ta','Tamil','தமிழ்','tamil'],
['yue','Yue Chinese (Cantonese)','粵語 · 繁體','chinese-hongkong','zh-HK'],['wuu','Wu Chinese (Shanghainese)','吴语 · 上海话','chinese-simplified','zh-CN'],['fa','Persian (Farsi)','فارسی','arabic'],
['ko','Korean','한국어','korean'],['am','Amharic','አማርኛ','ethiopic'],['th','Thai','ไทย','thai'],['jv','Javanese','Basa Jawa','latin'],['it','Italian','Italiano','latin'],
['gu','Gujarati','ગુજરાતી','gujarati'],['kn','Kannada','ಕನ್ನಡ','kannada'],['pl','Polish','Polski','latin-ext'],['ml','Malayalam','മലയാളം','malayalam']];
const RTL=new Set(['arabic','hebrew','thaana','syriac','nko','adlam']);
/* scripts whose letters join or stack: the typewriter types them a word at a time so they stay shaped */
const JOIN=new Set(['arabic','syriac','nko','adlam','devanagari','bengali','gurmukhi','gujarati','oriya','tamil','telugu','kannada','malayalam','sinhala','tibetan','myanmar','khmer','lao','thai','ol-chiki']);
const PACKS=window.INVITE_PACKS||{};
const INFO={};
window.INVITE_LANGS=L.map(([code,name,native,script,loc])=>{const o={code,name,native,script,locale:loc||code,rtl:RTL.has(script),pack:code==='en'||!!PACKS[code]};INFO[code]=o;return o});
window.inviteLangInfo=c=>INFO[c]||INFO.en;

/* default fonts when the couple hasn't picked any: [names, text] */
const DEF={arabic:['Aref Ruqaa','Amiri'],ur:['Gulzar','Noto Nastaliq Urdu'],pnb:['Gulzar','Noto Nastaliq Urdu'],ks:['Gulzar','Noto Nastaliq Urdu'],bal:['Gulzar','Noto Nastaliq Urdu'],fa:['Aref Ruqaa','Vazirmatn'],
 hebrew:['Frank Ruhl Libre','Frank Ruhl Libre'],thaana:['Noto Sans Thaana','Noto Sans Thaana'],syriac:['Noto Sans Syriac','Noto Sans Syriac'],
 devanagari:['Yatra One','Tiro Devanagari Hindi'],mr:['Yatra One','Tiro Devanagari Marathi'],sa:['Tiro Devanagari Sanskrit','Tiro Devanagari Sanskrit'],
 bengali:['Galada','Tiro Bangla'],gurmukhi:['Tiro Gurmukhi','Tiro Gurmukhi'],gujarati:['Rasa','Noto Serif Gujarati'],oriya:['Noto Serif Oriya','Noto Serif Oriya'],
 tamil:['Arima','Noto Serif Tamil'],telugu:['Ramaraja','Tiro Telugu'],kannada:['Baloo Tamma 2','Tiro Kannada'],malayalam:['Arima','Noto Serif Malayalam'],sinhala:['Abhaya Libre','Noto Serif Sinhala'],
 'ol-chiki':['Noto Sans Ol Chiki','Noto Sans Ol Chiki'],thai:['Charm','Noto Serif Thai'],lao:['Noto Serif Lao','Noto Serif Lao'],khmer:['Moul','Hanuman'],myanmar:['Noto Serif Myanmar','Padauk'],tibetan:['Noto Serif Tibetan','Noto Serif Tibetan'],
 'chinese-simplified':['Ma Shan Zheng','Noto Serif SC'],'chinese-traditional':['Noto Serif TC','Noto Serif TC'],'chinese-hongkong':['Noto Serif HK','Noto Serif HK'],japanese:['Shippori Mincho','Zen Old Mincho'],korean:['Nanum Myeongjo','Gowun Batang'],
 georgian:['Noto Serif Georgian','Noto Serif Georgian'],armenian:['Noto Serif Armenian','Noto Serif Armenian'],ethiopic:['Abyssinica SIL','Noto Serif Ethiopic'],
 greek:['GFS Didot','EB Garamond'],cyrillic:['Great Vibes','Cormorant Garamond'],'cyrillic-ext':['Great Vibes','Cormorant Garamond'],vietnamese:['Great Vibes','Cormorant Garamond'],'latin-ext+vietnamese':['Great Vibes','Cormorant Garamond'],
 tifinagh:['Noto Sans Tifinagh','Noto Sans Tifinagh'],nko:['Noto Sans NKo','Noto Sans NKo'],adlam:['Noto Sans Adlam','Noto Sans Adlam'],cherokee:['Noto Sans Cherokee','Noto Sans Cherokee'],'canadian-aboriginal':['Noto Sans Canadian Aboriginal','Noto Sans Canadian Aboriginal']};
const HAND=new Set(['Aref Ruqaa','Gulzar','Great Vibes','Ma Shan Zheng','Charm','Galada','Yatra One','Arima','Moul','Baloo Tamma 2']);
window.inviteDefaultFonts=c=>{const i=INFO[c]||INFO.en;return DEF[c]||DEF[i.script]||null};

let CUR='en';
const tr=(en,code)=>{if(!code||code==='en')return en;const k=IDX[String(en).trim().toLowerCase()],p=PACKS[code];return k!=null&&p&&p[k]?p[k]:en};
window.inviteTr=tr;
window.invT=en=>tr(en,CUR);
window.invLang=()=>CUR;
const loc=()=>{const i=INFO[CUR];return (i?i.locale:'en-GB')+'-u-nu-latn'};
window.inviteLocale=()=>{if(CUR==='en')return 'en-GB';try{new Intl.DateTimeFormat(loc());return loc()}catch(_){return 'en-GB'}};
/* clock time for minutes after midnight; '' in English so the template keeps its own 4:00 PM style */
window.inviteTime=m=>{if(CUR==='en')return '';try{const d=new Date(2000,0,1,Math.floor(m/60)%24,m%60);return d.toLocaleTimeString(inviteLocale(),{hour:'numeric',minute:'2-digit'})}catch(_){return ''}};
window.inviteWeekInitials=()=>{if(CUR==='en')return 'SMTWTFS'.split('');const out=[];for(let i=0;i<7;i++){const d=new Date(2023,0,1+i);let s='';try{s=d.toLocaleDateString(inviteLocale(),{weekday:'narrow'})}catch(_){}out.push(s||'SMTWTFS'[i])}return out};
/* direction of one line, from its first letter */
window.inviteDir=s=>{const m=/[A-Za-z\u00C0-\u024F\u0370-\u058F\u0900-\u1FFF\u2C00-\uFAFF]|[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.exec(String(s||''));return m&&/[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(m[0])?'rtl':'ltr'};
/* units the typewriter types one at a time: letters, or whole words for joined scripts */
window.inviteUnits=s=>{s=String(s||'');const i=INFO[CUR]||INFO.en;try{if(window.Intl&&Intl.Segmenter){const seg=new Intl.Segmenter(inviteLocale(),{granularity:JOIN.has(i.script)?'word':'grapheme'});return [...seg.segment(s)].map(x=>x.segment)}}catch(_){}
 return JOIN.has(i.script)?s.split(/(\s+)/).filter(Boolean):Array.from(s)};

const loadF=f=>{if(!f)return;if(window.loadFontFamily)return loadFontFamily(f);const id='gfl-'+f.replace(/\W/g,'');if(document.getElementById(id))return;const l=document.createElement('link');l.id=id;l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+encodeURIComponent(f).replace(/%20/g,'+')+':wght@400;700&display=swap';document.head.appendChild(l)};

/* swap English words already in the page (buttons, labels) for the chosen language */
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|svg|title)$/i;
function localizeDOM(){if(!document.body)return;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while((n=w.nextNode())){if(!n.parentElement||SKIP.test(n.parentElement.tagName)||n.parentElement.closest('[data-no-tr]'))continue;
  const v=n.nodeValue;if(n.__tr!==undefined&&v!==n.__tr)n.__en=undefined;
  const src=n.__en!==undefined?n.__en:v,m=/^(\s*[▶►]?\s*)(.*?)(\s*)$/s.exec(src);if(!m||!m[2]||IDX[m[2].toLowerCase()]==null)continue;
  let t=tr(m[2],CUR);if(m[2]===m[2].toUpperCase()&&/[A-Z]/.test(m[2])&&CUR!=='en')try{t=t.toLocaleUpperCase(inviteLocale())}catch(_){t=t.toUpperCase()}
  n.__en=src;n.nodeValue=n.__tr=m[1]+t+m[3]}}
let domT=0;const domSoon=()=>{clearTimeout(domT);domT=setTimeout(localizeDOM,0)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',domSoon);

/* lines of a right-to-left language take their direction from their own text; joined scripts lose letter-spacing, which would pull their letters apart */
function rtlStyle(){if(document.getElementById('lang-rtl'))return;const s=document.createElement('style');s.id='lang-rtl';
 s.textContent='html[data-rtl] :is(p,h1,h2,h3,h4,li,small,label,b,strong,em,span,a,button,td,th,.ln,.nm,.v,.msg,.lab){unicode-bidi:plaintext}html[data-join] body *{letter-spacing:0!important}';(document.head||document.documentElement).appendChild(s)}

const NOWALK={groom:1,bride:1,fonts:1,music:1,venue:0};
function walk(o,top){for(const k in o){if(top&&NOWALK[k])continue;const v=o[k];
 if(v&&typeof v==='object'&&!Array.isArray(v))walk(v,false);
 else if(typeof v==='string'&&IDX[v.trim().toLowerCase()]!=null)o[k]=tr(v,CUR)}}

/* call with the invitation's settings each time they change; returns them in the chosen language */
window.inviteLang=function(cfg){cfg=cfg||{};const code=INFO[cfg.lang]?cfg.lang:'en';CUR=code;const info=INFO[code];
 const de=document.documentElement;de.lang=code==='en'?'en':code;rtlStyle();if(info.rtl)de.setAttribute('data-rtl','');else de.removeAttribute('data-rtl');if(JOIN.has(info.script))de.setAttribute('data-join','');else de.removeAttribute('data-join');
 if(code!=='en'){walk(cfg,true);
  const d=window.inviteDefaultFonts(code);if(d){cfg.fonts=cfg.fonts||{};
   if(!cfg.fonts.names||!cfg.fonts.names.family)cfg.fonts.names=Object.assign({},cfg.fonts.names,{family:d[0],cat:HAND.has(d[0])?'Handwritten':'Serif',keepCase:true});
   if(!cfg.fonts.text||!cfg.fonts.text.family)cfg.fonts.text=Object.assign({},cfg.fonts.text,{family:d[1],cat:'Serif'});
   loadF(d[0]);loadF(d[1])}}
 domSoon();return cfg};

/* ---------- for the designer: every open font that can write a language ---------- */
const CATN=['Serif','Sans serif','Display','Handwriting','Monospace'];
let FAM=null;
function fam(){if(FAM)return FAM;FAM={};const W=window.WORLD_FONTS;if(!W)return FAM;
 W.list.forEach(([f,c,s])=>{FAM[f]={c:c%10,latin:c<10,subs:new Set(s===''?[]:s.split('.').map(i=>W.subs[+i]))}});return FAM}
const need=script=>script==='latin'?[]:script==='latin-ext+vietnamese'?['latin-ext','vietnamese']:[script];
const isLatin=script=>/^latin|^vietnamese/.test(script);
window.inviteFontSupports=function(f,code){const i=INFO[code]||INFO.en,F=fam(),a=(window.FONT_ALIAS||{})[f];
 if(a){if(isLatin(i.script))return true;f=a.load}const x=F[f];if(!x)return false;
 if(isLatin(i.script)&&!x.latin)return false;return need(i.script).every(s=>x.subs.has(s))};
window.inviteFontsFor=function(code,typewriter){const i=INFO[code]||INFO.en,F=fam(),out=[],seen=new Set(),ok=f=>window.inviteFontSupports(f,code);
 const add=(f,c)=>{if(!f||seen.has(f)||!ok(f))return;seen.add(f);out.push({f,c})};
 const all=Object.keys(F).sort((a,b)=>a.localeCompare(b));
 const rec=window.inviteDefaultFonts(code);
 if(typewriter){if(isLatin(i.script))(window.TYPEWRITER_FONTS||[]).forEach(x=>add(x.f,x.c));
  all.filter(f=>F[f].c===4).forEach(f=>add(f,'More typewriter faces'));
  if(!isLatin(i.script)){if(rec)rec.forEach(f=>add(f,'Recommended'));all.forEach(f=>add(f,CATN[F[f].c]))}
  return out}
 if(rec&&!isLatin(i.script))rec.forEach(f=>add(f,'Recommended'));
 if(isLatin(i.script))(window.FONT_LIBRARY||[]).forEach(x=>add(x.f,x.c));
 [0,3,2,1,4].forEach(c=>all.filter(f=>F[f].c===c).forEach(f=>add(f,CATN[c])));
 return out};
/* a short sample in the language, for the font list */
window.inviteSample=code=>{const i=INFO[code]||INFO.en;if(isLatin(i.script)&&code==='en')return '';const w=tr('Wedding',code);return w!=='Wedding'?w:i.native};
})();
