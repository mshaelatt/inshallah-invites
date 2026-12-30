"""The check before every push (see CLAUDE.md): opens the homepage, every template page, every engine and every Save the Date
design at a desktop width and a 390px phone width, and fails if any page has a script error.
Failed requests that are expected locally (the designer's web-address check, the demo song) are not errors.

  python3 tools/check_site.py
"""
import asyncio, http.server, json, os, socketserver, subprocess, sys, threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def pages():
    T = json.loads(subprocess.run(['node', '-e', "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"],
                                  cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    P = ['index.html', 'make-your-own.html', 'make-your-own-studio.html', 'business.html', 'venue.html', 'venue.html?v=demo', 'venues.html', 'booking-form.html', 'choose.html', 'join.html', 'join-lodge.html', 'lodge.html', 'rooms.html'] + [f"{t['id']}.html" for t in T]
    P += [f'{d}/index.html' for d in 'itbkgmvncjrweha']
    P += [f"s/index.html?d={t['id']}" for t in T if t['id'].startswith('std-')]
    P += [f"x/index.html#{t['id']}" for t in T if t['id'].startswith('x-')]
    return P


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    os.chdir(ROOT)
    httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Q)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]


async def run():
    from playwright.async_api import async_playwright
    port, P, bad = serve(), pages(), []
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await p.chromium.launch(executable_path=exe, args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']) if exe else await p.chromium.launch()
        for W, H in [(1440, 900), (390, 844)]:
            pg = await b.new_page(viewport={'width': W, 'height': H})
            cur = {'p': ''}
            pg.on('pageerror', lambda e: bad.append((W, cur['p'], str(e))))
            pg.on('console', lambda c: c.type == 'error' and 'Failed to load resource' not in c.text and bad.append((W, cur['p'], c.text)))
            await pg.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
            for x in P:
                cur['p'] = x
                await pg.goto(f'http://127.0.0.1:{port}/{x}')
                await pg.wait_for_timeout(1500)
            await pg.close()
        await b.close()
    print(f'{len(P)} pages x 2 widths checked')
    for e in bad:
        print('ERROR', *e)
    return not bad


if __name__ == '__main__':
    sys.exit(0 if asyncio.run(run()) else 1)
