import os
from pathlib import Path
import sqlite3
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
sqlite3.connect(':memory:').executescript((root/'database/schema.sql').read_text())
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
    for width in (360,1280):
        page=browser.new_page(viewport={'width':width,'height':800})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        def navigate(name):
            dest=page.locator('nav').get_by_role('button',name=name,exact=True,include_hidden=True)
            if not dest.is_visible():
                page.click('#moreTabs')
            dest.click()
            assert page.locator('nav [aria-current]').inner_text()==name
            assert page.locator('#tabs').evaluate('el=>el.scrollWidth<=el.clientWidth')
            assert page.get_attribute('#moreTabs','aria-expanded')=='false'
        page.goto((root/'Omni.html').as_uri())
        assert page.locator("#view input").count()==0
        assert page.locator(".answer").inner_text()=="+5.6%"
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.locator('#chart select').select_option('3442')
        page.locator('.plot button').nth(6).click()
        assert '-13.68M' in page.inner_text('#readout')
        navigate('Asset')
        assert page.inner_text('#value')=='$318.3M'
        page.locator('.editModel summary').first.click()
        page.locator('input').fill('5')
        assert page.inner_text('#value')=='$382.0M'
        assert '-3.33%' in page.inner_text('body')
        assert page.get_by_text('Council adopted amended directions', exact=True).is_visible()
        page.get_by_text('Retail sales benchmark', exact=True).click()
        retail=page.locator('.public-evidence[open]').filter(has_text='Retail sales benchmark')
        assert '12-month retail sales change' in retail.inner_text()
        assert 'Toronto' in retail.inner_text()
        page.get_by_text('Site and parcel map', exact=True).click()
        assert page.locator('.site-evidence-map svg path').count()==4
        page.get_by_text('Dated leasing plans', exact=True).click()
        assert page.get_by_role('rowheader',name='0074').is_visible()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for i in range(30):
            page.select_option('select',index=i)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        navigate('Portfolio')
        assert page.locator('#list button').count()==30
        page.fill('#search','toronto')
        page.click('#list button')
        assert 'Suite 219' in page.inner_text('body')
        navigate('Notes')
        page.fill('#memo','check')
        page.click('section button')
        page.reload()
        navigate('Notes')
        assert page.input_value('#memo')=='check'
        for tab in ['Company','Radar','Insights','NAV','Map','Watch','Tenants','People','Filings','Forecast','Health','Sources','Portfolio','Asset','Notes']:
            navigate(tab)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
            if tab in ('Map','NAV','Company','Watch'):page.screenshot(path=f'/tmp/{tab}{width}.png')
            if tab=='Tenants':
                page.fill('[aria-label="Search brands"]','sephora')
                page.locator('.brand summary').first.click()
                assert page.locator('.brand[open] .line').count()==21
                page.select_option('[aria-label="Mall group"]','pf')
                assert page.locator('.brand strong').first.inner_text()=='20'
                page.fill('[aria-label="Search brands"]','nomatchesever')
                assert 'No matching names' in page.inner_text('#rankings')
            if tab=='Radar':
                page.get_by_label('Search all centres').fill('CF Market Mall')
                page.locator('#shortlist button').first.click()
                assert page.get_by_text('Planning Commission recommendation',exact=True).is_visible()
                page.get_by_text('Dated leasing plans',exact=True).click()
                assert page.get_by_role('heading',name='Changes in plan labels').is_visible()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                page.get_by_label('Search all centres').fill('')
            if tab=='People':
                assert page.locator('#roster button').count()==30
                page.locator('#roster button').first.click()
                assert 'Alex Avery' in page.inner_text('h1')
                for pos in range(30):
                    page.evaluate(f"person({pos})")
                    assert page.locator(".career li").count()>0
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),pos
                page.evaluate("person(-1)")
                page.locator(".firms summary").click()
                page.locator(".firms button").first.click()
                assert page.locator("#roster button").count()>1
                page.evaluate("needle='';person(-1)")
            if tab=='Forecast':
                _, five, ten = page.evaluate('publicData.bonds.rows.at(-1)')
                assert f'5.00% · {round((5-five)*100):+d} bps' in page.inner_text('#refinanceSpreads')
                page.get_by_label('Refinancing benchmark term').select_option('2')
                assert f'5.00% · {round((5-ten)*100):+d} bps' in page.inner_text('#refinanceSpreads')
                page.locator('.editModel summary').first.click()
                page.locator('input').nth(3).fill('6')
                assert f'6.00% · {round((6-ten)*100):+d} bps' in page.inner_text('#refinanceSpreads')
                value=page.inner_text('#bridge b:first-of-type')
                page.locator('input').nth(1).fill('5')
                assert value!=page.inner_text('#bridge b:first-of-type')
            if tab=='Filings':
                page.locator('select').first.select_option('0')
                assert '2022Q1' in page.inner_text('body')
            if tab=='NAV':
                page.locator('.editModel summary').first.click()
                old=page.inner_text('#summary b')
                page.locator('input').first.fill('8')
                assert page.inner_text('#summary b')!=old
                page.get_by_text('Reset assumptions').click()
                assert page.inner_text('#summary b')==old
            if tab=='Map':
                page.get_by_text('Ontario',exact=True).click()
                page.select_option('select','psf')
                page.locator('svg g').first.click()
                page.get_by_text('Clear selection').click()
            if tab=='Watch':
                for i in range(7):
                    page.locator('.chips button').nth(i).click()
                    assert page.locator('#matches .line').count()
                    page.fill('#find','nomatchesever')
                    assert page.inner_text('#hits')=='0 records'
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for tab in range(5):
            page.evaluate(f'inspect({tab})')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
            if tab==1:
                page.locator('.editModel summary').first.click()
                before=page.inner_text('#lossView')
                page.locator('input').first.fill('150')
                assert before!=page.inner_text('#lossView')
            if tab==2:
                page.locator('.editModel summary').first.click()
                before=page.inner_text('#thesisView')
                page.locator('input').first.fill('30')
                assert before!=page.inner_text('#thesisView')
            if tab==3:
                page.locator('.editModel summary').first.click()
                before=page.inner_text('#dealView')
                page.locator('input').last.fill('10')
                assert before!=page.inner_text('#dealView')
            if tab==4:
                page.get_by_text('FFO / unit growth',exact=True).click()
                assert 'SmartCentres' in page.inner_text('#view')
        for index in range(5):
            page.evaluate(f'launch({index})')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),index
            if index==0:
                page.locator(".dealBar:enabled").first.click()
                assert "Scarborough Town Centre" in page.inner_text("#dossier h2")
                assert page.locator("#dossier .dealTest").count()==6
                page.fill('[aria-label="Search all centres"]','southcentre')
                page.locator('#shortlist button').first.click()
                page.locator('#dossier summary').last.click()
                initial=page.inner_text('#underwriting')
                page.locator('#dossier input').last.fill('15')
                assert page.inner_text('#underwriting')!=initial
                page.locator('#dossier input').last.fill('0')
            if index==1:
                page.select_option('[aria-label="Research property"]','pmz-dufferin-mall')
                assert page.locator('.brand').count()>0
            if index==2:
                page.get_by_text('75 km',exact=True).click()
                assert page.locator('#view svg g[role=button]').count()>0
            if index==4:
                page.select_option('[aria-label="Earlier filing"]','2022Q1')
                assert '10,000' in page.inner_text('#view')
        assert not errors,errors
    browser.close()
print('PASS')
