"""Make the pictures for the card editor (make-your-own.html): the flowers, moon and clouds the templates draw, as
transparent images (assets/own/el/), and each template's scene without its card, as backgrounds (assets/own/bg/),
with small previews (assets/own/bg/t/). Run again after changing a scene: python3 tools/own_assets.py"""
import asyncio, base64, io, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from std_capture import serve, font_css, FONTDIR
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
BG = [('g', 22), ('m', 22), ('v', 22), ('n', 22), ('c', 22), ('j', 22), ('r', 26), ('w', 22), ('e', 26), ('h', 26),
      ('x-mihrab', 22), ('x-pearl-curtain', 22), ('x-emerald-ballroom', 22), ('x-date-palm-dusk', 22), ('x-cradle-moon', 22),
      ('x-lantern-glow', 22), ('x-henna', 22), ('x-kasavu', 22), ('x-mandap', 22), ('x-rosewindow', 22), ('x-stone-sand', 22),
      ('x-velvet-curtain-rise', 22), ('x-porcelain-tea-party', 22), ('x-seed-paper', 22), ('x-olive-cradle', 22), ('x-diya-constellation', 22),
      ('x-deco-noir', 22), ('x-snow-globe', 22), ('x-threshold-kolam', 22), ('x-long-table-linen', 22)]
async def main():
    from playwright.async_api import async_playwright
    port = serve(); base = f'http://127.0.0.1:{port}'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def page(w, h, s):
            pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=s)
            async def route(r):
                u = r.request.url
                if 'fonts.googleapis.com' in u: await r.fulfill(status=200, content_type='text/css', body=font_css(u, base))
                elif '/__f/' in u:
                    name, rest = u.split('/__f/')[1].split('/', 1); await r.fulfill(path=f'{FONTDIR}/node_modules/@fontsource/{name}/{rest}')
                elif '127.0.0.1' not in u: await r.abort()
                else: await r.continue_()
            await pg.route('**/*', route); return pg
        # the drawn elements
        pg = await page(1200, 900, 3)
        await pg.goto(f'{base}/g/index.html#capture'); await pg.wait_for_timeout(2500)
        data = await pg.evaluate('''(()=>{const o={},B=__spr.botanicals();for(const k of ['rose','ranun','anem','euca','jas','leaf','pet'])o[k]=B[k].toDataURL();
          const m=__spr.moonImg(70);o.moon=(m.c||m.cv||m.canvas||m).toDataURL?(m.c||m.cv||m.canvas||m).toDataURL():'';
          const C=__spr.cloudSprites();C.forEach((c,i)=>o['cloud'+(i+1)]=(c.c||c).toDataURL());return o})()''')
        for k, v in data.items():
            if not v: print('skip', k); continue
            im = Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA'); bb = im.getbbox()
            if bb: im = im.crop(bb)
            im.save(f'{R}/assets/own/el/{k}.webp', quality=88, method=6); print(k, im.size)
        await pg.close()
        # the scenes, without their cards
        os.makedirs(f'{R}/assets/own/bg/t', exist_ok=True)
        for k, t in BG:
            pg = await page(1600, 1000, 1)
            url = f'{base}/x/index.html#{k},capture' if k.startswith('x-') else f'{base}/{k}/index.html#capture'
            await pg.goto(url); await pg.wait_for_timeout(3000)
            await pg.add_style_tag(content='#card,#ui,#top,#play,#hint,.btn{visibility:hidden!important;opacity:0!important}')
            await pg.evaluate(f'__cap.frame({t})'); await pg.wait_for_timeout(500)
            png = await pg.screenshot(); im = Image.open(io.BytesIO(png)).convert('RGB')
            im.save(f'{R}/assets/own/bg/{k}.webp', quality=78, method=6); im.resize((240, 150), Image.LANCZOS).save(f'{R}/assets/own/bg/t/{k}.webp', quality=78)
            print('bg', k); await pg.close()
        await b.close()
asyncio.run(main())
