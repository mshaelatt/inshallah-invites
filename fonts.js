/* Open-source font library (Google Fonts, SIL Open Font License / Apache). Loaded on demand only. */
window.FONT_LIBRARY=(function(){
const C={
 'Aesthetic script':['Great Vibes','Pinyon Script','Parisienne','Allura','Alex Brush','Tangerine','Italianno','Dancing Script','Sacramento','Mrs Saint Delafield','Monsieur La Doulaise','Rouge Script','Petit Formal Script','Herr Von Muellerhoff','Lavishly Yours','Ephesis','Imperial Script','Corinthia','Ballet','WindSong','Birthstone','Bonheur Royale','Kristi','Satisfy','Cookie','Yesteryear','Mea Culpa','Luxurious Script','Monte Carlo','Send Flowers','Style Script','Island Moments','Puppies Play','Water Brush','Qwigley'],
 'Elegant serif':['Times New Roman','Cormorant Garamond','Cormorant','Cormorant Infant','Playfair Display','Cinzel','Cinzel Decorative','EB Garamond','Libre Baskerville','Lora','Bodoni Moda','Marcellus','Gilda Display','Prata','Italiana','Della Respira','Abril Fatface','DM Serif Display','Fraunces','Yeseva One','Spectral','Libre Caslon Text','Old Standard TT','Cardo','Bellefair','Forum','Linden Hill','Rufina','Alice','Gloock','Instrument Serif','Young Serif','Newsreader','Sorts Mill Goudy','IM Fell English','Castoro','Literata','Crimson Pro','Merriweather','Vidaloka','Unna','Petrona','Brygada 1918','Rozha One','Noto Serif Display','Source Serif 4'],
 'Modern sans':['Figtree','Jost','Josefin Sans','Montserrat','Poppins','Raleway','Lato','Nunito','Quicksand','Manrope','DM Sans','Outfit','Urbanist','Lexend','Work Sans','Inter','Karla','Mulish','Questrial','Tenor Sans','Didact Gothic','Comfortaa','Varela Round','Red Hat Display','Sora','Plus Jakarta Sans','Syne','Space Grotesk','Archivo','Barlow','Cabin','Open Sans','Rubik','Kumbh Sans','Albert Sans','Instrument Sans','Onest','Hanken Grotesk','League Spartan','Spline Sans','Epilogue','Be Vietnam Pro'],
 'Display':['Poiret One','Federo','Limelight','Yatra One','Cormorant Unicase','Philosopher','Antic Didone','Julius Sans One','Bellota','Lustria'],
 'Handwritten':['Caveat','Amatic SC','Shadows Into Light','Patrick Hand','Homemade Apple','Reenie Beanie','La Belle Aurore','Nothing You Could Do','Zeyada','Cedarville Cursive','Gochi Hand','Indie Flower','Kalam']
};
const out=[];for(const c in C)C[c].forEach(f=>out.push({f,c}));return out})();
/* system fonts with open look-alikes (Times New Roman is licensed; Tinos has identical letter widths) */
window.FONT_ALIAS={'Times New Roman':{load:'Tinos',stack:"'Times New Roman',Times,'Tinos',serif"},'Courier New':{load:'Courier Prime',stack:"'Courier New',Courier,'Courier Prime',monospace"}};
window.fontStack=function(f,fb){const a=(window.FONT_ALIAS||{})[f];return a?a.stack:`'${String(f).replace(/['"<>]/g,'')}',${fb||'serif'}`};
/* the only fonts offered for the Typewriter template */
window.TYPEWRITER_FONTS=['Special Elite','Courier Prime','Cutive Mono','Courier New','Times New Roman','Xanh Mono','IBM Plex Mono','Anonymous Pro','Space Mono','Sometype Mono','Syne Mono','Nova Mono','Share Tech Mono'].map(f=>({f,c:f==='Times New Roman'?'Classic serif':'Typewriter'}));
/* load a family; styles the family lacks are simply skipped and the browser fakes them */
window.loadFontFamily=function(f,preview){if(!f)return;const al=(window.FONT_ALIAS||{})[f];if(al)f=al.load;const id='gf-'+f.replace(/\W/g,'')+(preview?'-p':'');if(document.getElementById(id))return;
 const base='https://fonts.googleapis.com/css2?family='+encodeURIComponent(f).replace(/%20/g,'+');
 const add=(href,i)=>{const l=document.createElement('link');l.rel='stylesheet';l.href=href;if(i)l.id=i;document.head.appendChild(l)};
 if(preview){add(base+'&text='+encodeURIComponent(f)+'&display=swap',id);return}
 add(base+'&display=swap',id);add(base+':ital,wght@0,700;1,400;1,700&display=swap')};
