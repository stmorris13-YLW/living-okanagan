"""The washrooms and changing rooms of Kelowna's beaches, and the Apple at Gyro Beach, built by hand like the landmarks (landmarks.py), which adds these to its own.
Where each stands, its outline and its height are the City's survey's (its open data, "Building outlines"), but for two that only
Overture has (Sarsons, Sutherland Bay), and the Apple, which no survey outlines: it stands where a visitor's GPS put it, its size ours. Walls, doors, roofs and colours are ours: representative, and city.json says so on the cards.
Strathcona and Kinsmen have washrooms too, which neither source shows: there is none here rather than one in the wrong place."""
import math, numpy as np
from shapely.geometry import LineString, Point, Polygon
from solids import extrude, lathe, part_solid

BLOCK, DARK, DOOR, BLUE, WHITE, STEEL, PAVE = '#d8cfbb', '#4a4f52', '#2f6f7e', '#2459a6', '#f4f4f0', '#c9cdd0', '#b9b2a4'
def rect(long, short, bearing):
    """a rectangle about the origin, its long side `bearing` degrees from east"""
    a = math.radians(bearing); c, s = math.cos(a), math.sin(a); return [(u * c - v * s, u * s + v * c) for u, v in ((-long / 2, -short / 2), (long / 2, -short / 2), (long / 2, short / 2), (-long / 2, short / 2))]
def sides(p):
    """the walls of an outline: [(from, to, the way it faces, length)]"""
    c = np.asarray(p.exterior.coords)[:, :2]; c = c if p.exterior.is_ccw else c[::-1]; d = np.diff(c, axis=0); n = np.hypot(*d.T); return [(c[i], c[i + 1], np.array([d[i][1], -d[i][0]]) / n[i], n[i]) for i in range(len(d)) if n[i] > .3]
def panel(k, wall, at, wide, z0, z1, colour, out=.08):
    """something flat on a wall, its middle `at` metres along it"""
    a, b, face, n = wall; u = (b - a) / n; p, q = a + u * (at - wide / 2), a + u * (at + wide / 2); return k.add(extrude(Polygon([p - face * .1, q - face * .1, q + face * out, p + face * out]), z0, z1, 0), colour)
def door(k, wall, at, colour=DOOR):
    panel(k, wall, at, 1.3, 0, 2.3, '#e8e6de', .06); panel(k, wall, at, 1.0, .05, 2.12, colour, .12); panel(k, wall, at + .98, .36, 1.45, 1.85, BLUE, .1); panel(k, wall, at + .98, .13, 1.52, 1.78, WHITE, .16)
def shower(k, x, y):
    """an outdoor shower for sandy feet, on its own square of paving"""
    k.block(x - 1, y - 1, x + 1, y + 1, 0, .07, '#a9a49a'); k.tube([(x, y, 0), (x, y, 2.3), (x + .35, y, 2.42), (x + .55, y, 2.3)], .07, STEEL, 6); k.disc(x + .55, y, .15, 2.17, 2.3, STEEL, 8)
def block(Kit, outline, high, face, doors, wall=BLOCK, top=DARK, roof='flat', rise=0.0, eave=.7, showers=(), hatches=0):
    """a washroom: solid walls set in under the eaves, a strip of vents, and doors on the long wall that faces nearest to `face`, in degrees from east"""
    def pieces(x, n, g):
        k = Kit(); p = Polygon(outline); w = p.buffer(-eave, join_style='mitre'); at = high - max(rise, .3); f = np.array([math.cos(math.radians(face)), math.sin(math.radians(face))])
        k.add(extrude(p.buffer(1.1, join_style='mitre'), -.5, .06, 3.5), PAVE); k.add(extrude(w, 0, at), wall); k.add(extrude(w.buffer(.06, join_style='mitre'), 0, .4), '#8c887f')
        for s in sides(w):
            if s[3] > 1.6: panel(k, s, s[3] / 2, s[3] - .8, at - .62, at - .22, '#33383b', .04)
        k.add(part_solid(p, at, high, roof, rise or None, floor=True, below=0), top)
        front = max(sides(w), key=lambda s: s[2] @ f * min(s[3], 9)); step = front[3] / (doors + hatches)
        for i in range(doors + hatches):
            m = step * (i + .5)
            if i < doors: door(k, front, m - .3)
            else: panel(k, front, m, min(2.4, step * .8), 1.05, 2.2, '#2b2f31', .1); panel(k, front, m, min(2.7, step * .9), .95, 1.08, STEEL, .5); panel(k, front, m, min(2.7, step * .9), 2.3, 2.45, '#c8382e', 1.1)
        for a, b in showers: shower(k, a, b)
        return k.set(x, n, g)
    return pieces
def shelter(Kit, outline, high):
    """an open picnic shelter: a roof on posts, with tables under it"""
    def pieces(x, n, g):
        k = Kit(); p = Polygon(outline); k.add(extrude(p, -.5, .06, 3.5), PAVE); k.add(part_solid(p, high - 2.1, high, 'pyramidal', 1.8, floor=True, below=0), '#6d5a45')
        for q in np.asarray(p.buffer(-.7, join_style='mitre').exterior.coords)[:-1]: k.block(q[0] - .12, q[1] - .12, q[0] + .12, q[1] + .12, 0, high - 2.05, '#8a6239')
        for a, b in ((-1.9, 1.2), (1.9, 1.2), (0, -1.9)):
            k.block(a - .9, b - .38, a + .9, b + .38, .68, .8, '#a9825a'); k.block(a - .7, b - .1, a + .7, b + .1, 0, .7, '#8a6239')
            for s in (-.75, .75): k.block(a - .9, b + s - .14, a + .9, b + s + .14, .38, .5, '#a9825a')
        return k.set(x, n, g)
    return pieces
def apple(Kit, outline, high, face):
    """a snack kiosk in the shape of an apple, on a floor of its own, its window towards `face`, in degrees from east"""
    def pieces(x, n, g):
        k = Kit(); p = Polygon(outline); R = p.exterior.distance(Point(0, 0)) - .4; a = math.radians(face)
        def slab(at, r0, r1, wide, z0, z1, colour):      # a box that stands out of the skin, `at` radians from the window
            c, s = math.cos(a + at), math.sin(a + at); k.add(extrude(Polygon([(r0 * c - v * s, r0 * s + v * c) if i < 2 else (r1 * c - v * s, r1 * s + v * c) for i, v in enumerate((wide / 2, -wide / 2, -wide / 2, wide / 2))]).buffer(0), z0, z1, 0), colour)
        k.add(extrude(p.buffer(.5, join_style='mitre'), -.5, .08, 3.5), PAVE); h = high - .75
        k.add(lathe([(0, .08), (R * .62, .08), (R * .74, .3), (R * .9, h * .28), (R * .985, h * .45), (R, h * .58), (R * .97, h * .72), (R * .86, h * .87), (R * .68, h * .97), (R * .48, h), (R * .3, h * .965), (R * .12, h * .87), (0, h * .84)], 40), '#a83232')
        k.tube([(0, 0, h * .8), (.05, .02, h * .95), (.18, .08, high - .25), (.34, .14, high)], [.13, .12, .11, .14], '#6b4a2c', 7)
        k.add(part_solid(Polygon([(.15, .1), (.7, .62), (1.45, .78), (2.1, .55), (1.6, .08), (.8, -.1)]), high - .55, high - .42, floor=True, below=0), '#4d7a3f')
        slab(0, R * .7, R + .06, 2.5, .98, 2.3, WHITE); slab(0, R * .7, R + .1, 2.2, 1.1, 2.18, '#2b2f31'); slab(0, R * .7, R + .5, 2.7, .95, 1.07, STEEL); slab(0, R * .7, R + .95, 2.8, 2.32, 2.42, '#4d7a3f')
        slab(math.pi, R * .6, R * .98, 1.15, .08, 2.15, WHITE); slab(math.pi, R * .6, R + .02, .92, .1, 2.05, '#4d7a3f')
        return k.set(x, n, g)
    return pieces

# name (its card's in city.json, to the letter: a click finds the card by it), x and n of its middle in metres from the centre of the map, how far round it replaces what the map had, and its shape
def models(Kit, _m):
    B = lambda *a, **kw: block(Kit, *a, **kw)
    return [
        _m('City Park washrooms', -430.6, -248.0, 4, B([(6.7, .1), (.9, 6.6), (-6.7, -.1), (-.9, -6.6)], 4.1, 220, 3, roof='pyramidal', rise=1.3)),
        _m('Hot Sands Beach washrooms', -547.9, -457.3, 4, B([(4.8, -8.9), (-.1, 10.1), (-4.8, 8.9), (.1, -10.1)], 2.9, 14, 5, eave=.45, showers=((-5.6, 3), (-5.2, 1)))),
        _m('Special events washrooms', -493.0, -455.7, 5, B([(17.6, -4.8), (-12.8, 12.9), (-15.4, 3.2), (10.5, -11.8)], 3.4, 60, 7, wall='#c9bda6', eave=.5)),
        _m('Waterfront Park concession', -170.7, 677.7, 5, B([(11.5, 4.1), (2.1, 10.6), (-3.7, 3.8), (-7.1, 1.1), (-10.8, -.7), (-6.1, -10.6), (-.5, -7.8), (4.1, -4.1)], 6.4, 130, 3, wall='#cfc6b4', top='#5f6b70', rise=.6, eave=.9, hatches=2)),
        _m('Gyro Beach washrooms', 381.4, -3576.4, 4, B(rect(14.7, 9.4, 128), 4.4, 218, 6, wall='#e3ddd0', roof='skillion', rise=1.0, eave=1.1, showers=((-7.6, -4.4), (-6.2, -6.2)))),
        _m('Gyro Beach north washrooms', 323.4, -3486.1, 4, B([(5.2, -3.7), (3.8, 4.9), (-5.1, 3.6), (-4.0, -4.8)], 5.6, 7, 3, wall='#c7b79c', roof='pyramidal', rise=2.4)),
        _m('The Apple', 400.0, -3605.6, 4, apple(Kit, rect(6.4, 6.4, 40), 4.4, 220)),
        _m('Rotary Beach washrooms', 695.6, -4234.8, 4, B([(7.4, -3.6), (5.3, 6.3), (-7.4, 3.6), (-5.3, -6.3)], 2.9, 282, 4, showers=((-7.9, -2.5),))),
        _m('Sarsons Beach washrooms', -139.0, -6794.0, 3, B(rect(7.3, 4.6, 43), 3.2, 133, 2, roof='pyramidal', rise=.9, eave=.45)),
        _m('Bertram Creek washrooms', -4472.0, -11186.0, 4, B([(6.2, 3.9), (-5.0, 5.4), (-6.2, -3.9), (5.0, -5.4)], 4.8, 82, 4, wall='#b59a78', top='#4d5a48', roof='pyramidal', rise=2.0)),
        _m('Bertram Creek picnic shelter', -4300.3, -11173.8, 4, shelter(Kit, [(4.7, 3.3), (.9, 5.7), (-3.4, 4.7), (-5.6, 1.2), (-4.9, -3.1), (-1.3, -5.6), (2.9, -5.0), (5.0, -2.4), (5.6, -.2)], 4.7)),
        _m('Sutherland Bay washrooms', 227.0, 1955.0, 4, B(rect(11.9, 10.4, 90), 3.4, 180, 3)),
    ]
