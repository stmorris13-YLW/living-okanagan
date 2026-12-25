"""The landmarks of Quilchena Park in Kettle Valley (kettle.py has the others there), built by hand: our own work. Read by landmarks.py."""
import math, numpy as np
from shapely.geometry import Polygon, box
from solids import extrude, part_solid
from kit import Kit, sheet

STEEL = '#c9cdd0'
HUES = ['#e2572b', '#f0b51e', '#2f7fc4', '#3f9f54', '#c8385a']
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

def models(Kit, _m):
    return [
        _m('Quilchena Park slide', -1640, -10468, 9, tunnel_slide, land=True, clear=10), _m('Quilchena Park playground', -1656, -10440, 14, hill_playground, land=True, clear=13), _m('Quilchena Park splash park', -1632.3, -10417.4, 9, splash_park, land=True, clear=10),
    ]
