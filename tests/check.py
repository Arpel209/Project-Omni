import json
import os
from pathlib import Path
import sqlite3
from urllib.parse import unquote, urlsplit
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
sqlite3.connect(':memory:').executescript((root/'database/schema.sql').read_text())
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_BIN'),args=['--no-sandbox'])
    for width in (360,1280):
        page=browser.new_page(viewport={'width':width,'height':800})
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('https://www.tradingview-widget.com/**',lambda route: route.abort())
        def navigate(name):
            dest=page.locator('nav').get_by_role('button',name=name,exact=True,include_hidden=True)
            if not dest.is_visible():
                page.click('#moreTabs')
            dest.click()
            assert page.locator('nav [aria-current]').inner_text()==name
            assert page.locator('#tabs').evaluate('el=>el.scrollWidth<=el.clientWidth')
            assert page.get_attribute('#moreTabs','aria-expanded')=='false'
        page.goto(os.getenv('OMNI_TEST_URL') or (root/'Omni.html').as_uri())
        assert page.locator("#view input:visible").count()==0
        assert page.get_by_role('heading', name='Material developments', exact=True).is_visible()
        assert 'Closing to verify' in page.locator('.materialDesk > .materialGrid').inner_text()
        page.get_by_role('button',name='Full timeline →').focus()
        page.keyboard.press('Enter')
        assert page.get_by_text('Material event timeline',exact=True).is_visible()
        navigate('Company')
        assert 'CAD $'+format(page.evaluate('savedCompanyClose.price'),'.2f') in page.inner_text('#companyQuote')
        assert page.locator('#companyQuote time').get_attribute('datetime')==page.evaluate('savedCompanyClose.date')
        frame=page.get_by_title('PMZ.UN delayed TSX quote')
        if page.url.startswith('file:'):
            assert frame.count()==0
        else:
            source=urlsplit(frame.get_attribute('src'))
            assert source.hostname=='www.tradingview-widget.com'
            assert json.loads(unquote(source.fragment))['symbol']=='TSX:PMZ.UN'
            page.evaluate("Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'))")
            assert frame.count()==0
            assert 'CAD $'+format(page.evaluate('savedCompanyClose.price'),'.2f') in page.inner_text('#companyQuote')
            page.evaluate("delete navigator.onLine;window.dispatchEvent(new Event('online'))")
            assert frame.count()==1
        assert 'Indicated distribution yield' in page.inner_text('#investorPriceMetrics')
        assert page.evaluate('investorStats(savedCompanyClose.price).yield.toFixed(2)')+'%' in page.inner_text('#investorPriceMetrics')
        assert page.evaluate('investorStats(savedCompanyClose.price).forwardMultiple.toFixed(1)')+'×' in page.inner_text('#investorPriceMetrics')
        assert 'Saved close · '+page.evaluate('savedCompanyClose.label') in page.inner_text('#investorPriceBasis')
        page.get_by_text('Recalculate with a newer price',exact=True).click()
        price_form=page.get_by_role('form',name='Enter a unit price')
        price_form.get_by_role('spinbutton',name='Unit price (CAD)').fill('20')
        price_form.get_by_role('button',name='Calculate',exact=True).click()
        assert '4.65%' in page.inner_text('#investorPriceMetrics')
        assert 'Based on your entered price' in page.inner_text('#investorPriceBasis')
        price_form.get_by_role('spinbutton',name='Unit price (CAD)').fill('0')
        price_form.get_by_role('button',name='Calculate',exact=True).click()
        assert '4.65%' in page.inner_text('#investorPriceMetrics')
        price_form.get_by_role('button',name='Use saved close').click()
        assert page.evaluate('investorStats(savedCompanyClose.price).yield.toFixed(2)')+'%' in page.inner_text('#investorPriceMetrics')
        page.get_by_text('Recalculate with a newer price',exact=True).click()
        assert page.locator(".answer").inner_text()=="+5.6%"
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
        page.locator('#chart select').select_option('3442')
        page.locator('.plot button').nth(6).click()
        assert '-13.68M' in page.inner_text('#readout')
        page.get_by_role('button',name='Explore all quarters →').click()
        assert page.locator('#filingPlot button').count()==19
        assert '2026Q2' in page.inner_text('#filingPick')
        page.get_by_role('combobox',name='Filing chart metric').select_option('3437')
        first=page.locator('#filingPlot button').first
        first.click()
        assert first.get_attribute('aria-pressed')=='true'
        assert '2022Q1' in page.inner_text('#filingPick')
        assert 'Earlier quarter unavailable' in page.inner_text('#filingPick')
        assert page.locator('#filingPick a').get_attribute('href').startswith('https://')
        page.get_by_role('button',name='Use as From quarter').click()
        assert page.locator('#filingFrom').input_value()=='0'
        assert page.locator('#filingComparisonBody a').first.inner_text()=='2022Q1 ↗'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        theme=page.get_by_role('combobox',name='Theme',exact=True)
        assert theme.locator('option').count()==5
        market=page.locator('body').evaluate('el=>getComputedStyle(el).backgroundColor')
        palettes={market}
        for choice in ('obsidian','blueprint','folio','copper'):
            theme.select_option(choice)
            page.wait_for_function('(choice)=>document.documentElement.dataset.theme===choice',arg=choice)
            page.wait_for_timeout(500)
            palettes.add(page.locator('body').evaluate('el=>getComputedStyle(el).backgroundColor'))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(palettes)==5
        theme.select_option('blueprint')
        page.wait_for_function("document.documentElement.dataset.theme==='blueprint'")
        page.reload()
        assert theme.input_value()=='blueprint'
        assert page.locator('html').get_attribute('data-theme')=='blueprint'
        navigate('Executive')
        for workspace in ('Command Centre','Portfolio','Investments','Leasing','Capital Markets','Research'):
            page.get_by_role('group',name='Executive workspaces').get_by_role('button',name=workspace,exact=True).click()
            assert page.get_by_role('heading',name=workspace,exact=True).is_visible()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),workspace
            if workspace=='Capital Markets':
                assert page.get_by_role('heading',name='Refinancing ladder',exact=True).is_visible()
                assert '$9.3M' in page.locator('.refiRows').inner_text()
            if workspace=='Leasing':
                assert page.get_by_role('heading',name='Retailer distress leads',exact=True).is_visible()

        page.get_by_role('group',name='Executive workspaces').get_by_role('button',name='Investments',exact=True).click()
        assert page.locator('.oracleAudit').is_visible()
        assert 'Top-five event recall' in page.inner_text('.oracleAudit')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.locator('.oracleAudit').scroll_into_view_if_needed()
        page.screenshot(path=f'/tmp/OmniOracle{width}.png')
        page.get_by_role('combobox',name='Oracle filter').select_option('all')
        page.get_by_role('searchbox',name='Search acquisition oracle').fill('xyz-nonexistent')
        assert 'No matches' in page.inner_text('#oracleRows')
        page.get_by_role('searchbox',name='Search acquisition oracle').fill('Southcentre')
        assert 'Southcentre Mall' in page.inner_text('#oracleRows')
        page.get_by_role('combobox',name='Executive perspective').select_option('15')
        assert page.get_by_role('combobox',name='Retailer geography').input_value()=='west'
        navigate('News')
        assert page.get_by_role('heading',name='News',exact=True).is_visible()
        assert page.locator('.headlineLead a').count()==1
        assert page.locator('.headlineLead a').get_attribute('href').startswith('https://')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        page.screenshot(path=f'/tmp/OmniNewsRetro{width}.png')
        news=page.get_by_role('group',name='Filter news')
        news.get_by_role('button',name='Primaris',exact=True).click()
        assert news.get_by_role('button',name='Primaris',exact=True).get_attribute('aria-pressed')=='true'
        assert page.locator('.headline p').count()>0
        assert all('Issuer release' in text or 'issuer release' in text for text in page.locator('.headline p').all_text_contents())
        news.get_by_role('button',name='Deals',exact=True).click()
        assert page.locator('.headlineLead').count()==1
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        theme.select_option('meridian')
        page.wait_for_function("document.documentElement.dataset.theme==='meridian'")
        page.wait_for_timeout(500)
        navigate('Asset')
        assert page.inner_text('#value')=='$318.3M'
        observed=page.get_by_text('In-place occupancy ·',exact=False).first
        observed.click()
        assert observed.locator('..').locator('a').count()>1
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
            page.select_option('#view select',index=i)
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
        page.route('**/map/',lambda route: route.fulfill(status=200,body='Operator map fixture'))
        page.route('**/*.pdf',lambda route: route.fulfill(status=200,body='Published floor plan fixture'))
        navigate('Floor plans')
        assert page.get_by_label('Choose a mall for floor plans').locator('option').count()==27
        assert page.locator('#nativeFloor').count()==1
        page.get_by_role('button',name='Expand map',exact=True).click()
        assert 'floorExpanded' in page.locator('#floorWorkspace').get_attribute('class')
        page.get_by_role('button',name='Side-by-side view',exact=True).click()
        page.get_by_label('Show',exact=True).select_option('directory')
        page.get_by_label('Find a store or suite').fill('Anna Bella')
        page.locator('#floorResults').get_by_role('button',name='Anna Bella',exact=False).click()
        assert 'Operator sitemap' in page.inner_text('#floor-store-name')
        assert 'Suite, floor and area are unverified' in page.inner_text('#floor-store-name')
        page.get_by_label('Find a store or suite').fill('')
        page.get_by_label('Show',exact=True).select_option('all')
        page.get_by_role('button',name='Clickable outlines',exact=True).click()
        page.get_by_role('button',name='Walmart · suite 0450',exact=True).press('Enter')
        assert '143,211 ft²' in page.inner_text('#floor-store-name')
        assert '416-537-2561' in page.inner_text('#floor-store-name')
        assert page.get_by_role('button',name='Walmart · suite 0450',exact=True).get_attribute('aria-pressed')=='true'
        page.get_by_role('button',name='Zoom in').click()
        assert page.locator('#nativeFloor').get_attribute('width')=='150%'
        page.get_by_role('button',name='P1',exact=True).click()
        assert page.locator('#nativeFloor').get_attribute('width')=='100%'
        page.get_by_label('Find a store or suite').fill('0074')
        page.locator('#floorResults').get_by_role('button',name='Subway',exact=False).click()
        assert '503 ft²' in page.inner_text('#floor-store-name')
        assert page.get_by_role('button',name='Ground',exact=True).get_attribute('aria-pressed')=='true'
        page.get_by_label('Find a store or suite').fill('unmatchable-store-123')
        assert 'No matching stores' in page.inner_text('#floorResults')
        page.get_by_label('Choose a mall for floor plans').select_option('cf-market-mall-calgary-ab')
        page.get_by_role('button',name='Level 2',exact=True).click()
        page.get_by_role('button',name='Clickable outlines',exact=True).click()
        page.get_by_role('button',name='Zara · suite W150',exact=True).press('Enter')
        assert '18,701 ft²' in page.inner_text('#floor-store-name')
        page.get_by_role('button',name='Same suite on Level 1 →').click()
        assert '11,662 ft²' in page.inner_text('#floor-store-name')
        page.get_by_label('Find a store or suite').fill('F004A')
        page.locator('#floorResults').get_by_role('button',name='Sephora',exact=False).click()
        assert 'Historical plan' in page.inner_text('#floor-store-name')
        assert '8,196 ft²' in page.inner_text('#floor-store-name')
        page.get_by_label('Choose a mall for floor plans').select_option('pmz-conestoga-mall')
        assert page.get_by_role('link',name='Open the operator map in a new tab',exact=False).get_attribute('href')=='https://conestogamall.com/map/'
        operator=page.get_by_title('Operator’s interactive mall map')
        assert operator.count()==(0 if page.url.startswith('file:') else 1)
        page.get_by_label('Find a store or suite').fill('apple')
        page.locator('#floorResults').get_by_role('button',name='Apple',exact=False).click()
        assert 'area are unverified' in page.inner_text('#floor-store-name')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        for tab in ['Company','Radar','Insights','NAV','Map','Watch','Tenants','People','Filings','Forecast','Health','Sources','Portfolio','Asset','Notes']:
            navigate(tab)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),tab
            if tab in ('Map','NAV','Company','Watch'):page.screenshot(path=f'/tmp/{tab}{width}.png')
            if tab=='Company':
                assert page.locator('#peerScorecard').count()==1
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
                assert page.locator('#roster button').count()==32
                page.locator('#roster button').first.click()
                assert 'Alex Avery' in page.inner_text('h1')
                for pos in range(32):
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
                page.locator('#filingFrom').select_option('0')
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
                page.select_option('#view select','psf')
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
                scorecard=page.locator('#peerScorecard')
                assert 'SmartCentres' in scorecard.inner_text()
                scorecard.get_by_role('combobox',name='REIT comparison metric').select_option('growth')
                scorecard.get_by_role('button',name='Choice Properties',exact=False).click()
                assert 'Choice Properties' in page.inner_text('#peerReadout')
                assert 'Diluted FFO' in page.inner_text('#peerReadout')
                assert page.locator('#peerReadout a').get_attribute('href').startswith('https://')
                scorecard.get_by_text('Three-year trends and financing capacity',exact=True).click()
                assert '2024' in scorecard.inner_text()
                scorecard.get_by_text('U.S. mall operating benchmarks',exact=True).click()
                assert 'Aligned figures pending review' in scorecard.inner_text()
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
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
                assert page.locator('.rateSensitivity .metricBar').count()==3
                page.get_by_role('spinbutton',name='Borrowing rate (%)',exact=True).fill('20')
                assert page.locator('.rateSensitivity .metricBar').count()==2
                assert '20.0%' in page.inner_text('.rateSensitivity')
                page.locator('#dossier input').last.fill('15')
                assert page.inner_text('#underwriting')!=initial
                page.locator('#dossier input').last.fill('0')
                assert 'Check the scenario inputs' in page.inner_text('#underwriting')
                page.locator('#dossier input').last.fill('50')
                assert 'Check the scenario inputs' not in page.inner_text('#underwriting')
                page.get_by_text('Who else could buy?',exact=True).click()
                assert 'KingSett Capital' in page.inner_text('#dossier')
                page.locator('#dossier').get_by_text('Thesis tracker',exact=False).click()
                assert 'Walmart announced' in page.inner_text('#dossier')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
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
    # Guard against clipped navigation and intersecting interactive targets across editions.
    page=browser.new_page(reduced_motion='reduce')
    page.route('https://**/*',lambda route: route.abort())
    page.goto(os.getenv('OMNI_TEST_URL') or (root/'Omni.html').as_uri())
    control_geometry = """
        () => {
          const controls = [...document.querySelectorAll('#tabs button, #view button, #view a[href]')]
          const visible = controls.filter(control => {
            for (let parent = control.parentElement; parent; parent = parent.parentElement) {
              if (parent.matches('details:not([open])') &&
                  !parent.querySelector(':scope > summary')?.contains(control)) return false
            }
            return getComputedStyle(control).visibility === 'visible'
          })
          const rectangles = visible.flatMap(control => [...control.getClientRects()]
            .filter(rect => rect.width && rect.height).map(rect => ({control, rect})))
          rectangles.sort((a, b) => a.rect.top - b.rect.top)
          const label = control => control.textContent.trim().slice(0, 50)
          for (let i = 0; i < rectangles.length; i++) {
            const {control, rect} = rectangles[i]
            const nav = control.closest('#tabs')
            if (nav && control.scrollWidth > control.clientWidth + 1) return 'Clipped: ' + label(control)
            for (let j = i + 1; j < rectangles.length && rectangles[j].rect.top < rect.bottom - 2; j++) {
              const {control: other, rect: next} = rectangles[j]
              if (control === other || control.contains(other) || other.contains(control) ||
                  nav !== other.closest('#tabs')) continue
              if (Math.min(rect.right, next.right) - Math.max(rect.left, next.left) > 2)
                return 'Overlapping controls: ' + label(control) + ' / ' + label(other)
            }
          }
          return ''
        }
    """
    for width in (320, 360, 768, 1024, 1440):
        page.set_viewport_size({'width':width,'height':850})
        for edition in ('meridian','obsidian','blueprint','folio','copper'):
            page.select_option('#themeChoice',edition)
            for route in range(18):
                page.evaluate('(route)=>show(route)',route)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(edition,width,route)
                collision=page.evaluate(control_geometry)
                assert not collision,(edition,width,route,collision)
            page.evaluate('show(0)')
            for summary in ('More reviewed developments','Recalculate with a newer price'):
                page.get_by_text(summary,exact=True).click()
            assert not page.evaluate(control_geometry),(edition,width,'open Company disclosures')
            if width < 1024:
                page.locator('#moreTabs').click()
                assert page.locator('#extraTabs').get_by_role('button',name='Floor plans',exact=True).is_visible()
                assert not page.evaluate(control_geometry),(edition,width,'expanded navigation')
                page.keyboard.press('Escape')
                assert page.locator('#moreTabs').evaluate('el=>document.activeElement===el')
    page.close()
    browser.close()
print('PASS')
