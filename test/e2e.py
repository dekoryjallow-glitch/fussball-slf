# Browser-Test: python3 test/e2e.py (erwartet einen Server auf :8765, der dist/ ausliefert)
import asyncio, json, os
from playwright.async_api import async_playwright
URL = 'http://localhost:8765/index.html'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.goto(URL)
        await pg.wait_for_selector('#home:not(.hidden)', timeout=60000)
        await pg.screenshot(path='/tmp/slf_home.png', full_page=True)
        out = {}
        # Party mit 2 Spielern, 60 s
        await pg.click('#friends')
        await pg.click('#local')
        await pg.click('#timeSeg button[data-s="60"]')
        await pg.click('#btnPlay')
        await pg.wait_for_timeout(1400)
        await pg.screenshot(path='/tmp/slf_intro.png')
        out['letter'] = await pg.evaluate('() => __slf.G.round.letter')
        out['joker'] = await pg.evaluate('() => __slf.G.round.joker.label')
        # Lösungen aus dem Index holen (je Spalte zwei bekannte Antworten)
        sols = await pg.evaluate('''() => { const {G, I, D} = __slf; const R = G.round;
          return R.columns.map(c => { const T = I[c === 'joker' ? 'player' : c];
            return (T.byLetter.get(R.letter) || []).filter(k => c !== 'joker' || jokerMatches(T.ents[k], R.joker, D))
              .sort((a, b) => T.famePct[b] - T.famePct[a]).slice(0, 3).map(k => T.ents[k].name); }); }''')
        out['sols'] = sols
        await pg.click('#btnStart')
        await pg.wait_for_timeout(200)
        # Spieler 1: bekannteste Antworten, eine absichtlich falsch
        for i, s in enumerate(sols):
            if s: await pg.fill(f'#f{i}', s[0] if i != 2 else 'Xyzzy Arena')
        await pg.wait_for_timeout(500)
        out['rec0'] = await pg.inner_text('#r0')
        await pg.screenshot(path='/tmp/slf_sheet.png', full_page=True)
        await pg.click('#btnStop')
        await pg.click('#btnStart')
        await pg.wait_for_timeout(200)
        # Spieler 2: gleiche Antwort in Spalte 0, andere in Spalte 1
        if sols[0]: await pg.fill('#f0', sols[0][0])
        if len(sols[1]) > 1: await pg.fill('#f1', sols[1][1])
        await pg.click('#btnStop')
        await pg.wait_for_timeout(300)
        out['scores'] = await pg.evaluate('() => __slf.G.answers.map(r => r.map(a => a.status))')
        out['texts'] = await pg.evaluate('() => __slf.G.texts')
        out['board'] = await pg.inner_text('#rBoard')
        await pg.screenshot(path='/tmp/slf_results.png', full_page=True)
        # VAR ohne Claude-Anbindung -> Gruppe entscheidet
        btn = await pg.query_selector('[data-var]')
        if btn:
            await btn.click(); await pg.wait_for_timeout(200)
            out['varDialog'] = await pg.inner_text('.dlg h3')
            await pg.click('#vYes'); await pg.wait_for_timeout(200)
        # Streichen
        ovr = await pg.query_selector('[data-ovr]')
        if ovr:
            if not await ovr.is_visible():
                await pg.locator('details:has([data-ovr]) summary').first.click()
            await ovr.click()
            await pg.wait_for_timeout(100)
        out['board2'] = await pg.inner_text('#rBoard')
        # Daily
        await pg.click('#btnHome'); await pg.click('#btnDaily'); await pg.wait_for_timeout(1300)
        out['dailyLetter'] = await pg.evaluate('() => __slf.G.round.letter')
        await pg.click('#btnStart')
        await pg.wait_for_timeout(200)
        await pg.fill('#f0', 'Messi'); await pg.click('#btnStop'); await pg.wait_for_timeout(200)
        out['share'] = await pg.inner_text('.share')
        await pg.screenshot(path='/tmp/slf_daily.png', full_page=True)
        assert out['board2'] != out['board']
        assert 'NO LOOK' in out['share']
        await pg.click('#btnHome')
        await pg.click('#btnDaily')
        assert out['share'] == await pg.inner_text('.share')
        assert not errs, errs
        out['errors'] = errs
        print(json.dumps(out, ensure_ascii=False, indent=1))
        await b.close()
asyncio.run(main())
