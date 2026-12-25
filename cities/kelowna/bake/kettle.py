"""Kettle Valley's landmarks beyond Quilchena Park, which is in landmarks.py: our own work, from written descriptions and from the laser survey
of 2018 (terrain.py). landmarks.py calls models(Kit, _m); a piece with land=True is given the height of the ground, land(x, n)."""
import math, numpy as np
from shapely.geometry import Polygon, box
from solids import extrude, lathe, part_solid
STEEL = '#c9cdd0'
FACES = [(4, 5, 6), (4, 6, 7), (0, 2, 1), (0, 3, 2)] + [t for i in range(4) for t in ((i, (i + 1) % 4, 4 + (i + 1) % 4), (i, 4 + (i + 1) % 4, 4 + i))]
def slab(under, over):
    """a solid between two four-cornered faces, one above the other, with corners of its own to every face so that the edges stay sharp"""
    V = np.array([*under, *over], float)[np.array(FACES).reshape(-1)]; return V, np.arange(len(V))
def plank(a, b, wide, thick):
    """a board from a to b, level across"""
    a, b = np.asarray(a, float), np.asarray(b, float); d = b - a; s = np.array([d[1], -d[0], 0]) / math.hypot(d[0], d[1]) * wide / 2; P = [a + s, b + s, b - s, a - s]; P = P[::-1]; t = np.array([0, 0, thick]); return slab([p - t for p in P], P)

def play_train(Kit, x, n, g, land=None):
    """the play train of Jewel Park, for a neighbourhood whose streets are named after railway stops: an engine and two cars, on a bed of wood chips"""
    land = land or (lambda a, b: g); k = Kit(); a = math.radians(-72); c, q = math.cos(a), math.sin(a); z = max(float(land(x + u * c - v * q, n + u * q + v * c)) - g for u in (-6.5, 0, 6.5) for v in (-2.2, 2.2)); low = min(float(land(x + u * c - v * q, n + u * q + v * c)) - g for u in (-6.5, 6.5) for v in (-2.2, 2.2))
    k.add(extrude(box(-6.5, -2.2, 6.5, 2.2), low - .3, z + .12, 0), '#a98a5c'); z += .12; red, green, black = '#b5352c', '#2f6b45', '#2b2b2b'
    k.block(1.4, -.6, 5.6, .6, z + .35, z + .6, black); k.tube([(2.9, 0, z + 1.15), (5.4, 0, z + 1.15)], .52, green, 12); k.tube([(5.4, 0, z + 1.15), (5.6, 0, z + 1.15)], .4, black, 12)
    k.block(1.4, -.65, 1.52, .65, z + .6, z + 2.1, red); k.block(2.78, -.65, 2.9, .65, z + .6, z + 1.5, red); [k.block(1.4, v - .06, 2.9, v + .06, z + .6, z + 1.35, red) for v in (-.6, .6)]; [k.block(2.74, v - .07, 2.88, v + .07, z + 1.4, z + 2.1, red) for v in (-.58, .58)]; k.block(1.2, -.8, 3.1, .8, z + 2.1, z + 2.25, black)
    k.tube([(5.0, 0, z + 1.5), (5.0, 0, z + 2.0), (5.0, 0, z + 2.25)], [.13, .15, .26], black, 10); k.add(lathe([(0, z + 1.55), (.24, z + 1.55), (.24, z + 1.8), (0, z + 1.98)], 12, 4.0, 0), '#c9a227'); [k.add(plank((5.6, 0, z + .5), (6.1, o, z + .14), .5, .12), red) for o in (-.12, .12)]
    for u, r in ((2.0, .42), (3.2, .42), (4.3, .3), (5.1, .3)): [k.tube([(u, v - .08, z + r), (u, v + .08, z + r)], r, black, 14) for v in (-.72, .72)]
    for i, hue in enumerate(('#c9a227', '#2f7fc4')):
        a0, a1 = -2.2 - i * 3.3, .8 - i * 3.3; k.block(a0, -.65, a1, .65, z + .35, z + .55, black); [k.block(a0, v - .06, a1, v + .06, z + .55, z + 1.25, hue) for v in (-.6, .6)]; [k.block(u - .06, -.6, u + .06, .6, z + .55, z + 1.0, hue) for u in (a0 + .06, a1 - .06)]; k.block(a0 + 1.0, -.55, a0 + 1.35, .55, z + .55, z + .85, '#a98a5c')
        k.bar((a1, 0, z + .45), (a1 + .6 if i == 0 else a1 + .3, 0, z + .45), .08, black); [k.tube([(u, v - .08, z + .3), (u, v + .08, z + .3)], .3, black, 14) for u in (a0 + .6, a1 - .6) for v in (-.72, .72)]
    return k.set(x, n, g, -72)
def curlew_playground(Kit, x, n, g, land=None):
    """two things stood here among the City's plane trees when the ground was surveyed: one of about 6 by 8 metres, 2.7 high, and a small one, 1.8 high.
    Where they stand and how high is from that; what they are is our guess"""
    land = land or (lambda a, b: g); k = Kit(); at = lambda dx, dy: float(land(x + dx, n + dy)) - g; B, Y = '#2f6fa8', '#c9a227'
    decks = ((-1.4, 1.6, .9), (1.4, .4, 1.2))
    for px, py, h in decks:
        b = at(px, py); [k.block(px + sx - .08, py + sy - .08, px + sx + .08, py + sy + .08, b - .3, b + 2.5, STEEL) for sx in (-.9, .9) for sy in (-.9, .9)]; k.block(px - 1, py - 1, px + 1, py + 1, b + h - .15, b + h, B); k.block(px - 1.15, py - 1.15, px + 1.15, py + 1.15, b + 2.5, b + 2.7, Y)
        [k.bar((px - .9, py + o, b + h + .75), (px + .9, py + o, b + h + .75), .065, B) for o in (-.9, .9)]
    e = at(1.4, -4); top = at(1.4, .4) + 1.15; foot = (1.4, -3.0, e + .3); k.add(plank((1.4, -.6, top), foot, .8, .13), Y); k.add(plank(foot, (1.4, -3.8, e + .25), .8, .13), Y); [k.add(plank((1.4 + o, -.6, top + .15), (1.4 + o, -3.0, e + .45), .13, .3), Y) for o in (-.4, .4)]
    b = at(-1.4, 4); [k.bar((-1.4 + o, 2.5, at(-1.4, 1.6) + .85), (-1.4 + o, 4.0, b), .08, STEEL) for o in (-.5, .5)]; [k.bar((-1.9, 2.5 + 1.5 * t, b + .85 * (1 - t)), (-.9, 2.5 + 1.5 * t, b + .85 * (1 - t)), .065, STEEL) for t in (.25, .55, .85)]
    b = at(-9, -7); r = lambda q, h, w: (-9 + w * math.cos(q), -7 + w * math.sin(q), b + h); Q = np.linspace(0, 2 * math.pi, 7)[:-1]        # a small dome to climb
    for i, t in enumerate(Q): k.bar(r(t, -.1, 1.7), r(t, 1.1, 1.35), .065, B); k.bar(r(t, 1.1, 1.35), r(t, 1.75, .1), .065, B); k.bar(r(t, 1.1, 1.35), r(Q[(i + 1) % 6], 1.1, 1.35), .065, Y)
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Chute Lake Elementary
SCHOOL = [(-51.5, 49.2), (-62.9, 49.0), (-62.8, 47.3), (-70.1, 47.3), (-69.7, 29.9), (-68.6, 29.9), (-68.0, 22.0), (-75.9, 21.9), (-77.4, 12.9), (-71.2, 11.9), (-71.7, 9.3), (-37.4, 2.3), (-10.7, -1.9), (-7.1, 5.5), (-4.7, 18.5), (-8.9, 19.3), (-9.3, 23.3), (-22.6, 27.5), (-43.3, 34.0), (-43.7, 47.6), (-51.5, 49.2)]     # the City's outline, about (-938, -10178)
def chute_lake_school(Kit, x, n, g):
    """the long roof that rises to the north and the lower ones behind it, each to the height the laser survey gives; u along the south wall, v away from it"""
    k = Kit(); q = lambda u, v: (u - 35, v - 12)
    def wing(u0, v0, u1, v1, south, north, over, roof):                 # walls, and a roof a little wider than they are
        for (a, b, c, d), lo, hi, th, col, sty in (((u0, v0, u1, v1), None, 0, 0, 0, 'civic'), ((u0 - over, v0 - over, u1 + over, v1 + over), 0, .35, 1, roof, 'concrete')):
            s = (north - south) / (v1 - v0); zs, zn = (south + (b - v0) * s, south + (d - v0) * s); P = [(*q(*p), zz) for p, zz in (((a, b), zs), ((c, b), zs), ((c, d), zn), ((a, d), zn))]
            k.add(slab([(X, Y, .3 if lo is None else Z) for X, Y, Z in P], [(X, Y, Z + hi) for X, Y, Z in P]), col, sty)
            if lo is None: k.block(*q(a - .1, b - .1), *q(c + .1, d + .1), -1.5, .3, '#8b8a84')       # the footing, down the slope
    wing(3, 20.5, 28.5, 38.5, 7.7, 6.8, .2, '#a9adab'); wing(4, 11, 67.5, 21.5, 8.9, 8.9, .2, '#b4b7b3'); wing(18, 11, 34, 17, 12.5, 12.5, .1, '#8f9698'); wing(1, -2.2, 70, 11.6, 9.0, 11.8, .7, '#8c979b')
    rise = 2.8 / 13.8
    for i in range(16):                                                 # sixteen solar panels on the south slope
        u, v = 20 + (i % 8) * 3.6, 1.2 + (i // 8) * 2.6; z = lambda w: 9.0 + (w + 2.2) * rise + .5
        a, b = q(u, v); k.add(slab(*([(a + du, b + dv, z(v + dv) + dz) for du, dv in ((0, 0), (3.2, 0), (3.2, 2.1), (0, 2.1))] for dz in (0, .14))), '#1f3355')
    return k.set(x, n, g, -9.7)

def models(Kit, _m):
    of = lambda f: lambda *a: f(Kit, *a)
    return [
        _m('Jewel Park play train', -1609.5, -10713, 6, of(play_train), land=True, clear=7), _m('Curlew Park playground', -893, -10047, 9, of(curlew_playground), land=True, clear=4),
        _m('Chute Lake Elementary', -978.5, -10159.6, 34, of(chute_lake_school), outline=[tuple(q) for q in Polygon(np.array(SCHOOL) + (40.5, -18.4)).buffer(1.5, join_style='mitre').exterior.coords]),
    ]
