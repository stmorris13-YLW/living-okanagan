"""Midtown's and Benvoulin's landmarks, built by hand: Orchard Park, Benvoulin Church and the Father Pandosy Mission (our own work: no
third-party models, and nothing traced from a photograph). The outlines are the map's and the heights the City's survey's, where
they give them; the rest is our reading of written descriptions, and city.json "landmarks" says so on each card. Read by
landmarks.py: local metres, x east, n north, z up. The bake keeps sixteenths of a metre, so nothing here is thinner than 0.12 m."""
import math, numpy as np
from shapely.geometry import LineString, Polygon, box
import detail
from kit import Kit, _m, flatwise, gabled, pointed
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

MODELS = [
    _m('Orchard Park', *MALL, 130, orchard_park, outline=[tuple(q) for q in Polygon([(a - MALL[0], b - MALL[1]) for a, b in PARK]).buffer(2, join_style='mitre').exterior.coords[:-1]]),
    _m('Benvoulin Church', *CHURCH, 17, church, clear=19), _m('Father Pandosy Mission', *MISSION, 30, mission, outline=[(-52, -8), (-52, -32), (-28, -60), (40, -62), (54, 22), (34, 38), (12, 46), (-28, 50)]),
]
