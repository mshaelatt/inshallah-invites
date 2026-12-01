"""Pictures of Save the Date designs, with the real fonts (installed locally from npm, since the shell cannot reach Google Fonts).

  python3 tools/std_capture.py thumbs std-a,std-b        -> assets/std/<id>.webp (the finished cover, 640x480)
  python3 tools/std_capture.py sheet  std-a,std-b out.jpg [390x844] -> one row per design: cards 1-6, the cover and the suite

Needs python playwright and Chrome (/usr/bin/google-chrome) or Playwright's Chromium. Serves the site itself.
"""
import asyncio, glob, http.server, os, re, socketserver, subprocess, sys, threading
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTDIR = '/tmp/stdfonts'
PKGS = ['alex-brush', 'bodoni-moda', 'cinzel', 'cinzel-decorative', 'cormorant-garamond', 'italiana', 'montserrat', 'pinyon-script',
        'playfair-display', 'syne', 'inter', 'amiri', 'aref-ruqaa', 'reem-kufi', 'noto-naskh-arabic']


def fonts(extra=()):
    """Install the fonts the designs use (and any extra fontsource names) once, into /tmp/stdfonts."""
    want = [p for p in list(PKGS) + list(extra) if not os.path.isdir(f'{FONTDIR}/node_modules/@fontsource/{p}')]
    if want:
        os.makedirs(FONTDIR, exist_ok=True)
        if not os.path.exists(f'{FONTDIR}/package.json'):
            subprocess.run(['npm', 'init', '-y'], cwd=FONTDIR, capture_output=True)
        subprocess.run(['npm', 'i', '--silent'] + [f'@fontsource/{p}' for p in want], cwd=FONTDIR, capture_output=True)


def font_css(url, base):
    """Answer a Google Fonts request with the local fontsource files for the same families."""
    css = ''
    for fam in re.findall(r'family=([^:&]+)', url):
        name = fam.replace('+', '-').lower()
        d = f'{FONTDIR}/node_modules/@fontsource/{name}'
        if not os.path.isdir(d):
            fonts([name])
        for f in sorted(glob.glob(f'{d}/*.css')):
            if re.search(r'/(\d+(-italic)?|index)\.css$', f):
                css += open(f).read().replace('./files/', f'{base}/__f/{name}/files/')
    return css


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    os.chdir(ROOT)
    httpd = socketserver.TCPServer(('127.0.0.1', 0), Q)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


async def shots(ids, size, keys, out):
    from playwright.async_api import async_playwright
    port = serve()
    base = f'http://127.0.0.1:{port}'
    errs = []
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe) if exe else await p.chromium.launch()
        pg = await b.new_page(viewport={'width': size[0], 'height': size[1]})
        pg.on('pageerror', lambda e: errs.append(str(e)))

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
        res = {}
        for i in ids:
            await pg.goto(f'{base}/s/index.html?d={i}#capture')
            await pg.wait_for_function('window.__cap')
            await pg.evaluate('document.fonts.ready')
            await pg.evaluate("Promise.all([...document.querySelectorAll('#wrap img')].map(i=>i.decode().catch(()=>{})))")
            await pg.wait_for_timeout(1200)
            segs = await pg.evaluate('window.__cap.segs()')
            for s in segs:
                if s['k'] in keys:
                    t = s['a'] + s['n'] - .3
                    await pg.evaluate(f'window.__cap.frame({t})')
                    await pg.wait_for_timeout(600 if s['k'] == 'cover' else 250)
                    f = f'{out}/{i}_{s["k"]}.jpg'
                    await pg.screenshot(path=f, type='jpeg', quality=85)
                    res[(i, s['k'])] = f
        await b.close()
    return res, errs


def main():
    mode, ids = sys.argv[1], [x for x in sys.argv[2].split(',') if x]
    fonts()
    tmp = '/tmp/stdshots'
    os.makedirs(tmp, exist_ok=True)
    if mode == 'thumbs':
        res, errs = asyncio.run(shots(ids, (640, 480), ['cover'], tmp))
        os.makedirs(f'{ROOT}/assets/std', exist_ok=True)
        for (i, k), f in res.items():
            Image.open(f).save(f'{ROOT}/assets/std/{i}.webp', quality=84)
            print('thumbnail', f'assets/std/{i}.webp')
    else:
        keys = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'cover', 'suite']
        size = tuple(int(x) for x in sys.argv[4].split('x')) if len(sys.argv) > 4 else (1200, 900)
        res, errs = asyncio.run(shots(ids, size, keys, tmp))
        phone = size[0] < 600
        w, h = (150, 325) if phone else (210, 315)
        sheet = Image.new('RGB', (w * len(keys), h * len(ids)), 'white')
        for r, i in enumerate(ids):
            for c, k in enumerate(keys):
                if (i, k) in res:
                    im = Image.open(res[(i, k)])
                    sheet.paste((im if phone else im.crop((300, 0, 900, 900))).resize((w, h)), (c * w, r * h))
        sheet.save(sys.argv[3] if len(sys.argv) > 3 else '/tmp/std-sheet.jpg', quality=82)
        print('sheet', sys.argv[3] if len(sys.argv) > 3 else '/tmp/std-sheet.jpg')
    print('page errors:', errs or 'none')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
