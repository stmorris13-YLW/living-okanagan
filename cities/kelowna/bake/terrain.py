"""The lie of the land from a survey by laser, for the neighbourhoods in bake.json "lidar" (their ground and the height of their trees)
and "lidar_ground" (their ground alone), and for the land along a lake or a creek in "lidar_along": [[name of the water, metres either
side, SMOOTH there, [the neighbourhoods it is wanted in], or [west, south, east, north] in local metres]]. A neighbourhood taken out of
the list has the ground of the elevation tiles again. "lidar_land" does the same for neighbourhoods that lie together, as one piece with the
land between them: [{"areas": names, "join": metres of land between two of them that is closed, "round": metres taken in round them}]. Those tiles, on which the rest of the map stands, are older than some of the hillsides
people live on: in Kettle Valley they are up to 10 m out, in Rutland 3 to 6, round Vernon 5 to 8 too high beside lakes that are not. By the lake they put land under the water, they turn the
banks of a creek into walls, and in the flat of the towns they are rough enough to bury streets.
Read by tools/bake/bake.py: GROUND(geo, x0, n1) gives blocks of its 10 m grid, whose north-west corner is (x0, n1) in local metres,
as (row, column, metres, how much they count). They count in full in the neighbourhood and fade out over FADE metres round it.
trees.py asks it how tall the trees stood: standing(geo, lon, lat).

  Natural Resources Canada, HRDEM Mosaic: the bare ground, and the top of whatever stands on it, a point a metre (Open Government Licence - Canada). The Okanagan was
  flown in 2018. What has been dug or filled since is not in it."""
import json, math, os, numpy as np

SOURCE = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/2_3-mosaic-1m-%s.tif'     # dtm the ground, dsm the top
FADE, CELL, FLOWN = 250.0, 10.0, 2018
# The map draws the ground in squares of 31 m, each folded once. Ground smoothed over about 20 m folds less, so fewer streets go under a
# fold (over 25 cm under, in Kettle Valley: 4.4% with the elevation tiles, 3.8% unsmoothed, 0.8% so), for a mean error of 1.2 m, not 0.8 (3.2 with the tiles).
SIDE = 60.0                                            # metres either side of a creek within which its level is known
SMOOTH = 2.0                                           # squares of CELL
# The survey counts its heights from CGVD2013, the lake's gauge (and city.json "lake") from the older CGVD28. The newer figure is the higher
# one: by 0.24 m at Kelowna General Hospital, says the FAQ of the Okanagan flood maps (Okanagan Basin Water Board, 2020; known to us from an
# extract in a web search, not read in full). Checked on the lake itself: the survey has it at 341.76, the gauge (Water Survey of Canada
# 08NM083, zero 340.236 m) had it at 341.43 to 341.47 between 9 and 27 April 2018, about when the low land was flown: 0.32 by that reckoning.
# Higher ground was flown later that year, from the same zero.
LOWER = 0.24
MARGIN = 60.0                                          # metres round a reserve that are left alone with it
CITY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def fade(d):
    """1 inside, 0 from FADE metres away, and smooth between"""
    t = np.clip(1 - np.asarray(d, float) / FADE, 0, 1); return t * t * (3 - 2 * t)

def survey(lon, lat, cell=CELL):
    """the height of the ground, averaged over about `cell` metres, at arrays of places"""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.warp import transform
    from rasterio.windows import from_bounds
    from scipy import ndimage
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/' + SOURCE % 'dtm') as d:
        x, y = (np.array(v).reshape(lon.shape) for v in transform('EPSG:4326', d.crs, lon.ravel(), lat.ravel()))
        w = from_bounds(x.min() - 40, y.min() - 40, x.max() + 40, y.max() + 40, d.transform); h, k = round(w.height / cell), round(w.width / cell)
        z = d.read(1, window=w, out_shape=(h, k), resampling=Resampling.average, masked=True).filled(np.nan).astype('f4'); left, _, _, top = d.window_bounds(w)
    return ndimage.map_coordinates(z, [(top - y) / (w.height / h) - .5, (x - left) / (w.width / k) - .5], order=1, mode='nearest')

def surveyed(key='lidar'):
    """the neighbourhoods of bake.json "lidar" (or "lidar_ground"): [(name, outline in lon/lat)]"""
    import shapely.geometry
    names = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')).get(key, [])
    areas = {f['properties']['name']: f['geometry'] for f in json.load(open(os.path.join(CITY, 'areas.geojson'), encoding='utf8'))['features']}
    return [(n, shapely.geometry.shape(areas[n])) for n in names]

def standing(geo, lon, lat, reach=2, areas=None):
    """how high whatever stands at each of these places stood when the survey was flown, the highest within `reach` metres; nan where
    it was not surveyed. `areas` are [(name, outline in lon/lat)] to look in, in place of bake.json "lidar" and its neighbourhoods"""
    import rasterio, shapely
    from rasterio.warp import transform, transform_bounds
    from rasterio.windows import Window, from_bounds
    from scipy import ndimage
    lon, lat = np.asarray(lon, float), np.asarray(lat, float); out = np.full(len(lon), np.nan)
    for name, area in surveyed() if areas is None else areas:
        path = os.path.join(geo, 'misc', 'standing_' + name.lower().replace(' ', '_') + '.npz')
        if not os.path.exists(path):
            got = {}
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
                for k in ('dtm', 'dsm'):
                    with rasterio.open('/vsicurl/' + SOURCE % k) as d:
                        w = from_bounds(*transform_bounds('EPSG:4326', d.crs, *area.bounds), d.transform); w = Window(int(w.col_off), int(w.row_off), int(w.width) + 1, int(w.height) + 1)
                        got[k] = d.read(1, window=w, masked=True).filled(np.nan); at, crs = d.window_transform(w), d.crs.to_string()
            os.makedirs(os.path.dirname(path), exist_ok=True); np.savez_compressed(path, h=np.nan_to_num(np.clip((got['dsm'] - got['dtm']) * 10, 0, 254), nan=255).astype('u1'), at=np.array(at)[:6], crs=crs)
        z = np.load(path); at = rasterio.Affine(*z['at']); inside = np.flatnonzero(shapely.contains_xy(area, lon, lat))
        if not len(inside): continue
        h = np.where(z['h'] == 255, np.nan, z['h'] / 10.0); h = ndimage.maximum_filter(np.nan_to_num(h, nan=-1), 2 * reach + 1)
        c, r = ~at @ tuple(np.array(v) for v in transform('EPSG:4326', str(z['crs']), lon[inside], lat[inside])); v = h[np.clip(r.astype(int), 0, h.shape[0] - 1), np.clip(c.astype(int), 0, h.shape[1] - 1)]
        out[inside] = np.where(v < 0, np.nan, v)
    return out

def along(geo):
    """the land along the waters of bake.json "lidar_along": [(outline in local metres, SMOOTH there)], and those waters"""
    import duckdb, shapely, shapely.geometry
    from geo import to_local
    bake = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')); path = os.path.join(geo, 'overture', 'water.parquet')
    if not bake.get('lidar_along') or not os.path.exists(path): return [], []
    whole = lambda g: g if g.is_valid else g.buffer(0)
    areas = {f['properties']['name']: whole(to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(open(os.path.join(CITY, 'areas.geojson'), encoding='utf8'))['features']}; out, waters = [], []
    for name, reach, smooth, where in bake['lidar_along']:
        water = shapely.union_all([whole(to_local(shapely.from_wkb(bytes(b)))) for b, in duckdb.connect().execute(f"select wkb from '{path}' where name = ?", [name]).fetchall()])
        if water.is_empty: raise SystemExit(f'bake.json "lidar_along": no water is called {name}')
        waters.append((name, water)); out.append((water.buffer(reach).intersection(shapely.union_all([areas[a] for a in where]) if isinstance(where[0], str) else shapely.box(*where)), smooth))
    return out, waters

def shores(geo, names, reach):
    """lakes with the land up to `reach` metres round them"""
    import duckdb, shapely
    from geo import to_local
    out = []
    for name in names:
        got = [shapely.make_valid(to_local(shapely.from_wkb(bytes(b)))) for b, in duckdb.connect().execute(f"select wkb from '{os.path.join(geo, 'overture', 'water.parquet')}' where name = ?", [name]).fetchall()]
        if not got: raise SystemExit(f'bake.json "lidar_land": no water is called {name}')
        out.append(shapely.union_all(got).buffer(reach))
    return out

def pieces(geo):
    """the pieces of land of bake.json "lidar_land", in local metres: the neighbourhoods in "areas" and the shores of the lakes in "around", with
    the land between them"""
    import shapely, shapely.geometry
    from geo import to_local
    said = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')).get('lidar_land', [])
    areas = {f['properties']['name']: shapely.make_valid(to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(open(os.path.join(CITY, 'areas.geojson'), encoding='utf8'))['features']} if said else {}
    return [shapely.union_all([areas[n] for n in q['areas']] + shores(geo, *q.get('around', ([], 0)))).buffer(q['round'] + q['join'] / 2, quad_segs=4).buffer(-q['join'] / 2, quad_segs=4) for q in said]

def must():
    """a point in each reserve beside the pieces, bake.json "lidar_land" "reserves": an outline that is missing from the map would let its ground move"""
    return [p for q in json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')).get('lidar_land', []) for p in q['reserves']]

def reserves(geo):
    """the reserves as OpenStreetMap maps them, in local metres, and MARGIN round them, for its outlines and the Province's differ by up to a few tens of
    metres. Their ground is left as it is until their communities have been asked, and so is a lake that lies on one
    for more than a tenth, for a lake has one level. They are read for this only, and drawn nowhere"""
    import shapely
    from geo import to_local
    path = os.path.join(geo, 'misc', 'reserves.json')
    if not os.path.exists(path):
        from overture_layers import fetch, release
        found = [shapely.to_wkt(shapely.from_wkb(bytes(r['geometry'])), rounding_precision=7) for r in fetch('base', 'land_use', release())[1] if r['class'] == 'aboriginal_land']
        if not found: raise SystemExit('no reserve found in Overture Maps, so the ground of "lidar_land" cannot be told from theirs')
        os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(found, open(path, 'w'))
    own = [shapely.make_valid(to_local(shapely.from_wkt(w))) for w in json.load(open(path))]; all_ = shapely.union_all(own); shapely.prepare(all_)
    for x, n in must():
        if not all_.intersects(shapely.Point(x, n)): raise SystemExit(f'no reserve at {x}, {n}, where bake.json "lidar_land" says that there is one: its outline is missing or wrong')
    water = os.path.join(geo, 'overture', 'water.parquet')
    if os.path.exists(water):
        import duckdb
        for b, in duckdb.connect().execute(f"select wkb from '{water}'").fetchall():
            g = shapely.make_valid(to_local(shapely.from_wkb(bytes(b))))
            if g.area > 1e4 and all_.intersects(g) and g.intersection(all_).area > .1 * g.area: own.append(g)
    return [g.buffer(MARGIN, quad_segs=2) for g in own]

def LAND(geo, x0, n1):
    """the blocks of GROUND() for "lidar_land". It counts for less towards the edge of the piece, of a reserve and of what was flown, over FADE metres each, so that there is no step.
    A lake counts with the surface the laser saw: without it a road on a narrow shelf under a hill is drawn up by the hill (by 3 m at Adventure Bay)"""
    import shapely
    from geo import inv
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    from scipy import ndimage
    from geo import GH, GW, GX0, GN0
    grid = shapely.box(GX0, GN0, GX0 + (GW - 1) * 31.25, GN0 + (GH - 1) * 31.25).buffer(-FADE - CELL)      # a lake may run on past the edge of the map
    out = []; all_ = pieces(geo); kept = reserves(geo) if all_ else []; all_ = [shapely.intersection(g, grid) for g in all_]
    for area in all_:
        a, b, c, d = area.buffer(FADE).bounds; c0, c1, r0, r1 = int((a - x0) // CELL), int((c - x0) // CELL) + 1, int((n1 - d) // CELL), int((n1 - b) // CELL) + 1; shape = r1 - r0, c1 - c0; at = Affine(CELL, 0, x0 + c0 * CELL, 0, -CELL, n1 - r0 * CELL)
        on = lambda gs, **k: rasterize([(g, 1) for g in gs], out_shape=shape, transform=at, dtype='u1', **k).astype(bool) if gs else np.zeros(shape, bool)
        near = lambda gs: [g for g in gs if g.intersects(shapely.box(a, b, c, d))]; path = os.path.join(geo, 'misc', f'land_{r0}_{c0}_{r1}_{c1}.npy')
        if not os.path.exists(path):      # a piece of 5 km at a time
            import concurrent.futures as cf
            X, N = np.meshgrid(x0 + (np.arange(c0, c1) + .5) * CELL, n1 - (np.arange(r0, r1) + .5) * CELL); z = np.full(shape, np.nan, 'f4'); k = 500
            def one(ij): q = np.s_[ij[0]:ij[0] + k, ij[1]:ij[1] + k]; z[q] = survey(*(np.asarray(v) for v in inv(X[q], N[q])))
            with cf.ThreadPoolExecutor(6) as ex: list(ex.map(one, [(i, j) for i in range(0, shape[0], k) for j in range(0, shape[1], k)]))
            os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, z)
        z = np.load(path) - LOWER; known = np.isfinite(z)
        far = lambda m: ndimage.distance_transform_edt(~m) * CELL if m.any() else np.full(shape, np.inf); within = lambda m: 1 - fade(far(m))
        have = ndimage.gaussian_filter(known.astype(float), SMOOTH); z = ndimage.gaussian_filter(np.where(known, z, 0.0), SMOOTH) / np.maximum(have, 1e-6)
        w = np.where(known, fade(far(on([area]))) * within(on(near(kept), all_touched=True)) * within(~known), 0.0); out.append((r0, c0, z, w))
    return out

def KEPT(geo, x0, n1, shape):
    """how much each square of the 10 m grid keeps the heights of the elevation tiles by Skaha Lake, without the survey: 1 on a reserve and MARGIN round it, fading over FADE metres"""
    from geo import POOL
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    from scipy import ndimage
    import shapely
    n0 = POOL[3] + FADE; r0 = max(int((n1 - n0) // CELL), 0); out = np.zeros(shape, 'f4'); near = [g for g in reserves(geo) if g.intersects(shapely.box(*POOL[:4]))]
    if not near or r0 >= shape[0]: return out
    on = rasterize([(g, 1) for g in near], out_shape=(shape[0] - r0, shape[1]), transform=Affine(CELL, 0, x0, 0, -CELL, n1 - r0 * CELL), dtype='u1', all_touched=True).astype(bool)
    if on.any(): out[r0:] = fade(ndimage.distance_transform_edt(~on) * CELL)
    return out

def GROUND(geo, x0, n1):
    import shapely
    from geo import inv, to_local
    from scipy import ndimage
    bands, waters = along(geo); water = shapely.union_all([g for _, g in waters]); shapely.prepare(water); out = []
    out += LAND(geo, x0, n1)      # first, for a neighbourhood with a word of its own has the last one
    # the bands come last, for near a creek they are smoothed less
    for area, smooth, dry in [(to_local(g), SMOOTH, False) for _, g in surveyed()] + [(to_local(g), SMOOTH, True) for _, g in surveyed('lidar_ground')] + [(*b, True) for b in bands]:
        a, b, c, d = area.buffer(FADE).bounds
        c0, c1, r0, r1 = int((a - x0) // CELL), int((c - x0) // CELL) + 1, int((n1 - d) // CELL), int((n1 - b) // CELL) + 1
        path = os.path.join(geo, 'misc', f'ground_{r0}_{c0}_{r1}_{c1}.npy'); X, N = np.meshgrid(x0 + (np.arange(c0, c1) + .5) * CELL, n1 - (np.arange(r0, r1) + .5) * CELL)
        if not os.path.exists(path): os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, survey(*(np.asarray(v) for v in inv(X, N))))
        z = np.load(path) - LOWER; at = shapely.points(X, N); known = np.isfinite(z)
        if dry: known &= ~shapely.contains_xy(water, X, N)      # the water's own surface is no ground, and would pull its shore down
        have = ndimage.gaussian_filter(known.astype(float), smooth); z = ndimage.gaussian_filter(np.where(known, z, 0.0), smooth) / np.maximum(have, 1e-6); w = np.where(known, fade(shapely.distance(area, at)), 0.0)
        out.append((r0, c0, z, w))
    return out

def rivers(geo):
    """the rivers of bake.json "rivers", whose water falls from one lake to another: [(shape, the lake it runs to)]. Each is known by a point on it, for this map's data gives its water no name"""
    import duckdb, shapely
    from geo import to_local
    said = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')).get('rivers', []); path = os.path.join(geo, 'overture', 'water.parquet'); out = []
    if not said or not os.path.exists(path): return out
    all_ = [(n, shapely.make_valid(to_local(shapely.from_wkb(bytes(b))))) for n, b in duckdb.connect().execute(f"select name, wkb from '{path}'").fetchall()]
    for q in said:
        run = [g for n, g in all_ if g.intersects(shapely.Point(*q['at']))]; to = [g for n, g in all_ if n == q['to']]
        if len(run) != 1 or not to: raise SystemExit(f'bake.json "rivers": no water at {q["at"]}, or no {q["to"]}')
        out.append((run[0], shapely.union_all(to)))
    return out
def RIVERS(geo): return [g for g, _ in rivers(geo)]

def downstream(wet, start):
    """how far the water runs from each wet square to the nearest of `start`, in squares; inf where it does not get there"""
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import dijkstra
    k = np.full(wet.shape, -1); k[wet] = np.arange(wet.sum()); I, J, D = [], [], []; h, w = wet.shape
    for a, b in ((0, 1), (1, 0), (1, 1), (1, -1)):
        p, q = k[:h - a, max(0, -b):w - max(0, b)], k[a:, max(0, b):w - max(0, -b)]; m = (p >= 0) & (q >= 0); I.append(p[m]); J.append(q[m]); D.append(np.full(m.sum(), math.hypot(a, b)))
    n = int(wet.sum()); out = np.full(wet.shape, np.inf); at = k[wet & start]
    if len(at): out[wet] = dijkstra(coo_matrix((np.concatenate(D), (np.concatenate(I), np.concatenate(J))), (n, n)).tocsr(), directed=False, indices=at, min_only=True)
    return out

def CREEKS(geo, x0, n1):
    """the running water of "lidar_along", and the "rivers", as the survey found it, on the same 10 m grid: [(row, column, its level, how much that counts,
    where its bed is)]. A laser sees the top of the water, not the bed. The level only ever falls on the way to the lake: what logs, bridges
    and gaps add to it is evened out."""
    import shapely
    from geo import LAKE_NAMES, inv
    from scipy import ndimage
    from scipy.optimize import isotonic_regression
    from scipy.spatial import cKDTree
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    bands, waters = along(geo); lake = shapely.union_all([g for n, g in waters if n in LAKE_NAMES]); out = []; fine = CELL / 2
    todo = [(area, name, water, lake) for (area, _), (name, water) in zip(bands, waters) if name not in LAKE_NAMES] + [(run.buffer(2 * SIDE), 'the river', run, to) for run, to in rivers(geo)]
    for area, name, water, lake in todo:
        a, b, c, d = area.bounds; c0, c1, r0, r1 = int((a - x0) // CELL) - 1, int((c - x0) // CELL) + 2, int((n1 - d) // CELL) - 1, int((n1 - b) // CELL) + 2; run = shapely.intersection(water, shapely.box(a, b, c, d))
        on = lambda g, r, c, h, w, cell, **k: rasterize([(g, 1)], out_shape=(h, w), transform=Affine(cell, 0, x0 + c * cell, 0, -cell, n1 - r * cell), dtype='u1', **k).astype(bool)
        X, N = np.meshgrid(x0 + (np.arange(2 * c0, 2 * c1) + .5) * fine, n1 - (np.arange(2 * r0, 2 * r1) + .5) * fine); path = os.path.join(geo, 'misc', f'creek_{r0}_{c0}_{r1}_{c1}.npy')
        if not os.path.exists(path): os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, survey(*(np.asarray(v) for v in inv(X, N)), fine))
        z = np.load(path) - LOWER; grid = (2 * r0, 2 * c0, *X.shape, fine); far = downstream(on(run, *grid, all_touched=True), ndimage.binary_dilation(on(lake, *grid, all_touched=True), iterations=2)); m = np.isfinite(far)
        if not m.any(): raise SystemExit(f'bake.json "lidar_along": {name} does not reach the lake')
        P, far = np.column_stack([X[m], N[m]]), far[m] * fine; see = (on(run.buffer(-3), *grid) & np.isfinite(z))[m]; q = (far // 20).astype(int); S = np.unique(q[see])       # every 20 m of its way
        low = np.array([np.percentile(z[m][see & (q == k)], 20) for k in S]); fall = isotonic_regression(low, weights=np.bincount(q[see])[S]).x; level = np.interp(far, S * 20 + 10, fall)
        X, N = np.meshgrid(x0 + (np.arange(c0, c1) + .5) * CELL, n1 - (np.arange(r0, r1) + .5) * CELL); near, i = cKDTree(P).query(np.column_stack([X.ravel(), N.ravel()])); near = near.reshape(X.shape); at = shapely.points(X, N)
        w = np.where(near < SIDE, fade(shapely.distance(area, at)), 0.0)
        out.append((r0, c0, level[i].reshape(X.shape), w, on(run, r0, c0, *X.shape, CELL, all_touched=True) & (near < SIDE)))
    return out
