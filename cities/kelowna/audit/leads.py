"""Tests the sources the report suggests, against what the map draws: is each there, how much has it, how good is it. Writes leads.json. It changes nothing of the map.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/leads.py          a minute; after measure.py, whose laser survey it reads"""
import json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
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
REGION = 'https://www.rdcogis.com/arcgis/rest/services/DataDownload/RDCO_Data_Download/MapServer/'
PENTICTON = 'https://services1.arcgis.com/ZMQyarkhNAnn8lip/ArcGIS/rest/services/Parks_PRD/FeatureServer/1355'
def count(url, where='1=1'): return ask(url + '/query', where=where, returnCountOnly='true')['count']
def all_of(url, fields):
    """everything in a layer: [(shape, its fields)]"""
    n = count(url); page = lambda at: ask(url + '/query', where='1=1', outFields=','.join(fields), outSR=4326, orderByFields='OBJECTID', resultOffset=at, resultRecordCount=2000, f='geojson')['features']
    with ThreadPoolExecutor(4) as ex: F = [f for p in ex.map(page, range(0, n, 2000)) for f in p]
    assert len(F) == n, (len(F), n)
    return [(shapely.geometry.shape(f['geometry']).wkb, [f['properties'][k] for k in fields]) for f in F if f['geometry']]
def frame():
    """the areas, and the buildings the map draws"""
    T = pq.read_table('.geo/kelowna/overture/building.parquet').to_pylist(); b = shapely.make_valid(m.to_local(shapely.from_wkb([bytes(r['wkb']) for r in T])))
    return json.load(open(os.path.join(HERE, 'measures.json')))['units'], dict(m.areas()[0]), b, shapely.centroid(b), np.array([bool(r['height'] or r['num_floors']) for r in T]), shapely.area(b) >= 12

def buildings(S, F, towns):
    """a survey of buildings, against the buildings drawn in the areas of those towns: how many it has, and how good its heights are by the laser survey"""
    U, A, b, c, known, size = F; g = shapely.make_valid(m.to_local(shapely.from_wkb([w for w, _ in S]))); ht = np.array([f[0] or 0.0 for _, f in S]); q = np.array([f[1] == 'Active' for _, f in S]) & (shapely.area(g) >= 12) & (ht > 1.5); G, H = g[q], ht[q]
    i, j = shapely.STRtree(G).query(b, predicate='intersects'); over = shapely.area(shapely.intersection(b[i], G[j])); best = np.zeros(len(b)); found = np.full(len(b), -1); o = np.argsort(over); best[i[o]] = over[o]; found[i[o]] = j[o]; ok = best >= .5 * shapely.area(b)
    home = np.zeros(len(b), bool); per = {}
    for n, u in U.items():
        if u.get('town') not in towns: continue
        q = shapely.contains(A[n], c) & size; home |= q
        if (q & ok).any(): per[n] = dict(buildings=int(q.sum()), surveyed=int((q & ok).sum()), no_height_now=int((q & ~known).sum()), of_those_surveyed=int((q & ~known & ok).sum()))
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
    e = np.array(e); add = lambda k: sum(p[k] for p in per.values())
    return dict(outlines=len(S), with_height=int((ht > 0).sum()), drawn=add('buildings'), drawn_and_surveyed=add('surveyed'), no_height_now=add('no_height_now'), of_those_surveyed=add('of_those_surveyed'), checked=len(e), off_m=round(float(np.median(np.abs(e))), 2), off_p90_m=round(float(np.percentile(np.abs(e), 90)), 2), bias_m=round(float(np.median(e)), 2), areas=per)
def trees(S, F):
    """a list of trees, against the treetops the laser survey saw in the same areas around houses, as grade.py counts them"""
    U, A, b, *_ = F; t = m.to_local(shapely.from_wkb([w for w, _ in S])); near = np.zeros(len(t), bool); near[np.unique(shapely.STRtree(b).query(t, predicate='dwithin', distance=25.0)[0])] = True; per = {}; seen = tried = 0
    for n, u in U.items():
        if n in A and u.get('town') == 'Penticton': per[n] = dict(listed=int((shapely.contains(A[n], t) & near).sum()), drawn_and_listed_now=u['home_trees_listed'], treetops=u['home_trees_laser'])
    for p in t:
        tx, ty = int(p.x // 1000), int(p.y // 1000)
        if not os.path.exists(os.path.join(m.sources.A, 'laser', f'{tx}_{ty}.npz')): continue
        if (tx, ty) not in TALL: z, top = m.laser(tx, ty); TALL[tx, ty] = top - z
        i, j = int((ty * 1000 + 1000 - p.y) // 2), int((p.x - tx * 1000) // 2); tried += 1; seen += bool(np.nanmax(np.nan_to_num(TALL[tx, ty][max(0, i - 1):i + 2, max(0, j - 1):j + 2])) > 2)
    return dict(trees=len(S), near_houses=int(near.sum()), looked_up=tried, something_over_2m_there=seen, areas=per)
TALL = {}
def roads(S):
    """streets of the region's list that the Province's atlas, which the audit measures against, does not have within 15 m"""
    g = m.to_local(shapely.from_wkb([w for w, _ in S])); q = np.concatenate([shapely.line_interpolate_point(l, np.arange(10.0, max(11.0, shapely.length(l)), 20.0)) for l in g]); R = m.sources.everything()['roads']; have = np.array([r[0] for r in R], object); i = np.unique(shapely.STRtree(have).query(q, predicate='dwithin', distance=15.0)[0]); return dict(roads=len(S), km=round(len(q) * .02), km_not_in_the_atlas=round((len(q) - len(i)) * .02))

def main():
    out = {'tested': time.strftime('%Y-%m-%d', time.gmtime())}; kept = m.sources.kept; F = frame(); city = 'OpenData_Planning_and_other/MapServer/17'
    out['kelowna_buildings'] = buildings(kept('city_outlines', lambda: all_of(CITY + city, ['BLDG_HT', 'Bldg_Statu'])), F, {'Kelowna'})
    out['region_buildings'] = buildings(kept('region_outlines', lambda: all_of(REGION + '30', ['BUILDING_HEIGHT', 'Status'])), F, {'West Kelowna', 'Peachland', 'Lake Country', 'Outside the towns'})
    out['penticton_trees'] = trees(kept('penticton_trees', lambda: all_of(PENTICTON, ['HEIGHT', 'Status'])), F)
    out['region_roads'] = roads(kept('region_roads', lambda: all_of(REGION + '0', ['ROADNAME'])))
    out['kelowna_other'] = {k: count(CITY + v) for k, v in dict(contours_1m='OpenData_Environment/MapServer/0', streams='OpenData_Environment/MapServer/14', top_of_bank='OpenData_Environment/MapServer/15', trees='OpenData_Environment/MapServer/17', street_lights='OpenData_Transportation/MapServer/12').items()}
    json.dump(out, open(os.path.join(HERE, 'leads.json'), 'w'), indent=1)
    for k, v in out.items(): print(k, json.dumps({a: b for a, b in v.items()} if isinstance(v, dict) else v)[:2600])
if __name__ == '__main__': main()
