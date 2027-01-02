"""The William R. Bennett Bridge over Okanagan Lake, opened in 2008. The road on it is the bake's own, laid at the heights of bake.json "decks";
this is what carries it, from the same heights: five piers at the west end, where boats go under, nine concrete pontoons end to end, columns on them
under the two slopes, and the deck straight on them in between.

  How high the deck is, and how wide    Natural Resources Canada, HRDEM Mosaic, the surface: a laser survey flown in 2018, a point a metre (terrain.py names it and its licence)
  690 m of pontoons, nine, 25 m wide, three lanes west and two east, the path on the south side      Wikipedia, "William R. Bennett Bridge" (CC BY-SA 4.0), read on 1 January 2027
  Where the piers, columns, lamps and the west end of the pontoons are      reckoned from the photograph on the bridge's card (photos/index.json), by laying the surveyed deck over it

Measured: the deck. Reckoned, to a few metres: what stands under it. Ours alone: the girders, the thickness of things and all colours.
Along it in metres from its west end, across it from the middle of the deck, north positive."""
import json, math, os
import numpy as np
from solids import Deck

SAID = next(d for d in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bake.json'), encoding='utf8'))['decks'] if d['name'] == 'William R. Bennett Bridge')
HALF, SLAB = SAID['half'], .45                       # half the deck's width, and its thickness
SPAN = 54.0                                  # from pier to pier, and from the last pier and from the far shore to the pontoons
AFLOAT = (328.0, 1018.0)                     # the pontoons
PIERS = [AFLOAT[0] + 12 - SPAN * k for k in range(1, 6)]
ABUT = AFLOAT[0] + 12 - SPAN * 6             # the west abutment, where the bank ends
BENTS = 20.5                                 # from one row of columns to the next
WIDE, TOP, KEEL = 12.5, 2.0, -1.4            # half a pontoon's width, how far it stands out of the water, and how far down it is drawn
LAMPS = 63.0
LIT = np.arange(710 - LAMPS * 11, Deck(SAID, 0).long, LAMPS)      # where along it a pair of them stands
TILE = 1000.0                                # the map's tiles: the long parts are cut where the bridge goes from one into the next, for the page leaves out a tile it does not see
PALE, TAN, STEEL, DARK, SEAM, GREY = '#cfc4ab', '#bfb399', '#a79c88', '#7c776e', '#6d675c', '#b9b3a6'

def beam(k, S, lo, hi, top, under, colour):
    """a solid that runs along the bridge through the places S: from `lo` to `hi` across, its top and underside as high as those say"""
    S = np.asarray(S, float)
    if S[0] < k.cut - .5 and S[-1] > k.cut + .5: q = k.cut; return beam(beam(k, [*S[S < q - .5], q], lo, hi, top, under, colour), [q, *S[S > q + .5]], lo, hi, top, under, colour)
    m = len(S); V = np.array([(s, o, z(s)) for s in S for o, z in ((lo, top), (hi, top), (hi, under), (lo, under))], float); I = []
    for a in range(0, 4 * (m - 1), 4):
        for i in range(4): j = (i + 1) % 4; I += [a + i, a + 4 + i, a + j, a + j, a + 4 + i, a + 4 + j]
    e = 4 * (m - 1); I += [0, 1, 2, 0, 2, 3, e, e + 2, e + 1, e, e + 3, e + 2]; return k.add((V, np.array(I)), colour)

def build(Kit, x, n, g, land=None):
    d = Deck(SAID, g); d = d.meet(land) if land is not None else d; k = Kit(); z = lambda s: float(d.above(s)); less = lambda q: lambda s: z(s) - q; end = d.long - 4; c = d.a + d.v * d.middle; k.cut = float((math.ceil(c[0] / TILE) * TILE - c[0]) / d.u[0])
    S = lambda a, b, by=10.0: np.linspace(a, b, max(1, int(round((b - a) / by))) + 1); whole = S(ABUT - 14, d.long)
    beam(k, whole, -HALF, HALF, less(.12), less(.12 + SLAB), GREY)
    for lo, hi, up in ((-HALF, -HALF + .3, 1.15), (HALF - .3, HALF, .95), (-1.1, -.35, .85), (-10.1, -9.75, .85)): beam(k, whole, lo, hi, less(-up), less(.3), PALE)      # the parapets, the middle, and what keeps the path from the cars
    # the fixed spans: deep girders from the bank to the first columns afloat, and from the last ones to the far shore
    first, last = AFLOAT[0] + 12, AFLOAT[1] - 12; girder = less(.12 + SLAB)
    for a, b, deep in ((ABUT, first, 2.3), (last, end, 1.7)):
        rest = [q for q in (ABUT, *reversed(PIERS), first) if a <= q <= b] if a == ABUT else [a, b]; near = lambda s: min(abs(s - q) for q in rest) / (SPAN / 2)
        for o in (-9.6, -3.2, 3.2, 9.6): beam(k, S(a, b, 9), o - .35, o + .35, girder, lambda s: z(s) - .12 - SLAB - deep * (1.25 - .4 * min(near(s), 1)), DARK)      # deeper over a pier
    for p in PIERS:
        u = z(p) - .12 - SLAB - 2.3 * 1.25; k.block(p - 1.3, -10.6, p + 1.3, 10.6, u - 1.7, u, TAN)
        for o in (-5.6, 5.6): k.block(p - 1.1, o - 1.5, p + 1.1, o + 1.5, 1, u - 1.6, TAN)
        k.block(p - 3.4, -9.4, p + 3.4, 9.4, KEEL, 1.5, PALE)
    k.block(ABUT - 14, -HALF + .2, ABUT + .8, HALF - .2, KEEL, z(ABUT) - 2.9, TAN); k.block(ABUT - 14, -HALF + .2, ABUT - 1.2, HALF - .2, z(ABUT) - 3, z(ABUT - 14) - .5, TAN)      # the abutments
    k.block(end, -HALF + .2, d.long + 1, HALF - .2, KEEL, z(end) - .5, TAN)
    # the pontoons: eight seams between nine
    step = (AFLOAT[1] - AFLOAT[0]) / 9
    for j in range(9): a = AFLOAT[0] + j * step; k.block(a + .12, -WIDE, a + step - .12, WIDE, KEEL, TOP, PALE)
    beam(k, [AFLOAT[0] + 1, AFLOAT[1] - 1], -WIDE + .25, WIDE - .25, lambda s: TOP - .12, lambda s: KEEL, SEAM)
    low = [s for s in np.arange(*AFLOAT, 1.0) if z(s) - TOP < 2.0]; a, b = low[0], low[-1]
    for o in (-1, 1): q = sorted((o * (WIDE - .4), o * WIDE)); beam(k, S(a, b), q[0], q[1], less(.3), lambda s: TOP - .2, PALE)      # where the deck is down on them their sides go up to it
    for e in (a, b): k.block(e - .2, -WIDE, e + .2, WIDE, TOP - .2, z(e) - .5, PALE)
    for s in np.arange(AFLOAT[0] + 10, AFLOAT[1], BENTS):
        for o in (-1, 1): q = sorted((o * (WIDE - .05), o * (WIDE + .22))); k.block(s - .25, q[0], s + .25, q[1], .2, TOP + (z(s) - TOP - .6 if a < s < b else 0), SEAM)
    # the columns under the slopes, a row every 20 m, and the braces between them
    west = np.linspace(first, a - 6, int(round((a - 6 - first) / BENTS)) + 1); east = np.linspace(b + 6, last, max(2, int(round((last - b - 6) / BENTS)) + 1))
    for row in (west, east):
        for o in (-9.6, -3.2, 3.2, 9.6): beam(k, S(row[0], row[-1]), o - .25, o + .25, girder, less(.12 + SLAB + .9), DARK)
        for i, s in enumerate(row):
            u = z(s) - .12 - SLAB - .9
            if u - TOP < .5: continue
            k.block(s - .45, -11.4, s + .45, 11.4, u - min(.8, (u - TOP) / 2), u, STEEL)
            for o in (-9.6, -3.2, 3.2, 9.6): k.bar((s, o, TOP - .1), (s, o, u - .1), .48 if u - TOP > 6 else .4, STEEL)
            if u - TOP > 4:      # across, in a V from the foot of the middle
                for o in (-9.6, 9.6): k.bar((s, o / 3, TOP + .2), (s, o, u - .9), .2, STEEL)
            if i + 1 < len(row) and min(u, z(row[i + 1]) - 1.5) - TOP > 3.5 and i % 2 == 0:      # and along
                t = row[i + 1]; w = z(t) - .12 - SLAB - .9
                for o in (-9.6, 9.6): k.bar((s, o, TOP + .2), (t, o, w - .9), .2, STEEL); k.bar((s, o, u - .9), (t, o, TOP + .2), .2, STEEL)
    for s in LIT:      # a pair of lamps, each with an arm over the road
        for o in (-1, 1): e = o * (HALF - .15); k.bar((s, e, z(s) + .3), (s, e, z(s) + 10.2), .11, GREY); k.bar((s, e, z(s) + 10.2), (s, e - o * 2.6, z(s) + 10.7), .09, GREY); q = sorted((e - o * 3.4, e - o * 2.5)); k.block(s - .18, q[0], s + .18, q[1], z(s) + 10.6, z(s) + 10.8, GREY)
    for p in range(len(k.parts)): v, t, sty, c = k.parts[p]; v = v.copy(); v[:, 0] -= d.long / 2; k.parts[p] = (v, t, sty, c)
    return k.set(x, n, g, math.degrees(math.atan2(d.u[1], d.u[0])))

def models(Kit, _m):
    d = Deck(SAID, 0); x, n = d.a + d.u * d.long / 2 + d.v * d.middle; half = 46.0
    boxes = [(c[0] - x - half, c[1] - n - 24, c[0] - x + half, c[1] - n + 24) for c in (d.a + d.u * s + d.v * d.middle for s in np.arange(half, d.long, 2 * half))]      # what a click finds it by: along the bridge, and not the lake all round
    lamps = [(*(d.a + d.u * s + d.v * (d.middle + o * (HALF - 3.1)) - (x, n)), float(d.above(s)) + 10.5) for s in LIT for o in (-1, 1)]
    return [_m(SAID['name'], x, n, 21, lambda x, n, g, *land: build(Kit, x, n, g, *land), land=True, boxes=boxes, lamps=lamps, spread=d.long / 2 + 20)]
