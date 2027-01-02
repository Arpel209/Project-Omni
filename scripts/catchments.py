"""Compute reproducible 2021 population and occupied dwellings near tracked centres.

Input: 2021_92-151_X.zip, the Statistics Canada Geographic Attribute File.
This deliberately does not infer income, current population or customer origins.
"""
import argparse
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import zipfile
from public_data import km_between, save, ROOT, DATA

MIRROR = 'https://data.source.coop/dataforcanada/d4c-datapkg-statistical/archive/statcan/geographic_attribute_file/2021_92-151_X.zip'
OFFICIAL = 'https://www150.statcan.gc.ca/n1/en/catalogue/92-151-X'
RINGS = (3, 5, 10)
# More precise reviewed map overrides already used by Radar.
OVERRIDES = {'pmz-dufferin-mall': (43.65601, -79.43524),
             'cf-market-mall-calgary-ab': (51.08472, -114.15610),
             'cf-polo-park-winnipeg-mb': (49.8838, -97.199),
             'hillcrest-mall-richmond-hill-on': (43.85443, -79.43463),
             'cf-sherway-gardens-etobicoke-on': (43.611294, -79.558067)}


def locations():
    # The geography object is a single JSON literal, not executable code.
    line = next(line for line in (ROOT/'app/geography.js').read_text().splitlines() if line.startswith('const locations='))
    pmz = json.loads(line.split('=',1)[1])
    shop = json.loads((ROOT/'database/rosters.json').read_text())
    centres = {k: (v[3],v[2]) for k,v in pmz.items() if k in shop}
    external = json.loads((ROOT/'database/competition.json').read_text())['rows']
    centres.update({r[0]: tuple(r[4]) for r in external if r[4] is not None})
    centres.update(OVERRIDES)
    if not all(len(p)==2 and 41<=p[0]<=84 and -141<=p[1]<=-52 for p in centres.values()):
        raise ValueError('Coordinates outside Canadian bounds')
    return centres


def aggregate(records):
    areas, seen = {}, set()
    national_population, national_dwellings = 0, 0
    for r in records:
        block=r['DBUID_IDIDU']
        if block in seen:
            raise ValueError('Repeated dissemination block '+block)
        seen.add(block)
        uid=r['DAUID_ADIDU']
        point=(float(r['DARPLAT_ADLAT']),float(r['DARPLONG_ADLONG']))
        row=areas.setdefault(uid, {'point':point,'population':0,'dwellings':0,'missingBlocks':0})
        if point!=row['point']:
            raise ValueError('Conflicting representative point for '+uid)
        pop,dwell=r['DBPOP2021_IDPOP2021'].strip(),r['DBURDWELL2021_IDRHLOG2021'].strip()
        if not pop or not dwell:
            row['missingBlocks']+=1
            continue
        pop,dwell=int(pop),int(dwell)
        if min(pop,dwell)<0: raise ValueError('Negative census count')
        national_population+=pop
        national_dwellings+=dwell
        row['population']+=pop
        row['dwellings']+=dwell
    return areas, {'blocks':len(seen),'areas':len(areas),'population':national_population,'dwellings':national_dwellings}


def radius_counts(areas, centres):
    sites={}
    for id,point in centres.items():
        rings=[dict(km=km,population=0,dwellings=0,areas=0,missingBlocks=0) for km in RINGS]
        for da in areas.values():
            lat,lon=da['point']
            # 10km is <0.1 degree latitude; longitude still handled by haversine.
            if abs(lat-point[0])>.1: continue
            dist=km_between(lat,lon,point)
            for ring in rings:
                if dist<=ring['km']:
                    for k in ('population','dwellings','missingBlocks'):
                        ring[k]+=da[k]
                    ring['areas']+=1
        if all(r['areas']>0 for r in rings):
            sites[id]={'centre':list(point),'rings':rings}
    return sites


def import_gaf(path, retrieved):
    with zipfile.ZipFile(path) as archive:
        info=archive.getinfo('2021_92-151_X.csv')
        if info.file_size>400_000_000:
            raise ValueError('Unexpectedly large GAF file')
        with archive.open(info) as raw:
            # Original 2021 bilingual file is Latin-1, not UTF-8.
            areas, totals=aggregate(csv.DictReader(io.TextIOWrapper(raw,encoding='latin-1')))
    if totals['population']!=36_991_981 or totals['dwellings']!=14_978_941 or totals['blocks']!=498786:
        raise ValueError('GAF failed national control totals; no replacement made')
    centres=locations()
    sites=radius_counts(areas,centres)
    if set(sites)!=set(centres): raise ValueError('Missing catchment(s); no replacement made')
    digest=hashlib.sha256(path.read_bytes()).hexdigest()
    return {'checked':retrieved,'source':OFFICIAL,'download':MIRROR,'sha256':digest,'censusYear':2021,'nationalControl':totals,'sites':sites}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--gaf',required=True,type=Path)
    parser.add_argument('--retrieved',required=True,help='Date this input was acquired (YYYY-MM-DD)')
    args=parser.parse_args()
    from datetime import date
    retrieved=date.fromisoformat(args.retrieved).isoformat()
    data=json.loads(DATA.read_text())
    data['populationRadius']=import_gaf(args.gaf,retrieved)
    save(data)
    print('Imported',len(data['populationRadius']['sites']),'catchments; national controls matched')

if __name__=='__main__':main()
