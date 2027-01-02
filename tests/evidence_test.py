"""Reproducible snapshot integrity and municipal rollback."""
import json, sys, copy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from municipal import refresh_municipal, read_rows
from public_data import DATA
d=json.loads(DATA.read_text())
r=d['populationRadius']
assert r['nationalControl']['population']==36991981
assert r['nationalControl']['dwellings']==14978941
assert len(r['sites'])==63
for s in r['sites'].values():
    assert [x['km'] for x in s['rings']]==[3,5,10]
    for key in ('population','dwellings','missingBlocks','areas'):
        values=[x[key] for x in s['rings']]
        assert values==sorted(values) and min(values)>=0
assert r['sites']['pmz-dufferin-mall']['rings'][0]['population']==244906
assert len(d['marketProfiles'])>=39
assert d['marketProfiles']['cf-polo-park-winnipeg-mb'][-1]['metrics']['productivity']==1298
assert len({r['metrics']['gla'] for r in d['marketProfiles']['place-rosemere-rosemere-qc']})>=2
assert {r['role'] for r in d['ownershipEvidence']['cf-markville-markham-on']} >= {'Announced 50% non-managing co-owner','Retained 50% managing co-owner'}
for rows in d['marketProfiles'].values():
    for row in rows:
        assert row['source'].startswith('https://') and row['reviewed'] and row['note']
assert sum(map(len,d['municipal']['permits']['sites'].values()))>=38
old=copy.deepcopy(d['municipal'])
def fail(*args): raise OSError('test failure')
failed_check='2099-01-01'
refresh_municipal(d,failed_check,fail)
for kind,s in d['municipal'].items():
    assert s['sites']==old[kind]['sites']
    assert s['checked']=={'date':failed_check,'ok':old[kind]['checked']['ok']}
try: read_rows('assessments', lambda *_:b'[]')
except ValueError: pass
else: raise AssertionError('Empty assessment was accepted')
print('PASS census control totals, observations, and municipal rollback')
