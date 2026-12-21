# Zusatzprüfungen fürs Redesign: Gerätegrößen, 200 % Zoom, lange Texte, sechs Personen, Gleichstand,
# reduzierte Bewegung, gemeinsames Handy und Offline-Ressourcen der App.
# Aufruf: python3 test/checks.py [url] [ordner]  (Server auf dist/ oder app/www)
import asyncio, json, sys, os
from playwright.async_api import async_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/spielen.html'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/tmp/nl/checks'
os.makedirs(OUT, exist_ok=True)
fails, notes = [], {}
def check(cond, msg):
    if not cond: fails.append(msg)

OVERFLOW = "() => { const w = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('.who') && !e.closest('dialog:not([open])') && e.offsetParent !== null; }); return [document.scrollingElement.scrollWidth > w + 1, bad.slice(0, 5).map(e => e.tagName + '#' + e.id + '.' + e.className)] }"

async def party(pg, names, secs=60):
    await pg.click('#btnFriends'); await pg.wait_for_selector('#dlgFriends[open]')
    await pg.click(f'#countSeg button[data-n="{len(names)}"]')
    for i, n in enumerate(names): await pg.fill(f'#nm{i}', n)
    await pg.click(f'#timeSeg button[data-s="{secs}"]')
    await pg.click('#btnPlay'); await pg.wait_for_selector('#intro:not(.hidden)')

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        # 1) Gerätegrößen und 200 % (Seitenzoom = halbe CSS-Breite)
        for (w, h, dpr, tag) in [(320, 568, 2, '320x568'), (375, 667, 2, '375x667'), (430, 932, 3, '430x932'), (195, 422, 4, 'zoom200')]:
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr)
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(URL); await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
            await pg.screenshot(path=f'{OUT}/{tag}-start.png')
            ov = await pg.evaluate(OVERFLOW); check(not ov[0], f'{tag}: Start läuft seitlich über {ov[1]}')
            if tag == '430x932':
                box = await pg.evaluate("() => document.querySelector('#btnCode').getBoundingClientRect().bottom")
                check(box <= h, f'{tag}: Raumcode-Knopf nicht ohne Scrollen sichtbar ({box})')
            await party(pg, ['Borussia', 'Sam'])
            await pg.evaluate("() => { __slf.G.round.joker.label = 'spielte zwischen 1970 und 1989 für Borussia Mönchengladbach in der Bundesliga'; }")
            await pg.click('#btnStart'); await pg.wait_for_selector('#sheet:not(.hidden)')
            L = await pg.evaluate('() => __slf.G.round.letter')
            await pg.fill('#f0', 'Modrić'); await pg.fill('#f1', 'Borussia Mönchengladbach'); await pg.fill('#f5', 'Ein sehr langer Name ' + L)
            await pg.focus('#f3'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{OUT}/{tag}-bogen.png')
            ov = await pg.evaluate(OVERFLOW); check(not ov[0], f'{tag}: Spielbogen läuft seitlich über {ov[1]}')
            vis = await pg.evaluate("() => { const r = document.querySelector('#sClock').getBoundingClientRect(), l = document.querySelector('#sLetter').getBoundingClientRect(); return r.bottom <= innerHeight && l.bottom <= innerHeight && r.width > 40 }")
            check(vis, f'{tag}: Buchstabe oder Uhr nicht sichtbar')
            await pg.click('#btnStop'); await pg.click('#btnStart'); await pg.click('#btnStop')
            await pg.wait_for_selector('#results:not(.hidden)')
            await pg.screenshot(path=f'{OUT}/{tag}-auswertung.png', full_page=True)
            ov = await pg.evaluate(OVERFLOW); check(not ov[0], f'{tag}: Auswertung läuft seitlich über {ov[1]}')
            check(not errs, f'{tag}: Seitenfehler {errs}')
            await ctx.close()

        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, reduced_motion='reduce')
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        # 2) Gleichstand: beide leer -> Remis, keine erfundene Platzierung
        await party(pg, ['Deko', 'Sam'])
        await pg.click('#btnStart'); await pg.click('#btnStop'); await pg.click('#btnStart'); await pg.click('#btnStop')
        await pg.wait_for_selector('#results:not(.hidden)')
        notes['tie'] = await pg.inner_text('#rTitle')
        check(notes['tie'].lower() == 'remis!', 'Gleichstand ohne Remis: ' + notes['tie'])
        # 3) Reduzierte Bewegung: keine Klapp- und Stempelanimation
        anim = await pg.evaluate("() => [...document.querySelectorAll('.fd, .screen, .vstamp')].map(e => getComputedStyle(e).animationName).filter(n => n !== 'none')")
        check(not anim, f'Animationen trotz reduzierter Bewegung: {anim}')
        await pg.click('#btnHome')
        # 4) Sechs Personen mit Gleichstand: Rangliste mit geteilten Plätzen
        names = ['Anna', 'Ben', 'Cem', 'Dana', 'Emil', 'Frieda Maximiliane']
        await party(pg, names)
        sols = await pg.evaluate('''() => { const {G, I, D} = __slf; const R = G.round; const c = R.columns[0]; const T = I[c];
            return (T.byLetter.get(R.letter) || []).sort((a, b) => T.famePct[b] - T.famePct[a]).slice(0, 6).map(k => T.ents[k].name); }''')
        for i in range(6):
            await pg.click('#btnStart')
            if i < 2 and sols: await pg.fill('#f0', sols[0])  # Anna und Ben gleich
            await pg.click('#btnStop')
        await pg.wait_for_selector('#results:not(.hidden)')
        ranks = await pg.evaluate("() => [...document.querySelectorAll('.rk li')].map(li => [li.querySelector('.no').textContent, li.querySelector('.nm').firstChild.textContent])")
        notes['ranks6'] = ranks
        check(len(ranks) == 6, 'Rangliste hat nicht sechs Einträge')
        check(len(set(r[0] for r in ranks)) < 6, 'Gleichstand bekommt erfundene Plätze')
        await pg.screenshot(path=f'{OUT}/sechs-personen.png', full_page=True)
        # 5) Gemeinsames Handy: angezeigte Person wechseln
        await pg.click('#rWho [data-view="5"]')
        check(await pg.get_attribute('#rWho [data-view="5"]', 'aria-pressed') == 'true', 'Personenwechsel geht nicht')
        # 6) Dialoge: Codeformular ohne Verbindung, Einstellungen
        await pg.click('#btnHome'); await pg.click('#btnCode'); await pg.wait_for_selector('#dlgCode[open]')
        await pg.fill('#onName', 'Deko'); await pg.fill('#onCode', 'ab1'); await pg.click('#btnJoin')
        await pg.wait_for_timeout(300)
        notes['codeErr'] = await pg.inner_text('#cErr')
        check(notes['codeErr'] != '', 'Codeformular zeigt keinen Fehlertext')
        await pg.keyboard.press('Escape')
        await pg.click('#btnGear'); await pg.wait_for_selector('#dlgSettings[open]')
        await pg.fill('#profName', 'Kapitän'); await pg.keyboard.press('Enter')
        check(await pg.inner_text('#homeName') == 'Kapitän', 'Profilname wird nicht übernommen')
        check(not errs, f'Seitenfehler {errs}')
        await ctx.close()

        # 7) Offline: nur lokale Ressourcen (alles außerhalb des Servers wird blockiert)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        host = URL.split('/')[2]; blocked = []
        async def route(r):
            if host in r.request.url: await r.continue_()
            else: blocked.append(r.request.url); await r.abort()
        await ctx.route('**/*', route)
        pg = await ctx.new_page(); failed = []
        pg.on('requestfailed', lambda r: failed.append(r.url))
        await pg.goto(URL); await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        await pg.click('#btnSolo'); await pg.click('#btnStart'); await pg.wait_for_timeout(300)
        fonts = await pg.evaluate("() => document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family))")
        notes['fontsLoaded'] = sorted(set(fonts)); notes['blockedExternal'] = blocked
        check({'NLTitle', 'NLLabel', 'NLBody', 'NLHand'} <= set(fonts), f'Schriften offline nicht geladen: {fonts}')
        imgs = await pg.evaluate("() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src')).map(i => i.src)")
        check(not imgs and not blocked, f'Fehlende oder externe Ressourcen: {imgs} {blocked}')
        await ctx.close()
        # 8) Homescreen-App: Manifest, Service Worker, Neustart ohne Netz
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        base = URL.rsplit('/', 1)[0] + '/'
        mres = await pg.request.get(base + 'manifest.webmanifest')
        if not mres.ok:  # App-Bundle (app/www) hat keinen Homescreen-Teil
            notes['pwa'] = 'nicht im Bundle'; await ctx.close(); await b.close(); print(json.dumps({'notes': notes, 'fails': fails}, ensure_ascii=False, indent=1)); sys.exit(1 if fails else 0)
        man = await mres.json()
        notes['manifest'] = [man.get('name'), man.get('display'), [i['sizes'] + ':' + i.get('purpose', '') for i in man.get('icons', [])]]
        check(man.get('display') == 'standalone' and len(man.get('icons', [])) >= 3, 'Manifest unvollständig')
        for i in man.get('icons', []):
            r = await pg.request.get(base + i['src']); check(r.ok, 'Icon fehlt: ' + i['src'])
        await pg.goto(URL + '?sw=1'); await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        ready = await pg.evaluate("() => navigator.serviceWorker.ready.then(r => !!r.active)")
        await pg.wait_for_timeout(2500)
        cached = await pg.evaluate("async () => { const k = (await caches.keys()).find(x => x.startsWith('nolook-')); return k ? (await (await caches.open(k)).keys()).length : 0 }")
        notes['swCachedFiles'] = cached
        check(ready and cached > 20, f'Service Worker nicht aktiv oder Cache leer ({cached})')
        await ctx.set_offline(True)
        await pg.reload(); await pg.wait_for_selector('#home:not(.hidden)', timeout=30000)
        await pg.click('#btnSolo'); await pg.click('#btnStart'); await pg.wait_for_selector('#sheet:not(.hidden)')
        notes['offlineStart'] = True
        check(not errs, f'Seitenfehler offline {errs}')
        await ctx.close()
        await b.close()
    print(json.dumps({'notes': notes, 'fails': fails}, ensure_ascii=False, indent=1))
    sys.exit(1 if fails else 0)
asyncio.run(main())
