"""Writes the four 2D invitation engines from tools/engine2d.html. Edit that file, then run: python3 tools/build-2d.py"""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
SRC = (R / 'tools/engine2d.html').read_text()
LOOKS = {'g': ('garden', 'garden', '#f6efe4'), 'm': ('moonlit', 'moonlit', '#2b2a4a'), 'v': ('ivory', 'ivory', '#f2ebdd'), 'n': ('minimal', 'minimal', '#f7f5f0')}
for d, (tpl, look, col) in LOOKS.items():
    (R / d).mkdir(exist_ok=True)
    (R / d / 'index.html').write_text(SRC.replace('__STYLE__', look).replace('__TPL__', tpl).replace('__THEMECOLOR__', col))
    print('wrote', d + '/index.html')
