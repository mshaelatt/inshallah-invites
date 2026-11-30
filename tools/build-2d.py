"""Writes the 2D invitation engines from tools/engine2d.html. Edit that file, then run: python3 tools/build-2d.py"""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
SRC = (R / 'tools/engine2d.html').read_text()
LOOKS = {'g': ('garden', 'garden', '#f6efe4'), 'm': ('moonlit', 'moonlit', '#2b2a4a'), 'v': ('ivory', 'ivory', '#f2ebdd'), 'n': ('minimal', 'minimal', '#f7f5f0'),
         'c': ('calligraphy', 'calligraphy', '#24170d'), 'j': ('jaali', 'jaali', '#e6d7bb'), 'r': ('jasmine', 'jasmine', '#0b1820'),
         'w': ('velvet', 'velvet', '#0f2a22'), 'e': ('ebru', 'ebru', '#15274d'), 'h': ('sheesh', 'sheesh', '#09080c')}
for d, (tpl, look, col) in LOOKS.items():
    (R / d).mkdir(exist_ok=True)
    (R / d / 'index.html').write_text(SRC.replace('__STYLE__', look).replace('__TPL__', tpl).replace('__THEMECOLOR__', col))
    print('wrote', d + '/index.html')
