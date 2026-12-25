"""Midtown's and Benvoulin's landmarks, built by hand: Orchard Park, Benvoulin Church, the Father Pandosy Mission, the Landmark
towers, the Parkinson Recreation Centre with the one being built beside it, and Brent's Grist Mill (our own work: no
third-party models, and nothing traced from a photograph). The outlines are the map's and the heights the City's survey's, where
they give them; the rest is our reading of written descriptions, and the cards in places/ say so on each card. Read by
landmarks.py: local metres, x east, n north, z up. The bake keeps sixteenths of a metre, so nothing here is thinner than 0.12 m."""
import math, numpy as np
from shapely.geometry import LineString, Polygon, box
import detail
from kit import Kit, flatwise, gabled, pointed
from solids import extrude, part_solid, TINT

# ---------------------------------------------------------------------------------------------------- Orchard Park
MALL = (4046.0, -871.0)
PARK = [(4021, -712), (4021, -711), (3997, -712), (3997, -715), (3989, -715), (3989, -740), (3981, -740), (3981, -737), (3971, -737), (3971, -720), (3972, -719), (3970, -717), (3951, -717), (3951, -715), (3931, -715), (3931, -717), (3903, -717), (3901, -719), (3901, -767), (3899, -767), (3899, -792), (3901, -792), (3901, -859), (3903, -860), (3935, -860), (3935, -863), (3951, -863), (3951, -860), (4000, -860), (4000, -841), (4007, -841), (4007, -880), (4013, -880), (4013, -902), (3981, -902), (3981, -894), (3951, -893), (3951, -902), (3918, -902), (3918, -1009), (3954, -1009), (3954, -1011), (3964, -1011), (3964, -1009), (4011, -1010), (4011, -1020), (4020, -1029), (4018, -1030), (4025, -1037), (4027, -1035), (4037, -1045), (4061, -1046), (4077, -1029), (4086, -1029), (4086, -1032), (4091, -1032), (4114, -1010), (4137, -1034), (4150, -1034), (4199, -986), (4199, -973), (4150, -925), (4147, -925), (4147, -920), (4150, -920), (4158, -912), (4180, -934), (4189, -925), (4189, -861), (4147, -861), (4147, -836), (4156, -836), (4156, -712), (4135, -711), (4133, -714), (4121, -714), (4119, -711), (4114, -718), (4109, -714), (4064, -713), (4055, -714), (4055, -712), (4046, -712), (4046, -715), (4032, -715), (4031, -712)]
# the big shops round the edge stand higher than the halls between them: (corners, height)
BIG = [([(3895, -868), (3992, -868), (3992, -705), (3895, -705)], 11.3), ([(4096, -836), (4160, -836), (4160, -705), (4096, -705)], 10.2), ([(4112, -936), (4195, -936), (4195, -861), (4112, -861)], 9.6), ([(4114, -1009.5), (4141, -1040), (4152, -1040), (4205, -986), (4205, -972), (4150, -923)], 10.6), ([(3912, -1015), (3972, -1015), (3972, -896), (3912, -896)], 9.4)]
HALLS = [[(4040, -734), (4040, -868), (4043, -1002)], [(4024, -872), (4106, -876)], [(4032, -984), (3980, -984)]]
# doors, where the outline steps out for them: (x, n, facing in degrees from east, half its width, height, how it is drawn)
DOORS = [(4039, -715, 90, 7.5, 10.4, 'hall'), (4049, -1045.5, 270, 10, 10.4, 'hall'), (4147.5, -848, 0, 6, 9.4, 'hall'), (3899, -779.5, 180, 9, 12.6, 'shop'), (3941, -715, 90, 8, 12.6, 'shop'), (3959, -1011, 270, 6, 10.6, 'shop'), (3918, -956, 180, 7, 10.6, 'shop'), (4009, -711.5, 90, 6, 9.2, 'shop'), (4086, -713.5, 90, 6, 9.2, 'shop'), (4145, -711.5, 90, 5.5, 11.4, 'shop'), (4156, -775, 0, 7, 11.4, 'shop'), (4189, -893, 0, 8, 11.0, 'shop'), (4174.5, -949, 45, 7, 11.8, 'shop')]
def door(k, x, y, facing, w, h, kind, colour):
    a = math.radians(facing); m, u = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); c = np.array([x, y], float); put = lambda t, d, a, b, z0, z1, col, style='structure': k.add(detail.slab(c + u * t + m * d, u, m, a, b, z0, z1), col, style)
    if kind == 'hall':                                                  # a glass porch under a flat roof
        put(0, 1.6, w, 1.7, -.5, h - 1.2, TINT['darkglass'], 'glass'); put(0, 2.2, w + 1.2, 3.0, h - 1.2, h - .5, '#d8d8d4')
        for e in (-1, 1): put(e * (w + .5), 4.4, .3, .3, -.5, h - 1.2, '#d8d8d4'); put(e * (w + .2), .8, .6, 1.0, -.5, h - 1.2, '#8f8f8a')
    else:
        put(0, .9, w, 1.1, -.5, h, colour); put(0, 2.1, w * .66, .14, -.5, 3.6, TINT['darkglass'], 'glass'); put(0, 2.9, w * .8, 1.0, 3.7, 4.1, '#d8d8d4'); put(0, 2.1, w * .5, .16, h - 3.0, h - 1.2, '#d8d8d4')
def orchard_park(x, n, g):
    k = Kit(); at = lambda P: [(a - MALL[0], b - MALL[1]) for a, b in P]; whole = Polygon(at(PARK)); store, low = TINT['store'], 7.4
    big = [(whole.intersection(Polygon(at(P))), h) for P, h in BIG]; big = [(max(p.geoms, key=lambda q: q.area) if p.geom_type != 'Polygon' else p, h) for p, h in big]; k.add(detail.crown(whole, 0, low, .6), store, 'concrete')
    for i, (p, h) in enumerate(big):
        k.add(detail.crown(p, 0, h, .9), store, 'concrete'); roof = p.buffer(-.5, join_style='mitre'); k.add(extrude(roof, h - .9, h - .72, 0), ('#c9c9c4', '#8f8f8a')[i % 2])
        for v, t, c in detail.plant(p, h - .72): k.add((v, t), c)
    halls = [LineString(at(P)) for P in HALLS]; glass = [h.buffer(3.2, cap_style='flat', join_style='mitre') for h in halls]; roof = whole.difference(box(0, 0, 0, 0).union(Polygon()).buffer(0))
    for p, _ in big: roof = roof.difference(p.buffer(1.5))
    for q in glass: roof = roof.difference(q.buffer(1.5))
    for p in getattr(roof, 'geoms', [roof]):
        if p.area > 300:
            for v, t, c in detail.plant(p, low - .6): k.add((v, t), c)
    for h in halls:                                                     # daylight over the halls: a ridge of glass on a kerb
        for a, b in zip(h.coords, h.coords[1:]):
            a, b = np.array(a), np.array(b); u = detail.unit(b - a); v = np.array([-u[1], u[0]]); L = math.hypot(*(b - a)); k.add(detail.slab((a + b) / 2, u, v, L / 2, 3.2, low - .6, low + .5), '#d8d8d4')
            V = np.array([[*(a - v * 2.9), low + .5], [*(a + v * 2.9), low + .5], [*a, low + 2.3], [*(b - v * 2.9), low + .5], [*(b + v * 2.9), low + .5], [*b, low + 2.3]]); k.add((V, np.array([0, 2, 1, 3, 4, 5, 0, 3, 5, 0, 5, 2, 1, 2, 5, 1, 5, 4])), TINT['titanium'])
            for s in np.arange(4, L - 2, 6.0):
                for e in (-1, 1): q = a + u * s; k.bar((*(q + v * e * 2.95), low + .5), (*q, low + 2.38), .09, '#d8d8d4')
    for i, (a, b, f, w, h, kind) in enumerate(DOORS): door(k, a - MALL[0], b - MALL[1], f, w, h, kind, ('#5d7480', '#6b5a48', '#77413a', '#3b3d40', '#2c5a44')[i % 5])
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Benvoulin Church
CHURCH = (3857.0, -1580.0); TURN = -35.5
CHURCH_AT = [(10.7, 13.0), (4.5, 13.2), (3.9, 11.3), (1.9, 10.7), (1.9, 4.4), (-1.4, 1.1), (-11.0, .8), (-11.8, -9.0), (-8.9, -9.0), (-8.9, -11.9), (.1, -12.2), (.6, -3.4), (10.7, -3.3), (10.9, 2.8), (13.1, 2.8), (13.1, 10.8)]
def church(x, n, g):
    """a small wooden church of 1892 in the Gothic taste: steep crossed gables, pointed windows, and a bell tower open at the top"""
    k, W, R, T, D = Kit(), '#f0eee4', '#4a4642', '#6b5a48', TINT['darkglass']; base = .5
    for x0, y0, x1, y1 in ((-8.4, -11.4, 0, .7), (-11.2, -8.5, -8.4, .6), (2.3, -2.9, 10.3, 10.8), (10.3, 3.2, 12.7, 10.4), (-.2, -3.2, 2.6, 1.0)): k.block(x0, y0, x1, y1, -1.5, base, '#9b968c')
    # the church: a gable to the road and one across it, then the hall behind on the same plan
    gabled(k, -11.0, -8.3, 0, -2.6, 4.2, 9.6, W, R, 'x', .4, base, .28); gabled(k, -7.6, -11.2, -1.4, .5, 4.2, 10.0, W, R, 'y', .4, base, .28)
    gabled(k, 2.5, 2.9, 12.5, 9.0, 3.9, 8.0, W, R, 'x', .4, base, .28); gabled(k, 3.6, -2.7, 9.4, 12.6, 3.9, 7.8, W, R, 'y', .4, base, .28); k.block(-.6, -3.1, 3.7, .9, base, 3.4, W); k.block(-.7, -3.3, 3.8, 1.1, 3.4, 3.65, R)
    # windows, each a pointed light in a frame
    def light(c, facing, w, z0, z1): k.add(flatwise(pointed(w + .36, z0 - .16, z1 + .26), c, facing, 0, .13), T); k.add(flatwise(pointed(w, z0, z1), c, facing, .02, .17), D, 'glass')
    light((-11.0, -5.45), 180, 1.7, 3.9, 7.4)
    for e in (-1.7, 0, 1.7): light((-4.5 + e, -11.2), 270, .85, 1.7, 5.4 if e == 0 else 4.4); light((-4.5 + e, .5), 90, .85, 1.7, 5.4 if e == 0 else 4.4)
    for e in (-1.4, 1.4): light((6.5 + e, 12.6), 90, .8, 1.6, 4.4); light((6.5 + e, -2.7), 270, .8, 1.6, 4.4); light((12.5, 5.95 + e), 0, .8, 1.6, 4.4)
    k.add(flatwise(pointed(1.7, base, 3.5), (-11.0, -5.45), 180, 0, .16), T); k.block(-12.6, -6.7, -11.0, -4.2, -.6, .3, '#9b968c')
    # the tower: open at the top behind a rail, with an arch on each side, under a low cap; its top is the height the City's survey gives, 15 m
    tx, ty, h = -9.4, -.9, 1.65; k.block(tx - h, ty - h, tx + h, ty + h, -1.5, 9.4, W); k.block(tx - h - .15, ty - h - .15, tx + h + .15, ty + h + .15, 9.3, 9.6, T)
    for sx in (-1, 1):
        for sy in (-1, 1): k.block(tx + sx * (h - .2) - .2, ty + sy * (h - .2) - .2, tx + sx * (h - .2) + .2, ty + sy * (h - .2) + .2, 9.6, 12.7, W)
    for f in (0, 90, 180, 270):
        a = math.radians(f); c = np.array([tx + math.cos(a) * (h - .16), ty + math.sin(a) * (h - .16)]); lintel = box(-h, 11.3, h, 12.7).difference(pointed(2.3, 9.0, 12.35, 1.1)); k.add(flatwise(lintel, c, f, 0, .16), W); k.add(flatwise(box(-h + .3, 10.35, h - .3, 10.5), c, f, 0, .14), T)
        for s in np.arange(-1.05, 1.1, .35): k.add(flatwise(box(s - .06, 9.6, s + .06, 10.35), c, f, 0, .13), T)
        light((tx + math.cos(a) * h, ty + math.sin(a) * h), f, .7, 5.6, 7.9) if f != 0 else None
    k.block(tx - h - .2, ty - h - .2, tx + h + .2, ty + h + .2, 12.7, 13.0, T); k.add(part_solid(box(tx - h - .35, ty - h - .35, tx + h + .35, ty + h + .35), 13.0, 15.0, 'pyramidal', 1.95, floor=False, below=0), R)
    k.add(part_solid(box(tx - .4, ty - .4, tx + .4, ty + .4), 10.6, 11.6, 'pyramidal', .7, floor=True, below=0), '#7a6a35'); k.bar((tx, ty - h + .2, 11.65), (tx, ty + h - .2, 11.65), .09, '#3b3d40'); return k.set(x, n, g, TURN)

# ---------------------------------------------------------------------------------------------------- the Father Pandosy Mission
MISSION = (2081.0, -4171.0)
# the outlines the map has on its four acres: (middle x, y, long side, short side, which way the long side runs, the kind drawn). The map names
# none of them: the barn is the long one by itself, the chapel the one with a lean-to, and the open sheds are the narrow ones.
YARD = [(26.8, -3.1, 18.8, 8.2, 62, 'barn'), (-26.9, -25.0, 11.0, 7.0, 153, 'chapel'), (-40.8, -20.0, 12.4, 5.3, 153, 'log'), (-36.3, -15.0 + 1.5, 8.6, 6.0, 154, 'log'), (1.5, -28.1, 8.7, 5.5, 156, 'log'), (-17.0, -47.3, 8.6, 7.3, 60, 'board'), (-.4, 34.7, 8.9, 5.7, 65, 'board'), (5.6 + 1.2, 32.2 - .5, 8.6, 5.7, 66, 'log'), (-15.2, 37.1, 10.7, 8.0, 154, 'board'), (24.5, -44.3, 22.0, 4.9, 53, 'shed'), (-3.1, -40.3, 26.0, 4.0, 153, 'shed'), (36.3, 23.8, 23.3, 4.3, 154, 'shed')]
LOG, CHINK, SHAKE, BOARD, WHITEWASH = '#6b5a48', '#a58f6e', '#5c5852', '#7a6a55', '#f0eee4'
def logs(k, x0, y0, x1, y1, z0, z1):
    """a wall of squared logs, every other course standing a little proud, with the corners crossed"""
    for i, z in enumerate(np.arange(z0, z1 - .1, .34)): e = .13 if i % 2 else 0.0; k.block(x0 - e, y0 - .13 + e, x1 + e, y1 + .13 - e, z, min(z + .34, z1), LOG if i % 2 else BOARD)
def cabin(L, W, kind, seed):
    k = Kit(); a, b = L / 2, W / 2; dark = TINT['darkglass']; tall = kind == 'chapel'; eave = 3.5 if tall else 2.7; k.block(-a - .1, -b - .1, a + .1, b + .1, -1.2, .3, '#8f8f8a')
    if kind == 'barn':                                                  # two cells of round logs with the way through between them, under one long roof
        for x0, x1 in ((-a, -2.1), (2.1, a)): logs(k, x0, -b, x1, b, .3, 4.6)
        gabled(k, -a, -b, a, b, 4.7, 8.2, LOG, SHAKE, 'x', .7, 4.5)
        for y in (-b, b): k.add(flatwise(box(-2.0, .2, 2.0, 4.4), (0, y), 90 if y > 0 else 270, -.3, .13), '#4a3a2a') if y > 0 else None
        for x in (-a, a): k.add(flatwise(box(-.6, 5.1, .6, 6.5), (x, 0), 0 if x > 0 else 180, .1), dark, 'glass')
        return k
    if kind == 'shed':                                                  # open along one side
        for x in np.linspace(-a + .2, a - .2, max(3, int(L // 3.6))): k.block(x - .12, -b + .1, x + .12, -b + .34, -1.0, 2.9, LOG)
        k.block(-a, b - .2, a, b, -1.0, 2.4, BOARD); [k.block(x - .1, -b, x + .1, b, -1.0, 2.4, BOARD) for x in (-a + .1, a - .1)]
        V = [(x, y, z + t) for t in (0, .2) for x, y, z in ((-a - .4, -b - .6, 3.0), (a + .4, -b - .6, 3.0), (a + .4, b + .4, 2.35), (-a - .4, b + .4, 2.35))]; return k.add((V, np.array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7])), SHAKE)
    wall = LOG if kind != 'board' else CHINK; gabled(k, -a, -b, a, b, eave, eave + b * (1.15 if tall else .85), wall, SHAKE, 'x', .45, .3)
    if kind != 'board': logs(k, -a, -b, a, b, .3, eave - .1)
    out = .15 if kind != 'board' else .0
    k.add(flatwise(box(-.5, .3, .5, 2.3), (0 if not tall else -a, -b if not tall else 0), 270 if not tall else 180, out), '#3b3d40')
    for x in (-a * .55, a * .55):
        for y in (-b, b): k.add(flatwise(box(-.42, 1.25, .42, 2.25), (x, y), 90 if y > 0 else 270, out), dark, 'glass')
    if tall:                                                            # the shed at its back, and a cross over the door
        logs(k, a * .1, -b - 2.6, a, -b, .3, 2.1); V = [(x, y, z + t) for t in (0, .18) for x, y, z in ((a * .1 - .3, -b - 3.0, 2.0), (a + .4, -b - 3.0, 2.0), (a + .4, -b, 3.2), (a * .1 - .3, -b, 3.2))]; k.add((V, np.array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7])), SHAKE)
        top = eave + b * 1.15; k.block(-a - .1, -.07, -a + .06, .07, top, top + 1.1, WHITEWASH); k.block(-a - .1, -.38, -a + .06, .38, top + .62, top + .76, WHITEWASH)
    elif seed % 2: k.block(a * .5 - .4, -.4, a * .5 + .4, .4, eave, eave + b * .85 + 1.0, '#8f8f8a')
    return k
def mission(x, n, g):
    k = Kit()
    for i, (cx, cy, L, W, deg, kind) in enumerate(YARD): k.parts += cabin(L, W, kind, i).set(cx, cy, 0, deg)
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- the Landmark towers
# the map's outline of each, about a point: (middle, outline, height by the City's survey, storeys as published, height of the plant on its roof)
OFFICES = {
    'Landmark 1': ((2710.0, -841.5), [(-21.4, -12.3), (20.4, -12.4), (20.5, -9.1), (23.9, -9.1), (23.9, 8.6), (20.6, 8.7), (20.7, 12.1), (-21.2, 12.4), (-21.2, 8.9), (-24.7, 8.9), (-24.8, -8.9), (-21.4, -9.0)], 28.8, 7, 3.0),
    'Landmark 2': ((2589.3, -847.3), [(10.7, 20.7), (-10.3, 20.8), (-10.3, 17.4), (-13.5, 17.4), (-13.9, -17.1), (-10.3, -17.3), (-10.3, -20.7), (10.4, -20.8), (10.4, -17.5), (13.5, -17.5), (13.8, 17.3), (10.7, 17.3)], 48.8, 11, 3.6),
    'Landmark 3': ((2542.1, -676.3), [(14.6, 18.1), (14.5, 21.7), (3.2, 21.7), (3.2, 20.5), (-.1, 20.5), (-.1, 21.7), (-15.2, 21.7), (-15.2, 18.0), (-18.7, 18.0), (-18.7, 3.0), (-17.5, 3.0), (-17.5, -3.8), (-18.5, -3.8), (-18.5, -15.1), (-15.0, -15.1), (-15.0, -18.9), (-11.1, -18.9), (-11.1, -22.5), (.4, -22.5), (.4, -21.0), (3.6, -21.0), (3.6, -22.3), (14.8, -22.3), (14.8, -18.7), (18.1, -18.6), (18.1, -3.7), (17.0, -3.7), (17.0, 3.1), (18.2, 3.1), (18.1, 18.1)], 26.2, 8, 0.0),
    'Landmark 4': ((2495.4, -629.5), [(22.1, 14.7), (3.2, 14.8), (3.2, 13.6), (-3.6, 13.7), (-3.6, 14.6), (-22.2, 14.6), (-22.3, 11.2), (-25.7, 11.2), (-25.8, -.4), (-24.6, -.4), (-24.6, -3.5), (-25.7, -3.5), (-25.8, -11.2), (-22.1, -11.2), (-22.1, -14.6), (-3.4, -14.8), (-3.4, -13.8), (3.5, -13.9), (3.5, -14.6), (22.1, -14.9), (22.1, -11.1), (25.5, -11.1), (25.6, -3.3), (24.5, -3.3), (24.6, -.1), (25.7, -.1), (25.7, 11.4), (22.1, 11.3)], 31.8, 8, 3.0),
    'Landmark 5': ((2450.3, -694.6), [(18.5, 3.5), (18.3, 22.1), (3.5, 22.0), (3.5, 20.8), (.3, 20.7), (.2, 22.1), (-18.5, 22.0), (-18.3, 3.1), (-17.2, 3.1), (-17.2, -3.4), (-18.3, -3.4), (-18.2, -22.3), (.7, -22.2), (.6, -20.8), (3.7, -20.7), (3.7, -22.0), (18.5, -21.9), (18.3, -3.3), (17.4, -3.4), (17.3, 3.5)], 30.5, 8, 3.0),
}
FOUND = 1.5                                                             # how far a wall goes below the ground at the middle, for a slope
def storeys(k, p, z0, z1, n, band, wall, glass=TINT['darkglass'], proud=.16, first=False):
    """n storeys between two heights: glass, with the edge of each floor standing out from it as a band"""
    k.add(extrude(p.buffer(-proud, join_style='mitre'), z0 - (FOUND if z0 == 0 else 0), z1, 0), glass, 'glass'); f = (z1 - z0) / n
    for i in range(0 if first else 1, n + 1): z = z0 + i * f; k.add(extrude(p, max(z - band * .35, z0), min(z + band * .65, z1 + .5), 0), wall)
    return k
def office(name):
    (cx, cy), outline, top, n, roof = OFFICES[name]
    def pieces(x, n_, g):
        k = Kit(); p = Polygon(outline); storeys(k, p, 0, top - roof - .5, n, 1.35, '#c9c2b2')
        if roof: a, b, c, d = p.bounds; k.block(a * .45, b * .4, c * .45, d * .4, top - roof - .5, top, '#8f8f8a')
        return k.set(x, n_, g)
    return pieces
def around(outline, by=2.0): return [tuple(q) for q in Polygon(outline).buffer(by, join_style='mitre').exterior.coords[:-1]]
SIX, SEVEN = [(-15.8, -18.9), (15.6, -18.9), (15.6, 18.9), (-15.8, 18.9)], [(-34.3, -25.0), (34.3, -25.0), (34.3, 25.0), (-34.3, 25.0)]
def landmark_six(x, n, g):
    """18 storeys of glass, 81 m to the top of what stands on its roof"""
    k = Kit(); p = Polygon(SIX); storeys(k, p, 0, 75.6, 18, .4, '#c9cdd0', 2)
    for sx in (-1, 1):
        for sy in (-1, 1): k.block(sx * 15.3 - .55, sy * 18.5 - .55, sx * 15.3 + .55, sy * 18.5 + .55, -FOUND, 76.6, '#c9cdd0')
    k.block(-9, -11, 9, 11, 75.6, 81.0, '#8f8f8a'); k.add(extrude(box(-16.6, -23.0, 16.6, -18.7), 4.2, 4.7, 0), '#c9cdd0'); return k.set(x, n, g)
def landmark_seven(x, n, g):
    """seven levels of parking, then 16 of offices behind dark glass and two of plant: 91 m"""
    k = Kit(); base = Polygon(SEVEN); deck, office_top = 22.4, 84.0; k.add(extrude(base.buffer(-1.2), -FOUND, deck, 0), '#3b3d40')
    k.add(extrude(box(-33.0, -24.6, 33.0, -20), -FOUND, 4.0, 0), TINT['darkglass'], 'glass')
    for i in range(1, 8): z = i * deck / 7; k.add(extrude(base, z - .35, z + (.85 if i < 7 else 1.0), 0), '#c9c2b2')
    for u in np.linspace(-33.6, 33.6, 9):
        for v in (-24.3, 24.3): k.block(u - .4, v - .4, u + .4, v + .4, -FOUND, deck, '#c9c2b2')
    tower = box(-24, -23.5, 24, 3.5); storeys(k, tower, deck, office_top, 16, .3, '#3b3d40'); k.add(extrude(tower.buffer(-2.6, join_style='mitre'), office_top, 91.0, 0), '#3b3d40'); return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- the Parkinson Recreation Centre
REC, NEWREC = (2744.4, -421.7), (2712.0, -232.0)
REC_AT = [(6.3, 13.9), (6.2, 39.7), (-13.1, 39.6), (-13.1, 38.8), (-22.6, 38.7), (-22.5, 23.2), (-26.2, 23.2), (-35.1, 14.5), (-35.1, 10.7), (-41.0, 10.6), (-40.9, -9.8), (-49.8, -9.9), (-49.6, -35.9), (3.3, -35.5), (3.3, -33.5), (14.1, -33.4), (13.9, -2.8), (16.6, -2.8), (16.6, -5.5), (25.0, -5.4), (25.0, -2.9), (27.6, -2.8), (27.6, -5.6), (62.7, -5.4), (62.7, 5.3), (58.0, 5.3), (57.9, 7.2), (61.4, 7.2), (61.3, 26.4), (53.3, 26.4), (53.3, 25.4), (41.2, 25.3), (41.1, 27.5), (33.7, 27.5), (33.7, 25.1), (20.4, 25.1), (20.5, 10.0), (17.3, 10.0), (17.3, 12.6), (10.0, 12.6), (10.0, 13.9)]
def recreation_centre(x, n, g):
    """the centre of 1972: low wings round a pool hall and a gymnasium, which stand to the 7.3 m the City's survey gives"""
    k = Kit(); p = Polygon(REC_AT); low = 4.6; wall, trim = '#c9c2b2', '#6b5a48'; k.add(detail.crown(p, 0, low, .5), wall); k.add(extrude(p.buffer(.2, join_style='mitre'), low - .9, low - .3, 0), trim)
    for hall in (box(-48.0, -34.0, 2.0, -11.0), box(-21.5, 13.0, 5.0, 38.0)):
        hall = hall.intersection(p.buffer(-.8, join_style='mitre')); a, b, c, d = hall.bounds; k.add(detail.crown(hall, low - .8, 7.3, .5), wall); k.add(extrude(hall.buffer(.15, join_style='mitre'), 5.2, 6.3, 0), TINT['darkglass'], 'glass')
        for u in np.arange(a + 5, c - 3, 7.5): k.block(u - 1.2, (b + d) / 2 - 4, u + 1.2, (b + d) / 2 + 4, 6.7, 7.2, '#c9cdd0')
    k.block(16.9, -5.9, 24.7, -5.3, -FOUND, 3.4, TINT['darkglass'], 'glass'); k.block(14.6, -11.0, 27.2, -5.0, 3.4, 3.9, trim); [k.block(u - .2, -10.6, u + .2, -10.2, -FOUND, 3.4, trim) for u in (15.4, 20.9, 26.4)]
    for u in np.arange(-46, 1, 5.9): k.block(u, -36.0, u + 3.4, -35.4, .9, 3.2, TINT['darkglass'], 'glass')
    for u in np.arange(30, 60, 5.9): k.block(u, -5.8, u + 3.4, -5.2, .9, 3.2, TINT['darkglass'], 'glass')
    return k.set(x, n, g)
LONG, SHORT = (-62.0, 3.0, 58.0, 45.0), (18.0, -60.0, 58.0, 3.0)        # the two arms of the L, each (x0, y0, x1, y1)
def new_centre(x, n, g):
    """what is being built beside it: an L on its slab, part of the frame up, with curved roof beams over the end that has them"""
    k = Kit(); steel, slab = '#6d7a80', '#b9b6ae'; k.add(extrude(box(*LONG).union(box(*SHORT)), -FOUND, .4, 0), slab)
    for (x0, y0, x1, y1), done in ((LONG, .62), (SHORT, 1.0)):
        X = np.linspace(x0 + 1.5, x1 - 1.5, round((x1 - x0) / 8)); Y = np.linspace(y0 + 1.5, y1 - 1.5, round((y1 - y0) / 11.5)); X = X[X >= x1 - (x1 - x0) * done]; timber = (x0, y0) == SHORT[:2]; wave = lambda v: 10.1 + 1.7 * math.sin((v - Y[0]) / (Y[-1] - Y[0]) * 2 * math.pi)
        for u in X:
            for v in Y: k.block(u - .22, v - .22, u + .22, v + .22, .4, wave(v) if timber else 9.6, steel)
            if not timber: [k.block(u - .18, Y[0], u + .18, Y[-1], z - .5, z, steel) for z in (5.2, 9.6)]
            else: k.tube([(u, v, wave(v)) for v in np.linspace(Y[0], Y[-1], 13)], .48, '#a8845a', 4)
        if not timber: [k.block(X[0], v - .18, X[-1], v + .18, z - .45, z, steel) for v in Y for z in (5.2, 9.6)]; k.block(X[len(X) // 2], Y[0], X[-1], Y[-1], 5.2, 5.45, slab)
        else: [k.block(X[0], v - .18, X[-1], v + .18, 9.3, 9.7, steel) for v in (Y[0], Y[-1])]
    for i in range(3): k.block(-58 + i * 13.5, -30, -46 + i * 13.5, -27, .1, 2.9, '#e6e6e2'); k.block(-54 + i * 13.5, -30.2, -52.8 + i * 13.5, -29.9, .5, 2.4, '#3b3d40')
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- Brent's Grist Mill
MILL, BARN = (4054.0, -35.6), (4110.6, -21.9)
def grist_mill(x, n, g):
    """the mill of 1871: two floors of old boards under a gable, the ground a step lower at one end; and the dairy barn that came with it"""
    k = Kit(); a, b = 5.5, 4.9; k.block(-a - .1, -b - .1, a + .1, b + .1, -FOUND, .5, '#9b968c'); gabled(k, -a, -b, a, b, 4.9, 7.9, BOARD, SHAKE, 'x', .45, .5, .24)
    for u in np.arange(-a + .5, a, 1.0):                                # the battens of its boards, and the posts at the corners
        for v, f in ((-b, 270), (b, 90)): k.add(flatwise(box(-.07, .5, .07, 4.8), (u, v), f, 0, .13), LOG)
    for sx in (-1, 1):
        for sy in (-1, 1): k.block(sx * a - .2, sy * b - .2, sx * a + .2, sy * b + .2, .5, 4.9, LOG)
        for z in (1.2, 3.6, 5.5): k.add(flatwise(box(-.4, z, .4, z + 1.0), (sx * a, 0 if z > 5 else 2.2), 0 if sx > 0 else 180, .02), TINT['darkglass'], 'glass')
        k.add(flatwise(box(-b, 2.8, b, 3.05), (sx * a, 0), 0 if sx > 0 else 180, 0, .13), LOG)
    k.add(flatwise(box(-.9, .5, .9, 2.6), (.5, -b), 270, .02, .18), '#4a3a2a'); k.block(-a, b, a * .2, b + 2.6, -FOUND, 2.3, BOARD)
    V = [(u, v, z + t) for t in (0, .2) for u, v, z in ((-a - .3, b, 3.2), (a * .2 + .3, b, 3.2), (a * .2 + .3, b + 3.0, 2.3), (-a - .3, b + 3.0, 2.3))]; k.add((V, np.array([2, 1, 0, 2, 0, 3, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7])), SHAKE)
    w = Kit(); a, b = 5.75, 5.4; w.block(-a - .1, -b - .1, a + .1, b + .1, -FOUND, .4, '#9b968c'); gabled(w, -a, -b, a, b, 3.1, 6.2, '#a58f6e', SHAKE, 'x', .45, .4, .24)
    for sx in (-1, 1): w.add(flatwise(box(-1.2, .4, 1.2, 2.8), (sx * a, 0), 0 if sx > 0 else 180, .02, .16), '#4a3a2a'); w.add(flatwise(box(-.5, 3.7, .5, 4.8), (sx * a, 0), 0 if sx > 0 else 180, .02, .16), '#4a3a2a')
    k.parts = [(v, t, s, c) for v, t, s, c in k.set(0, 0, 0, 2.5)] + w.set(BARN[0] - MILL[0], BARN[1] - MILL[1], 0, 67); return k.set(x, n, g)

def models(Kit, _m):
    return [
        _m('Orchard Park', *MALL, 130, orchard_park, outline=[tuple(q) for q in Polygon([(a - MALL[0], b - MALL[1]) for a, b in PARK]).buffer(2, join_style='mitre').exterior.coords[:-1]]),
        _m('Benvoulin Church', *CHURCH, 17, church, clear=19), _m('Father Pandosy Mission', *MISSION, 30, mission, outline=[(-52, -8), (-52, -32), (-28, -60), (40, -62), (54, 22), (34, 38), (12, 46), (-28, 50)]),
        *[_m(name, *at, 21, office(name), outline=around(P)) for name, (at, P, *_) in OFFICES.items()],
        _m('Landmark 6', 2533.9, -775.7, 22, landmark_six, outline=around(SIX)), _m('Landmark 7', 2633.1, -689.5, 34, landmark_seven, outline=around(SEVEN)),
        _m('Parkinson Recreation Centre', *REC, 40, recreation_centre, outline=around(REC_AT), clear=REC_AT), _m('New Parkinson Recreation Centre', *NEWREC, 40, new_centre, clear=72),
        _m("Brent's Grist Mill", *MILL, 9, grist_mill, clear=11, outline=[(-9, -9), (48, -5), (68, 5), (65, 26), (48, 24), (-9, 11)]),
    ]
