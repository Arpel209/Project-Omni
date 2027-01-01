import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from executive_signals import tasks,merge
ts=tasks()
assert len(ts)==len({t[0] for t in ts})
assert len([t for t in ts if t[2]=='retail'])>=30
assert len([t for t in ts if t[2]=='property'])>=20
old=merge(None,[['2026-01-01','2026-01-02','Retailer opens','https://news.google.com/rss/articles/x']],'2026-01-02','Retailer','retail')
bad=merge(old,None,'2026-01-03','Retailer','retail')
assert bad['ok']=='2026-01-02' and bad['checked']=='2026-01-03' and bad['items']==old['items']
dup=merge(bad,[['2026-01-01','2026-01-04','Retailer opens','https://news.google.com/rss/articles/y']],'2026-01-04','Retailer','retail')
assert dup['ok']=='2026-01-04' and dup['items']==old['items']
print('PASS executive task uniqueness, retained last known good and headline deduplication')
