import re
from pathlib import Path

root = Path(__file__).resolve().parent
app = root / 'app'
template = (app / 'index.html').read_text()
asset_tag = re.compile(r'<link rel=stylesheet href="style\.css">|<script src=([\w-]+\.js)></script>', re.ASCII)


def inline_asset(match):
    name = match[1]
    if name:
        return '<script>' + (app / name).read_text() + '</script>'
    return '<style>' + (app / 'style.css').read_text() + '</style>'


html = asset_tag.sub(inline_asset, template)
output = root / 'Omni.html'
if not output.exists() or output.read_bytes() != html.encode('utf-8'):
    output.write_text(html, encoding='utf-8')
