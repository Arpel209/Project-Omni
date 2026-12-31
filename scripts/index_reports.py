"""Index page numbers only. Never execute or serve downloaded content."""
import json, re, subprocess, tempfile
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlsplit

root=Path(__file__).resolve().parents[1]/'database'
topics={'Bay space':r"\bHBC\b|Hudson.s Bay",'Outlook':r'guidance|outlook',
        'Transactions':r'acquisition|disposition','Refinancing':r'refinanc|maturities',
        'Legal':r'litigation|lawsuit|CCAA|contingencies','Development':r'redevelopment|densification'}
for asset in json.loads((root/'snapshots/2026-Q3.json').read_text())['assets']:
    topics[asset['id']]=re.escape(asset['name'])

def index(text):
    pages=text.split('\f')
    if 'primaris' not in text.lower():raise ValueError('Unexpected document')
    return {key:[n for n,p in enumerate(pages,1) if re.search(pattern,p,re.I)]
            for key,pattern in topics.items()}

if __name__=='__main__':
    dest=root/'pages.json'
    data=json.loads(dest.read_text())
    for period,url in json.loads((root/'reports.json').read_text()).items():
        if data.get(period,{}).get('url')==url and not data[period].get('partial'):continue
        if urlsplit(url).hostname not in ('s205.q4cdn.com','investors.primarisreit.com') or not url.startswith('https://'):raise ValueError(url)
        try:
            with urlopen(url,timeout=10) as res:pdf=res.read(30000001)
            if len(pdf)>30000000 or not pdf.startswith(b'%PDF'):raise ValueError()
            with tempfile.TemporaryDirectory() as d:
                result=subprocess.run(['pdftotext','-layout','-','-'],input=pdf,cwd=d,
                    stdout=subprocess.PIPE,timeout=10,check=True)
            data[period]={'url':url,'hits':index(result.stdout.decode())}
        except Exception as error:print(period,type(error).__name__)
    dest.write_text(json.dumps(data,sort_keys=True)+'\n')
