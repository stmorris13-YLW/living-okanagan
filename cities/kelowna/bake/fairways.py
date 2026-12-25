"""Fairways of the golf courses nobody has mapped, from space: writes cities/kelowna/fairways.geojson, which the bake reads.

    CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/fairways.py

OpenStreetMap has the outline of every course here but the holes of only some: Gallagher's Canyon, Black Mountain, Mission Creek
and Vernon are blank inside. In a dry Okanagan summer only watered turf is bright in near infrared, so the European satellites
Sentinel-2 (10 m pixels) see each fairway. This takes the middle value of the clearest days of July and August, learns from
the courses that are mapped how bright a fairway is beside a course's other grass, and says how well that does on each of them when
it was left out of the learning.

Greens, tees and bunkers are smaller than two pixels: they stay unmapped, and the map says so. Run it again in another summer
when a course is rebuilt; once somebody maps a course's fairways in OpenStreetMap, the bake uses those instead.
Contains modified Copernicus Sentinel data."""
import concurrent.futures as cf, json, os, pickle, re, sys, urllib.request
import numpy as np, shapely
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
YEAR, MONTHS, DAYS, UP, WATERED = 2026, (7, 8), 14, 4, 4500   # the summer; how many of its clearest days; steps to a pixel when an outline is drawn; infrared of green turf in summer, at least
BUCKET = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/'
OUT = os.path.join(HERE, '../fairways.geojson')
PARTS = {'fairway', 'green', 'tee'}

def scenes(square, year=YEAR, months=MONTHS):
    out = []
    for m in months:
        x = urllib.request.urlopen(f'{BUCKET}?list-type=2&prefix=sentinel-s2-l2a-cogs/11/U/{square}/{year}/{m}/&delimiter=/', timeout=30).read().decode()
        out += re.findall(r'<Prefix>([^<]*L2A/)</Prefix>', x)
    return out

def median(stack, days=DAYS):
    """near infrared and greenness of a place, the middle value of its clearest days: [(blue, red, infrared)] -> (2, h, w)"""
    clear = sorted((s for s in stack if s is not None and (s[0] > 0).mean() > .98), key=lambda s: float(np.percentile(s[0], 75)))[:days]   # cloud and smoke are bright in blue
    if len(clear) < 3: raise SystemExit('fewer than three clear days')
    return np.median([np.stack([n, (n - r) / (n + r + 1e-3)]) for _, r, n in clear], 0)

def views(m, up=UP):
    """a median on a grid `up` times finer: (infrared, greenness, how much brighter than the 110 m about it)"""
    n, g = (ndimage.zoom(a, up, order=3, grid_mode=True, mode='nearest') for a in m); return n, g, n - ndimage.uniform_filter(n, 11 * up)
def turf(v, inside, level):
    """watered turf: `level` of the way to a course's own brightest grass, and brighter than what is about it. A course without
    any bright grass is not watered, or is no longer there"""
    n, g, over = v; green = inside & (g > .7)
    if not green.any(): return green
    top = np.percentile(n[green], 95); return green & (n > level * top) & (over > .05 * top) if top > WATERED else np.zeros_like(green)

def score(p, truth): return float((p & truth).sum() / max((p | truth).sum(), 1))

def outlines(mask, to_xy, least=900):
    """the pieces of a mask as smooth polygons; to_xy: (column, row) -> map coordinates in metres"""
    from rasterio.features import shapes
    m = ndimage.binary_opening(mask, iterations=1); out = []
    for g, v in shapes(m.astype('u1'), mask=m):
        p = shapely.transform(shapely.geometry.shape(g), lambda c: np.column_stack(to_xy(c[:, 0], c[:, 1]))).buffer(4).buffer(-8).buffer(4)
        out += [q for q in shapely.get_parts(p) if q.area > least]
    return [shapely.Polygon(q.exterior, [r for r in q.interiors if shapely.Polygon(r).area > 250]).simplify(1.6) for q in out]

def main():
    os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR')
    if os.environ.get('SSL_CERT_FILE'): os.environ.setdefault('CURL_CA_BUNDLE', os.environ['SSL_CERT_FILE'])
    import rasterio
    from affine import Affine
    from rasterio.features import rasterize
    from rasterio.warp import transform as warp
    from rasterio.windows import from_bounds
    from geo import inv, to_local
    L = pickle.load(open(os.path.join(HERE, '../../../.geo/kelowna/osm/layers.pkl'), 'rb'))
    utm = lambda g: shapely.transform(g, lambda c: np.column_stack(warp('EPSG:4326', 'EPSG:32611', *inv(c[:, 0], c[:, 1]))))
    parts = [(g, c) for g, c, *_ in L['area'] if c in PARTS]; tree = shapely.STRtree([g for g, _ in parts]); known, blank, taken = [], [], []
    for g, c, n, _ in sorted((a for a in L['area'] if a[1] == 'golf'), key=lambda a: (not a[2], -a[0].area)):
        if g.area < 30000 or any(shapely.intersection(g, t).area > .5 * g.area for t in taken): continue   # a course drawn twice
        taken.append(g); inside = [parts[i] for i in tree.query(g, predicate='intersects')]; fw = sum(c == 'fairway' for _, c in inside)
        if fw >= 9 and g.area > 250000: known.append((n or 'unnamed', g, [p for p, _ in inside]))
        elif fw < 3: blank.append((n or 'unnamed', g, []))
    print(len(known), 'courses mapped,', len(blank), 'to look at')
    use = {}
    for n, g, p in known + blank: u = utm(g); use[id(g)] = (u, 'LR' if u.bounds[1] > 5490400 else 'LQ')
    days = {s: scenes(s) for s in {q for _, q in use.values()}}
    def read(a):
        g, scene, band = a; u, _ = use[id(g)]
        try:
            with rasterio.open(f'/vsicurl/{BUCKET}{scene}{band}.tif') as d:
                w = from_bounds(*u.buffer(60).bounds, d.transform).round_offsets().round_lengths(); return d.read(1, window=w).astype('f4'), d.window_transform(w)
        except rasterio.errors.RasterioError: return None
    jobs = [(g, s, b) for _, g, _ in known + blank for s in days[use[id(g)][1]] for b in ('B02', 'B04', 'B08')]
    with cf.ThreadPoolExecutor(24) as ex: got = dict(zip([(id(g), s, b) for g, s, b in jobs], ex.map(read, jobs)))
    def look(g):
        st, T = [], None
        for s in days[use[id(g)][1]]:
            q = [got[(id(g), s, b)] for b in ('B02', 'B04', 'B08')]
            if any(x is None for x in q): continue
            T = q[0][1]; st.append(tuple(x[0] for x in q))
        return median(st), T * Affine.scale(1 / UP)
    grid = lambda gs, m, T: rasterize([(g, 1) for g in gs], out_shape=(m.shape[1] * UP, m.shape[2] * UP), transform=T, dtype='u1').astype(bool)
    tests = []; levels = np.arange(.70, .97, .03)
    for n, g, p in known:
        m, T = look(g); v = views(m); inside = grid([use[id(g)][0]], m, T); truth = grid([utm(q) for q in p], m, T) & inside; tests.append((n, [score(turf(v, inside, t), truth) for t in levels], (v, inside, truth)))
    S = np.array([s for _, s, _ in tests]); rows = []
    for i, (n, s, (v, inside, truth)) in enumerate(tests):
        t = int(np.argmax(np.delete(S, i, 0).mean(0))); p = turf(v, inside, levels[t]); rows.append((s[t], (p & truth).sum() / p.sum(), (p & truth).sum() / truth.sum())); print(f'  {n:42} level {levels[t]:.2f}  right {rows[-1][1]:.0%} of what it draws, finds {rows[-1][2]:.0%}, overlap {s[t]:.2f}')
    bright = levels[int(np.argmax(S.mean(0)))]; right, finds = np.mean([r[1] for r in rows]), np.mean([r[2] for r in rows]); print(f'level {bright:.2f}: {right:.0%} right, {finds:.0%} found, on courses left out of the learning')
    feats = []
    for n, g, _ in blank:
        m, T = look(g); u = use[id(g)][0]; mask = turf(views(m), grid([u], m, T), bright); ps = [q for p in outlines(mask, lambda c, r: (T.c + c * T.a, T.f + r * T.e)) for q in shapely.get_parts(shapely.intersection(p, u.buffer(-2))) if q.geom_type == 'Polygon' and q.area > 900]
        print(f'  {n:42} {len(ps):3} pieces, {sum(p.area for p in ps) / 1e4:.1f} ha of {u.area / 1e4:.1f}')
        for p in ps: q = shapely.transform(p, lambda c: np.column_stack(warp('EPSG:32611', 'EPSG:4326', c[:, 0], c[:, 1]))); feats.append(dict(type='Feature', properties=dict(kind='fairway', course=n), geometry=json.loads(shapely.to_geojson(shapely.set_precision(q, 1e-6)))))
    json.dump(dict(type='FeatureCollection', source=f'Contains modified Copernicus Sentinel data {YEAR}', year=YEAR, right=round(float(right), 2), found=round(float(finds), 2), features=feats), open(OUT, 'w'), separators=(',', ':')); print(len(feats), 'fairways,', os.path.getsize(OUT) // 1024, 'kB')

if __name__ == '__main__': main()
