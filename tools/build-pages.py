#!/usr/bin/env python3
"""Make the one-template designer pages (letter.html, typewriter.html) from create.html.
Run this after you edit create.html:   python3 tools/build-pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'create.html'), encoding='utf-8').read()
PAGES = {'letter': ('The Letter', 'i/index.html'), 'typewriter': ('Typewriter', 't/index.html'), 'boarding': ('Boarding Pass', 'b/index.html'), 'cafe': ('Café', 'k/index.html'), 'garden': ('Swaying Garden', 'g/index.html'), 'moonlit': ('Moonlit Clouds', 'm/index.html'), 'ivory': ('Embossed Ivory', 'v/index.html'), 'minimal': ('Minimal Type', 'n/index.html'), 'calligraphy': ("Calligrapher's Desk", 'c/index.html'), 'jaali': ('Jaali Light', 'j/index.html'), 'jasmine': ('Night Jasmine', 'r/index.html'), 'velvet': ('Velvet & Wax', 'w/index.html'), 'ebru': ('Ebru Marbling', 'e/index.html'), 'sheesh': ('Sheesh Mahal', 'h/index.html')}
PRICE = {'cafe': 299, 'garden': 49, 'moonlit': 49, 'ivory': 49, 'minimal': 49, 'calligraphy': 49, 'jaali': 49, 'jasmine': 49, 'velvet': 49, 'ebru': 49, 'sheesh': 49}
DESC = {'letter': 'an envelope with a wax seal, cards, calendar, clock and venue', 'typewriter': 'typed on vintage paper with a wall calendar, clock and venue', 'boarding': 'boarding passes and an airport departures board', 'cafe': 'a 3D coffee house with your names on two cups', 'garden': 'illustrated flowers swaying round an arch', 'moonlit': 'clouds parting to a crescent moon', 'ivory': 'a raised Islamic pattern on ivory paper with gold foil', 'minimal': 'clean, modern typography', 'calligraphy': 'a reed pen writing every line on burnished paper', 'jaali': 'sunlight through a carved marble screen on an ivory arch', 'jasmine': 'jasmine opening through a midnight sky', 'velvet': 'a velvet folio, wax seal and gold foil', 'ebru': 'Ottoman marbling made as it plays', 'sheesh': 'a mirror-mosaic hall lit by one candle'}
for tid, (name, engine) in PAGES.items():
    s = src.replace('<script src="site.js">', f"<script>window.LOCK_TEMPLATE='{tid}'</script><script src=\"site.js\">", 1)
    s = re.sub(r'<title>[^<]*</title>', f'<title>Make your {name} Nikah invitation online · Inshallah Invites</title>'
               f'\n<meta name="description" content="Design your own animated {name} Muslim wedding invitation: {DESC[tid]}. Add names, date, venue and song, then share your link on WhatsApp. ₹{PRICE.get(tid, 199)}.">'
               f'\n<link rel="canonical" href="https://inshallahinvites.com/{tid}.html">', s, count=1)
    s = s.replace('<iframe id="frame" src="i/index.html?builder=1#builder"', f'<iframe id="frame" src="{engine}?builder=1#builder"', 1)
    open(os.path.join(ROOT, f'{tid}.html'), 'w', encoding='utf-8').write('<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->\n' + s if not s.startswith('<!DOCTYPE') else s.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->', 1))
    print('made', f'{tid}.html')
