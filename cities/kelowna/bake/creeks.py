"""Where the water of each named creek goes: writes cities/kelowna/static/city/creeks.json from the Freshwater Atlas of the Province.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/creeks.py [--cached]     about a minute; with --cached, some seconds

The streams of the atlas are drawn from mouth to source, and each carries a code that begins with the code of the stream it runs into. So the way is followed and not guessed: down a stream to its mouth, there to the
stream of the shorter code, and on, with the lakes it passes, until it leaves the map. The rivers beyond are those whose codes it still carries. Ten places of docs/WATERSHEDS-ASSESSMENT.md are followed each time from the
stream nearest to them, and have to end where they did there, or nothing is written. The mark stands half way along the creek, off reserve land, and a creek with more than a fifth of its length on reserves is left out (docs/PRODUCT-BACKLOG.md, PD-13). So is one whose mouth is off the map. The creek's own lakes stand beside its way."""
import collections, datetime, json, os, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
WFS = 'https://openmaps.gov.bc.ca/geo/pub/wfs?'; PAGE = 10000
LAYERS = {'named': ('FWA_NAMED_WATERSHEDS_POLY', 'GNIS_NAME,FWA_WATERSHED_CODE,AREA_HA,BLUE_LINE_KEY', 'NAMED_WATERSHED_ID'), 'lakes': ('FWA_LAKES_POLY', 'GNIS_NAME_1,WATERBODY_KEY', 'WATERBODY_POLY_ID'),
          'streams': ('FWA_STREAM_NETWORKS_SP', 'GNIS_NAME,FWA_WATERSHED_CODE,BLUE_LINE_KEY,DOWNSTREAM_ROUTE_MEASURE,LENGTH_METRE,WATERBODY_KEY', 'LINEAR_FEATURE_ID')}
# named in nsyilxcən, as far as one can tell from the outside: they wait for a word with the communities, as the trails do
WAIT = {'Equesis Creek', 'Naswhito Creek', 'Quilpituk Creek', 'Skulaow Creek', 'Isintok Creek'}
# ten places that the map has a card for, in metres east and north of its middle (cities/kelowna/places/): what the water of the nearest stream must pass, in this order, and the river it ends in
OK = ['Okanagan Lake', 'Skaha Lake', 'Okanagan River', 'Columbia River']
TEN = {'McCulloch Station': (22326, -11087, ['Hydraulic Creek', 'Mission Creek', *OK]), 'Rose Valley Reservoir': (-4783, 1455, OK), 'Oyama Canal': (8196, 24870, ['Kalamalka Lake', 'Vernon Creek', *OK]), 'Polson Park': (16314, 41180, ['Vernon Creek', *OK]),
       'Silver Star Foothills Community Park': (19712, 46233, ['Vernon Creek', *OK]), 'Naramata Inn': (-7679, -32239, OK), 'Trout Creek Ecological Reserve': (-15135, -37083, ['Trout Creek', *OK]), 'Lumby Museum': (38407, 40417, ['Shuswap River', 'Thompson River', 'Fraser River']),
       'Silver Star Provincial Park': (28438, 54941, ['Fraser River']), 'Big White Mountain Ecological Reserve': (40159, -14054, ['Kettle River', 'Columbia River'])}

def fetch(name, d, cached, B):
    f = os.path.join(d, name + '.json'); layer, fields, key = LAYERS[name]
    if cached and os.path.exists(f): return json.load(open(f, encoding='utf8'))
    def page(i):
        q = dict(service='WFS', version='2.0.0', request='GetFeature', typeName='pub:WHSE_BASEMAPPING.' + layer, outputFormat='application/json', srsName='EPSG:4326', count=PAGE, startIndex=i * PAGE, sortBy=key, propertyName='GEOMETRY,' + fields,
                 CQL_FILTER=f"BBOX(GEOMETRY,{B['west']},{B['south']},{B['east']},{B['north']},'EPSG:4326')")
        for k in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(WFS + urllib.parse.urlencode(q), headers={'User-Agent': 'open-data-client/1.0'}), timeout=100) as r: return json.loads(r.read())
            except OSError:
                if k == 3: raise
                time.sleep(4)
    first = page(0); n = first['numberMatched']
    with ThreadPoolExecutor(2) as ex: F = first['features'] + [f for p in ex.map(page, range(1, -(-n // PAGE))) for f in p['features']]
    assert len(F) == n, f'{name}: {len(F)} of {n} came'; json.dump(F, open(f, 'w', encoding='utf8')); return F

short = lambda code: code.replace('-000000', '')
class Net:
    """streams: [(key of the line, metres from its mouth, length, key of its lake or None, its name, its code, [points, from the mouth up])], lakes: {key: name}"""
    def __init__(self, streams, lakes):
        self.lakes = lakes; self.by = collections.defaultdict(list); self.at = collections.defaultdict(list)
        for s in streams: self.by[s[0]].append(s); self.at[s[6][0]].append((s, s[1])); self.at[s[6][-1]].append((s, s[1] + s[2]))
        for l in self.by.values(): l.sort(key=lambda s: -s[1])
    def way(self, key, m=0.0):
        """(the names it passes from m metres above the mouth of a line, the code of the last stream, whether it went off the map): None for the code of one that is not here"""
        out, seen, code = [], set(), None
        while key not in seen:
            seen.add(key); l = [s for s in self.by.get(key, ()) if s[1] <= m + .01]
            if not l: return out, None, False
            for s in l:
                n = self.lakes.get(s[3]) or s[4]
                if n and out[-1:] != [n]: out.append(n)
            z = l[-1]; code = short(z[5])
            if z[1] > 1: return out, code, True
            on = [(s, q) for s, q in self.at[z[6][0]] if s[0] != key and len(short(s[5])) < len(code)]
            if not on: return out, code, False
            s, m = min(on, key=lambda x: len(short(x[0][5]))); key = s[0]
        raise SystemExit(f'the streams go round in a ring at {out}')

def beyond(code, rivers, way):
    """the rivers whose codes a code begins with, the nearest first, but for what the way has just named: [the Okanagan River, the Columbia River]"""
    p = code.split('-'); l = [n for i in range(len(p), 0, -1) if (n := rivers.get('-'.join(p[:i])))]; return l[1:] if l and way[-1:] == l[:1] else l

def main(cached):
    import numpy as np, shapely
    from geo import CITY_DIR, ROOT, to_local
    B = json.load(open(os.path.join(CITY_DIR, 'city.json'), encoding='utf8'))['bounds']; d = os.path.join(ROOT, '.geo', 'kelowna', 'fwa'); os.makedirs(d, exist_ok=True); F = {k: fetch(k, d, cached, B) for k in LAYERS}
    day = datetime.date.fromtimestamp(os.path.getmtime(os.path.join(d, 'streams.json'))).isoformat(); P = lambda f: f['properties']; pts = lambda f: [(round(q[0], 6), round(q[1], 6)) for q in (f['geometry']['coordinates'] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates'][0])]
    S = [(p['BLUE_LINE_KEY'], p['DOWNSTREAM_ROUTE_MEASURE'], p['LENGTH_METRE'], p['WATERBODY_KEY'], p['GNIS_NAME'], p['FWA_WATERSHED_CODE'], pts(f)) for f in F['streams'] for p in [P(f)]]
    lakes = {P(f)['WATERBODY_KEY']: P(f)['GNIS_NAME_1'] for f in F['lakes'] if P(f)['GNIS_NAME_1']}
    net = Net(S, lakes); rivers = {short(P(f)['FWA_WATERSHED_CODE']): P(f)['GNIS_NAME'] for f in F['named']}
    L = to_local(np.array([shapely.linestrings(s[6]) for s in S])); tree = shapely.STRtree(L)
    def whole(key, m=0.0): w, code, off = net.way(key, m); return (w + beyond(code, rivers, w)) if off else None
    bad = 0
    for n, (x, y, must) in TEN.items():
        q = shapely.points(x, y); i = int(tree.query_nearest(q)[0]); w = whole(S[i][0], S[i][1] + S[i][2] * float(shapely.line_locate_point(L[i], q, normalized=True))); rest = iter(w or []); ok = bool(w) and all(m in rest for m in must) and w[-1] == must[-1]; bad += not ok
        print('ok ' if ok else 'BAD', n, f'{L[i].distance(q):.0f} m to the stream:', ' > '.join(w or ['it does not leave the map']))
    if bad: raise SystemExit('not written: a place no longer ends where it did')
    land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(f['geometry']))).buffer(0) for f in json.load(open(os.path.join(ROOT, '.geo', 'kelowna', 'listed', 'reserves.json'), encoding='utf8'))['features'] if f['geometry']]); reserve = land; land = land.buffer(30); shapely.prepare(land)
    box = to_local(shapely.box(B['west'], B['south'], B['east'], B['north'])).buffer(-300); names, out, left = [], [], collections.Counter(); line = collections.defaultdict(list)
    for s, g in zip(S, L): line[s[0]].append((s[1], g))
    at = lambda n: names.index(n) if n in names else (names.append(n) or len(names) - 1)
    for f in sorted(F['named'], key=lambda f: (-P(f)['AREA_HA'], P(f)['GNIS_NAME'])):
        n, key = P(f)['GNIS_NAME'], P(f)['BLUE_LINE_KEY']; w = whole(key)
        if w is None: left['the mouth is off the map, or it ends in the ground'] += 1; continue
        if WAIT & {n, *w}: left['the name waits, or that of a creek it runs into'] += 1; continue
        g = shapely.union_all([g for _, g in line[key]])
        if g.intersection(reserve).length > .2 * g.length: left['more than a fifth of it on reserve land'] += 1; print('left', n); continue
        c = np.concatenate([shapely.get_coordinates(shapely.segmentize(g, 50)) for _, g in sorted(line[key], key=lambda x: x[0])]); mid = c[len(c) // 2]; p = shapely.points(c); c = c[~shapely.intersects(land, p) & shapely.contains(box, p)]
        if not len(c): left['on reserve land, or at the edge of the map'] += 1; continue
        x, y = c[np.argmin(((c - mid) ** 2).sum(1))]; w = w[1:] if w[0] == n else w
        out.append([n, round(x), round(y), round(P(f)['AREA_HA'] / 100, 1), [at(q) for q in w], [at(q) for q in dict.fromkeys(lakes[s[3]] for s in net.by[key] if s[3] in lakes) if q != w[0]]])
    with open(os.path.join(CITY_DIR, 'static', 'city', 'creeks.json'), 'w', encoding='utf8') as o: o.write(json.dumps({'read': day, 'names': names, 'creeks': '@'}, separators=(',', ':'), ensure_ascii=False).replace('"@"', '[\n' + ',\n'.join(json.dumps(c, separators=(',', ':'), ensure_ascii=False) for c in out) + ']') + '\n')
    print(len(out), 'creeks;', dict(left)); print(names)

if __name__ == '__main__': main('--cached' in sys.argv)
