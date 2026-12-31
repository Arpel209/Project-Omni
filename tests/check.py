from pathlib import Path
import sqlite3
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
sqlite3.connect(':memory:').executescript((root/'database/schema.sql').read_text())
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--no-sandbox'])
    for width in (360,1280):
        page=browser.new_page(viewport={'width':width,'height':800})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto((root/'Omni.html').as_uri())
        assert page.inner_text('#value')=='$318.3M'
        page.locator('input').fill('5')
        assert page.inner_text('#value')=='$382.0M'
        assert '-3.33%' in page.inner_text('body')
        for i in range(10):
            page.select_option('select',str(i))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.get_by_text('Compare',exact=True).click()
        assert page.locator('#list button').count()==10
        page.fill('#search','toronto')
        page.click('#list button')
        assert 'Suite 219' in page.inner_text('body')
        page.get_by_text('Research',exact=True).click()
        page.fill('#memo','check')
        page.click('section button')
        page.reload()
        page.get_by_text('Research',exact=True).click()
        assert page.input_value('#memo')=='check'
        assert not errors,errors
    browser.close()
print('PASS')
