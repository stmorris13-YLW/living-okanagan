"""Boyce-Gyro Beach Park: the volleyball courts, the playground with its zipline, and table tennis, built by hand like the
landmarks (landmarks.py), which adds these to its own. No map or open data has any of them. What each place rests on:
  zipline, play       something 19 m long and up to 4 m high stood on the sand in the survey from the air of 2018, two smaller things beside it; that these are the zipline
                      and the climbing frame of the playground "right on the beach" (waymarking.com WMK3A0) is our reading
  sand volleyball     the widest sand there with no tree on it. That there are courts is the City's; where, and how many, is not published
  grass court, table  the small car park that the City turned into lawn, volleyball and table tennis in 2018; the survey shows its hollow
Sizes: a beach court is 16 m by 8 with a net at 2.43 m; the rest is representative, and city.json says so on the cards.
`lie` is how the ground slopes there by the survey: metres up for each metre east, and north."""
import math, numpy as np
from solids import lathe

RED, WOOD, STEEL, BLUE, YELLOW, WHITE = '#c3202b', '#8a6239', '#c9cdd0', '#2459a6', '#f0b51e', '#f4f4f0'
def laid(k, x, n, g, bearing, lie=(0.0, 0.0)):
    """turned to a bearing (its own x runs that way, degrees from north), set down, and tipped with the ground"""
    out = []
    for v, t, s, c in k.set(x, n, g, 90 - bearing): v[:, 2] += (v[:, 0] - x) * lie[0] + (v[:, 1] - n) * lie[1]; out.append((v, t, s, c))
    return out

def court(k, y0, tape):
    """a volleyball court, its long side along x and its middle at (0, y0)"""
    L, W, H = 8.0, 4.0, 2.43
    for a, b in (((-L, -W), (L, -W)), ((L, -W), (L, W)), ((L, W), (-L, W)), ((-L, W), (-L, -W))): k.bar((a[0], y0 + a[1], .1), (b[0], y0 + b[1], .1), .075, tape)
    for s in (-1, 1):
        k.tube([(0, y0 + s * (W + .8), -.4), (0, y0 + s * (W + .8), H + .15)], .09, STEEL, 6)
        for z in (H - .04, H - 1): k.bar((0, y0 + s * W, z), (0, y0 + s * (W + .8), z), .065, WHITE)
    k.bar((0, y0 - W, H - .04), (0, y0 + W, H - .04), .085, YELLOW); k.bar((0, y0 - W, H - 1), (0, y0 + W, H - 1), .07, YELLOW); k.bar((0, y0 - W, H - .5), (0, y0 + W, H - .5), .062, '#5b6066')
    for y in np.linspace(-W, W, 9): k.bar((0, y0 + y, H - 1), (0, y0 + y, H), .062, '#5b6066')      # cords of the net, as few as still read as one
def sand(Kit, bearing, lie):
    def pieces(x, n, g): k = Kit(); court(k, -6.25, BLUE); court(k, 6.25, BLUE); return laid(k, x, n, g, bearing, lie)
    return pieces
def lawn(Kit, bearing, lie):
    def pieces(x, n, g):
        k = Kit(); court(k, 0, WHITE)
        for a, b in ((10.9, -1.8), (10.9, 1.8)):                            # table tennis, of concrete, for outdoors
            k.block(a - 1.37, b - .76, a + 1.37, b + .76, .64, .76, '#3f6f86'); k.block(a - .06, b - .8, a + .06, b + .8, .76, .91, STEEL)
            for s in (-.8, .8): k.block(a + s - .15, b - .5, a + s + .15, b + .5, -.2, .64, '#a9a49a')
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

SHORE = 145.6                    # the bearing of the beach
def models(Kit, sheet, _m):
    return [
        _m('Gyro Beach volleyball', 332.9, -3554.5, 12.5, sand(Kit, SHORE, (.029, .021))), _m('Gyro Beach lawn volleyball', 426.5, -3592.0, 11.0, lawn(Kit, SHORE, (-.012, .004))),
        _m('Gyro Beach zipline', 335.0, -3588.5, 9.5, zipline(Kit, 199, (.056, .033))), _m('Gyro Beach playground', 346.0, -3605.0, 6.0, climber(Kit, sheet, 90, (.045, .035))),
    ]
