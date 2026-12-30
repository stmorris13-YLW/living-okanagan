"""Local metric frame shared with shared/geo.ts. x = east, n = north, metres from the city's centre.
The place comes from cities/<CITY>/city.json and places/, the same files the app reads."""
import json, math, os, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CITY_ID = os.environ.get('CITY') or 'boston'
CITY_DIR = os.path.join(ROOT, 'cities', CITY_ID)
def city_files(folder):
    """city.json and, joined to it, the views and landmarks of the city's parts, places/<part>.json: as cityFiles() in shared/city.ts has them"""
    load = lambda f: json.load(open(f, encoding='utf8')); c = load(os.path.join(folder, 'city.json')); d = os.path.join(folder, 'places')
    parts = sorted((load(os.path.join(d, f)) for f in sorted(os.listdir(d)) if f.endswith('.json')), key=lambda q: q.get('order', 0)) if os.path.isdir(d) else []
    for k in ('places', 'landmarks'):
        l = [v for q in (c, *parts) for v in q.get(k, [])]
        if parts and l: c[k] = l
    return c
CITY = city_files(CITY_DIR)
LAT0, LON0 = CITY['center']['lat'], CITY['center']['lon']
_p = math.radians(LAT0)
M_LAT = 111132.954 - 559.822 * math.cos(2 * _p) + 1.175 * math.cos(4 * _p)
M_LON = 111412.84 * math.cos(_p) - 93.5 * math.cos(3 * _p) + 0.118 * math.cos(5 * _p)
S, W, N, E = (CITY['bounds'][k] for k in ('south', 'west', 'north', 'east'))
# the lake the city stands on, baked as its sea (city.json "lake")
LAKE = CITY.get('lake') or {}
LAKE_NAMES, LAKE_LEVEL = set(LAKE.get('names', [])), LAKE.get('level')
# the level of the other lakes that city.json "lakes" knows, each from its source; None for one that is not there
_LEVELS = {n: float(q['level']) for q in CITY.get('lakes', []) for n in q['names']}
def lake_level(name): return _LEVELS.get(name)
# a second lake drawn as the city's own is, at a level of its own: `sheet` is the part of the map where water and land are counted from it
POOL = next(((*(float(v) for v in q['sheet']), float(q['level'])) for q in CITY.get('lakes', []) if q.get('sheet')), None)
LAKE_NAMES |= {n for q in CITY.get('lakes', []) if q.get('sheet') for n in q['names']}
POOL_STEP = 300.0      # metres inside the box over which the least height of the land goes down from the one lake's to the other's: a step there would show as a bank
def in_pool(x, n, pool=None):
    """how far a point is in the box of the lower lake: 0 outside, 1 from POOL_STEP metres inside on"""
    q = pool or POOL; x, n = np.asarray(x, 'f8'), np.asarray(n, 'f8')
    if q is None: return np.zeros(np.broadcast(x, n).shape)
    t = np.clip(np.minimum(np.minimum(x - q[0], q[2] - x), np.minimum(n - q[1], q[3] - n)) / POOL_STEP, 0, 1); return t * t * (3 - 2 * t)
def lake_at(x, n, pool=None, level=None):
    """what the big water stands at, at a point: the level of the city's lake, or of the lower one in its box. Between the two it falls as in_pool() says, on land, for neither lake lies there"""
    q = pool or POOL; a = LAKE_LEVEL if level is None else level; f = in_pool(x, n, q); return np.full(f.shape, a, 'f8') if q is None else a + (q[4] - a) * f
TILE = 1000
def fwd(lon, lat): return (np.asarray(lon) - LON0) * M_LON, (np.asarray(lat) - LAT0) * M_LAT
def inv(x, n): return np.asarray(x) / M_LON + LON0, np.asarray(n) / M_LAT + LAT0
def to_local(geom):
    import shapely
    return shapely.transform(geom, lambda c: np.column_stack(fwd(c[:, 0], c[:, 1])))
X0, N0 = (float(v) for v in fwd(W, S)); X1, N1 = (float(v) for v in fwd(E, N))
TX0, TY0, TX1, TY1 = math.floor(X0 / TILE), math.floor(N0 / TILE), math.floor(X1 / TILE), math.floor(N1 / TILE)
# global height grid: 32 cells per tile
CELL = TILE / 32
GX0, GN0 = TX0 * TILE, TY0 * TILE
GW, GH = (TX1 - TX0 + 1) * 32 + 1, (TY1 - TY0 + 1) * 32 + 1
