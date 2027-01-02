"""Public exact-address Calgary municipal evidence; retain prior snapshot on failure."""
import json
from urllib.parse import urlencode
from datetime import date

SITES = {
    '3625 SHAGANAPPI TR NW': 'cf-market-mall-calgary-ab',
    '100 ANDERSON RD SE': 'southcentre-mall-calgary-ab',
    '6455 MACLEOD TR SW': 'cf-chinook-centre-calgary-ab',
    '2525 36 ST NE': 'pmz-sunridge-mall',
}
WHERE = "address in (" + ",".join("'" + a + "'" for a in SITES) + ")"
BASE = 'https://data.calgary.ca/resource/'
QUERIES = {
    'assessments': ('4bsw-nn7w', {'$select': 'roll_year,roll_number,address,assessed_value,assessment_class_description,nr_assessed_value,land_size_sm,property_type', '$where': WHERE, '$limit': 1000}),
    'permits': ('6933-unw5', {'$select': 'permitnum,address,category,description,statuscurrent,applieddate,decisiondate', '$where': WHERE + " AND applieddate >= '2020-01-01T00:00:00.000'", '$order': 'applieddate DESC', '$limit': 1000}),
}

def read_rows(kind, fetch):
    resource, query = QUERIES[kind]
    url = BASE + resource + '.json?' + urlencode(query)
    rows = json.loads(fetch(url, 2_000_000))
    if not isinstance(rows, list) or not rows or len(rows) >= 1000:
        raise ValueError('Empty or truncated municipal query')
    sites = {}
    seen = set()
    for r in rows:
        site = SITES[r['address']]
        if kind == 'assessments':
            key = (r['roll_number'], r['roll_year'])
            value = int(r['assessed_value'])
            if value < 0 or not 2000 <= int(r['roll_year']) <= 2100:
                raise ValueError('Invalid assessment')
            entry = {'address': r['address'], 'year': int(r['roll_year']), 'roll': r['roll_number'],
                     'value': value, 'landM2': float(r['land_size_sm']), 'class': r['assessment_class_description'], 'type': r['property_type']}
        else:
            key = r['permitnum']
            applied = date.fromisoformat(r['applieddate'][:10]).isoformat()
            decision = date.fromisoformat(r['decisiondate'][:10]).isoformat() if r.get('decisiondate') else None
            entry = {'address': r['address'], 'permit': key, 'applied': applied, 'decision': decision,
                     'category': r.get('category') or '', 'description': r.get('description') or '', 'status': r['statuscurrent']}
        if key in seen:
            raise ValueError('Duplicate municipal record')
        seen.add(key)
        sites.setdefault(site, []).append(entry)
    if kind == 'assessments' and set(sites) != set(SITES.values()):
        raise ValueError('Incomplete assessment sites')
    return {'sites': sites, 'query': url}

def refresh_municipal(data, today, fetch):
    municipal = data.setdefault('municipal', {})
    for kind in QUERIES:
        old = municipal.get(kind, {})
        try:
            record = read_rows(kind, fetch)
            municipal[kind] = {**record, 'checked': {'date': today, 'ok': today}}
        except (OSError, ValueError, KeyError, TypeError) as error:
            municipal[kind] = {**old, 'checked': {'date': today, 'ok': old.get('checked', {}).get('ok')}}
            print(f'{kind}: retained last municipal snapshot ({error})')
