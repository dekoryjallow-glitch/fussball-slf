"""SLF_WEB=1 node pipeline/build-web.mjs und SLF_DEV=1 node test/dev-server.mjs 8790"""
import os
from playwright.sync_api import sync_playwright

base = 'http://localhost:8790'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append(r.url) if r.status >= 400 else None)
    for path in ['/start', '/start/']:
        page.goto(base + path)
        page.wait_for_function('document.querySelector(".print img").naturalWidth > 0')
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
    page.click('.trial')
    for answer in ['Mestalla', 'Zählt nicht', 'Zählt', 'Pep Guardiola', 'Je 5']:
        page.get_by_role('button', name=answer, exact=True).click()
        assert 'Richtig!' in page.inner_text('#verdict')
        if answer != 'Je 5':
            page.click('#next')
    assert page.inner_text('#tally') == '5 von 5 richtig!'
    page.click('#next')
    page.click('#options button:first-child')
    assert page.inner_text('#points') == '0 Treffer'
    page.locator('summary').first.click()
    assert page.locator('details[open] p').first.is_visible()
    for mode, selector in [('beitreten','#btnJoin'), ('online','#btnCreate'), ('lokal','#countSeg'),
                           ('daily','#intro'), ('solo','#btnPlay'), ('','#friends')]:
        page.goto(base + '/start/')
        link = '../?modus=' + mode if mode else '../'
        page.locator(f'a[href="{link}"]').first.click()
        page.wait_for_selector(selector, timeout=60000)
        print(mode or 'Spiel', 'OK', flush=True)
    assert not errors, errors
    browser.close()
