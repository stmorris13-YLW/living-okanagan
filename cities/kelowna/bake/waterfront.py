"""The waterfront of Kelowna, from the City's open data, read by tools/bake/bake.py when bake.json asks for "beaches":
CONTOURS(geo, boxes) the 1 m contours near the beaches, which give the sand its slope; PARKS(geo) the parks along the lake; LAWNS(geo)
those that are mown; and SHORES(geo) the public shores too small for the map to have drawn a beach on, each a park and how deep its band of shore is."""
import hashlib, http.client, os, sys, time, concurrent.futures as cf
import numpy as np, shapely
from shapely.geometry import LineString, Polygon
from shapely.ops import substring
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes
CITY = (-119.60, 49.74, -119.30, 50.02)      # the City's own ground: it surveys nobody else's shore
TOP = 348                                     # metres above the sea: well over any beach, the lake being 342.5 when full

def _again(ask, tries=4):
    """the City's server now and then cuts an answer short"""
    for k in range(tries):
        try: return ask()
        except (OSError, http.client.HTTPException, ValueError):
            if k == tries - 1: raise
            time.sleep(2 * k + 1)
def CONTOURS(geo, boxes):
    """[(line in lon/lat, metres above the sea)] for a list of boxes (west, south, east, north)"""
    boxes = [tuple(round(float(v), 5) for v in b) for b in boxes if b[0] < CITY[2] and b[2] > CITY[0] and b[1] < CITY[3] and b[3] > CITY[1]]
    one = lambda b: _again(lambda: shapes(geo, 'contours_' + hashlib.md5(repr(b).encode()).hexdigest()[:8], 'OpenData_Environment/MapServer/0', ['ELEVATION'], b, f'ELEVATION<={TOP}', 40))
    with cf.ThreadPoolExecutor(4) as ex: got = [r for rows in ex.map(one, boxes) for r in rows]
    return [(g, float(p['ELEVATION'])) for g, p in {(g.wkb, p['ELEVATION']): (g, p) for g, p in got}.values()]

def _parks(geo): return shapes(geo, 'parks', 'OpenData_Planning_and_other/MapServer/14', ['LOCATIONDESC', 'STATUS_CLASS', 'DOG_STATUS_DESC'], CITY)
def PARKS(geo):
    """[(outline in lon/lat, name)]"""
    return [(g, (p['LOCATIONDESC'] or '').strip()) for g, p in _parks(geo)]
# The parks that are lawn under trees. From above, a satellite sees the crowns and calls the whole of each a wood.
LAWN = {'City Park', 'Boyce-Gyro Beach Park', 'Kinsmen Park', 'Strathcona Beach Park', 'Rotary Beach Park', 'Sarsons Beach Park', 'Bluebird Beach Park', 'Abbott Park', 'Truswell Park', 'Waterfront Park', 'Sutherland Bay Park',
        'Royal Avenue Beach Access', 'Watt Road Beach Access', 'Cook Road Beach Access', 'Hobson Road Beach Access', 'Eldorado Road Beach Access', 'Collett Road Beach Access', 'Farris Road Beach Access', 'Braeloch Road Beach Access'}
def LAWNS(geo):
    """[(outline in lon/lat, name)]"""
    return [(g, n) for g, n in PARKS(geo) if n in LAWN]

# How deep the band of shore is, in metres, and whether it is sand (0) or stones (1): the City names these as places to reach the
# water, but neither it nor OpenStreetMap has drawn the beach. The depth is representative; the park and the water's edge are not.
# The third is how near the park that shoreline runs, where the band is laid along the City's own shoreline and stops at the foot of
# the bank behind it, because the map's lake ends elsewhere (up to 25 m out, at Collett Road) or the shore is steep; 0 where the map's
# edge of the lake serves.
BANDS = {'Braeloch Road Beach Access': (8, 1, 0), 'Cascia Linear Park': (7, 1, 0), 'Collett Road Beach Access': (7, 1, 15), 'Farris Road Beach Access': (7, 1, 15), 'Eldorado Road Beach Access': (8, 1, 6),
         'Hobson Road Beach Access': (8, 0, 0), 'Central Okanagan Sailing Association': (10, 0, 0), 'Waterfront Walkway - Mission Shores': (9, 0, 0), 'Truswell Park': (12, 0, 0), 'Cook Road Beach Access': (12, 0, 0),
         'Waterfront Walkway - El Dorado Hotel/Manteo Resort': (9, 0, 0), 'Kinsmen Park': (9, 0, 0), 'Dewdney Road #1 Beach Access (No Washroom Facilities)': (8, 1, 6), 'Dewdney Road #3 Beach Access (No Washroom Facilities)': (8, 1, 26),
         'Dewdney Road #5 Beach Access (No Washroom Facilities)': (8, 1, 6), 'Lochview Road Beach Access': (8, 1, 6), 'Cedar Creek Park': (11, 1, 15), 'Bertram Creek Regional Park': (7, 1, 6)}
ONLY = {'Waterfront Walkway - El Dorado Hotel/Manteo Resort': (-119.4900, 49.8476, -119.4860, 49.8490)}      # the resort's beach: the rest of the walk runs along the marina's wall
SHORE_AT, BANK_AT, OUT = 342, 344, 45         # the City's contour nearest the full lake, the one at the foot of a bank, and how far off the map's lake may be
def SHORES(geo):
    """[(outline of the park, how deep, 0 sand or 1 stones, name)]"""
    out = []
    for g, n in PARKS(geo):
        if n not in BANDS: continue
        deep, kind, reach = BANDS[n]
        if n in ONLY: g = shapely.intersection(g.buffer(0), shapely.box(*ONLY[n]))
        if reach:
            b = g.bounds; lines = [(_local(l), e) for l, e in CONTOURS(geo, [(b[0] - .0002, b[1] - .0002, b[2] + .0002, b[3] + .0002)])]; q = along(_local(g).buffer(0), lines, deep, reach)
            if not q.is_empty: out.append((_lonlat(q), OUT, kind, n)); continue
        out.append((g, deep, kind, n))
    return out
MLAT, MLON = 111226.9, 71863.3
def _local(g): return shapely.transform(g, lambda c: (c - (-119.4965, 49.8872)) * (MLON, MLAT))
def _lonlat(g): return shapely.transform(g, lambda c: c / (MLON, MLAT) + (-119.4965, 49.8872))
def along(park, lines, deep, reach=6.0, slack=5.0):
    """a park's shore by the City's contours: what lies within `deep` metres of its shoreline and below the foot of the bank, and out from
    there over the water, less the `slack` that beach.strip() lets a park's outline be short by. In metres; lines are [(line, height)]"""
    of = lambda e: shapely.union_all([l for l, h in lines if h == e] + [LineString()]); up = of(SHORE_AT + 1)
    near = park.buffer(reach); low = shapely.intersection(of(SHORE_AT), near); low = shapely.line_merge(low) if low.geom_type == 'MultiLineString' else low; cut = reach - slack - 1
    parts = [substring(p, cut, p.length - cut) for p in shapely.get_parts(low) if p.geom_type == 'LineString' and p.length > 6 + 2 * cut and not (p.is_closed and p.length < 90)]      # no wider than the park
    if not parts: return Polygon()
    if up.is_empty: up = park.centroid
    out = []
    for p in parts:
        c = shapely.get_coordinates(shapely.segmentize(p.simplify(1.0), 4)); m = shapely.points(c); foot = shapely.get_coordinates(shapely.line_interpolate_point(up, shapely.line_locate_point(up, m))) if up.geom_type != 'Point' else np.repeat(shapely.get_coordinates(up), len(c), 0)
        t = np.array([c[min(i + 4, len(c) - 1)] - c[max(i - 4, 0)] for i in range(len(c))]); nm = np.column_stack([-t[:, 1], t[:, 0]]) / np.maximum(np.hypot(*t.T), 1e-6)[:, None]
        if ((c - foot) * nm).sum() < 0: nm = -nm                          # away from the next contour up: towards the water
        f = c + nm * OUT; out += [shapely.convex_hull(shapely.multipoints([c[i], c[i + 1], f[i + 1], f[i]])) for i in range(len(c) - 1)] + [shapely.intersection(p.buffer(deep, cap_style='flat'), near)]
    q = shapely.union_all(out).buffer(.2); bank = shapely.intersection(of(BANK_AT), q.buffer(3))
    if not bank.is_empty: q = shapely.union_all([a for a in shapely.get_parts(shapely.polygonize([*shapely.get_parts(shapely.node(shapely.union(q.boundary, bank)))])) if shapely.intersection(a, shapely.union_all(parts)).length > 1] + [Polygon()])
    return q.buffer(-slack)
