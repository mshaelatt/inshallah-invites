"""Paints the default beach pictures of the Tidal Mirror save the date into assets/tidal/ (see tools/tidal-scenes.html).
  python3 tools/tidal_scenes.py"""
import asyncio, base64, os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent


async def main():
    from playwright.async_api import async_playwright
    out = ROOT / 'assets' / 'tidal'
    out.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
        b = await (p.chromium.launch(executable_path=exe) if exe else p.chromium.launch())
        pg = await b.new_page()
        await pg.goto((ROOT / 'tools' / 'tidal-scenes.html').as_uri())
        imgs = await pg.evaluate('render()')
        for k, v in imgs.items():
            (out / f'{k}.webp').write_bytes(base64.b64decode(v.split(',', 1)[1]))
            print('wrote', f'assets/tidal/{k}.webp')
        await b.close()

asyncio.run(main())
