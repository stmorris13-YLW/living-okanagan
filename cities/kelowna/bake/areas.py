"""Draws cities/kelowna/areas.geojson: the neighbourhoods on both sides of the lake. Run after a first bake, from the root:

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/areas.py

Four of Kelowna's urban centres are the City's own outlines (Official Community Plan 2040), and the two Tsinstikeptum
reserves are Westbank First Nation's as OpenStreetMap maps them. The rest are the
built-up land nearest to each community's mapped point: right about where it is, approximate at its edges. West Kelowna
publishes its own neighbourhood outlines (westkelownacity.ca, Maps and GIS, Open Data), but its server could not be
reached when this was made: see "Still to do" in docs/KELOWNA.md."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))

CENTRES = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_2040OCP/MapServer/2/query?where=1%3D1&outFields=NAME&outSR=4326&f=geojson'
RESERVES = {'Tsinstikeptum 9', 'Tsinstikeptum 10'}
SHOWN = {'University South': 'UBC Okanagan', 'Goats Peak / Gellatly': 'Gellatly'}
# whole cities and wider areas, points an outline already covers, and places outside the built-up valley
SKIP = {'Kelowna', 'West Kelowna', 'Westbank', 'Lake Country', 'West Central Okanagan Electoral Area', 'East Central Okanagan Electoral Area', 'Area D (Trinity/West Creighton)', 'Myra Canyon', 'Pandosy', 'Midtown', 'Pixton Beach', 'The Commonage'}
MORE = {'Airport': (-119.378, 49.9561), 'Big White': (-118.927778, 49.721389)}   # places with no mapped point of their own; Big White's is the province's (BC Geographical Names)
REACH = 3500.0      # metres: a building farther than this from every point is in no neighbourhood
SMALLEST = 60000.0  # square metres: smaller islands of buildings are farms, not streets

def nearest(points, homes, reach=REACH):
    """index of the nearest point to each home, or -1 past reach"""
    import numpy as np
    from scipy.spatial import cKDTree
    d, i = cKDTree(points).query(homes, distance_upper_bound=reach); return np.where(np.isfinite(d), i, -1)

def built(homes, spread=110.0, back=45.0, least=SMALLEST):
    """the land those buildings stand on: each one's surroundings joined up, then drawn back in, without the small islands"""
    import shapely
    g = shapely.union_all(shapely.buffer(shapely.points(homes), spread, quad_segs=3)).buffer(-back, quad_segs=2).simplify(12)
    return shapely.union_all([p for p in shapely.get_parts(g) if p.area >= least])

def main():
    import numpy as np, pickle, pyarrow.parquet as pq, shapely
    from geo import CITY_DIR, CITY_ID, ROOT, fwd, inv, to_local
    from overture_layers import fetch, release
    GEO = os.path.join(ROOT, '.geo', CITY_ID)
    fixed = [(f['properties']['NAME'], to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(urllib.request.urlopen(CENTRES, timeout=60))['features'] if not f['properties']['NAME'].startswith('All')]
    land = fetch('base', 'land_use', release())[1]
    fixed += [(r['names']['primary'], to_local(shapely.from_wkb(r['geometry']))) for r in land if r['class'] == 'aboriginal_land' and (r['names'] or {}).get('primary') in RESERVES]
    pts = {}
    for p in pickle.load(open(f'{GEO}/osm/layers.pkl', 'rb'))['place']:
        if p[3] not in SKIP: pts.setdefault(SHOWN.get(p[3], p[3]), (p[0], p[1]))
    for k, (lo, la) in MORE.items(): pts[k] = tuple(float(v) for v in fwd(lo, la))
    # the centres and reserves claim the buildings around them too, so a neighbour's name does not spread into them; the
    # land just outside an outline then has no name, except in Rutland, where the same name is the whole community's
    for k, g in fixed: pts.setdefault(k, (g.centroid.x, g.centroid.y))
    names = list(pts); b = shapely.centroid(shapely.from_wkb([bytes(r) for r in pq.read_table(f'{GEO}/overture/building.parquet', columns=['wkb'])['wkb'].to_pylist()]))
    homes = np.column_stack(fwd(shapely.get_x(b), shapely.get_y(b))); own = nearest(np.array([pts[k] for k in names]), homes)
    fixed = [(k, g) for k, g in fixed if k != 'Rutland']; outlined = {k for k, _ in fixed}
    out, taken = [], shapely.union_all([g.buffer(0) for _, g in fixed])
    for k, g in fixed: out.append((k, g.buffer(0).simplify(5)))
    for i, k in enumerate(names):
        if k in outlined: continue
        if (own == i).sum() < 40: print('skipped, few buildings:', k); continue
        g = shapely.difference(built(homes[own == i]), taken); taken = taken.union(g)
        g = shapely.union_all([p for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area >= SMALLEST])
        if not g.is_empty: out.append((k, g))
    feats = []
    for k, g in out:
        q = shapely.set_precision(shapely.transform(g, lambda c: np.column_stack(inv(c[:, 0], c[:, 1]))), 1e-5)
        feats.append({'type': 'Feature', 'properties': {'name': k}, 'geometry': json.loads(shapely.to_geojson(q))}); print(f'{k:32} {g.area / 1e6:6.2f} km2')
    with open(os.path.join(CITY_DIR, 'areas.geojson'), 'w', encoding='utf8') as fh: json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False, separators=(',', ':')); fh.write('\n')

if __name__ == '__main__': main()
