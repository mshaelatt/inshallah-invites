/* TEMPLATES. Each template is its own engine folder. To add one later: build its engine (like t/index.html),
   add an entry here, and give it a thumbnail in assets/. Couples' files say which template they use ("template"). */
window.INVITE_TEMPLATES = [
 {id:"letter", name:"The Letter", sub:"Envelope, wax seal and printed cards on a desk", engine:"i/index.html", thumb:"assets/tpl-letter.webp", enabled:true},
 {id:"boarding", name:"Boarding Pass", sub:"Bismillah through a soft blur, two boarding passes on marble and a departures board", engine:"b/index.html", thumb:"assets/tpl-boarding.webp", enabled:true,
  options:{
   colours:[["navy","Navy & rose","#1f2d4a"],["ivory","Ivory & gold","#b8924c"],["midnight","Midnight","#141a2b"],["sage","Sage","#6f8a6c"]],
   lounge:[["golden","Golden hour","#e9b872"],["night","Night","#18243a"]],
   cards:[["on","Show Arabic cards","#fbf6ea"],["off","Hide them","#d9d4ca"]]}},
 {id:"cafe", name:"Café", sub:"A 3D coffee house: Bismillah, the machine's display, your names on two cups, the calendar, clock and chalk boards", engine:"k/index.html", thumb:"assets/tpl-cafe.webp", enabled:true, price:299},
 {id:"typewriter", name:"Typewriter", sub:"Typed live on a retro typewriter, with a calendar, clock and venue on the wall", engine:"t/index.html", thumb:"assets/tpl-typewriter.webp", enabled:true,
  options:{
   look:[["vintage","Vintage parchment","#d8bf8e"],["classic","Classic desk","#7a5230"]],
   body:[["mint","Mint","#86ae9e"],["black","Black","#2b2a29"],["cream","Cream","#e6dcc6"],["red","Red","#a8342c"],["navy","Navy","#2f4566"]],
   paper:[["cream","Cream","#f4ecd8"],["white","White","#fbf9f4"],["aged","Aged","#e9d9b4"],["parchment","Parchment","#dcc08c"],["kraft","Kraft","#c9a67a"],["blush","Blush","#f3dcd6"]],
   edge:[["straight","Straight","#ffffff"],["torn","Torn & burnt","#8a5a2a"]],
   ink:[["black","Black","#1f1b17"],["charcoal","Charcoal","#3b3936"],["blue","Blue","#1f3a6b"],["sepia","Sepia","#5a3a1f"]],
   names:[["red","Red ribbon","#b3261e"],["same","Same as ink","#1f1b17"]],
   bg:[["warm","Honey oak","#b07a42"],["dark","Walnut","#4a2c1a"],["light","Whitewash","#e3dacb"],["linen","Grey linen","#c4bcb0"],["stone","Stone","#cec5b7"]]}},
 {id:"garden", name:"Swaying Garden", sub:"Illustrated flowers sway round an arch while petals drift; Bismillah, your names, date, time, venue and a Quran verse", engine:"g/index.html", thumb:"assets/tpl-garden.webp", enabled:true},
 {id:"moonlit", name:"Moonlit Clouds", sub:"Soft clouds part to a crescent moon and starry sky, with your invitation on frosted glass", engine:"m/index.html", thumb:"assets/tpl-moonlit.webp", enabled:true},
 {id:"ivory", name:"Embossed Ivory", sub:"Ivory paper with a raised Islamic geometric pattern and gold-foil names that catch the light", engine:"v/index.html", thumb:"assets/tpl-ivory.webp", enabled:true},
 {id:"minimal", name:"Minimal Type", sub:"Clean, modern typography: each line slides in on a fine-lined card", engine:"n/index.html", thumb:"assets/tpl-minimal.webp", enabled:true},
 {id:"calligraphy", name:"Calligrapher's Desk", sub:"A reed pen writes every line on burnished paper at a velvet-covered desk, with an inkwell beside it", engine:"c/index.html", thumb:"assets/tpl-calligraphy.webp", enabled:true},
 {id:"jaali", name:"Jaali Light", sub:"Sunlight through a carved marble screen falls across an ivory arch that holds your invitation", engine:"j/index.html", thumb:"assets/tpl-jaali.webp", enabled:true},
 {id:"jasmine", name:"Night Jasmine", sub:"Strings of jasmine open one by one through a midnight sky, with fireflies and a frosted card", engine:"r/index.html", thumb:"assets/tpl-jasmine.webp", enabled:true},
 {id:"velvet", name:"Velvet & Wax", sub:"A bottle-green velvet folio opens past an oxblood wax seal to a cream card in gold foil", engine:"w/index.html", thumb:"assets/tpl-velvet.webp", enabled:true},
 {id:"ebru", name:"Ebru Marbling", sub:"Drops of colour spread into rings on water and are combed into Ottoman marbling round your card", engine:"e/index.html", thumb:"assets/tpl-ebru.webp", enabled:true},
 {id:"sheesh", name:"Sheesh Mahal", sub:"One candle lights mirror-work sewn on deep plum velvet, glinting around your invitation", engine:"h/index.html", thumb:"assets/tpl-sheesh.webp", enabled:true}
];
