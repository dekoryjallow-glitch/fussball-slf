# Vergleichsbilder der vier Ansichten (390 x 844) und weiterer Größen.
# Erwartet SLF_DEV=1 node test/dev-server.mjs 8790 und einen SLF_WEB=1-Build. Aufruf: python3 test/shots.py [ordner] [breite] [höhe] [zoom]
import asyncio, sys, json, os
from playwright.async_api import async_playwright
URL = os.environ.get('SHOT_URL', 'http://localhost:8790/spielen.html')  # Dev-Server mit Raum-API (SLF_WEB=1-Build)
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/nl/shots'
W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
H = int(sys.argv[3]) if len(sys.argv) > 3 else 844
ZOOM = float(sys.argv[4]) if len(sys.argv) > 4 else 1
os.makedirs(OUT, exist_ok=True)
ANS = ['Müller', 'Mainz 05', 'Mestalla', 'Mourinho', 'Mexiko', 'Modrić']

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2)
        await ctx.add_init_script("localStorage.setItem('slf.onName', JSON.stringify('Deko'))")
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL)
        await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        if ZOOM != 1: await pg.evaluate(f"document.documentElement.style.fontSize='{ZOOM*100}%'; document.body.style.zoom='{ZOOM}'")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path=f'{OUT}/01-start.png')
        # Spielbogen: lokal zu zweit, Deko gegen Sam
        await pg.click('#btnFriends'); await pg.fill('#nm0', 'Deko'); await pg.fill('#nm1', 'Sam')
        await pg.screenshot(path=f'{OUT}/05-freunde.png')
        await pg.click('#btnPlay'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { const G = __slf.G; G.round.letter = 'M'; G.round.joker.label = 'spielte für Real Madrid'; G.secs = 43; }")
        await pg.screenshot(path=f'{OUT}/06-anpfiff.png')
        await pg.click('#btnStart'); await pg.wait_for_timeout(300)
        for i, a in enumerate(ANS[:3]): await pg.fill(f'#f{i}', a)
        await pg.click('#f3'); await pg.wait_for_timeout(1100)
        await pg.screenshot(path=f'{OUT}/02-spielbogen.png')
        for i, a in enumerate(ANS[3:], 3): await pg.fill(f'#f{i}', a)
        await pg.click('#btnStop'); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}/07-uebergabe.png')
        await pg.click('#btnStart'); await pg.wait_for_timeout(200)
        for i, a in enumerate(['Messi', 'Malmö FF', 'Maracanã', 'Magath', 'Marokko', 'Xyzzy']): await pg.fill(f'#f{i}', a)
        await pg.click('#btnStop'); await pg.wait_for_timeout(500)
        await pg.screenshot(path=f'{OUT}/04-auswertung.png')
        await pg.screenshot(path=f'{OUT}/04-auswertung-voll.png', full_page=True)
        # Kabine: zwei Seiten im selben Browser (BroadcastChannel)
        await pg.click('#btnHome')
        await pg.click('#btnFriends'); await pg.click('#tabOnline'); await pg.fill('#onNameF', 'Deko'); await pg.click('#btnCreate')
        await pg.wait_for_selector('#lobby:not(.hidden)')
        code = await pg.inner_text('#lCode')
        ctx2 = await b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2)
        g = await ctx2.new_page()
        await g.goto(URL + f'?raum={code}')
        await g.wait_for_selector('#dlgCode[open]', timeout=60000)
        await g.screenshot(path=f'{OUT}/08-code.png')
        await g.fill('#onName', 'Sam'); await g.click('#btnJoin')
        await g.wait_for_selector('#lobby:not(.hidden)')
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'{OUT}/03-kabine.png')
        await g.screenshot(path=f'{OUT}/09-kabine-gast.png')
        print(json.dumps({'errors': errs}))
        await b.close()
asyncio.run(main())
