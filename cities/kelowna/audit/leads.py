"""Tests the sources the report suggests, against what the map draws: is each there, how much has it, how good is it. Writes leads.json. It changes nothing of the map.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/leads.py          a minute; after measure.py, whose laser survey it reads"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, shapely
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import measure as m
import pyarrow.parquet as pq
CITY = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/'

def ask(url, **k):
    for i in range(4):
        try:
            r = json.load(urllib.request.urlopen(url + '?' + urllib.parse.urlencode(dict(k, f=k.get('f', 'json'))), timeout=60))
            if 'error' in r: raise OSError(str(r['error'])[:200])
            return r
        except (OSError, ValueError):
            if i == 3: raise
            time.sleep(2 ** i)
def count(layer, where='1=1'): return ask(CITY + layer + '/query', where=where, returnCountOnly='true')['count']
def outlines():
    """every building of the City's survey: [(outline, height, what it is)]"""
    layer, n = CITY + 'OpenData_Planning_and_other/MapServer/17/query', count('OpenData_Planning_and_other/MapServer/17')
    page = lambda at: ask(layer, where='1=1', outFields='BLDG_HT,OutlineTyp,Bldg_Statu', outSR=4326, orderByFields='OBJECTID', resultOffset=at, resultRecordCount=2000, f='geojson')['features']
    with ThreadPoolExecutor(4) as ex: F = [f for p in ex.map(page, range(0, n, 2000)) for f in p]
    assert len(F) == n, (len(F), n)
    return [(shapely.geometry.shape(f['geometry']).wkb, f['properties']['BLDG_HT'], f['properties']['Bldg_Statu']) for f in F if f['geometry']]

def main():
    out = {'tested': time.strftime('%Y-%m-%d', time.gmtime())}
    S = m.sources.kept('city_outlines', outlines); g = shapely.make_valid(m.to_local(shapely.from_wkb([w for w, _, _ in S]))); ht = np.array([h or 0.0 for _, h, _ in S]); live = np.array([s == 'Active' for *_, s in S]); big = shapely.area(g) >= 12
    # the buildings the map draws in Kelowna, and which of them the survey has
    U = json.load(open(os.path.join(os.path.dirname(__file__), 'measures.json')))['units']; A = dict(m.areas()); T = pq.read_table('.geo/kelowna/overture/building.parquet').to_pylist(); b = shapely.make_valid(m.to_local(shapely.from_wkb([bytes(r['wkb']) for r in T]))); c = shapely.centroid(b)
    home = np.zeros(len(b), bool); per = {}; tree = shapely.STRtree(g[live & big & (ht > 1.5)]); H = ht[live & big & (ht > 1.5)]; G = g[live & big & (ht > 1.5)]
    i, j = tree.query(b, predicate='intersects'); over = shapely.area(shapely.intersection(b[i], G[j])); best = np.zeros(len(b)); found = np.full(len(b), -1); o = np.argsort(over); best[i[o]] = over[o]; found[i[o]] = j[o]; ok = best >= .5 * shapely.area(b)
    known = np.array([bool(r['height'] or r['num_floors']) for r in T]); size = shapely.area(b) >= 12
    for n, u in U.items():
        if u.get('town') != 'Kelowna': continue
        q = shapely.contains(A[n], c) & size; per[n] = dict(buildings=int(q.sum()), surveyed=int((q & ok).sum()), no_height_now=int((q & ~known).sum()), of_those_surveyed=int((q & ~known & ok).sum())); home |= q
    # how good its heights are, by the laser survey: nine tenths of the way up what stands inside each outline
    pick = np.random.default_rng(10).permutation(np.flatnonzero(home & ok))[:6000]; by = {}
    for k in pick: by.setdefault((int(c[k].x // 1000), int(c[k].y // 1000)), []).append(k)
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    e = []
    for (tx, ty), ks in by.items():
        if not os.path.exists(os.path.join(m.sources.A, 'laser', f'{tx}_{ty}.npz')): continue
        z, top = m.laser(tx, ty); L = rasterize([(b[k].buffer(-1.0), n + 1) for n, k in enumerate(ks) if not b[k].buffer(-1.0).is_empty], out_shape=(500, 500), transform=Affine(2, 0, tx * 1000, 0, -2, ty * 1000 + 1000), dtype='i4') if any(not b[k].buffer(-1.0).is_empty for k in ks) else None
        if L is None: continue
        tall = top - z
        for n, k in enumerate(ks):
            v = tall[(L == n + 1) & np.isfinite(tall)]
            if len(v) >= 6 and np.percentile(v, 90) > 2: e.append(H[found[k]] - np.percentile(v, 90))
    e = np.array(e); out['kelowna_buildings'] = dict(outlines=len(S), with_height=int((ht > 0).sum()), drawn=sum(p['buildings'] for p in per.values()), drawn_and_surveyed=sum(p['surveyed'] for p in per.values()), no_height_now=sum(p['no_height_now'] for p in per.values()), of_those_surveyed=sum(p['of_those_surveyed'] for p in per.values()), checked=len(e), off_m=round(float(np.median(np.abs(e))), 2), off_p90_m=round(float(np.percentile(np.abs(e), 90)), 2), bias_m=round(float(np.median(e)), 2), areas=per)
    out['kelowna_other'] = {k: count(v) for k, v in dict(contours_1m='OpenData_Environment/MapServer/0', streams='OpenData_Environment/MapServer/14', top_of_bank='OpenData_Environment/MapServer/15', trees='OpenData_Environment/MapServer/17', street_lights='OpenData_Transportation/MapServer/12').items()}
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'leads.json'), 'w'), indent=1); print(json.dumps({k: v for k, v in out['kelowna_buildings'].items() if k != 'areas'}), out['kelowna_other'])
if __name__ == '__main__': main()
