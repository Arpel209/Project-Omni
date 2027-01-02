"""Refresh source snapshots for the offline property evidence panels."""
import argparse
import csv
from datetime import date, datetime, timedelta
import io
import json
import math
from pathlib import Path
import tempfile
from urllib.request import Request, urlopen
import zipfile
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'database/publicData.json'
BOND_URL = 'https://www.bankofcanada.ca/valet/observations/V39051,V39053,V39055/json?recent=40'
RETAIL_URL = 'https://www150.statcan.gc.ca/n1/tbl/csv/2010005601-eng.zip'
# Change alongside the Q3 CRU period in app/app.js and docs/DATA.md.
RETAIL_END = '2026-08'
RETAIL_GEOGRAPHIES = {
    'Newfoundland and Labrador': 'NL', 'Prince Edward Island': 'PE',
    'Nova Scotia': 'NS', 'New Brunswick': 'NB', 'Quebec': 'QC',
    'Ontario': 'ON', 'Manitoba': 'MB', 'Saskatchewan': 'SK',
    'Alberta': 'AB', 'British Columbia': 'BC',
    'Montréal': 'Montréal', 'Toronto': 'Toronto', 'Vancouver': 'Vancouver',
    'Calgary': 'Calgary',
}
CENSUS_CENTRES = {
    'pmz-dufferin-mall': (43.65601, -79.43524),
    'cf-market-mall-calgary-ab': (51.08472, -114.15610),
}
PROFILE_FIELDS = {
    'Population, 2021': 'population',
    '0 to 14 years': 'under15',
    '65 years and over': 'over65',
    'Private households by household size': 'households',
    'Total - Private households by household size - 100% data': 'households',
    'Median total income of household in 2020 ($)': 'income',
}


def fetch(url, limit):
    request = Request(url, headers={'User-Agent': 'Project-Omni public data collector'})
    with urlopen(request, timeout=40) as response:
        payload = response.read(limit + 1)
    if len(payload) > limit:
        raise ValueError('Response exceeded size limit')
    return payload


def observations(payload):
    values = {}
    for row in payload['observations']:
        day = date.fromisoformat(row['d']).isoformat()
        series = [row.get(k, {}).get('v') for k in ('V39053', 'V39055')]
        if not all(series):
            continue
        numbers = [float(v) for v in series]
        if not all(math.isfinite(v) for v in numbers):
            raise ValueError('Non-finite bond yield')
        values[day] = numbers
    if not values:
        raise ValueError('No complete benchmark observations')
    return [[day, *values[day]] for day in sorted(values)]


def month_window(end):
    months = []
    day = date.fromisoformat(end + '-01')
    for _ in range(24):
        months.append(day.isoformat()[:7])
        day = (day - timedelta(days=1)).replace(day=1)
    return months


def retail_observations(rows, end):
    months = month_window(end)
    by_geo = {}
    for row in rows:
        month = row['REF_DATE']
        geo = RETAIL_GEOGRAPHIES.get(row['GEO'].split(',')[0].strip())
        naics = row['North American Industry Classification System (NAICS)']
        if not (month in months and geo and naics == 'Retail trade [44-45]'
                and row['Sales'] == 'Total retail sales'
                and row['Adjustments'] == 'Seasonally adjusted'
                and row['VALUE'] and row.get('STATUS') != 'x'):
            continue
        value = float(row['VALUE'])
        series = by_geo.setdefault(geo, {})
        if not math.isfinite(value) or value <= 0 or month in series:
            raise ValueError(f'Invalid or duplicate monthly observation for {geo} {month}')
        series[month] = value
    change = lambda new, old: round((new / old - 1) * 100, 2)
    monthly, annual = {}, {}
    for geo, series in by_geo.items():
        if end in series and months[12] in series:
            monthly[geo] = change(series[end], series[months[12]])
        if all(month in series for month in months):
            recent, previous = [sum(series[month] for month in span)
                                for span in (months[:12], months[12:])]
            annual[geo] = change(recent, previous)
    provinces = {code for code in RETAIL_GEOGRAPHIES.values() if len(code) == 2}
    if not provinces.issubset(annual):
        raise ValueError('Full 24-month window missing for at least one province')
    return {'end': end, 'monthly': monthly, 'annual': annual}


def read_retail():
    payload = fetch(RETAIL_URL, 12_000_000)
    with zipfile.ZipFile(io.BytesIO(payload)) as archive:
        with archive.open('20100056.csv') as raw:
            reader = csv.DictReader(io.TextIOWrapper(raw, encoding='utf-8-sig'))
            return retail_observations(reader, RETAIL_END)


def refresh(data, today):
    def bonds():
        payload = json.loads(fetch(BOND_URL, 1_000_000))
        rows = observations(payload)
        if rows[-1][0] < data['bonds']['rows'][-1][0] or rows[-1][0] > today:
            raise ValueError('Bond snapshot date outside expected range')
        points = {row[0]:row for row in data['bonds']['rows'] + rows}
        two = dict(data['bonds'].get('twoYear', []))
        for row in payload['observations']:
            raw = row.get('V39051', {}).get('v')
            day = date.fromisoformat(row['d']).isoformat()
            if raw is not None and day in points:
                value = float(raw)
                if not math.isfinite(value):
                    raise ValueError('Non-finite 2-year yield')
                two[day] = value
        output = {'rows': [points[day] for day in sorted(points)[-40:]]}
        if two:
            output['twoYear'] = [[d, two[d]] for d in sorted(two)[-40:]]
        return output

    readers = {'bonds': bonds}
    check = data['retail'].get('checked') or {}
    # Allow recovery on the next run after an error. Normal refresh is monthly.
    if data['retail']['end'] != RETAIL_END or (check.get('ok') or '')[:7] != today[:7]:
        readers['retail'] = read_retail
    for key, reader in readers.items():
        snapshot = data[key]
        previous = snapshot.get('checked') or {}
        try:
            data[key] = {**reader(), 'checked': {'date': today, 'ok': today}}
        except (ValueError, OSError, KeyError, TypeError, zipfile.BadZipFile) as error:
            if previous.get('ok') != today:
                snapshot['checked'] = {'date': today, 'ok': previous.get('ok')}
            print(f'{key}: retained last verified observations ({error})')


def km_between(lat, lon, point):
    other_lat, other_lon = point
    lat, lon, other_lat, other_lon = map(math.radians, (lat, lon, other_lat, other_lon))
    h = math.sin((lat - other_lat) / 2)**2 + math.cos(lat) * math.cos(other_lat) * math.sin((lon - other_lon) / 2)**2
    return 12742 * math.asin(min(1, math.sqrt(h)))


def census_radii(gaf_rows, profile_rows):
    # The GAF repeats each dissemination area's representative point for its blocks.
    selected = {site: [set(), set()] for site in CENSUS_CENTRES}
    seen = set()
    for row in gaf_rows:
        if row['DAUID_ADIDU'][:2] not in {'35', '48'}:
            continue
        uid = row['DADGUID_ADIDUGD']
        if uid in seen:
            continue
        seen.add(uid)
        lat, lon = float(row['DARPLAT_ADLAT']), float(row['DARPLONG_ADLONG'])
        for site, point in CENSUS_CENTRES.items():
            distance = km_between(lat, lon, point)
            for radius, ids in zip((3, 5), selected[site]):
                if distance <= radius:
                    ids.add(uid)
    needed = set().union(*(ids[-1] for ids in selected.values()))
    profiles = {uid: {} for uid in needed}
    for row in profile_rows:
        fields = profiles.get(row['DGUID'])
        if fields is None:
            continue
        key = PROFILE_FIELDS.get(row['CHARACTERISTIC_NAME'].strip())
        value = row['C1_COUNT_TOTAL'].strip().replace(',', '')
        if key and key not in fields and value:
            try:
                number = float(value)
            except ValueError:
                continue
            if math.isfinite(number) and number >= 0:
                fields[key] = number

    def total(radius, ids):
        if not ids:
            return None
        rows = [profiles[uid] for uid in ids]
        if any('population' not in row for row in rows):
            return None
        population = int(sum(row['population'] for row in rows))
        age = {}
        for key in ('under15', 'over65'):
            complete = [row for row in rows if key in row]
            count = sum(row[key] for row in complete)
            base = sum(row['population'] for row in complete)
            age[key] = count / base * 100 if base and base == population else None
        household_total = sum(row.get('households', 0) for row in rows)
        income_rows = [row for row in rows if 'income' in row and row.get('households', 0)]
        covered = sum(row['households'] for row in income_rows)
        income = sum(row['income'] * row['households'] for row in income_rows)
        # Coverage is unknown if a populated area lacks its household denominator.
        coverage = (covered / household_total if household_total
                    and all('households' in row or row['population'] == 0 for row in rows) else None)
        return {'km': radius, 'population': population, 'ageUnder15': age['under15'],
                'age65': age['over65'], 'income': income / covered if covered and coverage else None,
                'householdCoverage': coverage}

    result = {}
    for site, groups in selected.items():
        rings = [total(km, ids) for km, ids in zip((3, 5), groups)]
        if all(rings):
            result[site] = rings
    return result


def save(data):
    with tempfile.NamedTemporaryFile('w', dir=DATA.parent, delete=False, encoding='utf-8') as file:
        temporary = Path(file.name)
        json.dump(data, file, ensure_ascii=False, indent=2)
        file.write('\n')
    temporary.replace(DATA)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--census', nargs=3, type=Path, metavar=('GAF_CSV', 'ONTARIO_CSV', 'ALBERTA_CSV'))
    args = parser.parse_args()
    data = json.loads(DATA.read_text())
    if args.census:
        from contextlib import ExitStack
        from itertools import chain
        with ExitStack() as stack:
            readers = [csv.DictReader(stack.enter_context(path.open(encoding='utf-8-sig', newline='')))
                       for path in args.census]
            result = census_radii(readers[0], chain(*readers[1:]))
        if set(result) != set(CENSUS_CENTRES):
            raise SystemExit('Incomplete census coverage. No snapshot was replaced.')
        data['radius'] = result
    else:
        today = datetime.now(ZoneInfo('America/Toronto')).date().isoformat()
        refresh(data, today)
        from municipal import refresh_municipal
        refresh_municipal(data, today, fetch)
    if data != json.loads(DATA.read_text()):
        save(data)


if __name__ == '__main__':
    main()
