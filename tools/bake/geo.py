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
