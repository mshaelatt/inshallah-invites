#!/usr/bin/env python3
"""Builds the template pages (templates/*.html), the wording guides (guides/*.html) and sitemap.xml.
Edit the content below, then run:  python3 tools/build-seo.py"""
import json, html, datetime, pathlib, subprocess, os

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://inshallahinvites.com'
TODAY = datetime.date.today().isoformat()
BRAND = 'Inshallah Invites'
E = html.escape

STYLE = """
:root{--gold:#e2c27c;--ink:#ece6da;--muted:#a59d8f;--line:rgba(226,194,124,.28)}
*{box-sizing:border-box}body{margin:0;background:#070605;color:var(--ink);font:17px/1.65 Georgia,'Times New Roman',serif}
a{color:var(--gold)}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:16px 24px;border-bottom:1px solid var(--line)}
.hdr a.home{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;font:700 14px/1 'Courier New',monospace;letter-spacing:.22em;text-transform:uppercase}
.hdr .mk{display:inline-block;width:27px;height:35px;background:linear-gradient(160deg,#8e6a2a,#e2c47c 35%,#a67c34 60%,#d9b66a);-webkit-mask:url(/assets/inshaallah.svg) center/contain no-repeat;mask:url(/assets/inshaallah.svg) center/contain no-repeat}
.hdr nav{display:flex;gap:18px;font:13px/1 'Courier New',monospace;letter-spacing:.12em;text-transform:uppercase}.hdr nav a{color:var(--muted);text-decoration:none}.hdr nav a:hover{color:var(--gold)}
main{max-width:780px;margin:0 auto;padding:44px 24px 64px}
.crumb{font:12px/1.4 'Courier New',monospace;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:18px}.crumb a{color:var(--muted)}
h1{font-weight:400;font-size:clamp(32px,5vw,44px);line-height:1.15;margin:0 0 12px}h2{font-weight:400;font-size:26px;margin:40px 0 10px;color:var(--gold)}h3{font-weight:400;font-size:20px;margin:26px 0 6px}
.lead{font-size:19px;color:#ddd4c4}
ul,ol{padding-left:22px}li{margin:6px 0}
.hero{display:block;width:100%;height:auto;border:1px solid var(--line);margin:22px 0 8px}
.cta{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0}
.btn{display:inline-block;padding:13px 22px;font:700 13px/1 'Courier New',monospace;letter-spacing:.14em;text-transform:uppercase;text-decoration:none;border:1px solid var(--gold)}
.btn.p{background:var(--gold);color:#140f09}.btn.l{color:var(--gold)}
.card{border:1px solid var(--line);padding:20px 22px;margin:16px 0;background:rgba(226,194,124,.03)}
.card .lbl{font:12px/1.4 'Courier New',monospace;letter-spacing:.16em;text-transform:uppercase;color:var(--gold);margin-bottom:10px}
.wording{white-space:pre-line;font-size:17px;line-height:1.7}
.ar{font-family:Amiri,'Noto Naskh Arabic','Traditional Arabic',serif;font-size:28px;line-height:1.9;direction:rtl;text-align:right;color:#f4ead6}
.tr{font-style:italic;color:#d6cbb6}.mean{color:var(--muted)}
.copy{margin-top:12px;background:none;border:1px solid var(--line);color:var(--gold);font:12px/1 'Courier New',monospace;letter-spacing:.12em;text-transform:uppercase;padding:9px 12px;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px;margin:16px 0}
.grid a{display:block;border:1px solid var(--line);text-decoration:none;color:var(--ink)}.grid img{display:block;width:100%;height:auto}.grid span{display:block;padding:10px 12px;font-size:16px}.grid small{display:block;padding:0 12px 12px;color:var(--muted);font-size:14px}
details{border-bottom:1px solid var(--line);padding:12px 0}summary{cursor:pointer;font-size:18px}details p{margin:10px 0 0;color:#d6cbb6}
.foot{max-width:780px;margin:0 auto;padding:22px 24px 40px;border-top:1px solid var(--line);display:flex;flex-wrap:wrap;gap:8px 18px;font:13px/1.4 'Courier New',monospace;color:var(--muted)}
.foot a{color:var(--muted)}
@media (max-width:560px){.hdr nav{display:none}}
"""

FOOT = ('<nav class="foot" aria-label="More"><a href="/">Home</a><a href="/wedding-invitations/">Wedding invitations</a><a href="/invitations/">All occasions</a><a href="/templates/">Templates</a><a href="/save-the-date/">Save the date cards</a><a href="/guides/">Wording guides</a>'
        '<a href="/about.html">About us</a><a href="/contact.html">Contact us</a><a href="/pricing.html">Pricing</a><a href="/terms.html">Terms</a>'
        '<a href="/privacy.html">Privacy</a><a href="/refunds.html">Refunds</a></nav>')

COPY_JS = """<script>document.querySelectorAll('.copy').forEach(b=>b.onclick=()=>{const t=b.previousElementSibling.innerText;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy wording',1600)}).catch(()=>{})})</script>"""


def page(path, title, desc, body, ld, crumbs, image='/assets/share.jpg', extra_js=''):
    url = f'{SITE}{path}'
    trail = [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(crumbs)]
    lds = ld + [{'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': trail}]
    crumb_html = ' · '.join(f'<a href="{u}">{E(n)}</a>' for n, u in crumbs[:-1]) + (f' · {E(crumbs[-1][0])}' if len(crumbs) > 1 else '')
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" href="/favicon.png"><link rel="apple-touch-icon" href="/assets/icon-180.png"><meta name="theme-color" content="#070605">
<meta property="og:type" content="website"><meta property="og:site_name" content="{BRAND}"><meta property="og:url" content="{url}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{SITE}{image}"><meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap" rel="stylesheet">
<style>{STYLE}</style>
{''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in lds)}
<script src="/site.js"></script>
<script src="/count.js" defer></script>
<script src="/theme.js"></script><link rel="stylesheet" href="/theme.css">
</head>
<body>
<header class="hdr"><a class="home" href="/"><i class="mk" role="img" aria-label="Inshallah"></i>{BRAND}</a><nav><a href="/templates/">Templates</a><a href="/save-the-date/">Save the date</a><a href="/guides/">Wording guides</a><a href="/pricing.html">Pricing</a></nav></header>
<main>
<div class="crumb">{crumb_html}</div>
{body}
</main>
{FOOT}
<script>/* show the visitor's own price outside India (site.js sets it by country) */
(function(){{var S=window.SITE,Z=window.ZONES;if(!S||S.zone==='IN')return;var p=S.currency+S.price,q=S.currency+((Z&&Z[S.zone]&&Z[S.zone].biz)||S.price),r=S.currency+((Z&&Z[S.zone]&&Z[S.zone].premium)||S.price),w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode())if(/₹(199|299|499)/.test(n.nodeValue))n.nodeValue=n.nodeValue.split('₹199').join(p).split('₹299').join(r).split('₹499').join(q)}})();</script>
{extra_js}
</body>
</html>
"""


ORG = {'@context': 'https://schema.org', '@type': 'Organization', 'name': BRAND, 'url': SITE + '/', 'logo': SITE + '/assets/icon-180.png',
       'email': 'hello@inshallahinvites.com', 'sameAs': []}

# ---------------------------------------------------------------- templates
TEMPLATES = [
    dict(id='letter', name='The Letter', file='the-letter', price=199, engine='/i/', make='/letter.html', thumb='/assets/tpl-letter.webp',
         title='The Letter · Animated Nikah Invitation with Envelope and Wax Seal',
         desc='An animated Muslim wedding invitation that opens like a real letter: envelope, wax seal, cards with your names, calendar, clock and venue. Share it as a link on WhatsApp.',
         intro='A classic invitation that opens like a real letter. The envelope breaks its wax seal, the cards slide out one by one, and your names, date, time and venue appear in elegant calligraphy, ending with the words insha\'Allah.',
         scenes=['The envelope arrives and the wax seal breaks', 'Bismillah and your invitation line', 'The groom\'s name and his parents', 'The bride\'s name and her parents', 'A calendar with your date marked', 'A clock with the start time', 'The venue, with a button for directions', 'A Quran verse or blessing, and a calligraphy ending'],
         change=['Card and envelope styles (Mughal, Moroccan, Art Deco, botanical, minimal and more)', 'Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your song, starting from the part you choose']),
    dict(id='typewriter', name='Typewriter', file='typewriter', price=199, engine='/t/', make='/typewriter.html', thumb='/assets/tpl-typewriter.webp',
         title='Typewriter · Vintage Animated Wedding Invitation for Nikah and Walima',
         desc='A vintage Muslim wedding invitation typed out letter by letter on aged paper, with a wall calendar, clock and framed venue. Your names, your song, your own link.',
         intro='Your invitation is typed out letter by letter on aged paper, with the soft sound of the keys. A wall calendar, a clock and a framed venue card follow, ending in calligraphy.',
         scenes=['Paper rolls into the typewriter', 'Bismillah and your invitation typed line by line', 'Both names with your parents\' names', 'A wall calendar with the day circled', 'A clock showing the start time', 'The venue in a frame, with directions', 'A calligraphy ending'],
         change=['Paper and desk styles', 'Fonts', 'Your own wording', 'Your song']),
    dict(id='boarding', name='Boarding Pass', file='boarding-pass', price=199, engine='/b/', make='/boarding.html', thumb='/assets/tpl-boarding.webp',
         title='Boarding Pass · Travel-Themed Animated Muslim Wedding Invitation',
         desc='A travel-themed Muslim wedding invitation: a glassy Bismillah, two boarding passes on marble, an airport departures board with your date and time, and Arabic cards.',
         intro='For couples who love to travel. A soft, blurred opening with a glassy Bismillah gives way to two boarding passes on marble, one for each of you, then a split-flap departures board announcing your date, time and venue.',
         scenes=['A blurred opening with the Bismillah', 'Your invitation line, word by word', 'The groom\'s boarding pass', 'The bride\'s boarding pass', 'A departures board with your date, time and venue', 'Arabic cards and a calligraphy ending'],
         change=['Pass colours', 'Lounge style', 'Arabic cards on or off', 'Your own wording and song']),
    dict(id='cafe', name='Café', file='cafe', price=199, engine='/k/', make='/cafe.html', thumb='/assets/tpl-cafe.webp',
         title='Café · 3D Animated Nikah Invitation in a Coffee House',
         desc='A real 3D coffee-house wedding invitation: Bismillah, your invitation on the coffee machine\'s display, your names on two cups, the date on a shelf calendar, a vintage clock and chalk boards.',
         intro='A slow, cinematic walk through a warm 3D coffee house. The coffee machine\'s display types your invitation, two cups turn to show the groom\'s and the bride\'s names, and the calendar, clock and chalk boards tell your guests when and where.',
         scenes=['A blurred opening with the Bismillah', 'Your invitation typed on the coffee machine\'s display', 'Two cups turning to show both names', 'The date on a vintage calendar on the bookshelf', 'A vintage clock sweeping from the start time to the end time', 'Chalk boards with the venue and all the details', 'A pull-out across the café and a Quran verse to close'],
         change=['The name printed on the cup badge', 'Your invitation line on the machine\'s display', 'Your names, date, times and venue', 'Your song']),
    dict(id='garden', name='Swaying Garden', file='swaying-garden', price=199, engine='/g/', make='/garden.html', thumb='/assets/tpl-garden.webp',
         title='Swaying Garden · Floral Animated Nikah Invitation',
         desc='A soft, illustrated floral Muslim wedding invitation: flowers climb and sway round an arch while petals drift, with Bismillah, your names, date, time, venue and Quran 30:21.',
         intro='A gentle, hand-drawn garden. Flowers climb both sides of an arch and sway as petals drift down, while your invitation appears inside it one scene at a time.',
         scenes=['Bismillah inside a floral arch', 'Your invitation line, word by word', 'Both names with your parents\' names', 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='moonlit', name='Moonlit Clouds', file='moonlit-clouds', price=199, engine='/m/', make='/moonlit.html', thumb='/assets/tpl-moonlit.webp',
         title='Moonlit Clouds · Dreamy Animated Muslim Wedding Invitation',
         desc='A dreamy Muslim wedding invitation: soft clouds part to a crescent moon and a starry sky, with your invitation on a frosted-glass card.',
         intro='Soft clouds drift apart to show a crescent moon and twinkling stars. Your invitation appears on a frosted-glass card, scene by scene, ending in golden calligraphy.',
         scenes=['Clouds part to the Bismillah', 'Your invitation line, word by word', 'Both names with your parents\' names', 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='ivory', name='Embossed Ivory', file='embossed-ivory', price=199, engine='/v/', make='/ivory.html', thumb='/assets/tpl-ivory.webp',
         title='Embossed Ivory · Elegant Gold-Foil Nikah Invitation',
         desc='An elegant Muslim wedding invitation on ivory paper with a raised Islamic geometric pattern and gold-foil names that catch the light.',
         intro='Ivory paper with a raised Islamic geometric pattern, and a slow light that sweeps across it. Your names, date and time are set in gold foil inside a fine double frame.',
         scenes=['The Bismillah on raised ivory paper', 'Your invitation line, word by word', 'Both names in gold foil', 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='minimal', name='Minimal Type', file='minimal-type', price=199, engine='/n/', make='/minimal.html', thumb='/assets/tpl-minimal.webp',
         title='Minimal Type · Modern Animated Nikah Invitation',
         desc='A clean, modern Muslim wedding invitation: each line slides in on a fine-lined card, from Bismillah to your names, date, time and venue.',
         intro='Simple and elegant. A fine line draws a frame, then each line of your invitation slides in on its own, ending with the Inshallah calligraphy in deep green.',
         scenes=['A fine line draws the frame, then the Bismillah', 'Your invitation line', 'Both names with your parents\' names', 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and an Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='calligraphy', name="Calligrapher's Desk", file='calligraphers-desk', price=199, engine='/c/', make='/calligraphy.html', thumb='/assets/tpl-calligraphy.webp',
         title="Calligrapher's Desk · Hand-Written Calligraphy Nikah Invitation",
         desc='A luxury Muslim wedding invitation written line by line on burnished paper, resting on burgundy velvet, inside a gold manuscript frame.',
         intro='A quiet, hand-crafted feel. At a velvet-covered desk under a warm lamp, every line of your invitation is written onto burnished paper as if in ink, inside a gold manuscript frame.',
         scenes=['A folded card opens to the Bismillah, written right to left', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='jaali', name='Jaali Light', file='jaali-light', price=199, engine='/j/', make='/jaali.html', thumb='/assets/tpl-jaali.webp',
         title='Jaali Light · Mughal Marble Arch Wedding Invitation',
         desc='A luxury Muslim wedding invitation on an ivory marble arch, with sunlight falling through a carved jaali screen and drifting slowly across it.',
         intro='Inspired by Mughal marble screens. Sunlight falls through a carved jaali and its patterned light drifts across the wall and over an ivory arch that holds your invitation.',
         scenes=['Carved marble doors open to the Bismillah in the arch', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='jasmine', name='Night Jasmine', file='night-jasmine', price=199, engine='/r/', make='/jasmine.html', thumb='/assets/tpl-jasmine.webp',
         title='Night Jasmine · Floral Night Sky Nikah Invitation',
         desc='A luxury Muslim wedding invitation where strings of jasmine open one by one in a midnight sky, with fireflies and a frosted-glass card.',
         intro='A fragrant, moonless night. Strings of jasmine hang from above and open one by one as your invitation goes on, while fireflies drift past a frosted-glass card.',
         scenes=['The Bismillah under strings of jasmine buds', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='velvet', name='Velvet & Wax', file='velvet-and-wax', price=199, engine='/w/', make='/velvet.html', thumb='/assets/tpl-velvet.webp',
         title='Velvet & Wax · Luxury Gold-Foil Nikah Invitation',
         desc='A luxury Muslim wedding invitation: a bottle-green velvet folio, an oxblood wax seal with your initials and a cream card with gold-foil names.',
         intro='Like opening a couture box. A bottle-green velvet folio with gold stitching parts past an oxblood wax seal with your initials, revealing a cream card in gold foil.',
         scenes=['The wax seal breaks and the velvet folio opens to the Bismillah', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='ebru', name='Ebru Marbling', file='ebru-marbling', price=199, engine='/e/', make='/ebru.html', thumb='/assets/tpl-ebru.webp',
         title='Ebru Marbling · Ottoman Marbled Paper Wedding Invitation',
         desc='A luxury Muslim wedding invitation where drops of colour spread into rings on water and are combed into Ottoman ebru marbling around a cream card.',
         intro='The old Ottoman art of ebru, made as it plays. Drops of deep blue, coral, gold and teal spread into rings on water, then a comb draws them into marbling around your card.',
         scenes=['Colour drops onto water as the card opens to the Bismillah', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='sheesh', name='Sheesh Mahal', file='sheesh-mahal', price=199, engine='/h/', make='/sheesh.html', thumb='/assets/tpl-sheesh.webp',
         title='Sheesh Mahal · Mirror Palace Candlelit Nikah Invitation',
         desc='A luxury Muslim wedding invitation in mirror-work sewn on plum velvet, lit by one candle, with your invitation on dark glass inside a silver arch.',
         intro='A palace of mirrors at night. One candle is lit and thousands of mirror pieces glint around your invitation, set on dark glass inside a silver arch.',
         scenes=['Mirrored doors open as a candle is lit, then the Bismillah', 'Your invitation line, word by word', "Both names with your parents' names", 'The date', 'The start and end time', 'The venue, with a button for directions', 'Quran 30:21 and a golden Inshallah ending'],
         change=['Fonts for the names and for the text', 'Your own invitation wording and closing words', 'Your names, date, times and venue', 'Your song']),
    dict(id='ivory-arch', name='Ivory Arch', file='ivory-arch', price=299, engine='/a/', make='/ivory-arch.html', thumb='/assets/tpl-ivory-arch.webp',
         title='Ivory Arch · Premium 3D Velvet Curtain Nikah Invitation',
         desc='A premium Muslim wedding invitation: a 3D red velvet curtain parts to the bride and groom under a blooming ivory arch, with rose petals, a calendar, countdown, venue and programme.',
         intro='Our premium invitation is a full page for your day. A red velvet curtain moves under your guest\'s finger and parts to the bride and groom under an ivory arch, its flowers blooming as rose petals fall.',
         scenes=['A 3D velvet curtain that ripples under the finger and opens with a swipe or a tap', 'The Bismillah and your names, written in', 'The bride and groom under the arch as its flowers bloom and red rose petals fall', 'Quran 30:21', 'Your story with both names and your parents\' names, on frosted glass', 'A desk calendar with your date ringed', 'A live countdown', 'The venue, with directions and Add to calendar', 'The programme of the day and a closing du\'a'],
         change=['Your own invitation wording, story and closing words', 'The programme of the day, one line each', 'Your names, date, times and venue', 'Your song']),
]

# the Ivory Arch premium looks (ids arch-...), read from templates.js
def _arch_looks():
    import json as _j, subprocess as _sp
    T = _j.loads(_sp.run(['node', '-e', "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"],
                         cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))), capture_output=True, text=True).stdout)
    out = []
    for t in T:
        if not t['id'].startswith('arch-') or not t.get('enabled', True):
            continue
        n = t['name']
        out.append(dict(id=t['id'], name=n, file=t['id'], price=299, engine='/a/#' + t['id'], make=f"/{t['id']}.html", thumb=f"/{t['thumb']}",
            title=f'{n} · Premium Nikah Invitation with a Sheer Net Curtain',
            desc=f'A premium Muslim wedding invitation in the {n} colours: {t["sub"][0].lower() + t["sub"][1:]}, then a calendar, countdown, venue and programme.',
            intro=f'One of our premium invitations, a full page for your day. {t["sub"]}, as its flowers bloom and petals fall.',
            scenes=['A sheer net curtain that slides open along its rail and is tied back', 'The Bismillah and your names, written in', 'The bride and groom under the flower arch as petals fall', 'Quran 30:21', "Your story with both names and your parents' names, on frosted glass", 'A desk calendar with your date ringed', 'A live countdown', 'The venue, with directions and Add to calendar', "The programme of the day and a closing du'a"],
            change=['The bride and groom: 18 wedding styles to choose from', 'Your own invitation wording, story and closing words', 'The programme of the day, one line each', 'Your names, date, times and venue', 'Your song']))
    return out


TEMPLATES += _arch_looks()


def template_page(t):
    others = ''.join(f'<a href="/templates/{o["file"]}.html"><img src="{o["thumb"]}" alt="{E(o["name"])} invitation" loading="lazy" width="640" height="480"><span>{E(o["name"])}</span><small>₹{o["price"]}</small></a>' for o in TEMPLATES if o is not t)
    faq = [
        ('How do I send the invitation?', f'You get your own link, such as zayd-amira.inshallahinvites.com. Send it on WhatsApp, by email or on Instagram. Guests open it in their browser: there is nothing to download or install.'),
        ('How long does it stay online?', 'Your link stays live for 30 days from the day you publish it. Ask us on WhatsApp if you need it longer.'),
        ('Can I add our song?', 'Yes. Upload any song and choose the moment it starts from, so the best part plays as the invitation opens.'),
        ('Can I see it before I pay?', f'Yes. Watch the full sample, then design yours and see every change in the live preview. You pay ₹{t["price"]} only when you are happy.'),
        ('Is it suitable for Walima, Mehndi or Engagement?', 'Yes. Change the invitation wording and event name to suit a Nikah, Walima, Mehndi, Haldi, Engagement or reception.'),
    ]
    body = f"""<h1>{E(t['name'])}: animated wedding invitation</h1>
<p class="lead">{E(t['intro'])}</p>
<img class="hero" src="{t['thumb']}" alt="{E(t['name'])} animated Muslim wedding invitation preview" width="640" height="480">
<div class="cta"><a class="btn p" href="{t['make']}">Make yours · ₹{t['price']}</a><a class="btn l" href="{t['engine']}">Watch the sample</a></div>
<h2>What your guests see</h2><ol>{''.join(f'<li>{E(s)}</li>' for s in t['scenes'])}</ol>
<h2>What you can change</h2><ul>{''.join(f'<li>{E(s)}</li>' for s in t['change'])}<li>Names, parents\' names, date, start and end time, venue and map link</li></ul>
<h2>How it works</h2><ol><li>Open the designer and add your details. The preview updates as you type.</li><li>Choose your address, for example <i>yournames.inshallahinvites.com</i>.</li><li>Pay ₹{t['price']} and your invitation is live in about two minutes. Share the link with everyone.</li></ol>
<div class="cta"><a class="btn p" href="{t['make']}">Design my {E(t['name'])} invitation</a></div>
<h2>Questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in faq)}
<h2>Other templates</h2><div class="grid">{others}</div>
<p>Need help with the words? Read our <a href="/guides/nikah-invitation-wording.html">Nikah invitation wording</a> guide.</p>"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'Product', 'name': f'{t["name"]} animated wedding invitation', 'description': t['desc'],
                'image': SITE + t['thumb'], 'brand': {'@type': 'Brand', 'name': BRAND}, 'category': 'Digital wedding invitation',
                'offers': {'@type': 'Offer', 'price': str(t['price']), 'priceCurrency': 'INR', 'availability': 'https://schema.org/InStock', 'url': SITE + t['make']}},
          {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}]
    return page(f'/templates/{t["file"]}.html', t['title'], t['desc'], body, ld, [('Home', '/'), ('Templates', '/templates/'), (t['name'], f'/templates/{t["file"]}.html')], image=t['thumb'])


def templates_index():
    cards = ''.join(f'<a href="/templates/{t["file"]}.html"><img src="{t["thumb"]}" alt="{E(t["name"])} invitation" loading="lazy" width="640" height="480"><span>{E(t["name"])}</span><small>{E(t["desc"])}</small></a>' for t in TEMPLATES)
    body = f"""<h1>Animated Muslim wedding invitation templates</h1>
<p class="lead">Fifteen animated invitations for your Nikah, Walima or reception. Each one carries your names, your parents' names, the date, time and venue, your own wording and your song, and opens from a link you send on WhatsApp.</p>
<div class="grid">{cards}</div>
<h2>Which one should I choose?</h2>
<ul><li><b>The Letter</b> for a classic, elegant invitation with an envelope and wax seal.</li><li><b>Typewriter</b> for a warm, vintage feel.</li><li><b>Boarding Pass</b> for couples who love to travel, or a destination wedding.</li><li><b>Café</b> for a modern, cinematic 3D invitation.</li><li><b>Swaying Garden</b> for soft, illustrated florals.</li><li><b>Moonlit Clouds</b> for a dreamy night sky.</li><li><b>Embossed Ivory</b> for classic ivory and gold.</li><li><b>Minimal Type</b> for clean, modern typography.</li><li><b>Calligrapher's Desk</b> for a hand-written, manuscript feel.</li><li><b>Jaali Light</b> for Mughal marble and soft sunlight.</li><li><b>Night Jasmine</b> for a fragrant, floral night.</li><li><b>Velvet &amp; Wax</b> for a couture box with gold foil and a wax seal.</li><li><b>Ebru Marbling</b> for colourful Ottoman marbling.</li><li><b>Sheesh Mahal</b> for a candlelit palace of mirrors.</li><li><b>Ivory Arch</b>, our premium design, for a 3D velvet curtain opening onto a blooming floral arch.</li></ul>
<h2>Save the date cards</h2><p>Announcing the date first? See all <a href="/save-the-date/">{len(STD)} animated save the date cards</a>, from letterpress cotton and Carrara marble to watercolour florals, each at ₹199.</p>
<p>Not sure what to write? Start with our <a href="/guides/">wording guides</a>.</p>"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}/templates/{t["file"]}.html', 'name': t['name']} for i, t in enumerate(TEMPLATES)]}]
    return page('/templates/', 'Animated Muslim Wedding Invitation Templates · Nikah, Walima | Inshallah Invites',
                'Fifteen animated Muslim wedding invitation templates, from The Letter and a 3D Café to Swaying Garden and Embossed Ivory. Your names, date, venue and song, shared as a link on WhatsApp.',
                body, ld, [('Home', '/'), ('Templates', '/templates/')])


# ---------------------------------------------------------------- save the date cards and the wedding invitations hub
def load_x():
    """The x/ animated designs (ids x-...) from templates.js, for the sitemap."""
    js = "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"
    T = json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    return [t for t in T if t['id'].startswith('x-') and t.get('enabled', True)]


def load_std():
    T = json.loads(subprocess.run(['node', '-e', "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"],
                                  cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    return [t for t in T if t['id'].startswith('std-') and t.get('enabled', True)]


STD = load_std()
STD_GROUPS = [('floral', 'Floral and botanical save the dates'), ('luxury', 'Luxury gold foil, velvet and wax seal save the dates'),
              ('heritage', 'Islamic, Mughal and heritage save the dates'), ('classic', 'Classic letterpress and ivory save the dates'),
              ('modern', 'Modern and minimal save the dates')]


def std_card(t):
    return (f'<a href="/{t["id"]}.html"><img src="/{t["thumb"]}" alt="{E(t["name"])} save the date card" loading="lazy" width="640" height="480">'
            f'<span>{E(t["name"])}</span><small>{E(t.get("sub", ""))}</small></a>')


STD_FAQ = [
    ('What is a digital save the date?', 'A save the date tells guests your wedding date early, so they keep the day free before the full invitation arrives. Ours is an animated card your guests open from a link on WhatsApp, with your names, date, venue and song.'),
    ('When should we send the save the date?', 'Most couples send it three to six months before the Nikah, or eight to twelve months ahead for a destination wedding or if many guests travel from abroad.'),
    ('What does each save the date card show?', 'Six cards in order: Bismillah, the bride and groom with their parents, the date marked on a calendar with the Hijri date, the time and venue, Arabic blessings with Quran 30:21, and closing words with your hosts. Then the Save the Date cover and the full suite.'),
    ('How much does a save the date cost?', 'Every save the date card is ₹199, and your link stays live for 30 days.'),
    ('Can we change the wording and add Arabic names?', 'Yes. Change every line, add your names in Arabic, a second time, a dress code, an RSVP note and the names of your hosts. The preview updates as you type.'),
]


def std_index():
    groups = ''
    for tag, head in STD_GROUPS:
        items = [t for t in STD if tag in t.get('tags', []) or (tag == 'modern' and 'minimal' in t.get('tags', []))]
        if items:
            groups += f'<h2 id="{tag}">{E(head)}</h2><div class="grid">{"".join(std_card(t) for t in items)}</div>'
    jump = ' · '.join(f'<a href="#{tag}">{E(head.split(" save")[0])}</a>' for tag, head in STD_GROUPS)
    body = f"""<h1>Save the date cards for Muslim weddings</h1>
<p class="lead">{len(STD)} animated digital save the date cards for your Nikah, Walima or reception. Each one is a suite of printed-looking cards on its own paper, with Bismillah, your names, the date marked on a calendar with the Hijri date, the time and venue, Arabic blessings and your closing words, shared as one link on WhatsApp. ₹199 each.</p>
<div class="cta"><a class="btn p" href="/{STD[0]['id']}.html">Make a save the date</a><a class="btn l" href="/guides/save-the-date-wording.html">Save the date wording</a></div>
<p class="mean">Jump to: {jump}</p>
{groups}
<h2>Questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in STD_FAQ)}
<p>Ready for the full invitation too? See the <a href="/templates/">animated wedding invitation templates</a>.</p>"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'ItemList', 'name': 'Save the date cards', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}/{t["id"]}.html', 'name': f'{t["name"]} save the date card'} for i, t in enumerate(STD)]},
          {'@context': 'https://schema.org', '@type': 'Product', 'name': 'Animated digital save the date card', 'description': 'Animated save the date cards for Muslim weddings, shared as a link on WhatsApp.',
           'image': SITE + '/' + STD[0]['thumb'], 'brand': {'@type': 'Brand', 'name': BRAND}, 'category': 'Digital save the date',
           'offers': {'@type': 'AggregateOffer', 'lowPrice': '199', 'highPrice': '199', 'priceCurrency': 'INR', 'offerCount': str(len(STD)), 'availability': 'https://schema.org/InStock'}},
          {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in STD_FAQ]}]
    return page('/save-the-date/', f'Save the Date Cards · {len(STD)} Animated Digital Save the Dates for Muslim Weddings | {BRAND}',
                f'{len(STD)} animated digital save the date cards for your Nikah or Walima: floral, gold foil, marble, Mughal and minimal designs with your names, date, Hijri date, venue and song. Share on WhatsApp. ₹199.',
                body, ld, [('Home', '/'), ('Save the date cards', '/save-the-date/')], image='/' + STD[0]['thumb'])


HUB_FAQ = [
    ('What is an online wedding invitation?', 'An invitation your guests open from a link instead of a printed card or a video. It plays an animated invitation with your names, date, venue and song, and keeps the map and Add to calendar one tap away.'),
    ('How do we send it?', 'You get your own address, such as zayd-amira.inshallahinvites.com, to send on WhatsApp, email or Instagram. Guests need nothing installed.'),
    ('Which events can it be used for?', 'Nikah, Walima, reception, engagement, Mehndi, Haldi and other wedding functions. Change the invitation line and event name to suit.'),
    ('How much does it cost?', 'Every design is ₹199: the save the date cards, the ten 2D invitations, The Letter, Typewriter, Boarding Pass and the 3D Café. Each link is live for 30 days.'),
    ('Can we see it before we pay?', 'Yes. Watch every sample, design yours with a live preview, and pay only when you are happy with it.'),
]


def hub():
    tcards = ''.join(f'<a href="/templates/{t["file"]}.html"><img src="{t["thumb"]}" alt="{E(t["name"])} animated wedding invitation" loading="lazy" width="640" height="480"><span>{E(t["name"])}</span><small>₹{t["price"]}</small></a>' for t in TEMPLATES)
    scards = ''.join(std_card(t) for t in STD[:12])
    body = f"""<h1>Online wedding invitations and e-invites</h1>
<p class="lead">Animated digital wedding invitation cards for Muslim weddings: your Nikah, Walima or reception invitation with Bismillah, your names and your parents' names, the date, time and venue, a Quran verse and your song, sent as your own link on WhatsApp. Plus {len(STD)} save the date cards to announce the date first.</p>
<div class="cta"><a class="btn p" href="/templates/">See the invitations</a><a class="btn l" href="/save-the-date/">See the save the dates</a></div>
<h2>Animated wedding invitation templates</h2><div class="grid">{tcards}</div>
<h2>Save the date cards</h2><p>Send these first, months before the wedding. Every design is ₹199.</p><div class="grid">{scards}</div>
<p><a href="/save-the-date/">See all {len(STD)} save the date cards</a></p>
<h2>Invitations for every function</h2>
<ul><li><b>Nikah invitation</b>: Bismillah, the invitation line, both families and Quran 30:21. See <a href="/guides/nikah-invitation-wording.html">Nikah invitation wording</a>.</li>
<li><b>Walima invitation</b>: the dinner after the Nikah, hosted by the groom's family. See <a href="/guides/walima-invitation-wording.html">Walima invitation wording</a>.</li>
<li><b>Save the date</b>: the date, the place and a short blessing. See <a href="/guides/save-the-date-wording.html">save the date wording</a>.</li>
<li><b>Engagement, Mehndi, Haldi and reception</b>: change the event name and the invitation line in the designer.</li>
<li><b>Other occasions</b>: Aqiqah, birthdays, housewarmings, school days, conferences and more. See <a href="/invitations/">all occasions</a>.</li></ul>
<h2>Why a link and not a video or PDF</h2><p>A link opens instantly, plays your song, looks sharp on every phone, and keeps directions and Add to calendar one tap away. Guests never fill their phone with a large file, and you can share it in every family group at once. See <a href="/guides/digital-wedding-invitation-whatsapp.html">how to send it on WhatsApp</a>.</p>
<h2>How it works</h2><ol><li>Pick an invitation or save the date and add your details. The preview updates as you type.</li><li>Add your song and choose your address, for example <i>yournames.inshallahinvites.com</i>.</li><li>Pay and your invitation is live in about two minutes.</li></ol>
<h2>Questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in HUB_FAQ)}"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in HUB_FAQ]},
          {'@context': 'https://schema.org', '@type': 'Product', 'name': 'Online wedding invitation', 'description': 'Animated digital wedding invitations and save the date cards for Muslim weddings, shared as a link.',
           'image': SITE + '/assets/share.jpg', 'brand': {'@type': 'Brand', 'name': BRAND}, 'category': 'Digital wedding invitation',
           'offers': {'@type': 'AggregateOffer', 'lowPrice': '199', 'highPrice': str(max(t['price'] for t in TEMPLATES)), 'priceCurrency': 'INR', 'offerCount': str(len(TEMPLATES) + len(STD)), 'availability': 'https://schema.org/InStock'}}]
    return page('/wedding-invitations/', f'Online Wedding Invitations · Digital Wedding Invitation Cards & E-Invites for Nikah | {BRAND}',
                f'Animated online wedding invitations and e-invite cards for Muslim weddings: Nikah, Walima and reception invitations and {len(STD)} save the date cards with your names, venue and song, shared on WhatsApp. ₹199.',
                body, ld, [('Home', '/'), ('Wedding invitations', '/wedding-invitations/')])


# ---------------------------------------------------------------- one page per occasion (from occasions.js)
def load_occ():
    o = json.loads(subprocess.run(['node', '-e', "global.window={};require('./occasions.js');console.log(JSON.stringify({list:window.OCCASIONS,groups:window.OCC_GROUPS,verses:window.OCC_VERSES,couple:window.OCC_COUPLE_ONLY}))"],
                                  cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    return o


OCCD = load_occ()
OCCS, OCC_GROUPS, OCC_VERSES, OCC_COUPLE = OCCD['list'], OCCD['groups'], OCCD['verses'], OCCD['couple']
GROUP_NAME = dict(OCC_GROUPS)
occ_price = lambda o: 499 if o.get('tier') == 'biz' else 199
occ_fits = lambda o, tid: o['who'] == 'two' or tid not in OCC_COUPLE
# names that read as common nouns are written in lower case inside sentences; Nikah, Aqiqah, Eid and the like keep their capitals
COMMON = set('wedding engagement anniversary birthday firstbirthday babyshower housewarming graduation retirement farewell welcomehome reunion annualday sportsday artsfest convocation prizeday sciencefair ptm alumni conference meetup hackathon workshop launch opening gala expo inauguration mosqueopening lecture charity culturalfest concert tournament naming cradle'.split())
low_of = lambda o: o['name'].lower() if o['id'] in COMMON else o['name']
tag_of = lambda o: (o.get('tagline') or '')[:1].lower() + (o.get('tagline') or '')[1:]


def occ_page(o):
    pr, n, low = occ_price(o), o['name'], low_of(o)
    url = f'/invitations/{o["id"]}/'
    v = OCC_VERSES.get(o['verse'])
    names = 'both names and both families' if o['who'] == 'two' else f'{o["p"][1].lower()}, {o["p"][3].lower()}'
    make = f'/letter.html?occ={o["id"]}'
    tcards = ''.join(f'<a href="{t["make"]}?occ={o["id"]}"><img src="{t["thumb"]}" alt="{E(t["name"])} {E(low)} invitation" loading="lazy" width="640" height="480"><span>{E(t["name"])}</span><small>₹{max(pr, t["price"])}</small></a>'
                     for t in TEMPLATES if occ_fits(o, t['id']))
    scards = ''.join((f'<a href="/{t["id"]}.html?occ={o["id"]}"><img src="/{t["thumb"]}" alt="{E(t["name"])} {E(low)} card" loading="lazy" width="640" height="480">'
                      f'<span>{E(t["name"])}</span><small>₹{pr}</small></a>') for t in [x for x in STD if occ_fits(o, x['id'])][:8])
    sample = f"{o['l2']} {o['d'][0]}" + (f" and {o['d2'][0]}" if o['who'] == 'two' else '')
    verse = ''
    if v:
        verse = (f'<h2>{E(v["label"])}</h2><p class="ar" lang="ar" dir="rtl" style="font:700 26px/1.9 Amiri,serif;text-align:center">{E(v["ayah"])}</p>'
                 f'<p style="text-align:center"><i>&ldquo;{E(v["ayahMeaning"])}&rdquo;</i><br><small>{E(v["ayahRef"])}</small></p>'
                 + (f'<p class="ar" lang="ar" dir="rtl" style="font:700 22px/1.9 Amiri,serif;text-align:center">{E(v["dua"])}</p><p style="text-align:center"><i>&ldquo;{E(v["duaMeaning"])}&rdquo;</i></p>' if v.get('dua') else '')
                 + ('<p>The verse and du&rsquo;a are optional: switch them off in the Wording step if you prefer.</p>' if not o.get('versesOff') else '<p>The verse is off by default for this occasion. Switch it on in the Wording step if you would like it.</p>'))
    elif o['verse'] == 'marriage':
        verse = '<h2>A verse on marriage</h2><p>Every design can carry Qur&rsquo;an 30:21 and the du&rsquo;a for the couple, <i>Barakallahu lakuma</i>, in Arabic with its meaning.</p>'
    faq = [
        (f'How much is a {low} invitation?', f'₹{pr} for one invitation, live for 30 days, in any design. In the UAE and other countries you pay in your own currency.'),
        ('How do guests open it?', 'You get your own link, for example yourname.inshallahinvites.com. Send it on WhatsApp, by email or on Instagram. It opens in any phone browser, with directions and Add to calendar one tap away.'),
        ('Can I change the wording?', 'Yes. Every line is yours to edit: the opening line, the invitation line, the event name, the closing words and the final golden words.'),
        ('Can I add a song?', 'Yes. Upload any song and choose where it starts. It plays when guests open the invitation.'),
        ('Can I see it before I pay?', 'Yes. The preview updates as you type, and you pay only when you are happy with it.'),
    ]
    rel = ''.join(f'<li><a href="/invitations/{x["id"]}/">{E(x["name"])} invitations</a></li>' for x in OCCS if x['group'] == o['group'] and x['id'] != o['id'])
    body = f"""<h1>{E(n)} invitations</h1>
<p class="lead">Animated online {E(low)} invitations: {E(tag_of(o) or low)}. Add {E(names)}, the date, time and venue{', a Qur&rsquo;an verse' if (v and not o.get('versesOff')) or o['verse'] == 'marriage' else ''} and your song, then share your own link on WhatsApp.</p>
<div class="cta"><a class="btn p" href="{make}">Make your {E(low)} invitation · ₹{pr}</a><a class="btn l" href="/?occ={o['id']}#templates">See every design</a></div>
<h2>Wording to start from</h2><p>The designer fills these in for a {E(low)}. Change any line.</p>
{wcard('Opening line', o['l1'])}{wcard('Invitation line', sample)}{wcard('Closing words', o['closing'])}
<p>Event names you can pick: {E(', '.join(o['labels']))}.</p>
{verse}
<h2>Animated {E(low)} invitations</h2><div class="grid">{tcards}</div>
<h2>Save the date cards</h2><p>A suite of printed-looking cards for your {E(low)}, from the first card to the last.</p><div class="grid">{scards}</div>
<h2>How it works</h2><ol><li>Pick a design. The {E(low)} wording is filled in for you.</li><li>Add {E(names)}, the date, time and venue. The preview updates as you type.</li><li>Choose your address and pay ₹{pr}. Your invitation is live in about two minutes.</li></ol>
<h2>Questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in faq)}
<h2>More {E(GROUP_NAME.get(o['group'], '').lower())}</h2><ul>{rel}</ul>
<p><a href="/invitations/">All occasions</a></p>"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'Product', 'name': f'{n} invitation', 'description': f'Animated online {low} invitation shared as a link.',
                'image': SITE + '/assets/share.jpg', 'brand': {'@type': 'Brand', 'name': BRAND}, 'category': 'Digital invitation',
                'offers': {'@type': 'Offer', 'price': str(pr), 'priceCurrency': 'INR', 'availability': 'https://schema.org/InStock', 'url': SITE + make}},
          {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq]}]
    return page(url, f'{n} Invitation · Animated Online {n} Invitation Card | {BRAND}',
                f'Animated online {low} invitation: {tag_of(o)}. Your wording, date, venue and song, shared as a link on WhatsApp. ₹{pr}.',
                body, ld, [('Home', '/'), ('All occasions', '/invitations/'), (n, url)], extra_js=COPY_JS)


def occ_index():
    secs = ''.join(f'<h2>{E(gn)}</h2><div class="grid">' + ''.join(
        f'<a href="/invitations/{o["id"]}/"><span>{E(o["name"])}</span><small>{E(o.get("tagline", ""))} · ₹{occ_price(o)}</small></a>' for o in OCCS if o['group'] == g) + '</div>'
        for g, gn in OCC_GROUPS)
    body = f"""<h1>Animated invitations for every occasion</h1>
<p class="lead">Weddings, Aqiqah, birthdays, housewarmings, school days, conferences and community events: {len(OCCS)} occasions, each with its own wording, name fields and verse, in the same animated designs. Share your own link on WhatsApp.</p>
<div class="cta"><a class="btn p" href="/">Start designing</a></div>
{secs}
<h2>How it works</h2><ol><li>Choose the occasion and a design. The wording is filled in for you.</li><li>Add the names, the date, time and venue, and your song.</li><li>Choose your address and pay. Your invitation is live in about two minutes.</li></ol>"""
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': f'{SITE}/invitations/{o["id"]}/', 'name': f'{o["name"]} invitations'} for i, o in enumerate(OCCS)]}]
    return page('/invitations/', f'Online Invitations for Every Occasion · Aqiqah, Birthday, Housewarming, Events | {BRAND}',
                f'Animated online invitations for {len(OCCS)} occasions: Nikah, Aqiqah, birthday, housewarming, school events, conferences and more. Shared as a link on WhatsApp.',
                body, ld, [('Home', '/'), ('All occasions', '/invitations/')])


# ---------------------------------------------------------------- guides
def wcard(label, text):
    return f'<div class="card"><div class="lbl">{E(label)}</div><div class="wording">{E(text)}</div><button class="copy" type="button">Copy wording</button></div>'


def cta(text='Put your wording into an animated invitation'):
    return f'<div class="cta"><a class="btn p" href="/templates/">{E(text)}</a></div>'


GUIDES = []

GUIDES.append(dict(file='nikah-invitation-wording', name='Nikah invitation wording',
  title='Nikah Invitation Wording: 12 Islamic Wedding Invitation Examples to Copy',
  desc='Nikah invitation wording you can copy: formal, simple, from the parents, from the couple, with a Quran verse, and short WhatsApp versions. Plus what to include and in which order.',
  body=lambda: f"""<h1>Nikah invitation wording: examples you can copy</h1>
<p class="lead">The right words make an invitation feel personal and blessed. Below is the usual order of a Nikah invitation, then twelve ready-to-use wordings for every kind of family and occasion. Copy one, change the names, and you are done.</p>
<h2>What to include, in order</h2>
<ol><li><b>Bismillah</b>: "In the name of Allah, the Most Gracious, the Most Merciful", or the Arabic <bdi lang="ar" dir="rtl" style="white-space:nowrap;font-family:Amiri,serif;font-size:20px">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</bdi>.</li>
<li><b>A greeting</b>: Assalamu alaikum, or a line of welcome.</li>
<li><b>Who is inviting</b>: the parents, the families, or the couple themselves.</li>
<li><b>The invitation line</b>: "request the pleasure of your company at the Nikah of…"</li>
<li><b>The couple</b>: full names, often with "son of" and "daughter of" and the parents' names.</li>
<li><b>Date and time</b>: day, date and start time. Add the end time if there is a meal.</li>
<li><b>Venue</b>: name, area and city, ideally with a map link.</li>
<li><b>A closing</b>: a du'a, a Quran verse, or "Your presence and du'as will be our blessing."</li>
<li><b>RSVP</b> (optional): a name and a phone number.</li></ol>
<h2>Formal wordings</h2>
{wcard('Formal, from the parents', '''Bismillahir Rahmanir Raheem

Mr and Mrs Yusuf Rahman
request the honour of your presence
at the Nikah of their son

Zayd
with
Amira
daughter of Mr and Mrs Ibrahim Hassan

on Friday, 15 January 2027 at 4:00 PM
Al Noor Convention Centre, Calicut

Your presence and du'as will be our greatest blessing.''')}
{wcard('Formal, from both families', '''In the name of Allah, the Most Gracious, the Most Merciful

The families of Yusuf & Khadija and Ibrahim & Safiya
joyfully invite you to celebrate the Nikah of

Zayd & Amira

Friday, 15 January 2027 · 4:00 to 9:00 PM
Al Noor Convention Centre, Calicut

Dinner will follow, insha'Allah.''')}
{wcard('Traditional, with salaam', '''Assalamu alaikum wa rahmatullahi wa barakatuh

With the blessings of Allah, we invite you and your family
to the Nikah ceremony of our beloved children

Zayd, son of Yusuf & Khadija
and
Amira, daughter of Ibrahim & Safiya

Friday, 15 January 2027, after Asr
Al Noor Convention Centre, Calicut''')}
<h2>From the couple</h2>
{wcard('Warm, from the couple', '''Bismillah

Alhamdulillah, we are getting married!
We would love you to be with us as we begin our new life together.

Zayd & Amira
Friday, 15 January 2027 · 4:00 PM
Al Noor Convention Centre, Calicut

Please keep us in your du'as.''')}
{wcard('Modern and simple', '''Two hearts, one Nikah.

Zayd & Amira
invite you to celebrate their wedding

15 · 01 · 2027
4:00 PM onwards
Al Noor Convention Centre, Calicut''')}
<h2>With a Quran verse</h2>
{wcard('With Surah Ar-Rum 30:21', '''"Among His signs is that He made spouses for you from among yourselves, so that you find peace in them, and He put love and mercy between you." (Qur'an 30:21, meaning)

We invite you to the Nikah of
Zayd & Amira

Friday, 15 January 2027 · 4:00 PM
Al Noor Convention Centre, Calicut''')}
{wcard('With Surah An-Naba 78:8', '''"And We created you in pairs." (Qur'an 78:8, meaning)

By the grace of Allah, Zayd & Amira
are to be joined in Nikah.
Join us on Friday, 15 January 2027 at 4:00 PM
Al Noor Convention Centre, Calicut''')}
<p>More verses and du'as, with the Arabic and transliteration, are in <a href="/guides/islamic-wedding-quotes-and-duas.html">Quran verses and du'as for wedding invitations</a>.</p>
<h2>Short wordings for WhatsApp</h2>
{wcard('Short WhatsApp message', '''Assalamu alaikum! 🌙
Alhamdulillah, Zayd & Amira's Nikah is on Friday, 15 January 2027 at 4 PM, Al Noor Convention Centre, Calicut.
Your presence and du'as mean the world to us. Here is our invitation: [your link]''')}
{wcard('Reminder, a day before', '''Assalamu alaikum, a gentle reminder: Zayd & Amira's Nikah is tomorrow, insha'Allah, at 4 PM at Al Noor Convention Centre. Directions: [your link]''')}
{wcard('For friends', '''It's happening! 🎉 Zayd & Amira are getting married, Friday 15 January 2027, 4 PM, Calicut. Be there and bring your du'as! [your link]''')}
<h2>For a small Nikah at home or in the masjid</h2>
{wcard('Intimate Nikah', '''Bismillah

In a simple ceremony, with the blessings of Allah,
Zayd and Amira will be joined in Nikah.

We would be honoured by your presence
at Masjid Al Huda, Calicut
on Friday, 15 January 2027, after Jumu'ah.''')}
{wcard('Nikah and Walima together', '''The families of Zayd and Amira invite you
to the Nikah at 4:00 PM, followed by the Walima dinner at 7:30 PM

Friday, 15 January 2027
Al Noor Convention Centre, Calicut''')}
<h2>Tips for good wording</h2>
<ul><li>Write the date with the day of the week: guests remember "Friday" better than a number.</li><li>Say "after Asr" or "after Jumu'ah" only if everyone knows the local prayer times; otherwise give the clock time.</li><li>Keep names consistent with how guests know the couple.</li><li>If men and women are seated separately, or there is a dress code, add one short line.</li><li>Always include a map link for the venue. Our animated invitations add a directions button automatically.</li></ul>
{cta()}"""))

GUIDES.append(dict(file='walima-invitation-wording', name='Walima invitation wording',
  title='Walima Invitation Wording: Examples for a Walima Dinner Invitation',
  desc='Walima invitation wording you can copy, from formal family invitations to short WhatsApp messages, plus what a Walima is and what to include.',
  body=lambda: f"""<h1>Walima invitation wording</h1>
<p class="lead">The Walima is the wedding feast given by the groom's family after the Nikah, a Sunnah celebration of the marriage with family, friends and neighbours. Here is how to word the invitation, with examples to copy.</p>
<h2>What to include</h2>
<ul><li>Bismillah, or a short blessing.</li><li>The host: usually the groom's parents or family.</li><li>The couple's names.</li><li>"Walima dinner" or "Walima reception", with the date, time and venue.</li><li>An optional line for du'as, RSVP or dress code.</li></ul>
<h2>Examples</h2>
{wcard('Formal, from the groom\'s parents', '''Bismillahir Rahmanir Raheem

Mr and Mrs Yusuf Rahman
cordially invite you to the Walima dinner
of their son Zayd with Amira

Sunday, 17 January 2027 · 7:30 PM
Al Noor Convention Centre, Calicut

Your presence will be our honour.''')}
{wcard('Both families', '''Alhamdulillah, with joy in our hearts we invite you to celebrate the Walima of

Zayd & Amira

Sunday, 17 January 2027, from 7:00 PM
Al Noor Convention Centre, Calicut''')}
{wcard('Simple and warm', '''Join us for dinner as we celebrate the marriage of Zayd & Amira.
Walima · Sunday, 17 January 2027 · 7:30 PM
Al Noor Convention Centre, Calicut
Please remember the couple in your du'as.''')}
{wcard('Short WhatsApp message', '''Assalamu alaikum! You are warmly invited to Zayd & Amira's Walima dinner on Sunday, 17 January 2027 at 7:30 PM, Al Noor Convention Centre, Calicut. Invitation and directions: [your link]''')}
{wcard('Walima with a Sunnah reminder', '''The Prophet ﷺ said to Abdur-Rahman ibn Awf on his marriage: "Give a Walima, even if with one sheep." (Sahih al-Bukhari)

Following this Sunnah, we invite you to the Walima of Zayd & Amira
Sunday, 17 January 2027 · 7:30 PM · Al Noor Convention Centre, Calicut''')}
<h2>When to send it</h2><p>Send Walima invitations three to four weeks before, together with the Nikah invitation if both are close together, and a short reminder the day before.</p>
<p>Also see: <a href="/guides/nikah-invitation-wording.html">Nikah invitation wording</a> · <a href="/guides/digital-wedding-invitation-whatsapp.html">how to send a digital invitation on WhatsApp</a>.</p>
{cta()}"""))

DUAS = [
    ('Qur\'an 30:21 (Surah Ar-Rum)', 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
     'Wa min ayatihi an khalaqa lakum min anfusikum azwajan litaskunu ilayha wa ja\'ala baynakum mawaddatan wa rahmah',
     'Among His signs is that He made spouses for you from among yourselves so that you find peace in them, and He put love and mercy between you.'),
    ('Qur\'an 78:8 (Surah An-Naba)', 'وَخَلَقْنَاكُمْ أَزْوَاجًا', 'Wa khalaqnakum azwaja', 'And We created you in pairs.'),
    ('Qur\'an 51:49 (Surah Adh-Dhariyat)', 'وَمِن كُلِّ شَيْءٍ خَلَقْنَا زَوْجَيْنِ', 'Wa min kulli shay\'in khalaqna zawjayn', 'And of everything We created pairs.'),
    ('Qur\'an 2:187 (Surah Al-Baqarah)', 'هُنَّ لِبَاسٌ لَّكُمْ وَأَنتُمْ لِبَاسٌ لَّهُنَّ', 'Hunna libasun lakum wa antum libasun lahunn', 'They are a garment for you, and you are a garment for them.'),
    ('Qur\'an 25:74, a du\'a for the family', 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
     'Rabbana hab lana min azwajina wa dhurriyyatina qurrata a\'yunin waj\'alna lil-muttaqina imama',
     'Our Lord, grant us joy in our spouses and children, and make us an example for those who are mindful of You.'),
    ('The Prophet\'s ﷺ du\'a for a newly married couple (Abu Dawud, Tirmidhi)', 'بَارَكَ اللَّهُ لَكَ وَبَارَكَ عَلَيْكَ وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ',
     'Barakallahu laka wa baraka \'alayka wa jama\'a baynakuma fi khayr', 'May Allah bless you, shower His blessings upon you, and join you together in goodness.'),
]

GUIDES.append(dict(file='islamic-wedding-quotes-and-duas', name='Quran verses and du\'as for wedding invitations',
  title='Quran Verses and Duas for Wedding Invitations (Arabic, Transliteration, Meaning)',
  desc='The most loved Quran verses and du\'as for Muslim wedding invitations, with the Arabic, transliteration and meaning, ready to copy into your Nikah or Walima card.',
  body=lambda: f"""<h1>Quran verses and du'as for wedding invitations</h1>
<p class="lead">A verse or du'a gives an invitation its blessing. These are the ones Muslim families use most, each with the Arabic, a transliteration and its meaning in plain English.</p>
{''.join(f'<div class="card"><div class="lbl">{E(r)}</div><div class="ar" lang="ar">{a}</div><p class="tr">{E(t)}</p><p class="mean">Meaning: {E(m)}</p></div>' for r, a, t, m in DUAS)}
<h2>Bismillah</h2><div class="card"><div class="ar" lang="ar">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div><p class="tr">Bismillahir Rahmanir Raheem</p><p class="mean">Meaning: In the name of Allah, the Most Gracious, the Most Merciful.</p></div>
<h2>Where to put the verse</h2><ul><li><b>At the top</b>, just under the Bismillah, to set the tone.</li><li><b>At the end</b>, as a closing blessing after the venue.</li><li>Use one verse only: it reads with more weight than several.</li></ul>
<h2>Respecting the Arabic</h2><p>If you print an invitation with Quran verses, guests may throw it away afterwards. A digital invitation sent as a link avoids this, which is one reason many families now prefer it.</p>
<p>See these verses in full invitations: <a href="/guides/nikah-invitation-wording.html">Nikah invitation wording</a> · <a href="/guides/walima-invitation-wording.html">Walima invitation wording</a>.</p>
{cta('Add a verse to an animated invitation')}"""))

GUIDES.append(dict(file='digital-wedding-invitation-whatsapp', name='Digital wedding invitations on WhatsApp',
  title='How to Send a Digital Wedding Invitation on WhatsApp (Nikah e-invite Guide)',
  desc='How to make and send a digital Muslim wedding invitation on WhatsApp: when to send it, what message to write with the link, reminders, and etiquette for elders.',
  body=lambda: f"""<h1>How to send a digital wedding invitation on WhatsApp</h1>
<p class="lead">More and more families now send their Nikah and Walima invitations as a link: it reaches relatives abroad instantly, costs nothing to print, and guests always have the date, time and directions on their phone.</p>
<h2>Step by step</h2>
<ol><li><b>Make the invitation.</b> Choose a <a href="/templates/">template</a>, add your names, parents' names, date, time, venue and song, and pick your link, such as <i>zayd-amira.inshallahinvites.com</i>.</li>
<li><b>Check it on your own phone</b> first, with the sound on.</li>
<li><b>Send it personally.</b> A short message from you, then the link. For elders, a voice note or a call before the link is a kind touch.</li>
<li><b>Use broadcast lists for large groups</b>, not big group chats, so each guest receives it as a personal message.</li>
<li><b>Send a reminder</b> the day before with the time and directions.</li></ol>
<h2>When to send it</h2><ul><li>Save the date: two to three months before, for guests travelling from abroad.</li><li>The invitation: three to six weeks before.</li><li>A reminder: the day before.</li></ul>
<h2>Messages to send with the link</h2>
{wcard('To family', '''Assalamu alaikum! Alhamdulillah, we are delighted to invite you and your family to Zayd & Amira's Nikah on Friday, 15 January 2027 at 4 PM, Al Noor Convention Centre, Calicut. Please open our invitation: [your link]. Your presence and du'as mean so much to us.''')}
{wcard('To elders, respectfully', '''Assalamu alaikum, respected uncle. With your du'as, Zayd's Nikah with Amira will take place on Friday, 15 January 2027 at 4 PM at Al Noor Convention Centre, Calicut. We would be honoured by your presence. Our invitation: [your link]''')}
{wcard('To friends', '''Alhamdulillah, it's official! Zayd & Amira, Friday 15 January 2027, 4 PM, Calicut. Here's our invitation, sound on 🔊 [your link]''')}
<h2>Etiquette</h2><ul><li>Never send only a link with no message: always greet the person first.</li><li>For close elders, call or visit as well; the link is a convenience, not a replacement.</li><li>Keep the link the same everywhere so guests can find it again.</li><li>Put the venue's map link in the invitation so nobody has to ask for directions.</li></ul>
<h2>Why a link instead of a video or PDF?</h2><p>A link opens instantly without filling guests' phones, plays your song, keeps the directions one tap away, and looks sharp on every screen.</p>
{cta('Make my WhatsApp invitation')}"""))


GUIDES.append(dict(file='save-the-date-wording', name='Save the date wording',
  title='Save the Date Wording for Muslim Weddings: Examples for Nikah and Walima',
  desc='Save the date wording examples for a Muslim wedding: Islamic, formal, short and WhatsApp messages for your Nikah or Walima, with Bismillah and du\'a lines you can copy.',
  body=lambda: f"""<h1>Save the date wording for Muslim weddings</h1>
<p class="lead">A save the date only needs four things: your names, the date, the town and a promise that the invitation will follow. Here are examples to copy, from formal to short.</p>
<h2>Islamic and formal</h2>
{wcard('With Bismillah', '''Bismillahir Rahmanir Raheem
With the blessings of Allah and our families
Zayd & Amira
are getting married
Friday, 15 January 2027 · Calicut
Please save the date. Invitation to follow, Inshallah.''')}
{wcard("With a du'a", '''Alhamdulillah, by the will of Allah
Zayd Yusuf & Amira Ibrahim
will be joined in Nikah
on Friday, 15 January 2027
Al Noor Convention Centre, Calicut
Keep us in your du'as. Formal invitation to follow.''')}
{wcard('From the parents', '''Yusuf & Khadija and Ibrahim & Safiya
joyfully ask you to save the date
for the Nikah of their children
Zayd & Amira
Friday, 15 January 2027 · Calicut''')}
<h2>Short and modern</h2>
{wcard('Short', '''Save the date
Zayd & Amira
15 · 01 · 2027
Calicut, Kerala
Invitation to follow, Inshallah''')}
{wcard('For the Walima', '''Save the date for the Walima of
Zayd & Amira
Sunday, 17 January 2027 · Calicut
Details to follow, Inshallah''')}
<h2>Message to send with the link on WhatsApp</h2>
{wcard('To family', '''Assalamu alaikum! Alhamdulillah, Zayd & Amira's Nikah is on Friday 15 January 2027 in Calicut. Please save the date: here is our save the date, sound on [your link]. Keep us in your du'as.''')}
{wcard('To friends', '''Save the date! We're getting married on 15 January 2027 in Calicut, Inshallah. Open this with sound on [your link]''')}
<h2>Tips</h2><ul><li>Send it three to six months before the Nikah, or earlier if guests travel from abroad.</li><li>Keep it short: the full invitation will carry the times, the venue's map and the programme.</li><li>Add the Hijri date if your families use it. Our save the date cards add it for you.</li><li>Use the same names and spelling you will use on the invitation.</li></ul>
<div class="cta"><a class="btn p" href="/save-the-date/">See the save the date cards</a></div>"""))


def guide_page(g):
    ld = [ORG, {'@context': 'https://schema.org', '@type': 'Article', 'headline': g['title'], 'description': g['desc'], 'datePublished': '2026-11-29', 'dateModified': TODAY,
                'author': {'@type': 'Organization', 'name': BRAND}, 'publisher': {'@type': 'Organization', 'name': BRAND, 'logo': {'@type': 'ImageObject', 'url': SITE + '/assets/icon-180.png'}},
                'mainEntityOfPage': f'{SITE}/guides/{g["file"]}.html', 'image': SITE + '/assets/share.jpg'}]
    return page(f'/guides/{g["file"]}.html', g['title'], g['desc'], g['body'](), ld, [('Home', '/'), ('Guides', '/guides/'), (g['name'], f'/guides/{g["file"]}.html')], extra_js=COPY_JS)


def guides_index():
    items = ''.join(f'<div class="card"><h3 style="margin-top:0"><a href="/guides/{g["file"]}.html">{E(g["name"])}</a></h3><p style="margin:0" class="mean">{E(g["desc"])}</p></div>' for g in GUIDES)
    body = f"""<h1>Muslim wedding invitation guides</h1>
<p class="lead">What to write, which verses to use, and how to send your invitation, with examples you can copy.</p>{items}{cta('See the invitation templates')}"""
    return page('/guides/', 'Muslim Wedding Invitation Wording Guides · Nikah, Walima, Duas | Inshallah Invites',
                'Free guides for Muslim wedding invitations: Nikah and Walima invitation wording, Quran verses and du\'as, and how to send a digital invitation on WhatsApp.',
                body, [ORG], [('Home', '/'), ('Guides', '/guides/')])


def main():
    (ROOT / 'templates').mkdir(exist_ok=True)
    (ROOT / 'guides').mkdir(exist_ok=True)
    (ROOT / 'save-the-date').mkdir(exist_ok=True)
    (ROOT / 'wedding-invitations').mkdir(exist_ok=True)
    out = {'templates/index.html': templates_index(), 'guides/index.html': guides_index(), 'save-the-date/index.html': std_index(), 'wedding-invitations/index.html': hub()}
    out['invitations/index.html'] = occ_index()
    for o in OCCS:
        (ROOT / 'invitations' / o['id']).mkdir(parents=True, exist_ok=True)
        out[f'invitations/{o["id"]}/index.html'] = occ_page(o)
    for t in TEMPLATES: out[f'templates/{t["file"]}.html'] = template_page(t)
    for g in GUIDES: out[f'guides/{g["file"]}.html'] = guide_page(g)
    for p, s in out.items(): (ROOT / p).write_text(s, encoding='utf-8')
    urls = [('/', '1.0', 'weekly'), ('/wedding-invitations/', '0.9', 'weekly'), ('/templates/', '0.9', 'weekly'), ('/save-the-date/', '0.9', 'weekly'), ('/guides/', '0.8', 'monthly')]
    urls += [('/invitations/', '0.9', 'weekly')] + [(f'/invitations/{o["id"]}/', '0.8', 'monthly') for o in OCCS]
    urls += [(f'/templates/{t["file"]}.html', '0.9', 'monthly') for t in TEMPLATES]
    urls += [(f'/guides/{g["file"]}.html', '0.8', 'monthly') for g in GUIDES]
    urls += [(t['make'], '0.7', 'monthly') for t in TEMPLATES]
    urls += [(f'/{t["id"]}.html', '0.6', 'monthly') for t in STD]
    urls += [(f'/{t["id"]}.html', '0.6', 'monthly') for t in load_x()]
    urls += [(f'/{p}.html', '0.3', 'yearly') for p in ['about', 'contact', 'pricing', 'terms', 'privacy', 'refunds', 'shipping']]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url><loc>{SITE}{u}</loc><lastmod>{TODAY}</lastmod><changefreq>{c}</changefreq><priority>{pr}</priority></url>\n' for u, pr, c in urls) + '</urlset>\n'
    (ROOT / 'sitemap.xml').write_text(sm, encoding='utf-8')
    print(f'{len(out)} pages and sitemap.xml with {len(urls)} addresses')


if __name__ == '__main__':
    main()
