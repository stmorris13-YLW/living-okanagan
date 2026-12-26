"""Draws cities/kelowna/areas.geojson: the neighbourhoods and towns from Vernon to Penticton. Run after a first bake, from the root:

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/areas.py

Four of Kelowna's urban centres are the City's own outlines (Official Community Plan 2040), and the two Tsinstikeptum
reserves are Westbank First Nation's as OpenStreetMap maps them. Okanagan 1 and Penticton 1 are mostly mountain, so only
their built-up land is drawn. The rest are the
built-up land nearest to each community's mapped point, never across a lake: right about where it is, approximate at its edges. West Kelowna
publishes its own neighbourhood outlines (westkelownacity.ca, Maps and GIS, Open Data), but its server could not be
reached when this was made, and nobody has looked yet for Vernon's or Penticton's: see "Still to do" in docs/KELOWNA.md."""
import json, os, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))

CENTRES = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_2040OCP/MapServer/2/query?where=1%3D1&outFields=NAME&outSR=4326&f=geojson'
RESERVES = {'Tsinstikeptum 9', 'Tsinstikeptum 10'}
WIDE = {'Okanagan 1', 'Penticton 1'}   # reserves drawn only where they are built up, around the named places on them
SHOWN = json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8'))['called']   # the map's names for places, and ours
# whole cities and wider areas, points an outline already covers, and places outside the built-up valley
SKIP = {'Kelowna', 'West Kelowna', 'Westbank', 'Lake Country', 'West Central Okanagan Electoral Area', 'Myra Canyon', 'Pandosy', 'Midtown', 'Pixton Beach',
        'Vernon', 'Area B (Westside/Swan Lake/Kalamalka Lake)', 'Area D (Trinity/West Creighton)', 'East Central Okanagan Electoral Area', 'Area E (Naramata/Greyback)', 'Chute Lake'}
# places the map has no point for. Penticton is long: its south end is out of reach of the point downtown
MORE = {'Kelowna Airport': (-119.378, 49.9561), 'Penticton Airport': (-119.6022, 49.4631), 'South Penticton': (-119.5835, 49.4570)}
# the Province's points (BC Geographical Names); Ewings Landing is "Ewing" there, and Joe Rich is where Joe Rich Creek meets Highway 33
MORE |= {'Big White': (-118.927778, 49.721389), 'SilverStar': (-119.0595, 50.3602), 'West Bench': (-119.6299, 49.4968), 'Poplar Grove': (-119.5616, 49.5309), 'Garnet Valley': (-119.7135, 49.6423), 'Crescent Beach': (-119.6641, 49.6248), 'Trépanier': (-119.7106, 49.7862), 'Killiney Beach': (-119.4978, 50.1878), 'Wilson Landing': (-119.4923, 49.9879), 'Faulder': (-119.7819, 49.6111), 'East Kelowna': (-119.4184, 49.8599), 'Ewings Landing': (-119.5033, 50.1672), 'Joe Rich': (-119.1486, 49.865)}
# City of Kelowna: a village centre of its 2040 plan, and the parks named after their neighbourhoods. The map's own point for
# McKinley Landing is a kilometre north of the place, at McKinley Beach
MORE |= {'McKinley Landing': (-119.4602, 49.9614), 'Guisachan': (-119.4754, 49.8735), 'Kirschner Mountain': (-119.3551, 49.8604), 'The Ponds': (-119.4668, 49.8055)}
# by the streets that carry their names: developments no list has, and Benvoulin, whose official point is off by 2 km
MORE |= {'Benvoulin': (-119.4515, 49.8654), 'Tower Ranch': (-119.3393, 49.9102), "Gallagher's Canyon": (-119.3803, 49.8387), 'McKinley Beach': (-119.445, 49.9868), 'Lakestone': (-119.4398, 50.0151), 'Wiltse': (-119.5655, 49.474)}
REACH = 3500.0      # metres: a building farther than this from every point is in no neighbourhood
SMALLEST = 60000.0  # square metres: smaller islands of buildings are farms, not streets
BESIDE = 400.0      # metres: a name may stand this far outside the houses it is for
WIDE_WATER = 1e6    # square metres: a lake this large parts one neighbourhood from another

def nearest(points, homes, reach=REACH):
    """index of the nearest point to each home, or -1 past reach"""
    import numpy as np
    from scipy.spatial import cKDTree
    d, i = cKDTree(points).query(homes, distance_upper_bound=reach); return np.where(np.isfinite(d), i, -1)

def by_land(points, homes, lakes, reach=REACH, step=50.0, wet=100.0):
    """nearest(), but no name crosses a lake: where the straight line to a home's nearest point runs over `wet` metres of water,
    the home takes the point nearest by the way round on dry land, or -1 where that is half as far again as reach"""
    import numpy as np, shapely
    from rasterio.features import rasterize
    from rasterio.transform import from_origin
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    from scipy.spatial import cKDTree
    own = nearest(points, homes, reach); near = np.flatnonzero(own >= 0); lines = shapely.linestrings(np.stack([homes[near], points[own[near]]], 1))
    shapely.prepare(lakes); over = np.flatnonzero(shapely.intersects(lakes, lines)); over = over[shapely.length(shapely.intersection(lines[over], lakes)) > wet]; k = near[over]
    if not len(k): return own
    every = np.vstack([points, homes[k]]); x0, y0 = every.min(0) - 2 * reach; x1, y1 = every.max(0) + 2 * reach; w, h = int((x1 - x0) / step) + 1, int((y1 - y0) / step) + 1
    dry = rasterize([(lakes, 0)], out_shape=(h, w), fill=1, transform=from_origin(x0, y0 + h * step, step, step), dtype='u1', all_touched=True).astype(bool)[::-1]
    cell = np.full((h, w), -1); cell[dry] = np.arange(dry.sum()); r, c = np.nonzero(dry); land = cKDTree(np.column_stack([x0 + (c + 0.5) * step, y0 + (r + 0.5) * step]))
    a, b, far = [], [], []
    for dr, dc, m in ((0, 1, 1.0), (1, 0, 1.0), (1, 1, 2 ** 0.5), (1, -1, 2 ** 0.5)):
        p = cell[:h - dr, max(0, -dc):w - max(0, dc)].ravel(); q = cell[dr:, max(0, dc):w - max(0, -dc)].ravel(); ok = (p >= 0) & (q >= 0); a.append(p[ok]); b.append(q[ok]); far.append(np.full(ok.sum(), m * step))
    way = coo_matrix((np.concatenate(far), (np.concatenate(a), np.concatenate(b))), shape=(len(r), len(r))).tocsr()
    at = land.query(points)[1]; d, _, src = dijkstra(way, directed=False, indices=np.unique(at), min_only=True, limit=1.5 * reach, return_predecessors=True)
    whose = {int(n): i for i, n in reversed(list(enumerate(at)))}; there = land.query(homes[k])[1]
    own[k] = [whose[int(src[n])] if np.isfinite(d[n]) else -1 for n in there]; return own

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
    fixed = [(SHOWN.get(f['properties']['NAME'], f['properties']['NAME']), to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(urllib.request.urlopen(CENTRES, timeout=60))['features'] if not f['properties']['NAME'].startswith('All')]
    land = fetch('base', 'land_use', release())[1]
    reserve = {(r['names'] or {}).get('primary'): to_local(shapely.from_wkb(r['geometry'])).buffer(0) for r in land if r['class'] == 'aboriginal_land'}
    fixed += [(k, reserve[k]) for k in sorted(RESERVES, key=lambda k: int(k.split()[-1]))]
    pts = {}
    for p in pickle.load(open(f'{GEO}/osm/layers.pkl', 'rb'))['place']:
        if p[3] not in SKIP and SHOWN.get(p[3]) != '': pts.setdefault(SHOWN.get(p[3], p[3]), (p[0], p[1]))
    for k, (lo, la) in MORE.items(): pts[k] = tuple(float(v) for v in fwd(lo, la))
    centres = {k for k, _ in fixed} | WIDE - set(pts)
    # the centres and reserves claim the buildings around them too, so a neighbour's name does not spread into them; the
    # land just outside an outline then has no name, except in Rutland, where the same name is the whole community's
    for k, g in fixed: pts.setdefault(k, (g.centroid.x, g.centroid.y))
    names = list(pts); b = shapely.centroid(shapely.from_wkb([bytes(r) for r in pq.read_table(f'{GEO}/overture/building.parquet', columns=['wkb'])['wkb'].to_pylist()]))
    homes = np.column_stack(fwd(shapely.get_x(b), shapely.get_y(b))); lakes = [to_local(shapely.from_wkb(bytes(r['wkb']))).buffer(0) for r in pq.read_table(f'{GEO}/overture/water.parquet').to_pylist() if r['subtype'] == 'lake']
    lakes = shapely.union_all([g for g in lakes if g.area > WIDE_WATER]); own = by_land(np.array([pts[k] for k in names]), homes, lakes)
    fixed = [(k, g) for k, g in fixed if k != 'Rutland']
    for k in sorted(WIDE):   # its homes, but for those of a neighbourhood whose own point is on the reserve
        g = reserve[k]; named = [i for i, n in enumerate(names) if g.contains(shapely.Point(pts[n]))]
        fixed.append((k, shapely.intersection(built(homes[shapely.contains_xy(g, homes[:, 0], homes[:, 1]) & ~np.isin(own, named)]), g)))
    outlined = {k for k, _ in fixed}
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
        q = shapely.set_precision(shapely.transform(g, lambda c: np.column_stack(inv(c[:, 0], c[:, 1]))), 1e-5); at = {}
        # the name stands at the place itself, where that is on land and by its houses
        if k not in centres and (o := shapely.Point(pts[k])).distance(g) < BESIDE and not lakes.contains(o): at = {'at': [round(float(v), 5) for v in inv(o.x, o.y)]}
        feats.append({'type': 'Feature', 'properties': {'name': k, **at}, 'geometry': json.loads(shapely.to_geojson(q))}); print(f'{k:32} {g.area / 1e6:6.2f} km2')
    with open(os.path.join(CITY_DIR, 'areas.geojson'), 'w', encoding='utf8') as fh: json.dump({'type': 'FeatureCollection', 'features': feats}, fh, ensure_ascii=False, separators=(',', ':')); fh.write('\n')

if __name__ == '__main__': main()
