#!/usr/bin/env python3
"""Make the one-template designer pages (letter.html, typewriter.html) from create.html.
Run this after you edit create.html:   python3 tools/build-pages.py"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'create.html'), encoding='utf-8').read()
PAGES = {'letter': ('The Letter', 'i/index.html'), 'typewriter': ('Typewriter', 't/index.html'), 'boarding': ('Boarding Pass', 'b/index.html'), 'cafe': ('Café', 'k/index.html')}
for tid, (name, engine) in PAGES.items():
    s = src.replace('<script src="site.js">', f"<script>window.LOCK_TEMPLATE='{tid}'</script><script src=\"site.js\">", 1)
    s = re.sub(r'<title>[^<]*</title>', f'<title>{name} · design your invitation</title>', s, count=1)
    s = s.replace('<iframe id="frame" src="i/index.html?builder=1#builder"', f'<iframe id="frame" src="{engine}?builder=1#builder"', 1)
    open(os.path.join(ROOT, f'{tid}.html'), 'w', encoding='utf-8').write('<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->\n' + s if not s.startswith('<!DOCTYPE') else s.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- made by tools/build-pages.py from create.html: edit create.html, then run it again -->', 1))
    print('made', f'{tid}.html')
