#!/usr/bin/env python3
"""Make the one-template designer pages (letter.html, typewriter.html) from create.html.
Run this after you edit create.html:   python3 tools/build-pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'create.html'), encoding='utf-8').read()
PAGES = {'letter': ('The Letter', 'i/index.html'), 'typewriter': ('Typewriter', 't/index.html'), 'boarding': ('Boarding Pass', 'b/index.html'), 'cafe': ('Café', 'k/index.html'), 'garden': ('Swaying Garden', 'g/index.html'), 'moonlit': ('Moonlit Clouds', 'm/index.html'), 'ivory': ('Embossed Ivory', 'v/index.html'), 'minimal': ('Minimal Type', 'n/index.html'), 'calligraphy': ("Calligrapher's Desk", 'c/index.html'), 'jaali': ('Jaali Light', 'j/index.html'), 'jasmine': ('Night Jasmine', 'r/index.html'), 'velvet': ('Velvet & Wax', 'w/index.html'), 'ebru': ('Ebru Marbling', 'e/index.html'), 'sheesh': ('Sheesh Mahal', 'h/index.html')}
PRICE = {'cafe': 299, 'garden': 49, 'moonlit': 49, 'ivory': 49, 'minimal': 49, 'calligraphy': 49, 'jaali': 49, 'jasmine': 49, 'velvet': 49, 'ebru': 49, 'sheesh': 49}
DESC = {'letter': 'an envelope with a wax seal, cards, calendar, clock and venue', 'typewriter': 'typed on vintage paper with a wall calendar, clock and venue', 'boarding': 'boarding passes and an airport departures board', 'cafe': 'a 3D coffee house with your names on two cups', 'garden': 'illustrated flowers swaying round an arch', 'moonlit': 'clouds parting to a crescent moon', 'ivory': 'a raised Islamic pattern on ivory paper with gold foil', 'minimal': 'clean, modern typography', 'calligraphy': 'a reed pen writing every line on burnished paper', 'jaali': 'sunlight through a carved marble screen on an ivory arch', 'jasmine': 'jasmine opening through a midnight sky', 'velvet': 'a velvet folio, wax seal and gold foil', 'ebru': 'Ottoman marbling made as it plays', 'sheesh': 'a mirror-mosaic hall lit by one candle'}
# save the date cards: one engine (s/) with the design after #
STD = {
    'std-cotton': ('Cotton Letterpress', 's/index.html#std-cotton', 'deep-impression letterpress on 600gsm cotton with a blind-debossed frame'),
    'std-arch': ('Gilded Arch', 's/index.html#std-arch', 'an arch die-cut in matte black with hot gold foil and a monogram'),
    'std-deckle': ('Deckle & Ribbon', 's/index.html#std-deckle', 'torn-edge handmade paper, a silk ribbon and a red wax seal with your initials'),
    'std-vellum': ('Vellum Veil', 's/index.html#std-vellum', 'olive branches on sage linen under a translucent vellum sheet held by a brass brad'),
    'std-emerald': ('Emerald Crest', 's/index.html#std-emerald', 'emerald velvet stock with a gold-foil frame and an interlaced initial crest'),
    'std-editorial': ('Editorial Issue', 's/index.html#std-editorial', 'a magazine-cover layout with oversized Bodoni date numerals on blush paper'),
    'std-terracotta': ('Terracotta Sun', 's/index.html#std-terracotta', 'a half-arch die-cut in clay-coloured stock with a blind-debossed sun'),
    'std-calendar': ('Midnight Calendar', 's/index.html#std-calendar', 'navy linen with chamfered corners and your day ringed in silver foil on a calendar'),
    'std-pill': ('Copper Monogram', 's/index.html#std-pill', 'a tall pill die-cut in ivory cotton with an oversized copper-foil monogram'),
    'std-mughal': ('Mughal Frame', 's/index.html#std-mughal', 'deckled cream paper in a gold-foil multi-foil Mughal arch with lattice corners'),
    'std-deboss': ('Blind Deboss', 's/index.html#std-deboss', 'tone-on-tone pressed lettering with no ink, and only the date printed'),
    'std-girih': ('Copper Girih', 's/index.html#std-girih', 'an Islamic girih star lattice in copper foil fading down black stock'),
    'std-ticket': ('Perforated Stub', 's/index.html#std-ticket', 'a notched, perforated ticket on sage linen with a tear-off date stub'),
    'std-wreath': ('Botanical Wreath', 's/index.html#std-wreath', 'a hand-painted leaf and blossom wreath on blush paper with your names inside'),
    'std-airmail': ('Airmail Postmark', 's/index.html#std-airmail', 'airmail stripes, a perforated stamp with your monogram and a dated postmark'),
}
for k, (n, e, d) in STD.items():
    PAGES[k] = (n, e); DESC[k] = d; PRICE[k] = 49


def eng_url(e, q, h):
    """An engine address with a query added before its #design part."""
    p, _, hs = e.partition('#')
    return f"{p}?{q}#{','.join(x for x in (hs, h) if x)}"


for tid, (name, engine) in PAGES.items():
    std = tid.startswith('std-')
    s = src.replace('<script src="site.js">', f"<script>window.LOCK_TEMPLATE='{tid}'</script><script src=\"site.js\">", 1)
    title = f'Make your {name} save the date card online' if std else f'Make your {name} Nikah invitation online'
    lead = f'Design your own {name} save the date card' if std else f'Design your own animated {name} Muslim wedding invitation'
    s = re.sub(r'<title>[^<]*</title>', f'<title>{title} · Inshallah Invites</title>'
               f'\n<meta name="description" content="{lead}: {DESC[tid]}. Add names, date, venue and song, then share your link on WhatsApp. ₹{PRICE.get(tid, 199)}.">'
               f'\n<link rel="canonical" href="https://inshallahinvites.com/{tid}.html">', s, count=1)
    s = s.replace('<iframe id="frame" src="i/index.html?builder=1#builder"', f'<iframe id="frame" src="{eng_url(engine, "builder=1", "builder")}"', 1)
    note = '<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->'
    open(os.path.join(ROOT, f'{tid}.html'), 'w', encoding='utf-8').write(note + '\n' + s if not s.startswith('<!DOCTYPE') else s.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + note, 1))
    print('made', f'{tid}.html')
