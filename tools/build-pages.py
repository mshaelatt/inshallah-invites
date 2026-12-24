#!/usr/bin/env python3
"""Make the one-template designer pages (letter.html, typewriter.html) from create.html.
Run this after you edit create.html:   python3 tools/build-pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'create.html'), encoding='utf-8').read()
PAGES = {'letter': ('The Letter', 'i/index.html'), 'typewriter': ('Typewriter', 't/index.html'), 'boarding': ('Boarding Pass', 'b/index.html'), 'cafe': ('Café', 'k/index.html'), 'garden': ('Swaying Garden', 'g/index.html'), 'moonlit': ('Moonlit Clouds', 'm/index.html'), 'ivory': ('Embossed Ivory', 'v/index.html'), 'minimal': ('Minimal Type', 'n/index.html'), 'calligraphy': ("Calligrapher's Desk", 'c/index.html'), 'jaali': ('Jaali Light', 'j/index.html'), 'jasmine': ('Night Jasmine', 'r/index.html'), 'velvet': ('Velvet & Wax', 'w/index.html'), 'ebru': ('Ebru Marbling', 'e/index.html'), 'sheesh': ('Sheesh Mahal', 'h/index.html'), 'ivory-arch': ('Ivory Arch', 'a/index.html')}
PRICE = {'cafe': 199, 'garden': 199, 'moonlit': 199, 'ivory': 199, 'minimal': 199, 'calligraphy': 199, 'jaali': 199, 'jasmine': 199, 'velvet': 199, 'ebru': 199, 'sheesh': 199, 'ivory-arch': 299}
DESC = {'letter': 'an envelope with a wax seal, cards, calendar, clock and venue', 'typewriter': 'typed on vintage paper with a wall calendar, clock and venue', 'boarding': 'boarding passes and an airport departures board', 'cafe': 'a 3D coffee house with your names on two cups', 'garden': 'illustrated flowers swaying round an arch', 'moonlit': 'clouds parting to a crescent moon', 'ivory': 'a raised Islamic pattern on ivory paper with gold foil', 'minimal': 'clean, modern typography', 'calligraphy': 'a reed pen writing every line on burnished paper', 'jaali': 'sunlight through a carved marble screen on an ivory arch', 'jasmine': 'jasmine opening through a midnight sky', 'velvet': 'a velvet folio, wax seal and gold foil', 'ebru': 'Ottoman marbling made as it plays', 'sheesh': 'a mirror-mosaic hall lit by one candle', 'ivory-arch': 'a 3D velvet curtain opening onto the couple under a blooming ivory arch'}
# save the date cards: one engine (s/) with the design after #. The list comes from templates.js (ids std-...),
# and s/batches.js (which batch file holds which design) is written from the entries' "batch" field.
import json as _json, subprocess as _sp
_T = _json.loads(_sp.run(['node', '-e', "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"],
                         cwd=ROOT, capture_output=True, text=True, check=True).stdout)
STD = {t['id']: (t['name'], t['engine'], t['sub'][0].lower() + t['sub'][1:]) for t in _T if t['id'].startswith('std-')}
_REG = {t['id']: t['batch'] for t in _T if t['id'].startswith('std-') and t.get('batch')}
open(os.path.join(ROOT, 's', 'batches.js'), 'w', encoding='utf-8').write(
    '/* made by tools/build-pages.py from templates.js: which batch file in s/b/ holds each Save the Date design */\n'
    'window.STD_BATCH=' + _json.dumps(_REG, ensure_ascii=False, indent=0).replace('\n', '') + ';\n')
for k, (n, e, d) in STD.items():
    PAGES[k] = (n, e); DESC[k] = d; PRICE[k] = 199
# the x/ animated designs (ids x-...): one shared engine, the design after #, also listed in templates.js
for t in _T:
    if t['id'].startswith('x-'):
        PAGES[t['id']] = (t['name'], t['engine']); DESC[t['id']] = t['sub'][0].lower() + t['sub'][1:]; PRICE[t['id']] = t.get('price', 199)
# the Ivory Arch premium looks (ids arch-...): the a/ engine with the look after #, listed in templates.js
for t in _T:
    if t['id'].startswith('arch-'):
        PAGES[t['id']] = (t['name'], t['engine']); DESC[t['id']] = t['sub'][0].lower() + t['sub'][1:]; PRICE[t['id']] = t.get('price', 299)
# api/_tpl.js: the template list for the WhatsApp agent (the server cannot read templates.js, a browser file)
_A = [{'id': t['id'], 'name': t['name'], 'sub': t.get('sub', ''), 'engine': t.get('engine', ''), 'price': t.get('price', 199), 'tags': t.get('tags', [])} for t in _T if t.get('enabled', True) and not t.get('parent')]
open(os.path.join(ROOT, 'api', '_tpl.js'), 'w', encoding='utf-8').write(
    '// made by tools/build-pages.py from templates.js: the templates the WhatsApp agent offers\n'
    'export const TPL = ' + _json.dumps(_A, ensure_ascii=False) + ';\n')


def eng_url(e, q, h):
    """An engine address with a query added before its #design part."""
    p, _, hs = e.partition('#')
    return f"{p}?{q}#{','.join(x for x in (hs, h) if x)}"


for tid, (name, engine) in PAGES.items():
    std = tid.startswith('std-')
    s = src.replace('<script src="site.js">', f"<script>window.LOCK_TEMPLATE='{tid}'</script><script src=\"site.js\">", 1)
    # the preview starts loading this page's own template straight away (not another one first)
    s = s.replace('<iframe id="frame" src="about:blank"', f'<iframe id="frame" src="{eng_url(engine, "builder=1", "builder")}"', 1)
    xd = tid.startswith('x-')
    title = f'Make your {name} save the date card online' if std else f'Make your {name} animated invitation online' if xd else f'Make your {name} Nikah invitation online'
    lead = f'Design your own {name} save the date card' if std else f'Design your own animated {name} invitation' if xd else f'Design your own animated {name} Muslim wedding invitation'
    s = re.sub(r'<title>[^<]*</title>', f'<title>{title} · Inshallah Invites</title>'
               f'\n<meta name="description" content="{lead}: {DESC[tid]}. Add names, date, venue and song, then share your link on WhatsApp. ₹{PRICE.get(tid, 199)}.">'
               f'\n<link rel="canonical" href="https://inshallahinvites.com/{tid}.html">', s, count=1)
    s = s.replace('<iframe id="frame" src="i/index.html?builder=1#builder"', f'<iframe id="frame" src="{eng_url(engine, "builder=1", "builder")}"', 1)
    note = '<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->'
    open(os.path.join(ROOT, f'{tid}.html'), 'w', encoding='utf-8').write(note + '\n' + s if not s.startswith('<!DOCTYPE') else s.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + note, 1))
    print('made', f'{tid}.html')
