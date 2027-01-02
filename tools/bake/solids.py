"""Building geometry the bake shares and tests apart from bake.py (which runs as it loads): the height byte, building
parts and their roofs, bridge decks at their level, and hand-built landmarks. Coordinates are local metres: x east,
n north, z up."""
import math, numpy as np

def hbyte(h):
    """A building's height in one byte: exact to 200 m, then 4 m steps to 420 m. The shader decodes it the same way."""
    h = max(0.0, float(h))
    return int(min(255, round(h) if h <= 200 else 200 + (h - 200) // 4))   # floor above 200, so a roof is never under its byte

import re, shapely, shapely.affinity, mapbox_earcut as earcut
from shapely.geometry.polygon import orient

# ---------------------------------------------------------------------------------------------------- extrusion
def extrude(p, z0, z1, below=4.0):
    """walls and a lid for a polygon (holes kept), from z0 − below to z1"""
    ext = [np.asarray(orient(p).exterior.coords)[:-1, :2]] + [np.asarray(r.coords)[:-1, :2] for r in orient(p).interiors]
    V, I, n = [], [], 0
    for r in ext:
        k = len(r); V.append(np.column_stack([r, np.full(k, z0 - below)])); V.append(np.column_stack([r, np.full(k, z1)])); j = (np.arange(k) + 1) % k; a = np.arange(k)
        I.append(np.column_stack([n + a, n + j, n + k + a, n + j, n + k + j, n + k + a])); n += 2 * k
    v = np.concatenate(ext); t = earcut.triangulate_float64(v, np.cumsum([len(r) for r in ext]).astype('u4')).reshape(-1, 3)
    if len(t):
        A = v[t]; cr = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0]); t = np.where((cr < 0)[:, None], t[:, ::-1], t)
        V.append(np.column_stack([v, np.full(len(v), z1)])); I.append(t + n)
    return np.concatenate(V), np.concatenate([x.reshape(-1) for x in I])

# ---------------------------------------------------------------------------------------------------- building parts
def num(v):
    """'12', '12.5 m', '40 ft' -> metres, or None"""
    m = re.match(r'\s*(-?\d+(?:\.\d+)?)\s*(m|ft|\')?\s*$', str(v or ''))
    if not m: return None
    x = float(m.group(1)); return x * 0.3048 if m.group(2) in ('ft', "'") else x

FLOOR = 3.2
def part_levels(tags):
    """(base, top) in metres above the ground from height/min_height or levels, or None when the part has no height"""
    top = num(tags.get('height'))
    if top is None and num(tags.get('building:levels')) is not None: top = num(tags['building:levels']) * FLOOR
    if top is None: return None
    base = num(tags.get('min_height'))
    if base is None: base = (num(tags.get('building:min_level')) or 0) * FLOOR
    return (float(base), float(top)) if top > base else None

def parts_cover(footprint, polys, share=0.85):
    """do a building's parts cover most of its footprint? If not, it keeps its own extrusion"""
    if footprint.area <= 0: return False
    return shapely.union_all(polys).intersection(footprint).area >= share * footprint.area

def parts_usable(parts, h):
    """draw a building as its parts only if every part has a height and together they reach most of the building's height"""
    if not parts or any(t is None for _, _, t in parts): return False
    return h is None or max(t for _, _, t in parts) >= 0.8 * h

def _floor(poly, z):
    """a downward-facing cap at height z"""
    V, I = extrude(poly, z, z, 0.0); k = len(V); t = I.reshape(-1, 3)
    lid = t[t.min(1) >= 0]; caps = [tri for tri in lid if np.allclose(V[tri][:, 2], z)]
    return V, np.array([tri[::-1] for tri in caps]).reshape(-1)

def _rings(outline, cx, cn, scales, zs):
    """rings of the outline scaled toward the centre, joined, with a point at the top"""
    k = len(outline); V, I = [], []
    for s, z in zip(scales, zs): V.append(np.column_stack([cx + (outline[:, 0] - cx) * s, cn + (outline[:, 1] - cn) * s, np.full(k, z)]))
    a = np.arange(k); j = (a + 1) % k
    for r in range(len(scales) - 1): n = r * k; I.append(np.column_stack([n + a, n + j, n + k + a, n + j, n + k + j, n + k + a]).reshape(-1))
    return np.concatenate(V), np.concatenate(I) if I else np.zeros(0, int)

def part_solid(poly, base, top, roof='flat', roof_h=None, floor=None, below=None):
    """A building part from base to top with its roof (flat, skillion, pyramidal, dome; others flat), inside its outline.
    A part that starts above the ground gets a floor; one on the ground reaches a little below it."""
    poly = orient(poly); floor = base > 1.0 if floor is None else floor; below = (0.0 if floor else 4.0) if below is None else below
    height = top - base; o = np.asarray(poly.exterior.coords)[:-1, :2]; c = poly.representative_point() if not poly.centroid.within(poly) else poly.centroid
    rh = roof_h if roof_h else min(height * 0.5, math.sqrt(poly.area) * 0.5)
    Vs, Is = [], []
    def put(V, I): Is.append(np.asarray(I).reshape(-1) + sum(len(v) for v in Vs)); Vs.append(V)
    if roof in ('pyramidal', 'dome') and height > 1:
        eave = top - rh
        W, Iw = extrude(poly, base, eave, below); keep = [tri for tri in Iw.reshape(-1, 3) if not np.allclose(W[tri][:, 2], eave)]; put(W, np.array(keep).reshape(-1))
        if roof == 'pyramidal': scales, zs = [1.0, 0.0], [eave, top]
        else: u = np.linspace(0, 1, 7); scales, zs = list(np.cos(u * math.pi / 2)), list(eave + rh * np.sin(u * math.pi / 2))
        put(*_rings(o, c.x, c.y, scales, zs))
    elif roof == 'skillion' and height > 1:
        r = shapely.minimum_rotated_rectangle(poly); rc = np.asarray(r.exterior.coords)[:4]; e1, e2 = rc[1] - rc[0], rc[2] - rc[1]
        d = e1 if np.hypot(*e1) < np.hypot(*e2) else e2; d = d / np.hypot(*d); pr = o @ d; f = (pr - pr.min()) / max(pr.max() - pr.min(), 1e-6)
        z = top - rh * f; k = len(o); a = np.arange(k); j = (a + 1) % k
        V = np.vstack([np.column_stack([o, np.full(k, base - below)]), np.column_stack([o, z])])
        I = [np.column_stack([a, j, k + a, j, k + j, k + a]).reshape(-1)]
        t = earcut.triangulate_float64(o, np.array([k], 'u4')).reshape(-1, 3)
        A = o[t]; cr = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0]); t = np.where((cr < 0)[:, None], t[:, ::-1], t)
        I.append((t + k).reshape(-1)); put(V, np.concatenate(I))
    else:
        put(*extrude(poly, base, top, below))
    if floor: put(*_floor(poly, base))
    return np.vstack(Vs), np.concatenate(Is)

# ---------------------------------------------------------------------------------------------------- materials
TINT = {'goldglass': 10, 'titanium': 11, 'metal': 12, 'darkglass': 13, 'concrete': 14, 'stadium': 15, 'sandstone': 16, 'screen': 17, 'shops': 18, 'store': 19}
NAMED = {'black': '#000000', 'white': '#ffffff', 'grey': '#808080', 'gray': '#808080', 'silver': '#c0c0c0', 'gold': '#ffd700',
         'blue': '#0000ff', 'darkgrey': '#404040', 'darkgray': '#404040', 'lightgrey': '#d3d3d3', 'brown': '#8b4513', 'red': '#ff0000'}
def _rgb(c):
    c = NAMED.get(str(c).strip().lower(), str(c).strip())
    m = re.fullmatch(r'#?([0-9a-fA-F]{6})', c)
    return tuple(int(m.group(1)[i:i + 2], 16) / 255 for i in (0, 2, 4)) if m else None
def palette():
    """The plain colours a hand-built thing can have, as linear light: eight greys, eight of the same warmed to stone, then twelve hues in
    three strengths and three shades. The shader works them out the same way (web/src/engine/buildings.ts)."""
    grey = [.03 + .80 * (k / 7) ** 2 for k in range(8)]; out = [(g, g, g) for g in grey] + [(g, g * .90, g * .72) for g in grey]
    for h in range(12):
        for s in (.35, .65, .92):
            for v in (.10, .30, .62): out.append(tuple(v * (1 - s + s * min(1.0, max(0.0, abs((h / 12 + o) % 1 * 6 - 3) - 1))) for o in (0, 2 / 3, 1 / 3)))
    return out
_PALETTE = palette()
def paint(colour):
    """The nearest plain colour to one, as a tint: 128 and up. A structure painted so has no windows; any other style keeps its own"""
    lin = [(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in _rgb(colour)]; r = [math.sqrt(v) for v in lin]
    return 128 + min(range(len(_PALETTE)), key=lambda i: sum((math.sqrt(a) - b) ** 2 for a, b in zip(_PALETTE[i], r)) + .6 * sum(((math.sqrt(_PALETTE[i][a]) - math.sqrt(_PALETTE[i][b])) - (r[a] - r[b])) ** 2 for a, b in ((0, 1), (1, 2))))
def part_material(tags):
    """(style, tint) for a part from building:material and building:colour, or None to keep the building's own"""
    mat = str(tags.get('building:material', '')).lower(); rgb = _rgb(tags.get('building:colour', ''))
    if not mat and not rgb: return None
    if rgb:
        import colorsys; h, l, s = colorsys.rgb_to_hls(*rgb); h *= 360
        if s > 0.5 and 35 <= h <= 60 and l > 0.3: return ('glass', TINT['goldglass'])
        if s > 0.4 and 180 <= h <= 250 and mat != 'glass': return ('structure', TINT['titanium'])   # blue glass stays glass
        if l < 0.22: return ('glass', TINT['darkglass'])
    if mat == 'glass': return ('glass', 0)
    if mat in ('metal', 'steel', 'aluminium', 'aluminum'): return ('structure', TINT['metal'])
    if mat == 'concrete': return ('concrete', 0)                       # windows kept; the bare tint is for hand-built models
    return None

# ---------------------------------------------------------------------------------------------------- bridge levels
LEVEL, GRADE = 6.0, 0.06
def level_profile(s, ground, level, z_start=None, z_end=None):
    """A bridge deck along its length s: `level` × 6 m above the ground, easing from or to the deck height of the road it
    meets at either end (None: nothing to meet there), up or down, at no more than a 6 % grade. The ends are pinned: a
    bridge too short to ease within the grade is a straight ramp between its ends rather than a step."""
    s, ground = np.asarray(s, float), np.asarray(ground, float); z = ground + level * LEVEL
    ends = [(e, s - s[0], 0) for e in [z_start] if e is not None] + [(e, s[-1] - s, -1) for e in [z_end] if e is not None]
    for e, d, i in ends:                                      # climbing to a higher deck first, then coming down to lower roads
        if e > z[i]: z = np.maximum(z, e - GRADE * d)
    for e, d, i in ends:
        if e <= z[i]: z = np.minimum(z, e + GRADE * d)
    if z_start is not None and z_end is not None and (abs(z[0] - z_start) > 0.05 or abs(z[-1] - z_end) > 0.05):
        z = z_start + (z_end - z_start) * (s - s[0]) / max(s[-1] - s[0], 1e-6)
    return np.maximum(z, ground + 0.3)

def joint_height(ground, levels, ground_road):
    """where roads meet: at ground level if any road there runs on the ground, else at the highest bridge's level"""
    if ground_road: return float(ground)
    return float(ground) + max(levels) * LEVEL if levels else None

# ---------------------------------------------------------------------------------------------------- bridges whose shape is known
# bake.json "decks": [{"name", "line": [[x, n], [x, n]], "reach", "middle", "half", "heights": [[metres along the line, metres above the water]], "banks": [[from, to, half width]]}]
# A bridge that somebody has measured is laid as high as it is, where any other gets a gentle arch. Everything on a bridge within "reach" metres of the line
# from its one end to the other is that bridge: both its roadways and the path beside them. "middle" is how far left of the line the middle of the deck is, and "half" half its width.
MEET = 60.0      # metres over which a deck comes to the height of the ground it ends on
class Deck:
    def __init__(d, said, water):
        d.a, b = np.asarray(said['line'], float); d.long = float(np.hypot(*(b - d.a))); d.u = (b - d.a) / d.long; d.v = np.array([-d.u[1], d.u[0]])
        d.name, d.water, d.reach, d.middle = said['name'], float(water), float(said.get('reach', 15)), float(said.get('middle', 0)); d.half = float(said.get('half', d.reach)); d.S, d.Z = np.asarray(said['heights'], float).T; d.banks, d.off = said.get('banks', []), (0.0, 0.0)
        if (np.diff(d.S) <= 0).any(): raise SystemExit(f'bake.json "decks": the heights of {d.name} do not follow one another')
    def along(d, x, n):
        """how far along the line a place is, and how far left of it"""
        x, n = np.asarray(x, float) - d.a[0], np.asarray(n, float) - d.a[1]; return x * d.u[0] + n * d.u[1], x * d.v[0] + n * d.v[1]
    def has(d, line):
        """is a road on this bridge? Both its ends and its middle are by the line"""
        c = np.array([line.interpolate(t, normalized=True).coords[0][:2] for t in (0, .5, 1)]); s, o = d.along(c[:, 0], c[:, 1]); return bool((np.abs(o) <= d.reach).all() and (s > -d.reach).all() and (s < d.long + d.reach).all())
    def meet(d, height):
        """come down, or up, to the ground at both ends"""
        e = [d.a + d.u * s + d.v * d.middle for s in (0, d.long)]; d.off = tuple(float(height(np.array([q[0]]), np.array([q[1]]))[0]) - d.water - float(np.interp(s, d.S, d.Z)) for q, s in zip(e, (0, d.long))); return d
    def above(d, s):
        """how high the deck is above the water, `s` metres along it"""
        s = np.asarray(s, float); m = min(MEET, d.long); f = lambda t: (1 - np.clip(t / m, 0, 1)) ** 2 * (1 + 2 * np.clip(t / m, 0, 1)); return np.interp(s, d.S, d.Z) + d.off[0] * f(s) + d.off[1] * f(d.long - s)
    def at(d, x, n): return d.water + d.above(d.along(x, n)[0])
    def meta(d):
        """what the page is told of it (web/src/engine/decks.ts)"""
        e = np.arange(0, min(MEET, d.long / 2) + 1, 5.0); s = np.unique(np.concatenate([e, d.long - e, d.S[(d.S > 0) & (d.S < d.long)]]));      # where it bends to meet the ground, close enough for the page to draw straight lines between
        return dict(line=[[round(float(v), 2) for v in q] for q in (d.a, d.a + d.u * d.long)], middle=d.middle, half=d.half, heights=[[round(float(a), 1), round(float(b), 2)] for a, b in zip(s, d.water + d.above(s))])
    def banked(d, x, n, ground):
        """the ground with the banks the road climbs to the bridge on, where the ground the map has is too low for it. A bank falls away over twice its half width"""
        s, o = d.along(x, n); z = d.water + np.interp(s, d.S, d.Z)
        for a, b, w in d.banks: t = np.clip((np.abs(o - d.middle) - w) / w, 0, 1); ground = ground + np.maximum(z - ground, 0) * np.where((s >= a) & (s <= b), 1 - t * t * (3 - 2 * t), 0.0)
        return ground
    def site(d, by=0.0):
        """where those banks are, and `by` metres round them"""
        from shapely.geometry import Polygon
        at = lambda s, o: d.a + d.u * s + d.v * (d.middle + o); return shapely.union_all([Polygon([at(a - by, -2 * w - by), at(b + by, -2 * w - by), at(b + by, 2 * w + by), at(a - by, 2 * w + by)]) for a, b, w in d.banks] or [Polygon()])
    def stretches(d, p, inside):
        """[(first, last)] of the points of a road on it that a tile draws: a page leaves out a tile it does not see, with all that is in it, so a long bridge is cut where the tiles meet. `inside`: is the middle between each two points in this tile?"""
        m = inside((p[1:] + p[:-1]) / 2); e = np.flatnonzero(np.diff(np.concatenate([[0], m.astype(int), [0]]))); return list(zip(e[::2].tolist(), e[1::2].tolist()))

# ---------------------------------------------------------------------------------------------------- landmark models
def residual(footprint, model):
    """what of a building a hand-built model (x, n, radius, outline) does not cover, if enough to keep, else None"""
    from shapely.geometry import Point, Polygon
    mx, mn, r = model[:3]; cover = Point(mx, mn).buffer(max(r, 0.01), 32)
    if len(model) > 3 and model[3] is not None: cover = cover.union(shapely.affinity.translate(Polygon(model[3]), mx, mn))
    rest = footprint.difference(cover)
    return rest if rest.area > max(250.0, 0.1 * footprint.area) else None

def clears(m, x, n):
    """would a tree x east and n north of a hand-built model's middle grow up through it? "clear" says how far from the middle, or
    is the outline that must be free of trunks; a small model without one keeps most of its radius free."""
    from shapely.geometry import Point, Polygon
    c = m.get('clear') or (m['radius'] * .8 if m['radius'] < 12 else 0)
    return Polygon(c).contains(Point(x, n)) if isinstance(c, (list, tuple)) else math.hypot(x, n) < c

def replaces(models, x, n):
    """does a hand-built model stand where a building centred at (x, n) is? Models are (x, n, radius) or
    (x, n, radius, outline) with the outline relative to the model's centre; either one counts."""
    from shapely.geometry import Point, Polygon
    for m in models:
        mx, mn, r = m[:3]
        if math.hypot(x - mx, n - mn) <= r: return True
        if len(m) > 3 and m[3] is not None and Polygon(m[3]).contains(Point(x - mx, n - mn)): return True
    return False

def _cap(ring, z, up):
    t = earcut.triangulate_float64(np.asarray(ring, float), np.array([len(ring)], 'u4')).reshape(-1, 3)
    A = np.asarray(ring)[t]; cr = (A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])
    t = np.where(((cr < 0) == up)[:, None], t[:, ::-1], t); return t

def loft(rings, zs):
    """a closed solid through outlines (each counter-clockwise, all the same length) stacked at heights zs"""
    k = len(rings[0]); V = np.vstack([np.column_stack([np.asarray(r, float), np.full(k, z)]) for r, z in zip(rings, zs)])
    a = np.arange(k); j = (a + 1) % k; I = []
    for r in range(len(rings) - 1): n = r * k; I.append(np.column_stack([n + a, n + j, n + k + a, n + j, n + k + j, n + k + a]).reshape(-1))
    I.append(_cap(rings[0], zs[0], False).reshape(-1)); I.append((_cap(rings[-1], zs[-1], True) + (len(rings) - 1) * k).reshape(-1))
    return V, np.concatenate(I)

def lathe(profile, n=32, cx=0.0, cn=0.0):
    """a closed solid of revolution about (cx, cn): profile [(radius, z)] from the bottom centre round to the top centre"""
    ang = np.linspace(0, 2 * math.pi, n, endpoint=False); V, idx = [], []
    for r, z in profile:
        if r == 0: idx.append([len(V)]); V.append((cx, cn, z))
        else: idx.append(list(range(len(V), len(V) + n))); V.extend((cx + r * math.cos(a), cn + r * math.sin(a), z) for a in ang)
    I = []
    for A, Bv in zip(idx, idx[1:]):
        if len(A) == 1 and len(Bv) == 1: continue
        for j in range(n):
            j2 = (j + 1) % n
            if len(A) == 1: I += [A[0], Bv[j2], Bv[j]]
            elif len(Bv) == 1: I += [A[j], A[j2], Bv[0]]
            else: I += [A[j], A[j2], Bv[j], A[j2], Bv[j2], Bv[j]]
    return np.array(V, float), np.array(I, int)

def joins(coords, q, tol=1.0):
    """does a road join another's end at q? Joined ways share a node there; a road passing underneath does not."""
    c = np.asarray(coords, float)[:, :2]; return bool(len(c) and (np.hypot(c[:, 0] - q[0], c[:, 1] - q[1]) <= tol).any())

# ---------------------------------------------------------------------------------------------------- trees
# A tree's last number in the tile is group × 1000 + height in decimetres; group 0 is a tree of unknown kind (as before).
TREE = {'unknown': 0, 'broad': 1, 'oak': 2, 'airy': 3, 'columnar': 4, 'spruce': 5, 'pine': 6, 'flowering': 7, 'subalpine': 8}
def tree_code(group, h):
    return int(group) * 1000 + int(np.clip(round(h * 10), 20, 350))
