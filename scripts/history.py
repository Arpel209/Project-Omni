"""Materialize reviewed observations, preserve prior snapshots and publish a safe projection."""
import json,sqlite3,hashlib,datetime,re,calendar
from pathlib import Path
root=Path(__file__).resolve().parents[1]
db=sqlite3.connect(root/'database/omni.sqlite')
db.execute('PRAGMA foreign_keys=ON')
if not db.execute("SELECT 1 FROM sqlite_master WHERE name='company'").fetchone():
    db.executescript((root/'database/schema.sql').read_text())
db.executescript("""
CREATE TABLE IF NOT EXISTS snapshot(id TEXT PRIMARY KEY, digest TEXT, payload TEXT);
CREATE TABLE IF NOT EXISTS series(metric TEXT, period_end TEXT, amount REAL, source TEXT REFERENCES document, PRIMARY KEY(metric,period_end,source));
CREATE TABLE IF NOT EXISTS change_log(feed TEXT, day TEXT, event TEXT, detail TEXT, PRIMARY KEY(feed,day,event,detail));
CREATE TABLE IF NOT EXISTS watch(feed TEXT PRIMARY KEY,checked TEXT,ok TEXT,items TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS facts ON observation(property_id, metric, period_end,source,basis) WHERE supersedes IS NULL;
""")
def snapshot(key):
    data=(root/'database/snapshots'/f'{key}.json').read_text()
    sig=hashlib.sha256(data.encode()).hexdigest()
    db.execute('INSERT OR IGNORE INTO snapshot VALUES(?,?,?)',(key,sig,data))
    saved,payload=db.execute('SELECT digest,payload FROM snapshot WHERE id=?',(key,)).fetchone()
    if sig!=saved: raise ValueError('Create a separate revision instead of overwriting '+key)
    return json.loads(payload)
def imports():
    q=snapshot('2026-Q3')
    first=snapshot('2026-Q1')
    db.execute("INSERT OR IGNORE INTO company VALUES ('PMZ.UN','Primaris REIT')")
    for i,(url,_,_) in enumerate(q['sources']):
        db.execute("INSERT OR IGNORE INTO document VALUES (?,?,NULL,'2026-12-30')",(str(i),url))
    for k,values in q['series'].items():
        for i,v in enumerate(values):
            year,m=divmod(11+3*i,12)
            y=2024+year
            end=datetime.date(y,m+1,calendar.monthrange(y,m+1)[1])
            db.execute("INSERT OR IGNORE INTO series VALUES(?,?,?, '0')",(k,end.isoformat(),v))
    for a in q['assets']:
        key=a['id']
        db.execute('INSERT OR IGNORE INTO property VALUES(?,?,?)',(key,a['name'],a['city']))
        upper=key=='pmz-upper-canada'
        def add(k,v,date,unit,src,page,base='property',grade='reported'):
            if v is None:return
            db.execute('INSERT OR IGNORE INTO observation(property_id,metric,period_end,value,unit,basis,source,locator,evidence) VALUES(?,?,?,?,?,?,?,?,?)',(key,k,date,v,unit,base,str(src),page,grade))
        for period in (1,3):
            if period==1 and key not in first:continue
            occ,s,p,prev,old,noi=first[key] if period==1 else [a['occ'],*a['sales'],a.get('noi')]
            src=7 if period==1 else (1 if upper or a['type']!='Enclosed' else 0)
            day='2026-03-31' if period==1 else '2026-09-30'
            loc='Presentation · asset list' if src==1 else 'Tenant sales table'
            add('occupancy',occ,'2026-10-15' if upper else day,'%',src,loc,'acquisition snapshot' if upper else 'property')
            add('cash_noi',noi,day,'CAD M',7 if period==1 else 0,'Top properties','gross trailing year','forecast' if key=='pmz-promenades-st-bruno' or (period==1 and key=='pmz-lime-ridge') else 'reported')
            for year,x,y in [(2026,s,p),(2025,prev,old)]:
                end=str(year)+('-02-28' if period==1 else '-08-31')
                add('sales',x,end,'CAD k',src,loc,'trailing year')
                add('productivity',y,end,'CAD/ft²',src,loc,'same store trailing year')
        for k,u in [('area','ft²'),('share','%'),('stores','count'),('loan','CAD k')]:
            add(k,a.get(k),'2026-10-15' if upper else '2026-09-30',u,0 if a.get('exit') else 1,'Ownership / asset list','at share' if k=='area' else 'presentation')
    return q
def pack(x):
    return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
def publish():
    q=imports()
    for name in ('reports','pages','directories','rosters','competition','signals','language','publicData','floorPlans','executiveSignals','oracleHistory','marketFeed','materialEvents'):
        q[name]=json.loads((root/'database'/(name+'.json')).read_text())
    timeline={}
    for pid,k,d,v,src,grade in db.execute("SELECT property_id,metric,period_end,value,source,evidence FROM observation ORDER BY period_end,metric"):
        timeline.setdefault(pid,{}).setdefault(k,[]).append([d,v,int(src),grade])
    q['series']={k:[v[0] for v in db.execute('SELECT amount FROM series WHERE metric=? ORDER BY period_end',(k,))] for k in q['series']}
    q['timeline']=timeline
    q['feeds']={f:[d,ok,json.loads(items)] for f,d,ok,items in db.execute('SELECT * FROM watch ORDER BY feed')}
    q['changes']=db.execute('SELECT day,feed,event,detail FROM change_log ORDER BY day DESC,rowid DESC LIMIT 150').fetchall()
    db.commit()
    (root/'app/data.js').write_text('// Generated from reviewed snapshots and SQLite by scripts/history.py\n'+''.join('const '+k+' = '+pack(v)+'\n' for k,v in q.items()))
if __name__=='__main__':publish()
