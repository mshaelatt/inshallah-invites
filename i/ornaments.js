/* Card ornaments: reusable drawings, recoloured by each style. Cards are 460 x 690.
   Each takes c = [colour1, colour2, colour3, colour4] and returns SVG markup. */
(function(){
const W=460,H=690;
const corner=(d,x,y,sx,sy)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${d}</g>`;
const four=(d,i=0)=>corner(d,i,i,1,1)+corner(d,W-i,i,-1,1)+corner(d,i,H-i,1,-1)+corner(d,W-i,H-i,-1,-1);
const star8=(cx,cy,r,f)=>{let p='';for(let i=0;i<16;i++){const a=i*Math.PI/8,rr=i%2?r*.55:r;p+=(i?'L':'M')+(cx+Math.cos(a)*rr).toFixed(1)+' '+(cy+Math.sin(a)*rr).toFixed(1)}return `<path d="${p}Z" fill="${f}"/>`};
const O={
 none:{name:'None',n:0,draw:()=>''},
 frame:{name:'Single frame',n:1,draw:c=>`<rect x="18" y="18" width="${W-36}" height="${H-36}" fill="none" stroke="${c[0]}" stroke-width="1.4"/>`},
 double:{name:'Double frame',n:1,draw:c=>`<rect x="14" y="14" width="${W-28}" height="${H-28}" fill="none" stroke="${c[0]}" stroke-width="2.4"/><rect x="21" y="21" width="${W-42}" height="${H-42}" fill="none" stroke="${c[0]}" stroke-width=".9"/>`},
 rounded:{name:'Rounded frame',n:1,draw:c=>`<rect x="16" y="16" width="${W-32}" height="${H-32}" rx="22" fill="none" stroke="${c[0]}" stroke-width="2"/><rect x="24" y="24" width="${W-48}" height="${H-48}" rx="16" fill="none" stroke="${c[0]}" stroke-width=".8"/>`},
 dotted:{name:'Dotted frame',n:1,draw:c=>`<rect x="20" y="20" width="${W-40}" height="${H-40}" fill="none" stroke="${c[0]}" stroke-width="2.2" stroke-dasharray="0.1 9" stroke-linecap="round"/>`},
 retroArcs:{name:'Retro sunrise arcs',n:4,draw:c=>{const arcs=c.map((col,i)=>{const r=110-i*22;return `<path d="M${W} ${r}A${r} ${r} 0 0 1 ${W-r} 0" fill="none" stroke="${col}" stroke-width="16"/>`}).join('');
  return `<rect x="16" y="16" width="${W-32}" height="${H-32}" rx="20" fill="none" stroke="${c[3]}" stroke-width="2"/>`+arcs+`<g transform="rotate(180 ${W/2} ${H/2})">${arcs}</g>`}},
 filigree:{name:'Gold filigree',n:1,draw:c=>{const g=c[0],fl=`<path d="M22 70Q22 22 70 22M30 90Q30 30 90 30" fill="none" stroke="${g}" stroke-width="1.6"/><path d="M40 40q18 4 26 22q-20-2-26-22zM40 40q4 18 22 26q-2-20-22-26z" fill="${g}" opacity=".85"/><circle cx="40" cy="40" r="4" fill="${g}"/><path d="M70 22q14-10 26 0q-12 8-26 0zM22 70q-10 14 0 26q8-12 0-26z" fill="${g}" opacity=".7"/>`;
  return `<rect x="14" y="14" width="${W-28}" height="${H-28}" fill="none" stroke="${g}" stroke-width="2.4"/><rect x="21" y="21" width="${W-42}" height="${H-42}" fill="none" stroke="${g}" stroke-width=".9"/>`+four(fl)+`<path d="M${W/2-40} 36h28M${W/2+12} 36h28" stroke="${g}" stroke-width="1.2"/><path d="M${W/2} 28l7 8-7 8-7-8z" fill="${g}"/>`}},
 mandalaGarland:{name:'Mandala & marigold',n:3,draw:c=>{const g=c[0];let mand='';for(let i=0;i<12;i++)mand+=`<ellipse cx="0" cy="-30" rx="7" ry="16" fill="none" stroke="${g}" stroke-width="1.2" transform="rotate(${i*30})"/>`;
  const m=`<circle r="44" fill="none" stroke="${g}" stroke-width="1"/>${mand}<circle r="12" fill="${g}" opacity=".85"/><circle r="56" fill="none" stroke="${g}" stroke-width=".6" stroke-dasharray="2 4"/>`;
  let gar='';for(let i=0;i<=26;i++){const t=i/26,x=30+t*(W-60),y=22+Math.sin(t*Math.PI)*46;gar+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5" fill="${i%2?c[1]:c[2]}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#d9620f" opacity=".8"/>`}
  return `<rect x="12" y="12" width="${W-24}" height="${H-24}" fill="none" stroke="${g}" stroke-width="3"/><rect x="20" y="20" width="${W-40}" height="${H-40}" fill="none" stroke="${g}" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"/><g opacity=".55">${corner(m,0,H,1,1)}${corner(m,W,H,1,1)}</g>`+gar+`<g transform="translate(${W/2} ${H-34})">${[0,1,2,3,4,5].map(i=>`<path d="M0 0q-10-16 0-30q10 14 0 30z" fill="${g}" transform="rotate(${i*60-150}) translate(0 -6) scale(.6)"/>`).join('')}</g>`}},
 kasavu:{name:'Kasavu bands & mulla',n:2,draw:c=>{const g=c[0],band=y=>`<rect x="0" y="${y}" width="${W}" height="14" fill="${g}" opacity=".9"/><rect x="0" y="${y+18}" width="${W}" height="2.5" fill="${g}"/><rect x="0" y="${y-6}" width="${W}" height="2.5" fill="${g}"/><rect x="0" y="${y+5}" width="${W}" height="1.2" fill="#fff6d8" opacity=".7"/>`;
  let jas='';[[26,20],[W-26,20]].forEach(([x,y])=>{for(let i=0;i<9;i++)jas+=`<ellipse cx="${x}" cy="${y+30+i*9}" rx="3.4" ry="4.6" fill="#fffdf6" stroke="#d9d2bf" stroke-width=".8"/>`;jas+=`<circle cx="${x}" cy="${y+30+9*9+4}" r="4" fill="${c[1]}"/>`});
  return band(22)+`<g transform="translate(0 ${H-62})">${band(22)}</g>`+jas}},
 mughalArch:{name:'Jharokha arch',n:1,draw:c=>{const g=c[0];let dots='';for(let y=40;y<H;y+=36)for(let x=(y/36%2)*18+18;x<W;x+=36)dots+=`<path d="M${x} ${y-3}l3 3-3 3-3-3z" fill="${g}" opacity=".12"/>`;
  const arch=m=>`<path d="M${m} ${H-m}V${170+m}Q${m} ${70+m} ${W/2} ${30+m}Q${W-m} ${70+m} ${W-m} ${170+m}V${H-m}Z" fill="none" stroke="${g}" stroke-width="${m<30?2.2:.9}"/>`;
  return dots+arch(22)+arch(32)+`<circle cx="${W/2}" cy="40" r="5" fill="${g}"/>`}},
 zellige:{name:'Zellige tile bands',n:4,draw:c=>{const row=y=>{let r='';for(let x=0;x<=W;x+=38){const k=Math.round(x/38)%3;r+=star8(x,y,15,c[k])+`<circle cx="${x}" cy="${y}" r="3.5" fill="#fff"/><path d="M${x+19} ${y-10}l6 10-6 10-6-10z" fill="${c[3]}" opacity=".85"/>`}return r};
  return `<rect width="${W}" height="56" fill="#f2efe7"/>`+row(28)+`<rect y="${H-56}" width="${W}" height="56" fill="#f2efe7"/>`+row(H-28)+`<rect y="56" width="${W}" height="2" fill="${c[2]}"/><rect y="${H-58}" width="${W}" height="2" fill="${c[2]}"/>`}},
 fineLine:{name:'Fine line & dots',n:2,draw:c=>`<rect x="20" y="20" width="${W-40}" height="${H-40}" fill="none" stroke="${c[0]}" stroke-width=".8"/><circle cx="${W/2}" cy="20" r="4" fill="${c[1]}"/><circle cx="${W/2}" cy="${H-20}" r="4" fill="${c[1]}"/>`},
 botanical:{name:'Line-art leaves',n:3,draw:c=>{const leaf=(x,y,a,l,f)=>`<path d="M${x} ${y}q${l*.35} ${-l*.25} ${l} 0q${-l*.35} ${l*.25} ${-l} 0z" fill="${f}" stroke="${c[0]}" stroke-width="1" transform="rotate(${a} ${x} ${y})"/>`;
  let br=`<path d="M10 10Q70 40 120 120" fill="none" stroke="${c[0]}" stroke-width="1.6"/>`;for(let i=0;i<8;i++){const t=i/8,x=10+t*110,y=10+t*t*110;br+=leaf(x,y,30+i*6,34-i*2,i%2?c[2]:c[1])+leaf(x,y,-40+i*8,30-i*2,i%2?c[1]:c[2])}
  return corner(br,0,0,1,1)+corner(br,W,H,-1,-1)+`<rect x="22" y="22" width="${W-44}" height="${H-44}" rx="4" fill="none" stroke="${c[0]}" stroke-width=".7" stroke-dasharray="3 5"/>`}},
 decoFans:{name:'Art deco fans',n:1,draw:c=>{const g=c[0];let fan='';for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;fan+=`<path d="M0 0L${(Math.cos(a)*90).toFixed(1)} ${(Math.sin(a)*90).toFixed(1)}" stroke="${g}" stroke-width="1"/>`}fan+=`<path d="M90 0A90 90 0 0 1 0 90" fill="none" stroke="${g}" stroke-width="1.6"/><path d="M60 0A60 60 0 0 1 0 60" fill="none" stroke="${g}" stroke-width="1"/>`;
  return `<rect x="14" y="14" width="${W-28}" height="${H-28}" fill="none" stroke="${g}" stroke-width="2"/><rect x="22" y="22" width="${W-44}" height="${H-44}" fill="none" stroke="${g}" stroke-width=".8"/>`+four(fan,22)+`<path d="M${W/2-60} 40h120M${W/2-40} 46h80M${W/2-20} 52h40M${W/2-60} ${H-40}h120M${W/2-40} ${H-46}h80M${W/2-20} ${H-52}h40" stroke="${g}" stroke-width="1.2"/>`}}
};
window.INVITE_ORNAMENTS=O;
})();
