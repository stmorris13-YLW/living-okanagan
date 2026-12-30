"""Measures the baked map area by area, for the coverage audit: what is drawn, where it came from, and how far it is from independent
surveys. It only reads. Writes cities/<city>/audit/measures.json, from which grade.py makes every grade again without a download.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py fetch     once: the laser survey, some minutes
  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/measure.py           about a minute

Needs the released map (CITY=kelowna sh tools/get-city.sh), and what the bake read, in .geo/<city>: see docs/COVERAGE-AUDIT.md.

How a building's height is traced: the map keeps the height, not its source. So the rule in tools/bake/bake.py that would have given each building its height is worked
out again from the source data, and counts only if the number on the map is the one that rule gives."""
import collections, glob, gzip, json, math, os, re, struct, sys, time
from multiprocessing import Pool
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import sources
from geo import *
import numpy as np, shapely
from scipy import ndimage
from scipy.spatial import cKDTree

MAP = os.path.join(os.environ.get('TILES_DIR') or os.path.join(ROOT, 'web', 'public'), 'city')
BAKE = json.load(open(os.path.join(CITY_DIR, 'bake.json'), encoding='utf8'))
META = json.load(open(os.path.join(MAP, 'meta.json'), encoding='utf8'))
PIN = dict(l.strip().split('=', 1) for l in open(os.path.join(CITY_DIR, 'tiles.env')) if '=' in l)
C10 = 10.0; N_END = (TY1 + 1) * TILE; W10, H10 = (TX1 - TX0 + 1) * 100, (TY1 - TY0 + 1) * 100
HILLS = 1000.0       # metres: land outside every area is counted apart above this
MIDDLE = 15000.0     # metres north and south of the city's centre: where the valley's middle ends
BETWEEN = ['Between: north', 'Between: middle', 'Between: south', 'Between: hills']
P = 2.0              # metres: the grain at which the laser survey is read
TALL = 3.0           # metres: what counts as a tree in it
LIDAR = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/2_3-mosaic-1m-%s.tif'
SHARED = {}

# ---------------------------------------------------------------- reading the map
def unpack(b, n, t, w):
    """tools/bake/codec.py enc(), undone"""
    if t == 'i2':
        q = np.frombuffer(b, 'u1', 2 * n).reshape(2 * w, n // w).astype('i4'); z = q[0::2] | q[1::2] << 8; return (np.cumsum((z >> 1) ^ -(z & 1), 1) & 0xffff).astype('u2').view('i2').T
    if t == 'u1': return np.cumsum(np.frombuffer(b, 'u1', n).reshape(w, n // w), 1, dtype='u1').T
    k = int(t[1:]); q = np.frombuffer(b, 'u1', n * k).reshape(k, n).astype('i8'); z = sum(q[i] << 8 * i for i in range(k)); return (np.cumsum((z >> 1) ^ -(z & 1)) & ((1 << 8 * k) - 1)).astype(t)
def tile(kind, tx, ty, want):
    f = f'{MAP}/{kind}/{tx}_{ty}.bin.gz'
    if not os.path.exists(f): return {}
    b = gzip.open(f).read(); assert b[:4] == b'LBT2', f; n = struct.unpack_from('<I', b, 4)[0]; h = json.loads(b[8:8 + n])
    return {k: unpack(b[8 + n + o:], c, t, w) for k, (o, c, t, w) in h['s'].items() if k in want}
def grid(f, h, w):
    b = gzip.open(f).read(); assert b[:4] == b'LBH2', f
    return np.cumsum(unpack(b[4:], w * h, 'i2', 1).reshape(h, w).astype('i4'), 1) / 16.0 + META['base']
def bil(G, x, n, x0, n0, c):
    fx, fn = np.clip((x - x0) / c, 0, G.shape[1] - 1.001), np.clip((n - n0) / c, 0, G.shape[0] - 1.001); i, j = fx.astype(int), fn.astype(int); a, b = fx - i, fn - j
    return (G[j, i] * (1 - a) + G[j, i + 1] * a) * (1 - b) + (G[j + 1, i] * (1 - a) + G[j + 1, i + 1] * a) * b
def ground(x, n):
    """the height of the ground as the map has it, where a part of it has a finer grid that one's"""
    z = bil(SHARED['height'], x, n, META['gx0'], META['gn0'], META['cell'])
    for g, p in zip(SHARED['fine'], META.get('fine', [])):
        m = (x > p['x0']) & (x < p['x0'] + (p['w'] - 1) * p['cell']) & (n > p['n0']) & (n < p['n0'] + (p['h'] - 1) * p['cell'])
        if m.any(): z = np.where(m, bil(g, x, n, p['x0'], p['n0'], p['cell']), z)
    return z

# ---------------------------------------------------------------- which area a place is in
MOSTLY = .25         # with this much of its outline on reserves an area is not measured at all
def every():
    fs = json.load(open(os.path.join(CITY_DIR, 'areas.geojson'), encoding='utf8'))['features']
    return [(f['properties']['name'], to_local(shapely.geometry.shape(f['geometry'])).buffer(0)) for f in fs]
def parted(A, R):
    """the areas to measure, each without what of it is on a reserve (a First Nation is asked before it is rated: docs/GEOGRAPHIC-PROGRAMME.md), and all the land that is left out"""
    on = {n: g.intersection(R).area / g.area for n, g in A}
    shut = shapely.union_all([R, *(g for n, g in A if on[n] >= MOSTLY)]); return [(n, g.difference(shut).buffer(0)) for n, g in A if on[n] < MOSTLY], shut
def areas(): return parted(every(), shapely.union_all([g.buffer(0) for g, _ in sources.kept('reserves', lambda: sources.province('reserves'))]))
def unit_of(x, n):
    """the number of the area at each place: 0 off the map or left out, then the areas, then the four parts of the land between"""
    j, i = ((np.asarray(x) - GX0) // C10).astype(int), ((N_END - np.asarray(n)) // C10).astype(int); ok = (j >= 0) & (j < W10) & (i >= 0) & (i < H10)
    return np.where(ok, SHARED['units'][np.clip(i, 0, H10 - 1), np.clip(j, 0, W10 - 1)], 0).astype(int)
def lay_units(A, shut):
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    U = rasterize([(g, k + 1) for k, (_, g) in reversed(list(enumerate(A)))], out_shape=(H10, W10), transform=Affine(C10, 0, GX0, 0, -C10, N_END), dtype='u1')    # where two overlap the first counts, as in the bake
    out = rasterize([(shut, 1)], out_shape=(H10, W10), transform=Affine(C10, 0, GX0, 0, -C10, N_END), dtype='u1') if not shut.is_empty else np.zeros((H10, W10), 'u1')
    x, n = np.meshgrid(GX0 + (np.arange(W10) + .5) * C10, N_END - (np.arange(H10) + .5) * C10); z = bil(SHARED['height'], x, n, META['gx0'], META['gn0'], META['cell']); k = len(A)
    part = np.where(z > HILLS, k + 4, np.where(n > MIDDLE, k + 1, np.where(n < -MIDDLE, k + 3, k + 2))); inside = (x > X0) & (x < X1) & (n > N0) & (n < N1)
    return np.where(out > 0, 0, np.where(U > 0, U, np.where(inside, part, 0))).astype('u1')

# ---------------------------------------------------------------- where a building's height came from
OWN = {('height', 'OpenStreetMap'): 'tagged', ('height', 'Microsoft ML Buildings'): 'image'}
def rnd01(x, n): return (math.sin(x * 12.9898 + n * 78.233) * 43758.5453) % 1.0
def by_default(name, cls, area, x, n, dense):
    """the height bake.py gives a building of which nothing is known"""
    if re.search(r'windmill|lighthouse', name, re.I): return 21.0
    if re.search(r'cathedral|church|abbey', name + ' ' + cls, re.I): return 19.0
    if re.search(r'castle', name + ' ' + cls, re.I): return 16.0
    if cls in ('hospital', 'university', 'college', 'hotel'): return 14.0
    if cls in ('industrial', 'warehouse', 'retail', 'supermarket', 'commercial'): return 7.5 if area < 1200 else 9.5
    if dense and area > 260: return 9.8
    return 3.4 if area < 45 else 6.8 + rnd01(x, n) * 2.2 if area < 240 else 8.0
def traced(drawn, height, floors, dataset, default, detailed):
    """how the height on the map came about: 'tagged' by a mapper, 'floors' counted, 'image' (estimated by machine from pictures), 'default'
    (by its size and kind alone), 'survey' (in a detailed neighbourhood, and none of the others) or 'other'"""
    same = lambda v: v is not None and abs(drawn - max(2.6, v)) <= .27       # the tile keeps the foot and the top to 25 cm
    if height and height > 2 and same(height): return OWN.get(('height', dataset), 'tagged')
    if not (height and height > 2) and floors and same(floors * 3.2 + 1.2): return 'floors'
    if not (height and height > 2) and not floors and same(default): return 'default'
    return 'survey' if detailed else 'other'

# ---------------------------------------------------------------- one square kilometre
def laser(tx, ty):
    """(ground, tops) as surveyed by laser, 2 m to a sample, row 0 in the north; nan where not flown. Kept in .geo/<city>/audit/laser"""
    path = os.path.join(sources.A, 'laser', f'{tx}_{ty}.npz')
    if not os.path.exists(path):
        import rasterio
        from rasterio.warp import transform
        from rasterio.windows import from_bounds
        k = np.linspace(0, 499, 26); x, n = np.meshgrid(tx * TILE + (k + .5) * P, (ty + 1) * TILE - (k + .5) * P); lon, lat = inv(x, n); got = {}; fill = ndimage.map_coordinates; at = np.meshgrid(np.arange(500) * 25 / 499, np.arange(500) * 25 / 499, indexing='ij')
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='1'):
            for kind in ('dtm', 'dsm'):
                with rasterio.open('/vsicurl/' + LIDAR % kind) as d:
                    if kind == 'dtm': X, Y = (fill(np.array(v).reshape(x.shape), at, order=1) for v in transform('EPSG:4326', d.crs, lon.ravel(), lat.ravel())); w = from_bounds(X.min() - 8, Y.min() - 8, X.max() + 8, Y.max() + 8, d.transform); h, c = round(w.height / P), round(w.width / P)
                    z = d.read(1, window=w, out_shape=(h, c), masked=True).filled(np.nan).astype('f4'); l, _, _, t = d.window_bounds(w)
                    got[kind] = z[np.clip(((t - Y) / (w.height / h)).astype(int), 0, h - 1), np.clip(((X - l) / (w.width / c)).astype(int), 0, c - 1)]
        whole = {k: np.nan_to_num(np.round(v * 20), nan=0).astype('u2') for k, v in got.items()}; os.makedirs(os.path.dirname(path), exist_ok=True); np.savez_compressed(path + '.part.npz', **whole); os.replace(path + '.part.npz', path)      # twentieths of a metre; 0: not flown
    q = np.load(path); return [np.where(q[k] == 0, np.nan, q[k] / 20.0).astype('f4') for k in ('dtm', 'dsm')]
def flights(A):
    """the square kilometres to compare with the laser survey: all with a part of an area in them, and 260 of the others, always the same"""
    seen = SHARED['units'].reshape(H10 // 100, 100, W10 // 100, 100); settled = ((seen > 0) & (seen <= len(A))).any(axis=(1, 3))[::-1]; every = [(x, n) for x in range(TX0, TX1 + 1) for n in range(TY0, TY1 + 1)]; lived = {(x, n) for x, n in every if settled[n - TY0, x - TX0]}
    rest = [q for q in every if q not in lived]; return every, lived | {rest[i] for i in np.random.default_rng(10).choice(len(rest), 260, replace=False)}
def square(job):
    tx, ty, fly = job; x0, n0 = tx * TILE, ty * TILE; r = dict(tx=tx, ty=ty)
    g = tile('g', tx, ty, {'wp'}); t = tile('t', tx, ty, {'t', 'l', 'c', 'p'})
    at = lambda q: np.column_stack([q[:, 0] / 16 + x0 + 500, 500 + n0 - q[:, 2] / 16])
    if 'wp' in g: r['water'] = np.column_stack([at(g['wp']), g['wp'][:, 1] / 16 + META['base']]).astype('f4')
    if 't' in t: r['trees'] = np.column_stack([at(t['t']), t['t'][:, 3] // 1000]).astype('f4')
    if 'l' in t: r['lamps'] = at(t['l']).astype('f4')
    if 'p' in t: r['props'] = np.column_stack([at(t['p']), t['p'][:, 3] // 512]).astype('f4')
    U = SHARED['units'][(TY1 - ty) * 100:(TY1 - ty + 1) * 100, (tx - TX0) * 100:(tx - TX0 + 1) * 100]; nu = len(SHARED['names']) + 1; D = np.array([0.0] + [c['d'] for c in META['canopy']])
    c = t['c'].reshape(100, 100) if 'c' in t else np.zeros((100, 100), 'u1'); r['grown'] = np.bincount(U.ravel(), D[c].ravel(), nu); r['wooded'] = np.bincount(U.ravel(), (c > 0).ravel(), nu)
    if not fly: return r
    z, top = laser(tx, ty); known = np.isfinite(z) & np.isfinite(top); r['flown'] = np.bincount(np.repeat(np.repeat(U, 5, 0), 5, 1).ravel(), known.ravel(), nu) / 25
    if not known.any(): return r
    tall = np.where(known, top - z, 0.0); U2 = np.repeat(np.repeat(U, 5, 0), 5, 1); x, n = np.meshgrid(x0 + (np.arange(500) + .5) * P, n0 + TILE - (np.arange(500) + .5) * P)
    # the ground, at the middle of each 10 m square, off the water (a lake is flat in both, and would flatter the map)
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    T = Affine(P, 0, x0, 0, -P, n0 + TILE); wet = SHARED['wet']; k = wet[1].query(shapely.box(x0, n0, x0 + TILE, n0 + TILE), predicate='intersects'); W2 = rasterize([(wet[0][i], 1) for i in k], out_shape=(500, 500), transform=T, dtype='u1') if len(k) else np.zeros((500, 500), 'u1')
    s = np.s_[2::5, 2::5]; m = known[s] & (W2[s] == 0); e = ground(x[s], n[s]) - z[s]; r['ground'] = np.column_stack([U[m], e[m]]).astype('f4')
    # the buildings: nine tenths of the way up what stands inside each, a metre in from its walls
    ks = SHARED['by_tile'].get((tx, ty), []); B = SHARED['shapes']; in_ = [(b, i + 1) for i, k in enumerate(ks) for b in [B[k].buffer(-1.0)] if not b.is_empty and b.area >= 24]
    L = rasterize(in_, out_shape=(500, 500), transform=T, dtype='i4') if in_ else np.zeros((500, 500), 'i4'); got = np.flatnonzero((L.ravel() > 0) & known.ravel()); o = got[np.argsort(L.ravel()[got], kind='stable')]; ids, first = np.unique(L.ravel()[o], return_index=True); v = tall.ravel()[o]
    r['tops'] = [(ks[i - 1], float(np.percentile(v[a:b], 90)), b - a) for i, a, b in zip(ids, first, [*first[1:], len(v)]) if b - a >= 6]
    # the trees: the highest point within 5 m each way that is over 3 m and not on or beside a building or in the water
    near = [(B[k].buffer(2.0), 1) for k in SHARED['near'].query(shapely.box(x0, n0, x0 + TILE, n0 + TILE), predicate='intersects')]; no = (rasterize(near, out_shape=(500, 500), transform=T, dtype='u1') if near else np.zeros((500, 500), 'u1')) | W2
    sm = ndimage.gaussian_filter(tall, .7); peak = (sm == ndimage.maximum_filter(sm, 5)) & (tall > TALL) & (tall < 60) & (no == 0) & known; r['peaks'] = np.bincount(U2.ravel(), peak.ravel(), nu)
    # and those around the houses, within 25 m of a wall: woods at the edge of an area say nothing of its streets and gardens
    by = [(B[k].buffer(25.0), 1) for k in SHARED['near'].query(shapely.box(x0 - 25, n0 - 25, x0 + TILE + 25, n0 + TILE + 25), predicate='intersects')]; home = (rasterize(by, out_shape=(500, 500), transform=T, dtype='u1') if by else np.zeros((500, 500), 'u1')) & known
    r['peaks_home'] = np.bincount(U2.ravel(), (peak & (home > 0)).ravel(), nu); r['grown_home'] = np.bincount(U2.ravel(), (D[np.repeat(np.repeat(c, 5, 0), 5, 1)] / 25 * home).ravel(), nu)
    if 'trees' in r: i = np.clip(((n0 + TILE - r['trees'][:, 1]) / P).astype(int), 0, 499), np.clip(((r['trees'][:, 0] - x0) / P).astype(int), 0, 499); r['listed_home'] = np.bincount(U2[i], home[i] > 0, nu)
    return r

def surveyed(areas):
    """the outlines the City of Kelowna has measured the height of, in the areas drawn from them. Where it has none the bake took the height from the laser survey itself, which cannot confirm it"""
    if not areas: return np.array([], object)
    sys.path.insert(0, os.path.join(CITY_DIR, 'bake')); from opendata import shapes; out = []
    for n, a in areas:
        x0, n0, x1, n1 = a.bounds; w, s = inv(x0, n0); e, t = inv(x1, n1)
        got = [(to_local(q), p) for q, p in shapes(sources.G, 'audit_' + n.lower().replace(' ', '_'), 'OpenData_Planning_and_other/MapServer/17', ['BLDG_HT', 'Bldg_Statu'], (float(w), float(s), float(e), float(t)))]
        out += [q for g, p in got if p['Bldg_Statu'] == 'Active' and (p['BLDG_HT'] or 0) > 2 for q in shapely.get_parts(g) if q.geom_type == 'Polygon' and q.area >= 12 and a.contains(q.centroid)]
    return np.array(out, object)

# ---------------------------------------------------------------- everything
def frame():
    A, shut = areas(); SHARED.update(height=grid(MAP + '/height.bin.gz', META['gh'], META['gw']), names=[n for n, _ in A] + BETWEEN, fine=[grid(f'{MAP}/fine_{k}.bin.gz', p['h'], p['w']) for k, p in enumerate(META.get('fine', []))]); SHARED['units'] = lay_units(A, shut); return A
def fetch():
    """the laser survey of those squares, once: some minutes"""
    from concurrent.futures import ThreadPoolExecutor
    A = frame(); fly = sorted(flights(A)[1]); t = time.time()
    with ThreadPoolExecutor(16) as ex:
        for i, _ in enumerate(ex.map(lambda q: laser(*q) and 0, fly)):
            if i % 100 == 0: print(f'laser {i} of {len(fly)}, {time.time() - t:.0f} s', flush=True)
def main():
    import pickle, pyarrow.parquet as pq
    t0 = time.time(); say = lambda *a: print(f'[{time.time() - t0:5.1f}]', *a, flush=True)
    if f"-{META['v']}.tar" not in PIN['CITY_FILE'] or META.get('city') != CITY_ID: raise SystemExit(f"the installed map is {META.get('city')} {META['v']}, not {PIN['CITY_FILE']}: run CITY={CITY_ID} sh tools/get-city.sh")
    R = sources.everything(); L = pickle.load(open(f'{sources.G}/osm/layers.pkl', 'rb')); A = frame(); names = SHARED['names']; nu = len(names) + 1; say('areas', len(A))
    M = {n: {} for n in names}
    def put(key, v, digits=0):
        for n, q in zip(names, np.asarray(v)[1:]): M[n][key] = None if q is None or q != q else int(round(float(q))) if digits == 0 else round(float(q), digits)
    count = lambda u, w=None: np.bincount(u, w, nu)
    def middle(u, v, q=50, least=20):
        o = np.argsort(u, kind='stable'); u, v = u[o], v[o]; cut = np.searchsorted(u, np.arange(nu + 1)); return [np.percentile(v[a:b], q) if b - a >= least else np.nan for a, b in zip(cut, cut[1:])]
    put('ha', count(SHARED['units'].ravel()) / 100, 1)

    # the buildings on the map, and the source each was drawn from
    I = []
    for f in glob.glob(MAP + '/b/*.gz'):
        tx, ty = map(int, os.path.basename(f)[:-7].split('_')); i = tile('b', tx, ty, {'info'})['info'] / 4.0; I.append(np.column_stack([i[:, [0, 2]] + tx * TILE + 500, i[:, [1, 3]] + ty * TILE + 500, i[:, 5] - i[:, 4]]))
    I = np.concatenate(I)[:, [0, 2, 1, 3, 4]]
    T = pq.read_table(f'{sources.G}/overture/building.parquet').to_pylist(); g = to_local(shapely.from_wkb([bytes(r['wkb']) for r in T])); c = shapely.get_coordinates(shapely.centroid(g)); size = shapely.area(g)
    d, j = cKDTree(I[:, :4]).query(shapely.bounds(g)); on = (d < .6) & (size >= 12); u = unit_of(c[:, 0], c[:, 1]); H = I[j, 4]
    detail = shapely.union_all([q for n, q in A if n in set(BAKE['detail'])]); shapely.prepare(detail); inside = shapely.contains_xy(detail, c[:, 0], c[:, 1]); dense = set(BAKE.get('dense', []))
    how = np.array([traced(H[k], T[k]['height'], T[k]['num_floors'], (lambda s: s.get('height') or s.get(''))(R['height_sources'].get(T[k]['id'], {})), by_default(T[k]['name'] or '', T[k]['class'] or '', size[k], *c[k], u[k] > 0 and names[u[k] - 1] in dense), inside[k]) if on[k] else '' for k in range(len(T))], object)
    # a neighbourhood of bake.json "roofs" is drawn from the city's own outlines and heights, which match no building of Overture's
    roofed = ~on & (size >= 12) & np.array([k > 0 and names[k - 1] in BAKE.get('roofs', []) for k in u]); how[roofed] = 'survey'; H = np.where(roofed, np.nan, H); on = on | roofed; put('outlines_survey', count(u[roofed]))
    Q = surveyed([(n, a) for n, a in A if n in BAKE.get('roofs', [])]); d, j = cKDTree(I[:, :4]).query(shapely.bounds(Q)) if len(Q) else (np.zeros(0), np.zeros(0, int)); Q, HQ = Q[d < .6], I[j[d < .6], 4]; cq = shapely.get_coordinates(shapely.centroid(Q)).reshape(-1, 2)
    put('buildings', count(u[on])); put('undrawn', count(u[~on & (size >= 12)]))
    for k in ('survey', 'tagged', 'floors', 'image', 'default', 'other'): put('height_' + k, count(u[how == k]))
    ds = np.array([r['ds'] or '' for r in T], object); put('outlines_mapped', count(u[on & ~roofed & (ds == 'OpenStreetMap')])); put('outlines_machine', count(u[on & ~roofed & (ds != 'OpenStreetMap')]))
    shed = {'shed', 'garage', 'garages', 'carport', 'greenhouse', 'barn', 'farm_auxiliary', 'roof', 'hut', 'industrial', 'warehouse', 'retail', 'commercial', 'school', 'church', 'service'}; home = on & (size >= 60) & (size < 600) & np.array([(r['class'] or '') not in shed for r in T]); put('homes', count(u[home])); say('buildings', int(on.sum()), 'of', len(T), collections.Counter(how[on]))

    # streets: how much of the Province's road atlas has a drawn road within 15 m
    roads = [r for r in L['road'] if not r[4] and (r[1] <= 7 or r[1] == 9)]; tree = shapely.STRtree([r[0] for r in roads])
    def along(lines, step):
        q = [shapely.line_interpolate_point(p, np.arange(step / 2, p.length, step)) for l in lines for p in shapely.get_parts(l)]; return np.concatenate(q)
    def met(pts, tr, reach): a, _ = tr.query_nearest(pts, max_distance=reach, return_distance=True); out = np.zeros(len(pts), bool); out[np.unique(a[0])] = True; return out
    for key, step, want in (('streets', 20.0, {'local', 'collector', 'highway', 'arterial', 'strata', 'freeway', 'ramp', 'yield', 'lane', 'alleyway'}), ('backroads', 60.0, {'resource', 'unclassified', 'recreation', 'service', 'restricted', 'driveway'})):
        pts = along([l for l, p in R['roads'] if p['ROAD_CLASS'] in want and p['FEATURE_TYPE'] == 'Road' and p['ROAD_SURFACE'] != 'overgrown'], step); uu = unit_of(shapely.get_x(pts), shapely.get_y(pts)); ok = met(pts, tree, 15.0); put(key + '_km', count(uu) * step / 1000, 1); put(key + '_drawn_km', count(uu, ok) * step / 1000, 1)
    own = [(r, s) for r, s in zip(L['road'], L['surface']) if r[1] <= 5 and not r[2] and not r[4]]; pts = [along([r[0]], 20.0) for r, _ in own]; uu = unit_of(*(f(np.concatenate(pts)) for f in (shapely.get_x, shapely.get_y))); n_ = [len(p) for p in pts]
    put('drawn_street_km', count(uu) * .02, 1); put('named_street_km', count(uu, np.repeat([bool(r[6]) for r, _ in own], n_)) * .02, 1); put('surfaced_street_km', count(uu, np.repeat([bool(s) for _, s in own], n_)) * .02, 1); say('streets')

    # tile by tile: water, trees, lamps, things in the street, and the laser survey wherever anybody lives and at some places beyond
    lakes = [(a, p) for a, p in R['lakes']]; wet = [a for a, _ in lakes]; by = collections.defaultdict(list)
    for k in np.flatnonzero(on & ~roofed): by[int(c[k, 0] // TILE), int(c[k, 1] // TILE)].append(int(k))
    for k, (x, n) in enumerate(cq): by[int(x // TILE), int(n // TILE)].append(len(g) + k)      # a neighbourhood drawn from the City's outlines is compared by those
    every, fly = flights(A)
    SHARED.update(shapes=np.concatenate([g, Q]), by_tile=dict(by), wet=(wet, shapely.STRtree(wet)), near=shapely.STRtree(g)); jobs = [(*q, q in fly) for q in every]; jobs.sort(key=lambda q: not q[2]); say('squares with the laser survey', sum(q[2] for q in jobs))
    with Pool(int(os.environ.get('JOBS', os.cpu_count() or 4))) as p: S = p.map(square, jobs, chunksize=4)
    say('squares read'); stack = lambda k, w: np.concatenate([s[k] for s in S if k in s] or [np.zeros((0, w), 'f4')]).astype('f8'); add = lambda k: sum((s[k] for s in S if k in s), np.zeros(nu))
    tr = stack('trees', 3); uu = unit_of(tr[:, 0], tr[:, 1]); put('trees_inventory', count(uu[tr[:, 2] > 0])); put('trees_mapped', count(uu[tr[:, 2] == 0])); flown = add('flown'); ha = count(SHARED['units'].ravel()) / 100
    fu = [s for s in S if 'flown' in s]; put('trees_grown', add('grown')); put('wooded_ha', add('wooded') / 100, 1); put('laser_ha', flown / 100, 1); put('trees_laser', add('peaks')); [put('home_trees_' + k, sum((s[q] for s in fu if q in s), np.zeros(nu))) for k, q in (('laser', 'peaks_home'), ('grown', 'grown_home'), ('listed', 'listed_home'))]; put('trees_grown_there', sum((s['grown'] for s in fu), np.zeros(nu)))
    there = {(s['tx'], s['ty']) for s in fu}; q = np.array([(int(a), int(b)) in there for a, b in zip(tr[:, 0] // TILE, tr[:, 1] // TILE)], bool); put('trees_listed_there', count(uu[q])); put('squares_ha', sum((np.bincount(SHARED['units'][(TY1 - s['ty']) * 100:(TY1 - s['ty'] + 1) * 100, (s['tx'] - TX0) * 100:(s['tx'] - TX0 + 1) * 100].ravel(), minlength=nu) for s in fu), np.zeros(nu)) / 100, 1)
    e = stack('ground', 2); a = e[:, 0].astype(int); put('ground_off_m', middle(a, np.abs(e[:, 1])), 2); put('ground_off_p90_m', middle(a, np.abs(e[:, 1]), 90), 2); mid_ = np.nan_to_num(np.array(middle(a, e[:, 1]))); put('ground_bias_m', middle(a, e[:, 1]), 2); put('ground_shape_m', middle(a, np.abs(e[:, 1] - mid_[a])), 2)
    H, u, how = np.concatenate([H, HQ]), np.concatenate([u, unit_of(cq[:, 0], cq[:, 1])]), np.concatenate([how, np.full(len(Q), 'survey', object)])
    tops = [q for s in S for q in s.get('tops', [])]; k = np.array([q[0] for q in tops]); v = np.array([q[1] for q in tops]); up = (v > 2.0) & np.isfinite(H[k]); put('checked', count(u[k[up]])); put('not_there_when_flown', count(u[k[v <= 2.0]])); off = H[k] - v
    put('height_off_m', middle(u[k[up]], np.abs(off[up])), 2); put('height_bias_m', middle(u[k[up]], off[up]), 2)
    how = np.where(u > 0, how, '')
    method = {h: dict(buildings=int((how[:len(g)] == h).sum()), checked=int((up & (how[k] == h)).sum()), off_m=round(float(np.median(np.abs(off[up & (how[k] == h)]))), 2), off_p90_m=round(float(np.percentile(np.abs(off[up & (how[k] == h)]), 90)), 2), bias_m=round(float(np.median(off[up & (how[k] == h)])), 2)) for h in ('survey', 'tagged', 'floors', 'image', 'default', 'other') if (up & (how[k] == h)).sum() >= 20}; say('heights by method', method)
    la = stack('lamps', 2); put('lamps', count(unit_of(la[:, 0], la[:, 1]))); pr = stack('props', 3); put('props', count(unit_of(pr[:, 0], pr[:, 1])))

    # water: the Province's lakes of a hectare and more and its larger streams, and whether the map has water there
    w = stack('water', 3); wt = cKDTree(w[:, :2]); sea = [q for q in L['water'] if q[2] in LAKE_NAMES]; big = shapely.union_all([to_local(shapely.from_wkb(bytes(r['wkb']))).buffer(0) for r in pq.read_table(f'{sources.G}/overture/water.parquet').to_pylist() if r['name'] in LAKE_NAMES]); shapely.prepare(big); LK = []
    for a, p in lakes:
        q = a.representative_point(); uq = unit_of(*(np.array([v]) for v in (q.x, q.y)))[0]
        if not uq: continue
        in_sea = big.contains(q); dist, i = wt.query([q.x, q.y]); shown = bool(in_sea or dist < max(60.0, math.sqrt(a.area) / 2)); LK.append(dict(name=p['GNIS_NAME_1'] or '', ha=round(p['AREA_HA'], 1), unit=names[uq - 1], drawn=shown, level=round(float(lake_at(q.x, q.y) if in_sea else w[i, 2]), 1) if shown else None, at=[round(q.x), round(q.y)]))
    q = np.array([l['at'] for l in LK], float); LV = sources.kept('lake_levels', lambda: levels(q))
    for l, v in zip(LK, LV): l['laser'] = None if v != v else round(float(v), 1)
    put('lakes', count(np.array([names.index(l['unit']) + 1 for l in LK]))); put('lakes_drawn', count(np.array([names.index(l['unit']) + 1 for l in LK if l['drawn']])))
    pts = along([l for l, _ in R['streams']], 50.0); lk = shapely.STRtree(wet); dry = np.ones(len(pts), bool); dry[np.unique(lk.query(pts, predicate='within')[0])] = False; pts = pts[dry]; xy = shapely.get_coordinates(pts); ok = (wt.query(xy)[0] < 25) | shapely.contains_xy(big, xy[:, 0], xy[:, 1]); uu = unit_of(xy[:, 0], xy[:, 1]); put('creeks_km', count(uu) * .05, 1); put('creeks_drawn_km', count(uu, ok) * .05, 1); shore = shapely.boundary(big); say('water', len(LK), 'lakes')
    skaha = shapely.union_all([a for a, p in R['lakes'] if p['GNIS_NAME_1'] == 'Skaha Lake'] or [shapely.Point(1e9, 1e9)]); towns = R['towns']; near = shapely.boundary(skaha.buffer(-6)); near = shapely.intersection(near, shapely.box(X0, N0, X1, N1)); amiss = False
    if near.length > 1000: sk = shapely.get_coordinates(shapely.line_interpolate_point(near, np.linspace(0, 1, 82)[1:-1], normalized=True)); amiss = not abs(float(np.median(lake_at(*sk.T))) - float(np.nanmedian(sources.kept('skaha_shore', lambda: levels(sk))))) < 3      # `skaha`: by that lake, while the map has it at the wrong height, as it did until 30 December 2026
    for n, a in A:
        q = a.representative_point(); M[n].update(shore=bool(a.distance(big) < 100), skaha=bool(amiss and a.distance(skaha) < 100), town=max([(g_.intersection(a).area, re.sub(r'.* Of ', '', p['ADMIN_AREA_NAME'].title())) for g_, p in towns if g_.intersects(a)] + [(a.area / 2, 'Outside the towns')])[1])

    # places: what a visitor looks for, and whether the map names it
    V = visitor(R['places']); known = [(p['n'], p['x'], p['y']) for p in json.load(open(MAP + '/places.json', encoding='utf8'))['poi']]; city = CITY; out = json.load(open(os.path.join(CITY_DIR, 'static/city/outdoors.json'), encoding='utf8'))
    known += [(l['name'], *l['at']) for l in city['landmarks']] + [(o['n'], o['x'], o['y']) for k in ('makers', 'visits', 'marinas', 'grounds') for o in out[k] if o['n']]
    kt = cKDTree([q[1:] for q in known]); has = np.array([any(alike(n, known[i][0]) for i in kt.query_ball_point((x, y), 250)) for x, y, n, _ in V]); uu = unit_of(np.array([q[0] for q in V]), np.array([q[1] for q in V])); put('sights', count(uu)); put('sights_named', count(uu, has))
    for key, pts in (('landmarks', [l['at'] for l in city['landmarks']]), ('named_places', [q[1:] for q in known]), ('views', [(q[1]['x'], -q[1]['z']) for q in city['places']])): q = np.array(pts, float); put(key, count(unit_of(q[:, 0], q[:, 1])))

    # instruments and buses: how far the middle of an area is from each kind, and how many of its homes have a bus route within 400 m
    INS = json.load(open(os.path.join(HERE, 'instruments.json'), encoding='utf8'))['instruments']; mid = [(a.representative_point().x, a.representative_point().y) for _, a in A]
    for kind in ('weather', 'gauge', 'camera', 'air', 'snow'):
        q = np.column_stack(fwd(*np.array([(i['lon'], i['lat']) for i in INS if i['kind'] == kind]).T)); d, _ = cKDTree(q).query(mid); uq = unit_of(q[:, 0], q[:, 1]); put('own_' + kind, count(uq))
        for (n, _), v in zip(A, d): M[n]['km_' + kind] = round(float(v) / 1000, 1)
    lines = shapely.union_all([shapely.LineString([(s[i], -s[i + 1]) for i in range(1, len(s) - 1, 3)]) for r in json.load(open(MAP + '/shapes.json'))['bus'].values() for s in r if len(s) >= 7]); shapely.prepare(lines); hp = shapely.points(c[home]); put('homes_by_bus', count(u[:len(g)][home], shapely.dwithin(hp, lines, 400.0)))
    for n in names: M[n]['detail'] = n in BAKE['detail']; M[n]['lidar_ground'] = n in BAKE.get('lidar', []); M[n]['spaced_lamps'] = n in BAKE.get('lit', [])
    json.dump(dict(note='made by cities/kelowna/audit/measure.py; grades are made from this by grade.py', map=PIN['CITY_FILE'], sha256=PIN['CITY_SHA256'], baked=META['built'], compared=time.strftime('%Y-%m-%d', time.gmtime()), overture=sources.RELEASE, laser='HRDEM Mosaic 1 m, read at 2 m; the Okanagan was flown in 2018', instruments='instruments.json', method=method, lakes=LK, units=M), open(os.path.join(HERE, 'measures.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0); say('done')

SIGHTS = {'winery', 'hotel', 'historic_site', 'brewery', 'lodging', 'campground', 'golf_course', 'resort', 'art_gallery', 'beach', 'farmers_market', 'museum', 'music_venue', 'recreational_trail_or_path', 'marina', 'distillery', 'stadium_arena', 'park', 'bed_and_breakfast', 'rv_park', 'movie_theater', 'arts_and_entertainment', 'performing_arts_venue', 'theatre_venue'}
SURE = .9     # how sure Overture has to be that a place exists
def plain(s): return [w for w in re.sub(r"[^a-z0-9 ]", ' ', s.lower().replace("'", '').replace('’', '')).split() if w not in ('the', 'and', 'of', 'ltd', 'inc', 'kelowna', 'okanagan', 'bc', 'at', 'estate', 'park')]
def alike(a, b):
    """two names for one place: the words of the shorter are most of them in the longer"""
    p, q = set(plain(a)), set(plain(b)); return bool(p and q) and len(p & q) / min(len(p), len(q)) >= .6
def visitor(places):
    """what a visitor may look for, each once"""
    out = []; cells = collections.defaultdict(list)
    for x, n, name, cat, sure in sorted(places, key=lambda p: -p[4]):
        if cat not in SIGHTS or sure < SURE or not (X0 < x < X1 and N0 < n < N1): continue
        k = (int(x // 300), int(n // 300))
        if any(alike(name, m) for a in (-1, 0, 1) for b in (-1, 0, 1) for m in cells[k[0] + a, k[1] + b]): continue
        cells[k].append(name); out.append((x, n, name, cat))
    return out
def levels(xy):
    """the height of the water at each place by the laser survey"""
    import rasterio
    from concurrent.futures import ThreadPoolExecutor
    from rasterio.warp import transform
    from rasterio.windows import Window
    lon, lat = inv(xy[:, 0], xy[:, 1])
    def ask(q):
        with rasterio.open('/vsicurl/' + LIDAR % 'dtm') as d: r, c = d.index(*q); v = d.read(1, window=Window(c - 1, r - 1, 3, 3), masked=True); return float(np.ma.median(v)) if v.count() else math.nan
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), ThreadPoolExecutor(16) as ex: return list(ex.map(ask, zip(*transform('EPSG:4326', 'EPSG:3979', lon, lat))))

if __name__ == '__main__': fetch() if sys.argv[1:] == ['fetch'] else main()
