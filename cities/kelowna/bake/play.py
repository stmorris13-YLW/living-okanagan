"""Kelowna's play parks for the page: cities/kelowna/static/city/play.json, read by web/src/live/play.ts. No bake and no new tiles.

  python3 cities/kelowna/bake/play.py [--geo .geo]

What stands in each playground is kept by hand, with its sources, in cities/kelowna/play.json. This adds what can be measured or looked up:

  the outline         OpenStreetMap, by way of the newest release of Overture Maps; for the few that the map has not got, a
                      plain shape in the right park ("ring" in the hand-kept file)
  address, dogs, size the City's own list of parks (Open Government Licence - Kelowna)
  shade and slope     the laser survey of 2018 (Natural Resources Canada, HRDEM Mosaic, Open Government Licence - Canada): how much of the
                      playground lies in the shadow of what stood round it at 10, 13 and 16 o'clock on a day in the middle of July
  how far to          the nearest street with cars, water, toilets, parking and bus stop on the map, in a straight line

Where a piece stands inside its playground is not published anywhere. Those with "at" stand where the survey shows something of that
size; the rest are set out so that nothing overlaps, and the cards say so. Its fetches are kept in <geo>/play, so a second run asks nobody."""
import argparse, json, math, os, pickle, re, sys, urllib.request
import numpy as np, shapely
from shapely.geometry import Point, Polygon, box, shape
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__)); CITY = os.path.join(HERE, '..'); ROOT = os.path.join(CITY, '..', '..')
C = json.load(open(os.path.join(CITY, 'city.json'), encoding='utf8'))
LAT, LON, M_LAT, M_LON = 49.8872, -119.4965, 111226.887, 71863.334                          # as shared/geo.ts has them for this city
PARKS = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline/OpenData_Planning_and_other/MapServer/14/query?where=1%3D1&outFields=LOCATIONDESC,NOTE1,NOTE9,STATUS_CLASS,DOG_STATUS_DESC,WEB_LINK&outSR=4326&f=geojson'
BOX = (-119.62, 49.75, -119.33, 50.02)
HALF = 45                                                                                   # metres of the survey each side of a playground
HOURS = (10, 13, 16)                                                                        # by the clock, in summer time
CARS = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street'}

metres = lambda g: shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON) * M_LON, (c[:, 1] - LAT) * M_LAT]))

# ------------------------------------------------------------------------------------------------------------------------ what is fetched
def kept(geo, name, make):
    p = os.path.join(geo, 'play', name)
    if not os.path.exists(p):
        d = make(); os.makedirs(os.path.dirname(p), exist_ok=True); pickle.dump(d, open(p, 'wb'))
    return pickle.load(open(p, 'rb'))

def overture():
    """(release, {type: rows}) of what stands and lies in the city, with outlines in local metres"""
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    x = urllib.request.urlopen('https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/', timeout=60).read().decode()
    rel = sorted(re.findall(r'<Prefix>release/([0-9][^/]+)/</Prefix>', x))[-1]; f = lambda k: pc.field('bbox', k)
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **({'tls_ca_file_path': os.environ['AWS_CA_BUNDLE']} if os.environ.get('AWS_CA_BUNDLE') else {}))
    def rows(theme, kind, want):
        t = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme={theme}/type={kind}/', filesystem=s3, format='parquet').to_table(columns=['id', 'class', 'names', 'geometry'], filter=(f('xmin') < BOX[2]) & (f('xmax') > BOX[0]) & (f('ymin') < BOX[3]) & (f('ymax') > BOX[1])).to_pylist()
        return [(r['class'], (r.get('names') or {}).get('primary'), metres(shapely.from_wkb(bytes(r['geometry'])))) for r in t if want is None or r['class'] in want]
    return rel, {'land_use': rows('base', 'land_use', {'playground'}), 'infrastructure': rows('base', 'infrastructure', {'toilets', 'parking', 'bus_stop', 'fence'}), 'water': rows('base', 'water', None), 'segment': rows('transportation', 'segment', CARS)}

def city_parks():
    d = json.load(urllib.request.urlopen(PARKS, timeout=60))['features']
    return [(f['properties'], metres(shape(f['geometry'])).buffer(0)) for f in d if f['geometry']]

def survey(x, n):
    """(the ground, the top of what stands on it) about a point, a metre apart, from north to south and west to east"""
    import rasterio
    from rasterio.warp import transform
    from rasterio.windows import from_bounds
    from terrain import SOURCE
    s = np.arange(-HALF, HALF + 1.0); X, N = np.meshgrid(x + s, n + s[::-1]); lon, lat = LON + X / M_LON, LAT + N / M_LAT; out = []
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
        for k in ('dtm', 'dsm'):
            with rasterio.open('/vsicurl/' + SOURCE % k) as d:
                a, b = (np.array(v).reshape(X.shape) for v in transform('EPSG:4326', d.crs, lon.ravel(), lat.ravel()))
                w = from_bounds(a.min() - 3, b.min() - 3, a.max() + 3, b.max() + 3, d.transform).round_offsets().round_lengths(); z = d.read(1, window=w).astype('f4'); z[z < -1000] = np.nan; l, _, _, t = d.window_bounds(w); r = d.res[0]
                out.append(z[np.clip(((t - b) / r).astype(int), 0, z.shape[0] - 1), np.clip(((a - l) / r).astype(int), 0, z.shape[1] - 1)])
    return out

# --------------------------------------------------------------------------------------------------------------------- what is worked out
def sun(hour, day=196, lat=LAT, lon=LON, zone=-7):
    """(height, bearing) of the sun in degrees by the clock, on a day of the year (196 is 15 July): Spencer's series, good to a quarter of a degree"""
    g = 2 * math.pi * (day - 1 + (hour - 12) / 24) / 365
    dec = .006918 - .399912 * math.cos(g) + .070257 * math.sin(g) - .006758 * math.cos(2 * g) + .000907 * math.sin(2 * g) - .002697 * math.cos(3 * g) + .00148 * math.sin(3 * g)
    eq = 229.18 * (.000075 + .001868 * math.cos(g) - .032077 * math.sin(g) - .014615 * math.cos(2 * g) - .040849 * math.sin(2 * g))
    h = math.radians(((hour - zone) * 60 + eq + 4 * lon) / 4 - 180); p = math.radians(lat)
    alt = math.asin(math.sin(p) * math.sin(dec) + math.cos(p) * math.cos(dec) * math.cos(h)); az = math.atan2(-math.cos(dec) * math.sin(h), math.sin(dec) * math.cos(p) - math.cos(dec) * math.sin(p) * math.cos(h))
    return math.degrees(alt), math.degrees(az) % 360

def shaded(dtm, dsm, inside, alt, az, tall=2.5):
    """the share of `inside` that lies in the shadow of something, a child's height above the ground. Under a crown is shade too: the survey gives the top of a tree."""
    eye = dtm + 1.0; dark = (dsm - dtm) > tall; e, s, up = math.sin(math.radians(az)), -math.cos(math.radians(az)), math.tan(math.radians(alt)); R, K = np.indices(dtm.shape)
    for d in range(1, HALF * 2):
        i, j = np.rint(R + s * d).astype(int), np.rint(K + e * d).astype(int); ok = (i >= 0) & (j >= 0) & (i < dtm.shape[0]) & (j < dtm.shape[1])
        if not ok.any(): break
        t = np.where(ok, dsm[np.clip(i, 0, dtm.shape[0] - 1), np.clip(j, 0, dtm.shape[1] - 1)], -1e9); dark |= t > eye + up * d
    return float(dark[inside].mean())

def slope(dtm, inside):
    """how steeply the playground as a whole lies, in per cent: a plane through its ground"""
    i, j = np.nonzero(inside & np.isfinite(dtm)); a = np.column_stack([j, i, np.ones(len(i))]); c, *_ = np.linalg.lstsq(a, dtm[i, j], rcond=None); return float(math.hypot(c[0], c[1]) * 100)

def ring_of(p):
    """a plain outline for a playground that the map has not got: "round <along> <across>" or "box <along> <across> <bearing of the long side>" """
    k, l, w, *t = p['ring'].split(); l, w, t = float(l), float(w), float(t[0]) if t else 90; x, n = p['at']
    if k == 'round': q = [(l * math.cos(a) * (1 + .07 * math.sin(3 * a)), w * math.sin(a) * (1 + .07 * math.cos(2 * a))) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)]
    else: q = list(box(-l / 2, -w / 2, l / 2, w / 2).buffer(-4).buffer(4, quad_segs=4).exterior.coords)[:-1]
    c, s = math.cos(math.radians(90 - t)), math.sin(math.radians(90 - t)); return Polygon([(x + a * c - b * s, n + a * s + b * c) for a, b in q])

def foot(x, n, turn, l, w, grow=0.):
    """the ground a piece takes up; turn: the bearing of its length"""
    t = math.radians(turn); s, c = math.sin(t), math.cos(t); h = [(a * (l / 2 + grow), b * (w / 2 + grow)) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    return Polygon([(x + a * s + b * c, n + a * c - b * s) for a, b in h])

def room(g, kinds):
    """metres along and across that a piece needs: that of its kind, or by its seats and its decks"""
    l, w = kinds[g['k']][4:6]
    if g['k'] == 'swing' and g.get('seats'): return -(-len(g['seats']) // 2) * 3.2 + .8, 3
    if g['k'] == 'tower' and g.get('deck'): d = g['deck']; return 3 * len(d) - 1.5 + math.ceil(d[0] / .24) * .26 + d[-1] * 1.55 + .4, 5.5 + (2 if g.get('slides', 1) > 1 or g.get('bars') else 0)
    return l, w

def set_out(ring, gear, kinds, keep_off=()):
    """[(x, n, turn)] for the pieces, in their order: the biggest first, each as far from the others and from the edge as it can be, along the
    long side or across it. The same answer every time. One that finds no room in the playground stands beside it."""
    c = ring.centroid; r = ring.minimum_rotated_rectangle.exterior.coords; e = max(((r[i], r[i + 1]) for i in range(4)), key=lambda q: math.dist(*q)); long = math.degrees(math.atan2(e[1][0] - e[0][0], e[1][1] - e[0][1])) % 180
    size = lambda g: room(g, kinds); out = [None] * len(gear); taken = []
    for i, g in enumerate(gear):
        if 'at' in g: out[i] = (c.x + g['at'][0], c.y + g['at'][1], g.get('turn', long)); taken.append(foot(*out[i], *size(g)))
    x0, n0, x1, n1 = ring.bounds; X, N = (v.ravel() for v in np.meshgrid(np.arange(x0 - 12, x1 + 12.1), np.arange(n0 - 12, n1 + 12.1))); off = unary_union(list(keep_off)) if len(keep_off) else None
    for i in sorted((i for i in range(len(gear)) if out[i] is None), key=lambda i: (-size(gear[i])[0] * size(gear[i])[1], i)):
        l, w = size(gear[i]); best = None; busy = unary_union(taken) if taken else None
        for turn in (long, (long + 90) % 180, (long + 45) % 180):
            q = np.array(foot(0, 0, turn, l, w).exterior.coords); f = shapely.polygons(q[None] + np.column_stack([X, N])[:, None]); d = shapely.distance(f, busy) if busy is not None else np.full(len(f), 6.)
            score = np.minimum(d, 4.) - 14 * shapely.area(shapely.difference(f, ring)) / (l * w) - .02 * np.hypot(X - c.x, N - c.y) - (.3 if turn != long else 0)
            if off is not None: score = score - 3 * shapely.area(shapely.intersection(f, off)) / (l * w)
            score[d < 1.2] = -np.inf; k = int(np.argmax(np.round(score, 6)))
            if best is None or score[k] > best[0] + 1e-6: best = (score[k], X[k], N[k], turn)
        out[i] = best[1:]; taken.append(foot(*out[i], l, w))
    return [(round(float(x), 1), round(float(n), 1), round(float(t))) for x, n, t in out]

# the City's list has a blank, or no area at all, where nothing is known
told_only = lambda e: {k: v for k, v in e.items() if v not in (None, 0, '', ' ')}

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--geo', default=os.path.join(ROOT, '.geo')); a = ap.parse_args()
    H = json.load(open(os.path.join(CITY, 'play.json'), encoding='utf8')); kinds = H['kinds']; rel, O = kept(a.geo, 'overture.pkl', overture); P = kept(a.geo, 'parks.pkl', city_parks)
    grounds = [g for k, _, g in O['land_use'] if g.geom_type in ('Polygon', 'MultiPolygon')]; streets = shapely.STRtree([g for *_, g in O['segment']]); wet = [(k, g) for k, _, g in O['water'] if k not in ('swimming_pool', 'fountain', 'human_made', 'drain', 'ditch')]; T = shapely.STRtree([g for _, g in wet])
    of = {k: shapely.STRtree([g for c, _, g in O['infrastructure'] if c == k]) for k in ('toilets', 'parking', 'bus_stop', 'fence')}
    def far(t, g, most):
        i = t.query_nearest(g, max_distance=most); return round(t.geometries[i[0]].distance(g)) if len(i) else None
    def lake(g):
        i = T.query_nearest(g, max_distance=300)
        return [round(T.geometries[i[0]].distance(g)), 'creek' if wet[i[0]][0] in ('stream', 'river', 'canal') else 'water'] if len(i) else None
    def outline(name, at):
        park = [(p, g) for p, g in P if p['LOCATIONDESC'] == name]; near = [g for g in grounds if any(q.buffer(8).contains(g.centroid) for _, g_ in park for q in [g_])]
        if at: near = [g for g in near if g.distance(Point(at)) < 12]
        g = max((g for g in near if not splash(g)), key=lambda g: g.area, default=None); g = max(g.geoms, key=lambda q: q.area) if g is not None and g.geom_type == 'MultiPolygon' else g
        return g, (park[0][0] if park else None)
    pads = [Point(q) for q in ((6696, 628), (-450, -292), (-1632, -10418))]; splash = lambda g: any(g.distance(q) < 5 for q in pads)     # the waterparks are play areas on the map too
    def told(g, p, at):
        c = g.centroid; key = f'survey_{round(c.x)}_{round(c.y)}.pkl'; dtm, dsm = kept(a.geo, key, lambda: survey(c.x, c.y)); s = np.arange(-HALF, HALF + 1.0); X, N = np.meshgrid(c.x + s, c.y + s[::-1]); inside = shapely.contains_xy(g, X, N)
        road = streets.geometries.take(streets.query_nearest(g))[0].distance(g) if len(streets) else None; m = {'street': round(road), 'water': lake(g), 'toilets': far(of['toilets'], g, 500), 'parking': far(of['parking'], g, 400), 'stop': far(of['bus_stop'], g, 800)}
        if np.isfinite(dtm).all() and np.isfinite(dsm).all() and inside.sum() > 30: m['shade'] = [round(shaded(dtm, dsm, inside, *sun(h)) * 100) for h in HOURS]; m['slope'] = round(slope(dtm, inside), 1)
        f = unary_union(of['fence'].geometries.take(of['fence'].query(g.buffer(4))))
        if f.intersection(g.buffer(4)).length > .6 * g.length: m['fence'] = 1
        return {k: v for k, v in m.items() if v is not None}, (dtm, dsm, X, N)
    out = []
    for p in H['parks']:
        g, info = outline(p['park'], p.get('at')) if p.get('park') and 'ring' not in p else (ring_of(p), next((q for q, _ in P if q['LOCATIONDESC'] == p.get('park')), None))
        assert g is not None, p['n']; c = g.centroid; m, (dtm, dsm, X, N) = told(g, p, p.get('at'))
        if 'ring' in p: m = {k: v for k, v in m.items() if k in ('toilets', 'parking', 'stop')}          # where it lies in its park is only about right: nothing that hangs on a few metres
        if p.get('opened', '')[-4:] > '2018': m.pop('slope', None); m['anew'] = 1              # made anew since the survey: its ground, and some of what gave shade
        e = {k: p[k] for k in ('id', 'n', 'say', 'best', 'surface', 'floor', 'opened', 'colours', 'fence', 'also', 'facts', 'unsure', 'keep', 'clear') if k in p}
        e |= {'x': round(c.x, 1), 'y': round(c.y, 1), 'a': round(g.area), 'ring': [[round(x, 1), round(n, 1)] for x, n in list(g.simplify(.3).exterior.coords)[:-1]], 'm': m, 'from': p['src']}
        if 'ring' in p: e['guess'] = 1
        e['at'] = p.get('addr') or (info or {}).get('NOTE9'); e['ha'] = p.get('ha') or (info or {}).get('NOTE1'); e['dogs'] = (info or {}).get('DOG_STATUS_DESC')
        gear = [dict(q) for q in p['gear']]; one = [q for q in gear if not q.get('apart') for _ in range(1 if q['k'] == 'swing' else q.get('n', 1))]          # two saucer swings are two pieces to draw, and one line to read
        crown = (dsm - dtm > 6) & shapely.contains_xy(g.buffer(14), X, N); trunks = [Point(x, n).buffer(1.2, quad_segs=2) for x, n in zip(X[crown][::9], N[crown][::9])] if 'ring' not in p else []
        spots = [] if p.get('keep') else set_out(g, one, kinds, trunks); it = iter(spots)
        for q in gear: q.pop('turn', None); q['at'] = [list(next(it)) for _ in range(1 if q['k'] == 'swing' else q.get('n', 1))] if spots and not q.pop('apart', None) else None; q.pop('apart', None)
        e['gear'] = [{k: v for k, v in q.items() if v is not None} for q in gear]; out.append(told_only(e))
    bare = []
    for n in H['unlisted']:
        name = n + (' Regional Park' if n == 'Bertram Creek' else ' Park'); g, info = outline(name, None); assert g is not None, name; c = g.centroid; m, _ = told(g, None, None)
        bare.append(told_only({'id': n.lower().replace(' ', '-'), 'n': name + ' playground', 'x': round(c.x, 1), 'y': round(c.y, 1), 'a': round(g.area), 'ring': [[round(x, 1), round(q, 1)] for x, q in list(g.simplify(.3).exterior.coords)[:-1]], 'm': m, 'at': info.get('NOTE9'), 'ha': info.get('NOTE1'), 'dogs': info.get('DOG_STATUS_DESC')}))
    used = {q['k'] for e in out for q in e['gear']}
    res = {'read': H['read'], 'map': rel, 'flown': 2018, 'hours': HOURS, 'sources': H['sources'], 'kinds': {k: {'n': v[0], 's': v[1], 'also': v[2], 'say': v[3], 'size': v[4:6]} for k, v in kinds.items() if k in used}, 'parks': out + bare}
    p = os.path.join(CITY, 'static', 'city', 'play.json'); d = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    open(p, 'w', encoding='utf8').write('{' + ',\n'.join(f'{d(k)}:' + ('[\n' + ',\n'.join(d(q) for q in v) + ']' if k == 'parks' else d(v)) for k, v in res.items()) + '}\n')
    print(f'{len(out)} playgrounds with a list, {len(bare)} without; {sum(len(q["at"]) for e in out for q in e["gear"] if "at" in q)} pieces set out; {os.path.getsize(p) // 1024} KB')
    for e in out + bare: print(f"  {e['n'][:44]:44} {e['a']:5} m2  {e['m']}")

if __name__ == '__main__': main()
