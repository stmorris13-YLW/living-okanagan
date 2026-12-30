"""The waterfront of Kelowna, from the City's open data, read by tools/bake/bake.py when bake.json asks for "beaches":
CONTOURS(geo, boxes) the contours near the beaches, which give the sand its slope: the City's, a metre apart, or with "beach_heights": "survey" in
bake.json those of the survey by laser that the ground is from (terrain.py), closer together; PARKS(geo) the parks along the lake; LAWNS(geo)
those that are mown; SANDS(geo) the sand courts laid in them; WALLED(geo) those that end at a wall, with their surveyed ground; and SHORES(geo) the public shores too small for the map to have drawn a beach on, each a park and how deep its band of shore is."""
import hashlib, http.client, json, os, sys, time, concurrent.futures as cf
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
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bake.json'), encoding='utf8') as f: how = json.load(f).get('beach_heights', 'contours')
    return surveyed(geo, boxes) if how == 'survey' else drawn(geo, boxes)
LEVELS = (342, 342.25, 342.5, 342.75, 343, 343.5, 344, 345, 346, 347, 348)
def surveyed(geo, boxes, step=2.0):
    """the same, read off the survey: the lake lay at 341.5 m the April it was flown, so it saw the beach dry down to there"""
    import terrain; out = []
    for b in boxes:
        if not (b[0] < CITY[2] and b[2] > CITY[0] and b[1] < CITY[3] and b[3] > CITY[1]): continue
        x0, n0 = (np.array(b[:2]) - (-119.4965, 49.8872)) * (MLON, MLAT) - 70; x1, n1 = (np.array(b[2:]) - (-119.4965, 49.8872)) * (MLON, MLAT) + 70      # as far as beach.py looks
        x, n = np.arange(x0, x1, step), np.arange(n0, n1, step); path = os.path.join(geo, 'misc', 'shore_' + hashlib.md5(repr([round(float(v), 1) for v in (x0, n0, x1, n1, step)]).encode()).hexdigest()[:8] + '.npy')
        if not os.path.exists(path): X, N = np.meshgrid(x, n); os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, terrain.survey(X / MLON - 119.4965, N / MLAT + 49.8872, step))
        z = np.load(path) - terrain.LOWER; out += [(_lonlat(l), e) for l, e in level_lines(z, x0, n0, step, LEVELS)]
    return out
def level_lines(z, x0, n0, step, levels, least=6.0):
    """[(line, height)] where a grid of heights, rows going north, passes through each level; each square taken as two flat triangles"""
    from scipy import ndimage
    ok = np.isfinite(z); w = ndimage.gaussian_filter(ok.astype(float), 1); z = np.where(ok, ndimage.gaussian_filter(np.where(ok, z, 0), 1) / np.maximum(w, 1e-6), np.nan); h, k = z.shape
    j, i = (v.ravel() for v in np.meshgrid(np.arange(h - 1), np.arange(k - 1), indexing='ij')); at = np.concatenate([np.stack([j * k + i, j * k + i + 1, (j + 1) * k + i], 1), np.stack([(j + 1) * k + i + 1, (j + 1) * k + i, j * k + i + 1], 1)])
    Z = z.ravel(); at = at[np.isfinite(Z[at]).all(1)]; P = np.column_stack([x0 + np.tile(np.arange(k), h) * step, n0 + np.repeat(np.arange(h), k) * step]); out = []
    for e in levels:
        up = Z[at] > e; t = at[(up.sum(1) == 1) | (up.sum(1) == 2)]
        if not len(t): continue
        up = Z[t] > e; lone = np.where(up.sum(1) == 1, up.argmax(1), (~up).argmax(1)); r_ = np.arange(len(t)); a, ends = t[r_, lone], []
        for q in (1, 2):
            c = t[r_, (lone + q) % 3]; lo, hi = np.minimum(a, c), np.maximum(a, c); f = ((e - Z[lo]) / (Z[hi] - Z[lo]))[:, None]; ends.append(P[lo] + (P[hi] - P[lo]) * f)
        s = np.stack(ends, 1); s = s[np.hypot(*(s[:, 0] - s[:, 1]).T) > 1e-9]; line = shapely.line_merge(shapely.multilinestrings(shapely.linestrings(np.round(s, 4))))
        out += [(l, float(e)) for l in shapely.get_parts(line) if l.length > least]
    return out
def drawn(geo, boxes):
    """the City's own contours"""
    boxes = [tuple(round(float(v), 5) for v in b) for b in boxes if b[0] < CITY[2] and b[2] > CITY[0] and b[1] < CITY[3] and b[3] > CITY[1]]
    one = lambda b: _again(lambda: shapes(geo, 'contours_' + hashlib.md5(repr(b).encode()).hexdigest()[:8], 'OpenData_Environment/MapServer/0', ['ELEVATION'], b, f'ELEVATION<={TOP}', 40))
    with cf.ThreadPoolExecutor(4) as ex: got = [r for rows in ex.map(one, boxes) for r in rows]
    return [(g, float(p['ELEVATION'])) for g, p in {(g.wkb, p['ELEVATION']): (g, p) for g, p in got}.values()]

def _parks(geo): return shapes(geo, 'parks', 'OpenData_Planning_and_other/MapServer/14', ['LOCATIONDESC', 'STATUS_CLASS', 'DOG_STATUS_DESC'], CITY)
def PARKS(geo):
    """[(outline in lon/lat, name)]"""
    return [(g, (p['LOCATIONDESC'] or '').strip()) for g, p in _parks(geo)]
# The parks that are lawn under trees. From above, a satellite sees the crowns and calls the whole of each a wood.
LAWN = {'Boyce-Gyro Beach Park', 'Kinsmen Park', 'Strathcona Beach Park', 'Rotary Beach Park', 'Sarsons Beach Park'}      # only parks mown throughout: City Park has woods of its own, and the map has its grass already
def LAWNS(geo):
    """[(outline in lon/lat, name)]"""
    return [(g, n) for g, n in PARKS(geo) if n in LAWN]

def SANDS(geo):
    """[(outline in lon/lat, name)] of the sand laid in a park for games, away from the shore (gyro.py)"""
    import gyro; return gyro.sands()

# How deep the band of shore is, in metres, and whether it is sand (0) or stones (1): the City names these as places to reach the
# water, but neither it nor OpenStreetMap has drawn the beach. The depth is representative; the park and the water's edge are not.
# The third is how near the park that shoreline runs, where the band is laid along the City's own shoreline and stops at the foot of
# the bank behind it, because the map's lake ends elsewhere (up to 25 m out, at Collett Road) or the shore is steep; 0 where the map's
# edge of the lake serves. Not Kinsmen Park: a retaining wall runs along it, and there is no sandy beach (the City's sheet on the park).
BANDS = {'Braeloch Road Beach Access': (8, 1, 0), 'Cascia Linear Park': (7, 1, 0), 'Collett Road Beach Access': (7, 1, 15), 'Farris Road Beach Access': (7, 1, 15), 'Eldorado Road Beach Access': (8, 1, 6),
         'Hobson Road Beach Access': (8, 0, 0), 'Central Okanagan Sailing Association': (10, 0, 0), 'Waterfront Walkway - Mission Shores': (9, 0, 0), 'Truswell Park': (12, 0, 0), 'Cook Road Beach Access': (12, 0, 0),
         'Waterfront Walkway - El Dorado Hotel/Manteo Resort': (9, 0, 0), 'Dewdney Road #1 Beach Access (No Washroom Facilities)': (8, 1, 6), 'Dewdney Road #3 Beach Access (No Washroom Facilities)': (8, 1, 26),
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
            b = g.bounds; lines = [(_local(l), e) for l, e in drawn(geo, [(b[0] - .0002, b[1] - .0002, b[2] + .0002, b[3] + .0002)])]; q = along(_local(g).buffer(0), lines, deep, reach)
            if not q.is_empty: out.append((_lonlat(q), OUT, kind, n)); continue
        out.append((g, deep, kind, n))
    return out
WALLS = ('Kinsmen Park',)      # parks that end at a retaining wall, with no beach: Kinsmen by the City's own sheet on it
def WALLED(geo):
    """[(outline of the park, heights(x, n) of its ground by the survey, in local metres)]"""
    import terrain
    def known(x, n):
        path = os.path.join(geo, 'misc', 'walled_' + hashlib.md5(repr([x.shape, *(round(float(v), 1) for v in (x.min(), n.min(), x.max(), n.max()))]).encode()).hexdigest()[:8] + '.npy')
        if not os.path.exists(path): os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, terrain.survey(x / MLON - 119.4965, n / MLAT + 49.8872, 2.0))
        return np.load(path) - terrain.LOWER
    return [(g, known) for g, n in PARKS(geo) if n in WALLS]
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
