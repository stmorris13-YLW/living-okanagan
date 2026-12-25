"""Boyce-Gyro Beach Park: the sand soccer pitch, the volleyball courts, and the playground with its zipline, built by hand like the
landmarks (landmarks.py), which adds these to its own. No map or open data has any of them. What each place rests on:
  soccer, volleyball  someone who knows the park: sand soccer on the north-west side of the walkway from the washrooms to Lakeshore Road,
                      volleyball on its south-east side. The survey from the air of 2018 shows a shallow hollow on each side; the sand lies in them, clear of
                      the crowns of the trees. Two courts, they think, side by side from west to east
  zipline, play       something 19 m long and up to 4 m high stood on the sand in that survey, two smaller things beside it; that these are the zipline
                      and the climbing frame of the playground "right on the beach" (waymarking.com WMK3A0) is our reading
Sizes: a beach court is 16 m by 8 with a net at 2.43 m, a beach soccer goal 5.5 by 2.2; the rest is representative, and city.json says so on the cards.
`lie` is how the ground slopes there: metres up for each metre east, and north, by the survey for the playground and as the map draws it for the sand."""
import math, numpy as np, shapely
from shapely.geometry import box
from geo import inv
from solids import extrude, lathe

RED, WOOD, STEEL, BLUE, YELLOW, WHITE, CORD, SAND = '#c3202b', '#8a6239', '#c9cdd0', '#2459a6', '#f0b51e', '#f4f4f0', '#5b6066', '#cead80'
def laid(k, x, n, g, bearing, lie=(0.0, 0.0)):
    """turned to a bearing (its own x runs that way, degrees from north), set down, and tipped with the ground"""
    out = []
    for v, t, s, c in k.set(x, n, g, 90 - bearing): v[:, 2] += (v[:, 0] - x) * lie[0] + (v[:, 1] - n) * lie[1]; out.append((v, t, s, c))
    return out

SHORE = 145.6                    # the bearing of the beach
SANDS = {'Gyro Beach sand soccer': (382.0, -3530.0, 38, 27, SHORE), 'Gyro Beach volleyball': (428.0, -3594.0, 23, 25, SHORE)}      # x, n, how long, how wide, and the bearing of the length
# For whoever joins this with the beaches (tools/bake/bake.py with LAWNS) and with bake/more.py. A model's top takes little snow, so the sand belongs in the ground:
#   1. bake.py, after the line that has mine('LAWNS'):  if SHORE is not None: AREAS += [(p, 'beach') for g, n in mine('SANDS') for p in beach.polygons(g)]      # sand laid in a park
#   2. bake/waterfront.py:  def SANDS(geo): import gyro; return gyro.sands()
#   3. here, GROUND = True: the models then bring no sand of their own
# and the walkway from the promenade at the washrooms to Lakeshore Road, which the map lacks, is a record for MORE's 'road': WALKWAY below.
GROUND = False
# The survey shows a strip dead straight, 6 m wide and flat, a metre above the hollows, from about (392, -3590) to (424, -3568); its line is carried on to the promenade and the
# pavement, whose own lines it meets at these two points. How much of the 6 m is paved is not known. In local metres, east and north.
WALKWAY = [(381.6, -3596.8), (431.7, -3562.5)]      # MORE: 'road': [(shapely.LineString(gyro.WALKWAY), 8, False, False, False, '0', '', '', '', '', '', '', 'footway', '', '')]
TOP = .02 if GROUND else .2      # the sand's surface over the ground at its middle: the map's ground is up to 15 cm off a plane there
def patch(L, W): return box(-L / 2 + 2, -W / 2 + 2, L / 2 - 2, W / 2 - 2).buffer(2, quad_segs=5)
def bed(k, name): GROUND or k.add(extrude(patch(*SANDS[name][2:4]), -.6, TOP, 3.5), SAND)
def sands():
    """[(outline in lon/lat, name)] of the sand, for a bake that can lay it as ground"""
    out = []
    for name, (x, n, L, W, b) in SANDS.items(): s, c = math.sin(math.radians(b)), math.cos(math.radians(b)); out.append((shapely.transform(patch(L, W), lambda q: np.column_stack(inv(x + q[:, 0] * s + q[:, 1] * c, n + q[:, 0] * c - q[:, 1] * s))), name))
    return out
def tape(k, L, W, y0=0):
    for a, b in (((-L, -W), (L, -W)), ((L, -W), (L, W)), ((L, W), (-L, W)), ((-L, W), (-L, -W))): k.bar((a[0] / 2, y0 + a[1] / 2, TOP + .04), (b[0] / 2, y0 + b[1] / 2, TOP + .04), .075, BLUE)
def court(k, y0):
    """a volleyball court, its long side along x and its middle at (0, y0)"""
    W, H = 4.0, TOP + 2.43; tape(k, 16, 8, y0)
    for s in (-1, 1):
        k.tube([(0, y0 + s * (W + .8), -.4), (0, y0 + s * (W + .8), H + .15)], .09, STEEL, 6)
        for z in (H - .04, H - 1): k.bar((0, y0 + s * W, z), (0, y0 + s * (W + .8), z), .065, WHITE)
    k.bar((0, y0 - W, H - .04), (0, y0 + W, H - .04), .085, YELLOW); k.bar((0, y0 - W, H - 1), (0, y0 + W, H - 1), .07, YELLOW); k.bar((0, y0 - W, H - .5), (0, y0 + W, H - .5), .062, CORD)
    for y in np.linspace(-W, W, 9): k.bar((0, y0 + y, H - 1), (0, y0 + y, H), .062, CORD)      # cords of the net, as few as still read as one
def volleyball(Kit, bearing, lie):
    def pieces(x, n, g): k = Kit(); bed(k, 'Gyro Beach volleyball'); court(k, -6.1); court(k, 6.1); return laid(k, x, n, g, bearing, lie)
    return pieces
def soccer(Kit, bearing, lie):
    def pieces(x, n, g):
        k = Kit(); bed(k, 'Gyro Beach sand soccer'); tape(k, 34, 23); Y, Z, D = 2.75, TOP + 2.2, 1.4
        for s in (-1, 1):
            a, b = s * 17, s * (17 + D)
            for y in (-Y, Y): k.tube([(a, y, -.3), (a, y, Z)], .08, YELLOW, 6); k.bar((a, y, Z), (b, y, TOP + .05), .062, CORD); k.bar((a, y, TOP + .05), (b, y, TOP + .05), .062, CORD)
            k.tube([(a, -Y, Z), (a, Y, Z)], .08, YELLOW, 6); k.bar((b, -Y, TOP + .05), (b, Y, TOP + .05), .062, CORD)
            for y in np.linspace(-Y, Y, 8)[1:-1]: k.bar((a, y, Z), (b, y, TOP + .05), .062, CORD)
            for q in (.33, .66): k.bar((a + (b - a) * q, -Y, Z - (Z - TOP) * q), (a + (b - a) * q, Y, Z - (Z - TOP) * q), .062, CORD)
        return laid(k, x, n, g, bearing, lie)
    return pieces

def zipline(Kit, bearing, lie):
    def pieces(x, n, g):
        k = Kit(); L = 8.6
        for s, h in ((-1, 3.7), (1, 3.3)):
            for y in (-1.5, 1.5): k.tube([(s * L, y, -.4), (s * (L - .3), 0, h)], .11, WOOD, 6)
            k.bar((s * (L - .3), -.25, h - .1), (s * (L - .3), .25, h - .1), .1, STEEL)
        k.tube([(-L + .3, 0, 3.6), (-L / 2, 0, 3.25), (0, 0, 3.05), (L / 2, 0, 3.0), (L - .3, 0, 3.2)], .065, '#5c5e60', 5)
        k.block(-L + .5, -.9, -L + 2.3, .9, .75, .9, WOOD)
        for y in (-.8, .8): k.block(-L + .6, y - .08, -L + .76, y + .08, -.3, .75, WOOD); k.block(-L + 2.04, y - .08, -L + 2.2, y + .08, -.3, .75, WOOD)
        for i in range(3): k.block(-L - .1 + i * .2, -.7, -L + .1 + i * .2, .7, .15 + i * .22, .27 + i * .22, WOOD)
        k.bar((-3.4, 0, 3.15), (-3.4, 0, 1.0), .062, '#2b2b2b'); k.disc(-3.4, 0, .22, .85, 1.0, '#2b2b2b', 12); return laid(k, x, n, g, bearing, lie)
    return pieces

def climber(Kit, sheet, bearing, lie):
    """a deck under a roof with a slide and a net to climb, and swings beside it"""
    def pieces(x, n, g):
        k = Kit(); z = 1.5
        for a in (-1, 1):
            for b in (-1, 1): k.tube([(a, b, -.3), (a, b, 3.1)], .09, BLUE, 6)
            k.bar((a, -1, z + .8), (a, 1, z + .8), .065, YELLOW)
        k.block(-1.1, -1.1, 1.1, 1.1, z - .14, z, '#5c5e60'); k.add(lathe([(0, 3.9), (.7, 3.55), (1.6, 3.0), (1.5, 2.9), (0, 3.5)][::-1], 4), RED)
        k.add(sheet(lambda u, v: (1 + 3.0 * u, (v - .5) * .8, max(.18, z * (1 - u * 1.08)) if u < .9 else .2), 8, 2, .13), YELLOW)
        for s in (-.4, .4): k.bar((1, s, z + .2), (3.7, s, .4), .065, YELLOW)
        for i in range(5): k.bar((-2.5 + .3 * i, -.9, .3 * i + .05), (-2.5 + .3 * i, .9, .3 * i + .05), .062, RED); k.bar((-2.6, -.9 + .45 * i, 0), (-1.05, -.9 + .45 * i, z), .062, RED)
        for s in (-2.2, 2.2): k.bar((s + 11.5, -1.2, -.2), (s + 11.5, 0, 2.5), .075, BLUE); k.bar((s + 11.5, 1.2, -.2), (s + 11.5, 0, 2.5), .075, BLUE)
        k.bar((9.3, 0, 2.5), (13.7, 0, 2.5), .08, BLUE)
        for s in (10.5, 12.5): k.bar((s - .22, 0, 2.5), (s - .22, 0, .55), .062, '#5c5e60'); k.bar((s + .22, 0, 2.5), (s + .22, 0, .55), .062, '#5c5e60'); k.block(s - .3, -.12, s + .3, .12, .45, .58, '#2b2b2b')
        return laid(k, x, n, g, bearing, lie)
    return pieces

def models(Kit, sheet, _m):
    return [
        _m('Gyro Beach sand soccer', *SANDS['Gyro Beach sand soccer'][:2], 17, soccer(Kit, SHORE, (-.007, -.009)), clear=21), _m('Gyro Beach volleyball', *SANDS['Gyro Beach volleyball'][:2], 13, volleyball(Kit, SHORE, (-.013, -.012)), clear=17),
        _m('Gyro Beach zipline', 335.0, -3588.5, 9.5, zipline(Kit, 199, (.056, .033))), _m('Gyro Beach playground', 346.0, -3605.0, 6.0, climber(Kit, sheet, 90, (.045, .035))),
    ]
