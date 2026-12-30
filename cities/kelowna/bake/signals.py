"""The traffic signals, the stop signs and the crossings by them: writes cities/kelowna/static/city/signals.json, for the simulated traffic (web/src/live/traffic.ts), which stops at them. Run it again when the tiles are made of a newer map.

  CITY=kelowna python3 cities/kelowna/bake/signals.py [--release 2026-12-16.0]     some seconds; needs pyarrow and shapely

All are OpenStreetMap's, by way of Overture. A place is where the mapper put it: on the junction itself, or where the traffic of one street stops. The page finds the junction. A crossing is
in the file where it lies within 34 m of a signal or a stop sign: traffic waits before it. Each is two numbers, metres east and north of the middle of the map, one after the other. Those on reserve land are left out (docs/PRODUCT-BACKLOG.md, PD-13): the communities are consulted
first. How many is printed, and stands in the file. The outlines of that land are the Province's, kept by listed.py in .geo/kelowna/listed/reserves.json; they are fetched if they are not there."""
import collections, json, os, sys, urllib.parse, urllib.request
os.environ.setdefault('CITY', 'kelowna'); HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..'); sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'bake')]
KEEP = os.path.join(ROOT, '.geo', 'kelowna', 'listed', 'reserves.json'); OUT = os.path.join(HERE, '..', 'static', 'city', 'signals.json')
KINDS = {'traffic_signals': 'signals', 'stop': 'stops', 'crossing': 'walks'}; BY = 34

def outlines():
    if not os.path.exists(KEEP):
        from geo import E, N, S, W
        q = {'service': 'WFS', 'version': '2.0.0', 'request': 'GetFeature', 'typeName': 'pub:WHSE_ADMIN_BOUNDARIES.CLAB_INDIAN_RESERVES', 'outputFormat': 'json', 'srsName': 'EPSG:4326', 'CQL_FILTER': f"BBOX(GEOMETRY,{W},{S},{E},{N},'EPSG:4326')"}
        with urllib.request.urlopen(urllib.request.Request('https://openmaps.gov.bc.ca/geo/pub/WHSE_ADMIN_BOUNDARIES.CLAB_INDIAN_RESERVES/ows?' + urllib.parse.urlencode(q), headers={'User-Agent': 'open-data-client/1.0'}), timeout=120) as r: d = r.read()
        assert json.loads(d)['features'], 'no outlines came'; os.makedirs(os.path.dirname(KEEP), exist_ok=True); open(KEEP, 'wb').write(d)
    return json.load(open(KEEP, encoding='utf8'))['features']

def sort(points, land):
    """[(kind, x, north)] -> {kind: [x, n, x, n, ...]} from the south up, and how many were left out"""
    import shapely
    shapely.prepare(land); out, left = {k: set() for k in KINDS.values()}, collections.Counter()
    for k, x, n in points:
        if land.contains(shapely.points(x, n)): left[KINDS[k]] += 1
        else: out[KINDS[k]].add((round(n), round(x)))
    where = [(x, n) for k in ('signals', 'stops') for n, x in out[k]]; tree = shapely.STRtree(shapely.points(where)) if where else None
    out['walks'] = {(n, x) for n, x in out['walks'] if tree is not None and len(tree.query(shapely.points(x, n), 'dwithin', BY))}
    return {k: [v for n, x in sorted(l) for v in (x, n)] for k, l in out.items()}, left

def main(rel=None):
    import shapely; from geo import to_local; from overture_layers import fetch, release
    rel = rel or release(); land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(f['geometry']))).buffer(0) for f in outlines() if f['geometry']]).buffer(15); points = []
    for r in fetch('base', 'infrastructure', rel)[1]:
        if r['class'] in KINDS:
            g = to_local(shapely.from_wkb(bytes(r['geometry'])))
            if g.geom_type == 'Point': points.append((r['class'], g.x, g.y))
    got, left = sort(points, land); assert len(got['signals']) > 800 and len(got['stops']) > 1000, 'far fewer than there were'
    with open(OUT, 'w', encoding='utf8') as o: o.write(json.dumps({'note': 'made by cities/kelowna/bake/signals.py', 'source': 'OpenStreetMap, by way of Overture Maps', 'release': rel, 'reserve': left['signals'] + left['stops'], **got}, separators=(',', ':')).replace(',"s', ',\n"s').replace(',"walks', ',\n"walks') + '\n')
    print(rel, {k: len(v) // 2 for k, v in got.items()}, 'left out on reserve land', dict(left))

if __name__ == '__main__': main(sys.argv[sys.argv.index('--release') + 1] if '--release' in sys.argv else None)
