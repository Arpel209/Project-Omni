from pathlib import Path
root = Path(__file__).resolve().parent
app = root / 'app'
html = (app/'index.html').read_text()
html = html.replace('<link rel=stylesheet href="style.css">','<style>'+(app/'style.css').read_text()+'</style>')
for name in ['data.js','geography.js','research.js','valuation.js','map.js','company.js','intel.js','careers.js','tenants.js','insights.js','radar.js','strategy.js','public-data.js','app.js']:
    html = html.replace(f'<script src={name}></script>', '<script>'+(app/name).read_text()+'</script>')
(root/'Omni.html').write_text(html)
