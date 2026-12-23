"""Ski runs and lifts, for a place with a mountain. Runs are mapped as lines, so their width is a guess by how hard they
are; lifts carry their own ride time and seats where a mapper has timed them."""
import math, numpy as np, shapely
WIDTH = {'novice': 34, 'easy': 36, 'intermediate': 34, 'advanced': 28, 'expert': 24, 'freeride': 24}   # metres
RANK = {'novice': 1, 'easy': 1, 'intermediate': 2, 'advanced': 3, 'expert': 4, 'freeride': 4}

def width(cls, difficulty): return 7.0 if cls == 'nordic' else 9.0 if cls == 'sleigh' else float(WIDTH.get(difficulty, 30))
def info(cls, difficulty, lit):
    """what the renderer is told of a run: how hard it is (1 to 4; 0 for a trail), +8 where it is lit at night"""
    return (0 if cls in ('nordic', 'sleigh') else RANK.get(difficulty, 2)) + (8 if lit else 0)

def lit_ground(pistes):
    """the runs lit at night, as one area: a cat track along the middle of one would be a dark stripe down a bright slope"""
    a = [g if g.geom_type.endswith('Polygon') else g.buffer(width(c, d) / 2) for g, c, _, d, gladed, lit in pistes if lit and not gladed]
    a = shapely.union_all(a) if a else None
    if a is not None: shapely.prepare(a)
    return a

def clear(g, area):
    """the pieces of a service road or path outside an area; the line itself when it does not touch it"""
    if area is None or not area.intersects(g): return [g]
    return [q for q in shapely.get_parts(shapely.difference(g, area)) if q.geom_type == 'LineString' and q.length > 4]

def swath(c, w, height, step=9.0):
    """A wide strip laid over uneven ground: rows across the line, each point at the ground's own height, where a road's
    two edges would cut through the bumps between them. -> (vertices x, n, z; across 0..1; along in metres; triangles)"""
    d = np.diff(c, axis=0); ln = np.hypot(d[:, 0], d[:, 1]); keep = np.concatenate([[True], ln > .05]); c = c[keep]
    if len(c) < 2: return None
    d = np.diff(c, axis=0); ln = np.hypot(d[:, 0], d[:, 1]); u = d / ln[:, None]
    t = np.vstack([u[:1], u[:-1] + u[1:], u[-1:]]); t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-6)[:, None]; nrm = np.column_stack([-t[:, 1], t[:, 0]])
    k = max(2, int(math.ceil(w / step)) + 1); f = np.linspace(0, 1, k); m = len(c)
    P = (c[:, None, :] + nrm[:, None, :] * ((.5 - f) * w)[None, :, None]).reshape(-1, 2)
    s = np.repeat(np.concatenate([[0], np.cumsum(ln)]), k); i, j = np.meshgrid(np.arange(m - 1), np.arange(k - 1), indexing='ij'); a = (i * k + j).ravel()
    # counter-clockwise seen from above (east, north), like every other piece of ground
    tri = np.column_stack([a, a + 1, a + k, a + 1, a + k + 1, a + k])
    return np.column_stack([P, height(P[:, 0], P[:, 1])]), np.tile(f, m), s, tri

SEATS = {'gondola': 8, 'cable_car': 30, 'chair_lift': 4, 't-bar': 2}
SPEED = {'gondola': 5.0, 'cable_car': 8.0, 'chair_lift': 2.5, 'mixed_lift': 4.0, 't-bar': 2.5, 'j-bar': 2.3, 'drag_lift': 2.3, 'platter': 2.3, 'rope_tow': 1.5, 'magic_carpet': .8}   # m/s, usual for the kind
TOWER = {'gondola': 13.0, 'cable_car': 20.0, 'chair_lift': 10.5, 'mixed_lift': 11.0, 't-bar': 7.0, 'j-bar': 7.0, 'drag_lift': 6.0, 'platter': 6.0}

def number(s):
    """'6', '6.5' or '00:06:30' -> a number (minutes, for a time)"""
    s = str(s or '').strip()
    if ':' in s:
        try: p = [float(v) for v in s.split(':')]
        except ValueError: return None
        return p[0] + p[1] / 60 if len(p) == 2 else p[0] * 60 + p[1] + p[2] / 60
    try: return float(s)
    except ValueError: return None

def lift(c, cls, name, seats, minutes, capacity, pylons, height):
    """One lift, from the bottom up: {n name, k kind, s seats, v metres a second, gap metres between chairs, p [[x, n, ground], ...]
    along the line, t [[metres along, height of the tower], ...], timed: whether its ride time is mapped}"""
    c = np.asarray(c, float); z = height(c[:, 0], c[:, 1])
    if z[0] > z[-1]: c, z = c[::-1], z[::-1]
    d = np.hypot(*np.diff(c, axis=0).T); L = float(d.sum())
    if L < 40: return None
    s = np.concatenate([[0], np.cumsum(d)]); at = np.unique(np.concatenate([s, np.linspace(0, L, max(2, int(L / 30) + 1))]))
    x, n = np.interp(at, s, c[:, 0]), np.interp(at, s, c[:, 1])
    m, q, cap = number(minutes), number(seats) or SEATS.get(cls, 1), number(capacity)
    v = L / (m * 60) if m else SPEED.get(cls, 2.5)
    if not .3 <= v <= 12: v, m = SPEED.get(cls, 2.5), None   # a slip of the mapper's hand
    # people an hour over seats is chairs an hour; without a figure, a chair every six seconds or so
    gap = v * 3600 * q / cap if cap else v * (14 if cls == 'gondola' else 8 if cls in ('chair_lift', 'mixed_lift') else 7)
    tw = []
    if cls in TOWER:
        px = np.asarray(pylons, float).reshape(-1, 2)
        if len(px):
            import shapely
            g = shapely.LineString(c); near = shapely.distance(g, shapely.points(px)) < 9
            tw = sorted(float(shapely.line_locate_point(g, shapely.points(p))) for p in px[near])
        tw = [t for i, t in enumerate(tw) if 12 < t < L - 12 and (i == 0 or t - tw[i - 1] > 8)]
        if not tw: tw = [float(t) for t in np.linspace(0, L, max(2, int(L / 85)) + 1)[1:-1]]   # none mapped: one about every 85 m
    r = lambda a: [round(float(v), 1) for v in a]
    return dict(n=name, k=cls, s=int(q), v=round(v, 2), gap=round(float(np.clip(gap, 6, 400)), 1), p=[r(p) for p in np.column_stack([x, n, height(x, n)])], t=[r((t, TOWER[cls])) for t in tw], timed=bool(m))

def listed(pistes, limit):
    """the downhill runs for ski.json: {n name, d how hard (1 to 4), g gladed, l lit at night, p [x, n, x, n, ...]}, the longest line of each name first"""
    import shapely
    out = []
    for g, c, n, d, gladed, lit in pistes:
        if c != 'downhill' or not g.intersects(limit): continue
        p = shapely.get_coordinates(g.exterior if g.geom_type == 'Polygon' else g.simplify(3))[:, :2] if g.geom_type in ('LineString', 'Polygon') else []
        if len(p) < 2: continue
        out.append((g.length, dict(n=n.strip('"'), d=info(c, d, False), g=int(gladed), l=int(lit), a=int(g.geom_type == 'Polygon'), p=[int(round(v)) for q in p for v in q])))
    return [r for _, r in sorted(out, key=lambda r: -r[0])]
