"""Landmarks of the Mission and of Mission Creek, built by hand (our own work: no third-party models, and nothing traced from a
photograph). Each stands on the outline the map has for it, as tall as the City's building survey says; its roof, colours and
windows are our reading of written descriptions, and city.json "landmarks" says so on the card. Read by landmarks.py, whose Kit
of solids it is given: local metres, x east, n north, z up."""
import math, numpy as np
from shapely.geometry import Point, Polygon, box
from solids import extrude, lathe, level_profile, part_solid, TINT

WHITE, STEEL, STONE, PALE, DARK = '#f0f0ec', '#c9cdd0', '#b9b2a4', '#d8d6cf', '#3c4044'
RED, TIMBER, CEDAR, RUST = '#a3271f', '#7a5a3c', '#9a6b41', '#6b4632'

def about(outline, x, n): return Polygon(np.array(outline) - (x, n))
def ring(outline, x, n, grow=1.5): return [tuple(q) for q in about(outline, x, n).buffer(grow, join_style='mitre').exterior.coords[:-1]]
def glazed(k, p, z0, z1, tint=0): return k.add(part_solid(p, z0, z1, floor=z0 > .3, below=0), tint, 'glass')
def strip(f, m, thick):
    """a wall or a roof that follows a curve: f(t) -> (x, y, foot, top) for t from 0 to 1, given a thickness across the way it runs"""
    P = np.array([f(t) for t in np.linspace(0, 1, m + 1)], float); d = np.gradient(P[:, :2], axis=0); d /= np.maximum(np.hypot(*d.T), 1e-9)[:, None]; w = np.column_stack([-d[:, 1], d[:, 0]]) * thick / 2; k = m + 1; a = np.arange(m)
    V = np.vstack([np.column_stack([P[:, :2] + s * w, P[:, z]]) for s in (1, -1) for z in (2, 3)]); T = []           # left foot, left top, right foot, right top
    for lo, hi in ((0, k), (2 * k, 0), (3 * k, 2 * k), (k, 3 * k)): T += [np.column_stack([lo + a, hi + a, lo + a + 1]), np.column_stack([hi + a, hi + a + 1, lo + a + 1])]
    T += [np.array([[0, 2 * k, k], [k, 2 * k, 3 * k], [m, k + m, 2 * k + m], [k + m, 3 * k + m, 2 * k + m]])]; return V, np.concatenate([t.reshape(-1) for t in T])

# ---------------------------------------------------------------------------------------------------- the H2O Centre
H2O = [(1123.5, -5453.0), (1123.3, -5445.2), (1061.3, -5447.2), (1063.4, -5513.0), (1124.7, -5511.0), (1124.8, -5514.3), (1136.3, -5513.9), (1136.2, -5510.3), (1154.1, -5509.7), (1152.4, -5459.1), (1134.7, -5459.7), (1134.4, -5452.7)]
def h2o(k_, x, n, g):
    """a pool hall under one long curved roof, a red hall through the middle with a way in at either end, and a lower wing of studios"""
    k = k_(); W, E, S, N = -44.6, 17.2, -30.6, 35.3; rise = lambda t: 9.2 + 5.6 * math.sin(t * math.pi / 2)
    for y in (S + .3, N - .3): k.add(strip(lambda t: (W + (E - W) * t, y, 0, rise(t) - .2), 16, .6), 0, 'glass')
    k.block(W, S, W + .6, N, 0, 9.1, 0, 'glass'); k.block(W - .15, S - .15, E, N + .15, 0, 1.1, STONE)                      # glass on a stone foot
    for t in np.linspace(0, 1, 10):                                                                                          # the frames of the roof, seen between the panes
        a = W + (E - W) * t
        for y in (S - .2, N + .2): k.block(a - .22, y - .22, a + .22, y + .22, 0, rise(t) - .1, WHITE)
    for y in np.linspace(S, N, 9)[1:-1]: k.block(W - .4, y - .2, W, y + .2, 0, 9.0, WHITE)
    for y0, y1 in ((S - 1.8, N + 1.8),):
        top = [(W - 2.2 + (E - W + 2.2) * t, rise(max(0, t * 1.03 - .03))) for t in np.linspace(0, 1, 17)]; V = np.array([(a, y, z + d) for d in (0, .55) for y in (y0, y1) for a, z in top]); m = 17; q = np.arange(16); T = []
        for a, b, flip in ((0, m, 1), (2 * m, 3 * m, 0), (0, 2 * m, 0), (m, 3 * m, 1)): u = np.vstack([np.column_stack([a + q, a + q + 1, b + q]), np.column_stack([a + q + 1, b + q + 1, b + q])]); T.append(u[:, ::-1] if flip else u)
        T.append(np.array([[0, 2 * m, m], [m, 2 * m, 3 * m], [16, m + 16, 2 * m + 16], [m + 16, 3 * m + 16, 2 * m + 16]])); k.add((V, np.concatenate(T).reshape(-1)), PALE)
    for y in (-17, 2, 21): V = [(a, rise((a - W) / (E - W))) for a in (-30, -10)]; k.tube([(V[0][0], y, V[0][1] + .45), (V[1][0], y, V[1][1] + .45)], [.75, .75], '#9fc3d3', 6)            # skylights
    k.block(16.9, -30.6, 28.4, 27.4, 0, 17.4, RED); k.block(16.6, -30.9, 28.7, 27.7, 17.2, 17.7, DARK)                       # the red hall
    for y0, y1, way in ((-33.9, -30.5, -1), (27.3, 28.2, 1)):                                                                # its two ends: doors, a canopy, the sign
        end = y0 if way < 0 else y1; k.block(17.4, y0, 28.0, y1, 0, 5.2, TINT['darkglass'], 'glass'); k.block(16.6, min(end, end + way * 3.2) if way < 0 else y0, 28.8, y1 if way < 0 else end + 3.2, 5.2, 5.75, WHITE)
        for a in (17.2, 28.2): k.block(a - .2, end + way * 2.8 - .2, a + .2, end + way * 2.8 + .2, 0, 5.2, STEEL)
        face = -30.75 if way < 0 else 27.55
        for a in np.arange(18.6, 27, 2.1): k.block(a, face - .15, a + 1.3, face + .15, 6.6, 10.4, TINT['darkglass'], 'glass')
        letters(k, 22.65, face + way * .18, 12.4, way)
    k.block(28.3, -30.2, 46.1, 20.4, 0, 8.6, '#8f9396'); k.block(28.3, -30.45, 46.35, 20.65, 8.3, 9.2, WHITE)                 # the wing
    for z in (.7, 4.9): k.block(46.0, -27.5, 46.3, 18, z, z + 2.9, TINT['darkglass'], 'glass'); k.block(30.5, -30.42, 44.5, -30.1, z, z + 2.9, TINT['darkglass'], 'glass'); k.block(30.5, 20.3, 44.5, 20.62, z, z + 2.9, TINT['darkglass'], 'glass')
    for y in np.arange(-27.5, 18.1, 6.5): k.block(46.0, y - .3, 46.5, y + .3, 0, 8.4, RED)
    for a, b, c, d in ((33, -22, 38, -17), (36, -6, 42, -2), (33, 8, 37, 13)): k.block(a, b, c, d, 9.1, 10.9, STEEL)
    return k.set(x, n, g, 1.85)
def letters(k, cx, y, z, way):
    """H2O, in white, read from outside (`way`: +1 on a wall that faces north, -1 south)"""
    s = -way                                                                                                                 # to the right, for someone facing the wall
    def bar(a, b, c, d): k.block(cx + min(s * a, s * c), y - .14, cx + max(s * a, s * c), y + .14, z + b, z + d, WHITE)
    bar(-4.2, 0, -3.6, 3.4); bar(-2.2, 0, -1.6, 3.4); bar(-3.7, 1.4, -2.1, 2.0)
    for q in ((-1.1, -.6, .5, -.25), (-1.1, .3, .5, .65), (-1.1, 1.2, .5, 1.55), (.15, .3, .5, 1.55), (-1.1, -.6, -.75, .65)): bar(*q)   # a small 2, set low
    bar(1.2, 0, 1.8, 3.4); bar(3.4, 0, 4.0, 3.4); bar(1.7, 0, 3.5, .6); bar(1.7, 2.8, 3.5, 3.4)

# ---------------------------------------------------------------------------------------------------- MNP Place
MNP = [(1233.5, -5718.1), (1230.9, -5628.9), (1158.9, -5631.3), (1159.9, -5665.2), (1145.9, -5665.7), (1146.9, -5699.7), (1146.8, -5699.8), (1145.1, -5702.2), (1144.1, -5704.7), (1143.6, -5707.5), (1143.8, -5710.3), (1144.7, -5712.9), (1146.2, -5715.3), (1148.2, -5717.3), (1150.5, -5718.7), (1153.2, -5719.6), (1156.0, -5719.8), (1156.1, -5727.4), (1155.8, -5727.4), (1153.1, -5728.0), (1150.6, -5729.1), (1148.4, -5730.7), (1146.6, -5733.0), (1145.4, -5735.5), (1144.9, -5738.2), (1144.9, -5741.1), (1145.6, -5743.8), (1146.9, -5746.2), (1148.8, -5748.3), (1151.1, -5749.9), (1151.1, -5753.8), (1149.2, -5753.9), (1150.4, -5792.4), (1164.1, -5791.8), (1164.5, -5807.4), (1197.2, -5806.5), (1197.4, -5813.8), (1230.2, -5812.7), (1230.5, -5815.4), (1233.9, -5815.2), (1233.6, -5812.7), (1236.8, -5812.5), (1233.9, -5724.1), (1230.1, -5724.2), (1229.9, -5718.3)]
def gable(k, x0, y0, x1, y1, z, rise, colour):
    """a low roof with its ridge along y"""
    c = (x0 + x1) / 2; V = [(x0, y0, z), (x1, y0, z), (c, y0, z + rise), (x0, y1, z), (x1, y1, z), (c, y1, z + rise)]
    return k.add((np.array(V), np.array([0, 1, 2, 4, 3, 5, 0, 3, 4, 0, 4, 1, 1, 4, 5, 1, 5, 2, 0, 2, 5, 0, 5, 3])), colour)
def mnp(k_, x, n, g):
    """two rinks and a field house under wide low roofs, and the way in between two round glass bays"""
    from shapely.affinity import rotate
    k = k_(); p = rotate(about(MNP, 1191, -5721), -1.85, origin=(0, 0)); BLUE = '#2f5f8f'
    k.add(extrude(p, 0, 7.4, 2.5), '#c2bcae'); k.add(extrude(p.buffer(.12, join_style='mitre'), 0, 1.2, 2.5), STONE); k.add(extrude(p.buffer(.2, join_style='mitre'), 5.9, 6.6, 0), BLUE); k.add(extrude(p.buffer(.3, join_style='mitre'), 7.2, 7.8, 0), WHITE)
    for x0, y0, x1, y1 in ((-27.5, 8.5, 41, 47.5), (-27.5, 50, 41, 89), (3.5, -91, 41, -8), (-41, -68, 0, -33.5)): k.block(x0 + 1, y0 + 1, x1 - 1, y1 - 1, 7.4, 9.2, '#a9adb0'); gable(k, x0, y0, x1, y1, 9.1, 1.5, PALE)
    for y in (13.2, -16.6):                                                                                                  # the round bays
        k.add(lathe([(0, 0), (12.6, 0), (12.6, 7.9), (0, 7.9)], 36, -34.4, y), TINT['darkglass'], 'glass'); k.add(lathe([(0, 7.8), (13.4, 7.8), (13.4, 8.5), (0, 9.3)], 36, -34.4, y), WHITE)
        for a in np.radians(np.arange(110, 251, 14)): c, s = -34.4 + 12.7 * math.cos(a), y + 12.7 * math.sin(a); k.block(c - .16, s - .16, c + .16, s + .16, 0, 7.8, STEEL)
    k.block(-46.6, -5.4, -33, 2.4, 4.3, 4.9, WHITE); k.block(-36.2, -5.1, -34.6, 2.1, 0, 4.3, TINT['darkglass'], 'glass')      # doors, and the canopy before them
    for y in (-4.8, 1.8): k.block(-46.2, y - .2, -45.8, y + .2, 0, 4.4, STEEL)
    for y0, y1 in ((26, 54), (-66, -36)): k.block(-43.6, y0, -43.0, y1, 1.5, 4.6, TINT['darkglass'], 'glass')
    for y in np.arange(-84, 86, 13.0): k.block(42.4, y, 43.1, y + 5, 3.2, 5.2, TINT['darkglass'], 'glass')
    for a, b in ((-20, -20), (-16, -8), (-22, -2)): k.block(a, b, a + 4, b + 3, 7.4, 9.4, STEEL)
    return k.set(x, n, g, 1.85)

# ---------------------------------------------------------------------------------------------------- the Regional Park's education centre
EECO = [(4675.2, -1085.2), (4669.8, -1082.6), (4665.4, -1087.2), (4664.6, -1086.5), (4660.2, -1089.6), (4658.8, -1092.9), (4657.2, -1094.6), (4659.5, -1096.6), (4658.5, -1097.6), (4661.5, -1101.7), (4666.4, -1104.4), (4667.9, -1102.5), (4671.0, -1105.3), (4675.4, -1102.3), (4677.4, -1097.4), (4674.4, -1094.8), (4678.4, -1089.8)]
def eeco(k_, x, n, g):
    """a small many-sided timber building under one wide roof with a lantern of glass at its top"""
    k = k_(); p = about(EECO, 4668, -1094); c = np.asarray(p.exterior.coords)[:-1]; k.add(extrude(p.buffer(.25, join_style='mitre'), 0, .7, 1.5), STONE); k.add(extrude(p, 0, 3.1, 1.5), CEDAR)
    for a, b in zip(c, np.roll(c, -1, axis=0)):                                                                              # a window in every wall that is wide enough, a post at every corner
        L = math.hypot(*(b - a)); u = (b - a) / L; o = np.array([u[1], -u[0]])
        if Point(*((a + b) / 2 + o * .3)).within(p): o = -o
        if L > 2.6: glazed(k, Polygon([a + u * .7 - o * .1, b - u * .7 - o * .1, b - u * .7 + o * .14, a + u * .7 + o * .14]), .9, 2.6, TINT['darkglass'])
        k.block(a[0] - .14, a[1] - .14, a[0] + .14, a[1] + .14, 0, 3.1, TIMBER)
    hull = p.convex_hull.buffer(1.3, quad_segs=2).simplify(.4); k.add(part_solid(hull, 2.95, 5.2, 'pyramidal', 1.95, floor=True, below=0), '#6b6f6c')
    k.disc(p.centroid.x, p.centroid.y, 1.7, 4.3, 5.1, TINT['darkglass'], 8); k.add(lathe([(0, 5.05), (2.2, 5.05), (0, 5.9)], 8, p.centroid.x, p.centroid.y), '#6b6f6c'); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- bridges and decks of the Greenway
# The bake lays each footbridge's deck and railings; these are what carries it. Points along the deck, from the bridge's middle:
# east, north, and above the ground in the middle, as the bake has them. Lengths, and steel or concrete, are the City's creek survey's (2008 to 2017).
def bridge(path, steel, beyond=0):
    """`beyond`: how many of the last stretches are past the end of the map's own bridge, which stops short of the far bank: those get a deck and railings here"""
    P = np.array(path, float); d = np.gradient(P[:, :2], axis=0); d /= np.hypot(*d.T)[:, None]; w = np.column_stack([-d[:, 1], d[:, 0]]); L = float(np.hypot(*(P[-1] - P[0])[:2]))
    def made(k_, x, n, g, land=None):
        if land is not None:                                                                                                 # as high as the bake lays its deck on the ground there is
            q = P[:len(P) - beyond]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(q[:, :2], axis=0).T))]; z = land(P[:, 0] + x, P[:, 1] + n) - g; e = len(q) - 1
            P[:e + 1, 2] = level_profile(s, z[:e + 1], 1, z[0], z[e])
            for j in range(e + 1, len(P)): P[j, 2] = min(z[j] + .22, P[j - 1, 2] + .95)                                      # and up the far bank, no steeper than a flight of steps
        k = k_(); S = np.linspace(0, len(P) - 1, max(3, int(round(L / 3.2))) + 1); i = np.arange(len(P)); at = lambda s, side, z: tuple(float(np.interp(s, i, P[:, c] + (w[:, c] * side if c < 2 else z))) for c in range(3))
        for e, o in ((0, -1), (-1, 1)):                                                                                      # footings on the banks, and stone about them
            a, u, v = P[e, :2] - d[e] * -o * .2, d[e], w[e]; q = lambda l, h: Polygon([a + u * o * 1.0 + v * h, a + u * o * 1.0 - v * h, a - u * o * l - v * h, a - u * o * l + v * h]).buffer(0)
            k.add(part_solid(q(.8, 2.7), P[e, 2] - 3.2, P[e, 2] - .35, floor=False, below=0), '#a9a59b')
            for j in range(7): c = a - u * o * (1.4 + (j * 7 % 5) * .3) + v * (j - 3) * .95; k.block(c[0] - .55, c[1] - .45, c[0] + .5, c[1] + .5, P[e, 2] - 3.2, P[e, 2] - 1.5 + (j * 3 % 4) * .16, '#8c887f')
        for j in range(len(P) - 1 - beyond, len(P) - 1):
            k.add(strip(lambda t: (*(P[j, :2] + (P[j + 1, :2] - P[j, :2]) * t), P[j, 2] + (P[j + 1, 2] - P[j, 2]) * t - .3, P[j, 2] + (P[j + 1, 2] - P[j, 2]) * t + .05), 1, 4.4), '#c9b48c')
            for side in (-2.05, 2.05):
                for z in (.45, .8, 1.17): k.bar(at(j, side, z), at(j + 1, side, z), .07, CEDAR)
        for side in (-2.42, 2.42) if steel else ():                                                                          # a truss either side of the deck
            for s, t, j in zip(S, S[1:], range(len(S))):
                for z in (-.32, 1.55): k.bar(at(s, side, z), at(t, side, z), .12, RUST)
                k.bar(at(s, side, -.32), at(s, side, 1.55), .08, RUST); k.bar(at(s, side, -.32 if j % 2 else 1.55), at(t, side, 1.55 if j % 2 else -.32), .075, RUST)
            k.bar(at(S[-1], side, -.32), at(S[-1], side, 1.55), .08, RUST)
        for s in S if steel else (): k.bar(at(s, -2.4, -.36), at(s, 2.4, -.36), .1, RUST)
        for side in () if steel else (-1.25, 1.25):                                                                          # two beams under it
            for s, t in zip(S, S[1:]): k.tube([at(s, side, -.62), at(t, side, -.62)], [.42, .42], '#b3afa5', 4)
        return k.set(x, n, g)
    return made
def deck(long, deep, z, turn):
    """a wooden platform at the water's edge, railed on the three sides away from the path (its -y side)"""
    def made(k_, x, n, g):
        k = k_(); a, b = long / 2, deep / 2; k.block(-a, -b, a, b, z - .22, z, TIMBER)
        for q in np.linspace(-a + .2, a - .2, int(long / 2.4) + 1):
            for y in (-b + .2, b - .2): k.block(q - .1, y - .1, q + .1, y + .1, z - 2.6, z - .2, TIMBER)
            k.block(q - .07, b - .16, q + .07, b - .02, z, z + 1.1, CEDAR)
        for q in (-a + .09, a - .09): k.block(q - .07, -b, q + .07, -b + .14, z, z + 1.1, CEDAR); k.block(q - .07, -b, q + .07, b, z + 1.02, z + 1.15, CEDAR); k.block(q - .065, -b, q + .065, b, z + .5, z + .63, CEDAR)
        for h in (.35, .68): k.block(-a, b - .155, a, b - .025, z + h, z + h + .13, CEDAR)
        k.block(-a, b - .19, a, b, z + 1.02, z + 1.15, CEDAR); return k.set(x, n, g, turn)
    return made
SPANS = [   # name, middle, along the deck, steel
    ('Mission Creek Regional Park footbridge', 4750.64, -1155.11, [(9.8, -18.3, 1.36), (7.1, -13.2, 1.45), (4.3, -8.1, 1.72), (1.6, -3.1, 1.64), (-1.1, 2.0, 1.29), (-3.8, 7.1, .99), (-6.5, 12.2, .90)], False),
    ('Mission Creek Regional Park upper footbridge', 5632.97, -837.13, [(-3.0, -15.2, .65), (-2.0, -10.1, .76), (-1.0, -5.1, .97), (0, 0, 1.28), (1.0, 5.1, 1.0), (2.0, 10.1, .81), (3.0, 15.2, .70)], False),
    ('Mission Creek Greenway first footbridge', 7688.84, -3055.18, [(1.2, 15.5, .58), (.8, 10.3, .69), (.4, 5.2, .89), (0, 0, 1.19), (-.4, -5.2, .88), (-.8, -10.3, .67), (-1.3, -15.5, .55), (-1.7, -20.4, .72), (-2.2, -25.4, .95)], True, 2),
    ('Mission Creek Greenway second footbridge', 7827.83, -3501.12, [(-10.0, 10.8, .20), (-6.6, 7.2, .36), (-3.3, 3.6, .62), (0, 0, .99), (3.3, -3.6, 1.35), (6.7, -7.2, 1.82), (10.0, -10.8, 2.38), (14.1, -15.2, 3.2), (18.2, -19.6, 4.15)], True, 2),
    ('Mission Creek Greenway third footbridge', 7987.69, -4031.99, [(5.4, 29.8, 1.56), (3.6, 19.9, 1.86), (1.8, 9.9, 2.47), (0, 0, 3.07), (-1.8, -9.9, 3.68), (-3.6, -19.9, 4.29), (-5.4, -29.8, 4.80)], True),
]

def models(Kit, _m):
    made = lambda f: lambda x, n, g, *land: f(Kit, x, n, g, *land)
    return [
        _m('H2O Adventure + Fitness Centre', 1107, -5481, 30, made(h2o), outline=ring(H2O, 1107, -5481), clear=31),
        _m('MNP Place', 1191, -5721, 30, made(mnp), outline=ring(MNP, 1191, -5721), clear=36),
        _m('Environmental Education Centre for the Okanagan', 4668, -1094, 9, made(eeco), outline=ring(EECO, 4668, -1094, .6), clear=11),
        _m('Mission Creek observation deck', 2439, -4394.6, 5, made(deck(12, 3.2, .55, 214)), clear=6), _m('Spawning channel observation deck', 4778.3, -1191.6, 5, made(deck(14, 2.6, .5, 208)), clear=5),
        # the radius is also the box a click finds a bridge by
        *(_m(name, x, n, .6 * max(abs(c) for q in path for c in q[:2]), made(bridge(path, steel, *more)), land=True, clear=8) for name, x, n, path, steel, *more in SPANS),
    ]
