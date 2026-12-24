# Online-Test mit zwei Geräten über den lokalen Server (SLF_DEV=1 node test/dev-server.mjs 8790)
import asyncio, json, sys
fails = []
def check(cond, msg):
    if not cond: fails.append(msg)
from playwright.async_api import async_playwright
URL = 'http://localhost:8790/index.html'

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctxA = await b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE')
        ctxB = await b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE')
        A = await ctxA.new_page(); B = await ctxB.new_page()
        errs = []
        for pg, n in ((A, 'A'), (B, 'B')):
            pg.on('pageerror', lambda e, n=n: errs.append(n + ': ' + str(e)))
        out = {}
        await A.goto(URL); await A.wait_for_selector('#home:not(.hidden)', timeout=60000)
        await A.click('#btnFriends'); await A.click('#tabOnline')
        await A.fill('#onNameF', 'Deko'); await A.click('#btnCreate')
        await A.wait_for_selector('#lobby:not(.hidden)')
        code = await A.inner_text('#lCode'); out['code'] = code
        # Gast kommt über den Einladungslink
        await B.goto(URL + '?raum=' + code); await B.wait_for_selector('#dlgCode[open]', timeout=60000)
        out['prefilled'] = await B.input_value('#onCode')
        check(out['prefilled'] == code, 'Einladungslink füllt den Code nicht aus')
        await B.fill('#onName', 'Lisa'); await B.click('#btnJoin')
        await B.wait_for_selector('#lobby:not(.hidden)')
        await A.wait_for_function("() => document.querySelectorAll('#lPlayers li').length === 2", timeout=15000)
        await B.wait_for_function("() => document.querySelectorAll('#lPlayers li').length === 2", timeout=15000)
        out['lobbyA'] = await A.inner_text('#lPlayers'); out['lobbyB'] = await B.inner_text('#lPlayers')
        out['guestStatus'] = await B.inner_text('#lStatus')
        check('Host' in out['guestStatus'], 'Gast sieht keinen Warte-Hinweis')
        check(await B.is_hidden('#btnKick') and await B.is_hidden('#lHost'), 'Gast sieht Zeitwahl oder Anpfiff')
        check(await A.query_selector('#lPlayers .cap') is not None and 'Lisa' in out['lobbyA'] and 'Deko' in out['lobbyB'], 'Kabine zeigt Host oder Gäste nicht')
        await A.screenshot(path='/tmp/on_lobby.png')
        await A.click('#lTimeSeg button[data-s="60"]')
        await A.click('#btnKick')
        await A.wait_for_selector('#sheet:not(.hidden)', timeout=10000)
        await B.wait_for_selector('#sheet:not(.hidden)', timeout=10000)
        out['letterA'] = await A.inner_text('#sLetter'); out['letterB'] = await B.inner_text('#sLetter')
        check(out['letterA'] == out['letterB'], 'Buchstaben unterscheiden sich')
        check(await A.get_attribute('#sClock', 'data-seconds') in ('60', '59', '58'), 'Zeitwahl des Hosts kommt nicht an')
        sols = await A.evaluate('''() => { const {G, I, D} = __slf; const R = G.round;
          return R.columns.map(c => { const T = I[c === 'joker' ? 'player' : c];
            return (T.byLetter.get(R.letter) || []).filter(k => c !== 'joker' || jokerMatches(T.ents[k], R.joker, D))
              .sort((a, b) => T.famePct[b] - T.famePct[a]).slice(0, 3).map(k => T.ents[k].name); }); }''')
        for i, s in enumerate(sols):
            if s: await A.fill(f'#f{i}', s[0])
        if sols[0]: await B.fill('#f0', sols[0][0])           # gleiche Antwort -> je 5
        if len(sols[1]) > 1: await B.fill('#f1', sols[1][1])  # andere Antwort -> je 10
        await A.click('#btnStop')                               # Abpfiff -> B hat noch 10 s
        await B.wait_for_selector('#stopBar.on', timeout=8000)
        out['barB'] = await B.inner_text('#stopBar')
        check('Sekunden für alle' in out['barB'] and await A.is_visible('#stopBar'), 'Abpfiff-Countdown fehlt bei einem Gerät')
        await asyncio.sleep(0.8); await B.screenshot(path='/tmp/on_stop.png')
        secs = [await pg.inner_text('#stopText') for pg in (A, B)]
        n = [int(''.join(c for c in x if c.isdigit())) for x in secs]
        check(abs(n[0] - n[1]) <= 1, 'Countdowns laufen auseinander: ' + str(n))
        await asyncio.sleep(0.6)
        out['clockB'] = int(await B.get_attribute('#sClock', 'data-seconds'))
        check(out['clockB'] <= 10, 'Abpfiff begrenzt die Restzeit nicht auf 10 s')
        check(await B.is_visible('#sheet') and await A.is_visible('#wait'), 'Warteansicht nach der Abgabe fehlt')
        out['waitA'] = await A.inner_text('#wPlayers')
        # Keine fremden Antworten vor der Auswertung
        check(await A.evaluate('() => __slf.G.texts[1].every(t => !t)'), 'fremde Antworten vor der Auswertung sichtbar')
        # B drückt nichts: nach Ablauf gehen beide von selbst in die Ergebnisse
        await A.wait_for_selector('#results:not(.hidden)', timeout=15000)
        await B.wait_for_selector('#results:not(.hidden)', timeout=15000)
        await asyncio.sleep(1)
        check(await A.is_hidden('#stopBar') and await B.is_hidden('#stopBar') and await A.is_visible('#results'), 'Countdown bleibt stehen oder Ergebnis verschwindet')
        out['boardA'] = await A.inner_text('#rBoard'); out['boardB'] = await B.inner_text('#rBoard')
        out['nextB'] = [await B.inner_text('#btnNext'), await B.is_disabled('#btnNext')]
        check(out['nextB'] == ['Warte auf Host…', True], 'Gast kann die nächste Runde starten')
        check(out['boardA'] == out['boardB'], 'Tafeln unterscheiden sich')
        tA = await A.evaluate('() => __slf.G.texts'); tB = await B.evaluate('() => __slf.G.texts')
        check(tA == tB, 'übermittelte Antworten unterscheiden sich')
        out['texts'] = tA
        check(await B.get_attribute('#rWho [data-view="1"]', 'aria-pressed') == 'true', 'Gast sieht nicht zuerst den eigenen Bogen')
        # Streichen bei A kommt bei B an
        await A.click('#btnCards'); await A.click('[data-ovr] >> nth=0'); await asyncio.sleep(2.5)
        out['boardA2'] = await A.inner_text('#rBoard'); out['boardB2'] = await B.inner_text('#rBoard')
        check(out['boardA2'] != out['boardA'] and out['boardA2'] == out['boardB2'], 'Streichen kommt nicht bei beiden an')
        totals = await A.evaluate('() => __slf.G.players.map((p, i) => p.total + __slf.G.lastScores[i].total)')
        await A.screenshot(path='/tmp/on_results.png', full_page=True)
        # Nächste Runde: Gesamtpunkte werden übernommen
        await A.click('#btnNext')
        await B.wait_for_selector('#intro:not(.hidden), #sheet:not(.hidden)', timeout=10000)
        out['round2B'] = await B.evaluate('() => [__slf.G.roundNo, __slf.G.players.map(p => p.name + ":" + p.total).join(", ")]')
        r2 = await B.evaluate('() => __slf.G.players.map(p => p.total)')
        check(r2 == totals, f'Punkte nach dem Streichen nicht in Runde 2 übernommen: {totals} -> {r2}')
        out['errors'] = errs
        check(not errs, 'Seitenfehler')
        out['fails'] = fails
        print(json.dumps(out, ensure_ascii=False, indent=1))
        await b.close()
    sys.exit(1 if fails else 0)
asyncio.run(main())
