"""Collect public news leads; preserve prior observations on error. No bid/lease inference."""
import json,datetime,re,unicodedata,concurrent.futures
from pathlib import Path
from urllib.request import urlopen,Request
from urllib.parse import quote,urlsplit
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree as ET
ROOT=Path(__file__).resolve().parents[1]/'database'
DEST=ROOT/'executiveSignals.json'
PATTERNS={
 'property':r'opening|clos(?:e|ing|ure)|redevelop|renovat|permit|rezon|construction|expan|flood|transit|parking|démolition|ouverture',
 'retail':r'opening|clos(?:e|ing|ure)|expan|new store|bankrupt|receivership|restructur|faillite|ouverture|fermeture',
 'owner':r'portfolio|sale|sold|dispos|buy|acqui|financ|joint venture|redevelop|invest',
 'corporate':r'primaris|retail|REIT|bankrupt|insolven|CCAA|regulation|sustainab|emission|tax|leasing'}
def key(text):
    return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',text.lower()))
def tasks(root=ROOT):
    assets=json.loads((root/'snapshots/2026-Q3.json').read_text())['assets']
    tasks=[('property:'+a['id'],a['name'],'property') for a in assets if a['type']=='Enclosed' or a['id']=='pmz-upper-canada']
    owners=['Oxford Properties','Cadillac Fairview','KingSett Capital','AIMCo','Ivanhoé Cambridge','Westcliff','Montez Corporation','Ontario Pension Board','OMERS','CPP Investments','Brookfield Properties','QuadReal Property Group']
    brands=['Sephora','Aritzia','Roots','Walmart Canada','Canadian Tire','Lululemon','Uniqlo','H&M','Indigo','Dollarama','Sport Chek','Toys R Us','Hudson’s Bay','Simons','Winners','Bath & Body Works','Reitmans','GoodLife Fitness','Boathouse','Best Buy Canada','Food Basics','No Frills','Giant Tiger','Decathlon','Miniso','Skechers','Sleep Country','Old Navy','Ardene','Shoppers Drug Mart']
    tasks += [('owner:'+key(n),n,'owner') for n in owners]
    tasks += [('retail:'+key(n),n,'retail') for n in brands]
    tasks += [('corporate:primaris','Primaris REIT','corporate'),('corporate:retail','Canadian retail','corporate'),('corporate:ccaa','CCAA','corporate'),('corporate:commercial','Canadian commercial real estate','corporate')]
    return tasks
def merge(previous,items,checked,name,category):
    old=previous or {}
    if items is None:return {'name':name,'category':category,'checked':checked,'ok':old.get('ok'),'items':old.get('items',[])}
    seen={key(x[2]):x for x in old.get('items',[])}
    for x in items:seen.setdefault(key(x[2]),x)
    return {'name':name,'category':category,'checked':checked,'ok':checked,'items':sorted(seen.values(),reverse=True)[:12]}
def read(task,day):
    k,name,category=task
    topics={'property':'(opening OR closed OR redevelopment OR renovation OR zoning OR permits)','retail':'(opening OR closure OR expansion OR bankruptcy OR stores)','owner':'(sale OR acquisition OR disposition OR refinancing OR portfolio)','corporate':'(REIT OR retail OR regulation OR insolvency OR sustainability)'}
    query='"'+name+'" Canada '+topics[category]+' when:180d'
    url='https://news.google.com/rss/search?q='+quote(query)+'&hl=en-CA&gl=CA&ceid=CA:en'
    try:
        with urlopen(Request(url,headers={'User-Agent':'Omni public research'}),timeout=10) as response:
            items=ET.fromstring(response.read(1500000)).findall('./channel/item')
        out=[]
        for i in items:
            title=' '.join(i.findtext('title','').split())[:220]; link=i.findtext('link','')
            date=parsedate_to_datetime(i.findtext('pubDate')).date()
            if not 0<=(day-date).days<=180 or key(name) not in key(title) or not re.search(PATTERNS[category],title,re.I):continue
            if urlsplit(link).scheme!='https' or urlsplit(link).hostname!='news.google.com' or not urlsplit(link).path.startswith('/rss/articles/'):continue
            out.append([date.isoformat(),day.isoformat(),title,link])
        return k,name,category,out[:8]
    except Exception:return k,name,category,None
def main():
    state=json.loads(DEST.read_text()) if DEST.exists() else {'feeds':{}}
    feeds=state['feeds']; day=datetime.date.today()
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for k,name,category,items in pool.map(lambda x:read(x,day),tasks()):
            feeds[k]=merge(feeds.get(k),items,day.isoformat(),name,category)
    tmp=DEST.with_suffix('.tmp')
    tmp.write_text(json.dumps(state,indent=1,ensure_ascii=False)+'\n')
    tmp.replace(DEST)
if __name__=='__main__':main()
