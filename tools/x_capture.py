#!/usr/bin/env python3
"""Pictures of the x/ animated designs, with the real fonts (served locally, as in std_capture.py).

  python3 tools/x_capture.py sheet x-mihrab,x-covenant /tmp/sheet.jpg [1280x800]   one row of moments per design
  python3 tools/x_capture.py thumbs x-mihrab,x-covenant                           assets/x/<id>.webp (640x480) for the homepage
  python3 tools/x_capture.py check x-mihrab,x-covenant                            engine and designer page, desktop and phone, scrolled through
Fails (exit 1) on any script error."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from std_capture import serve, font_css, FONTDIR, ROOT  # noqa: E402

MOMENTS = [.015, .17, .33, .52, .66, .8, .995]   # closed card, Bismillah, couple, date, venue, verse, ending
THUMB_AT = .36


async def run(ids, size, mode, out=None):
    from playwright.async_api import async_playwright
    from PIL import Image
    port = serve(); base = f'http://127.0.0.1:{port}'; errs = []; pics = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for xid in ids:
            pg = await b.new_page(viewport={'width': size[0], 'height': size[1]})
            pg.on('pageerror', lambda e, x=xid: errs.append(f'{x}: {e}'))

            async def route(r):
                u = r.request.url
                if 'fonts.googleapis.com' in u:
                    await r.fulfill(status=200, content_type='text/css', body=font_css(u, base))
                elif '/__f/' in u:
                    name, rest = u.split('/__f/')[1].split('/', 1)
                    await r.fulfill(path=f'{FONTDIR}/node_modules/@fontsource/{name}/{rest}')
                elif '127.0.0.1' not in u:
                    await r.abort()
                else:
                    await r.continue_()
            await pg.route('**/*', route)
            await pg.goto(f'{base}/x/index.html#{xid}')
            await pg.wait_for_timeout(2500)
            if mode != 'sheet':
                await pg.add_style_tag(content='#ui,#play,#hint,#top{display:none!important}')
            H = await pg.evaluate('document.documentElement.scrollHeight-innerHeight')
            shots = []
            for f in (MOMENTS if mode == 'sheet' else [THUMB_AT]):
                await pg.evaluate(f'scrollTo(0,{H * f})'); await pg.wait_for_timeout(1700)
                path = f'/tmp/xcap-{xid}-{len(shots)}.png'; await pg.screenshot(path=path); shots.append(path)
            pics[xid] = shots; await pg.close()
        await b.close()
    if mode == 'sheet':
        tw = 300; th = int(tw * size[1] / size[0]); o = Image.new('RGB', (tw * len(MOMENTS), th * len(ids)), 'white')
        for r, xid in enumerate(ids):
            for c, f in enumerate(pics[xid]):
                o.paste(Image.open(f).convert('RGB').resize((tw, th)), (c * tw, r * th))
        o.save(out, quality=85)
    else:
        os.makedirs(f'{ROOT}/assets/x', exist_ok=True)
        for xid, (f,) in pics.items():
            im = Image.open(f).convert('RGB'); w, h = im.size; cw = min(w, h * 4 // 3); x0 = (w - cw) // 2
            im.crop((x0, 0, x0 + cw, h)).resize((640, 480), Image.LANCZOS).save(f'{ROOT}/assets/x/{xid}.webp', quality=82)
    return errs


async def check(ids):
    from playwright.async_api import async_playwright
    port = serve(); base = f'http://127.0.0.1:{port}'; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h in ((1366, 850), (390, 844)):
            for u in [f'x/index.html#{i}' for i in ids] + [f'{i}.html' for i in ids]:
                ctx = await b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 500, has_touch=w < 500); pg = await ctx.new_page()
                pg.on('pageerror', lambda e, u=u, w=w: errs.append(f'{w} {u}: {e}'))
                await ctx.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
                await pg.goto(f'{base}/{u}'); await pg.wait_for_timeout(1500)
                for f in (.25, .5, .75, 1):
                    await pg.evaluate(f'scrollTo(0,document.documentElement.scrollHeight*{f})'); await pg.wait_for_timeout(300)
                await ctx.close()
        await b.close()
    return errs


if __name__ == '__main__':
    mode, ids = sys.argv[1], sys.argv[2].split(',')
    if mode == 'sheet':
        size = tuple(int(v) for v in (sys.argv[4] if len(sys.argv) > 4 else '1280x800').split('x'))
        e = asyncio.run(run(ids, size, 'sheet', sys.argv[3]))
    elif mode == 'check':
        e = asyncio.run(check(ids)); print(f'checked {len(ids)} designs, {len(e)} errors')
    else:
        e = asyncio.run(run(ids, (1200, 900), 'thumbs'))
    for x in e:
        print('ERROR', x)
    sys.exit(1 if e else 0)
