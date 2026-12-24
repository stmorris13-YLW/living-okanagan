"""Kelowna's landmarks, downtown's and Kettle Valley's, built by hand (our own work: no third-party models, and nothing traced from a photograph).
Sizes are the published ones where the City or the press gives them; the rest of each shape is our reading of written descriptions,
and city.json "landmarks" says so on the card. Read by tools/bake/bake.py: local metres, x east, n north, z up; pieces(x, n, ground)
gives [(vertices, triangles, style, tint)]. The bake keeps sixteenths of a metre, so nothing here is thinner than 0.12 m."""
import math, numpy as np
from shapely.geometry import Point, Polygon, box
from solids import extrude, lathe, paint, part_solid, TINT

LAT, LON, M_LAT, M_LON = 49.8872, -119.4965, 111226.887, 71863.334     # the middle of the map, and metres in a degree there
def _ll(x, n): return dict(lat=LAT + n / M_LAT, lon=LON + x / M_LON)
def _turn(v, deg):
    a = math.radians(deg); v = np.asarray(v, float).copy(); c, s = math.cos(a), math.sin(a); v[:, 0], v[:, 1] = v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c; return v
class Kit:
    """solids gathered about a point, then turned and set down"""
    def __init__(k): k.parts = []
    def add(k, vt, colour, style='structure'): k.parts.append((np.asarray(vt[0], float), np.asarray(vt[1]).reshape(-1), style, paint(colour) if isinstance(colour, str) else colour)); return k
    def block(k, x0, y0, x1, y1, z0, z1, colour, style='structure'): return k.add(part_solid(box(x0, y0, x1, y1), z0, z1, floor=z0 > .3, below=0), colour, style)
    def disc(k, x, y, r, z0, z1, colour, n=24): return k.add(extrude(Point(x, y).buffer(r, quad_segs=n // 4), z0, z1, 0), colour)
    def tube(k, path, radii, colour, sides=8): return k.add(tube(path, radii, sides), colour)
    def bar(k, a, b, r, colour): return k.add(tube([a, b], [r, r], 4), colour)
    def set(k, x, n, g, deg=0.0): return [(_turn(v, deg) + (x, n, g), t, s, c) for v, t, s, c in k.parts]
def tube(path, radii, sides=8):
    """a round solid along a path, closed at both ends"""
    P = np.asarray(path, float); R = np.broadcast_to(np.asarray(radii, float), len(P)); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]
    up = np.array([0, 0, 1.0]) if abs(T[0][2]) < .9 else np.array([1.0, 0, 0]); V, I, a = [], [], np.arange(sides)
    for p, t, r in zip(P, T, R):
        u = np.cross(up, t); u = u / max(np.linalg.norm(u), 1e-9); w = np.cross(t, u); up = w; q = 2 * math.pi * (a + .5) / sides; V.append(p + r * (np.cos(q)[:, None] * u + np.sin(q)[:, None] * w))
    j = (a + 1) % sides
    for i in range(len(P) - 1): n = i * sides; I.append(np.column_stack([n + a, n + j, n + sides + a, n + j, n + sides + j, n + sides + a]))
    e = (len(P) - 1) * sides; I += [np.array([[0, m + 1, m] for m in range(1, sides - 1)]), np.array([[e, e + m, e + m + 1] for m in range(1, sides - 1)])]
    return np.vstack(V), np.concatenate([i.reshape(-1) for i in I])
def sheet(f, nu, nv, thick=.2):
    """a curved sheet: f(u, v) -> a point, u and v from 0 to 1, with a back, and an edge between"""
    U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); P = np.array([[f(u, v) for u, v in zip(a, b)] for a, b in zip(U, W)], float)
    du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-6)[..., None]; A, B = P + N * thick / 2, P - N * thick / 2; k = (nu + 1) * (nv + 1); ix = lambda i, j: i * (nv + 1) + j; T = []
    for i in range(nu):
        for j in range(nv): a, b, c, d = ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1); T += [(a, b, c), (a, c, d), (k + a, k + c, k + b), (k + a, k + d, k + c)]
    rim = [ix(i, 0) for i in range(nu + 1)] + [ix(nu, j) for j in range(1, nv + 1)] + [ix(i, nv) for i in range(nu - 1, -1, -1)] + [ix(0, j) for j in range(nv - 1, 0, -1)]
    for a, b in zip(rim, rim[1:] + rim[:1]): T += [(a, k + a, b), (b, k + a, k + b)]
    return np.vstack([A.reshape(-1, 3), B.reshape(-1, 3)]), np.array(T).reshape(-1)
WHITE, STONE, WATER, STEEL = '#f4f4f0', '#b9b2a4', '#4d9fbd', '#c9cdd0'
def basin(k, r, rim=.45, wall=.4):
    k.add(lathe([(0, 0), (r, 0), (r, rim), (r - wall, rim), (r - wall, .05), (0, .05)], 40), STONE); return k.disc(0, 0, r - wall, 0, rim - .15, WATER, 40)
def jets(k, r, n, h, turn=0.0):
    """streams of water, standing in for a fountain at play"""
    for i in range(n): a = 2 * math.pi * (i + turn) / n; k.tube([(r * math.cos(a), r * math.sin(a), .3), (r * .93 * math.cos(a), r * .93 * math.sin(a), h * .7), (r * .82 * math.cos(a), r * .82 * math.sin(a), h)], [.07, .09, .13], '#dfeaee', 5)
    return k

# ---------------------------------------------------------------------------------------------------- the Sails
def sail(k, x, y, face, h, w, belly, rake):
    """one sail, full of wind: `face` is the way it bellies, in degrees from east"""
    a = math.radians(face); d, s = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
    def f(u, v):                                                        # u up the sail, v from the luff to the leech
        wide = w * (1 - u) ** .8 * (1 + .6 * u) + .12; t = (v - .42) / .58; bow = belly * (math.sin(math.pi * min(1, .14 + u * .86)) ** .8) * (1 - t * t * .9) + rake * u ** 1.6; p = np.array([x, y]) + s * (w * .5 - rake * .5 * u - wide * v) + d * bow
        return (*p, .35 + h * u)
    k.add(sheet(f, 14, 6, .22), WHITE)
def the_sails(x, n, g):
    k = jets(basin(Kit(), 7.2), 5.6, 14, 1.9); k.disc(0, 0, 4.3, 0, .56, STONE); sail(k, -1.7, .3, 180, 11.65, 5.0, 1.5, 1.5); sail(k, 1.0, -2.4, 215, 8.4, 4.0, 1.3, 1.2); sail(k, 1.9, 2.3, 145, 5.8, 3.1, 1.0, .9); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Ogopogo
def ogopogo(x, n, g):
    k, G, B = Kit(), '#2f7d45', '#20262a'; k.add(extrude(Polygon([(math.cos(a) * 3.9, math.sin(a) * 1.5) for a in np.linspace(0, 2 * math.pi, 28)[:-1]]), 0, .4, 0), STONE)
    def arch(x0, x1, h, r0, r1, n=9): return [((x0 + (x1 - x0) * t), .25 * math.sin(3 * (x0 + (x1 - x0) * t)), .3 + h * math.sin(math.pi * t)) for t in np.linspace(0, 1, n)], np.linspace(r0, r1, n)
    for a in ((-3.5, -2.0, .75, .12, .28), (-1.95, -.15, 1.15, .32, .40), (-.1, 1.65, 1.35, .42, .44)): k.tube(*arch(*a), G)
    neck = [(1.75, .1, .2), (2.0, .1, 1.0), (2.05, .05, 1.8), (2.2, 0, 2.4), (2.55, 0, 2.75), (3.0, 0, 2.72), (3.45, 0, 2.55)]; k.tube(neck, [.46, .42, .36, .34, .42, .36, .2], G)
    for t in np.linspace(.1, .9, 5):                                    # black plates along the coils, the horns, the tongue
        for a, b, h in ((-1.95, -.15, 1.15), (-.1, 1.65, 1.35)): cx, cz = a + (b - a) * t, .3 + h * math.sin(math.pi * t); k.block(cx - .13, .25 * math.sin(3 * cx) - .07, cx + .13, .25 * math.sin(3 * cx) + .07, cz + .28, cz + .68, B)
    for z in (1.2, 1.7, 2.2): k.block(1.48, -.02, 1.75, .12, z, z + .3, B)
    for s in (-1, 1): k.tube([(2.5, .17 * s, 3.05), (2.42, .26 * s, 3.3), (2.3, .3 * s, 3.5)], [.09, .08, .06], '#e8dfc0', 5); k.block(2.82, .2 * s if s > 0 else -.38, 2.98, .38 if s > 0 else -.2, 2.82, 2.98, WHITE)
    k.tube([(3.4, 0, 2.45), (3.75, 0, 2.35), (4.0, 0, 2.45)], [.09, .07, .06], '#c62828', 5); return k.set(x, n, g, 20)

# ---------------------------------------------------------------------------------------------------- the Bear
def bear(x, n, g):
    """a grizzly drawn in steel tube, walking on a pergola of the same (the map has the frame's outline, 11.4 by 10.6 m)"""
    k = Kit()
    for sx in (-5.2, 5.2):
        for sy in (-4.8, 0, 4.8): k.block(sx - .16, sy - .16, sx + .16, sy + .16, 0, 2.7, STEEL)
    for sy in (-4.8, 4.8): k.block(-5.6, sy - .12, 5.6, sy + .12, 2.5, 2.75, STEEL)
    for sx in np.linspace(-5.2, 5.2, 9): k.block(sx - .07, -5.2, sx + .07, 5.2, 2.6, 2.78, STEEL)
    k.disc(0, 0, 1.0, 0, .5, STONE)
    # rings round the body from rump to nose: (along, middle height, half width, half height)
    R = [(-2.65, 1.9, .25, .3), (-2.3, 1.95, .62, .72), (-1.6, 2.0, .8, .85), (-.8, 1.95, .82, .82), (0, 2.0, .82, .85), (.75, 2.15, .82, .9), (1.3, 2.1, .66, .72), (1.75, 2.0, .5, .52), (2.15, 1.9, .42, .42), (2.6, 1.72, .24, .24), (2.8, 1.68, .13, .14)]; m = 10; o = 2.78
    pt = lambda r, j: (r[0], r[2] * math.cos(2 * math.pi * j / m), o + r[1] + r[3] * math.sin(2 * math.pi * j / m))
    for i, r in enumerate(R):
        for j in range(m):
            if i % 2 == 0 or i > 6: k.bar(pt(r, j), pt(r, j + 1), .065, STEEL)
            if i + 1 < len(R): k.bar(pt(r, j), pt(R[i + 1], j + (i % 2)), .065, STEEL)
    for lx, ly, fwd in ((-1.9, .5, .35), (-1.7, -.5, -.35), (.9, .5, -.3), (.7, -.5, .4)):
        for q in range(4): c, s = .24 * math.cos(q * math.pi / 2), .24 * math.sin(q * math.pi / 2); k.bar((lx + c * 1.3, ly + s, o + 1.45), (lx + fwd * .5 + c, ly + s * .8, o + .7), .065, STEEL); k.bar((lx + fwd * .5 + c, ly + s * .8, o + .7), (lx + fwd + c, ly + s * .8, o + .05), .065, STEEL)
        k.block(lx + fwd - .3, ly - .22, lx + fwd + .42, ly + .22, o, o + .14, STEEL)
    for s in (-1, 1): k.tube([(1.95, .3 * s, o + 2.25), (1.9, .38 * s, o + 2.5)], [.12, .1], STEEL, 5)
    return k.set(x, n, g, 165)

# ---------------------------------------------------------------------------------------------------- the clock tower
def clock_tower(x, n, g):
    """20 spires for W.A.C. Bennett's 20 years as premier, in seven steps up either side of the clock for his seven terms"""
    k, C = Kit(), '#d9d3c4'; k.block(-4.6, -2.2, 4.6, 2.2, 0, .3, STONE); k.block(-4.1, -1.7, 4.1, 1.7, .3, .6, STONE); H = np.linspace(3.2, 9.4, 7)
    for i, h in enumerate(H):
        for s in (-1, 1): cx = s * (1.35 + (6 - i) * .44); k.block(cx - .17, -.45, cx + .17, .45, .6, .6 + h - .6, C); k.add(part_solid(box(cx - .17, -.45, cx + .17, .45), h, h + .55, 'pyramidal', .55, floor=False, below=0), C)
    for i, cx in enumerate((-.75, 0, .75)):
        for s in (-.42, .42): k.block(cx - .2, s - .2, cx + .2, s + .2, .6, 9.9 if cx else 10.1, C); k.add(part_solid(box(cx - .2, s - .2, cx + .2, s + .2), 9.9 if cx else 10.1, 10.45 if cx else 10.7, 'pyramidal', .55, floor=False, below=0), C)
    k.block(-1.15, -.75, 1.15, .75, 6.6, 8.9, '#5b4a38')
    for s in (-1, 1):
        def dial(r, y0, y1, c): a = np.linspace(0, 2 * math.pi, 25)[:-1]; o = [np.column_stack([r * np.cos(a), np.full(24, y), 7.75 + r * np.sin(a)]) for y in (y0, y1)]; j = (np.arange(24) + 1) % 24; q = np.arange(24); k.add((np.vstack(o), np.concatenate([np.column_stack([q, j, 24 + q, j, 24 + j, 24 + q]).reshape(-1), np.array([(24, 24 + m, 25 + m) for m in range(1, 23)]).reshape(-1)])), c)
        dial(.9, s * .7, s * .85, '#f4f1e6'); k.bar((0, s * .9, 7.75), (0, s * .9, 8.45), .065, '#1c1c1c'); k.bar((0, s * .9, 7.75), (.42 * s, s * .9, 7.55), .065, '#1c1c1c')
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- the dolphins
def rhapsody(x, n, g):
    k = jets(basin(Kit(), 7.75), 6.2, 16, 2.4, .5)
    for turn, reach, top, at in ((15, 4.2, 4.6, (.4, .3)), (135, 3.7, 3.6, (-.7, .6)), (262, 3.6, 3.0, (.2, -.9))):
        a = math.radians(turn); d = np.array([math.cos(a), math.sin(a)]); s = np.array([-d[1], d[0]]); T = np.linspace(0, 1, 13); P = []
        for t in T: along = (t - .45) * reach; P.append((*(np.array(at) + d * along), .5 + top * (1 - ((t - .62) / .62) ** 2 * .95)))
        k.tube(P, [.10, .16, .24, .33, .41, .46, .47, .45, .41, .35, .25, .13, .07], '#8fa9b8', 9); P = np.array(P)
        k.add(sheet(lambda u, v: tuple(P[6] + np.array([*(-d * (u * .55 + v * .5 * (1 - u))), .35 + u * .75])), 3, 2, .13), '#8fa9b8')          # the fin on its back
        for w in (-1, 1): k.add(sheet(lambda u, v: tuple(P[8] + np.array([*(s * w * (.25 + u * .8) - d * (u * .5 + v * .35 * (1 - u * .7))), -.15 - u * .35])), 3, 2, .13), '#8fa9b8'); k.add(sheet(lambda u, v: tuple(P[0] + np.array([*(s * w * u * .75 - d * (u * .35 + v * .4 * (1 - u * .6) - .2)), .05])), 3, 2, .13), '#8fa9b8')
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Island Stage
def island_stage(x, n, g):
    """the concrete stage of 2025 with its canopy; the outline is the map's"""
    o = np.array([(-249.5, 579.7), (-253.9, 581.9), (-256.2, 580.8), (-259.2, 576.3), (-259.6, 570.5), (-257.4, 568.7), (-252.0, 570.4), (-249.1, 577.0)]) - (-254.6, 575.2); p = Polygon(o); k = Kit(); k.add(extrude(p.buffer(1.2, join_style='mitre'), 0, .9, .3), '#b8b5ae')
    for q in o[[0, 2, 4, 6]] * .86: k.block(q[0] - .15, q[1] - .15, q[0] + .15, q[1] + .15, .9, 5.6, '#4a4d50')
    k.add(part_solid(p.buffer(.5, join_style='mitre'), 5.4, 7.0, 'skillion', 1.3, floor=True, below=0), '#e6e6e2'); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Prospera Place
ARENA = np.array([(115.2, 688.2), (94.1, 686.3), (83.7, 680.9), (75.3, 672.5), (69.6, 661.1), (68.4, 623.0), (71.4, 597.7), (73.3, 576.3), (147.9, 576.4), (147.8, 649.9), (150.9, 661.4), (145.3, 672.7), (137.0, 681.0), (126.5, 686.3)])
def prospera(x, n, g):
    k = Kit(); p = Polygon(ARENA - (109.6, 629.9)); c = np.asarray(p.exterior.coords)[:-1]; k.add(extrude(p, 0, 11.5), '#a8937a'); k.add(extrude(p.buffer(.35, join_style='mitre'), 10.6, 11.9, 0), '#6d6152'); k.add(extrude(p.buffer(.25, join_style='mitre'), 0, 3.6), TINT['darkglass'], 'glass')
    d = Polygon(c).buffer(-1.2, join_style='mitre'); r = 1.0
    k.add(part_solid(d, 11.6, 20.5, 'dome', 8.6, floor=False, below=0), '#d8d6cf'); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- UBC Okanagan's tower, going up
UBCO = np.array([(387.0, 253.2), (370.1, 262.4), (345.1, 231.9), (349.7, 228.5), (339.5, 220.3), (387.2, 220.2)])
def ubco(x, n, g, floors=11):
    k = Kit(); low = Polygon(UBCO - (369.8, 233.7)); up = Polygon(np.array([(380.0, 248.0), (370.5, 253.0), (349.7, 228.5), (355.3, 220.3), (387.1, 220.2), (387.1, 241.8)]) - (369.8, 233.7)); F = 3.5; C, D = '#a9a59b', '#8c887f'
    for i in range(1, floors + 1):
        p = low if i <= 4 else up; k.add(part_solid(p, i * F - .28, i * F, floor=True, below=0), C); r = p.buffer(-1.1, join_style='mitre').exterior
        for s in np.arange(0, r.length, 6.4): q = r.interpolate(s); k.block(q.x - .3, q.y - .3, q.x + .3, q.y + .3, (i - 1) * F, i * F - .28, D)
    k.block(-6, -6, 5, 3, 0, floors * F + 5, D)                          # the core runs ahead of the floors
    for q in up.buffer(-1.1, join_style='mitre').exterior.coords[:-1]: k.block(q[0] - .06, q[1] - .06, q[0] + .06, q[1] + .06, floors * F, floors * F + 1.6, '#8a4b22')
    Y, m, top = '#e0a91c', (9.5, 7.5), floors * F + 24                  # a tower crane beside the core
    for sx in (-.8, .8):
        for sy in (-.8, .8): k.block(m[0] + sx - .1, m[1] + sy - .1, m[0] + sx + .1, m[1] + sy + .1, 0, top, Y)
    for i in range(int(top // 2.4)): z = i * 2.4; s = 1 if i % 2 else -1; k.bar((m[0] - .8 * s, m[1] - .8, z), (m[0] + .8 * s, m[1] - .8, z + 2.4), .065, Y); k.bar((m[0] - .8 * s, m[1] + .8, z), (m[0] + .8 * s, m[1] + .8, z + 2.4), .065, Y)
    a = math.radians(205); d, s = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); at = lambda u, w, z: (*(np.array(m) + d * u + s * w), top + z)
    for w in (-.6, .6): k.bar(at(-13, w, .3), at(46, w, .3), .1, Y)
    k.bar(at(0, 0, 1.7), at(45, 0, 1.4), .1, Y); k.bar(at(0, 0, 7), at(30, 0, 1.6), .065, D); k.bar(at(0, 0, 7), at(-12.5, 0, .5), .065, D); k.tube([at(0, 0, 0), at(0, 0, 7)], [.35, .15], Y, 4)
    for u in np.arange(0, 45, 3.0): k.bar(at(u, -.6, .3), at(u + 1.5, 0, 1.6), .065, Y); k.bar(at(u + 1.5, 0, 1.6), at(u + 3, .6, .3), .065, Y)
    c = np.array(at(-11.5, 0, 0)); k.block(c[0] - 1.3, c[1] - 1.0, c[0] + 1.3, c[1] + 1.0, top - 2.2, top + .3, '#8c887f'); k.bar(at(27, 0, .2), at(27, 0, -16), .065, '#2b2b2b'); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- City Park: play
HUES = ['#e2572b', '#f0b51e', '#2f7fc4', '#3f9f54', '#c8385a']
def water_park(x, n, g):
    k = Kit(); k.add(extrude(Polygon([(17.5 * math.cos(a) * (1 + .1 * math.sin(3 * a)), 15 * math.sin(a) * (1 + .1 * math.cos(2 * a))) for a in np.linspace(0, 2 * math.pi, 40)[:-1]]), 0, .12, .3), '#6fb1c9'); k.disc(-5, 3, 4.4, 0, .19, '#e8d9a6', 28); k.disc(7, -4, 3.6, 0, .19, '#5fa7a0', 28)
    for i in range(4): a = -9 + i * 3.4; k.tube([(a, -6 + 3.2 * math.cos(t), .1 + 3.1 * math.sin(t)) for t in np.linspace(0, math.pi, 11)], .13, HUES[i], 6)
    for i, (px, py, h) in enumerate(((-5, 3, 4.2), (7, -4, 3.6), (2, 7, 3.2), (11, 4, 3.8), (-12, 6, 3.0))): k.tube([(px, py, 0), (px, py, h)], .14, HUES[i % 5], 6); k.add(lathe([(0, h), (1.5, h - .1), (1.1, h + .45), (0, h + .8)], 14, px, py), HUES[(i + 2) % 5])
    for i in range(9): a = i * 2.4; r = 3 + i * 1.2; k.tube([(r * math.cos(a), r * .8 * math.sin(a), .1), (r * math.cos(a), r * .8 * math.sin(a), 1.5)], [.065, .12], '#dfeaee', 5)
    return k.set(x, n, g, 60)
def playground(x, n, g):
    k = Kit(); W = '#8a6239'
    for i, (px, py, z) in enumerate(((-9, 4, 1.8), (-4.5, 5.5, 2.4), (-6, 0, 1.5))):
        for sx in (-1, 1):
            for sy in (-1, 1): k.block(px + sx - .1, py + sy - .1, px + sx + .1, py + sy + .1, 0, z + 2.2, W)
        k.block(px - 1.1, py - 1.1, px + 1.1, py + 1.1, z - .15, z, W); k.add(part_solid(box(px - 1.35, py - 1.35, px + 1.35, py + 1.35), z + 2.1, z + 3.4, 'pyramidal', 1.2, below=0), HUES[i]); d = (px - 4.2, py - 2.4); k.add(sheet(lambda u, v: (px - 1 + (d[0] - px + 1) * u, py - .9 + (d[1] - py + .9) * u + (v - .5) * .8, z * (1 - u) ** 1.3 + .2), 6, 2, .14), HUES[(i + 1) % 5])
    k.bar((-8, 4.5, 1.8), (-5.5, 5.2, 2.3), .3, W)
    for px, c in ((6, HUES[2]), (11.5, HUES[0])):
        for s in (-2.4, 2.4): k.bar((px + s, -6.3, 0), (px + s, -5, 2.6), .07, c); k.bar((px + s, -3.7, 0), (px + s, -5, 2.6), .07, c)
        k.bar((px - 2.4, -5, 2.6), (px + 2.4, -5, 2.6), .08, c)
        for s in (-1.1, 1.1): k.bar((px + s - .2, -5, 2.6), (px + s - .2, -5, .55), .065, '#2b2b2b'); k.block(px + s - .3, -5.15, px + s + .3, -4.85, .45, .58, '#2b2b2b')
    k.tube([(6 + 1.9 * math.cos(t), 6 + 1.9 * math.sin(t), .5) for t in np.linspace(0, 2 * math.pi, 17)], .08, HUES[3], 5); k.disc(6, 6, 1.8, .35, .5, HUES[1], 20)
    k.tube([(6, 6, 0), (6, 6, 5.2)], .12, '#5c5e60', 6)
    for a in np.linspace(0, 2 * math.pi, 9)[:-1]: k.bar((6, 6, 5.1), (6 + 3.6 * math.cos(a), 6 + 3.6 * math.sin(a), .1), .065, HUES[4])
    return k.set(x, n, g)

def skate_hut(x, n, g):
    """the building beside the rink; its outline is the map's, its height the City's survey's"""
    k = Kit(); p = Polygon(np.array([(-21.3, 116.0), (-32.8, 119.1), (-35.5, 109.2), (-24.1, 106.1)]) - (-28.4, 112.6)); k.add(extrude(p, 0, 4.6), TINT['darkglass'], 'glass'); k.add(part_solid(p.buffer(1.5, join_style='mitre'), 4.6, 5.7, 'skillion', .7, floor=True, below=0), '#d8d8d4')
    for q in np.asarray(p.buffer(.9, join_style='mitre').exterior.coords)[:-1]: k.block(q[0] - .13, q[1] - .13, q[0] + .13, q[1] + .13, 0, 4.7, STEEL)
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Kettle Valley: Quilchena Park
# Where the hill, the playground and the splash park are, and how far the slide falls, is from the laser survey of 2018 and the map; what
# stands there (a green tunnel slide down the hill, bridges, ladders, swings, a sandbox, two water cannons) from written descriptions.
# The arrangement is ours. land(x, n) is the height of the ground, for things too wide to stand on one level.
GREEN, POST = '#3c8c4a', '#7a5a38'
def tunnel_slide(x, n, g, land=None):
    """down the hill at the back of the playground: the bank is drawn on, since the map's ground is too coarse to have it"""
    land = land or (lambda a, b: g); k = Kit(); at = lambda dx, dy: float(land(x + dx, n + dy)) - g; R = 9.0
    def bank(u, v):                                                     # a round bank, steepest toward the playground
        a = 2 * math.pi * v; r = R * u; px, py = r * math.cos(a), r * math.sin(a); steep = (px * -.77 + py * .64) / R; t = max(0.0, 1 - u ** 2 * (1 + .55 * max(0.0, steep))); return px, py, at(px, py) - .35 + 2.75 * t * t * (3 - 2 * t)
    P = np.array([[bank(i / 8, j / 28) for j in range(28)] for i in range(9)]); ix = lambda i, j: i * 28 + j % 28; T = [t for i in range(8) for j in range(28) for t in ((ix(i, j), ix(i + 1, j), ix(i + 1, j + 1)), (ix(i, j), ix(i + 1, j + 1), ix(i, j + 1)))]
    k.add((P.reshape(-1, 3), np.array(T).reshape(-1)), '#7c8658'); top = at(0, 0) + 2.4; end = (-12.6, 9.6); low = at(*end) + .55
    way = [(.9, -.7, top + .75), (-.6, .4, top + .72), (-3.0, 2.0, top + .1), (-5.0, 4.6, top - .95), (-7.6, 6.3, top - 1.9), (-10.2, 7.4, low + .35), (-11.8, 8.9, low + .05), (*end, low)]
    k.tube(way, .52, GREEN, 10); [k.tube([way[i], tuple(np.array(way[i]) + (np.array(way[i + 1]) - way[i]) * .12)], .6, '#2f7440', 10) for i in range(1, len(way) - 1)]
    for sx, sy in ((.2, -1.9), (2.0, -1.9), (.2, .5), (2.0, .5)): k.block(sx - .09, sy - .09, sx + .09, sy + .09, top - .6, top + 2.7, POST)
    return k.add(part_solid(box(-.2, -2.3, 2.4, .9), top + 2.6, top + 3.6, 'pyramidal', 1.0, below=0), GREEN).set(x, n, g)
def hill_playground(x, n, g, land=None):
    land = land or (lambda a, b: g); k = Kit(); at = lambda dx, dy: float(land(x + dx, n + dy)) - g
    decks = ((-4.5, 6.5, 1.5), (-.6, 8.4, 2.1), (.8, 4.0, 1.2))
    for i, (px, py, z) in enumerate(decks):                             # three towers, a bridge and a ladder
        b = at(px, py); z += b
        for sx in (-1, 1):
            for sy in (-1, 1): k.block(px + sx - .09, py + sy - .09, px + sx + .09, py + sy + .09, b - .3, z + 2.1, POST)
        k.block(px - 1.1, py - 1.1, px + 1.1, py + 1.1, z - .15, z, '#a98a5c'); k.add(part_solid(box(px - 1.3, py - 1.3, px + 1.3, py + 1.3), z + 2.0, z + 3.1, 'pyramidal', 1.1, below=0), (GREEN, '#c9a227', GREEN)[i])
    a, b = decks[0], decks[1]; za, zb = a[2] + at(a[0], a[1]), b[2] + at(b[0], b[1])
    for o in (-.45, 0, .45): k.bar((a[0] + 1, a[1] + .5 + o, za - .05), (b[0] - 1, b[1] - .1 + o, zb - .05), .13, '#a98a5c')
    for o in (-.75, .75): k.bar((a[0] + 1, a[1] + .5 + o, za + .85), (b[0] - 1, b[1] - .1 + o, zb + .85), .065, STEEL)
    q = decks[2]; zq = q[2] + at(q[0], q[1]); k.add(sheet(lambda u, v: (q[0] + 1.0 + 3.0 * u, q[1] + (v - .5) * .9, zq - (zq - at(q[0] + 4, q[1]) - .25) * u ** 1.15 + .3 * (2 * v - 1) ** 2), 6, 3, .13), '#c9a227')
    bx, by = -8.5, 7.5; b = at(bx, by)                                  # monkey bars
    for s in (0, 3.6): [k.bar((bx + o, by + s, b - .2), (bx + o, by + s, b + 2.2), .07, STEEL) for o in (-.6, .6)]
    for o in (-.6, .6): k.bar((bx + o, by, b + 2.2), (bx + o, by + 3.6, b + 2.2), .065, STEEL)
    for s in np.arange(.4, 3.6, .46): k.bar((bx - .6, by + s, b + 2.2), (bx + .6, by + s, b + 2.2), .065, STEEL)
    for px, py, low in ((-9.5, -5.5, .3), (-9.5, -12.0, .55)):          # the little ones' swings, and the big ones'
        b = at(px, py)
        for s in (-2.4, 2.4): [k.bar((px + o, py + s, b - .2), (px, py + s, b + 2.5), .075, GREEN) for o in (-1.3, 1.3)]
        k.bar((px, py - 2.4, b + 2.5), (px, py + 2.4, b + 2.5), .08, GREEN)
        for s in (-1.1, 1.1): [k.bar((px, py + s + o, b + 2.5), (px, py + s + o, b + low + .2), .065, '#2b2b2b') for o in (-.2, .2)]; k.block(px - .15, py + s - .3, px + .15, py + s + .3, b + low + .1, b + low + (.45 if low < .5 else .25), '#2b2b2b')
    sx, sy = 0, -4.5; b = max(at(sx + e, sy + o) for e in (-3.2, 0, 3.2) for o in (-2.6, 0, 2.6)) + .1       # the sandbox and its fence: level, so it stands clear of the slope
    k.block(sx - 3.4, sy - 2.8, sx + 3.4, sy + 2.8, b - 1.2, b + .2, POST); k.block(sx - 3.2, sy - 2.6, sx + 3.2, sy + 2.6, b, b + .33, '#dcc795')
    for u in np.linspace(-3.4, 3.4, 6): [k.block(sx + u - .065, sy + e - .065, sx + u + .065, sy + e + .065, b - .3, b + 1.0, POST) for e in (-2.8, 2.8)]
    for e in (-2.8, 2.8): [k.bar((sx - 3.4, sy + e, b + z), (sx + 3.4, sy + e, b + z), .065, POST) for z in (.5, .95)]
    for e in (-3.4, 3.4): [k.bar((sx + e, sy - 2.8, b + z), (sx + e, sy + (2.8 if e < 0 else 1.4), b + z), .065, POST) for z in (.5, .95)]
    b = at(-4.8, 1.0); k.tube([(-6.1, 1.0, b + .62), (-3.5, 1.0, b + .82)], .11, '#c9a227', 6); k.tube([(-4.8, 1.0, b - .1), (-4.8, 1.0, b + .68)], .16, '#2b2b2b', 8)      # the see-saw on its spring
    return k.set(x, n, g)
def splash_park(x, n, g, land=None):
    """dry: it runs from the May long weekend to September"""
    land = land or (lambda a, b: g); k = Kit(); R = 8.6; ring = [(R * math.cos(a), R * .93 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 37)[:-1]]; e = [float(land(x + a, n + b)) - g for a, b in ring]; z = max(e) * .5 + .1
    k.add(extrude(Polygon(ring), z - .2, z + .12, .2 - min(*e, 0)), '#c3c0b8'); k.disc(0, 0, 5.6, z, z + .19, '#7fb2c2', 36); k.disc(0, 0, 2.2, z, z + .25, '#e2c25a', 24); z += .12
    for i, (px, py) in enumerate(ring):                                 # a fence all round but for the gate
        if i == 9: continue
        q = ring[(i + 1) % 36]; k.bar((px, py, z - .3), (px, py, z + 1.15), .065, '#3b3f42')
        if i != 8: [k.bar((px, py, z + h), (*q, z + h), .065, '#3b3f42') for h in (.45, 1.1)]
    for a in (35, 215):                                                 # the water cannons
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); px, py = 5.0 * c, 5.0 * s; k.tube([(px, py, z), (px, py, z + 1.05)], .16, '#2f7fc4', 8); k.tube([(px + .5 * c, py + .5 * s, z + .95), (px - .75 * c, py - .75 * s, z + 1.5)], [.12, .16], '#e2572b', 8)
    for i in range(3): a = 1.0 + i * 2.1; k.tube([(3.1 * math.cos(a) + 1.1 * math.cos(t) * math.sin(a), 3.1 * math.sin(a) - 1.1 * math.cos(t) * math.cos(a), z + 2.2 * math.sin(t)) for t in np.linspace(0, math.pi, 9)], .1, HUES[1 + i], 6)
    return k.set(x, n, g)

def _m(name, x, n, radius, pieces, **more): return dict(name=name, **_ll(x, n), radius=radius, pieces=pieces, **more)
MODELS = [
    _m('The Sails', -206, -98, 7.5, the_sails), _m('Ogopogo', -180, -76, 4, ogopogo), _m('Bear', -56.1, 82.9, 8, bear, clear=9.5), _m('W.A.C. Bennett Clock Tower', 105, 37, 4.8, clock_tower),
    _m('Rhapsody', -11, 704, 8, rhapsody), _m('Island Stage', -254.6, 575.2, 9, island_stage), _m('Prospera Place', 109.6, 629.9, 30, prospera, outline=[tuple(q) for q in Polygon(ARENA - (109.6, 629.9)).buffer(1.5, join_style='mitre').exterior.coords[:-1]]), _m('UBCO Downtown', 369.8, 233.7, 12, ubco, outline=[(-34, -17), (21, -17), (21, 24), (4, 32), (-28, 2)]),
    _m('Stuart Park Ice Rink', -28.4, 112.6, 8, skate_hut, clear=11), _m('City Park Water Park', -450, -292, 14, water_park), _m('City Park playground', -509, -387, 14, playground),
    _m('Quilchena Park slide', -1640, -10468, 9, tunnel_slide, land=True, clear=10), _m('Quilchena Park playground', -1656, -10440, 14, hill_playground, land=True, clear=13), _m('Quilchena Park splash park', -1632.3, -10417.4, 9, splash_park, land=True, clear=10),
]
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kettle; MODELS += kettle.models(Kit, _m)
