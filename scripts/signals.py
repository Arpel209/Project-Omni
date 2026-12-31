"""Public Canadian news leads. Keep first observation and preserve prior hits on failure."""
import json,re,datetime,unicodedata,concurrent.futures
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import quote,urlsplit
from xml.etree import ElementTree
root=Path(__file__).resolve().parents[1]/'database'
dest=root/'signals.json'
today=datetime.date.today()
def key(s):
    return re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
def local(k,title):
    if k.startswith('scarborough-town'):return bool(re.search('Toronto|Ontario|Oxford|AIMCo|Metrolinx|Canada',title,re.I))
    return not re.search('Leeds|Yorkshire|pound|UK |This is the Coast|\bEngland\b',title,re.I)
def classify(title):
    for label,pattern in [
        ('Outcome to verify',r'\b(sold|sells|acquires?|purchases?|bought|acquisition|acheté|vendu|buys)\b'),
        ('Marketing lead',r'\b(for sale|goes to market|on the market|seeks buyer|listed for sale|explores sale|à vendre|mise en vente)\b'),
        ('Capital event',r'refinanc|mortgage|receivership|creditor protection|joint venture|co-owner|hypothèque'),
        ('Site plans',r'redevelop|rezoning|demolition|rezone|réaménagement|former (hudson|bay)')]:
        if re.search(pattern,title,re.I):return label
def read(pair):
    k,n=pair
    q='"'+n.removeprefix('CF ')+'" (sale OR acquisition OR refinancing OR redevelopment OR sold OR vente OR mortgage) when:365d'
    url='https://news.google.com/rss/search?q='+quote(q)+'&hl=en-CA&gl=CA&ceid=CA:en'
    try:
        with urlopen(url,timeout=12) as res:items=ElementTree.fromstring(res.read(1500000)).findall('./channel/item')
        out=[]
        for item in items:
            title=item.findtext('title','')[:220]
            link=item.findtext('link','')
            when=parsedate_to_datetime(item.findtext('pubDate')).date()
            label=classify(title)
            if not local(k,title) or not label or not link.startswith('https://news.google.com/rss/articles/') or not 0<=(today-when).days<=365:continue
            if key(n.removeprefix('CF ')) not in key(title):continue
            out.append([str(when),str(today),label,title,link])
        return k,out[:5]
    except Exception:return k,None
if __name__=='__main__':
    rows=json.loads((root/'competition.json').read_text())['rows']
    state=json.loads(dest.read_text()) if dest.exists() else {}
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for k,items in pool.map(read,[(r[0],r[1]) for r in rows if r[2] or r[1] in ('Fairview Park','Oakville Place')]):
            old=state.get(k,[None,None,[]])
            seen={key(x[3]):x for x in old[2] if local(k,x[3])}
            for item in items or []:seen.setdefault(key(item[3]),item)
            state[k]=[str(today),old[1] if items is None else str(today),sorted(seen.values(),reverse=True)[:8]]
    dest.write_text(json.dumps(state,ensure_ascii=False,sort_keys=True,indent=1)+'\n')
