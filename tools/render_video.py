"""Renders a couple's invitation as a 1080x1920, 60fps video for WhatsApp Status and Instagram Story.

  python3 tools/render_video.py --slug zayd-amira --out video.mp4        # a published invitation (invites/<slug>.json)
  python3 tools/render_video.py --template std-tidal --out demo.mp4      # the demo of a template

The engine is opened in capture mode at a phone's size, stepped frame by frame through its own timeline
(window.__cap), and every frame is sent to ffmpeg. Several browser pages render parts of the film side by side.
The film is kept under 59 s (Status and Story length) and under 15.4 MB (WhatsApp's video limit); the couple's
song, from where they chose it to start, plays underneath. Needs: playwright with Chromium, ffmpeg, node.
"""
import argparse, asyncio, json, os, pathlib, shutil, subprocess, sys, tempfile, threading, urllib.request
import http.server, socketserver

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H, VW, VH = 1080, 1920, 432, 768          # output pixels; the page is laid out like a 432x768 phone at 2.5x
MAX_LEN, MAX_MB = 59.0, 15.4


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
        def log_message(self, *a): pass
    h = socketserver.ThreadingTCPServer(('127.0.0.1', 0), Q)
    h.daemon_threads = True
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h.server_address[1]


def templates():
    js = "global.window={};require('./templates.js');console.log(JSON.stringify(window.INVITE_TEMPLATES))"
    return {t['id']: t for t in json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)}


def page_url(port, tpl, slug):
    eng = (templates().get(tpl) or {}).get('engine') or 'i/index.html'
    path, _, hsh = eng.partition('#')
    q = f'?i={slug}' if slug else ''
    flags = ','.join(x for x in [hsh, 'capture', 'video'] if x)
    return f'http://127.0.0.1:{port}/{path}{q}#{flags}'


HIDE_UI = """() => { for (const e of document.querySelectorAll('body *')) { const cs = getComputedStyle(e);
  if (cs.position === 'fixed' && (e.tagName === 'BUTTON' || e.querySelector('button')) ) e.style.visibility = 'hidden'; } }"""


async def open_page(browser, url):
    ctx = await browser.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=W / VW, is_mobile=True, has_touch=True)
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(url, wait_until='load')
    await pg.wait_for_function('!!(window.__cap && window.__cap.frame)', timeout=60000)
    await pg.evaluate('document.fonts && document.fonts.ready')
    await pg.evaluate("Promise.all([...document.images].map(i => i.decode ? i.decode().catch(() => {}) : 0))")
    await pg.wait_for_timeout(1500)
    await pg.evaluate(HIDE_UI)
    return ctx, pg, errs


async def render_part(browser, url, times, seg, fps, log):
    ctx, pg, errs = await open_page(browser, url)
    ff = await asyncio.create_subprocess_exec('ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(fps), '-vcodec', 'mjpeg', '-i', '-',
        '-vf', f'scale={W}:{H}:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-g', str(fps * 2), str(seg),
        stdin=asyncio.subprocess.PIPE)
    for i, t in enumerate(times):
        await pg.evaluate(f'window.__cap.frame({t:.5f})')
        ff.stdin.write(await pg.screenshot(type='jpeg', quality=94))
        await ff.stdin.drain()
        if i % 300 == 0: log(f'{seg.name}: {i}/{len(times)}')
    ff.stdin.close()
    if await ff.wait() != 0: raise RuntimeError('ffmpeg failed on ' + seg.name)
    await ctx.close()
    return errs


def song_for(cfg, slug, tmp):
    m = (cfg or {}).get('music') or {}
    f = m.get('file') or ''
    if not f: return None, 0
    try:
        if f.startswith('http'):
            dst = tmp / 'song'
            urllib.request.urlretrieve(f, dst)
            return dst, float(m.get('startAt') or 0)
        for p in [ROOT / f.lstrip('/'), ROOT / 'invites' / slug / f]:
            if p.is_file(): return p, float(m.get('startAt') or 0)
    except Exception as e:
        print('song skipped:', e)
    return None, 0


def size_mb(p): return p.stat().st_size / 1048576


def encode_final(src, song, start, length, out, fps):
    """The finished film: under the size WhatsApp accepts, with the song faded in and out."""
    aud = []
    if song:
        aud = ['-ss', f'{start:.2f}', '-i', str(song)]
    af = ['-map', '0:v', '-map', '1:a', '-af', f'afade=t=in:d=0.6,afade=t=out:st={max(0, length - 1.8):.2f}:d=1.8', '-c:a', 'aac', '-b:a', '128k', '-shortest'] if song else ['-an']
    base = ['ffmpeg', '-v', 'error', '-y', '-i', str(src), *aud]
    v = ['-c:v', 'libx264', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-r', str(fps), '-movflags', '+faststart']
    subprocess.run([*base, *v, '-preset', 'medium', '-crf', '21', '-maxrate', '14M', '-bufsize', '28M', *af, str(out)], check=True)
    if size_mb(out) <= MAX_MB: return
    kbps = int(MAX_MB * 8 * 1024 / length * 0.97 - (128 if song else 0))      # two passes at the bitrate that fits
    with tempfile.TemporaryDirectory() as d:
        pl = os.path.join(d, 'pass')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), *v, '-preset', 'medium', '-b:v', f'{kbps}k', '-pass', '1', '-passlogfile', pl, '-an', '-f', 'mp4', os.devnull], check=True)
        subprocess.run([*base, *v, '-preset', 'medium', '-b:v', f'{kbps}k', '-maxrate', f'{int(kbps * 1.4)}k', '-bufsize', f'{kbps * 2}k', '-pass', '2', '-passlogfile', pl, *af, str(out)], check=True)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--slug', default='')
    ap.add_argument('--template', default='')
    ap.add_argument('--out', default='video.mp4')
    ap.add_argument('--poster', default='')
    ap.add_argument('--fps', type=int, default=60)
    ap.add_argument('--workers', type=int, default=0)
    ap.add_argument('--seconds', type=float, default=0, help='only the first seconds (for a quick test)')
    a = ap.parse_args()
    cfg = {}
    if a.slug:
        cfg = json.loads((ROOT / 'invites' / f'{a.slug}.json').read_text())
    tpl = a.template or cfg.get('template') or 'letter'
    from playwright.async_api import async_playwright
    port = serve()
    url = page_url(port, tpl, a.slug)
    print('rendering', url)
    tmp = pathlib.Path(tempfile.mkdtemp(prefix='video-'))
    try:
        async with async_playwright() as p:
            exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') and not os.environ.get('CI') else None
            browser = await p.chromium.launch(executable_path=exe, args=['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--force-color-profile=srgb'])
            ctx, pg, _ = await open_page(browser, url)
            dur = float(await pg.evaluate('window.__cap.dur'))
            await ctx.close()
            # the whole timeline, sped up evenly if it is longer than a Status, then a short hold on the last frame
            hold = 1.2
            length = min(MAX_LEN, dur + hold)
            speed = max(1.0, dur / (length - hold))
            if a.seconds: length = min(length, a.seconds)
            n = int(round(length * a.fps))
            times = [min(dur, i / a.fps * speed) for i in range(n)]
            workers = a.workers or max(1, min(6, (os.cpu_count() or 2)))
            per = -(-n // workers)
            parts = [times[i:i + per] for i in range(0, n, per)]
            segs = [tmp / f'part{i:02d}.mp4' for i in range(len(parts))]
            print(f'{dur:.1f}s timeline -> {length:.1f}s film, {n} frames, {len(parts)} pages')
            results = await asyncio.gather(*[render_part(browser, url, parts[i], segs[i], a.fps, print) for i in range(len(parts))])
            for e in results:
                for x in e[:3]: print('page error:', x)
            if a.poster:
                ctx, pg, _ = await open_page(browser, url)
                await pg.evaluate(f'window.__cap.frame({dur:.3f})')
                await pg.screenshot(path=a.poster, type='jpeg', quality=88)
                await ctx.close()
            await browser.close()
        lst = tmp / 'parts.txt'
        lst.write_text(''.join(f"file '{s}'\n" for s in segs))
        joined = tmp / 'joined.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c', 'copy', str(joined)], check=True)
        song, start = song_for(cfg, a.slug, tmp)
        out = pathlib.Path(a.out)
        encode_final(joined, song, start, length, out, a.fps)
        print(f'wrote {out} · {size_mb(out):.1f} MB · {length:.1f}s · song: {"yes" if song else "no"}')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    asyncio.run(main())
