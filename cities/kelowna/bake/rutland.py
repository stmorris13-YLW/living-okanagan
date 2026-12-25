"""Rutland's landmarks, built by hand (our own work: no third-party models, and nothing traced from a photograph). Outlines and heights
are the City of Kelowna's open building outlines; the shapes come from the written descriptions in its heritage register, and what no
source gives is our own reading: city.json "landmarks" says so on each card. Read by landmarks.py, in its frame: local metres,
x east, n north, z up."""
import math, numpy as np
from shapely.geometry import LineString, Point, Polygon, box
from solids import extrude, lathe, TINT

DARK, TRIM, GLASS = '#3a3d40', '#e8e2d4', '#26303a'

def roof(x0, y0, x1, y1, eave, ridge, hip=0.0, over=.45, along=None):
    """A gabled roof over a rectangle, its ridge along the long side (or along 'x' or 'y'); hip draws the ends of the ridge in by that much.
    A closed solid, so it can overhang the walls."""
    x0, y0, x1, y1 = x0 - over, y0 - over, x1 + over, y1 + over; lx = along == 'x' if along else x1 - x0 >= y1 - y0
    if lx: m = (y0 + y1) / 2; r = [(x0 + hip, m, ridge), (x1 - hip, m, ridge)]; c = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    else: m = (x0 + x1) / 2; r = [(m, y0 + hip, ridge), (m, y1 - hip, ridge)]; c = [(x1, y0), (x1, y1), (x0, y1), (x0, y0)]
    V = np.array([(*q, eave) for q in c] + [(*q, eave - .18) for q in c] + r, float)          # 0-3 the eave, 4-7 under it, 8 and 9 the ridge
    T = [(0, 1, 9), (0, 9, 8), (2, 3, 8), (2, 8, 9), (1, 2, 9), (3, 0, 8), (4, 6, 5), (4, 7, 6)]
    for i in range(4): j = (i + 1) % 4; T += [(4 + i, 4 + j, j), (4 + i, j, i)]
    return V, np.array(T).reshape(-1)
def gable_wall(k, x0, y0, x1, y1, eave, ridge, colour, along='x', below=1.0):
    """walls to the eave and the two pointed ends under a gabled roof whose ridge runs along x or y"""
    k.add(extrude(box(x0, y0, x1, y1), 0, eave, below), colour); a, b = (x0, x1) if along == 'x' else (y0, y1); lo, hi = (y0, y1) if along == 'x' else (x0, x1)
    P = [(a, lo, eave), (a, hi, eave), (a, (lo + hi) / 2, ridge), (b, lo, eave), (b, hi, eave), (b, (lo + hi) / 2, ridge)]; T = np.array([(0, 2, 1), (3, 4, 5), (0, 3, 5), (0, 5, 2), (1, 2, 5), (1, 5, 4)])
    if along != 'x': P = [(q[1], q[0], q[2]) for q in P]; T = T[:, ::-1]
    k.add((np.array(P, float), T.reshape(-1)), colour)
def opening(k, x, y, z0, w, h, face, colour=GLASS, arch=0.0, trim=TRIM, deep=.14, lit='glass'):
    """a window or door standing a little proud of a wall that faces 'e', 'w', 'n' or 's', its head an arc `arch` high, over a sill;
    glass is lit as an office is (lit='glass': hardly at night) or as a home is (lit='modern': most of the evening)"""
    a = np.linspace(0, math.pi, 9); head = [(-w / 2 * -math.cos(t), z0 + h - arch + arch * math.sin(t)) for t in a] if arch else [(-w / 2, z0 + h), (w / 2, z0 + h)]
    ring = [(w / 2, z0), (-w / 2, z0)] + sorted(head); s = 1 if face in 'en' else -1; n = len(ring); ax = face in 'ew'
    def at(u, z, o): return (x + s * o, y + u, z) if ax else (x + u, y + s * o, z)
    V = np.array([at(u, z, o) for o in (-.05, deep) for u, z in ring]); C = np.array([at(0, z0 + h / 2, o) for o in (-.05, deep)]); V = np.vstack([V, C]); T = []
    for i in range(n): j = (i + 1) % n; T += [(i, j, n + j), (i, n + j, n + i), (2 * n, j, i), (2 * n + 1, n + i, n + j)]
    T = np.array(T); A = V[T]; out = np.einsum('ij,ij->i', np.cross(A[:, 1] - A[:, 0], A[:, 2] - A[:, 0]), A.mean(1) - V.mean(0)); T[out < 0] = T[out < 0][:, ::-1]
    k.add((V, T.reshape(-1)), *((TINT['darkglass'], lit) if colour == GLASS else (colour,)))
    if trim: q = [at(-w / 2 - .12, 0, -.05), at(w / 2 + .12, 0, deep + .1)]; k.block(min(q[0][0], q[1][0]), min(q[0][1], q[1][1]), max(q[0][0], q[1][0]), max(q[0][1], q[1][1]), z0 - .2, z0, trim)

def chute(path, wide, thick=.15):
    """a slide running east: a band of that width along a path"""
    P = np.asarray(path, float); n = len(P); V = np.vstack([P + (0, s * wide / 2, z) for s in (-1, 1) for z in (0, thick)]); T = [(0, 2 * n, 3 * n), (0, 3 * n, n), (n - 1, 4 * n - 1, 3 * n - 1), (n - 1, 2 * n - 1, 4 * n - 1)]      # right under, right top, left under, left top
    for i in range(n - 1): T += [(n + i, n + i + 1, 3 * n + i + 1), (n + i, 3 * n + i + 1, 3 * n + i), (i, 2 * n + i + 1, i + 1), (i, 2 * n + i, 2 * n + i + 1), (i, i + 1, n + i + 1), (i, n + i + 1, n + i), (2 * n + i, 3 * n + i + 1, 2 * n + i + 1), (2 * n + i, 3 * n + i, 3 * n + i + 1)]
    return V, np.array(T).reshape(-1)

# ---------------------------------------------------------------------------------------------------- St. Aidan's Church
def st_aidans(Kit):
    """the church of 1933 lying west to east, its crenellated entry to Rutland Road, and the two annexes added when it was moved"""
    def pieces(x, n, g):
        k, W, R = Kit(), '#e6e0d0', '#54565a'; e, top = 3.7, 6.85
        gable_wall(k, -11.1, -1.6, 8.3, 6.5, e, top - .15, W); k.add(roof(-11.1, -1.6, 8.3, 6.5, e, top, along='x'), R)
        for y0, y1, end in ((6.5, 12.1, 'n'), (-12.4, -1.6, 's')):                                # an annex each side, lower than the church
            yc0, yc1 = (y0 - 4, y1) if end == 'n' else (y0, y1 + 4); gable_wall(k, -2.9, yc0, 8.1, yc1, 3.1, 5.7, W, 'y'); k.add(roof(-2.9, yc0, 8.1, yc1, 3.1, 5.85, along='y'), R)
            for px in (-.2, 5.4): opening(k, px, y1 if end == 'n' else y0, 1.0, 1.3, 1.5, end)
        for py in (-10.2, -7, -3.8, 9.3): opening(k, 8.1, py, 1.0, 1.2, 1.5, 'e'); opening(k, -2.9, py, 1.0, 1.2, 1.5, 'w')
        for px in (-9.4, -6.8, -4.6): opening(k, px, 6.5, 1.2, .8, 1.9, 'n', arch=.4); opening(k, px, -1.6, 1.2, .8, 1.9, 's', arch=.4)
        opening(k, -11.1, 2.45, 1.5, 1.6, 2.2, 'w', arch=.7)
        c = 2.45; k.add(extrude(box(8.3, c - 2.1, 10.7, c + 2.1), 0, 4.7, 1.0), W)                       # the entry, with its battlements
        for px in (8.5, 9.5, 10.5):
            for s in (-1, 1): k.block(px - .22, c + s * 1.95 - .17, px + .22, c + s * 1.95 + .17, 4.7, 5.25, W)
        for py in (-1, 0, 1): k.block(10.35, c + py - .25, 10.7, c + py + .25, 4.7, 5.25, W)
        opening(k, 10.7, c, .3, 1.7, 2.7, 'e', '#6b4527', arch=.85, trim=None); k.add(extrude(box(10.7, c - 3.2, 12.1, c + 3.2), 0, .3, 1.0), '#b9b2a4'); return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- the brick school of 1913
def brick_school(Kit):
    """two storeys on a high base, H-shaped: a classroom wing either side of a recessed entry that faces Rutland Road"""
    def pieces(x, n, g):
        k, B, R = Kit(), '#85503f', '#4c4644'; e, S = 8.2, '#c9c1b0'; WX, WY, C = 9.65, 14.35, 4.6
        for s in (-1, 1): y0, y1 = sorted((s * C, s * WY)); k.add(extrude(box(-WX, y0, WX, y1), 0, e, 1.0), B); k.add(extrude(box(-WX - .1, y0 - .1, WX + .1, y1 + .1), 0, .9, 1.0), S); k.add(roof(-WX, y0, WX, y1, e, 11.3, hip=5.0, over=.6), R)
        gable_wall(k, -WX + 2.2, -C - 3, WX - 2.2, C + 3, e, 11.9, B, 'y'); k.add(roof(-WX + 2.2, -C - 3, WX - 2.2, C + 3, e, 12.1, over=.5, along='y'), R)      # the middle, higher than the wings
        k.add(extrude(box(-WX + 2.1, -C, WX - 2.1, C), 0, .9, 1.0), S); k.block(-.6, -.6, .6, .6, 11, 13.6, B); k.block(-.75, -.75, .75, .75, 13.6, 13.85, S)
        for z in (1.6, 5.0):                                                                          # tall windows under segmental arches
            for s in (-1, 1):
                for u in (-3.3, -1.1, 1.1, 3.3): opening(k, WX, s * 9.5 + u, z, 1.25, 2.3, 'e', arch=.3, lit='modern'); opening(k, -WX, s * 9.5 + u, z, 1.25, 2.3, 'w', arch=.3, lit='modern')
                for px in (-7, -4.2, -1.4, 1.4, 4.2, 7): opening(k, px, s * WY, z, 1.25, 2.3, 'n' if s > 0 else 's', arch=.3, lit='modern')
            for u in (-2.9, 2.9): opening(k, WX - 2.2, u, z, 1.1, 2.1, 'e', arch=.3, lit='modern'); opening(k, 2.2 - WX, u, z, 1.1, 2.1, 'w', arch=.3, lit='modern')
        opening(k, WX - 2.2, 0, 5.0, 1.9, 2.3, 'e', arch=.3, lit='modern'); opening(k, WX - 2.2, 0, 1.0, 2.2, 3.0, 'e', '#5b3a26', arch=.6, trim=None)
        for i in range(5): k.add(extrude(box(WX - 2.2, -1.9, WX + .9 - i * .45, 1.9), 0, .2 + i * .2, 1.0), S)           # the steps
        return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- Rutland Centennial Park
def orchard_play(Kit):
    """the accessible playground with its orchard theme: a ramp to a deck between trees, a slide, swings, a spinner and apple bins to climb"""
    def pieces(x, n, g):
        k, W, L, A = Kit(), '#8a6239', '#4f9a4a', '#c8322b'
        def tree(px, py, h, r):
            k.tube([(px, py, 0), (px, py, h)], .2, '#6b4a2e', 7)
            for dx, dy, dz, s in ((0, 0, 0, 1), (.55 * r, .2 * r, -.25 * r, .7), (-.45 * r, .4 * r, -.2 * r, .7), (-.1 * r, -.55 * r, -.25 * r, .7)): k.add(lathe([(0, h + dz - .5 * r * s), (.8 * r * s, h + dz - .3 * r * s), (r * s, h + dz + .1 * r * s), (.7 * r * s, h + dz + .55 * r * s), (0, h + dz + .75 * r * s)], 10, px + dx, py + dy), L)
            for i in range(7): a = i * 2.4; k.add(lathe([(0, h - .45), (.17, h - .3), (0, h - .12)], 6, px + r * .95 * math.cos(a), py + r * .95 * math.sin(a)), A)
        def rail(a, b, z0, z1):
            for h in (.5, .95): k.bar((*a, z0 + h), (*b, z1 + h), .065, W)
            for t in np.linspace(0, 1, max(2, int(math.dist(a, b) // 1.6) + 1)): q = [a[i] + (b[i] - a[i]) * t for i in (0, 1)]; z = z0 + (z1 - z0) * t; k.bar((*q, 0), (*q, z + .95), .07, W)
        k.block(-3, -1.5, 1.5, 1.5, 1.05, 1.2, W); k.add((np.array([(-9.6, 0, 0), (-9.6, 1.5, 0), (-3, 1.5, 1.2), (-3, 0, 1.2), (-3, 0, 0), (-3, 1.5, 0)], float), np.array([0, 2, 1, 0, 3, 2, 0, 4, 3, 1, 2, 5, 4, 5, 2, 4, 2, 3, 0, 1, 5, 0, 5, 4])), '#b08a5a')
        rail((-9.6, 0), (-3, 0), 0, 1.2); rail((-9.6, 1.5), (-3, 1.5), 0, 1.2); rail((-3, -1.5), (1.5, -1.5), 1.2, 1.2); rail((-3, 1.5), (.2, 1.5), 1.2, 1.2); tree(-3.2, -2.1, 3.9, 1.5); tree(1.9, 1.9, 3.5, 1.3)
        k.add(chute([(1.5 + 3.4 * u, -.4, 1.05 * (1 - u) ** 1.3 + .15) for u in np.linspace(0, 1, 8)], 1.0), '#f0b51e')
        for px, py, z in ((-1.5, 5, 0), (0, 5.2, 0), (-.8, 6.4, 0), (-.8, 5.4, .8)):                      # the bins apples are picked into
            for i in range(3): k.block(px - .6, py - .6, px + .6, py + .6, z + .04 + i * .26, z + .24 + i * .26, W)
        for sx in (-6.4, -1.2): k.bar((sx, -9.6, 0), (sx, -8.4, 2.6), .08, L); k.bar((sx, -7.2, 0), (sx, -8.4, 2.6), .08, L)
        k.bar((-6.4, -8.4, 2.6), (-1.2, -8.4, 2.6), .09, L)
        for sx in (-5.2, -2.4):
            for d in (-.25, .25): k.bar((sx + d, -8.4, 2.6), (sx + d, -8.4, .6), .065, '#2b2b2b')
            k.block(sx - .35, -8.6, sx + .35, -8.2, .5, .64, A)
        k.disc(4.6, -4.8, 1.5, .05, .2, A, 20); k.bar((4.6, -4.8, .2), (4.6, -4.8, 1.2), .08, W); k.tube([(4.6 + .7 * math.cos(t), -4.8 + .7 * math.sin(t), 1.1) for t in np.linspace(0, 2 * math.pi, 13)], .065, W, 5); return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- Rutland Centennial Hall
def centennial_hall(Kit):
    """a wide gabled hall lying west to east, two low rooms at the front with the way in between them, to Shepherd Road, and a door to Roxby Square"""
    def pieces(x, n, g):
        k, W, B, R, P = Kit(), '#d9d2c2', '#7d6a58', '#5b6166', '#efece4'; e, top, f = 4.6, 7.2, 8.4
        gable_wall(k, -18.9, -11.1, 19.3, f, e, top - .15, W, 'x', 1.6); k.add(roof(-18.9, -11.1, 19.3, f, e, top, over=.7, along='x'), R); k.add(extrude(box(-19, -11.2, 19.4, f + .1), 0, 1.0, 1.6), B)
        for x0, x1 in ((-18.9, -10.6), (11.3, 19.3)):
            k.add(extrude(box(x0, f - .3, x1, 11.7), 0, 3.5, 1.6), W); k.add(extrude(box(x0 - .1, f - .3, x1 + .1, 11.8), 0, 1.0, 1.6), B); k.block(x0 - .25, f, x1 + .25, 11.95, 3.5, 3.8, R)
            for px in (x0 + 2.2, x1 - 2.2): opening(k, px, 11.7, 1.3, 2.0, 1.5, 'n', lit='modern')
        k.block(-10.6, f, 11.3, 11.9, 3.1, 3.45, P); k.add(extrude(box(-10.6, f, 11.3, 12.1), -.5, .02, 1.0), '#b9b2a4')                    # the canopy, and the porch under it
        for px in (-7, -2.3, 3, 7.7): k.tube([(px, 11.5, 0), (px, 11.5, 3.1)], .14, P, 8)
        for px in (-3.6, 0.35, 4.3): opening(k, px, f, .05, 3.0, 2.7, 'n', trim=None, lit='modern', deep=.2)
        for px in (-8.4, 9.1): opening(k, px, f, 1.3, 2.2, 1.4, 'n', lit='modern')
        for px in (-14, -8.4, -2.8, 2.8, 8.4, 14): opening(k, px, -11.1, 2.3, 2.4, 1.3, 's', lit='modern')
        opening(k, -18.9, -1.3, .05, 2.4, 2.5, 'w', trim=None, lit='modern', deep=.2); k.block(-20.0, -3.1, -18.9, .5, 2.75, 2.95, P); opening(k, -18.9, -1.3, 4.6, 2.0, 1.1, 'w', lit='modern')
        opening(k, 19.3, 4.5, .05, 1.6, 2.3, 'e', '#6d747a', trim=None); return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- Roxby Square
LIGHTS = [(3.4, -11.7), (-3.1, -10.1), (-.4, -5.8), (1.7, -2.3), (-3.3, -.6), (2.7, 4.7), (0, 7.9)]              # the City's survey of its street lights has these seven
SQUARE = [(-12.3, -17.6), (6.3, -17.7), (8.8, -16.8), (10.2, -15.1), (11.5, -11.7), (11.5, 18.3), (-12.1, 18.5)]        # the City's outline of the park
def roxby_square(Kit):
    """a paved floor winding between metal trees, which stand where the square's seven lights do; round the fir a bench, and banners to the highway"""
    def pieces(x, n, g):
        k, M, S, D = Kit(), '#a7adb0', '#c4b9a5', '#8f7f6d'; path = LineString([(-5.5, -22), (-1, -11), (.3, -5), (-.6, 1), (0, 7.5), (-4, 22)]); lot = Polygon(SQUARE)
        k.add(extrude(path.buffer(4.6) & lot, 0, .12, 1.0), S); k.add(extrude(path.buffer(1.1) & lot, 0, .22, 1.0), D)
        for i, (px, py) in enumerate(LIGHTS):
            h = 4.3 + .35 * (i % 3); k.disc(px, py, .55, 0, .3, D, 12); k.tube([(px, py, 0), (px + .05, py, h * .55), (px, py, h)], [.13, .1, .07], M, 6)
            for j in range(6):                                                                          # branches, each ending in a leaf of sheet metal
                a = j * math.pi / 3 + i * .7; c, d = math.cos(a), math.sin(a); z = h * (.52 + .07 * (j % 3)); r = 1.5 - .2 * (j % 3); q = (px + r * c, py + r * d, z + 1.0); k.bar((px, py, z), q, .07, M)
                L = Polygon([(q[0] - .5 * c, q[1] - .5 * d), (q[0] - .28 * d, q[1] + .28 * c), (q[0] + .55 * c, q[1] + .55 * d), (q[0] + .28 * d, q[1] - .28 * c)]); k.add(extrude(L, q[2] - .06, q[2] + .07, 0), '#6fae5a' if (i + j) % 3 else '#d9a23a')
        k.add(extrude(Point(-2, 7.9).buffer(1.7, quad_segs=5).difference(Point(-2, 7.9).buffer(1.15, quad_segs=5)), 0, .55, 1.0), D)
        for px, py, a in ((-3.9, -5.5, 1.3), (4.0, -7.4, 1.5), (3.2, .9, 1.9), (-4.0, 3.2, 1.7)):
            u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); c = np.array([px, py]); seat = lambda l, w: Polygon([c - u * l - v * w, c + u * l - v * w, c + u * l + v * w, c - u * l + v * w]); k.add(extrude(seat(.9, .24), .42, .55, 0), '#8a6239'); k.add(extrude(seat(.7, .14), 0, .42, .3), M)
        for px, col in ((-9.5, '#2f7f86'), (-1.2, '#c8322b'), (7.4, '#d98a1f')):
            k.tube([(px, -16.4, -.3), (px, -16.4, 5)], .08, M, 6); k.block(px + .1, -16.46, px + 1.0, -16.34, 2.6, 4.8, col)
        return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- Okanagan Sikh Temple
TEMPLE = [(24.7, 15.4), (-10.8, 15.4), (-10.8, 11), (-14.8, 11), (-14.8, 9.5), (-18.9, 9.5), (-18.9, 5.9), (-28, 5.9), (-28, -5.2), (-18.7, -5.2), (-18.7, -9), (-14.5, -9),      # the City's outline
          (-14.5, -10.4), (-7.2, -10.4), (-7.2, -11.4), (-3.2, -11.4), (-3.2, -15.1), (15.3, -15.1), (15.3, -13.2), (21.1, -13.2), (21.1, -11.2), (27.2, -11.2), (27.2, 7.9), (24.7, 7.9)]
def sikh_temple(Kit):
    """a pale hall on a slope that falls east, its way in at the narrow end toward Rutland Road; over the middle a gold dome on a drum, and small domes at the corners"""
    def pieces(x, n, g):
        k, W, B, G, R, T = Kit(), '#ece7da', '#b9ad98', '#d9a21f', '#a8322c', '#d8d2c4'; ground = Polygon(TEMPLE)
        k.add(extrude(ground, 0, 8.0, 3.2), W); k.add(extrude(ground.buffer(.12, join_style='mitre'), 0, 1.6, 3.2), B)
        k.add(extrude(ground.buffer(.35, join_style='mitre'), 7.55, 7.95, 0), T); k.add(extrude(ground.buffer(.1, join_style='mitre') - ground.buffer(-.35, join_style='mitre'), 7.95, 8.6, 0), W)          # a cornice, and the parapet over it
        def dome(px, py, z, r, h, colour, sides=20):                                                 # swelling a little past its drum, then drawn up to a point
            k.add(lathe([(0, z), (r * .92, z), (r * 1.04, z + h * .16), (r * 1.03, z + h * .32), (r * .86, z + h * .52), (r * .52, z + h * .72), (r * .2, z + h * .86), (0, z + h)], sides, px, py), colour)
        for (ax, ay), (bx, by) in zip(TEMPLE, TEMPLE[1:] + TEMPLE[:1]):
            l = math.hypot(bx - ax, by - ay); dx, dy = (bx - ax) / l, (by - ay) / l; face = ('e' if dy > 0 else 'w') if abs(dy) > .5 else 'n' if -dx > 0 else 's'; m = int((l - 1.2) // 3.3)
            if l < 5 or face == 'w' and ax < -20: continue
            for i in range(m):
                t = l / 2 + (i - (m - 1) / 2) * 3.3; px, py = ax + dx * t, ay + dy * t
                opening(k, px, py, 2.2, 1.3, 1.7, face, lit='modern'); opening(k, px, py, 4.9, 1.3, 2.1, face, arch=.6, lit='modern')
                if px > 6 and face == 'n': opening(k, px, py, -.4, 1.3, 1.3, face, lit='modern')                                 # the lower floor, where the slope lays it bare
        k.add(extrude(box(-2.5, -8.5, 16.5, 8.9), 7.7, 10.4, 0), W); k.add(extrude(box(-2.8, -8.8, 16.8, 9.2), 10.1, 10.5, 0), T)
        cx, cy = 7, .2; k.disc(cx, cy, 5.0, 10.3, 12.2, W, 32); k.disc(cx, cy, 5.25, 12.0, 12.35, T, 32); dome(cx, cy, 12.3, 4.7, 4.1, G, 28); k.tube([(cx, cy, 16.2), (cx, cy, 17.0)], .09, G, 6)
        for i in range(8): a = (i + .5) * math.pi / 4; k.tube([(cx + 5.02 * math.cos(a), cy + 5.02 * math.sin(a), 10.5), (cx + 5.02 * math.cos(a), cy + 5.02 * math.sin(a), 12.0)], .22, G, 6)
        for px in (-1.2, 15.2):
            for py in (-7.2, 7.6): k.disc(px, py, 1.15, 10.4, 11.3, W, 16); dome(px, py, 11.3, 1.25, 1.9, R, 14); k.tube([(px, py, 13.1), (px, py, 13.6)], .07, G, 6)
        f = 1.45; k.add(extrude(box(-31.6, -5.4, -28, 6.1), 0, f, 2.5), T)                                  # the porch, at the level of the ground on that side
        for py in (-4.8, -1.9, 2.6, 5.5): k.tube([(-31, py, f), (-31, py, 5.6)], .24, W, 10)
        k.block(-31.8, -5.6, -28, 6.3, 5.6, 6.3, W); k.block(-31.95, -5.75, -28, 6.45, 6.3, 6.5, G)
        opening(k, -28, .35, f, 3.2, 3.3, 'w', arch=.9, trim=None, lit='modern', deep=.2)
        for py in (-3.4, 4.1): opening(k, -28, py, f + .8, 1.3, 2.2, 'w', arch=.6, lit='modern')
        for py in (-4.3, 5.0): k.disc(-26.8, py, .95, 8.0, 9.2, W, 16); dome(-26.8, py, 9.2, 1.05, 1.7, R, 14); k.tube([(-26.8, py, 10.8), (-26.8, py, 11.3)], .07, G, 6)
        return k.set(x, n, g)
    return pieces

# ---------------------------------------------------------------------------------------------------- Ben Lee Park
SPLASH = [(-15, 16), (-22, 16), (-25, 10), (-27, -3), (-21, -8), (-13, -8), (-1, -14), (12, -16), (22, -13), (27, -7), (26, 1), (23, 8), (18, 12), (12, 12), (2, 11), (-7, 12)]      # the map's two play areas
SWINGS = [(-11, 12), (-11, 1), (-10, -8), (-5, -13), (3, -18), (9, -15), (11, -7), (11, 4), (3, 14), (-4, 16)]
def lean(parts, x, n, e=0.0, u=0.0):
    """a model laid on sloping ground: it rises e metres in each metre east and u in each metre north"""
    return [(np.column_stack([v[:, :2], v[:, 2] + (v[:, 0] - x) * e + (v[:, 1] - n) * u]), t, s, c) for v, t, s, c in parts]
def waterpark(Kit):
    """a wet floor with what the City names there: a tower to climb, a tall sling soaker, water cannons, a frog, animals that spray, an umbrella, and posts"""
    def pieces(x, n, g):
        k, A, M = Kit(), Polygon(SPLASH).buffer(-1.2), '#dfe5e8'; Y, R, B, L, O = '#f0b51e', '#c8322b', '#2b6fb3', '#4f9a4a', '#e07b28'
        k.add(extrude(A, 0, .16, .8), '#8fb9c6')
        for cx, cy, r, c in ((-15, 4, 5.6, '#5fa3b8'), (1, -1, 6.2, '#e3d3a0'), (15, -3, 5.8, '#5fa3b8')): k.add(extrude(Point(cx, cy).buffer(r, quad_segs=7) & A, 0, .22, .3), c)
        for i, (px, py) in enumerate(((-1.6, -2.6), (3.6, -2.6), (3.6, 1.6), (-1.6, 1.6))): k.tube([(px, py, 0), (px, py, 5.2)], .14, (Y, R, B, L)[i], 8)                          # the tower: two decks, a roof and a slide
        k.block(-1.8, -2.8, 3.8, 1.8, 1.55, 1.72, B); k.block(.6, -2.8, 3.8, 1.8, 2.75, 2.92, R); k.add(lathe([(0, 5.0), (3.7, 5.0), (1.9, 6.0), (0, 6.7)], 8, 1, -.5), Y)
        for (a, b, z) in (((-1.6, -2.6), (3.6, -2.6), 1.7), ((-1.6, 1.6), (3.6, 1.6), 1.7), ((3.6, -2.6), (3.6, 1.6), 2.9)):
            for h in (.5, .95): k.bar((*a, z + h), (*b, z + h), .07, M)
        for i in range(5): k.block(-2.2 - .42 * (4 - i), -1.4, -1.8 - .42 * (4 - i), .4, .16, .42 + i * .28, B)
        k.add(chute([(3.8 + 4.4 * t, -.5, 2.55 * (1 - t) ** 1.25 + .3) for t in np.linspace(0, 1, 9)], 1.1), Y)
        k.tube([(-15, 6.5, 0), (-15, 6.5, 3.6)], .16, R, 8); k.tube([(-16.6, 6.5, 3.1), (-15, 6.5, 3.6), (-13.4, 6.5, 3.1)], .1, R, 6)                                         # the sling soaker, twelve feet high
        for sx in (-16.6, -13.4): k.add(lathe([(0, 2.1), (.35, 2.15), (.5, 2.85), (0, 2.9)], 12, sx, 6.5), Y); k.tube([(sx, 6.5, 2.85), (sx, 6.5, 3.15)], .065, M, 5)
        k.tube([(14, -8, 0), (14, -8, 3.0)], .13, B, 8); k.add(lathe([(0, 2.8), (2.1, 2.7), (1.5, 3.3), (0, 3.7)], 16, 14, -8), O)                                              # the umbrella
        k.add(lathe([(0, .16), (1.0, .16), (1.15, .7), (.8, 1.35), (0, 1.55)], 14, 17.5, 2.5), L)                                                              # the frog
        for d in (-.45, .45): k.add(lathe([(0, 1.3), (.27, 1.45), (.27, 1.75), (0, 1.9)], 10, 17.2, 2.5 + d), L)
        for px, py, c in ((-19.5, 1, O), (-14.5, -1.5, Y), (9.5, -9.5, L)):                                                                                         # animals: a body, a neck and a head
            k.add(lathe([(0, .16), (.55, .2), (.62, .6), (.3, 1.0), (0, 1.05)], 12, px, py), c); k.tube([(px, py, .8), (px + .25, py, 1.6), (px + .7, py, 1.75)], [.2, .16, .13], c, 8)
        for px, py, c in ((-9, 2, B), (8.5, 4.5, R), (20.5, -4, Y)): k.tube([(px, py, 0), (px, py, 1.05)], .12, M, 8); k.tube([(px - .1, py, 1.05), (px + .75, py, 1.45)], [.17, .1], c, 8)            # the cannons
        for i in range(4): k.tube([(-12 + i * 1.5, -5.4 + 1.5 * math.cos(t) + i * .5, .1 + 2.3 * math.sin(t)) for t in np.linspace(0, math.pi, 9)], .1, (B, Y, R, L)[i], 6)          # hoops to run through
        return lean(k.set(x, n, g), x, n, 0.0, -.033)
    return pieces
def ben_lee_play(Kit):
    """a play structure with a ramp, swings, one of them a platform for a wheelchair, and a spinner"""
    def pieces(x, n, g):
        k, W, B, R, Y = Kit(), '#8a6239', '#2b6fb3', '#c8322b', '#f0b51e'; k.add(extrude(Polygon(SWINGS).buffer(-.8), 0, .1, 1.2), '#b98f5e')
        for px, py, z, c in ((-3, 6, 1.5, B), (1.5, 6, 2.0, R)):
            for sx in (-1.1, 1.1):
                for sy in (-1.1, 1.1): k.block(px + sx - .09, py + sy - .09, px + sx + .09, py + sy + .09, 0, z + 2.1, W)
            k.block(px - 1.2, py - 1.2, px + 1.2, py + 1.2, z - .15, z, W); k.add(lathe([(0, z + 2), (1.9, z + 2), (0, z + 3.1)], 4, px, py), c)
        k.block(-1.9, 5.4, .4, 6.6, 1.5, 1.65, W); k.add(chute([(2.7 + 3.0 * t, 6, 1.85 * (1 - t) ** 1.25 + .2) for t in np.linspace(0, 1, 8)], .9), Y)
        k.add(chute([(-9.2 + 5.0 * t, 6, .1 + 1.25 * t) for t in np.linspace(0, 1, 3)], 1.5), W)
        for sy in (-9.5, -5.2, -.9): k.bar((-1.4, sy, 0), (0, sy, 2.6), .08, B); k.bar((1.4, sy, 0), (0, sy, 2.6), .08, B)
        k.bar((0, -9.5, 2.6), (0, -.9, 2.6), .09, B)
        for sy in (-8.3, -6.5):
            for d in (-.25, .25): k.bar((0, sy + d, 2.6), (0, sy + d, .6), .065, '#2b2b2b')
            k.block(-.2, sy - .35, .2, sy + .35, .5, .64, R)
        for dx in (-.55, .55):
            for d in (-.6, .6): k.bar((dx * .2, -3 + d, 2.6), (dx, -3 + d, .3), .065, '#5c5e60')
        k.block(-.75, -3.75, .75, -2.25, .2, .34, Y)
        k.disc(6.2, -3.5, 1.4, .1, .28, R, 20); k.tube([(6.2 + .8 * math.cos(t), -3.5 + .8 * math.sin(t), 1.0) for t in np.linspace(0, 2 * math.pi, 13)], .065, B, 5); k.bar((6.2, -3.5, .2), (6.2, -3.5, 1.05), .08, B)
        return lean(k.set(x, n, g), x, n, .081, 0.0)
    return pieces

# ---------------------------------------------------------------------------------------------------- the bike track in Rutland Recreation Park
TRACK = [(1, 69), (-3, 65), (-5, 52), (-13, 41), (-21, 42), (-29, 11), (-31, -61), (28, -62), (29, 59), (18, 70)]              # the map's outline of it
LAY = np.array([[0, -.1, -.3, -.9, -1, -1, -1, -1], [0, 0, 0, 0, -.7, -.9, -1, -1], [.2, 0, 0, 0, -.4, -.7, -.9, -1], [.2, 0, 0, 0, 0, -.4, -.8, -1], [.2, 0, 0, 0, 0, -.4, -.8, -1],
                [.2, 0, 0, 0, 0, -.4, -.8, -1], [.2, 0, -.1, -.3, -.7, -.9, -1, -1], [.2, -.1, -.4, -1, -1, -1, -1.1, -1.2], [0, -.4, -.7, -1, -1, -1.2, -1.5, -1.8]])       # how the ground lies under it: every 8 m east from -31, every 15 m south from 60
def lie(x, y):
    a, b = np.clip((x + 31) / 8, 0, 6.999), np.clip((60 - y) / 15, 0, 7.999); i, j = int(a), int(b); a, b = a - i, b - j
    return float((LAY[j, i] * (1 - a) + LAY[j, i + 1] * a) * (1 - b) + (LAY[j + 1, i] * (1 - a) + LAY[j + 1, i + 1] * a) * b)
def bank(path, left, right, wide, foot=1.9):
    """packed earth along a path: a riding surface `wide` across, at heights left and right over the ground, and sloping sides"""
    P = np.asarray(path, float); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]; v = np.column_stack([-d[:, 1], d[:, 0]]); n = len(P); z = np.max([[lie(*q) for q in P + v * o] for o in (-wide / 2 - .7, 0, wide / 2 + .7)], axis=0) + .1          # on the higher side of ground that falls across it
    row = lambda o, h: np.column_stack([P + v * o, z + h]); V = np.vstack([row(-wide / 2 - .7, -foot), row(-wide / 2, np.asarray(right)), row(wide / 2, np.asarray(left)), row(wide / 2 + .7, -foot)]); T = []
    for i in range(n - 1):
        for a, b in ((0, 1), (1, 2), (2, 3), (3, 0)): T += [(a * n + i, a * n + i + 1, b * n + i + 1), (a * n + i, b * n + i + 1, b * n + i)]
    T += [(0, n, 2 * n), (0, 2 * n, 3 * n), (n - 1, 3 * n - 1, 2 * n - 1), (n - 1, 4 * n - 1, 3 * n - 1)]; return V, np.array(T).reshape(-1)
def bike_track(Kit):
    """a start hill, four straights with rollers and three banked turns"""
    def pieces(x, n, g):
        k, D, H = Kit(), '#c2a27c', '#a98a64'; lanes, top, low, w = (22, 11, 0, -11), 30, -44, 6.0          # clear of the club's own building on the west
        def straight(px, a, b, start=0.0):
            t = np.linspace(a, b, int(abs(b - a) // 1.3) + 1); s = np.abs(t - a); h = .35 + .85 * np.sin(np.clip(s - 5, 0, None) * math.pi / 9) ** 4 * (np.abs(t - b) > 5) + start * np.clip(1 - s / 15, 0, 1) ** 1.6; k.add(bank([(px, q) for q in t], h, h, w), D)
        def turn(x0, x1, y, way):                                                                      # half a circle, its outer edge thrown up
            c, r = (x0 + x1) / 2, (x0 - x1) / 2; t = np.linspace(0, math.pi, 15); up = .35 + 1.7 * np.sin(t) ** .7; q = [(c + r * math.cos(a), y + way * r * math.sin(a)) for a in t]; flat = np.full(15, .35)
            k.add(bank(q, up if way < 0 else flat, flat if way < 0 else up, w), H)
        straight(lanes[0], 58, low, 2.6); turn(lanes[0], lanes[1], low, -1); straight(lanes[1], low, top); turn(lanes[1], lanes[2], top, 1); straight(lanes[2], top, low); turn(lanes[2], lanes[3], low, -1); straight(lanes[3], low, 4)
        z = lie(lanes[0], 58) + 2.95; k.block(lanes[0] - 3, 57.6, lanes[0] + 3, 60.6, z - 4.5, z, H); k.block(lanes[0] - 3, 57.3, lanes[0] + 3, 57.5, z, z + .5, '#c8322b')                          # the start, and its gate
        for sx in (-2.9, 2.9): k.bar((lanes[0] + sx, 58, z), (lanes[0] + sx, 58, z + 1.1), .07, '#dfe5e8'); k.bar((lanes[0] + sx, 60.4, z), (lanes[0] + sx, 60.4, z + 1.1), .07, '#dfe5e8'); k.bar((lanes[0] + sx, 58, z + 1.05), (lanes[0] + sx, 60.4, z + 1.05), .07, '#dfe5e8')
        return k.set(x, n, g)
    return pieces

def models(Kit, _m):
    ring = lambda *b: list(box(*b).exterior.coords)[:-1]
    return [
        _m("St. Aidan's Church", 7907, 579, 9, st_aidans(Kit), clear=14, outline=ring(-12, -13.5, 11, 22)),
        _m('Old Rutland Elementary School', 7828.85, 1275.1, 10, brick_school(Kit), clear=17, outline=ring(-10.2, -15, 10.2, 15)),
        _m('Rutland Centennial Park playground', 7799, 407, 11, orchard_play(Kit)),
        _m('Rutland Centennial Hall', 7725.5, 338.5, 12, centennial_hall(Kit), clear=22, outline=ring(-20.3, -12.4, 21, 12.4)),
        _m('Roxby Square', 7649, 229, 12, roxby_square(Kit)),
        _m('Okanagan Sikh Temple', 7968, 1788, 26, sikh_temple(Kit), clear=30, outline=[tuple(q) for q in Polygon(TEMPLE).buffer(2.2, join_style='mitre').exterior.coords[:-1]]),
        _m('Ben Lee Waterpark', 6696, 628, 12, waterpark(Kit)),
        _m('Ben Lee Park playground', 6741, 635, 12, ben_lee_play(Kit)),
        _m('Kelowna BMX Club', 8372, 1070, 21, bike_track(Kit)),                                       # its card is outdoors.json's
    ]
