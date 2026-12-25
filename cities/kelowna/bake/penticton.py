"""Penticton's three hand-built landmarks: the PENTICTON sign on its hill, the S.S. Sicamous on the beach, and the Peach. Our own work: no
third-party model, nothing traced from a photograph of theirs. Read by landmarks.py. Local metres, x east, n north, z up.

  The sign   16.5 m high and 94 m wide: Canada's Historic Places, no. 6800. Where it lies and which way it runs: Copernicus Sentinel-2, the
             median of 46 clear days in the summers of 2025 and 2026, where the white is one bar 93 m long that runs 84 degrees north of
             east. The forms of the letters are ours: the picture has 10 m to a point, and shows none.
  The ship   69.3 m over all, 11.9 m wide, 53 feet from the main deck to the top of the pilot house: Canada's Historic Places, no. 6777, and
             the Penticton Herald of May 1914 (sssicamous.ca). How she lies, and how high each roof is and where it ends: the federal laser
             survey of 2018 (terrain.py SOURCE), which has the pilot house at 15.9 m. Windows, posts, rails, wheel and colours are ours.
  The Peach  4 m high and 5.3 m across, by the same survey. Its window, leaf and colours are ours."""
import math, numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
from solids import extrude, lathe, part_solid, TINT

WHITE, CELL = '#f4f4f0', 1000 / 32
# ---------------------------------------------------------------------------------------------------- the sign
SIGN, ALONG, HIGH, WIDE, STROKE, GAP, SLOPE = (-5570.0, -41304.6), 84.0, 16.5, 94.0, 2.7, 2.2, .885      # SLOPE: how much of a metre up the hill is a metre on the map
def letter(c, w, h=HIGH, s=STROKE):
    """a block letter, its foot at 0 and its left side at 0"""
    b = lambda *q: box(*q); post = lambda x: b(x, 0, x + s, h); bar = lambda y, to=w: b(0, y, to, y + s)
    if c == 'P': g = shapely.union_all([post(0), box(0, h * .42, w, h).buffer(-1.4).buffer(1.4).difference(box(s, h * .42 + s * .9, w - s, h - s * .9))])
    elif c == 'E': g = shapely.union_all([post(0), bar(0), bar(h / 2 - s / 2, w * .86), bar(h - s)])
    elif c == 'N': g = shapely.union_all([post(0), post(w - s), Polygon([(0, h), (s * 1.15, h), (w, 0), (w - s * 1.15, 0)])])
    elif c == 'T': g = b(w / 2 - s / 2, 0, w / 2 + s / 2, h).union(bar(h - s))
    elif c == 'I': g = post(0)
    else:
        g = b(0, 0, w, h).buffer(-3.2).buffer(3.2).difference(b(s, s, w - s, h - s).buffer(-1.2).buffer(1.2))
        if c == 'C': g = g.difference(b(w / 2, h * .32, w + 1, h * .68))
    return shapely.simplify(g, .08)
def word(text='PENTICTON'):
    """the letters side by side, centred on 0, as wide as the sign is"""
    w = (WIDE - GAP * (len(text) - 1) - STROKE * text.count('I')) / (len(text) - text.count('I')); u, out = -WIDE / 2, []
    for c in text: k = STROKE if c == 'I' else w; out.append(shapely.affinity.translate(letter(c, k), u, -HIGH / 2)); u += k + GAP
    return out
def folds(land):
    """the ground as it is drawn (tools/bake/lay.py, Ground.drawn): squares of CELL, each folded once from its south-east to its north-west corner"""
    def f(x, n):
        i, j = np.floor(x / CELL), np.floor(n / CELL); a, b = x / CELL - i, n / CELL - j; sw, se, nw, ne = (land((i + p) * CELL, (j + q) * CELL) for p, q in ((0, 0), (1, 0), (0, 1), (1, 1)))
        return np.where(a + b < 1, sw + (se - sw) * a + (nw - sw) * b, ne + (nw - ne) * (1 - a) + (se - ne) * (1 - b))
    return f
def sign(kit):
    def pieces(x, n, g, land=None):
        a = math.radians(ALONG); down = np.array([math.cos(a), math.sin(a)]); up = np.array([down[1], -down[0]]); out = []      # read from the west: the P is at the north end, and the letters stand up the hill, to the east
        top = folds(land) if land else lambda p, q: np.full(np.shape(p), g)
        lay = [shapely.transform(q, lambda v: (x, n) + v[:, :1] * -down + v[:, 1:] * SLOPE * up) for q in word()]; w, s, e, t = shapely.total_bounds(lay); at = np.arange
        cut = [LineString([(c, s - 9), (c, t + 9)]) for c in at(math.floor(w / CELL), e / CELL + 1) * CELL] + [LineString([(w - 9, c), (e + 9, c)]) for c in at(math.floor(s / CELL), t / CELL + 1) * CELL] + [LineString([(w - 99, c - w + 99), (e + 99, c - e - 99)]) for c in at(math.floor((w + s) / CELL), (e + t) / CELL + 1) * CELL]
        field = shapely.get_parts(shapely.polygonize([shapely.union_all([*cut, box(w - 5, s - 5, e + 5, t + 5).exterior])]))
        for q in lay:
            for p in shapely.get_parts(shapely.intersection(q, field)):
                if p.geom_type == 'Polygon' and p.area > .02: v, i = extrude(shapely.geometry.polygon.orient(p), 0, .55, .8); v = np.asarray(v, float).copy(); m = np.asarray(p.centroid.coords[0]); near = m + (v[:, :2] - m) * .999; v[:, 2] += top(near[:, 0], near[:, 1]); out.append((v, np.asarray(i).reshape(-1), 'structure', kit.paint(WHITE)))
        return out
    return pieces
def sign_outline(more=2.0):
    a = math.radians(ALONG); d, u = np.array([math.cos(a), math.sin(a)]), np.array([math.sin(a), -math.cos(a)]); p, q = WIDE / 2 + more, HIGH / 2 + more; return [tuple(d * s * p + u * r * q) for s, r in ((1, 1), (-1, 1), (-1, -1), (1, -1))]

def clearing():
    """the slope under the letters, for more.py: kept as grass, or the map's scrub would put a tree in the word"""
    return Polygon([(P[0] + SIGN[0], P[1] + SIGN[1]) for P in sign_outline(9)])

# ---------------------------------------------------------------------------------------------------- the ship
SHIP, HEAD = (-8229.5, -42860.8), 30.45                # her middle, and where the bow points, in degrees north of east
HALF = [(-30, 4.7), (-26, 5.5), (-20, 5.9), (-8, 5.95), (14, 5.95), (20, 5.7), (25, 4.9), (28, 4.2), (31, 3.2), (33.5, 1.9), (35, .7)]      # the hull: how far along from her middle, half its width there
def plank(a, b, more=0.0):
    """the hull's outline between two places along it, wider by `more` on each side"""
    u = np.array(sorted({a, b, *(p for p, _ in HALF if a < p < b), *np.arange(math.ceil(a / 3) * 3, b, 3)})); w = np.interp(u, *zip(*HALF)) + more; return Polygon([*zip(u, -w), *zip(u[::-1], w[::-1])])
def sheer(u): return 1.7 * np.clip((u - 12) / 22, 0, 1) ** 2 + .4 * np.clip((-12 - u) / 18, 0, 1) ** 2      # how the lower decks rise toward the ends
def ship(kit):
    def pieces(x, n, g, land=None):
        k = kit.Kit(); a = math.radians(HEAD); u = np.linspace(-30, 35, 14); base = max(float(land(x + math.cos(a) * q, n + math.sin(a) * q)) for q in u) - g + .45 if land else .6
        DARK, ROOF, DECK, RED, POST = '#33383a', '#b9b6ad', '#a08a68', '#6e2a20', '#e9e8e2'
        def add(vt, colour, style='structure', bend=True):
            v = np.asarray(vt[0], float).copy()
            if bend: v[:, 2] += sheer(v[:, 0])
            k.add((v, vt[1]), colour, style)
        def sides(a, b, z0, z1, step, wide, inset, colour=TINT['darkglass'], bend=True):
            """a row of windows along both sides"""
            for c in np.arange(a + step / 2, b, step):
                h = float(np.interp(c, *zip(*HALF))) - inset; [add(part_solid(box(c - wide / 2, s * h - .09, c + wide / 2, s * h + .09), z0, z1, below=0), colour, bend=bend) for s in (-1, 1)]
        def posts(a, b, z0, z1, step, inset=.12):
            for c in np.arange(a, b + .01, step): h = float(np.interp(c, *zip(*HALF))) - inset; [add(part_solid(box(c - .07, s * h - .07, c + .07, s * h + .07), z0, z1, below=0), POST) for s in (-1, 1)]
        def rail(a, b, z, back=False):
            """a white bulwark along the edge of a deck, open at its after end"""
            p = plank(a, b, .08); add(extrude(p.difference(plank(a - 1, b - .3, -.1)), z, z + 1.0, 0), WHITE)
        add(extrude(plank(-30, 35), -4.2, .25, 0), DARK); add(extrude(plank(-30, 35, .12), .02, .4, 0), WHITE)                               # the hull, sunk in the beach
        add(extrude(plank(-26, 24, -.25), .3, 3.35, 0), WHITE); sides(-25, 23, 1.3, 2.5, 2.4, 1.0, .22); posts(25.5, 33, .3, 3.35, 2.5)       # freight below, open at the bow
        add(extrude(plank(-27, 34, .25), 3.3, 3.55, 0), DECK); rail(14, 34, 3.55)                                                           # the saloon deck
        add(extrude(plank(-26, 26, -1.5), 3.5, 7.25, 0), WHITE, bend=False); sides(-25, 25, 4.9, 6.3, 1.9, .95, 1.47, bend=False); posts(-24, 27, 3.5, 7.25, 3)
        k.add(extrude(plank(-27, 28, .15), 7.2, 7.45, 0), ROOF)
        k.block(-19, -2.9, 5, 2.9, 7.4, 8.15, WHITE); k.block(-18.6, -2.97, 4.6, 2.97, 7.6, 8.0, TINT['darkglass']); k.add(part_solid(box(-19.4, -3.3, 5.4, 3.3), 8.15, 8.4, 'pyramidal', .22, below=0), ROOF)      # the skylights over the saloon
        k.add(extrude(plank(6, 24.5, -1.6), 7.4, 9.9, 0), WHITE); sides(6.6, 24, 8.3, 9.4, 1.7, 1.15, 1.57, bend=False); posts(6, 26, 7.4, 6.2 + 3.7, 3); k.add(extrude(plank(5, 27, .1), 9.85, 10.1, 0), ROOF)       # the observation deck
        k.block(10.2, -2.5, 23.6, 2.5, 10.05, 12.45, WHITE); [k.block(c, s * 2.5 - .08, c + .9, s * 2.5 + .08, 11.0, 11.9, TINT['darkglass']) for c in np.arange(11, 23, 1.9) for s in (-1, 1)]; k.block(9.8, -3.0, 24.2, 3.0, 12.4, 12.62, ROOF)      # the officers' cabins
        k.block(18.4, -2.1, 22.9, 2.1, 12.6, 15.2, WHITE); k.block(18.32, -2.18, 22.98, 2.18, 13.75, 14.75, TINT['darkglass']); k.add(part_solid(box(17.9, -2.6, 23.4, 2.6), 15.2, 15.95, 'pyramidal', .7, below=0), ROOF)      # the pilot house
        k.tube([(13.4, 0, 12.4), (13.4, 0, 14.7)], .72, DARK, 12); k.tube([(34.2, 0, 4.9), (34.6, 0, 10.6)], [.12, .065], POST, 6)                                       # her funnel, and the staff at the bow
        o, z, r = -30.4, 3.35, 3.45; t = np.linspace(0, 2 * math.pi, 17)                                                                                       # the wheel, and the box over it
        for w in (-4.1, -1.4, 1.4, 4.1): k.tube([(o + r * .86 * math.cos(q), w, z + r * .86 * math.sin(q)) for q in t], .13, RED, 5); [k.bar((o, w, z), (o + r * .9 * math.cos(q), w, z + r * .9 * math.sin(q)), .1, RED) for q in t[:-1:2]]
        for q in t[:-1]: c, s = math.cos(q), math.sin(q); k.bar((o + r * c, -4.3, z + r * s), (o + r * c, 4.3, z + r * s), .24, RED)
        k.tube([(o, -4.6, z), (o, 4.6, z)], .28, DARK, 8); [k.block(-34.2, s * 4.75 - .16, -26, s * 4.75 + .16, .9, 1.5, WHITE) for s in (-1, 1)]
        k.add(kit.sheet(lambda p, q: (o + 4.05 * math.cos(math.radians(12 + 88 * p) + math.pi / 2 - .22), (2 * q - 1) * 4.7, z + 4.05 * math.sin(math.radians(12 + 88 * p) + math.pi / 2 - .22)), 8, 1, .18), WHITE); k.block(-30.6, -4.7, -26, 4.7, 7.2, 7.44, WHITE)
        for s in (-1, 1): k.add(part_solid(box(-29.9, s * 4.62 - .08, -26, s * 4.62 + .08), 4.6, 7.2, below=0), WHITE)
        return [(v + (0, 0, base), i, s, c) for v, i, s, c in k.set(x, n, g, HEAD)]
    return pieces
def ship_outline(more=1.2):
    a = math.radians(HEAD); c, s = math.cos(a), math.sin(a); return [(u * c - w * s, u * s + w * c) for u, w in np.asarray(plank(-30, 35).union(box(-35, -5, -29, 5)).buffer(more, join_style='mitre').exterior.coords)[:-1]]

# ---------------------------------------------------------------------------------------------------- the Peach
PEACH = (-7237.8, -42803.4)
def peach(kit):
    def pieces(x, n, g):
        k, SKIN, LEAF = kit.Kit(), '#f2a451', '#4f8f3f'; R, z = 2.65, 1.45
        ball = lambda r, lo, hi, m=14: [(r * math.cos(q), z + r * .95 * math.sin(q)) for q in np.linspace(lo, hi, m)]; low = -math.asin(min(1, (z + .3) / (R * .95)))
        def dent(vt): v = np.asarray(vt[0], float).copy(); r = np.hypot(v[:, 0], v[:, 1]); q = np.arctan2(v[:, 1], v[:, 0]); s = 1 - .07 * np.exp(-((q - math.radians(20)) / .16) ** 2) * (r > .3); v[:, 0] *= s; v[:, 1] *= s; v[:, 2] -= .38 * np.exp(-(r / .75) ** 2) * (v[:, 2] > z); return v, vt[1]      # the crease down one side, and the hollow the stem stands in
        body = [(0, -.3), *ball(R, low, math.pi / 2)[:-1], (0, z + R * .95)]; k.add(dent(lathe(body, 44)), SKIN)
        k.block(-1.15, -R - .12, 1.15, -1.6, 1.0, 2.15, TINT['darkglass']); k.block(-1.35, -R - .55, 1.35, -1.9, .86, 1.0, WHITE)      # the window she serves from
        top = z + R * .95 - .35; k.tube([(0, 0, top - .1), (.05, .02, top + .35), (.18, .05, top + .7)], [.14, .11, .09], '#6b4a2b', 6)
        for d, m in ((200, 1.5), (330, 1.15)):
            e = math.radians(d); c, s = math.cos(e), math.sin(e); k.add(kit.sheet(lambda u, v: (c * m * u - s * (v - .5) * .95 * math.sin(math.pi * min(.97, u + .06)), s * m * u + c * (v - .5) * .95 * math.sin(math.pi * min(.97, u + .06)), top + .3 + .35 * math.sin(2.2 * u) - .1 * abs(2 * v - 1)), 6, 2, .13), LEAF)
        return k.set(x, n, g)
    return pieces

def models(kit, _m):
    return [_m('PENTICTON sign', *SIGN, 48, sign(kit), land=True, clear=sign_outline(6)), _m('SS Sicamous', *SHIP, 30, ship(kit), land=True, outline=ship_outline(), clear=ship_outline(2.5)), _m('The Peach', *PEACH, 5, peach(kit), clear=4.5)]
