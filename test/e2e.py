# Browser-Test lokal: python3 test/e2e.py (erwartet einen Server auf :8765, der dist/ ohne SLF_WEB ausliefert)
# Prüft eine Partie zu zweit, Übergabe, Auswertung, VAR-Ersatz, Streichen und Rücknahme, Daily und Teilen-Text.
import asyncio, json, re, sys
from playwright.async_api import async_playwright
URL = 'http://localhost:8765/spielen.html'
fails = []
def check(cond, msg):
    if not cond: fails.append(msg)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL)
        await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        out = {'title': await pg.title(), 'badge': await pg.inner_text('#dataBadge')}
        check(out['title'] == 'NO LOOK', 'Seitentitel ohne NO LOOK')
        check(await pg.get_attribute('#homeTitle img', 'alt') == 'NO LOOK', 'h1 ohne zugänglichen Namen NO LOOK')
        # Lokal zu zweit, 60 s
        await pg.click('#btnFriends')
        await pg.wait_for_selector('#dlgFriends[open]')
        await pg.click('#timeSeg button[data-s="60"]')
        await pg.click('#btnPlay')
        await pg.wait_for_selector('#intro:not(.hidden)')
        out['letter'] = await pg.evaluate('() => __slf.G.round.letter')
        out['joker'] = await pg.evaluate('() => __slf.G.round.joker.label')
        sols = await pg.evaluate('''() => { const {G, I, D} = __slf; const R = G.round;
          return R.columns.map(c => { const T = I[c === 'joker' ? 'player' : c];
            return (T.byLetter.get(R.letter) || []).filter(k => c !== 'joker' || jokerMatches(T.ents[k], R.joker, D))
              .sort((a, b) => T.famePct[b] - T.famePct[a]).slice(0, 3).map(k => T.ents[k].name); }); }''')
        out['sols'] = sols
        await pg.click('#btnStart')
        await pg.wait_for_selector('#sheet:not(.hidden)')
        clock = await pg.get_attribute('#sClock', 'data-seconds')
        check(clock in ('60', '59'), f'Uhr startet nicht bei 60 s: {clock}')
        check(re.fullmatch(r'0[01]', (await pg.inner_text('#sClock [data-p=m]')).replace('\n', '')) is not None, 'Minutenanzeige falsch')
        # Spieler 1: bekannteste Antworten, eine absichtlich unbekannt
        for i, s in enumerate(sols):
            if s: await pg.fill(f'#f{i}', s[0] if i != 2 else 'Xyzzy Arena')
        await pg.wait_for_timeout(500)
        check('erkannt' not in await pg.inner_text('#sheet') and not await pg.evaluate("() => document.querySelector('#r0').textContent"), 'Spielbogen verrät beim Schreiben, was erkannt wurde')
        out['prog'] = await pg.inner_text('#sProg')
        check(out['prog'] == f"{sum(1 for i, s in enumerate(sols) if s or i == 2)}/6", 'Fortschritt zählt nicht die ausgefüllten Felder: ' + out['prog'])
        # Enter wechselt das Feld
        await pg.focus('#f0'); await pg.keyboard.press('Enter')
        check(await pg.evaluate("() => document.activeElement.id") == 'f1', 'Enter wechselt nicht ins nächste Feld')
        await pg.click('#btnStop')
        await pg.wait_for_selector('#intro:not(.hidden)')
        check(await pg.evaluate("() => document.querySelectorAll('#sForm input').length") == 0, 'alte Antworten bleiben vor der Übergabe im Bogen')
        check('weitergeben' in await pg.inner_text('#introWho'), 'Übergabe-Text fehlt')
        await pg.click('#btnStart')
        await pg.wait_for_selector('#sheet:not(.hidden)')
        check(await pg.input_value('#f0') == '', 'Bogen der zweiten Person nicht leer')
        # Spieler 2: gleiche Antwort in Spalte 0, andere in Spalte 1
        if sols[0]: await pg.fill('#f0', sols[0][0])
        if len(sols[1]) > 1: await pg.fill('#f1', sols[1][1])
        await pg.click('#btnStop')
        await pg.wait_for_selector('#results:not(.hidden)')
        out['scores'] = await pg.evaluate('() => __slf.G.answers.map(r => r.map(a => a.status))')
        out['texts'] = await pg.evaluate('() => __slf.G.texts')
        out['board'] = await pg.inner_text('#rBoard')
        out['headline'] = await pg.inner_text('#rTitle')
        check(out['headline'].lower() in ('heimsieg!', 'auswärtssieg!', 'remis!'), 'Schlagzeile im Duell: ' + out['headline'])
        # VAR ohne Server -> Gruppe entscheidet, Stempel erst nach der Entscheidung
        btn = await pg.query_selector('[data-var]')
        check(btn is not None, 'VAR-Knopf fehlt bei unbekannter Antwort')
        check(await pg.query_selector('.vstamp') is None, 'VAR-Stempel vor der Entscheidung')
        if btn:
            await btn.click(); await pg.wait_for_selector('.dlg h3')
            out['varDialog'] = await pg.inner_text('.dlg h3')
            await pg.click('#vYes'); await pg.wait_for_timeout(200)
            check(await pg.query_selector('.vstamp') is not None, 'VAR-Stempel fehlt nach der Entscheidung')
        # Streichen und Rücknahme
        before = await pg.inner_text('#rBoard')
        await pg.click('#btnCards')
        ovr = await pg.query_selector('[data-ovr]')
        check(ovr is not None, 'Streichen nicht erreichbar')
        if ovr: await ovr.click(); await pg.wait_for_timeout(100)
        out['board2'] = await pg.inner_text('#rBoard')
        check(out['board2'] != before, 'Streichen ändert die Tafel nicht')
        undo = await pg.query_selector('.mini.undo[data-ovr]')
        check(undo is not None, 'Rücknahme nicht erreichbar')
        if undo: await undo.click(); await pg.wait_for_timeout(100)
        check(await pg.inner_text('#rBoard') == before, 'Rücknahme stellt den Stand nicht wieder her')
        # Bogen der zweiten Person ansehen
        await pg.click('#rWho [data-view="1"]')
        check(await pg.get_attribute('#rWho [data-view="1"]', 'aria-pressed') == 'true', 'Personenwechsel in der Auswertung geht nicht')
        await pg.screenshot(path='/tmp/slf_results.png', full_page=True)
        # Revanche: Gesamtstand geht mit
        r1 = await pg.evaluate('() => __slf.G.players.map(p => p.total)')
        await pg.click('#btnNext'); await pg.wait_for_selector('#intro:not(.hidden)')
        r2 = await pg.evaluate('() => [__slf.G.roundNo, __slf.G.players.map(p => p.total)]')
        check(r2[0] == 2 and sum(r2[1]) > sum(r1), f'Revanche übernimmt den Gesamtstand nicht: {r1} -> {r2}')
        # Abbrechen mit Rückfrage
        await pg.click('#intro [data-quit]'); await pg.wait_for_selector('#cYes'); await pg.click('#cYes')
        await pg.wait_for_selector('#home:not(.hidden)')
        # Solo startet mit einer Person
        await pg.click('#btnSolo'); await pg.wait_for_selector('#intro:not(.hidden)')
        check(await pg.evaluate('() => __slf.G.players.length') == 1, 'Solo hat nicht genau eine Person')
        await pg.click('#btnStart'); await pg.click('#btnStop'); await pg.wait_for_selector('#results:not(.hidden)')
        check(await pg.query_selector('#rWho:not(.hidden)') is None, 'Solo zeigt Personenwahl')
        await pg.click('#btnHome'); await pg.wait_for_selector('#home:not(.hidden)')
        # Daily: 120 s, Ergebnis bleibt gespeichert, Teilen ohne Antworten
        await pg.click('#btnDaily'); await pg.wait_for_selector('#intro:not(.hidden)')
        check(await pg.evaluate('() => __slf.G.secs') == 120, 'Daily nicht bei 120 s')
        out['dailyLetter'] = await pg.evaluate('() => __slf.G.round.letter')
        await pg.click('#btnStart'); await pg.wait_for_selector('#sheet:not(.hidden)')
        check(await pg.get_attribute('#sClock', 'data-seconds') in ('120', '119'), 'Daily-Uhr nicht bei 02:00')
        await pg.fill('#f0', 'Messi'); await pg.click('#btnStop'); await pg.wait_for_timeout(200)
        out['share'] = await pg.inner_text('.sharebox')
        check(out['share'].startswith('NO LOOK · Daily'), 'Daily-Teilen ohne NO LOOK')
        check('Messi' not in out['share'], 'Daily-Teilen verrät Antworten')
        await pg.screenshot(path='/tmp/slf_daily.png', full_page=True)
        await pg.click('#btnHome'); await pg.wait_for_selector('#home:not(.hidden)')
        check(await pg.inner_text('#dailyInfo') == 'gespielt', 'Daily zeigt gespeichertes Ergebnis nicht an')
        await pg.click('#btnDaily'); await pg.wait_for_selector('#results:not(.hidden)')
        check(await pg.inner_text('.sharebox') == out['share'], 'gespeichertes Daily weicht ab')
        out['errors'] = errs
        check(not errs, 'Fehler in der Konsole')
        out['fails'] = fails
        print(json.dumps(out, ensure_ascii=False, indent=1))
        await b.close()
    sys.exit(1 if fails else 0)
asyncio.run(main())
