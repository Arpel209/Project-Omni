"""Extract reproducible word rates and PDF page references, never raw PDF text."""
from index_reports import root
import json,re,subprocess,concurrent.futures
from urllib.request import urlopen
from urllib.parse import urlsplit
patterns={'Conditional language':r'\b(?:may|could|might|subject to)\b','Commitments':r'\b(?:will|committed to|on track)\b','Adjustments':r'\b(?:adjustments?|non.recurring|one.time)\b','Credit stress':r'\b(?:arrears|bad debt|insolvency|bankruptcy|credit loss\w*)\b','Lease risk':r'\b(?:vacancy|vacant|lease expir\w*|rent abatement)\b','Capital recycling':r'\b(?:disposition\w*|divest\w*|monetiz\w*)\b','Liquidity':r'\b(?:liquidity|covenants?|refinanc\w*)\b','Guidance':r'\b(?:guidance|outlook|target\w*)\b'}
def extract(text):
    pages=text.split('\f')
    if 'primaris' not in text.lower():raise ValueError()
    data={}
    for name,p in patterns.items():
        counts=[len(re.findall(p,s,re.I)) for s in pages]
        data[name]=[sum(counts),[i+1 for i,n in enumerate(counts) if n][:6]]
    return [len(text.split()),data]
def scan(pair):
    q,url=pair
    if urlsplit(url).hostname not in ('s205.q4cdn.com','investors.primarisreit.com') or not url.startswith('https://'):return
    try:
        with urlopen(url,timeout=20) as res:pdf=res.read(30000001)
        if len(pdf)>30000000 or not pdf.startswith(b'%PDF'):return
        text=subprocess.run(['pdftotext','-layout','-','-'],input=pdf,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=15,check=True).stdout.decode()
        return q,[url,*extract(text)]
    except Exception:print('Unavailable',q)
if __name__=='__main__':
    dest=root/'language.json'
    data=json.loads(dest.read_text()) if dest.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        for row in pool.map(scan,[(k,u) for k,u in json.loads((root/'reports.json').read_text()).items() if data.get(k,[None])[0]!=u]):
            if row:data[row[0]]=row[1]
    dest.write_text(json.dumps(data,sort_keys=True)+'\n')
