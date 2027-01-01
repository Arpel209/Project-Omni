"""Read-only public monitors. Preserve the last good rows on error."""
from concurrent.futures import ThreadPoolExecutor
from history import db,publish,pack
from urllib.request import urlopen,Request
from urllib.parse import urlsplit,unquote
from datetime import datetime
from email.utils import parsedate_to_datetime
from zoneinfo import ZoneInfo
import xml.etree.ElementTree as ET
import csv,io,re,html,json
today=datetime.now(ZoneInfo('America/Toronto')).date().isoformat()
urls={
'Primaris':'https://investors.primarisreit.com/rss/pressrelease.aspx',
'Toronto':'https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/108c2bd1-6945-46f6-af92-02f5658ee7f7/resource/dfce3b7b-4f17-4a9d-9155-5e390a5ffa97/download/building-permits-active-permits.csv',
'CCAA':'https://ised-isde.canada.ca/site/office-superintendent-bankruptcy/en/ccaa-records-2021-to-present?wbdisable=true',
'Insiders':'https://pro.ceo.ca/api/sedi?symbol=pmz',
'Dufferin':'https://www.dufferinmall.ca/sitemap.xml',
'Devonshire':'https://www.devonshiremall.com/sitemap.xml',
'Conestoga':'https://www.conestogamall.com/sitemap.xml'}
from history import root
for pid,host in json.loads((root/'database/directories.json').read_text()).items():
    if 'https://www.'+host+'/sitemap.xml' not in urls.values():urls[pid]='https://www.'+host+'/sitemap.xml'
def clean(s):
    return ' '.join(html.unescape(re.sub('<[^>]*>',' ',s)).split())[:180]
def parse(feed,raw):
    if feed=='Primaris':
        for item in ET.fromstring(raw).findall('.//item'):
            link=item.findtext('link')
            if link.startswith('https://investors.primarisreit.com/'):
                yield [link,parsedate_to_datetime(item.findtext('pubDate')).date().isoformat(),clean(item.findtext('title'))]
    elif feed=='Toronto':
        for a in csv.DictReader(io.StringIO(raw.decode('utf-8-sig',errors='replace'))):
            if [a[k].strip().upper() for k in ['STREET_NUM','STREET_NAME','STREET_TYPE']]==['900','DUFFERIN','ST']:
                yield [a['PERMIT_NUM']+' / '+a['REVISION_NUM'],a['APPLICATION_DATE'][:10],clean(a['WORK']+' · '+a['STATUS'])]
    elif feed=='CCAA':
        for tr in re.findall(r'<tr[^>]*>(.*?)</tr>',raw.decode(),re.S):
            a=re.search(r'<a [^>]*href="(https://ised-isde.canada.ca/[^"]+)"[^>]*>(.*?)</a>',tr,re.S)
            date=re.search(r'datetime="([0-9-]+)',tr)
            if a and date:yield [a[1],date[1],clean(a[2])]
    elif feed=='Insiders':
        for tr in re.findall(r'<tr class="filing-row[^"]*">(.*?)</tr>',raw.decode(),re.S):
            cells=[clean(v) for v in re.findall(r'<td[^>]*>(.*?)</td>',tr,re.S)]
            if len(cells)<5 or 'Primaris Real Estate' not in cells[1]:continue
            dates=re.findall(r'\d{4}-\d{2}-\d{2}',cells[0])
            yield [cells[0]+' '+cells[2],dates[0],cells[2].split(' - ')[0].rstrip(' 1234567890')+' · '+cells[3]+' · '+cells[4]+' · Tx '+dates[-1]]
    else:
        host=urlsplit(urls[feed]).hostname.removeprefix('www.')
        for e in ET.fromstring(raw).findall('.//{*}loc'):
            p=urlsplit(e.text)
            if p.hostname and p.hostname.removeprefix('www.')==host and p.scheme=='https' and re.fullmatch(r'/(?:en/|fr/)?(?:stores|store|boutiques|boutique|shops)/[^/]+/?',p.path):
                yield [e.text,'',re.sub(r'-[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$','',unquote(p.path.rstrip('/').split('/')[-1])).replace('-',' ').title()]
def feed_items(feed,raw):
    items=sorted(parse(feed,raw),key=lambda a:(a[1],a[2]),reverse=feed in ['Toronto','CCAA','Primaris','Insiders'])
    if feed.startswith("pmz-"):
        items=list({re.sub(r"^/(en|fr)/","/",urlsplit(row[0]).path):row for row in items}.values())
    if not items:raise ValueError('unrecognized or empty response')
    return items

def update(feed,items):
    previous=db.execute('SELECT items FROM watch WHERE feed=?',(feed,)).fetchone()
    if previous and previous[0]!="[]":
        before=json.loads(previous[0])
        if len(items)<len(before)*.45:raise ValueError('unexpected size drop')
        old_rows,new_rows=set(map(tuple,before)),set(map(tuple,items))
        log = ((feed,today,kind,pack(row))
               for kind,rows in [('New or revised',new_rows-old_rows),('No longer listed',old_rows-new_rows)]
               for row in sorted(rows))
        db.executemany('INSERT OR IGNORE INTO change_log VALUES(?,?,?,?)',log)
    else:
        db.execute('INSERT INTO change_log VALUES(?,?,?,?)',(feed,today,'Baseline',str(len(items))))
    db.execute('INSERT OR REPLACE INTO watch VALUES (?,?,?,?)',(feed,today,today,pack(items)))
    print(feed,len(items))
def load_feed(pair):
    feed,url=pair
    try:
        request=Request(url,headers={'User-Agent':'Omni personal research monitor/1.0'})
        with urlopen(request,timeout=15 if feed.startswith('pmz-') else 75) as res:
            data=res.read(100000001)
        if len(data)>100000000:
            raise ValueError('feed too large')
        return feed,feed_items(feed,data),None
    except Exception as err:
        return feed,None,type(err).__name__

def main():
    # Network and parsing run in parallel. Apply changes in the original feed order.
    with ThreadPoolExecutor(max_workers=4) as pool:
        for feed,items,error in pool.map(load_feed,urls.items()):
            if error is None:
                try:
                    update(feed,items)
                    continue
                except ValueError as err:
                    error=type(err).__name__
            print('Unavailable',feed,error)
            db.execute("INSERT INTO watch VALUES(?,?,NULL,'[]') ON CONFLICT(feed) DO UPDATE SET checked=excluded.checked",(feed,today))
    publish()

if __name__=='__main__':main()
