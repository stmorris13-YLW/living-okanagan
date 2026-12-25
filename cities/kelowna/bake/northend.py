"""Landmarks of Knox Mountain and the North End, built by hand (our own work: no third-party models, and nothing traced from a
photograph). Where each stands and its outline are the map's; what stands on that outline is our reading of written descriptions,
and city.json "landmarks" says so on the card. Read by landmarks.py, whose Kit and _m are handed in."""
import math, numpy as np
from shapely.geometry import LineString, Polygon
from solids import extrude, part_solid

TIMBER, SHAKES, SLAB, SEAT, POLE, LAMP, NET = '#7a5636', '#4b443d', '#b5aea2', '#3d6b4a', '#9aa0a3', '#eef1ee', '#3a4a40'

# outlines from the map, about the middle of each; the first side runs along the ridge of the roof
CROWN = [(4.3, 1.7), (-1.4, 4.6), (-4.4, -1.9), (1.8, -4.4)]
HALL, WING = [(10.8, 1.8), (-.5, 11.7), (-7.3, 3.9), (4.0, -6.0)], [(4.0, -6.0), (-7.2, 3.9), (-11.7, -1.1), (-.5, -10.9)]     # the Pioneer Pavilion's, squared off

def _along(a, b, step):
    a, b = np.array(a, float), np.array(b, float); n = max(1, round(np.hypot(*(b - a)) / step)); return [a + (b - a) * i / n for i in range(n + 1)]
def gable(k, corners, eave, ridge, over=.7, colour=SHAKES, thick=.22):
    """a two-sided roof over four corners, its ridge from the middle of side 3-0 to the middle of side 1-2, open underneath"""
    p = np.array(corners, float); m = p.mean(0); u = (p[1] - p[0]) / np.hypot(*(p[1] - p[0])); v = np.array([-u[1], u[0]]); v = v if (p[2] - p[1]) @ v > 0 else -v
    lu = max(abs((q - m) @ u) for q in p) + over; lv = max(abs((q - m) @ v) for q in p) + over; drop = (ridge - eave) * over / max(lv - over, 1e-6)
    at = lambda a, b, z: (*(m + u * a + v * b), z)
    for s in (-1, 1):
        c = [at(-lu, 0, ridge), at(lu, 0, ridge), at(lu, s * lv, eave - drop), at(-lu, s * lv, eave - drop)]; V = np.array(c + [(x, y, z - thick) for x, y, z in c])
        I = np.array([(0, 1, 2), (0, 2, 3), (4, 6, 5), (4, 7, 6)] + [t for i in range(4) for j in [(i + 1) % 4] for t in ((i, i + 4, j), (j, i + 4, j + 4))])
        k.add((V, (I if np.cross(V[1] - V[0], V[2] - V[0])[2] > 0 else I[:, ::-1]).reshape(-1)), colour)
def frame(k, corners, eave, ridge, step, r=.14):
    """posts along the two eaves, a beam on them, and a truss at each end"""
    p = np.array(corners, float); eave -= .32 + r                      # under the roof's thickness
    for a, b in ((p[0], p[1]), (p[3], p[2])):
        for q in _along(a, b, step): k.tube([(*q, -1.5), (*q, eave)], [r, r], TIMBER, 6)
        k.bar((*a, eave), (*b, eave), r, TIMBER)
    for a, b in ((p[0], p[3]), (p[1], p[2])): t = (a + b) / 2; k.bar((*a, eave), (*b, eave), r * .8, TIMBER); k.bar((*t, eave), (*t, ridge - .35), r * .8, TIMBER)
def bench(k, x, y, deg, long=1.8):
    a = math.radians(deg); u, v = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); o = np.array([x, y])
    k.add(extrude(Polygon([o - u * long / 2 - v * .22, o + u * long / 2 - v * .22, o + u * long / 2 + v * .22, o - u * long / 2 + v * .22]), .38, .5, 0), TIMBER)
    for s in (-.35, .35): q = o + u * long * s; k.block(q[0] - .1, q[1] - .1, q[0] + .1, q[1] + .1, -.6, .4, SLAB)

def crown(Kit):
    """the open timber shelter at the first lookout: the ground falls two metres across it, so its floor stands on a plinth"""
    def f(x, n, g):
        k = Kit(); k.add(extrude(Polygon(CROWN).buffer(.5, join_style='mitre'), -3.4, .35, 0), SLAB); frame(k, CROWN, 2.9, 4.5, 3.2); gable(k, CROWN, 2.95, 4.6); m = np.mean(CROWN, axis=0)
        bench(k, m[0] - 1.0, m[1] - 1.6, -23); bench(k, m[0] + .9, m[1] + 1.7, -23); return k.set(x, n, g + .7)
    return f
def pioneer(Kit):
    """the Pioneer Pavilion near the top: a hall and a lower wing under timber roofs, on the map's outline"""
    def f(x, n, g):
        k = Kit()
        k.add(extrude(Polygon(HALL).union(Polygon(WING)).buffer(.6, join_style='mitre'), -.8, .2, 0), SLAB)
        for c, e, r, s in ((HALL, 3.2, 5.9, 3.7), (WING, 2.7, 4.5, 3.7)): frame(k, c, e, r, s, .17); gable(k, c, e, r, .9)
        room = Polygon([(-.5, -10.4), (3.4, -5.9), (-.2, -2.7), (-4.1, -7.2)]); k.add(extrude(room, .2, 2.65, 0), TIMBER)          # washrooms and store
        for a in ((3.2, 5.8), (.4, 2.6), (5.6, 1.6)): bench(k, *a, -41)
        return k.set(x, n, g + .1)
    return f

# Elks Stadium: home plate is in the north-east corner of the field the map draws; the model stands about it
HOME = (486.0, 1111.0)
def bank(k, a, b, out, rows, rise=.42, deep=.85):
    """bleachers from a to b, each row further `out` and higher"""
    a, b, o = np.array(a, float), np.array(b, float), np.array(out, float) / np.hypot(*out)
    for i in range(rows): p, q = a + o * deep * i, b + o * deep * i; k.add(extrude(Polygon([p, q, q + o * deep, p + o * deep]).buffer(0), 0, .45 + rise * i, 0), SEAT if i % 2 else SLAB)
    p, q = a + o * deep * rows, b + o * deep * rows; h = .45 + rise * rows
    for t in _along(p, q, 3): k.bar((*t, 0), (*t, h + 1), .07, POLE)
    k.bar((*p, h + 1), (*q, h + 1), .07, POLE)
def tower(k, x, y, h=24.0, wide=4.2):
    """a floodlight mast, its bank of lamps turned to the infield"""
    k.tube([(x, y, -1), (x, y, h * .5), (x, y, h)], [.32, .26, .18], POLE, 8); d = -np.array([x + 18, y + 16.0]); d /= np.hypot(*d); s = np.array([-d[1], d[0]])
    for j in range(3):
        z = h - .3 - j * 1.1; a, b = np.array([x, y]) - s * wide / 2, np.array([x, y]) + s * wide / 2; k.bar((*a, z), (*b, z), .08, POLE)
        for q in _along(a, b, 1.05): q = q + d * .3; k.block(q[0] - .3, q[1] - .3, q[0] + .3, q[1] + .3, z - .35, z + .3, LAMP)
def elks(Kit):
    def f(x, n, g):
        k = Kit(); at = lambda p: (p[0] - HOME[0], p[1] - HOME[1]); r = math.sqrt(.5)
        bank(k, at((488.5, 1129.5)), at((504, 1113.5)), (r, r), 7); bank(k, at((458, 1129.5)), at((484, 1129.5)), (0, 1), 5); bank(k, at((504.5, 1084)), at((504.5, 1108)), (1, 0), 5)
        net = [at(p) for p in ((476, 1127.6), (487, 1127.6), (502.4, 1111), (502.4, 1100))]                                          # the backstop
        for i, p in enumerate(q for a, b in zip(net, net[1:]) for q in _along(a, b, 5)): k.tube([(*p, -.5), (*p, 9)], [.13, .1], POLE, 6)
        for z in (3, 6, 9):
            for a, b in zip(net, net[1:]): k.bar((*a, z), (*b, z), .06, NET)
        for p in ((468, 1135), (510, 1092), (418, 1123), (504, 1048), (391, 1040), (438, 1001)): tower(k, *at(p))
        for a, b in (((452, 1127), (466, 1127)), ((502, 1070), (502, 1082))):                                                        # dugouts
            line = LineString([at(a), at(b)]).buffer(1.4, cap_style='flat'); k.add(part_solid(line, 0, 2.5, below=0), NET)
        return k.set(x, n, g)
    return f

def models(Kit, _m):
    return [
        _m('Crown Lookout', 434.3, 2248.3, 5.5, crown(Kit), clear=8), _m('Pioneer Pavilion', 1017.4, 3066.7, 12.5, pioneer(Kit), clear=14),
        _m('Elks Stadium', *HOME, 24, elks(Kit)),
    ]
