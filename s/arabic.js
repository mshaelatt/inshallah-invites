/* Arabic helpers for the Save the Date cards: names in Arabic (a list of common names, then a letter-by-letter
   guess the couple can correct in the designer), the Hijri date, and the Arabic words used on the cards. */
(function(){
const N={
/* men */
zayd:'زيد',zaid:'زيد',zayed:'زايد',yusuf:'يوسف',yousuf:'يوسف',yousef:'يوسف',yusef:'يوسف',ibrahim:'إبراهيم',ebrahim:'إبراهيم',muhammad:'محمد',mohammed:'محمد',mohammad:'محمد',muhammed:'محمد',mohamed:'محمد',mohamad:'محمد',
ahmad:'أحمد',ahmed:'أحمد',ali:'علي',omar:'عمر',umar:'عمر',usman:'عثمان',uthman:'عثمان',osman:'عثمان',hamza:'حمزة',hamzah:'حمزة',hassan:'حسن',hasan:'حسن',hussain:'حسين',husain:'حسين',hussein:'حسين',husayn:'حسين',
adam:'آدم',ayaan:'أيان',ayan:'أيان',imran:'عمران',irfan:'عرفان',faisal:'فيصل',faysal:'فيصل',fahad:'فهد',fahd:'فهد',khalid:'خالد',khaled:'خالد',bilal:'بلال',salman:'سلمان',sulaiman:'سليمان',suleiman:'سليمان',sulaiman_:'سليمان',
ismail:'إسماعيل',ismael:'إسماعيل',ishaq:'إسحاق',ishak:'إسحاق',yahya:'يحيى',yunus:'يونس',younus:'يونس',musa:'موسى',isa:'عيسى',idris:'إدريس',idrees:'إدريس',ilyas:'إلياس',elias:'إلياس',harun:'هارون',haroon:'هارون',
dawood:'داود',dawud:'داود',daud:'داود',zakariya:'زكريا',zakaria:'زكريا',nuh:'نوح',nooh:'نوح',saleh:'صالح',salih:'صالح',shuaib:'شعيب',shoaib:'شعيب',abdullah:'عبد الله',abdulla:'عبد الله',abdurrahman:'عبد الرحمن',abdulrahman:'عبد الرحمن',
abdulaziz:'عبد العزيز',abdulkarim:'عبد الكريم',abdulkareem:'عبد الكريم',rashid:'رشيد',rasheed:'رشيد',rahim:'رحيم',raheem:'رحيم',karim:'كريم',kareem:'كريم',aziz:'عزيز',azeez:'عزيز',hakim:'حكيم',hakeem:'حكيم',hamid:'حامد',hameed:'حميد',
majid:'ماجد',majeed:'مجيد',nabil:'نبيل',nabeel:'نبيل',nasir:'ناصر',naser:'ناصر',nasser:'ناصر',mansoor:'منصور',mansur:'منصور',tariq:'طارق',tarik:'طارق',ziyad:'زياد',ziad:'زياد',junaid:'جنيد',jamal:'جمال',kamal:'كمال',anas:'أنس',
anwar:'أنور',arshad:'أرشد',asif:'آصف',aasif:'آصف',ashraf:'أشرف',ayub:'أيوب',ayyub:'أيوب',azhar:'أزهر',basheer:'بشير',bashir:'بشير',faris:'فارس',farhan:'فرحان',fawaz:'فواز',haris:'حارث',harith:'حارث',hashim:'هاشم',hashem:'هاشم',
ihsan:'إحسان',ehsan:'إحسان',imad:'عماد',emad:'عماد',jabir:'جابر',jaber:'جابر',jafar:'جعفر',jaffar:'جعفر',luqman:'لقمان',mahmood:'محمود',mahmud:'محمود',mustafa:'مصطفى',naveed:'نويد',nawaz:'نواز',nizam:'نظام',qasim:'قاسم',kasim:'قاسم',
rayyan:'ريان',rayan:'ريان',riyaz:'رياض',riyas:'رياض',riyadh:'رياض',sajid:'ساجد',sameer:'سمير',samir:'سمير',shahid:'شاهد',shaheed:'شهيد',shakir:'شاكر',shareef:'شريف',sharif:'شريف',siddiq:'صديق',siddique:'صديق',sidheeq:'صديق',
sufyan:'سفيان',suhail:'سهيل',suhayl:'سهيل',talha:'طلحة',umair:'عمير',waseem:'وسيم',wasim:'وسيم',yasir:'ياسر',yasser:'ياسر',yaser:'ياسر',yaseen:'ياسين',yasin:'ياسين',zubair:'زبير',zubayr:'زبير',zuhair:'زهير',adil:'عادل',adel:'عادل',
afzal:'أفضل',akram:'أكرم',amir:'أمير',ameer:'أمير',amjad:'أمجد',ammar:'عمار',arif:'عارف',aarif:'عارف',asad:'أسد',ayman:'أيمن',aamir:'عامر',fawad:'فؤاد',haider:'حيدر',haidar:'حيدر',hadi:'هادي',irshad:'إرشاد',javed:'جاويد',jawed:'جاويد',
mubarak:'مبارك',muneer:'منير',munir:'منير',murad:'مراد',nadeem:'نديم',nadim:'نديم',nihal:'نهال',noor:'نور',nur:'نور',rafiq:'رفيق',rafeeq:'رفيق',rizwan:'رضوان',saad:'سعد',saif:'سيف',shabeer:'شبير',shabbir:'شبير',sinan:'سنان',
taha:'طه',thaha:'طه',ubaid:'عبيد',waleed:'وليد',walid:'وليد',zain:'زين',zayn:'زين',ziyaan:'زيان',rehan:'ريحان',rayhan:'ريحان',raihan:'ريحان',aslam:'أسلم',fazal:'فضل',haneef:'حنيف',hanif:'حنيف',jaleel:'جليل',jalil:'جليل',
latheef:'لطيف',latif:'لطيف',lateef:'لطيف',mujeeb:'مجيب',naseem:'نسيم',nasim:'نسيم',shihab:'شهاب',sabir:'صابر',salim:'سليم',saleem:'سليم',ameen:'أمين',amin:'أمين',ayman_:'أيمن',ilyaas:'إلياس',kabir:'كبير',
/* women */
amira:'أميرة',ameera:'أميرة',khadija:'خديجة',khadeeja:'خديجة',khadijah:'خديجة',safiya:'صفية',safiyya:'صفية',safia:'صفية',mehreen:'مهرين',mahreen:'مهرين',aisha:'عائشة',ayesha:'عائشة',aysha:'عائشة',fatima:'فاطمة',fathima:'فاطمة',fatimah:'فاطمة',
maryam:'مريم',mariam:'مريم',mariyam:'مريم',zainab:'زينب',zaynab:'زينب',hafsa:'حفصة',hafsah:'حفصة',asma:'أسماء',asmaa:'أسماء',sumayya:'سمية',sumaiya:'سمية',sumaya:'سمية',ruqayya:'رقية',ruqaiya:'رقية',sara:'سارة',sarah:'سارة',
hajar:'هاجر',hawwa:'حواء',hawa:'حواء',amina:'آمنة',aminah:'آمنة',ameena:'آمنة',halima:'حليمة',haleema:'حليمة',layla:'ليلى',laila:'ليلى',leila:'ليلى',noora:'نورة',nura:'نورة',huda:'هدى',hana:'هناء',iman:'إيمان',eman:'إيمان',
inaya:'عناية',inaaya:'عناية',lubna:'لبنى',malak:'ملاك',muna:'منى',mona:'منى',nadia:'نادية',nadiya:'نادية',nafisa:'نفيسة',nafeesa:'نفيسة',naima:'نعيمة',naeema:'نعيمة',najma:'نجمة',nasreen:'نسرين',nasrin:'نسرين',nida:'ندى',
rabia:'رابعة',rabiya:'رابعة',rahma:'رحمة',rahmah:'رحمة',rania:'رانيا',raniya:'رانيا',rasha:'رشا',rehana:'ريحانة',raihana:'ريحانة',safa:'صفاء',sakina:'سكينة',sakeena:'سكينة',salma:'سلمى',samira:'سميرة',sameera:'سميرة',sana:'سناء',
shaima:'شيماء',shaimaa:'شيماء',shireen:'شيرين',shirin:'شيرين',sofia:'صوفيا',sophia:'صوفيا',tahira:'طاهرة',tasneem:'تسنيم',tasnim:'تسنيم',umama:'أمامة',wafa:'وفاء',yasmin:'ياسمين',yasmeen:'ياسمين',zahra:'زهراء',zahraa:'زهراء',
zara:'زارا',zoha:'ضحى',zulaikha:'زليخة',afreen:'آفرين',aleena:'ألينا',alina:'ألينا',anisa:'أنيسة',aneesa:'أنيسة',ayat:'آيات',basma:'بسمة',dua:'دعاء',farah:'فرح',fareeda:'فريدة',farida:'فريدة',ghazal:'غزل',haya:'حياء',hiba:'هبة',
husna:'حسنى',jamila:'جميلة',jameela:'جميلة',kausar:'كوثر',kawthar:'كوثر',khawla:'خولة',khaula:'خولة',lina:'لينا',leena:'لينا',maha:'مها',maisa:'ميساء',manal:'منال',marwa:'مروة',nabeela:'نبيلة',nabila:'نبيلة',nazia:'نازية',
nuha:'نهى',reem:'ريم',ruba:'ربى',salwa:'سلوى',shifa:'شفاء',sidra:'سدرة',warda:'وردة',yumna:'يمنى',zakiya:'زكية',zeenath:'زينة',zeenat:'زينة',zubaida:'زبيدة',fida:'فداء',haneena:'حنينة',shahla:'شهلاء',minha:'منحة',
nisa:'نساء',noorjahan:'نور جهان',ruksana:'رخسانة',shabana:'شبانة',shahana:'شهانة',suhana:'سهانة',thasneem:'تسنيم',jasmine:'ياسمين',mumtaz:'ممتاز'};
/* a letter-by-letter guess for names not in the list */
const DG=[['sh','ش'],['kh','خ'],['gh','غ'],['th','ت'],['dh','د'],['ch','تش'],['ph','ف'],['aa','ا'],['ee','ي'],['ii','ي'],['oo','و'],['ou','و'],['ai','اي'],['ay','اي'],['au','او'],['aw','او']];
const SG={b:'ب',c:'ك',d:'د',f:'ف',g:'ج',h:'ه',j:'ج',k:'ك',l:'ل',m:'م',n:'ن',p:'ب',q:'ق',r:'ر',s:'س',t:'ت',v:'و',w:'و',x:'كس',y:'ي',z:'ز'};
function guess(w){w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return '';let out='';
 for(let i=0;i<w.length;){const two=w.slice(i,i+2),d=DG.find(([k])=>k===two);if(d){out+=(i===0&&/^[aeiou]/.test(two)?'أ':'')+d[1];i+=2;continue}
  const c=w[i],end=i===w.length-1;
  if(/[aeiou]/.test(c)){if(i===0)out+=c==='i'||c==='e'?'إ':'أ';else if(end)out+=c==='a'?'ة':c==='o'||c==='u'?'و':'ي';else{const n1=w[i+1],n2=w[i+2],cons=n1&&!/[aeiou]/.test(n1);/* short vowels stay unwritten, except before the last consonant (and a before an open syllable) */
   if(cons&&n2===undefined)out+=c==='a'?'ا':c==='o'||c==='u'?'و':'ي';else if(c==='a'&&cons&&/[aeiou]/.test(n2||''))out+='ا'}}
  else if(c===w[i-1]){}else out+=SG[c]||'';i++}
 return out}
const toAr=name=>String(name||'').trim().split(/\s+/).filter(Boolean).map(p=>{const k=p.toLowerCase().replace(/[^a-z]/g,'');return N[k]||(/[؀-ۿ]/.test(p)?p:guess(p))}).join(' ');
const nf=(loc,o,dt)=>{try{return new Intl.DateTimeFormat(loc,o).format(dt)}catch(_){return ''}};
function dates(Y,M,D){const dt=new Date(Y,M-1,D,12);
 return{hijri:nf('ar-SA-u-ca-islamic-umalqura-nu-arab',{day:'numeric',month:'long',year:'numeric'},dt).replace(/\s*هـ\s*$/,'')+' هـ',
  weekday:nf('ar-u-nu-arab',{weekday:'long'},dt),greg:nf('ar-EG-u-nu-arab',{day:'numeric',month:'long',year:'numeric'},dt)+' م'}}
const label=l=>{l=String(l||'').toLowerCase();return /walima|valima|walimah/.test(l)?'حفل الوليمة':/reception/.test(l)?'حفل الاستقبال':/engage|mangni/.test(l)?'حفل الخطوبة':/mehndi|henna|haldi/.test(l)?'ليلة الحناء':/nikah|nikkah|nikaah|aqd/.test(l)?'عقد القران':'حفل الزفاف'};
window.STD_AR={toAr,dates,label,
 VERSE:'وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',SAVE:'احفظوا التاريخ',GODWILL:'بإذن الله',DUA_H:'دعاء للعروسين',
 DUA:'بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
 DUA_EN:'May Allah bless you both, send His blessings upon you, and join you together in goodness.'};
})();
