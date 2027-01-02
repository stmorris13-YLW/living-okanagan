"""Bake a city into quantized binary tiles for the renderer, from worldwide data: OpenStreetMap, Overture Maps and
open elevation tiles. Adapted from the bake in github.com/seanhorgan/living-kerry and living-dublin (MIT).
The place comes from cities/<CITY>/city.json; what only a local knows comes from the optional bake.json and
areas.geojson beside it (see docs/NEW_CITY.md).

  web/public/city/
    meta.json                     frame constants, tile list, labels, areas
    height.bin                    int16 (1/16 m) terrain grid, above meta.json "base"
    g/{x}_{y}.bin                 ground, 1 km
    f/{x}_{y}.bin                 ground, 4 km far LOD
    b/{x}_{y}.bin  m/  l/         buildings: full, mid, far (4 km)
    t/{x}_{y}.bin                 surveyed trees, what grows in each 10 m cell (woods.py), street lights
    ski.json                      ski lifts and runs, where the place has any (ski.py)
    golf.json                     golf courses hole by hole, where the place has any (golf.py)
"""
import sys, os, json, struct, pickle, gzip, math, time, collections, traceback, re
import numpy as np, shapely, shapely.ops, mapbox_earcut as earcut
from shapely.geometry import box, Polygon
from shapely import STRtree
from scipy import ndimage
from rasterio.features import rasterize
from rasterio.transform import Affine
from multiprocessing import Pool
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from geo import *
from solids import Deck, hbyte, extrude, part_levels, parts_usable, parts_cover, part_solid, part_material, level_profile, joint_height, joins, LEVEL, clears, replaces, residual, TINT
import woods, ski, detail, beach, forms, finer, golf, lay, decks, banks

GEO, OUT = sys.argv[1], sys.argv[2]
# what only someone local knows, all optional: {"fresh": [names of dammed or fresh water], "dense": [area names], "called": {map name: shown name, or "" for none}, "landmarks": [[regex, style, tint]]}
BAKE = json.load(open(os.path.join(CITY_DIR, 'bake.json'), encoding='utf8')) if os.path.exists(os.path.join(CITY_DIR, 'bake.json')) else {}
ONLY = sys.argv[3] if len(sys.argv) > 3 else ''
Q = 16.0
for d in 'gfbmlt': os.makedirs(f'{OUT}/{d}', exist_ok=True)
MAT = {k: i for i, k in enumerate(['land', 'park', 'wood', 'grass', 'pitch', 'cemetery', 'golf', 'beach', 'wetland', 'rock', 'residential', 'commercial', 'industrial', 'campus', 'railyard', 'construction', 'parking', 'plaza', 'aerodrome', 'apron', 'pier', 'seawall', 'track', 'playground', 'scrub', 'reserve', 'pool', 'sidewalk', 'footpath', 'service', 'street', 'avenue', 'highway', 'runway', 'taxiway', 'rail', 'breakwater', 'water', 'deckside', 'busway', 'concourse', 'piste', 'orchard', 'vineyard', 'kerbside', 'paint', 'trail', 'cycleway', 'infield', 'turf', 'shingle', 'rough', 'fairway', 'green', 'tee', 'bunker'])}
t0 = time.time()
def log(*a): print(f'[{time.time() - t0:6.1f}]', *a, flush=True)

def hook(name):
    """what a city adds in cities/<id>/bake/<name>.py, or None"""
    path = os.path.join(CITY_DIR, 'bake', name + '.py')
    if not os.path.exists(path): return None
    import importlib.util
    sp = importlib.util.spec_from_file_location('city_' + name, path); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m

# ------------------------------------------------------------------ inputs
L = pickle.load(open(GEO + '/osm/layers.pkl', 'rb'))
# What the city knows that the map lacks: bake/more.py, MORE(geo) -> {layer: [records like those of layers.pkl]}
for k, v in (hook('more').MORE(GEO) if hook('more') else {}).items():
    if k == 'road' and L.get('surface'): L['surface'] = [*L['surface'], *[''] * len(v)]
    L[k] = [*L.get(k, []), *v]
# fields mapped as vineyards that a survey shows to be orchards: cities/<id>/orchards.json, a point in each (Kelowna's is made by bake/orchards.py)
_or = os.path.join(CITY_DIR, 'orchards.json')
if os.path.exists(_or): L['area'], n_ = woods.orchards(L['area'], [to_local(shapely.Point(p)) for p in json.load(open(_or, encoding='utf8'))['at']]); log('vineyards drawn as orchards', n_)
import duckdb
con = duckdb.connect()
ov = con.execute(f"select subtype, class, name, is_salt, wkb from '{GEO}/overture/water.parquet' where subtype not in ('physical','human_made')").fetchall()
ocean = [to_local(shapely.from_wkb(bytes(r[4]))) for r in ov if r[0] == 'ocean' or r[2] in LAKE_NAMES]   # a lakeside city's lake is its sea (city.json "lake")
ocean = [g if g.is_valid else g.buffer(0) for g in ocean]
RUNNING = {'river', 'riverbank', 'stream', 'canal'}
inland = [(g, n, w in RUNNING) for g, w, n, s, td in L['water'] if g.area > 200 and w not in ('wastewater',) and n not in LAKE_NAMES]
big_ocean = shapely.union_all(ocean) if ocean else Polygon()
shapely.prepare(big_ocean)
piers = [g for g, k, fl in L['pier'] if fl != 'yes' and g.area > 20]
log('water', len(ocean), len(inland), 'piers', len(piers))

# height grid: smooth DTM from Terrarium, water filled from nearest shore
dtm = np.load(GEO + '/ras/dtm10f.npy'); H10, W10 = dtm.shape; N_END = (TY1 + 1) * TILE
T10 = Affine(10, 0, GX0, 0, -10, N_END)
# better ground than the elevation tiles', for part of the map: bake/terrain.py, GROUND(geo, x0, n1) -> [(row, column, metres, weight 0 to 1)]
for r, c, z, w in hook('terrain').GROUND(GEO, GX0, N_END) if hook('terrain') else []:
    move = (z - dtm[r:r + z.shape[0], c:c + z.shape[1]]) * w; dtm[r:r + z.shape[0], c:c + z.shape[1]] += move
    log('surveyed ground', z.shape, 'moved by up to', round(float(np.abs(move).max()), 1), 'm, half of it by more than', round(float(np.median(np.abs(move)[w > .99])), 1))
wet_geoms = [g for g in ocean + [q[0] for q in inland] if not g.is_empty]
wet = rasterize([(g, 1) for g in wet_geoms], out_shape=dtm.shape, transform=T10, dtype='u1', all_touched=True).astype(bool) if wet_geoms else np.zeros(dtm.shape, bool)
pier_r = rasterize([(g, 1) for g in piers], out_shape=dtm.shape, transform=T10, dtype='u1').astype(bool) if piers else np.zeros_like(wet)
wet &= ~pier_r
if LAKE_LEVEL is None: dtm[pier_r & (dtm < 2.2)] = 2.6
else:
    lake = rasterize([(g, 1) for g in ocean], out_shape=dtm.shape, transform=T10, dtype='u1', all_touched=True).astype(bool) if ocean else np.zeros_like(wet)
    LV10 = lake_at(*np.meshgrid(GX0 + (np.arange(W10) + .5) * 10, N_END - (np.arange(H10) + .5) * 10)).astype('f4') if POOL else np.float32(LAKE_LEVEL)      # what the big water stands at, which is lower by a lower lake
    dtm[pier_r & lake] = (np.broadcast_to(LV10, dtm.shape) + 1.0)[pier_r & lake]   # docks stand clear of the water
if wet.any() and (~wet).any():
    idx = ndimage.distance_transform_edt(wet, return_distances=False, return_indices=True)
    land10 = dtm[idx[0], idx[1]]
else:
    land10 = dtm.copy()
# a creek whose water was surveyed: bake/terrain.py, CREEKS(geo, x0, n1) -> [(row, column, its level, weight 0 to 1, where its bed is)]. The bed lies
# at the water's level and the ground runs down to it, in place of a bed as high as its banks and a guess at the water (surface(), below)
RUNS = hook('terrain').CREEKS(GEO, GX0, N_END) if hasattr(hook('terrain'), 'CREEKS') else []; low_ = np.zeros(land10.shape, bool)
# ground that keeps the heights of the elevation tiles beside a lower lake, with no survey and no bed of a river cut in it: bake/terrain.py,
# KEPT(geo, x0, n1, shape) -> 0 to 1 for each square. What this script itself had raised there, to stand clear of the upper lake, comes off with the lake
KEEP = hook('terrain').KEPT(GEO, GX0, N_END, land10.shape) if POOL and hasattr(hook('terrain'), 'KEPT') else None
if KEEP is not None:
    was = np.maximum(ndimage.gaussian_filter(land10, 0.9), 1.15 + LV10); was[wet & lake] = np.broadcast_to(LV10, was.shape)[wet & lake]
for r, c, z, w, bed in RUNS:
    s_ = np.s_[r:r + z.shape[0], c:c + z.shape[1]]; land10[s_] += np.where(bed, (z - land10[s_]) * w, 0); low_[s_] |= ndimage.binary_dilation(bed & (w > .5), iterations=2)
land10 = ndimage.gaussian_filter(land10, 0.9)
land10 = np.maximum(land10, np.where(low_, .5, 1.15) + (0 if LAKE_LEVEL is None else LV10))   # dry land stands clear of the water, whatever the elevation tiles say
if LAKE_LEVEL is not None: land10[wet & lake] = np.broadcast_to(LV10, land10.shape)[wet & lake]   # boats float at the lake's level, not at the height of the nearest cliff
if KEEP is not None: land10 += (was - land10) * KEEP; log('ground kept at the heights of the elevation tiles', int((KEEP == 1).sum()), 'squares of 10 m'); del was
gx = GX0 + np.arange(GW) * CELL; gn = GN0 + np.arange(GH) * CELL
HG = ndimage.map_coordinates(land10, np.meshgrid((N_END - gn) / 10 - .5, (gx - GX0) / 10 - .5, indexing='ij'), order=1, mode='nearest').astype('f4')
DECKS = [Deck(d, LAKE_LEVEL or 0.0) for d in BAKE.get('decks', [])]      # bridges whose shape is known (solids.Deck), and the banks their roads climb on
BANK = -np.round(HG * Q) / Q
def banked(x, n, z):
    for d in DECKS: z = d.banked(x, n, z)
    return z
HG = banked(*np.meshgrid(gx, gn), HG).astype('f4')
HG = np.round(HG * Q) / Q; BANK += HG      # how much of the map's grid is such a bank
def bil(G, x, n):
    fx = np.clip((np.asarray(x) - GX0) / CELL, 0, GW - 1.001); fn = np.clip((np.asarray(n) - GN0) / CELL, 0, GH - 1.001)
    i, j = fx.astype(int), fn.astype(int); a, b = fx - i, fn - j
    return (G[j, i] * (1 - a) + G[j, i + 1] * a) * (1 - b) + (G[j + 1, i] * (1 - a) + G[j + 1, i + 1] * a) * b
# ground a city knows better than the elevation tiles do: cities/<id>/bake/heights.py, HEIGHTS(geo) -> [((west, south, east, north), heights)],
# the tiles by their numbers and heights(x, n) in metres, nan where it knows none. Those tiles are drawn finer (finer.py).
_gr = hook('heights'); PATCH = []
for tiles_, known_ in _gr.HEIGHTS(GEO) if _gr else []:
    b_ = box(tiles_[0] * TILE, tiles_[1] * TILE, (tiles_[2] + 1) * TILE, (tiles_[3] + 1) * TILE); sea_, pier_ = (shapely.union_all([shapely.intersection(g, b_) for g in gs if g.intersects(b_)] or [Polygon()]) for gs in (ocean, piers)); sea_ = sea_.difference(pier_); shapely.prepare(sea_); lv_ = float(lake_at(b_.centroid.x, b_.centroid.y)) if LAKE_LEVEL is not None else 0.0
    PATCH.append(finer.Patch(tiles_, known_, lambda x, n: bil(HG, x, n), water=lambda x, n: np.where(shapely.contains_xy(sea_, x, n), lv_ if LAKE_LEVEL is not None else bil(HG, x, n), np.nan), floor=lv_ + 1.15, q=Q)); PATCH[-1].coarsen(HG, GX0, GN0, CELL)
    log('finer ground', tiles_, PATCH[-1].H.shape, float(PATCH[-1].H.min()), float(PATCH[-1].H.max()))
# and what that ground is covered with: bake/cover.py, COVER(geo) -> for each of those pieces cover(X, N, heights), shares from 0 to 1 of
# [under trees, bare rock, green, open country at all], which the page paints it by (web/src/engine/ground.ts)
_cv = hook('cover')
for p_, f_ in zip(PATCH, _cv.COVER(GEO) if _cv else []): p_.lay(f_)
def patch_at(tx, ty): return next((p for p in PATCH if p.tile(tx, ty)), None)
LOWG = ndimage.minimum_filter(ndimage.gaussian_filter(HG, 1), 13); LOWG = ndimage.gaussian_filter(LOWG, 4)
BANKG = ndimage.gaussian_filter(ndimage.minimum_filter(ndimage.gaussian_filter(HG, .7), 5), 1.6)   # the foot of the banks of a creek
# A tile holds heights as 16-bit sixteenths of a metre, up to 2,047 m. Where the land goes higher they are counted from BASE,
# the lowest ground of the map (meta.json "base"; 0 where the map fits without). By a second, lower lake the ground lies below BASE: it stays
# with the main lake, or a page that is open while a new map goes live would add the old one to tiles counted from the new, and stand them metres off.
BASE = float(math.floor(max(HG.min(), LAKE_LEVEL) if POOL else HG.min())) if HG.max() > 1950 else 0.0
if HG.max() - BASE > 2030: raise SystemExit(f'the map rises {HG.max() - BASE:.0f} m, more than the 2,030 m a tile can hold: narrow the bounds')
log('height grid', HG.shape, float(HG.min()), float(HG.max()), 'base', BASE)
def coarse(x, n):
    h = bil(HG, x, n)
    for p in PATCH:
        m = p.holds(x, n)
        if m.any(): h = np.where(m, p.height(x, n), h)
    return h
height = coarse   # until the beaches have a finer ground of their own, below

# water levels: lakes, ponds and anything the city lists as fresh stay level; water open to the sea follows the tide
def water_level(g):
    b = shapely.get_coordinates(g.exterior if g.geom_type == 'Polygon' else g.geoms[0].exterior); h = height(b[:, 0], b[:, 1]) if len(b) else np.array([2.])
    p10, p60 = np.percentile(h, [8, 60]); return float(p10), float(p60)
FRESH = ('Lake', 'Pond', 'Reservoir', 'Lough', 'Loch', 'Lac ', 'Lago') + tuple(BAKE.get('fresh', []))
def fresh(n): return any(k in (n or '') for k in FRESH)
W_ITEMS = []; RIVERS = shapely.union_all(hook('terrain').RIVERS(GEO)) if hasattr(hook('terrain'), 'RIVERS') else Polygon()      # those whose fall was surveyed: bake/terrain.py, RIVERS(geo) -> [shape]
for g, n, runs_ in inland:
    for p in shapely.get_parts(g):
        lo, hi = water_level(p); tidal = False
        if not big_ocean.is_empty and lo < 2.2 and p.area > 3000 and p.distance(big_ocean) < 15:
            tidal = p.buffer(10).intersection(big_ocean).area > 20
        known = lake_level(n); lvl = known if known is not None else None if (hi - lo > 5 and p.area > 60000) else max(0.6, lo - 0.5)
        if runs_ and not RIVERS.is_empty and p.intersection(RIVERS).area > .5 * p.area: lvl = 'river'
        W_ITEMS.append((p, lvl, tidal and not fresh(n), n, runs_))
names = [w[3] for w in W_ITEMS if w[2]]; log('tidal inland polys', len(names), [x for x in names if x][:20])
wt_geo = [w[0] for w in W_ITEMS]
ocean_parts = [p for g in ocean for p in shapely.get_parts(g)]
wt_tree, oc_tree, pier_tree = STRtree(wt_geo), STRtree(ocean_parts), STRtree(piers)
area_order = ['residential', 'commercial', 'industrial', 'campus', 'aerodrome', 'railyard', 'cemetery', 'reserve', 'park', 'golf', 'wetland', 'wood', 'scrub', 'grass', 'orchard', 'vineyard', 'rough', 'fairway', 'tee', 'green', 'bunker', 'beach', 'shingle', 'rock', 'construction', 'parking', 'apron', 'plaza', 'track', 'pitch', 'turf', 'playground', 'pool']
TURF = set(BAKE.get('turf', []))   # fields of artificial grass, by name
# fairways nobody has mapped, seen from space: cities/<id>/fairways.geojson, made by a script of the city's own
_fw = os.path.join(CITY_DIR, 'fairways.geojson')
SEEN = golf.unmapped(L.get('golf', []), [golf.rounded(to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(open(_fw, encoding='utf8'))['features']]) if os.path.exists(_fw) else []
GOLF = ('rough', 'fairway', 'tee', 'green', 'bunker')
# The beaches of a lake (bake.json "beaches"): their true slope, and the bed below them, in finer squares (beach.py). A city may
# know more of its shore than the map does, in cities/<id>/bake/waterfront.py: CONTOURS(geo, boxes) -> [(line, metres above the sea)],
# PARKS(geo), LAWNS(geo) and SANDS(geo) -> [(outline, name)], WALLED(geo) -> [(outline, heights(x, n))] a park that ends at a wall above the lake, and SHORES(geo) -> [(outline of a park, how deep its band of beach is, 0 sand or 1 stones, name)].
SHORE, STONES = None, []
if BAKE.get('beaches') and LAKE_LEVEL is not None and ocean:
    hs_ = hook('waterfront'); mine = lambda f: [(to_local(r[0]).buffer(0), *r[1:]) for r in getattr(hs_, f)(GEO)] if hasattr(hs_, f) else []
    sand_ = lambda s: [p for g, c, n, k in L['area'] if c == 'beach' and (k == 'shingle') == s for p in shapely.get_parts(g) if p.area > 60 and X0 < p.centroid.x < X1 and N0 < p.centroid.y < N1 and p.distance(big_ocean) < 12]
    soft_, stony_ = sand_(False), sand_(True); have = STRtree(soft_ + stony_); gr_ = [g for g, c, *_ in L['area'] if c in ('park', 'reserve', 'grass', 'beach')]; gt_ = STRtree(gr_)
    for g, n in mine('PARKS'):      # a park the map has not got
        if g.distance(big_ocean) < 60 and shapely.union_all([gr_[k] for k in gt_.query(g, predicate='intersects')] + [Polygon()]).intersection(g).area < .5 * g.area: L['area'].append((g, 'park', n, ''))
    for g, deep_, kind, n in mine('SHORES'):
        q = beach.strip(g, big_ocean, deep_); q = shapely.difference(q, shapely.union_all([(soft_ + stony_)[k].buffer(4) for k in have.query(q, predicate='intersects')] + [Polygon()]))
        for p in beach.polygons(q):
            if p.area > 25: L['area'].append((p, 'beach', n, 'shingle' if kind else '')); (stony_ if kind else soft_).append(p)
    lines_ = lambda boxes: [(to_local(g), e) for g, e in hs_.CONTOURS(GEO, [tuple(float(v) for v in (*inv(b[0], b[1]), *inv(b[2], b[3]))) for b in boxes])] if hasattr(hs_, 'CONTOURS') else []
    sands_ = soft_ + stony_; STONES = STRtree(stony_); SHORE = beach.Fine(sands_, big_ocean, lake_at if POOL else LAKE_LEVEL, lines_, HG, GX0, GN0, CELL, (lambda x, n: coarse(x, n) - bil(BANK, x, n)) if DECKS else coarse)
    for g, known_ in mine('WALLED'): SHORE.stand(g, big_ocean, known_)
    if DECKS: SHORE.raised(shapely.union_all([d.site(CELL) for d in DECKS]), banked, coarse)
    bed_ = [beach.under(soft_, big_ocean), beach.under(stony_, big_ocean)]; BEDS = [(p, k) for k, g in enumerate((bed_[0], shapely.difference(bed_[1], bed_[0]))) for p in beach.polygons(g)]
    firm_ = [g for g, c, _, _ in L['area'] if c in ('scrub', 'wetland', 'rock', 'construction', 'parking', 'apron', 'plaza', 'track', 'pitch', 'turf', 'playground', 'pool', *GOLF[1:])]; fm_ = STRtree(firm_)      # what the sand between a beach and the water does not cover
    GAPS = [(p, k) for k, l in enumerate((soft_, stony_)) for q in l for p in beach.polygons(beach.joined(q, big_ocean, [firm_[i] for i in fm_.query(q.buffer(10), predicate='intersects')]))]; bd_tree, gp_tree = STRtree([b[0] for b in BEDS]), STRtree([b[0] for b in GAPS])
in_order = lambda a: (area_order.index(a[1]), -a[0].area)
AREAS = sorted([(p, 'turf' if n in TURF else c) for g, c, n, s in L['area'] + [(g, 'fairway', '', '') for g in SEEN] for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > (8 if c in GOLF else 20)], key=in_order)
# mown parks, whatever a satellite makes of their trees, and sand laid in a park: last, so that every other area keeps its number, and its shade
LAID = [(p, c) for f, c in (('LAWNS', 'grass'), ('SANDS', 'beach')) for g, n in mine(f) for p in beach.polygons(g)] if SHORE is not None else []
AREAS += LAID
ar_tree = STRtree([a[0] for a in AREAS])
log('areas', len(AREAS))
if SHORE is not None:
    height = SHORE; log('beaches', len(sands_), 'finer squares', len(SHORE.z), 'lowest', float(SHORE.z.min()) if len(SHORE.z) else None)
# what covers the ground where nobody has mapped it, from satellite land cover (overture_layers.py; none in an OpenStreetMap
# extract). It is cut into 4 km squares once, so that no tile has to clip a whole valley's forest.
COVER_ORDER = ['wood', 'scrub', 'grass', 'wetland', 'rock']; COV = []
for g, c in L.get('cover', []):
    b = g.bounds
    if b[2] < X0 or b[0] > X1 or b[3] < N0 or b[1] > N1: continue
    if g.area < 8e6: COV.append((g, c)); continue
    for i in range(math.floor(b[0] / 4000), math.floor(b[2] / 4000) + 1):
        for j in range(math.floor(b[1] / 4000), math.floor(b[3] / 4000) + 1):
            q = shapely.intersection(g, box(i * 4000, j * 4000, i * 4000 + 4000, j * 4000 + 4000))
            if not q.is_empty: COV.append((q, c))
COV = [(p, c) for g, c in COV for p in shapely.get_parts(g) if p.geom_type == 'Polygon' and p.area > 300]
cv_tree = STRtree([c[0] for c in COV])
# rows of vines and fruit trees, and the stripes of a mower, run along a field's longer side: that bearing, in 256ths of half a turn
def rows_of(p):
    c = shapely.get_coordinates(shapely.minimum_rotated_rectangle(p)); d = np.diff(c[:3], axis=0) if len(c) > 2 else np.zeros((2, 2)); d = d[int(np.hypot(*d[1]) > np.hypot(*d[0]))]
    return int(round((math.atan2(d[1], d[0]) % math.pi) / math.pi * 256)) % 256
def info_of(areas):
    """what the shader is told of some areas: which way their rows or stripes run, and of a beach whether it is of sand, 0, or of stones, 1"""
    out = {k: rows_of(p) for k, (p, c) in enumerate(areas) if c in ('orchard', 'vineyard', 'fairway', 'green', 'tee')}
    if SHORE is not None: out.update({k: int(len(STONES.query(p.representative_point(), predicate='within')) > 0) for k, (p, c) in enumerate(areas) if c == 'beach'})
    return out
AREA_INFO = info_of(AREAS)
# ski runs, hardest drawn first so the easy ones, which are wider, do not hide them; and lifts
PISTES = sorted(L.get('piste', []), key=lambda r: ski.info(r[1], r[3], False)); ps_tree = STRtree([r[0] for r in PISTES])
LIFTS = [l for l in (ski.lift(shapely.get_coordinates(g)[:, :2], c, n, o, d, k, L.get('pylon', []), height) for g, c, n, o, d, k in L.get('lift', []) if X0 < g.centroid.x < X1 and N0 < g.centroid.y < N1) if l]
log('cover', len(COV), 'ski runs', len(PISTES), 'lifts', len(LIFTS))

# ------------------------------------------------------------------ roads
WIDTH = {0: 3.7, 1: 3.6, 2: 3.5, 3: 3.4, 4: 3.2, 5: 3.0, 6: 2.8, 7: 3.0, 8: 2.0, 9: 2.4}
DEFL = {0: 2, 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 1, 7: 2, 8: 1, 9: 1}
def lanes(s, d):
    try: return max(1, min(6, int(float(s.split(';')[0]))))
    except Exception: return d
ROADS = []; UNDER = ski.lit_ground(PISTES)
LANES = [(re.compile(p, re.I), int(k), box(*b[0]) if b else None) for p, k, *b in BAKE.get('lanes', [])]   # lanes each way on a one-way road, or in all, where the source has none
SURFACE = {'unpaved': 'trail', 'gravel': 'trail', 'dirt': 'trail', 'paving_stones': 'plaza'}
for (g, c, link, br, tn, ly, name, ln, ow, svc, ref, sw, hw, ms, lit), made in zip(L['road'], L.get('surface') or [''] * len(L['road'])):
    if tn or svc == 'crosswalk': continue   # a crossing is paint on the road, not a path over it
    one = ow in ('yes', '1', '-1')
    d = 1 if link else (DEFL[c] if (not one or c in (0,)) else max(1, DEFL[c] - (1 if c > 3 else 0)))
    if not link and not ln: d = next((k for rx, k, b in LANES if rx.search(name or '') and (b is None or b.contains(g.centroid))), d)
    n = lanes(ln, d); w = n * WIDTH[c]
    if c == 5: w = max(w, 4.8 if one else 6.4); w += 1.4 if not one else 1.8
    if c in (2, 3, 4) and not link: w += 1.4
    if c == 0 or c == 1: w += 2.0
    if c == 6: w = 3.0 if svc in ('driveway', 'parking_aisle', 'alley', 'drive-through') else 4.2
    if c == 8: w = 2.4 if hw in ('cycleway',) else 1.8
    if c == 7: w = 5.0
    mat = {0: 'highway', 1: 'highway', 2: 'avenue', 3: 'avenue', 4: 'street', 5: 'street', 6: 'service', 7: 'plaza', 8: 'footpath', 9: 'footpath'}[c]
    if hw == 'busway': mat = 'busway'
    if c == 8 and made: mat = SURFACE.get(made) or ('cycleway' if hw == 'cycleway' else mat)
    try: lyr = int(float(ly))
    except Exception: lyr = 0
    if hw == 'footway' and g.length < 4: continue
    for q in ski.clear(g, UNDER) if c in (6, 8, 9) and not br else [g]: ROADS.append((q, c, MAT[mat], w, br, lyr, one, n, name, link, lit))
rd_tree = STRtree([r[0] for r in ROADS])
RAILS = [(g, k, br, tn, n, s) for g, k, br, tn, ly, n, s, u in L['rail'] if not tn]
rl_tree = STRtree([r[0] for r in RAILS])
RUN = [(g, k, (float(w) if w.replace('.', '').isdigit() else (45 if k == 'runway' else 22))) for g, k, r, w in L['runway']]
rn_tree = STRtree([r[0] for r in RUN])
log('roads', len(ROADS), 'rails', len(RAILS), 'runways', len(RUN))

# bridge deck profiles: smooth gentle arch above terrain/water (no LiDAR HAG needed)
def profile(g, br, cl=3):
    ll = g.length; m = max(2, int(math.ceil(ll / 8)) + 1); s = np.linspace(0, ll, m)
    p = shapely.get_coordinates(shapely.line_interpolate_point(g, s)); z = height(p[:, 0], p[:, 1])
    if not br: return s, p, z
    u = s / max(ll, 1e-6)
    arch = np.sin(u * math.pi) * min(3.8 if cl <= 2 else 2.2, max(0.8, ll * 0.04))
    return s, p, np.maximum(z + 0.6, z + arch)
PROF = {}
# a bridge tagged with a layer stands at that level (6 m a layer) and eases to the roads it meets (solids.level_profile)
def layer_of(r):
    try: return int(float(r[5] or 0))
    except ValueError: return 0
ROAD_TREE = STRtree([r[0] for r in ROADS]) if ROADS else None
def meets(i, q):
    """the one height every road meeting road i's end at q shares (solids.joint_height), or None where nothing meets it"""
    g = float(height(np.array([q[0]]), np.array([q[1]]))[0]); near = [j for j in ROAD_TREE.query(shapely.points(q[0], q[1]).buffer(1.0), predicate='intersects') if j != i and joins(shapely.get_coordinates(ROADS[j][0]), q)]
    if not near: return None
    on_ground = any(not ROADS[j][4] or layer_of(ROADS[j]) < 1 for j in near)
    return joint_height(g, [layer_of(ROADS[i])] + [layer_of(ROADS[j]) for j in near if ROADS[j][4] and layer_of(ROADS[j]) >= 1], on_ground)
for d_ in DECKS: d_.meet(height)
TOLD = {}
for i, r in enumerate(ROADS):
    if not r[4]: continue
    told = next((d for d in DECKS if d.has(r[0])), None)
    if told: s, p, _ = profile(r[0], False); PROF[('r', i)] = [s, p, told.at(p[:, 0], p[:, 1])]; TOLD[('r', i)] = told; continue
    if layer_of(r) < 1: PROF[('r', i)] = list(profile(r[0], True, r[1])); continue
    s, p, z = profile(r[0], False)
    PROF[('r', i)] = [s, p, level_profile(s, z, layer_of(r), meets(i, p[0]), meets(i, p[-1]))]
for i, r in enumerate(RAILS):
    if r[2]: PROF[('t', i)] = list(profile(r[0], True, 2))
log('bridges', sum(1 for k in PROF if k[0] == 'r'), sum(1 for k in PROF if k[0] == 't'))

# ------------------------------------------------------------------ mesh helpers
class Mesh:
    def __init__(s): s.v = []; s.a = []; s.i = []; s.n = 0
    def add(s, xyz, attr, idx):
        s.v.append(xyz); s.a.append(attr); s.i.append(np.asarray(idx, 'i8').reshape(-1) + s.n); s.n += len(xyz)
    def arrays(s, ox, on):
        if not s.n: return None
        v = np.concatenate(s.v); a = np.concatenate(s.a); i = np.concatenate(s.i).astype('u4')
        p = np.empty((len(v), 4), 'i2'); p[:, 0] = np.clip(np.round((v[:, 0] - ox) * Q), -32767, 32767); p[:, 1] = np.clip(np.round((v[:, 2] - BASE) * Q), -32767, 32767)
        p[:, 2] = np.clip(np.round(-(v[:, 1] - on) * Q), -32767, 32767); p[:, 3] = np.clip(v[:, 3], -32767, 32767)
        return p, a.astype('u1'), i
    def shared(s, ox, on):
        """the same, for a mesh whose triangles may be drawn in any order: corners used once and sorted from west to east, which
        makes a tile of plain ground a third of the size"""
        r = s.arrays(ox, on)
        if r is None: return None
        p, a, i = r; u, inv = np.unique(np.column_stack([p, a.astype('i2')]), axis=0, return_inverse=True); o = np.lexsort((u[:, 1], u[:, 2], u[:, 0])); rk = np.empty(len(o), 'i8'); rk[o] = np.arange(len(o))
        t = rk[inv.ravel()[i]].reshape(-1, 3); k = t.argmin(1); n = np.arange(len(t)); t = np.stack([t[n, (k + j) % 3] for j in range(3)], 1); t = t[np.lexsort((t[:, 1], t[:, 0]))]
        return u[o, :4], u[o, 4:].astype('u1'), t.ravel().astype('u4')
def write(path, head, secs):
    body = b''; tab = {}
    for k, a in secs.items():
        if a is None: continue
        b = np.ascontiguousarray(a).tobytes(); tab[k] = [len(body), a.size, a.dtype.str[1:], int(a.shape[-1]) if a.ndim > 1 else 1]; body += b + b'\0' * (-len(b) % 4)
    h = json.dumps({**head, 's': tab}, separators=(',', ':'), ensure_ascii=True).encode(); h += b' ' * (-len(h) % 4)
    d = struct.pack('<4sI', b'LBT1', len(h)) + h + body
    with open(path + '.gz', 'wb') as f: f.write(gzip.compress(d, 6))
def secs(prefix, mesh, ox, on, anyorder=False):
    r = (mesh.shared if anyorder else mesh.arrays)(ox, on)
    if r is None: return {}
    p, a, i = r
    if len(p) < 65536: i = i.astype('u2')
    return {prefix + 'p': p, prefix + 'a': a, prefix + 'i': i}
def tri_poly(p):
    ext = np.asarray(p.exterior.coords)[:-1, :2]; rings = [ext] + [np.asarray(r.coords)[:-1, :2] for r in p.interiors]
    v = np.concatenate(rings); e = np.cumsum([len(r) for r in rings]).astype('u4')
    return v, earcut.triangulate_float64(v, e).reshape(-1, 3)
def polys(g):
    if g is None or g.is_empty: return
    for p in shapely.get_parts(g):
        if p.geom_type == 'Polygon' and p.area > 0.05: yield p
        elif p.geom_type == 'GeometryCollection': yield from polys(p)
def grid_cells(x0, n0, size, k):
    s = size / k; i, j = np.meshgrid(np.arange(k), np.arange(k)); i, j = i.ravel(), j.ravel()
    return shapely.box(x0 + i * s, n0 + j * s, x0 + (i + 1) * s, n0 + (j + 1) * s)
def marks(mat, rnd, v):
    """a drape's four bytes a corner: material, and a last one that is a number or is read off at each corner"""
    a = np.tile([mat, 128, 0, 0], (len(v), 1)); a[:, 3] = rnd(v[:, 0], v[:, 1]) if callable(rnd) else rnd; return a
def halves(c):
    """cells parted the way drape() draws them: a piece of one half lies flat on the ground"""
    v = shapely.get_coordinates(c).reshape(-1, 5, 2); return np.concatenate([shapely.polygons(v[:, [0, 1, 2]]), shapely.polygons(v[:, [0, 2, 3]])]) if len(c) else c
def drape(mesh, g, cells, ctree, mat, hf, rnd=0, halve=False):
    for p in polys(g):
        hit = ctree.query(p, predicate='intersects')
        if not len(hit): continue
        shapely.prepare(p)
        full = shapely.contains_properly(p, cells[hit])
        if full.any():
            v = shapely.get_coordinates(cells[hit[full]]).reshape(-1, 5, 2)[:, :4].reshape(-1, 2)
            mesh.add(np.column_stack([v, hf(v[:, 0], v[:, 1]), np.zeros(len(v))]), marks(mat, rnd, v), np.arange(0, len(v), 4)[:, None] + [0, 1, 2, 0, 2, 3])
        for q in shapely.intersection(p, halves(cells[hit[~full]]) if halve else cells[hit[~full]]):
            for r in polys(q):
                try: v, t = tri_poly(r)
                except Exception: continue
                if not len(t): continue
                A = v[t]; cr = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
                t = np.where((cr < 0)[:, None], t[:, ::-1], t)
                mesh.add(np.column_stack([v, hf(v[:, 0], v[:, 1]), np.zeros(len(v))]), marks(mat, rnd, v), t)
def densify(c, step):
    d = np.hypot(*np.diff(c, axis=0).T); n = np.maximum(1, np.ceil(d / step).astype(int)); out = [c[0]]
    for k in range(len(d)):
        for j in range(1, n[k] + 1): out.append(c[k] + (c[k + 1] - c[k]) * (j / n[k]))
    return np.asarray(out)
def denser(c, step, site, near):
    """the same, and in steps of `near` where it passes through `site`: the rest of the line is as it would be without one"""
    c = densify(c, step); by = shapely.intersects(shapely.linestrings(np.stack([c[:-1], c[1:]], 1)), site); return np.vstack([c[:1]] + [densify(c[k:k + 2], near if by[k] else step)[1:] for k in range(len(c) - 1)])
def ribbon(mesh, c, w, mat, z, info=0, cap=True, along0=0.0, skirt=0.0, skmat=None):
    """a strip along a line, z its height at each point; or z(x, n), and both its edges lie on that ground"""
    if len(c) < 2: return
    lie = z if callable(z) else None
    if lie: z = lie(c[:, 0], c[:, 1])
    d = np.diff(c, axis=0); ln = np.hypot(d[:, 0], d[:, 1]); ok = ln > 0.02
    if not ok.all():
        keep = np.concatenate([[True], ok]); c, z = c[keep], z[keep]
        if len(c) < 2: return
        d = np.diff(c, axis=0); ln = np.hypot(d[:, 0], d[:, 1])
    u = d / ln[:, None]; nrm = np.column_stack([-u[:, 1], u[:, 0]]); a = np.vstack([nrm[:1], nrm]); b = np.vstack([nrm, nrm[-1:]])
    m = a + b; ml = np.hypot(m[:, 0], m[:, 1]); m = np.where(ml[:, None] < 0.3, b, m / np.maximum(ml, 1e-6)[:, None])
    k = np.clip(1 / np.maximum((m * b).sum(1), 0.5), 1, 1.8)[:, None]; hw = w / 2
    l, r = c + m * hw * k, c - m * hw * k; s = along0 + np.concatenate([[0], np.cumsum(ln)]); sv = np.mod(s, 8000) * 4
    if s[-1] - s[0] < 8000 and sv[-1] < sv[0]: sv = s * 4 - (s[0] // 8000) * 32000
    N = len(c); w8 = min(255, int(round(w * 4)))
    v = np.empty((2 * N, 4)); v[0::2, :2] = l; v[1::2, :2] = r; v[0::2, 2] = v[1::2, 2] = z; v[0::2, 3] = v[1::2, 3] = sv
    if lie: v[:, 2] = lie(v[:, 0], v[:, 1])
    at = np.empty((2 * N, 4)); at[:] = [mat, 0, w8, info]; at[0::2, 1] = 0; at[1::2, 1] = 255
    i = np.arange(N - 1) * 2; idx = np.column_stack([i + 1, i + 3, i, i, i + 3, i + 2])
    mesh.add(v, at, idx)
    if cap:      # round ends: both, or as a pair says
        for (e, sg), on_ in zip(((0, -1), (N - 1, 1)), cap if isinstance(cap, tuple) else (True, True)):
            if not on_: continue
            dirv = u[0 if e == 0 else -1] * sg; nv = np.array([-dirv[1], dirv[0]]); th = np.linspace(0, math.pi, 5)
            pts = c[e] + hw * (np.outer(np.cos(th), nv) * -1 + np.outer(np.sin(th), dirv)); V = np.column_stack([pts, lie(pts[:, 0], pts[:, 1]) if lie else np.full(5, z[e]), np.full(5, sv[e])])
            ac = np.tile([mat, 128, w8, info], (5, 1)); ac[:, 1] = np.clip(127.5 - 127.5 * np.cos(th) * 1, 0, 255)
            mesh.add(V, ac, [0, 1, 2, 0, 2, 3, 0, 3, 4])
    if skirt:
        for side, sg in ((l, 1), (r, -1)):
            V = np.empty((2 * N, 4)); V[0::2, :2] = V[1::2, :2] = side; V[0::2, 2] = z + (0.75 if skmat is not None else 0); V[1::2, 2] = z - skirt; V[:, 3] = 0
            A = np.tile([skmat if skmat is not None else MAT['deckside'], 128, 0, 0], (2 * N, 1)); j = np.arange(N - 1) * 2
            I = np.column_stack([j, j + 1, j + 2, j + 1, j + 3, j + 2]) if sg > 0 else np.column_stack([j, j + 2, j + 1, j + 1, j + 2, j + 3]); mesh.add(V, A, I)
        V = np.empty((2 * N, 4)); V[0::2, :2] = l; V[1::2, :2] = r; V[0::2, 2] = V[1::2, 2] = z - skirt; V[:, 3] = 0
        mesh.add(V, np.tile([MAT['deckside'], 128, 0, 0], (2 * N, 1)), np.column_stack([i, i + 3, i + 1, i, i + 2, i + 3]))
def clip_lines(g, bx):
    r = shapely.intersection(g, bx)
    for p in shapely.get_parts(r):
        if p.geom_type == 'LineString' and p.length > 0.1: yield p
        elif p.geom_type in ('MultiLineString', 'GeometryCollection'): yield from clip_lines(p, bx)
def land_water(bx, simp=0):
    oc = shapely.union_all([shapely.intersection(ocean_parts[k], bx) for k in oc_tree.query(bx, predicate='intersects')] or [Polygon()])
    wt, tid = [], []
    for k in wt_tree.query(bx, predicate='intersects'):
        q = shapely.intersection(wt_geo[k], bx)
        if q.is_empty: continue
        (tid if W_ITEMS[k][2] else wt).append((q, k))
    oc = shapely.union_all([oc] + [q for q, _ in tid]); inl = shapely.union_all([q for q, _ in wt] or [Polygon()])
    pr = shapely.union_all([shapely.intersection(piers[k], bx) for k in pier_tree.query(bx, predicate='intersects')] or [Polygon()])
    if simp:   # the shore as it is along the tile's edge: simplified there it leaves slivers of land, which show as a line across the water
        rim = bx.difference(bx.buffer(-3 * simp, join_style='mitre')); near = [shapely.intersection(g, rim) for g in (oc, inl)]
        oc, inl = (shapely.union_all([h if h.is_valid else h.buffer(0), e]) for h, e in ((oc.simplify(simp), near[0]), (inl.simplify(simp), near[1])))
    land = bx.difference(oc).difference(inl)
    return land, oc, inl, wt, pr
SHUT = None
def shut(x, n):
    """how much of the ground the crowns of a wood hide from someone looking across it, 0 to 255: eased between one kind of
    forest and the next, for how the hills look where the trees are too far off to draw"""
    global SHUT
    if SHUT is None:
        see = lambda k: 255 * (1 - math.exp(-4.6 * CANOPY[k]['d']))
        if ZONE is None: SHUT = see('wood')
        else: SHUT = ndimage.gaussian_filter(np.array([see('wood')] + [see(z) for z in ZNAME], 'f4')[ZONE], 6)
    if np.isscalar(SHUT): return np.full(np.shape(x), round(SHUT))
    v = SHUT[np.clip(((N_END - n) // ZC).astype(int), 0, SHUT.shape[0] - 1), np.clip(((x - GX0) // ZC).astype(int), 0, SHUT.shape[1] - 1)]
    if HIGH: t = np.clip((height(x, n) - HIGH[0] + 60) / 120, 0, 1); v = v * (1 - t) + t * 255 * (1 - math.exp(-4.6 * CANOPY['high']['d']))
    return np.round(v / 4) * 4   # in steps of four, so that corners a hair apart are still one corner
def covered(land, bx, simp=0):
    """the land in pieces by what covers it, [(material, geometry)], every bit of it once. Mapped woods count as cover too."""
    if not COV: return [('land', land)]
    hit = [k for k in cv_tree.query(bx, predicate='intersects')]; left, out = land, []
    for c in COVER_ORDER:
        gs = [COV[k][0] for k in hit if COV[k][1] == c and COV[k][0].area > simp * 400]
        if c == 'wood': gs += [AREAS[k][0] for k in ar_tree.query(bx, predicate='intersects') if AREAS[k][1] == 'wood' and AREAS[k][0].area > simp * 400]
        if not gs or left.is_empty: continue
        g = shapely.intersection(shapely.union_all(gs), bx)
        if simp: g = g.simplify(simp); g = g if g.is_valid else g.buffer(0)
        q = shapely.intersection(left, g); left = shapely.difference(left, g); out.append((c, q))
    return [('land', left)] + out
def painted(byc, bx, land, shape):
    """the kinds of land drawn over the ground, in order: [(class, place in AREAS, geometry)]. Where land cover is known the
    woods are in the ground already: parks and reserves leave them showing, and mapped woods are drawn only over other land"""
    wood = shapely.union_all([shape(k) for k in byc.get('wood', [])] + [shapely.intersection(COV[k][0], bx) for k in cv_tree.query(bx, predicate='intersects') if COV[k][1] == 'wood']) if COV else None; under = []
    for c in area_order:
        for k in sorted(byc.get(c, [])):
            q = shape(k)
            if q.is_empty: continue
            if wood is not None and c == 'wood': q = shapely.intersection(q, shapely.union_all(under)) if under else Polygon()
            elif wood is not None and c in ('park', 'reserve', 'golf'): q = shapely.difference(q, wood)
            elif c != 'wood': under.append(q)
            if not q.is_empty: yield c, k, q
def runs(mesh, bx, step, fine):
    """the ski runs crossing a tile"""
    for k in sorted(ps_tree.query(bx.buffer(30), predicate='intersects')):
        g, c, _, d, gladed, lit = PISTES[k]; w = ski.width(c, d); a = ski.info(c, d, lit)
        if gladed or not fine and c != 'downhill': continue   # a glade is woods with fewer trees, not a cut
        if g.geom_type.endswith('Polygon'): continue   # drawn with the areas
        for p in clip_lines(g if fine else g.simplify(5), bx):
            r = ski.swath(densify(shapely.get_coordinates(p)[:, :2], step), w, height, 9.0 if fine else 17.0)
            if r is None: continue
            v, f, s, t = r; at = np.empty((len(v), 4)); at[:] = [MAT['piste'], 0, min(255, round(w * 4)), a]; at[:, 1] = np.round(f * 255)
            mesh.add(np.column_stack([v, np.mod(s, 8000) * 4]), at, t)
def bent(a, b, also=None, cell=None):
    """the edges a to b of a shore: those by a surveyed creek, and those in `also`, cut where they cross the lines of the ground's grid, for there the ground bends"""
    m = (a + b) / 2; by = np.zeros(len(a), bool)
    for r, c, _, w, _ in RUNS: by |= ndimage.map_coordinates(w, [(N_END - m[:, 1]) / 10 - .5 - r, (m[:, 0] - GX0) / 10 - .5 - c], order=1, cval=0.0) > 0
    step = np.where(by, CELL, cell or CELL); by = by if also is None else by | also; A, B = [], []
    for p, q, cut, s in zip(a, b, by, step):
        t = [0.0, 1.0]
        if cut:
            for i, o in ((0, GX0), (1, GN0)):
                u, v = (p[i] - o) / s, (q[i] - o) / s; t += [(k - u) / (v - u) for k in range(math.ceil(min(u, v)), math.floor(max(u, v)) + 1) if abs(v - u) > 1e-9]
        t = np.unique(np.clip(t, 0, 1)); t = t[np.r_[True, np.diff(t) > 1e-6]]; t[-1] = 1.0; w = p + (q - p) * t[:, None]; A.append(w[:-1]); B.append(w[1:])
    return np.concatenate(A), np.concatenate(B)
def skirt_edges(mesh, g, bx, hf, depth, mat, lakes=(), reach=.5, cell=None, along=None, cut=None):
    """a wall under the edges of g, `depth` metres deep. Beside `lakes`, (shape, level), its top follows the ground, its foot is under the water, and a high one is bare stone (banks.py).
    `along` a line: only the edges on it. `cut` cuts the edges where the ground bends"""
    x0, n0, x1, n1 = bx.bounds
    for p in polys(g):
        for r in [p.exterior] + list(p.interiors):
            c = np.asarray(shapely.geometry.polygon.orient(Polygon(r)).exterior.coords)[:, :2]
            if r is not p.exterior: c = c[::-1]
            m = (c[1:] + c[:-1]) / 2; e = 0.02
            on = (abs(m[:, 0] - x0) < e) | (abs(m[:, 0] - x1) < e) | (abs(m[:, 1] - n0) < e) | (abs(m[:, 1] - n1) < e)
            k = np.where(~on)[0]
            if not len(k): continue
            a, b = c[k], c[k + 1]
            if along is not None: a, b = beach.upon(a, b, along)
            if not len(a): continue
            if cut is not None: a, b = cut(a, b)
            if len(lakes): a, b = bent(a, b, ~np.isnan(banks.beside(a, b, lakes, reach)), cell); at = banks.beside(a, b, lakes, reach)
            else: a, b = bent(a, b) if RUNS else (a, b); at = np.full(len(a), np.nan)
            za, zb = hf(a[:, 0], a[:, 1]), hf(b[:, 0], b[:, 1]); n = len(a); V = np.empty((4 * n, 4)); V[:, 3] = 0
            V[0::4] = np.column_stack([a, za, 0 * za]); V[1::4] = np.column_stack([b, zb, 0 * zb]); V[2::4] = np.column_stack([a, banks.foot(za, at, depth), 0 * za]); V[3::4] = np.column_stack([b, banks.foot(zb, at, depth), 0 * zb])
            o = np.arange(n) * 4; M = np.tile([mat, 128, 0, 0], (4 * n, 1)); M[np.repeat(banks.cliff(za, zb, at), 4), 0] = MAT[banks.STONE]; mesh.add(V, M, np.column_stack([o, o + 2, o + 1, o + 1, o + 2, o + 3]))

def big_level(g): return float(lake_at(g.centroid.x, g.centroid.y))      # of the big water in a tile: the two lakes lie further apart than a tile is wide
def known_lakes(wt, oc):
    """the pieces of water in a tile whose level the city knows, each with that level; `oc`: the big water there, a lake too where the city has its beaches"""
    return [(q, W_ITEMS[k][1]) for q, k in wt if lake_level(W_ITEMS[k][3]) is not None] + ([(oc, big_level(oc))] if SHORE is not None and not oc.is_empty else [])
def running(x, n, z):
    """the water of a creek at its surveyed level, and never over its banks; z where it was not surveyed"""
    x, n, z = (np.asarray(v, float) for v in (x, n, z))
    for r, c, lv, w, _ in RUNS:
        at = [((N_END - n) / 10 - .5 - r).ravel(), ((x - GX0) / 10 - .5 - c).ravel()]; f = lambda a, **k: ndimage.map_coordinates(a, at, order=1, **k).reshape(x.shape)
        z = z + (np.minimum(f(lv, mode='nearest'), height(x, n) - .15) - z) * f(w, cval=0.0)
    return z
def surface(lvl):
    """the height of a water: level, or falling with its valley, or just below its own banks, where a creek is drawn in detail"""
    if lvl is None: return lambda x, n: np.maximum(bil(LOWG, x, n) - 0.4, 0.75)
    if lvl in ('creek', 'river'): return lambda x, n: np.maximum(running(x, n, bil(BANKG, x, n) - 0.5), (.7 if not LAKE_LEVEL else lake_at(x, n)) + .05)
    if lvl == 'brook': return lambda x, n: height(x, n) - 0.45
    return lambda x, n: np.full(np.shape(x), lvl)
def wide(k):
    """how large a lake is, for how soon it freezes: 30 times the decimal logarithm of its square metres; 0 for running water, which
    stays open, and 1 for a creek drawn in detail"""
    if W_ITEMS[k][1] in ('creek', 'brook'): return 1
    return 0 if W_ITEMS[k][4] else int(np.clip(round(math.log10(max(W_ITEMS[k][0].area, 1)) * 30), 0, 255))
# Streets laid on the ground as it is drawn (lay.py): bake.json "lay" [how far off it they may lie, in metres, [west, south, east, north] or
# nothing], the box in metres from the middle of the map, and only in a tile with a hectare of pavement or more: in hilly country it doubles
# the size of a tile's ground. Finer ground has a way of its own (halves(), and tar under its roads).
# "ease" is for every other tile: how deep, in metres, a street may lie under the ground there. Its corners are put on the ground as it is drawn, and
# only what lies deeper is cut.
LAY, EASE = BAKE.get('lay'), BAKE.get('ease')
def built_up(*ms):
    a = 0.0
    for m in {id(m): m for m in ms}.values():
        if not m.n: continue
        v, k, i = np.concatenate(m.v), np.concatenate(m.a), np.concatenate(m.i).reshape(-1, 3); a += np.abs(lay.plan(v[i[np.isin(k[i[:, 0], 0], (MAT['sidewalk'], MAT['kerbside']))]])).sum()
    return a > 1e4
DECKED = np.array([(*e, ROADS[k][3] if t == 'r' else 4.) for (t, k), (_, p, _) in PROF.items() for e in (p[0][:2], p[-1][:2])] or np.empty((0, 3)), float)      # where a bridge comes down: x, n, and as far round it as it is wide
def near_ends(x0, n0): return (np.abs(DECKED[:, :2] - [x0 + TILE / 2, n0 + TILE / 2]) < TILE / 2 + 60).all(1)
def settle(base, ov_, rd_, x0, n0, allow, deep=None):
    i0, j0, k, m = round((x0 - GX0) / CELL), round((n0 - GN0) / CELL), round(TILE / CELL), 3; a, b = max(i0 - m, 0), max(j0 - m, 0); xa, nb = GX0 + a * CELL, GN0 + b * CELL
    fine_ = None if SHORE is None else SHORE.at[b:j0 + k + m, a:i0 + k + m] >= 0; g = lay.Ground(HG[b:j0 + k + m + 1, a:i0 + k + m + 1], xa, nb, CELL, fine_); on = [g]
    if g.but is not None:      # the finer squares of a beach are folded the same way, only smaller: a ground of their own
        h, w = fine_.shape; c = CELL / beach.K; X, N = np.meshgrid(xa + np.arange(w * beach.K + 1) * c, nb + np.arange(h * beach.K + 1) * c); on.append(lay.Ground(SHORE(X, N), xa, nb, c, ~np.repeat(np.repeat(fine_, beach.K, 0), beach.K, 1)))
    def one(M, f, on):
        if not M.n: return M
        v, at, ix = np.concatenate(M.v).astype('f8'), np.concatenate(M.a).astype('u1'), np.concatenate(M.i).reshape(-1, 3)
        for g in on: v, at, ix = f(v, at, ix, g)
        out = Mesh(); out.add(v, at, ix); return out
    laid = (lambda v, at, ix, g: lay.laid(v, at, ix, g, allow)) if deep is None else lambda v, at, ix, g: lay.eased(v, at, ix, g, deep, DECKED[near_ends(x0, n0)])
    top = one(ov_, laid, on); only = None
    if deep is not None:      # the ground is parted only where something lies on it: that is a third of what it costs everywhere
        only = np.zeros(g.fold.shape, bool)
        for M in {id(M): M for M in (ov_, rd_) if M.n}.values(): only |= lay.cells(np.concatenate(M.v)[np.concatenate(M.i).reshape(-1, 3)], on[0])
    return one(base, lambda v, at, ix, g: lay.parted(v, at, ix, g, only), on[:1]), top, top if rd_ is ov_ else one(rd_, laid, on)
def ground_tile(tx, ty):
    x0, n0 = tx * TILE, ty * TILE; bx = box(x0, n0, x0 + TILE, n0 + TILE)
    if not bx.intersects(LIMIT): return None
    land, oc, inl, wt, pr = land_water(bx)
    sandy = SHORE is not None and SHORE.close(bx); beds = [(q, BEDS[k][1]) for k in bd_tree.query(bx, predicate='intersects') for q in [shapely.intersection(BEDS[k][0], bx)] if not q.is_empty] if sandy else []; dry = shapely.union_all([land] + [q for q, _ in beds]) if beds else land
    hasland = not land.is_empty and land.area > 1 or pr.area > 1 or bool(beds)
    # open water has no ground of its own, but a long bridge may cross it
    crossed = any(('r', k) in PROF for k in rd_tree.query(bx, predicate='intersects')) or any(('t', k) in PROF for k in rl_tree.query(bx, predicate='intersects'))
    if not hasland and inl.area < 1 and not crossed: return None
    fine_g = patch_at(tx, ty) is not None; cells = SHORE.squares(x0, n0, TILE, finer.STEP if fine_g else 1) if sandy else grid_cells(x0, n0, TILE, 32 * (finer.STEP if fine_g else 1)); ct = STRtree(cells)
    # over finer ground a road bends more often, and each of its edges lies on the slope
    step = 4 if sandy and SHORE.close(bx, False) else 6 if fine_g else 24; dense = (lambda c: denser(c, step, SHORE.banks, 4)) if sandy and step > 4 else (lambda c: densify(c, step));      # a bank is no beach: it makes only the roads on it finer, not all those of its tile
    on = (lambda c: height) if fine_g else (lambda c: height(c[:, 0], c[:, 1])); lie = height if not fine_g else SHORE.over(patch_at(tx, ty).drawn) if sandy else patch_at(tx, ty).drawn; trod = lambda x, n: lie(x, n) + .2      # in open country a road or a trail bends less finely than the slope under it
    base, ov_, st, wa, sh_ = Mesh(), Mesh(), Mesh(), Mesh(), Mesh()
    cover_ = covered(land, bx)
    if QUARTERS is not None and QUARTERS.intersects(bx):      # in a detailed neighbourhood the ground nothing else covers is paved
        ks = CV_TREE.query(bx, predicate='intersects') if CV_TREE is not None else []; known = [(COVERED[k][1], shapely.intersection(COVERED[k][0], bx)) for k in ks]; paved = shapely.difference(QUARTERS, shapely.union_all([g for _, g in known])) if known else QUARTERS
        kinds = {c: shapely.union_all([g for k, g in known if k == c]) for c in dict.fromkeys(c for c, _ in known)}
        cover_ = [(k, g) for c, q in cover_ for k, g in ([*((k, shapely.intersection(q, g)) for k, g in kinds.items()), ('commercial', shapely.intersection(q, paved)), ('land', shapely.difference(q, QUARTERS))] if c == 'land' else [(c, q)]) if not g.is_empty]
        if YARDS is not None: cover_ = [(k, g) for c, q in cover_ for k, g in ([('residential', shapely.intersection(q, YARDS)), (c, shapely.difference(q, YARDS))] if c == 'commercial' else [(c, q)]) if not g.is_empty]
    for c, q in cover_: drape(base, q, cells, ct, MAT[c], lie, rnd=shut if c == 'wood' else 0, halve=fine_g)
    low = SHORE.bed if sandy and not fine_g else lie
    for q, k in beds: drape(base, q, cells, ct, MAT['beach'], low, rnd=k, halve=fine_g)
    def walls(base, parts):
        """the walls round this ground. By the shores of a lake they come last, when the streets have had their way with it, and end at the ground as it was drawn"""
        if SHORE is None: return skirt_edges(base, dry, bx, height, 7, MAT['seawall'], known_lakes(wt, oc))
        i = np.concatenate(base.i).reshape(-1, 3) if base.n else np.zeros((0, 3), 'i8'); i = i[np.concatenate(base.a)[i[:, 0], 0] != MAT['pier']] if len(i) else i      # not at the deck of a dock
        seen = lay.tops(np.concatenate(base.v), i) if len(i) else lambda x, n, z: z; lakes = known_lakes(wt, oc)
        wall = lambda g, f, on=None: skirt_edges(base, g, bx, lambda x, n: seen(x, n, f(x, n)), 7, MAT['seawall'], lakes, along=on, cut=lambda a, b: SHORE.cut(a, b, parts))
        if beds and low is not lie and not SHORE.stood.is_empty and SHORE.stood.distance(bx) < beach.RUN + beach.FADE:      # by a wall the bed of a beach is lower than the ground: the outer edge of each at its own height, and a wall between the two, down to that bed
            bank, rim, foot = beach.rims(land, [q for q, _ in beds], SHORE.stood); wall(dry, lie, bank); wall(dry, low, rim); wall(land, lie, foot)
        else: wall(dry, lie)
    if SHORE is None: walls(base, 0)
    if sandy:      # the shallows: the same bed again, for the water that lies over it, and as much of the beach as it may come up
        wash = shapely.intersection(shapely.intersection(SHORE.own.simplify(1.0).buffer(16, quad_segs=4), bx), land)
        rocky = shapely.intersection(wash, shapely.union_all([stony_[i].buffer(20) for i in STONES.query(bx.buffer(20), predicate='intersects')] + [Polygon()])) if stony_ else Polygon()
        for q, k, f in [(q, k, low) for q, k in beds] + [(rocky, 1, lie), (shapely.difference(wash, rocky), 0, lie)]: drape(sh_, q, cells, ct, k, f, rnd=SHORE.out, halve=fine_g)
    po = pr.difference(land).buffer(0)
    pz = lambda x, n: np.maximum(height(x, n), 2.5 if SHORE is None else lake_at(x, n) + .9)      # a dock stands clear of a full lake
    for d, up in decks.decks(po, pz, [(q, W_ITEMS[k][1]) for q, k in wt if W_ITEMS[k][3] in BAKE.get('docks', []) and isinstance(W_ITEMS[k][1], float)] + ([(oc, big_level(oc))] if POOL and not oc.is_empty and big_level(oc) != LAKE_LEVEL else [])):
        drape(base, d, cells, ct, MAT['pier'], up); skirt_edges(base, d, bx, up, 1.6 if SHORE is None else 2.4, MAT['pier'])
    for q, k in wt:
        hf = surface(W_ITEMS[k][1])
        drape(wa, q.buffer(0), cells, ct, MAT['water'], hf, rnd=wide(k))
    seen_land = land if land.area < TILE * TILE - 1 else None
    byc = collections.defaultdict(list)
    for k in ar_tree.query(bx, predicate='intersects'): byc[AREAS[k][1]].append(k)
    def shape(k):
        q = shapely.intersection(AREAS[k][0], bx); q = shapely.difference(q, PAVED) if PAVED is not None and AREAS[k][1] in ('residential', 'grass') and q.intersects(PAVED) else q; return q if seen_land is None or q.is_empty else shapely.intersection(q, dry if AREAS[k][1] == 'beach' else seen_land)
    for c, k, q in painted(byc, bx, land, shape): drape(ov_, q, cells, ct, MAT[c], lie, rnd=shut if c == 'wood' else AREA_INFO.get(k, k % 256), halve=fine_g)
    for k in gp_tree.query(bx, predicate='intersects') if sandy else []: drape(ov_, shapely.intersection(GAPS[k][0], bx), cells, ct, MAT['beach'], lie, rnd=GAPS[k][1], halve=fine_g)
    for k in ps_tree.query(bx, predicate='intersects'):
        if PISTES[k][0].geom_type.endswith('Polygon'): drape(ov_, shapely.intersection(shapely.intersection(PISTES[k][0], bx), land), cells, ct, MAT['piste'], height, rnd=ski.info(PISTES[k][1], PISTES[k][3], PISTES[k][5]))
    runs(ov_, bx, 12, True)
    for q, m in PATCHES:
        if q.intersects(bx): drape(ov_, shapely.intersection(shapely.intersection(q, bx), land), cells, ct, MAT[m], lie, halve=fine_g)
    rk = [k for k in rd_tree.query(bx.buffer(20), predicate='intersects')]
    surf = sorted([k for k in rk if not ROADS[k][4]], key=lambda k: (-ROADS[k][1], k))
    def pieces(k, lo=0.0, hi=None):
        g = ROADS[k][0]
        for p in clip_lines(g if hi is None else shapely.ops.substring(g, lo, hi), bx.buffer(0.01)):
            c = dense(shapely.get_coordinates(p)[:, :2]); s0 = float(shapely.line_locate_point(g, shapely.points(c[0]))); yield c, s0
    P = {k: list(pieces(k)) for k in surf}
    if fine_g:      # across a steep slope a road's own two edges let the grass through: tar under it, on the ground itself
        tar = [shapely.linestrings(c).buffer(ROADS[k][3] / 2 - .15, cap_style='flat') for k in surf if ROADS[k][1] < 8 for c, _ in P[k] if len(c) > 1 and patch_at(tx, ty).wild(c)]
        if tar: drape(ov_, shapely.intersection(shapely.union_all(tar), bx), cells, ct, MAT['street'], lie, rnd=1, halve=True)
    for k in surf:
        _, cl, mat, w, _, _, one, nl, _, link, _ = ROADS[k]
        if cl in (2, 3, 4, 5) and not link:
            for c, s0 in P[k]:
                if not (fine_g and patch_at(tx, ty).wild(c)): ribbon(ov_, c, 2 * sum(KERB[k]) if k in KERB else w + (3.6 if cl < 5 else 2.6), MAT['sidewalk'], on(c))
    for k in MD_TREE.query(bx, predicate='intersects') if MEDIAN else []:      # a median: concrete, and planted down the middle where it is wide
        drape(ov_, shapely.intersection(MEDIAN[k][0], bx), cells, ct, MAT['scrub' if MEDIAN[k][1] else 'sidewalk'], lie, halve=fine_g)
    # A tile's streets reach a little over its edge. Those drawn in detail have a mesh of their own, drawn after every tile's pavements.
    town = [k for k in surf if k in KERB]; rd_ = Mesh() if town else ov_; wide_ = lambda M, k, less, kerb: [ribbon(M, c, 2 * (KERB[k][0] - less), MAT['kerbside'], on(c), kerb, along0=s0) for c, s0 in P[k]]
    def strip(k, c, s0, info, cap=True):
        open_ = fine_g and patch_at(tx, ty).wild(c); ribbon(rd_ if ROADS[k][1] <= 5 else ov_, densify(c, 3) if open_ else c, ROADS[k][3], ROADS[k][2], trod if open_ else on(c), info, cap, s0)
    for k in [k for k in surf if ROADS[k][1] > 5] + [None] * bool(town) + [-1] + [k for k in surf if ROADS[k][1] <= 5]:
        if k == -1:     # where streets cross outside the detailed neighbourhoods: their ends without a line (128), under all the rest
            for q in surf:
                if q not in ENDS: continue
                L_ = ROADS[q][0].length; one, nl, link = ROADS[q][6], ROADS[q][7], ROADS[q][9]
                for lo, hi in ((0, ENDS[q][0]), (L_ - ENDS[q][1], L_)):
                    if hi - lo > .05: [strip(q, c, s0, min(nl, 15) | (16 if one else 0) | (32 if link else 0) | 128) for c, s0 in pieces(q, lo, hi)]
            continue
        if k is None:   # whole streets from kerb to kerb, under their lanes; the second time without the kerbs, so that none runs across a junction
            for M, less, kerb in ((ov_, 0, 1), (rd_, .3, 0)):
                for q in town: wide_(M, q, less, kerb)
            continue
        _, cl, mat, w, _, _, one, nl, _, link, _ = ROADS[k]; info = min(nl, 15) | (16 if one else 0) | (32 if link else 0)
        if k in BARE:   # a street in a detailed neighbourhood: no edge lines (64), and none at all where it crosses another (128)
            g = ROADS[k][0]; a, b = BARE[k]; L_ = g.length
            for lo, hi, no in ((0, a, 128), (a, L_ - b, 0), (L_ - b, L_, 128)):
                if hi - lo < .05: continue
                for p in clip_lines(shapely.ops.substring(g, lo, hi), bx.buffer(.01)):
                    c = dense(shapely.get_coordinates(p)[:, :2]); ribbon(rd_, c, w, mat, on(c), info | 64 | no, cap=bool(no), along0=float(shapely.line_locate_point(g, shapely.points(c[0]))))
            continue
        a, b = ENDS.get(k, (0, 0)); L_ = ROADS[k][0].length      # the rest of a street whose ends are down already: round only where nothing crosses it
        if L_ - a - b > .05:
            for c, s0 in pieces(k, a, L_ - b) if a or b else P[k]: strip(k, c, s0, info, (not a or s0 > a + .05, not b or s0 + shapely.linestrings(c).length < L_ - b - .05))
    for k in rn_tree.query(bx.buffer(40), predicate='intersects'):
        g, kd, w = RUN[k]
        if kd == 'taxiway':
            for p in clip_lines(g, bx): c = dense(shapely.get_coordinates(p)[:, :2]); ribbon(ov_, c, w, MAT['taxiway'], on(c))
    for k in rn_tree.query(bx.buffer(40), predicate='intersects'):
        g, kd, w = RUN[k]
        if kd == 'runway':
            for p in clip_lines(g, bx): c = dense(shapely.get_coordinates(p)[:, :2]); ribbon(ov_, c, max(w, 30), MAT['runway'], on(c), 0, cap=False, along0=float(shapely.line_locate_point(g, shapely.points(c[0]))))
    for k in rl_tree.query(bx, predicate='intersects'):
        g, kd, br, tn, nm, sv = RAILS[k]
        if br: continue
        for p in clip_lines(g, bx): c = dense(shapely.get_coordinates(p)[:, :2]); ribbon(ov_, c, 3.0, MAT['rail'], on(c), 1 if kd in ('light_rail', 'tram') else 0, cap=False, along0=float(shapely.line_locate_point(g, shapely.points(c[0]))))
    for q, col in PAINT.get((tx, ty), []): rd_.add(np.column_stack([q, height(q[:, 0], q[:, 1]), np.zeros(4)]), np.tile([MAT['paint'], 128, 0, col], (4, 1)), [0, 1, 2, 0, 2, 3])
    for tag, arr, tree in (('r', ROADS, rd_tree), ('t', RAILS, rl_tree)):
        for k in tree.query(bx, predicate='intersects'):
            if (tag, k) not in PROF: continue
            s, p, z = PROF[(tag, k)]; m = p[len(p) // 2]
            if (tag, k) in TOLD:      # its deck is the model's: only the road on it is laid here
                for a_, b_ in TOLD[tag, k].stretches(p, lambda q: (q[:, 0] >= x0) & (q[:, 0] < x0 + TILE) & (q[:, 1] >= n0) & (q[:, 1] < n0 + TILE)): ribbon(st, p[a_:b_ + 1], ROADS[k][3], ROADS[k][2], z[a_:b_ + 1] + 0.05, min(ROADS[k][7], 15) | (16 if ROADS[k][6] else 0), cap=False, along0=float(s[a_]))
                continue
            if not (x0 <= m[0] < x0 + TILE and n0 <= m[1] < n0 + TILE): continue
            if tag == 'r': w, mat, info = ROADS[k][3], ROADS[k][2], min(ROADS[k][7], 15) | (16 if ROADS[k][6] else 0); cl = ROADS[k][1]
            else: w, mat, info, cl = 3.6, MAT['rail'], 0, 2
            sw_ = cl in (2, 3, 4, 5) and tag == 'r'
            ribbon(st, p, w + (2.4 if sw_ else 0.8), MAT['sidewalk'] if sw_ else MAT['deckside'], z - 0.06, cap=False, skirt=1.2 if cl < 6 else 0.5, skmat=MAT['deckside'] if cl < 6 else None)
            ribbon(st, p, w, mat, z + 0.05, info, cap=False)
    if LAY and not fine_g and (len(LAY) < 2 or box(*LAY[1]).contains(bx)) and built_up(ov_, rd_): base, ov_, rd_ = settle(base, ov_, rd_, x0, n0, LAY[0])
    elif EASE and not fine_g: base, ov_, rd_ = settle(base, ov_, rd_, x0, n0, None, EASE)
    if SHORE is not None: walls(base, finer.STEP if fine_g else 1 if LAY or EASE else 0)
    S_ = {**secs('b', base, x0 + 500, n0 + 500, True), **secs('o', ov_, x0 + 500, n0 + 500), **(secs('r', rd_, x0 + 500, n0 + 500) if town else {}), **secs('s', st, x0 + 500, n0 + 500), **secs('w', wa, x0 + 500, n0 + 500, True), **(secs('h', sh_, x0 + 500, n0 + 500, True) if sandy else {})}
    if not S_: return None
    write(f'{OUT}/g/{tx}_{ty}.bin', {}, S_)
    return (tx, ty, base.n, ov_.n + (rd_.n if town else 0), st.n)

def far_tile(tx, ty):
    SZ = 4000; x0, n0 = tx * SZ, ty * SZ; bx = box(x0, n0, x0 + SZ, n0 + SZ)
    if not bx.intersects(LIMIT): return None
    bx = bx.intersection(LIMIT)
    land, oc, inl, wt, pr = land_water(bx, 6)
    if land.is_empty and inl.is_empty: return None
    cells = grid_cells(x0, n0, SZ, 32); ct = STRtree(cells); base, ov_, st, wa = Mesh(), Mesh(), Mesh(), Mesh()
    for c, q in covered(land, bx, 14): drape(base, q, cells, ct, MAT[c], coarse, rnd=shut if c == 'wood' else 0)
    skirt_edges(base, land, bx, coarse, 7, MAT['seawall'], known_lakes(wt, oc), 8, SZ / 32)      # the shore is simplified by up to 6 m here
    for q, k in wt:
        if q.area < 3000: continue
        hf = surface(W_ITEMS[k][1])
        drape(wa, q.simplify(5).buffer(0), cells, ct, MAT['water'], hf, rnd=wide(k))
    byc = collections.defaultdict(list)
    for k in ar_tree.query(bx, predicate='intersects'):
        if AREAS[k][0].area > 4000 and AREAS[k][1] not in ('parking', 'pitch', 'track', 'playground', 'pool') or AREAS[k][0].area > 15000: byc[AREAS[k][1]].append(k)
    def shape(k): g = AREAS[k][0].simplify(8); return shapely.intersection(shapely.intersection(g if g.is_valid else g.buffer(0), bx), land)
    for c, k, q in painted(byc, bx, land, shape): drape(ov_, q, cells, ct, MAT[c], coarse, rnd=shut if c == 'wood' else AREA_INFO.get(k, k % 256))
    runs(ov_, bx, 45, False)
    for k in sorted(rd_tree.query(bx, predicate='intersects'), key=lambda k: -ROADS[k][1]):
        g, cl, mat, w, br, ly, one, nl, _, link, _ = ROADS[k]
        if cl > 4: continue
        for p in clip_lines(g.simplify(4), bx):
            c = densify(shapely.get_coordinates(p)[:, :2], 20 if ('r', k) in TOLD else 125); z = coarse(c[:, 0], c[:, 1])
            if ('r', k) in PROF: s, pp, zz = PROF[('r', k)]; z = np.maximum(z, np.interp([shapely.line_locate_point(g, shapely.points(q)) for q in c], s, zz))
            ribbon(st if br else ov_, c, w + (2.5 if cl < 4 else 1.0), mat, z, min(nl, 15) | (16 if one else 0), cap=False)
    for k in rl_tree.query(bx, predicate='intersects'):
        if RAILS[k][0].length < 40 or RAILS[k][5]: continue
        for p in clip_lines(RAILS[k][0].simplify(4), bx): c = densify(shapely.get_coordinates(p)[:, :2], 125); ribbon(ov_, c, 4, MAT['rail'], coarse(c[:, 0], c[:, 1]), 0, cap=False)
    for k in rn_tree.query(bx, predicate='intersects'):
        g, kd, w = RUN[k]
        for p in clip_lines(g, bx): c = densify(shapely.get_coordinates(p)[:, :2], 125); ribbon(ov_, c, w, MAT[kd], coarse(c[:, 0], c[:, 1]), 0, cap=False)
    S_ = {**secs('b', base, x0 + 2000, n0 + 2000, True), **secs('o', ov_, x0 + 2000, n0 + 2000), **secs('s', st, x0 + 2000, n0 + 2000), **secs('w', wa, x0 + 2000, n0 + 2000, True)}
    if not S_: return None
    write(f'{OUT}/f/{tx}_{ty}.bin', {}, S_)
    return (tx, ty, base.n, ov_.n)

# ------------------------------------------------------------------ buildings, areas, trees & lights
LIMIT = box(X0, N0, X1, N1)
STY = {k: i for i, k in enumerate(['wood', 'brick', 'brownstone', 'stone', 'concrete', 'glass', 'industrial', 'civic', 'structure', 'modern'])}
# named areas, drawn by someone local in cities/<id>/areas.geojson (polygons with a "name"). Without the file the
# 2.5 km about the centre is one area named after the city, so a first bake still has a lit, built-up middle.
areas_path = os.path.join(CITY_DIR, 'areas.geojson')
HOODS, HOOD_AT = [], {}   # name and shape; and where the name stands, when the file says so ("at": [lon, lat])
if os.path.exists(areas_path):
  for f in json.load(open(areas_path, encoding='utf8'))['features']:
      g = to_local(shapely.geometry.shape(f['geometry'])); g = g if g.is_valid else g.buffer(0)
      HOODS.append((f['properties'].get('name') or '?', g))
      if f['properties'].get('at'): HOOD_AT[HOODS[-1][0]] = tuple(float(v) for v in fwd(*f['properties']['at']))
else:
    HOODS.append((CITY['name'], shapely.Point(0, 0).buffer(2500)))
HTREE = STRtree([g for _, g in HOODS])
# The places drawn in detail (detail.py): the areas bake.json "detail" names, whose open ground is paved, and the shapes of
# cities/<id>/detail.geojson, for what is no neighbourhood: a park, a creek. Those keep the ground they have. Their properties:
# "streets": true draws their streets kerb to kerb; "paths" is what their paths are made of where the map says nothing;
# "stream" is how wide, in metres, a stream is that the map gives only as a line without a width.
# "spread" names those of the areas that are laid out loosely, big shops behind their own car parks and yards between houses: there
# the open ground is what the city's zoning makes likely (bake/ground.py UNDER) before it is paved, and lamp masts stand in the car parks.
# "corridors" [[street name, metres either side, [west, south, east, north] or nothing]] draws a main road in the same way beyond the
# areas, inside a box in metres from the middle of the map; "hov" [[street name, box or nothing]] is where the kerb lane is kept
# for buses and shared cars. "plain" names those of the areas whose ground, woods and streams stay as the map has them, whatever
# bake/ground.py GROUND and bake/forest.py STANDS say: for where what they read is too old to trust.
no_ = set(BAKE.get('detail', []) + BAKE.get('roofs', []) + BAKE.get('spread', []) + BAKE.get('plain', [])) - {n for n, _ in HOODS}
if no_: sys.exit(f"bake.json \"detail\", \"roofs\", \"spread\" or \"plain\" names no area here: {sorted(no_)}")
_df = os.path.join(CITY_DIR, 'detail.geojson'); SPOTS = [(to_local(shapely.geometry.shape(f['geometry'])).buffer(0), f['properties']) for f in json.load(open(_df, encoding='utf8'))['features']] if os.path.exists(_df) else []
join_ = lambda gs: shapely.union_all(gs) if gs else None
within_ = lambda g, b: not b or box(*b).contains(g.centroid); strips_ = []
for rx, reach, *b in BAKE.get('corridors', []):
    lines = [r[0] for r in ROADS if re.search(rx, r[8] or '') and within_(r[0], b[0] if b else None)]
    if not lines: sys.exit(f'bake.json "corridors": no street here is called {rx}')
    strips_.append(shapely.union_all([g.buffer(reach) for g in lines]).buffer(20).buffer(-20))
QUARTERS = join_([g for n, g in HOODS if n in set(BAKE.get('detail', []))] + strips_); TOWN = join_([g for g in [QUARTERS] if g is not None] + [g for g, p in SPOTS if p.get('streets')]); FINE = join_([g for g in [TOWN] if g is not None] + [g for g, _ in SPOTS])
SURVEYED = detail.without(FINE, [g for n, g in HOODS if n in set(BAKE.get('plain', []))])      # where the city's closer word on the ground counts
if QUARTERS is not None and SPOTS: QUARTERS = shapely.difference(QUARTERS, join_([g for g, _ in SPOTS]))
SPREAD = join_([g for n, g in HOODS if n in set(BAKE.get('spread', []))] + strips_)
if SPREAD is not None: SPREAD = shapely.difference(SPREAD, join_([g for n, g in HOODS if n in set(BAKE.get('detail', [])) - set(BAKE.get('spread', []))] + [g for g, _ in SPOTS]) or Polygon()); shapely.prepare(SPREAD)
# areas built up enough for town streets and lamps: the city's list, or every named area
TOWNS = set(BAKE.get('dense') or [n for n, _ in HOODS])
# areas whose streets get lamps spaced along them where no map has any: bake.json "lit", or the same areas
LIT = set(BAKE['lit']) if 'lit' in BAKE else TOWNS

def parse_num(s):
    m = re.search(r'[\d.]+', str(s or ''))
    return float(m.group(0)) if m else None

# OSM buildings lookup for heights, levels, names, and building type
OB = []
for g, btype, nm, ht, lv, rs in L.get('osm_building', []):
    h = parse_num(ht)
    fl = parse_num(lv)
    if h is None and fl: h = fl * 3.2 + 1.2
    OB.append((g, g.representative_point(), btype or '', nm or '', h, fl, rs or ''))
OTREE = STRtree([x[1] for x in OB]) if OB else None

rows = con.execute(f"select height, num_floors, min_height, roof_shape, subtype, class, has_parts, name, wkb from '{GEO}/overture/building.parquet'").fetchall()
bg = shapely.from_wkb([bytes(r[8]) for r in rows]) if rows else np.array([], dtype=object)
if len(bg):
    bg = shapely.transform(bg, lambda c: np.column_stack(fwd(c[:, 0], c[:, 1])))
cent = shapely.get_coordinates(shapely.centroid(bg)) if len(bg) else np.zeros((0, 2))
bt = np.floor(cent / TILE).astype(int) if len(bg) else np.zeros((0, 2), int)
BYT = collections.defaultdict(list)
for k, (a, b) in enumerate(bt): BYT[(int(a), int(b))].append(k)
BAREA = shapely.area(bg) if len(bg) else np.zeros(0)
log('overture buildings', len(rows), 'osm buildings', len(OB), 'areas', len(HOODS))

def hood_at(x, n):
    r = HTREE.query(shapely.points(x, n), predicate='within'); return HOODS[r[0]][0] if len(r) else ''

def style(hood, h, area, cls, sub, rnd):
    if cls in ('industrial', 'warehouse', 'factory', 'hangar', 'farm_auxiliary', 'barn', 'cowshed', 'shed') or sub == 'industrial' or sub == 'agricultural': return 'industrial'
    if cls in ('church', 'cathedral', 'chapel', 'abbey', 'castle', 'civic', 'government', 'library', 'museum', 'courthouse', 'university', 'college', 'school', 'hospital', 'public', 'train_station') or sub in ('civic', 'religious', 'education', 'medical'):
        return 'stone' if cls in ('church', 'cathedral', 'chapel', 'abbey', 'castle', 'courthouse', 'museum') else ('modern' if h > 16 and rnd < .4 else 'civic')
    if h > 22: return 'modern' if rnd < .5 else ('glass' if rnd < .8 else 'stone')
    if hood in TOWNS:
        if area > 1200 and h < 13: return 'industrial' if rnd < .4 else 'modern'
        if h > 11: return 'stone' if rnd < .45 else ('brick' if rnd < .75 else 'modern')
        return 'wood' if rnd < .55 else ('stone' if rnd < .82 else 'brick')
    if area > 900 and h < 11: return 'industrial' if rnd < .7 else 'concrete'
    if h < 12 and area < 450: return 'wood' if rnd < .88 else 'stone'
    return 'stone' if rnd < .5 else ('modern' if rnd < .8 else 'brick')

# Named landmarks get their own materials (tints: 3 white steeple or tower, 9 white structure): bake.json "landmarks"
LANDMARKS = [(re.compile(p, re.I), sty, tint) for p, sty, tint in BAKE.get('landmarks', [])]
# A city may draw buildings as their OSM parts (bake.json "parts": true) and correct heights by name ("heights")
PARTS_ON = bool(BAKE.get('parts'))
HEIGHTS = [(re.compile(p, re.I), float(h)) for p, h in BAKE.get('heights', [])]
PARTS = [(g, t) for g, t in L.get('part', [])] if PARTS_ON else []
PART_PT = [g.representative_point() for g, _ in PARTS]
PART_TREE = STRtree(PART_PT) if PARTS else None
# each part belongs to one building, chosen once before the tiles are shared out: the smallest footprint holding it
OWNED = collections.defaultdict(list)
if PARTS and len(bg):
    _bt = STRtree(bg)
    for j, pt in enumerate(PART_PT):
        hits = _bt.query(pt, predicate='within')
        if len(hits): OWNED[int(min(hits, key=lambda k: BAREA[k]))].append(j)
log('building parts', len(PARTS), 'owned', sum(len(v) for v in OWNED.values()))
# Hand-built landmarks: cities/<id>/bake/landmarks.py exports MODELS, each {name, lat, lon, radius, pieces(x, n, ground)}
# returning [(vertices [x, n, z], triangles, style, tint)]. A model stands in for the buildings centred within its radius.
LM_MODELS = []
_lm = os.path.join(CITY_DIR, 'bake', 'landmarks.py')
if os.path.exists(_lm):
    import importlib.util
    _spec = importlib.util.spec_from_file_location('city_landmarks', _lm); _mod = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_mod)
    for m in _mod.MODELS: LM_MODELS.append((m, *(float(v) for v in fwd(m['lon'], m['lat']))))
GLOW = collections.defaultdict(list)      # lamps a model carries, (x, n, how high above its ground), which shine where it holds them and not over the street
for m, x, n in LM_MODELS:
    for a, b, up in m.get('lamps', []): GLOW[(int((x + a) // TILE), int((n + b) // TILE))].append((x + a, n + b, float(height(np.array([x]), np.array([n]))[0]) + up))
LM_XYR = [(x, n, m['radius'], m.get('outline')) for m, x, n in LM_MODELS]
log('landmark models', len(LM_MODELS))
def landmark(nm):
    for rx, sty, tint in LANDMARKS:
        if rx.search(nm or ''): return sty, tint
    return None

def rnd01(x, n): return (math.sin(x * 12.9898 + n * 78.233) * 43758.5453) % 1.0
class BMesh:
    def __init__(s): s.p = []; s.a = []; s.i = []; s.n = 0
    def add(s, v, base, sty, rnd, idx, top, ox, on, tint=0):
        q = np.empty((len(v), 4), 'i2'); q[:, 0] = np.clip(np.round((v[:, 0] - ox) * Q), -32767, 32767); q[:, 1] = np.clip(np.round((v[:, 2] - BASE) * Q), -32767, 32767)
        q[:, 2] = np.clip(np.round(-(v[:, 1] - on) * Q), -32767, 32767); q[:, 3] = np.clip(np.round((v[:, 2] - base) * 8), -32767, 32767)
        a = np.tile(np.array([sty, int(rnd * 255), hbyte(top - base), tint], 'u1'), (len(v), 1))
        s.p.append(q); s.a.append(a); s.i.append(np.asarray(idx, 'i8').reshape(-1) + s.n); s.n += len(v)
    def secs(s, pre=''):
        if not s.n: return {}
        i = np.concatenate(s.i).astype('u4'); i = i.astype('u2') if s.n < 65536 else i
        return {pre + 'p': np.concatenate(s.p), pre + 'a': np.concatenate(s.a), pre + 'i': i}
def obb(p):
    r = shapely.minimum_rotated_rectangle(p)
    if r.geom_type != 'Polygon': return None
    c = np.asarray(shapely.geometry.polygon.orient(r).exterior.coords)[:4, :2]; a, b = np.hypot(*(c[1] - c[0])), np.hypot(*(c[2] - c[1]))
    if a < b: c = np.roll(c, -1, axis=0); a, b = b, a
    return c, a, b, r.area
def gable(c, z0, eave, ridge, hip, below=4.0):
    m1, m2 = (c[1] + c[2]) / 2, (c[3] + c[0]) / 2; d = m2 - m1; m1, m2 = m1 + d * hip, m2 - d * hip
    V = np.array([[*q, z0 - below] for q in c] + [[*q, eave] for q in c] + [[*m1, ridge], [*m2, ridge]])
    I = []
    for k in range(4): j = (k + 1) % 4; I += [k, j, 4 + k, j, 4 + j, 4 + k]
    I += [4, 5, 8, 4, 8, 9, 6, 7, 9, 6, 9, 8, 5, 6, 8, 7, 4, 9]
    return V, np.array(I)

# Index OSM tree nodes & lamps by tile
OSM_TREES = collections.defaultdict(list)
for x, y, lt, ht in L.get('tree', []):
    h = parse_num(ht) or (7.5 + rnd01(x, y) * 6.5)
    OSM_TREES[(int(x // TILE), int(y // TILE))].append((x, y, float(np.clip(h, 3.0, 26.0)), 0))
# A city may know its street trees, kind and size (cities/<id>/bake/trees.py, TREES(geo) -> [(lon, lat, height, group)]):
# they replace OpenStreetMap's tree points within 4 m of one, and carry their group to the renderer (solids.TREE).
_tf = os.path.join(CITY_DIR, 'bake', 'trees.py')
if os.path.exists(_tf):
    import importlib.util
    from scipy.spatial import cKDTree
    _sp = importlib.util.spec_from_file_location('city_trees', _tf); _tm = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_tm)
    _st = np.array(_tm.TREES(GEO), 'f8').reshape(-1, 4)
    _sx, _sn = fwd(_st[:, 0], _st[:, 1]); _in = (_sx > X0) & (_sx < X1) & (_sn > N0) & (_sn < N1)
    _sx, _sn, _st = _sx[_in], _sn[_in], _st[_in]
    if len(_st):
        _kd = cKDTree(np.column_stack([_sx, _sn]))
        for key in list(OSM_TREES):
            lst = OSM_TREES[key]; d, _ = _kd.query(np.array([t[:2] for t in lst]), distance_upper_bound=4.0)
            OSM_TREES[key] = [t for t, dd in zip(lst, d) if not np.isfinite(dd)]
        for x, n_, (lo, la, h, g) in zip(_sx, _sn, _st): OSM_TREES[(int(x // TILE), int(n_ // TILE))].append((float(x), float(n_), float(h), int(g)))
    log('street trees', len(_st))

# Where a city knows every tree there is: bake/crowns.py, CROWNS(geo) -> [(polygon in lon/lat, [(lon, lat, height, group)])]. They
# stand beside the ones already listed, and no other wood is grown there.
KNOWN = Polygon(); CROWNED = set(); _cr = hook('crowns')
if _cr:
    from scipy.spatial import cKDTree
    _all = np.array([t[:2] for v in OSM_TREES.values() for t in v], 'f8').reshape(-1, 2); _kd = cKDTree(_all) if len(_all) else None; _walls = STRtree(bg) if len(bg) else None; _way = [i for i, r in enumerate(ROADS) if r[1] <= 7 and not r[4]]; _wt = STRtree([ROADS[i][0].buffer(ROADS[i][3] / 2 - .3) for i in _way]); kept_ = 0
    for g, ts in _cr.CROWNS(GEO):
        KNOWN = shapely.union(KNOWN, to_local(g)); _t = np.array(ts, 'f8').reshape(-1, 4); _x, _n = fwd(_t[:, 0], _t[:, 1]); ok = np.ones(len(_t), bool)
        if _kd is not None: ok &= ~np.isfinite(_kd.query(np.column_stack([_x, _n]), distance_upper_bound=4.0)[0])
        P_ = shapely.points(_x, _n)       # not in a building, on a roadway or in the water: there the map took something else for a tree
        for tree in (_walls, _wt, oc_tree, wt_tree):
            if tree is not None: ok[np.unique(tree.query(P_, predicate='intersects')[0])] = False
        for x, n_, (_, _, h, k) in zip(_x[ok], _n[ok], _t[ok]): OSM_TREES[(int(x // TILE), int(n_ // TILE))].append((float(x), float(n_), float(h), int(k))); CROWNED.add((float(x), float(n_)))
        kept_ += int(ok.sum())
    shapely.prepare(KNOWN); log('crowns', kept_)

if SHORE is not None:      # with beaches the shore is drawn to the metre: no mapped tree stands out in the water or through a roof, and none with its foot under a full lake
    _l = [(k, t) for k, v in OSM_TREES.items() for t in v]; _out = beach.astray([t[:2] for _, t in _l], [ocean_parts, wt_geo, bg]); OSM_TREES = collections.defaultdict(list)
    for (k, t), o_ in zip(_l, _out):
        if not o_: OSM_TREES[k].append(t)
    log('mapped trees in water or a building, left out', int(_out.sum())); log('trees a full lake would stand round, lifted', SHORE.rooted([t[:2] for v in OSM_TREES.values() for t in v]))

LIGHTS = collections.defaultdict(list); POSTS = []
for x, y in L.get('lamp', []):
    LIGHTS[(int(x // TILE), int(y // TILE))].append((x, y))
# A city may know its street lights (cities/<id>/bake/lamps.py, LAMPS(geo) -> [(lon, lat)] or [(lon, lat, 'davit' or 'post')]): they are drawn as they stand.
# Leave the areas they cover out of "lit", or their streets get the spaced-out lamps as well.
_lf = os.path.join(CITY_DIR, 'bake', 'lamps.py')
if os.path.exists(_lf):
    import importlib.util
    _sp = importlib.util.spec_from_file_location('city_lamps', _lf); _lm = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_lm)
    _lr = _lm.LAMPS(GEO); _la = np.array([r[:2] for r in _lr], 'f8').reshape(-1, 2); _lx, _ln = fwd(_la[:, 0], _la[:, 1])
    for x, n_, r in zip(_lx, _ln, _lr):
        if X0 < x < X1 and N0 < n_ < N1: LIGHTS[(int(x // TILE), int(n_ // TILE))].append((float(x), float(n_))); POSTS.append((float(x), float(n_), r[2] if len(r) > 2 else 'davit'))
    log('street lights', len(_la))
# Supplement lamps along lit or town-centre streets so built-up areas glow at night
for g, cl, mat, w, br, lyr, one, nl, name, link, lit in ROADS:
    if cl > 5 or link or g.length < 15: continue
    is_lit = (lit == 'yes')
    if not is_lit:
        mp = g.interpolate(0.5, normalized=True)
        h_name = hood_at(mp.x, mp.y)
        is_lit = (cl <= 5 and h_name in LIT)
    if not is_lit: continue
    step = 44.0 if cl <= 3 else 56.0
    for s in np.arange(step * 0.5, g.length, step):
        pt = g.interpolate(float(s))
        LIGHTS[(int(pt.x // TILE), int(pt.y // TILE))].append((float(pt.x), float(pt.y)))
LIGHTS = {k: np.array(v[:1200]) for k, v in LIGHTS.items()}

# Lamps beside a run lit for skiing at night, on both sides by turns
for g, c, nm, d, gl, lit in PISTES:
    if not lit or g.geom_type != 'LineString' or c == 'nordic': continue
    w = ski.width(c, d) / 2
    for i, s_ in enumerate(np.arange(20, g.length, 48.0)):
        a, b = g.interpolate(float(s_)), g.interpolate(float(s_) + 1); u = np.array([b.x - a.x, b.y - a.y]); u /= max(np.hypot(*u), 1e-6); q = np.array([a.x, a.y]) + np.array([-u[1], u[0]]) * w * (1 if i % 2 else -1)
        key = (int(q[0] // TILE), int(q[1] // TILE)); LIGHTS[key] = np.vstack([LIGHTS.get(key, np.zeros((0, 2))), q[None]])

# What grows where nobody has surveyed the trees (woods.py). A city may know its forests (cities/<id>/bake/forest.py: FOREST(geo)
# -> [(name, kind, polygons)], HIGH = (metres, kind) for the thin woods above a height, PARKS = {class of land: kind}).
CANOPY, ZONE = dict(woods.KINDS), None
def lonlat(b): w, s, e, n = b; (w, e), (s, n) = ((float(v) for v in q) for q in inv(np.array([w, e]), np.array([s, n]))); return w, s, e, n   # a box of metres in degrees
CANOPY['glade'] = woods.kind(.16, (7, 14), {'unknown': 1})
_ff = os.path.join(CITY_DIR, 'bake', 'forest.py'); HIGH = None
if os.path.exists(_ff):
    import importlib.util
    _sp = importlib.util.spec_from_file_location('city_forest', _ff); _fm = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(_fm)
    CANOPY.update(getattr(_fm, 'PARKS', {})); _z = _fm.FOREST(GEO); CANOPY.update({n: k for n, k, _ in _z}); HIGH = getattr(_fm, 'HIGH', None)
    if HIGH: CANOPY['high'] = HIGH[1]
    ZC = 50; ZONE = rasterize([(to_local(g), i + 1) for i, (_, _, gs) in enumerate(_z) for g in gs], out_shape=((TY1 - TY0 + 1) * TILE // ZC, (TX1 - TX0 + 1) * TILE // ZC), transform=Affine(ZC, 0, GX0, 0, -ZC, N_END), dtype='u1'); ZNAME = [n for n, _, _ in _z]
    log('forest zones', {n: round(float((ZONE == i + 1).mean()), 3) for i, n in enumerate(ZNAME)})
# and stands of trees the city knows better than any land cover does, in the places drawn in detail: STANDS(geo, box) -> [(name, kind, polygons)]
STANDS = []
if os.path.exists(_ff) and hasattr(_fm, 'STANDS') and FINE is not None:
    got_ = {}
    for b_ in detail.boxes(FINE):
        for n, k, gs in _fm.STANDS(GEO, lonlat(b_)): CANOPY[n] = k; got_.setdefault(n, []).extend(to_local(g) for g in gs)
    STANDS = [(n, shapely.intersection(shapely.union_all(gs), SURVEYED)) for n, gs in got_.items()]; STANDS = [(n, g) for n, g in STANDS if not g.is_empty]; log('stands', {n: round(g.area / 1e4) for n, g in STANDS}, 'hectares')
C_ORDER = list(CANOPY)
# where land cover and the map disagree, trees stand on these but not on the open kinds of land
WOODED = ('park', 'reserve', 'golf', 'residential', 'campus', 'commercial', 'industrial')

SHORE_LOW = SHORE.lower() if SHORE is not None else []
def canopy(tx, ty, solid):
    """the woods of a tile: 100 x 100 bytes, or None where nothing grows"""
    x0, n0 = tx * TILE, ty * TILE; bx = box(x0, n0, x0 + TILE, n0 + TILE); cm = woods.CELL; T_ = Affine(cm, 0, x0, 0, -cm, n0 + TILE)
    hit = [k for k in ar_tree.query(bx, predicate='intersects')]; cov = collections.defaultdict(list)
    for k in cv_tree.query(bx, predicate='intersects'): cov[COV[k][1]].append(COV[k][0])
    ras = lambda gs, t=T_, n=woods.N: rasterize([(g, 1) for g in gs], out_shape=(n, n), transform=t, dtype='u1').astype(bool) if gs else np.zeros((n, n), bool)
    M_ = {'scrub': ras(cov['scrub'])}; wood = ras(cov['wood'])
    for c in area_order:   # in the order they are painted, a later kind of land taking the place of an earlier one
        gs = [AREAS[k][0] for k in hit if AREAS[k][1] == c]
        if not gs: continue
        m = ras(gs)
        for k in M_: M_[k] &= ~m
        if c == 'wood': wood |= m
        elif c not in WOODED: wood &= ~m
        if c in CANOPY and c != 'wood': M_[c] = m
    glade = ras([PISTES[k][0].buffer(ski.width(*PISTES[k][1:4:2]) / 2) for k in ps_tree.query(bx, predicate='intersects') if PISTES[k][4]]) & wood
    if ZONE is not None:
        j, i = np.meshgrid(np.arange(woods.N), np.arange(woods.N)); cx, cn = x0 + (j + .5) * cm, n0 + TILE - (i + .5) * cm
        z = ZONE[np.clip(((N_END - cn) // ZC).astype(int), 0, ZONE.shape[0] - 1), np.clip(((cx - GX0) // ZC).astype(int), 0, ZONE.shape[1] - 1)]
        for q in np.unique(z[wood]): M_[ZNAME[q - 1] if q else 'wood'] = wood & (z == q)
        if HIGH: M_['high'] = wood & (height(cx, cn) > HIGH[0])
    else: M_['wood'] = wood
    for k, g in STANDS:          # stands of trees the city knows, tree by kind: they take the place of what the zone would grow
        if g.intersects(bx): m = ras([g]) & wood; M_[k] = M_.get(k, np.zeros_like(m)) | m
    M_['glade'] = glade
    if not any(m.any() for m in M_.values()): return None
    kill = list(solid) + ([KNOWN] if KNOWN.intersects(bx) else [])
    kill += [shapely.intersection(ocean_parts[k], bx) for k in oc_tree.query(bx, predicate='intersects')]
    kill += [wt_geo[k] for k in wt_tree.query(bx, predicate='intersects')]
    kill += [ROADS[k][0].buffer(ROADS[k][3] / 2 + 2.5) for k in rd_tree.query(bx.buffer(20), predicate='intersects') if ROADS[k][1] != 8]
    kill += [RUN[k][0].buffer(RUN[k][2] / 2 + 30) for k in rn_tree.query(bx.buffer(60), predicate='intersects')]
    kill += [RAILS[k][0].buffer(5) for k in rl_tree.query(bx.buffer(5), predicate='intersects')]
    kill += [AREAS[k][0] for k in hit if AREAS[k][1] in ('aerodrome', 'pitch', 'apron', 'beach', 'parking', *GOLF[1:])]
    kill += [r[0] if r[0].geom_type.endswith('Polygon') else r[0].buffer(ski.width(r[1], r[3]) / 2 + 2) for r in (PISTES[k] for k in ps_tree.query(bx.buffer(30), predicate='intersects')) if not r[4]]
    kill += [shapely.LineString([(q[0], q[1]) for q in l['p']]).buffer(8) for l in LIFTS]
    if SHORE is not None: kill += SHORE_LOW
    G_ = woods.grid(M_, ras([g for g in kill if not g.is_empty and g.intersects(bx)], Affine(5, 0, x0, 0, -5, n0 + TILE), 200), C_ORDER)
    return G_ if G_.any() else None

# ------------------------------------------------------------------ the neighbourhoods drawn in detail (detail.py)
# A city may know more of them than the map does: bake/buildings.py, BUILDINGS(geo, box) -> [(outline, metres or None, use)];
# bake/kerbs.py, KERBS(geo, box) -> [(line, how full of parked cars)]; bake/lots.py, LOTS(geo, roads, known) -> [outlines of car parks, local metres]; bake/ground.py, GROUND(geo, box) -> [(polygon, class of
# ground)], and UNDER(geo, box) -> the same, for what lies where the map says nothing and which is paved otherwise: all in lon/lat
# for a box (west, south, east, north).
KERB, BARE, ENDS, PAINT, PROPS, SURVEY, STREET_G, PATCHES = {}, {}, {}, collections.defaultdict(list), collections.defaultdict(list), [], None, []
MEDIAN, LOTS, COVERED, CV_TREE = [], None, [], None
def stand(kind, x, n, b, z=None): PROPS[int(x // TILE), int(n // TILE)].append((x, n, float(height(x, n)) if z is None else z, detail.prop_code(kind, b)))
def stroke(q, col=0): PAINT[int(q[:, 0].mean() // TILE), int(q[:, 1].mean() // TILE)].append((q, col))
def fine(x, n): return FINE is not None and FINE.contains(shapely.points(x, n))
# bake.json "roofs" names those of them whose buildings are shaped from a survey of the city from the air: bake/roofs.py,
# ROOFS(geo, name, area) -> {buildings: [{foot, name, use, shops (whether any trade there), high (metres or None), parts (forms.py;
# None where the survey has no such building), r}], trees: [(x, n, height, group)], yards and paved: the ground that is gardens,
# and that which is not whatever the map says, lanes: [a line along a painted bike lane]}, in local metres. Those buildings take the place of the maps' own, but for any the city has nothing for.
ROOFED, GONE_, YARDS, PAVED, LANES_ = collections.defaultdict(list), set(), None, None, []
for name_ in BAKE.get('roofs', []) if hook('roofs') else []:
    area_ = next(g for n, g in HOODS if n == name_); d_ = hook('roofs').ROOFS(GEO, name_, area_); LANES_ += d_['lanes']; YARDS, PAVED = (d_[k] if v is None else v.union(d_[k]) for k, v in (('yards', YARDS), ('paved', PAVED))); ft_ = STRtree([b['foot'] for b in d_['buildings']])
    for b in d_['buildings']: b['cls'] = ''; ROOFED[int(b['foot'].centroid.x // TILE), int(b['foot'].centroid.y // TILE)].append(b)
    for x, n, h, g in d_['trees']: OSM_TREES[int(x // TILE), int(n // TILE)].append((x, n, h, g))
    for k in np.flatnonzero(shapely.contains_xy(area_, cent[:, 0], cent[:, 1])) if len(bg) else []:
        hit = ft_.query(bg[k], predicate='intersects'); over = [bg[k].intersection(d_['buildings'][j]['foot']).area for j in hit]
        if sum(over) < .1 * BAREA[k]: continue
        GONE_.add(int(k)); b = d_['buildings'][hit[int(np.argmax(over))]]; b['name'] = b['name'] or rows[k][7] or ''; b['cls'] = b['cls'] or rows[k][5] or ''   # what the maps call it, and the height of one nobody has measured
        if b['high'] is None and rows[k][0]: b['high'] = float(rows[k][0])
if GONE_: BYT = collections.defaultdict(list, {t: [k for k in ks if k not in GONE_] for t, ks in BYT.items()})
if FINE is not None:
    shapely.prepare(FINE); near_ = FINE.buffer(40); town_ = TOWN.buffer(40) if TOWN is not None else Polygon(); shapely.prepare(town_)
    def ask(name, call, where):
        """what the city knows of a place, box by box, each thing once, in local metres"""
        h = hook(name); got = {}
        for b in detail.boxes(where) if h and hasattr(h, call) and not where.is_empty else []:
            for g, *more in getattr(h, call)(GEO, lonlat(b)): got.setdefault(g.wkb, (to_local(g), *more))
        return list(got.values())
    SURVEY = ask('buildings', 'BUILDINGS', near_); kerbs_ = ask('kerbs', 'KERBS', town_)
    if SPREAD is not None: COVERED = [(p, c) for g, c in ask('ground', 'UNDER', SPREAD) if c in MAT for p in polys(shapely.intersection(g if g.is_valid else g.buffer(0), SPREAD))]; CV_TREE = STRtree([g for g, _ in COVERED]) if COVERED else None
    # the ground the city has mapped more closely than anyone else
    more_ = [(q, c) for g, c in ask('ground', 'GROUND', near_) for q in polys(shapely.intersection(g if g.is_valid else g.buffer(0), SURVEYED))] + [(q, 'wood') for _, g in STANDS for q in polys(g)]
    if more_: AREAS = sorted(AREAS[:len(AREAS) - len(LAID)] + [(p, c) for p, c in more_ if p.area > 20], key=in_order) + LAID; ar_tree = STRtree([a[0] for a in AREAS]); AREA_INFO = info_of(AREAS)
    # creeks: the ones mapped as water run just below their banks, and the ones mapped as a line are given their width
    W_ITEMS = [(p, 'creek', t, n, r) if r and p.intersects(SURVEYED) else (p, l, t, n, r) for p, l, t, n, r in W_ITEMS]; wide_as = lambda g: next((float(p['stream']) for s, p in SPOTS if p.get('stream') and s.intersects(g)), None); brooks = 0
    for g, c, n, tn, *w in L.get('waterway', []):
        if tn or c == 'river' or not g.intersects(SURVEYED): continue
        w = parse_num(w[0] if w else '') or wide_as(g) or (3.0 if c == 'stream' else 2.0); q = shapely.intersection(g, SURVEYED).buffer(w / 2, cap_style='flat'); near_w = [wt_geo[k] for k in wt_tree.query(q, predicate='intersects')]
        for p in polys(q.difference(shapely.union_all(near_w)) if near_w else q): W_ITEMS.append((p, 'brook', False, n, True)); brooks += 1
    wt_geo = [w[0] for w in W_ITEMS]; wt_tree = STRtree(wt_geo)
    walls_ = [bg[k] for k in STRtree(bg).query(near_, predicate='intersects') if BAREA[k] > 30 and int(k) not in GONE_] + [b['foot'] for v in ROOFED.values() for b in v if b['foot'].area > 30]; wl_tree = STRtree(walls_)
    PATHS_ = [(re.compile(p, re.I), float(w)) for p, w in BAKE.get('paths', [])]; footbridges = 0
    for i in rd_tree.query(FINE, predicate='intersects'):          # paths at a path's width: the map says how wide hardly any of them are
        r = ROADS[i]
        if r[1] != 8: continue
        w = next((w for rx, w in PATHS_ if rx.search(r[8] or '')), 3.0 if r[2] == MAT['cycleway'] else 2.4); made = next((p['paths'] for s, p in SPOTS if p.get('paths') and r[2] == MAT['footpath'] and s.intersects(r[0].interpolate(.5, normalized=True))), None)
        ROADS[i] = (*r[:2], MAT[made] if made else r[2], w, *r[4:])
        if r[4] and ('r', i) in PROF:                              # a footbridge has railings
            s_, _, z_ = PROF['r', i]; footbridges += 1
            for x, n, b, s in detail.railings(r[0], w / 2 + .25): stand('railing', x, n, b, float(np.interp(s, s_, z_)))
    drive = [int(i) for i in rd_tree.query(town_, predicate='intersects') if ROADS[i][1] <= 5 and not ROADS[i][4] and ROADS[i][0].length > 1]
    kerbed = [i for i in drive if ROADS[i][1] >= 1 and not ROADS[i][9]]
    for i in kerbed:
        r = ROADS[i]
        if r[1] == 1: ROADS[i] = (*r[:3], detail.carriageway(r[7]), *r[4:])
    KERB = dict(zip(kerbed, detail.kerb_widths([(ROADS[i][0], ROADS[i][1], ROADS[i][3], ROADS[i][8], not ROADS[i][6]) for i in kerbed], [g for g, _ in kerbs_], walls_, [shapely.points(t[0], t[1]) for v in OSM_TREES.values() for t in v if len(t) > 3 and near_.contains(shapely.points(t[0], t[1]))])))
    half_ = lambda i: KERB[i][0] if i in KERB else ROADS[i][3] / 2
    dr_tree = STRtree([ROADS[i][0] for i in drive]); way = lambda p, r=30.0: next(iter(drive[k] for k in dr_tree.query_nearest(p, max_distance=r)), None)
    STREET_G = shapely.union_all([ROADS[i][0].buffer(sum(KERB[i]) + 1.2, cap_style='flat') for i in kerbed]); shapely.prepare(STREET_G)
    # the ground between the halves of a divided road, and the diamonds in a lane kept for buses and shared cars
    pairs_ = collections.defaultdict(list)
    for i in kerbed:
        if ROADS[i][6] and ROADS[i][1] <= 3: pairs_[ROADS[i][8]].append(i)
    way_ = shapely.union_all([ROADS[i][0].buffer(half_(i), cap_style='flat') for i in drive])
    for ks in pairs_.values(): MEDIAN += detail.medians([(ROADS[i][0], KERB[i][0]) for i in ks], way_)
    MD_TREE = STRtree([g for g, _ in MEDIAN]) if MEDIAN else None
    # a crown seen from above may hang over a street whose kerbs are known only now: its trunk stands behind the kerb
    shapely.prepare(way_); moved_ = 0; off_ = lambda p: not way_.contains(p) and not (len(bg) and len(_walls.query(p, predicate='intersects')))
    for key in {(int(x // TILE), int(n // TILE)) for x, n in CROWNED}:
        lst = []
        for t in OSM_TREES[key]:
            p = shapely.points(t[0], t[1])
            if (t[0], t[1]) in CROWNED and way_.contains(p) and not any(g.contains(p) for g, _ in MEDIAN):
                i = way(p); q = detail.behind_kerb((t[0], t[1]), ROADS[i][0], half_(i), off_); moved_ += 1
                if q is None: continue
                t = (*q, *t[2:])
            lst.append(t)
        OSM_TREES[key] = lst
    if moved_: log('trees moved off the roadway', moved_)
    for rx, *b in BAKE.get('hov', []):
        for i in kerbed:
            if ROADS[i][6] and re.search(rx, ROADS[i][8] or '') and within_(ROADS[i][0], b[0] if b else None):
                for q in detail.diamonds(ROADS[i][0], ROADS[i][7]): stroke(q)
    things = collections.defaultdict(list)
    for x, y, kind, tag in L.get('street', []):
        if (near_ if kind in detail.PROP and kind != 'signal' else town_).contains(shapely.points(x, y)): things[kind].append((x, y, tag))
    # crossings, and the bar traffic waits behind where a signal or a sign stops it
    JN = [(x, n, [(drive[k], e) for k, e in ends]) for x, n, ends in detail.junctions([(ROADS[i][0],) for i in drive])]; jt = STRtree([shapely.points(x, n) for x, n, _ in JN]) if JN else None; walks = []
    jn = lambda p, r: next(iter(int(k) for k in jt.query_nearest(p, max_distance=r)), None) if jt is not None else None
    BARE.update(zip(drive, detail.bare([(ROADS[i][0], half_(i)) for i in drive])))      # how far in from each end of a street the other one's roadway reaches
    circles = detail.roundabouts([ROADS[i][0] for i in drive]); ring_ = shapely.union_all([c.exterior for c in circles]) if circles else None
    if ring_ is not None:    # a roundabout goes one way, whatever the map says of its pieces, and has no lines round it
        for i in drive:
            if ring_.distance(ROADS[i][0].interpolate(.5, normalized=True)) < .05: BARE[i] = (ROADS[i][0].length, 0.0)
    signalled = {jn(shapely.points(x, y), 32.0) for x, y, _ in things['signal']} - {None}
    cr = []
    for x, y, tag in things['crossing']:
        p = shapely.points(x, y); i = way(p, 2.5)
        how = detail.marks(tag) or ('lines' if tag.strip('/') == '' and jn(p, 32.0) in signalled else '')      # at a signal a crossing is painted, whether or not the map says how
        if i is not None and FINE.contains(p) and how: cr.append((np.array([x, y]), detail.tangent(ROADS[i][0], ROADS[i][0].project(p)), half_(i), how, i, tag))
    for (p, _, _, k, i, tag), (c, u, h_) in zip(cr, detail.paired([q[:3] for q in cr])):
        for q in detail.crossing(c, u, h_, k): stroke(q)
        walks.append(Polygon(detail.quad(c, u, np.array([-u[1], u[0]]), 5.0, h_))); j = jn(shapely.points(*p), 32.0)
        if j is not None and math.hypot(*(np.array(JN[j][:2]) - p)) > 3 and (ring_ is None or ring_.distance(shapely.points(*p)) > 20) and (j in signalled or tag.startswith('traffic_signals') or any(math.hypot(a - p[0], b - p[1]) < 12 for a, b, _ in things['stop'])): stroke(detail.stop_bar(c, u, h_, JN[j][:2], not ROADS[i][6]))
    walk_ = shapely.union_all(walks) if walks else Polygon()
    for x, y, _ in things['stop']:
        p = shapely.points(x, y); i, j = way(p, 2.5), jn(p, 32.0)
        if i is None or j is None or walk_.intersects(p.buffer(6)): continue
        g = ROADS[i][0]; u = detail.tangent(g, g.project(p)); d = u if np.dot(u, np.array(JN[j][:2]) - (x, y)) > 0 else -u; stroke(detail.stop_bar(np.array([x, y]) + d * 2.9, u, half_(i), JN[j][:2], not ROADS[i][6]))
    road_ = way_; shapely.prepare(road_)
    posts = []
    for j in sorted(signalled):          # the signals face each street that leads in, from the far corner on its right
        x, n, ends = JN[j]; c = np.array([x, n]); inn = []
        for i, e in ends:
            g = ROADS[i][0]
            if g.length < 14 or ROADS[i][6] and e == 0: continue
            a = np.array(g.interpolate(min(10.0, g.length)).coords[0] if e == 0 else g.interpolate(max(0.0, g.length - 10)).coords[0]); inn.append((detail.unit(c - a), half_(i)))
        for d, h_ in inn:
            across = max([w for o, w in inn if abs(np.dot(o, d)) < .7], default=6.0); out = detail.unit(d + np.array([d[1], -d[0]])); q = c + d * (across + 1.6) + np.array([d[1], -d[0]]) * (h_ + .7)
            q = next((q + out * s for s in np.arange(0, 10, .8) if not road_.intersects(shapely.points(*(q + out * s)).buffer(.4))), None)      # on the corner, never on the roadway of a wide junction
            if q is None or any(math.hypot(*(q - o)) < 9 and np.dot(d, e) > .8 for o, e in posts): continue
            posts.append((q, d))
            if FINE.contains(shapely.points(*q)): stand('signal', *q, math.atan2(-d[1], -d[0]))
    # parked cars: lots, then kerbs
    sv = [ROADS[i][0] for i in rd_tree.query(near_, predicate='intersects') if ROADS[i][1] == 6]; sv_tree = STRtree(sv) if sv else None; trees_ = [t for k, v in OSM_TREES.items() for t in v if near_.contains(shapely.points(t[0], t[1]))]; tt = STRtree([shapely.points(t[0], t[1]) for t in trees_]) if trees_ else None
    cars = 0; hl = hook('lots'); lots_ = L.get('lot', []) + ([(g, 'surface') for g in hl.LOTS(GEO, L['road'], L.get('lot', []))] if hl else [])      # and the car parks nobody has mapped
    for g, kind in lots_:
        if not g.intersects(FINE) or kind in ('multi-storey', 'underground', 'rooftop') or g.area < 25: continue
        for p in polys(g):
            ss = detail.stalls(p, [sv[k] for k in sv_tree.query(p, predicate='intersects')] if sv_tree is not None else [], [walls_[k] for k in wl_tree.query(p, predicate='intersects')] + ([shapely.intersection(road_, p.envelope)] if kind == 'surface' else []), [trees_[k][:2] for k in tt.query(p, predicate='contains')] if tt is not None else [])
            for q in detail.stall_lines(ss): stroke(q)
            for x, n, b in detail.lot_lamps(ss) if kind == 'surface' and SPREAD is not None and p.intersects(SPREAD) else []:
                stand('lotlamp', x, n, b); t_ = int(x // TILE), int(n // TILE); LIGHTS[t_] = np.vstack([LIGHTS.get(t_, np.zeros((0, 2))), [[x, n]]])
            for x, n, b in detail.parked(ss, .62): stand('car', x, n, b); cars += 1
    games = [c for c in L.get('court', []) if c[0].intersects(FINE)]
    LIVE = shapely.union_all([a[0] for a in L['area'] if a[2] in BAKE.get('live_games', [])])      # parks whose fields the page draws itself, over the tiles
    for g, sport in games:
        if sport not in ('allotments', 'dog_park') and LIVE.contains(g.centroid): continue
        if g.intersects(FINE):
            for q in detail.court(g, sport): stroke(q)
            if sport in detail.BALL and detail.wedge(g): PATCHES.append((detail.diamond(g)[0], 'infield'))
            room = lambda x, n: not any(True for k in wl_tree.query(shapely.points(x, n).buffer(4), predicate='intersects')) and not any(o is not g and o.distance(shapely.points(x, n)) < 3 for o, _ in games)
            for q in detail.kit(g, sport, room): stand(*q)
    no_ = shapely.union_all([walk_] + [g.buffer(2.6, cap_style='flat') for g in sv])
    for g, full in kerbs_:
        if full <= 0 or not g.intersects(FINE): continue
        i = way(g.interpolate(.5, normalized=True), 14.0)
        if i is None: continue
        for x, n, b in detail.along_kerb(g, full, ROADS[i][0], half_(i), no_): stand('car', x, n, b); cars += 1
    # bike lanes: along the kerb, or outside the cars parked at it
    full_ = [g for g, full in kerbs_ if full > 0]; fk_ = STRtree(full_) if full_ else None
    for g in LANES_:
        i = way(g.interpolate(.5, normalized=True), 14.0)
        if i is not None:
            for q in detail.bike_lane(g, ROADS[i][0], half_(i), lambda p: fk_ is not None and len(fk_.query(p.buffer(5), predicate='intersects')) > 0, [(x, n) for x, n, _ in JN]): stroke(q)
    LOTS = [g for g, kind in L.get('lot', []) if kind == 'surface' and g.area > 400 and SPREAD is not None and g.intersects(SPREAD)]; LOTS = shapely.union_all(LOTS).buffer(4).buffer(-3) if LOTS else None
    if LOTS is not None: shapely.prepare(LOTS)
    # boats, lamps, benches
    docks = [p for g, _, _ in L['pier'] if g.distance(FINE) < 420 for p in polys(g)]; boats = detail.berths(docks, shapely.intersection(big_ocean, FINE.buffer(700))) if docks and not big_ocean.is_empty else []
    for x, n, b in boats: stand('yacht' if detail.chance(x, n, 4) < .27 else 'launch', x, n, b, float(lake_at(x, n)) if LAKE_LEVEL is not None else 0.4)
    seen = set()
    for x, n, kind in POSTS:
        if (round(x), round(n)) in seen or not near_.contains(shapely.points(x, n)): continue
        seen.add((round(x), round(n))); i = way(shapely.points(x, n))
        if kind == 'mast':                                         # floodlights look at their field
            if LIVE.contains(shapely.points(x, n)): continue
            g = min((g for g, s in games), key=lambda g: g.distance(shapely.points(x, n)), default=None)
            if g is not None: stand(kind, x, n, math.atan2(g.centroid.y - n, g.centroid.x - x)); continue
        q = ROADS[i][0].interpolate(ROADS[i][0].project(shapely.points(x, n))) if i is not None else None; stand(kind, x, n, math.atan2(q.y - n, q.x - x) if q is not None else 0.0)
    foot = [ROADS[i][0] for i in rd_tree.query(near_, predicate='intersects') if ROADS[i][1] == 8]; ft = STRtree(foot) if foot else None
    for kind in ('bench', 'shelter', 'table', 'board'):
        for x, n, _ in things[kind]:
            p = shapely.points(x, n); k = next(iter(ft.query_nearest(p, max_distance=25.0)), None) if ft is not None else None; b = 0.0
            if k is not None: q = foot[k].interpolate(foot[k].project(p)); u = detail.tangent(foot[k], foot[k].project(p)); b = math.atan2(q.y - n, q.x - x) if p.distance(q) > .7 else math.atan2(u[0], -u[1])
            stand(kind, x, n, b)
    log('detail', BAKE.get('detail', []) + [p.get('name') for _, p in SPOTS], 'brooks', brooks, 'footbridges', footbridges, 'fields', len(games), 'ground', len(more_), 'streets', len(KERB), 'surveyed buildings', len(SURVEY), 'paint', sum(map(len, PAINT.values())), 'cars', cars, 'boats', len(boats), 'things', collections.Counter(list(detail.PROP)[p[3] // 512] for v in PROPS.values() for p in v))
SV_TREE = STRtree([s[0] for s in SURVEY]) if SURVEY else None
# everywhere else a street's lines stop short of the streets it meets as well: how far in from each of its ends. One without lines counts too: its ends lie under those of a wider street, and not over them
_ways = [i for i, r in enumerate(ROADS) if r[1] <= 5]
for i, ab in zip(_ways, detail.bare([(ROADS[i][0], KERB[i][0] if i in KERB else ROADS[i][3] / 2) for i in _ways])):
    if any(ab) and i not in BARE and not ROADS[i][4]: ENDS[i] = ab
log('streets with bare ends', len(ENDS), 'and in detail', len(BARE))

def surveyed(g):
    """(height, use) of the city's own outline of a building: the one that shares most of its ground, or (None, None)"""
    best, got = .6, (None, None)
    for k in (SV_TREE.query(g, predicate='intersects') if SV_TREE is not None else []):
        o, h, u = SURVEY[k]; a = o.intersection(g).area; iou = a / max(o.area + g.area - a, 1e-6)
        if iou > best: best, got = iou, (h, u)
    if got == (None, None) and SV_TREE is not None:   # what the lot is zoned for still says something of a building put up since
        k = SV_TREE.query_nearest(g.centroid, max_distance=60.0); got = (None, SURVEY[k[0]][2]) if len(k) else got
    return got

def building_tile(tx, ty):
    x0, n0 = tx * TILE, ty * TILE; ox, on = x0 + 500, n0 + 500; bx = box(x0, n0, x0 + TILE, n0 + TILE)
    B, M = BMesh(), BMesh(); names = {}; info = []; tall = []
    bld_geoms = []
    def emit_mid(foot, z0, top, sty, r, tint=0):
        o = obb(foot)
        if o is None: return
        c, a, b, ar = o
        if foot.area / max(ar, 1) > 0.72 or foot.area < 350: v, i = extrude(Polygon(c), z0, top, 3)
        else:
            s = foot.simplify(2.5)
            if not s.is_valid or s.geom_type != 'Polygon': s = Polygon(c)
            v, i = extrude(Polygon(s.exterior), z0, top, 3)
        M.add(v, z0, sty, r, i, top, ox, on, tint); tall.append((v, z0, sty, r, i, top, foot.area, tint))
    def rec(x_0, n_0, x_1, n_1, z0, top, name):
        k = 0
        if name: k = names.setdefault(name, len(names) + 1)
        info.append([round((x_0 - ox) * 4), round((n_0 - on) * 4), round((x_1 - ox) * 4), round((n_1 - on) * 4), round(z0 * 4), round(top * 4), k])

    def flat(pp, z0, zb, zt, sty, tint, shops=False, homes=False, store=False):
        """a flat-roofed building or tower in a detailed neighbourhood: its parapet, what is on its roof, balconies and awnings"""
        rim = .9 if zt - z0 > 7 else .5; v, t = detail.crown(pp, zb, zt, rim); B.add(v, z0, sty, r, t, zt, ox, on, tint)
        for v, t, c in detail.plant(pp, zt - rim) if store and pp.area > 1200 else detail.rooftop(pp, zt - rim, zt - z0): B.add(v, z0, sty if c is None else STY['structure'], r, t, zt, ox, on, tint if c is None else c)
        for v, t, c in detail.store(pp, z0, zt - z0, LOTS) if store else []:
            sty_, tint_ = {'shops': (STY['modern'], TINT['shops']), 'dark': (STY['glass'], TINT['darkglass'])}.get(c) or (STY['structure'], c); B.add(v, z0, sty_, r, t, float(v[:, 2].max()) + (.6 if c == 'shops' else 0), ox, on, tint_)
        more = (detail.balconies(pp, z0, zt - z0, first=1 if zb - z0 < 1 else int((zb - z0) // 3.1) + 1) if homes else []) + (detail.awnings(pp, z0, STREET_G) if shops else [])
        for v, t, c in more: B.add(v, z0, STY['structure'], r, t, zt, ox, on, c)

    ks = BYT.get((tx, ty), [])
    for k in ks:
        hgt, fl, minh, rs, sub, cls, parts, name, _ = rows[k]; g = bg[k]; x, n = cent[k]
        if BAREA[k] < 12: continue
        kept, kept_h = False, None
        for mi, mdl in enumerate(LM_XYR):      # a hand-built model stands here: keep only what of the building it does not cover
            if replaces([mdl], x, n):
                g = residual(g, mdl); kept = True; kept_h = LM_MODELS[mi][0].get('rest_height')
                break
        if kept and g is None: bld_geoms.append(bg[k]); continue      # no wild tree grows up through a model either
        bld_geoms.append(g)
        osm_h, osm_fl, osm_nm, osm_ty = None, None, '', ''
        if OTREE is not None:
            hits = OTREE.query(g, predicate='intersects')
            for j in hits:
                _, _, bt_, nm_, h_, fl_, _ = OB[j]
                if nm_ and not osm_nm: osm_nm = nm_
                if bt_ and bt_ != 'yes' and not osm_ty: osm_ty = bt_
                if h_ and (osm_h is None or h_ > osm_h): osm_h = h_
                if fl_ and (osm_fl is None or fl_ > osm_fl): osm_fl = fl_
        nm = name or osm_nm or ''
        bcls = cls or osm_ty or ''
        h = float(hgt) if (hgt and hgt > 2) else osm_h
        floors = fl or osm_fl
        if h is None and floors: h = float(floors) * 3.2 + 1.2
        for rx, hv in HEIGHTS:
            if nm and rx.search(nm): h = hv; break
        if kept_h: h = float(kept_h)
        h_known = h
        hood = hood_at(x, n)
        if h is None:
            if re.search(r'windmill|lighthouse', nm, re.I): h = 21.0
            elif re.search(r'cathedral|church|abbey', nm + ' ' + bcls, re.I): h = 19.0
            elif re.search(r'castle', nm + ' ' + bcls, re.I): h = 16.0
            elif bcls in ('hospital', 'university', 'college', 'hotel'): h = 14.0
            elif bcls in ('industrial', 'warehouse', 'retail', 'supermarket', 'commercial'): h = 7.5 if BAREA[k] < 1200 else 9.5
            elif hood in TOWNS and BAREA[k] > 260: h = 9.8
            elif BAREA[k] < 45: h = 3.4
            elif BAREA[k] < 240: h = 6.8 + rnd01(x, n) * 2.2
            else: h = 8.0
        near = fine(x, n); use = None
        if near and not kept_h:
            sh, use = surveyed(g)
            if sh and not any(nm and rx.search(nm) for rx, _ in HEIGHTS) and not (floors and not 2.2 < sh / float(floors) < 8): h = h_known = sh
        h = float(np.clip(h, 2.6, 700)); r = rnd01(x, n)
        lm = landmark(nm)
        if PART_TREE is not None:
            mine = OWNED.get(k, []) if not kept else []
            lv = [(PARTS[j][0], *(part_levels(PARTS[j][1]) or (0.0, None))) for j in mine]
            if mine and parts_usable(lv, h_known) and parts_cover(g, [PARTS[j][0] for j in mine]):
                c = shapely.get_coordinates(g); z0 = float(height(c[:, 0], c[:, 1]).min())
                sty_b, tint_b = lm if lm else (style(hood, h, BAREA[k], bcls, sub or '', r), 0)
                for j, (pg, b0, t0) in zip(mine, lv):
                    tg = PARTS[j][1]; sty_n, tint = part_material(tg) or (sty_b, tint_b); rs_ = tg.get('roof:shape', 'flat')
                    for pp in polys(pg):
                        v, t = part_solid(pp, z0 + b0, z0 + t0, rs_, parse_num(tg.get('roof:height')), floor=b0 > 1)
                        B.add(v, z0, STY[sty_n], r, t, z0 + t0, ox, on, tint)
                        emit_mid(pp, z0 + b0, z0 + t0, STY[sty_n], r, tint)
                rec(*g.bounds, z0, z0 + max(t0 for _, _, t0 in lv), nm)
                continue
            up = [(pg, b0, t0) for pg, b0, t0 in lv if t0] if BAKE.get('podiums') else []
            if up:   # towers mapped on a building they do not cover: it is their podium, and its height, where that is as great as theirs, was theirs
                peak = max(t0 for _, _, t0 in up); c = shapely.get_coordinates(g); z0 = float(height(c[:, 0], c[:, 1]).min())
                h = h_known if h_known and h_known < .5 * peak else 13.6
                for pg, b0, t0 in up:
                    s_, _, homes = detail.look(use, t0, pg.area, bcls, r); sty_n, tint = lm or (s_, 0)
                    for pp in polys(pg):
                        if near: flat(pp, z0, z0, z0 + t0, STY[sty_n], tint, homes=homes)
                        else: v, t = extrude(pp, z0, z0 + t0); B.add(v, z0, STY[sty_n], r, t, z0 + t0, ox, on, tint)
                        emit_mid(pp, z0, z0 + t0, STY[sty_n], r, tint); rec(*pp.bounds, z0, z0 + t0, nm)
        for p in polys(g):
            c = shapely.get_coordinates(p); z0 = float(height(c[:, 0], c[:, 1]).min()); area = p.area
            sty_name, tint = lm if lm else (style(hood, h, area, bcls, sub or '', r), 0); shops = homes = big = False
            if near:
                s_, shops, homes = detail.look(use, h, area, bcls, r)
                big = (shops or sty_name in ('industrial', 'modern') and use == 'shop') and detail.is_store(p, h, LOTS, STREET_G)
                if big: s_, shops = 'concrete', False
                if not lm: sty_name, tint = s_, TINT['store'] if big else TINT['shops'] if shops else 0
            sty = STY[sty_name]; o = obb(p)
            if o is None: continue
            rec(*p.bounds, z0, z0 + h, nm)
            pitched = (sty in (0, 1, 3) and area < 500 and o[3] and area / o[3] > 0.58 and 4.0 < h < 14.5 and o[2] > 3.8 and tint == 0)
            if pitched:
                rise = min(o[2] * .38, h * .38, 3.6) * (0.65 + r * .35); rise = min(rise, max(1.0, h - 2.6)); hip = 0.0 if r < .65 else min(.28, o[2] / o[1] * .38)
                ps = p.simplify(0.6)
                if area / o[3] > 0.82: v, t = gable(o[0], z0, z0 + h - rise, z0 + h, hip)
                else:
                    v, t = extrude(ps if ps.geom_type == 'Polygon' and ps.is_valid else p, z0, z0 + h - rise); v1, t1 = gable(o[0] * .86 + o[0].mean(0) * .14, z0, z0 + h - rise - .1, z0 + h, hip, 0); t = np.concatenate([t, t1 + len(v)]); v = np.concatenate([v, v1])
                B.add(v, z0, sty, r, t, z0 + h, ox, on, tint)
            else:
                ps = p.simplify(0.35)
                if ps.geom_type != 'Polygon' or not ps.is_valid: ps = p
                if near and area > 45: flat(ps, z0, z0, z0 + h, sty, tint, shops, homes, big); emit_mid(p, z0, z0 + h, sty, r, tint); continue
                v, t = extrude(ps, z0, z0 + h); B.add(v, z0, sty, r, t, z0 + h, ox, on, tint)
            emit_mid(p, z0, z0 + (h if sty else h * .9), sty, r, tint)

    for b in ROOFED.get((tx, ty), []):        # shaped from a survey (forms.py): each roof as it stands, and what stands on it
        g, r, parts = b['foot'], b['r'], b['parts']; c = shapely.get_coordinates(g); z0 = float(height(c[:, 0], c[:, 1]).min()); bld_geoms.append(g); lm = landmark(b['name'])
        high = max(p[4] for p in parts) if parts else b['high'] or (3.4 if g.area < 45 else 6.8 + r * 2.2 if g.area < 240 else 9.8); sty_n, shops, homes = detail.look(b['use'], high, g.area, b['cls'], r); shops = b['shops'] and high < 60
        if g.area < 300 and high < 10 and any(p[0] not in ('flat', 'unit') for p in parts or []): sty_n = 'wood'                # a house, whatever is sold in it
        sty, tint = (STY[lm[0]], lm[1]) if lm else (STY[sty_n], TINT['shops'] if shops else 0); rec(*g.bounds, z0, z0 + high, b['name'])
        if not parts and (g.area > 260 or high > 11): flat(g, z0, z0, z0 + high, sty, tint, shops, homes); emit_mid(g, z0, z0 + high, sty, r, tint); continue
        for part in parts or [('tent', g, 0.0, high * .72, high)]:
            kind, s, foot, eave, ridge = part; up = foot > 1; s_ = s if isinstance(s, Polygon) else Polygon(s)
            blank = kind == 'unit' or kind == 'flat' and foot > 3 and eave - foot < 5 and s_.area < 140                          # a machine, a lift, a stair: no windows
            rim = 0.0 if blank or kind != 'flat' or sty == STY['wood'] or s_.area < 45 else .9 if eave > 7 else .5
            v, t = detail.crown(s, z0 + foot, z0 + eave + rim, rim) if rim else forms.solid(part, z0); B.add(v, z0, STY['structure'] if blank else sty, r, t, z0 + ridge + rim, ox, on, (detail.GREY if kind == 'unit' else detail.PALE) if blank else tint)
            more = (detail.balconies(s, z0, eave, first=int(foot // 3.1) + 1) if homes and rim else []) + (detail.awnings(s_, z0, STREET_G) if shops and not up and eave > 3.6 else [])
            for v, t, c in more: B.add(v, z0, STY['structure'], r, t, z0 + ridge, ox, on, c)
            if kind != 'unit': emit_mid(s_, z0 + (foot if up else 0), z0 + (eave + ridge) / 2, sty, r, tint)

    for m, mx, mn in LM_MODELS:
        spread = m.get('spread')      # a model too long for one tile: each has the parts whose middle is in it
        if not spread and (int(mx // TILE), int(mn // TILE)) != (tx, ty) or spread and not bx.intersects(box(mx - spread, mn - spread, mx + spread, mn + spread)): continue
        here = lambda x, n: not spread or (int(x // TILE), int(n // TILE)) == (tx, ty)
        ground = float(height(np.array([mx]), np.array([mn]))[0]); top_all = ground
        made = [(np.asarray(v, float), t, sty_n, tint) for v, t, sty_n, tint in (m['pieces'](mx, mn, ground, height) if m.get('land') else m['pieces'](mx, mn, ground))]; seen_far = m['radius'] > 20 or max(float(v[:, 2].max()) for v, _, _, _ in made) - ground > 14     # a statue is not drawn from across the valley
        made = [q for q in made if here((q[0][:, 0].min() + q[0][:, 0].max()) / 2, (q[0][:, 1].min() + q[0][:, 1].max()) / 2)]
        for v, t, sty_n, tint in made:
            base, top = float(v[:, 2].min()), float(v[:, 2].max()); top_all = max(top_all, top)
            for MM in (B, M): MM.add(v, base, STY[sty_n], 0.5, t, top, ox, on, tint)
            if seen_far: tall.append((v, base, STY[sty_n], 0.5, t, top, 1e6, tint))
        for b_ in m.get('boxes') or [(-m['radius'], -m['radius'], m['radius'], m['radius'])]:
            if here(mx + (b_[0] + b_[2]) / 2, mn + (b_[1] + b_[3]) / 2): rec(mx + b_[0], mn + b_[1], mx + b_[2], mn + b_[3], ground, top_all, m['name'])      # a long one has several
    out = None
    if B.n:
        nl = [''] * (len(names) + 1)
        for k, v in names.items(): nl[v] = k
        write(f'{OUT}/b/{tx}_{ty}.bin', {'names': nl}, {**B.secs(), 'info': np.clip(np.array(info), -32767, 32767).astype('i2')})
        if M.n: write(f'{OUT}/m/{tx}_{ty}.bin', {}, M.secs())
        out = (tx, ty, B.n, M.n)

    # ---- trees: the ones somebody has mapped, and what grows where nobody has
    pts_list = []
    for px, py, ph, pg in OSM_TREES.get((tx, ty), []):
        if any(clears(m, px - mx, py - mn) for m, mx, mn in LM_MODELS): continue      # no tree grows through a hand-built model
        pts_list.append((px - x0, py - n0, ph, pg))
    cg = canopy(tx, ty, bld_geoms)
    pts = np.array(pts_list, 'f4') if pts_list else np.zeros((0, 4), 'f4')
    tr = np.zeros((len(pts), 4), 'i2')
    if len(pts):
        z = height(pts[:, 0] + x0, pts[:, 1] + n0)
        tr[:, 0] = np.clip(np.round((pts[:, 0] - 500) * Q), -32767, 32767)
        tr[:, 1] = np.clip(np.round((z - BASE) * Q), -32767, 32767)
        tr[:, 2] = np.clip(np.round(-(pts[:, 1] - 500) * Q), -32767, 32767)
        tr[:, 3] = pts[:, 3].astype('i4') * 1000 + np.clip(np.round(pts[:, 2] * 10), 20, 350)   # solids.tree_code
        tr = tr[np.random.default_rng((tx + 100) * 1000 + ty + 100).permutation(len(tr))]
    li = LIGHTS.get((tx, ty)); la = np.zeros((0, 4), 'i2')
    if li is not None and len(li):
        z = height(li[:, 0], li[:, 1]); la = np.zeros((len(li), 4), 'i2')
        la[:, 0] = np.clip(np.round((li[:, 0] - ox) * Q), -32767, 32767)
        la[:, 1] = np.clip(np.round((z - BASE) * Q), -32767, 32767)
        la[:, 2] = np.clip(np.round(-(li[:, 1] - on) * Q), -32767, 32767)
    if (tx, ty) in GLOW: gl = np.array(GLOW[tx, ty]); la = np.vstack([la, np.clip(np.round(np.column_stack([gl[:, 0] - ox, gl[:, 2] - 7.5 - BASE, on - gl[:, 1], gl[:, 0] * 0]) * Q), -32767, 32767).astype('i2')])      # the page shows a lamp 7.5 m above its foot
    pr_ = sorted(PROPS.get((tx, ty), []), key=lambda p: (p[3] // 512, p[0])); pa = np.zeros((len(pr_), 4), 'i2')   # what stands about, kind by kind (detail.PROP)
    for k, (x, n, z, c) in enumerate(pr_): pa[k] = round((x - ox) * Q), round((z - BASE) * Q), round(-(n - on) * Q), c
    if len(tr) or len(la) or cg is not None or len(pa): write(f'{OUT}/t/{tx}_{ty}.bin', {}, {'t': tr if len(tr) else None, 'l': la if len(la) else None, 'c': cg, 'p': pa if len(pa) else None})
    keep = [t for t in tall if t[5] - t[1] > 10 or t[6] > 320]
    return (tx, ty, B.n, M.n, len(tr), len(la) + len(pa), keep, np.bincount(cg.ravel(), minlength=len(C_ORDER) + 1) if cg is not None else 0)

def run(job):
    k, tx, ty = job
    try: return k, {'g': ground_tile, 'f': far_tile, 'b': building_tile}[k](tx, ty)
    except Exception: print('ERR', job, traceback.format_exc()[-900:], flush=True); return k, None

if __name__ == '__main__':
    jobs = []
    rng = [(tx, ty) for tx in range(TX0, TX1 + 1) for ty in range(TY0, TY1 + 1)]
    # the courses on the map: only golf.json again after a change to golf.py, half a minute instead of a whole bake
    COURSES = golf.courses([r for r in L.get('golf', []) if LIMIT.contains(r[0].representative_point())], SEEN); log('golf courses', len(COURSES), 'holes', sum(len(c['holes']) for c in COURSES), 'fairways seen from space', len(SEEN))
    if COURSES: json.dump(dict(courses=COURSES), open(f'{OUT}/golf.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    if ONLY == 'golf':
        meta = json.load(open(f'{OUT}/meta.json')); meta['golf'] = bool(COURSES); json.dump(meta, open(f'{OUT}/meta.json', 'w'), separators=(',', ':')); sys.exit()
    if ONLY == 'core': rng = [(x, y) for x, y in rng if -14 <= x <= 14 and -12 <= y <= 12]
    elif ONLY: _w = [int(v) for v in ONLY.split(',')]; rng = [(x, y) for x, y in rng if _w[0] <= x <= _w[2] and _w[1] <= y <= _w[3]]   # west,south,east,north in tiles
    jobs += [('b', *t) for t in rng] + [('g', *t) for t in rng]
    fr = sorted({(math.floor(x / 4), math.floor(y / 4)) for x, y in rng}); jobs += [('f', *t) for t in fr]
    jobs.sort(key=lambda j: (abs(j[1]) + abs(j[2])) * (4 if j[0] == 'f' else 1))
    man = {'g': [], 'f': [], 'b': [], 'm': [], 'l': [], 't': []}; far = collections.defaultdict(list); tot = collections.Counter(); grown = np.zeros(len(C_ORDER) + 1, 'i8')
    ncpu = min(16, max(4, (os.cpu_count() or 8) - 1))
    with Pool(ncpu) as p:
        for c, (k, r) in enumerate(p.imap_unordered(run, jobs, chunksize=2)):
            if c % 500 == 0: log(c, '/', len(jobs), dict(tot))
            if r is None: continue
            if k == 'g': man['g'].append(r[:2]); tot['gbase'] += r[2]; tot['gover'] += r[3]
            elif k == 'f': man['f'].append(r[:2]); tot['fover'] += r[3]
            else:
                tx, ty, bn, mn, tn, ln, keep, gn_ = r; grown = grown + gn_; tot['bv'] += bn; tot['mv'] += mn; tot['trees'] += tn; tot['lamps'] += ln
                if bn: man['b'].append((tx, ty))
                if mn: man['m'].append((tx, ty))
                if tn or ln or np.any(gn_): man['t'].append((tx, ty))
                far[(math.floor(tx / 4), math.floor(ty / 4))] += keep
    for (tx, ty), items in far.items():
        B = BMesh(); ox, on = tx * 4000 + 2000, ty * 4000 + 2000
        for v, z0, sty, r, i, top, a, tint in items: B.add(v, z0, sty, r, i, top, ox, on, tint)
        if B.n: write(f'{OUT}/l/{tx}_{ty}.bin', {}, B.secs()); man['l'].append((tx, ty)); tot['lv'] += B.n
    # A place always has buildings. Zero vertices means the Overture clip or the frame transform is
    # wrong, and an empty city ships silently otherwise.
    if not tot['bv']:
        raise SystemExit('bake produced no building vertices: check the Overture clip against geo.py')
    # the share of the woods that keeps its needles, for how the hills look from afar in winter
    stems = grown[1:] * np.array([CANOPY[k]['d'] for k in C_ORDER]); needles = np.array([sum(w for g, w in CANOPY[k]['mix'] if g in (5, 6, 8)) / sum(w for _, w in CANOPY[k]['mix']) for k in C_ORDER])
    evergreen = round(float((stems * needles).sum() / max(stems.sum(), 1)), 2)
    log('woods', {k: round(float(n) / 1e4) for k, n in zip(C_ORDER, grown[1:]) if n}, 'square km;', f'{stems.sum() / 1e6:.1f} million trees, {evergreen:.0%} evergreen')
    if LIFTS: json.dump(dict(lifts=LIFTS, runs=ski.listed(PISTES, LIMIT)), open(f'{OUT}/ski.json', 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    HG16 = np.round((HG - BASE) * Q).astype('<i2')
    open(f'{OUT}/height.bin.gz', 'wb').write(gzip.compress(HG16.tobytes(), 6))
    for k, p in enumerate(PATCH): open(f'{OUT}/fine_{k}.bin.gz', 'wb').write(gzip.compress(np.round((p.H - BASE) * Q).astype('<i2').tobytes(), 6)); p.cover is None or open(f'{OUT}/cover_{k}.bin.gz', 'wb').write(gzip.compress(p.cover.tobytes(), 9))
    called = BAKE.get('called', {})
    places = [dict(n=called.get(n, n), k=k, x=round(x), y=round(y)) for x, y, k, n, pop in L['place'] if k in ('city', 'town', 'suburb', 'neighbourhood', 'village', 'hamlet', 'quarter', 'island', 'islet', 'locality', 'square') and called.get(n, n)]
    poi = [dict(n=n, k=f'{k}={v}', x=round(x), y=round(y), a=round(a), w=1 if wd else 0) for x, y, k, v, n, wd, a, oid in L['poi'] if X0 < x < X1 and N0 < y < N1]
    stand = lambda n, g: HOOD_AT.get(n) or (g.representative_point().x, g.representative_point().y)
    hd = [dict(n=n, x=round(stand(n, g)[0]), y=round(stand(n, g)[1]), a=round(g.area), r=[[round(a), round(b)] for a, b in max(polys(g), key=lambda p: p.area).simplify(12).exterior.coords]) for n, g in HOODS]
    st = {}
    for g, c, m, w, br, ly, one, nl, name, link, _lit in ROADS:
        if name and c <= 5:
            p = g.interpolate(.5, normalized=True); k = (name, round(p.x / 2500), round(p.y / 2500))
            if k not in st or g.length > st[k][2]: st[k] = (round(p.x), round(p.y), g.length)
    json.dump(dict(lat0=LAT0, lon0=LON0, mLat=M_LAT, mLon=M_LON, tile=TILE, cell=CELL, gx0=GX0, gn0=GN0, gw=GW, gh=GH, base=BASE, mats=list(MAT), styles=list(STY), canopy=[CANOPY[k] for k in C_ORDER], evergreen=evergreen, ski=bool(LIFTS), golf=bool(COURSES), **(dict(fine=[p.meta() for p in PATCH]) if PATCH else {}), **(dict(decks=[d.meta() for d in DECKS]) if DECKS else {}), beaches=SHORE is not None and len(SHORE.z) > 0, tiles=man, hoods=hd, built=time.strftime('%Y-%m-%d'), city=CITY_ID), open(f'{OUT}/meta.json', 'w'), separators=(',', ':'))
    json.dump(dict(places=places, poi=poi, streets=[[k[0], v[0], v[1]] for k, v in st.items()]), open(f'{OUT}/places.json', 'w'), separators=(',', ':'))
    log('done', dict(tot), {k: len(v) for k, v in man.items()})
