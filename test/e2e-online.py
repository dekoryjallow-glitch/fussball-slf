# Online-Test mit zwei Geräten über den lokalen Server (SLF_DEV=1 node test/dev-server.mjs 8790)
import asyncio, json, os, sys
from playwright.async_api import async_playwright
URL = 'http://localhost:8790/index.html'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        ctxA = await b.new_context(viewport={'width': 390, 'height': 844})
        ctxB = await b.new_context(viewport={'width': 390, 'height': 844})
        A = await ctxA.new_page(); B = await ctxB.new_page()
        errs = []
        for pg, n in ((A, 'A'), (B, 'B')):
            pg.on('pageerror', lambda e, n=n: errs.append(n + ': ' + str(e)))
        out = {}
        await A.goto(URL); await A.wait_for_selector('#home:not(.hidden)', timeout=60000)
        await A.click('#friends')
        await A.click('#newRoom')
        await A.fill('#onName', 'Deko'); await A.click('#btnCreate')
        await A.wait_for_selector('#lobby:not(.hidden)')
        code = await A.inner_text('#lCode'); out['code'] = code
        # Gast kommt über den Einladungslink
        await B.goto(URL + '?raum=' + code); await B.wait_for_selector('#home:not(.hidden)', timeout=60000)
        out['prefilled'] = await B.input_value('#onCode')
        await B.fill('#onName', 'Lisa'); await B.click('#btnJoin')
        await B.wait_for_selector('#lobby:not(.hidden)')
        await A.wait_for_function("() => document.querySelectorAll('#lPlayers li').length === 2", timeout=15000)
        await B.wait_for_function("() => document.querySelectorAll('#lPlayers li').length === 2", timeout=15000)
        out['lobbyA'] = await A.inner_text('#lPlayers'); out['lobbyB'] = await B.inner_text('#lPlayers')
        out['guestStatus'] = await B.inner_text('#lStatus')
        await A.screenshot(path='/tmp/on_lobby.png')
        await A.click('#lTimeSeg button[data-s="60"]')
        await A.click('#btnKick')
        await A.wait_for_selector('#sheet:not(.hidden)', timeout=10000)
        await B.wait_for_selector('#sheet:not(.hidden)', timeout=10000)
        out['letterA'] = await A.inner_text('#sLetter'); out['letterB'] = await B.inner_text('#sLetter')
        sols = await A.evaluate('''() => { const {G, I, D} = __slf; const R = G.round;
          return R.columns.map(c => { const T = I[c === 'joker' ? 'player' : c];
            return (T.byLetter.get(R.letter) || []).filter(k => c !== 'joker' || jokerMatches(T.ents[k], R.joker, D))
              .sort((a, b) => T.famePct[b] - T.famePct[a]).slice(0, 3).map(k => T.ents[k].name); }); }''')
        for i, s in enumerate(sols):
            if s: await A.fill(f'#f{i}', s[0])
        if sols[0]: await B.fill('#f0', sols[0][0])           # gleiche Antwort -> je 5
        if len(sols[1]) > 1: await B.fill('#f1', sols[1][1])  # andere Antwort -> je 10
        await A.click('#btnStop')                               # Abpfiff -> B hat noch 10 s
        await B.wait_for_selector('.toast', timeout=8000)
        out['toastB'] = await B.inner_text('.toast')
        await asyncio.sleep(0.6)
        out['clockB'] = int(await B.get_attribute('#sClock', 'data-seconds'))
        await B.click('#btnStop')
        await A.wait_for_selector('#results:not(.hidden)', timeout=15000)
        await B.wait_for_selector('#results:not(.hidden)', timeout=15000)
        out['boardA'] = await A.inner_text('#rBoard'); out['boardB'] = await B.inner_text('#rBoard')
        out['nextB'] = [await B.inner_text('#btnNext'), await B.is_disabled('#btnNext')]
        # Streichen bei A kommt bei B an
        assert await A.evaluate('__slf.G.texts') == await B.evaluate('__slf.G.texts')
        assert await B.evaluate('__slf.G.texts[0][0]') == sols[0][0]
        assert await B.get_attribute('[data-view="1"]', 'aria-pressed') == 'true'
        if not await A.locator('[data-ovr]').first.is_visible():
            await A.locator('details:has([data-ovr]) summary').first.click()
        await A.click('[data-ovr] >> nth=0'); await asyncio.sleep(2.5)
        out['boardA2'] = await A.inner_text('#rBoard'); out['boardB2'] = await B.inner_text('#rBoard')
        await A.screenshot(path='/tmp/on_results.png', full_page=True)
        # Nächste Runde: Gesamtpunkte werden übernommen
        expected = await A.evaluate('__slf.G.lastScores.map(s => s.total)')
        await A.click('#btnNext')
        await B.wait_for_selector('#intro:not(.hidden), #sheet:not(.hidden)', timeout=10000)
        out['round2B'] = await B.evaluate('() => [__slf.G.roundNo, __slf.G.players.map(p => p.name + ":" + p.total).join(", ")]')
        assert await B.evaluate('__slf.G.players.map(p => p.total)') == expected
        assert out['prefilled'] == code
        assert out['letterA'] == out['letterB']
        assert 0 < out['clockB'] <= 10
        assert out['boardA'] == out['boardB']
        assert out['boardA2'] == out['boardB2'] != out['boardB']
        assert out['nextB'][1] and out['round2B'][0] == 2
        assert not errs, errs
        out['errors'] = errs
        print(json.dumps(out, ensure_ascii=False, indent=1))
        await b.close()
asyncio.run(main())
