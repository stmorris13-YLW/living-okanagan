"""Street-level detail for the neighbourhoods a city names in bake.json "detail": the kerbs, the paint on the roads, parked cars,
boats at their docks, and what is on and against the buildings. Coordinates are local metres, x east and n north, z up;
everything here takes and gives plain geometry, so it is tested apart from bake.py.

Where a thing stands comes from the map or the city's own data wherever that says: the kerbs, crossings, signals, stop signs,
lots, docks and lamps. Which stall holds a car, which berth a boat, and what is on a roof nobody publishes: those are
representative, and a city that asks for detail says so in its text."""
import math, collections, numpy as np, shapely
from shapely import STRtree
from shapely.geometry import Point, Polygon
from solids import extrude, paint

# ---------------------------------------------------------------------------------------------------- what stands about
PROP = {k: i for i, k in enumerate(['car', 'launch', 'yacht', 'davit', 'post', 'bench', 'signal', 'shelter', 'table',
                                         'fence', 'backstop', 'goal', 'mast', 'dugout', 'stand', 'railing', 'board', 'bed', 'lotlamp'])}
def prop_code(kind, bearing):
    """what a thing is and the way it faces (radians, anticlockwise from east) in one number: kind × 512 + 512ths of a turn"""
    return PROP[kind] * 512 + int(round(bearing / (2 * math.pi) * 512)) % 512

def chance(x, n, salt=0.0):
    """0 to 1, always the same at the same place"""
    return (math.sin(x * 12.9898 + n * 78.233 + salt * 37.719) * 43758.5453) % 1.0
def unit(v): return np.asarray(v, float) / max(math.hypot(*v), 1e-9)
def quad(c, u, v, a, b):
    """a rectangle about c: a along u and b along v, each way from the middle, anticlockwise"""
    c = np.asarray(c, float); q = np.array([c - u * a - v * b, c + u * a - v * b, c + u * a + v * b, c - u * a + v * b])
    return q if u[0] * v[1] - u[1] * v[0] > 0 else q[::-1]
def tangent(line, s):
    L = line.length; a, b = line.interpolate(max(0, s - 1.5)), line.interpolate(min(L, s + 1.5)); return unit((b.x - a.x, b.y - a.y))

# ---------------------------------------------------------------------------------------------------- roads
HALF = {1: 8.0, 2: 8.0, 3: 6.6, 4: 6.0, 5: 4.6}   # from the middle to the kerb, for a class of street where nothing says
def kerb_widths(roads, kerbs, walls, trees=()):
    """How wide each street is between its kerbs, from lines drawn along them: [(half the width, the pavement beyond it)].
    roads are (line, class, drawn width, name, whether two-way); kerbs are lines; walls are the footprints beside them. A street no
    line runs along takes the width of the rest of the street of that name, then the usual one of its class, and none is
    drawn into a building or out to the trees along it. Trees nearer than the drawn width stand in a median, and do not count."""
    kt = STRtree(kerbs) if kerbs else None; wt = STRtree(walls) if walls else None; tt = STRtree(trees) if len(trees) else None; own, by = [], collections.defaultdict(list)
    for g, c, w, name, two in roads:
        got = []
        for s in np.arange(4, g.length, 8.0):
            p, u = g.interpolate(float(s)), tangent(g, float(s))
            for k in (kt.query(p.buffer(12), predicate='intersects') if kt is not None else []):
                line = kerbs[k]; at = line.project(p); q = line.interpolate(at)
                if at < .5 or at > line.length - .5 or abs(float(np.dot(tangent(line, at), u))) < .94: continue
                got.append(p.distance(q))
        own.append(got); by[name, c].extend(got)
    out = []
    for (g, c, w, name, two), got in zip(roads, own):
        got = got if len(got) >= 3 else by[name, c] if name else []
        half = float(np.median(got)) + .3 if len(got) >= 3 else HALF[c] if two else w / 2
        near, wood = [], []; beside = [(g.project(trees[k]), g.distance(trees[k])) for k in tt.query(g.buffer(14, cap_style='flat'), predicate='intersects')] if tt is not None else []
        for s in np.arange(3, max(g.length, 3.1), 6.0):
            p = g.interpolate(float(s)); c18 = p.buffer(18)
            if wt is not None: near.append(min([p.distance(walls[k]) for k in wt.query(c18, predicate='intersects')], default=18.0))
            if beside: wood.append(min([d for at, d in beside if abs(at - s) <= 3 and d > w / 2 + .4], default=18.0))
        room = float(np.percentile(near, 12)) if near else 18.0; half = max(w / 2, min(half, room - 1.8, 11.0, float(np.percentile(wood, 12)) - .7 if wood else 11.0))
        out.append((half, float(np.clip(room - half, 1.5, 3.4))))
    return out

LANE, GUTTER = 3.4, .6
def carriageway(lanes):
    """how wide a highway through a detailed neighbourhood is drawn: its lanes and a gutter, with no hard shoulders"""
    return lanes * LANE + GUTTER
def medians(ways, roadway, reach=8.0):
    """The ground between the two halves of a divided road: [(outline, whether it is wide enough to be planted)]. `ways` are the
    one-way halves, (line, half its width between kerbs), of one street; `roadway` is every roadway, which a median stops short of."""
    if len(ways) < 2: return []
    road = shapely.union_all([g.buffer(h, cap_style='flat') for g, h in ways]); gap = shapely.difference(road.buffer(reach).buffer(-reach), shapely.union_all([road, roadway])).buffer(-.3).buffer(.3); out = []
    for p in shapely.get_parts(gap):
        if p.geom_type != 'Polygon' or p.area < 12: continue
        near = [g for g, _ in ways if g.distance(p) < reach + 6]; q = p.representative_point(); u = [tangent(g, g.project(q)) for g in near]
        if not any(np.dot(a, b) < -.7 for i, a in enumerate(u) for b in u[i + 1:]): continue             # between two that go the same way, or at a bend
        bed = p.buffer(-1.0, join_style='mitre').buffer(-.7).buffer(.7); beds = [b for b in shapely.get_parts(bed) if b.geom_type == 'Polygon' and b.area > 25]
        out.append((p, False)); out += [(b, True) for b in beds]
    return out
def diamonds(line, lanes, every=70.0, clear=14.0):
    """the diamonds painted along the kerb lane of a one-way road, for a lane kept for buses and shared cars: [quad]"""
    out, L = [], line.length; k = int((L - 2 * clear) // every) + 1 if L > 2 * clear else 0
    for i in range(k):
        s = L / 2 + (i - (k - 1) / 2) * every; u = tangent(line, s); r = np.array([u[1], -u[0]]); c = np.array(line.interpolate(s).coords[0][:2]) + r * (lanes - 1) / 2 * LANE; a, b = 1.8, .55
        for x, y in ((1, 1), (1, -1), (-1, 1), (-1, -1)): e, f = c + u * a * x, c + r * b * y; d = unit(f - e); out.append(quad((e + f) / 2, d, np.array([-d[1], d[0]]), math.hypot(*(f - e)) / 2, .09))
    return out

def junctions(roads):
    """where streets meet: [(x, n, [(road, which end)])], ends within a metre taken as one place"""
    at = collections.defaultdict(list)
    for i, (g, *_) in enumerate(roads):
        c = shapely.get_coordinates(g)[:, :2]
        for e, q in ((0, c[0]), (1, c[-1])): at[round(q[0]), round(q[1])].append((i, e, q))
    return [(float(v[0][2][0]), float(v[0][2][1]), [(i, e) for i, e, _ in v]) for v in at.values() if len(v) >= 3]

def bare(roads):
    """How far in from each end of a street the roadways it meets there reach, and a metre more: no line is painted so far. `roads` are
    (line, half its width); a street that runs on in the same direction does not count. [(from its start, from its end)], together never more than its length"""
    lead = lambda i, e: tangent(roads[i][0], roads[i][0].length * e); at = {}
    for _, _, ends in junctions(roads):
        way = [lead(i, e) for i, e in ends]
        for (i, e), u in zip(ends, way): at[i, e] = max([roads[k][1] for (k, _), v in zip(ends, way) if k != i and abs(np.dot(v, u)) < .8], default=0.0)
    out = []
    for i, (g, _) in enumerate(roads): a, b = (at.get((i, e), 0.0) and at[i, e] + 1.0 for e in (0, 1)); k = min(1.0, g.length / max(a + b, 1e-6)); out.append((a * k, b * k))
    return out

def crossing(p, u, half, kind):
    """The white paint of a crossing at p on a road running along u: bars along the traffic, or a line either side of the walk"""
    v = np.array([-u[1], u[0]]); p = np.asarray(p, float); across = half - .35
    if kind == 'bars': return [quad(p + v * t, u, v, 1.5, .3) for t in np.arange(-across + .3, across - .2, 1.2)]
    if kind == 'lines': return [quad(p + u * s, u, v, .13, across) for s in (-1.5, 1.5)]
    return []
def paired(cs):
    """A street split in two at a refuge has a crossing mapped on each half, each square to its own slant: [(point, way the road runs,
    half its width)] with such a pair squared to one line, and each half reaching from its kerb to the middle between them"""
    out = []
    for i, (p, u, h) in enumerate(cs):
        mate = next((q for j, q in enumerate(cs) if j != i and 1.5 < math.hypot(*(q[0] - p)) < 14 and abs(np.dot(q[1], u)) > .8 and abs(np.dot(q[0] - p, u)) < .45 * math.hypot(*(q[0] - p))), None)
        if mate is None: out.append((p, u, h)); continue
        d = unit(mate[0] - p); w = np.array([d[1], -d[0]]); g = math.hypot(*(mate[0] - p)); out.append((p - d * (h - g / 2) / 2, w if np.dot(w, u) > 0 else -w, (h + g / 2) / 2))
    return out
def roundabouts(lines, most=2600):
    """the rings of a street map round enough to be roundabouts"""
    return [p for p in shapely.get_parts(shapely.polygonize(lines)) if p.area < most and 4 * math.pi * p.area / p.length ** 2 > .84 and len(p.exterior.coords) > 7]
def marks(tag):
    """how a crossing is painted, from OpenStreetMap's crossing and crossing:markings"""
    c, m = (tag.split('/') + ['', ''])[:2]
    if m in ('zebra', 'ladder', 'dashes', 'dots'): return 'bars'
    if m == 'lines' or c == 'traffic_signals': return 'lines'
    return 'bars' if c in ('marked', 'uncontrolled', 'zebra') and m != 'no' else ''
def stop_bar(p, u, half, toward, two):
    """the line traffic waits behind, before a crossing at p on its way toward a junction, across its own half of the road"""
    d = u if np.dot(u, np.asarray(toward) - p) > 0 else -u; r = np.array([d[1], -d[0]]); a, b = (.25, half - .5) if two else (-half + .4, half - .4)
    return quad(np.asarray(p) - d * 2.9 + r * (a + b) / 2, d, r, .2, (b - a) / 2)

def court(p, sport):
    """the lines of a game, fitted to the ground the map gives it: [quad]"""
    o, u, v, A, B = frame(p); c = o + u * A / 2 + v * B / 2; full = {'tennis': (23.77, 10.97), 'beachvolleyball': (16, 8), 'basketball': (28, 15), 'soccer': (105, 68), 'multi': (105, 68)}.get(sport)
    if sport in BALL: return diamond(p)[1] if wedge(p) else []
    if not full or p.area < .7 * A * B: return []
    k = min(1.0, (A - 1) / full[0], (B - 1) / full[1]); a, b = full[0] * k / 2, full[1] * k / 2; sport = 'soccer' if sport == 'multi' else sport; w = .09 if sport == 'soccer' else .06; out = []
    def line(x0, y0, x1, y1): m = c + u * (x0 + x1) / 2 + v * (y0 + y1) / 2; out.append(quad(m, u, v, abs(x1 - x0) / 2 + w, abs(y1 - y0) / 2 + w))
    def rect(x0, y0, x1, y1): line(x0, y0, x1, y0); line(x0, y1, x1, y1); line(x0, y0, x0, y1); line(x1, y0, x1, y1)
    def ring(r, x=0.0, n=20):
        for i in range(n): t = 2 * math.pi * (i + .5) / n; d = u * math.cos(t) + v * math.sin(t); out.append(quad(c + u * x + d * r, np.array([-d[1], d[0]]), -d, math.pi * r / n, w))
    rect(-a, -b, a, b)
    if sport == 'tennis': s = b * 8.23 / 10.97; line(-a, -s, a, -s); line(-a, s, a, s); q = a * 6.4 / 11.885; line(-q, -s, -q, s); line(q, -s, q, s); line(-q, 0, q, 0); line(0, -b, 0, b)
    if sport in ('basketball', 'soccer'): line(0, -b, 0, b); ring(1.8 * k if sport == 'basketball' else 9.15 * k)
    if sport == 'basketball':
        for e in (-1, 1): rect(min(e * a, e * (a - 5.8 * k)), -2.45 * k, max(e * a, e * (a - 5.8 * k)), 2.45 * k)
    if sport == 'soccer':
        for e in (-1, 1):
            for d, h in ((16.5, 20.15), (5.5, 9.16)): rect(min(e * a, e * (a - d * k)), -h * k, max(e * a, e * (a - d * k)), h * k)
    return out

# a ball diamond, in metres: from base to base, from home to the pitcher, the reach of the dirt from the pitcher, and from the corner behind home to home
BALL, BASE, PITCH, DIRT, BEHIND = {'baseball', 'softball'}, 18.29, 13.11, 18.9, 7.5
PANEL, RAIL = 3.0, 2.0     # how long a piece of fence is, and a piece of a footbridge's railing (web/src/engine/props.ts)
def way_of(b): return np.array([math.cos(b), math.sin(b)])
def wedge(p):
    """A ball field is mapped as a quarter circle, with home at its corner: (the corner, the bearing from it up the middle of the field,
    how far the outfield reaches), or None for ground of some other shape"""
    q = shapely.convex_hull(p); R = math.sqrt(4 * q.area / math.pi); c = np.asarray(q.simplify(1.0).exterior.coords)[:-1, :2]; m = np.array([q.centroid.x, q.centroid.y]); best = (.86, None)
    for v in c:
        a = math.atan2(*(m - v)[::-1])
        for b in a + np.radians((-6, -3, 0, 3, 6)):
            s = Polygon([v] + [v + R * way_of(b + t) for t in np.linspace(-math.pi / 4, math.pi / 4, 13)]); k = s.intersection(q).area / s.union(q).area
            if k > best[0]: best = (k, (v, float(b), R))
    return best[1]
def diamond(p):
    """a softball diamond on the ground the map gives it: (the dirt of its infield, the paint)"""
    v, b, R = wedge(p); d = way_of(b); home = v + d * BEHIND; first, third = (way_of(b + s * math.pi / 4) for s in (-1, 1)); mid = home + d * PITCH
    dirt = Polygon([home, home + first * 60, home + third * 60]).buffer(2.6).intersection(Point(mid).buffer(DIRT)).union(Point(home).buffer(4.0)); out = []
    for u in (first, third): n = np.array([-u[1], u[0]]); L = R - BEHIND - 2.5; out.append(quad(home + u * (.8 + L / 2), u, n, L / 2, .06))
    for q in (home, home + first * BASE, home + third * BASE, home + d * BASE * math.sqrt(2), mid): out.append(quad(q, first, third, .22, .22))
    e = np.array([-d[1], d[0]])
    for s in (-1, 1):                                       # where the batter stands, either side of home, and the ring round the pitcher
        c = home + e * s * 1.05; out += [quad(c + d * k, d, e, .05, .46) for k in (-.92, .92)] + [quad(c + e * k, d, e, .92, .05) for k in (-.46, .46)]
    out += [quad(mid + way_of(t) * 2.44, way_of(t + math.pi / 2), -way_of(t), math.pi * 2.44 / 16, .05) for t in np.arange(16) * math.pi / 8]
    return dirt, out
def fenced(ring, step=PANEL):
    """a fence along a closed line in pieces of one length, bent only at its corners: [(x, n, the way each piece faces)]"""
    c = np.asarray(ring.coords)[:, :2]; out = []
    for a, b in zip(c, c[1:]):
        L = math.hypot(*(b - a)); k = int(round(L / step)); u = unit(b - a)
        out += [(*(a + u * (i + .5) * L / k), math.atan2(u[0], -u[1])) for i in range(k)]
    return out
def kit(p, sport, clear=lambda x, n: True):
    """What stands about a game or a plot of ground: [(kind, x, n, bearing)]. The map has the field; its fences, dugouts, goals and seats
    are where such things usually are. `clear` says whether there is room for seats outside it."""
    if sport == 'dog_park': return [('fence', *f) for f in fenced(p.simplify(1.5).exterior)]
    if sport == 'allotments':                               # garden beds in rows
        o, u, v, A, B = frame(p); room = p.buffer(-1.0); at = [o + u * x + v * y for x in np.arange(2.4, A - 1, 4.4) for y in np.arange(1.8, B - 1, 2.6)]
        return [('bed', *map(float, q), math.atan2(v[1], v[0])) for q in at if room.contains(Point(q))]
    if sport in ('soccer', 'multi'):
        o, u, v, A, B = frame(p); c = o + u * A / 2 + v * B / 2; a = 105 * min(1.0, (A - 1) / 105, (B - 1) / 68) / 2
        return [('goal', *map(float, c + u * e * a), math.atan2(-e * u[1], -e * u[0])) for e in (-1, 1)] if A > 55 and p.area > .7 * A * B else []
    w = wedge(p) if sport in BALL else None
    if w is None: return []
    v, b, R = w; mid = v + way_of(b) * (BEHIND + PITCH); out = []
    for x, n, f in fenced(p.simplify(1.0).exterior): out.append(('backstop' if math.hypot(x - v[0], n - v[1]) < 10.5 else 'fence', x, n, f))
    for s in (-1, 1):
        u = way_of(b + s * math.pi / 4); inn = way_of(b - s * math.pi / 4); q = v + u * 17 + inn * 1.6; out.append(('dugout', *map(float, q), math.atan2(inn[1], inn[0])))
        q = v + u * 6.5 - inn * 4.2
        if clear(*q): out.append(('stand', *map(float, q), math.atan2(inn[1], inn[0])))
    return out
def railings(line, half, step=RAIL):
    """the railings of a footbridge, along both its sides: [(x, n, bearing, how far along the bridge)]"""
    k = max(1, int(round(line.length / step))); out = []
    for i in range(k):
        s = (i + .5) * line.length / k; q, u = line.interpolate(s), tangent(line, s); v = np.array([-u[1], u[0]])
        for e in (1, -1): out.append((float(q.x + v[0] * e * half), float(q.y + v[1] * e * half), math.atan2(-e * v[1], -e * v[0]), s))
    return out
def without(g, less):
    """a shape less some others; nothing where there was nothing"""
    return shapely.difference(g, shapely.union_all(less)) if g is not None and less else g

def boxes(g, reach=600.0):
    """the few boxes (west, south, east, north) that hold the pieces of a shape, any two that touch made one, for asking a service for what is near them"""
    bs = [shapely.box(*q.buffer(reach).bounds) for q in shapely.get_parts(g)]
    while True:
        u = [shapely.box(*q.bounds) for q in shapely.get_parts(shapely.union_all(bs))]
        if len(u) == len(bs): return [q.buffer(-reach, join_style='mitre').bounds for q in u]
        bs = u

# ---------------------------------------------------------------------------------------------------- parked cars
DEEP, WIDE = 5.4, 2.65
def _box(c, u, v, a, b): return Polygon(quad(c, u, v, a, b))
def stalls(lot, aisles, solid, trees=()):
    """The stalls of a car park, square to its aisles where those are mapped and in rows along its length where not:
    [(x, n, the way a car noses in, in radians)], none on a building, an aisle, a tree or another stall"""
    inside = lot.buffer(.7); aisles = [a for a in (shapely.intersection(a, lot.buffer(3)) for a in aisles) if a.length > 5]; cand = []
    for a in aisles:
        for part in shapely.get_parts(a):
            c = shapely.get_coordinates(part.simplify(1.2)) if part.geom_type == 'LineString' else []
            for p, q in zip(c, c[1:]):
                L = math.hypot(*(q - p)); u = unit(q - p); v = np.array([-u[1], u[0]]); k = int(L // WIDE)
                for side in (1, -1): cand += [(p + u * ((L - k * WIDE) / 2 + (i + .5) * WIDE) + v * side * (3.1 + DEEP / 2), v * side) for i in range(k)]
    if not aisles:
        r = shapely.minimum_rotated_rectangle(lot); c = np.asarray(r.exterior.coords)[:4] if r.geom_type == 'Polygon' else None
        if c is None: return []
        if math.hypot(*(c[1] - c[0])) < math.hypot(*(c[2] - c[1])): c = np.roll(c, -1, axis=0)
        u, v = unit(c[1] - c[0]), unit(c[2] - c[1]); A, B = math.hypot(*(c[1] - c[0])), math.hypot(*(c[2] - c[1])); k = int(A // WIDE)
        if B < 3.6: return [(*(c[0] + u * (i + .5) * 6.4 + v * B / 2), math.atan2(u[1], u[0])) for i in range(int(A // 6.4))]     # beside a street, end to end
        rows, t, back = [], .2 if B > 9 else max(0.0, (B - DEEP) / 2), False
        while t + DEEP <= B + .7:
            rows.append((t + DEEP / 2, v if back else -v)); t += DEEP + (.1 if back else 6.4); back = not back
        cand = [(c[0] + u * ((A - k * WIDE) / 2 + (i + .5) * WIDE) + v * t, d) for t, d in rows for i in range(k)]
    if not cand: return []
    boxes = np.array([_box(p, d, np.array([-d[1], d[0]]), DEEP / 2 - .15, WIDE / 2 - .1) for p, d in cand]); no = [a.buffer(2.3, cap_style='flat') for a in aisles] + list(solid) + [Point(t).buffer(.9) for t in trees]
    ok = shapely.contains(inside, boxes) & ~shapely.intersects(shapely.union_all(no) if no else Polygon(), boxes); tree = STRtree(boxes); kept = np.zeros(len(boxes), bool); out = []
    for i in np.where(ok)[0]:
        if any(kept[j] for j in tree.query(boxes[i], predicate='intersects') if j != i): continue
        kept[i] = True; p, d = cand[i]; out.append((float(p[0]), float(p[1]), math.atan2(d[1], d[0])))
    return out
def stall_lines(ss):
    """the white lines between the stalls, each once"""
    seen, out = set(), []
    for x, n, b in ss:
        d = np.array([math.cos(b), math.sin(b)]); v = np.array([-d[1], d[0]])
        for side in (1, -1):
            c = np.array([x, n]) + v * side * WIDE / 2; key = (round(c[0] / .7), round(c[1] / .7))
            if any((key[0] + i, key[1] + j) in seen for i in (-1, 0, 1) for j in (-1, 0, 1)): continue
            seen.add(key); out.append(quad(c, d, v, DEEP / 2 - .15, .06))
    return out
def parked(ss, full, salt=1.0):
    """cars in some of the stalls, a few of them backed in, none quite in the middle: [(x, n, bearing)]"""
    return [(x + (chance(x, n, 5) - .5) * .3, n + (chance(x, n, 6) - .5) * .3, b + (math.pi if chance(x, n, 7) < .22 else 0) + (chance(x, n, 8) - .5) * .05) for x, n, b in ss if chance(x, n, salt) < full]
def lot_lamps(ss, every=34.0):
    """Lamp masts in a car park, where two rows of stalls meet nose to nose: [(x, n, bearing)], none nearer another than `every`"""
    if len(ss) < 40: return []
    nose = np.array([(x + math.cos(b) * DEEP / 2, n + math.sin(b) * DEEP / 2) for x, n, b in ss]); b = np.array([q[2] for q in ss]); t = STRtree(shapely.points(nose)); kept, out = [], []
    for i in np.lexsort((nose[:, 1].round(1), nose[:, 0].round(1))):
        if any(math.hypot(nose[i][0] - x, nose[i][1] - n) < every for x, n in kept): continue
        if not any(math.cos(b[j] - b[i]) < -.9 for j in t.query(shapely.points(nose[i]).buffer(2.4), predicate='intersects') if j != i): continue
        kept.append(tuple(nose[i])); out.append((float(nose[i][0]), float(nose[i][1]), float(b[i])))
    return out
def behind_kerb(p, line, half, free, back=.9):
    """where a trunk stands whose crown was seen at p, over the roadway: a little behind the nearer kerb, else the other; None where neither is free"""
    s = line.project(Point(p)); c = np.array(line.interpolate(s).coords[0][:2]); u = tangent(line, s); v = np.array([-u[1], u[0]]); k = 1 if np.dot(np.asarray(p[:2]) - c, v) >= 0 else -1
    return next((tuple(float(a) for a in q) for q in (c + v * k * (half + back), c - v * k * (half + back)) if free(Point(q))), None)

def along_kerb(line, full, road, half, avoid):
    """cars along a kerb, just inside it as the road is drawn, facing the way the traffic beside them goes (on the right): [(x, n, bearing)]"""
    out = []
    for s in np.arange(3.6, line.length - 2.6, 6.6):
        p = line.interpolate(float(s)); u = tangent(line, float(s)); q = road.interpolate(road.project(p)); w = np.array([q.x - p.x, q.y - p.y])
        if math.hypot(*w) < 2.5 or math.hypot(*w) > 14: continue
        w = unit(w); d = u if np.dot(np.array([u[1], -u[0]]), w) < 0 else -u; c = np.array([q.x, q.y]) - w * (half - 1.2)
        if chance(c[0], c[1], 2) >= full or avoid is not None and avoid.intersects(_box(c, d, w, 2.6, .95)): continue
        out.append((float(c[0]), float(c[1]), math.atan2(d[1], d[0]) + (chance(c[0], c[1], 8) - .5) * .04))
    return out

def bike_lane(line, road, half, beside, corners=()):
    """The white lines of a bike lane that runs along a road, as the road is drawn: one along its outer side, a lane's width from the kerb,
    or two outside the cars where beside(point) says cars park along most of the block. None across a corner: [quad]"""
    rows, wide, run = [], 1.5, []
    def close():
        cars = sum(c for _, _, c in run) * 2 > len(run); a = half - wide - (2.4 if cars else 0); rows.extend([q + w * k for k in ([a, a + wide] if cars else [a])] for q, w, _ in run); rows.append(None); run.clear()
    for s in np.linspace(0, line.length, max(2, int(line.length // 8) + 1)):
        p = line.interpolate(float(s)); q = road.interpolate(road.project(p)); w = np.array([p.x - q.x, p.y - q.y]); d = math.hypot(*w)
        if not 1.2 < d < 14 or any(math.hypot(p.x - x, p.y - n) < 13 for x, n in corners): close(); continue
        run.append((np.array([q.x, q.y]), w / d, bool(beside(p))))
    close(); out = []
    for a, b in zip(rows, rows[1:]):
        for p, q in zip(a or [], b or []):
            L = math.hypot(*(q - p))
            if L > .5: u = (q - p) / L; out.append(quad((p + q) / 2, u, np.array([-u[1], u[0]]), L / 2, .06))
    return out

# ---------------------------------------------------------------------------------------------------- boats
def berths(docks, water, step=4.1):
    """Where boats lie along the docks: beside the short fingers, and bow or stern to the long slim ones, on the water and clear
    of every dock and of each other: [(x, n, bearing)]. A broad pier people walk on has none against it."""
    out, taken, dt = [], [], STRtree(docks) if docks else None
    def put(c, d, a, b, dock):
        r = _box(c, d, np.array([-d[1], d[0]]), a, b)
        if not water.contains(r) or any(docks[k].intersection(r).area > .6 for k in dt.query(r, predicate='intersects')): return
        if any(r.intersects(t) for t in taken[-400:]): return
        taken.append(r); out.append((float(c[0]), float(c[1]), math.atan2(d[1], d[0])))
    sides = []
    for k, g in enumerate(docks):
        for p in shapely.get_parts(g):
            if p.geom_type != 'Polygon': continue
            c = np.asarray(shapely.geometry.polygon.orient(p.simplify(.4)).exterior.coords)[:, :2]
            for a, b in zip(c, c[1:]):
                L = math.hypot(*(b - a)); u = unit(b - a); m = np.array([u[1], -u[0]])          # outward, the ring being anticlockwise
                if L >= 4.5: sides.append((L, a, u, m, k, p.contains(Point((a + b) / 2 - m * 4.4)) and not p.contains(Point((a + b) / 2 - m * 60))))
    for L, a, u, m, k, broad in sorted(sides, key=lambda s: s[0]):
        if L < 17:
            if not broad: put(a + u * L / 2 + m * 1.9, u if chance(*a) < .5 else -u, 3.9, 1.35, k)
        elif not broad:
            for s in np.arange(step / 2 + .5, L - 1, step): q = a + u * s; put(q + m * 4.6, m if chance(*q) < .4 else -m, 3.9, 1.35, k)
    return out

# ---------------------------------------------------------------------------------------------------- buildings
def _ring_walls(ring, z0, z1, inward=False):
    k = len(ring); a = np.arange(k); j = (a + 1) % k; V = np.vstack([np.column_stack([ring, np.full(k, z0)]), np.column_stack([ring, np.full(k, z1)])])
    I = np.column_stack([a, j, k + a, j, k + j, k + a]); return V, (I[:, ::-1] if inward else I).reshape(-1)
def crown(p, z0, z1, rim=.8, thick=.35):
    """a flat-roofed building with a parapet: walls to z1 and the roof sunk `rim` below their top"""
    inner = p.buffer(-thick, join_style='mitre')
    if rim <= 0 or inner.is_empty or inner.geom_type != 'Polygon' or len(inner.interiors) != len(p.interiors): return extrude(p, z0, z1)
    V, I = extrude(p, z0, z1); k = 2 * sum(len(r.coords) - 1 for r in [p.exterior, *p.interiors]); t = I.reshape(-1, 3); Vs, Is, n = [V[:k]], [t[t.max(1) < k].reshape(-1)], k
    def add(v, i): nonlocal n; Vs.append(v); Is.append(np.asarray(i).reshape(-1) + n); n += len(v)
    q = shapely.geometry.polygon.orient(inner)
    for r in [q.exterior, *q.interiors]: add(*_ring_walls(np.asarray(r.coords)[:-1, :2], z1 - rim, z1, True))
    for g, z in ((p.difference(inner), z1), (inner, z1 - rim)):
        v, i = extrude(g if g.geom_type == 'Polygon' else p, z, z, 0); i = i.reshape(-1, 3); m = 2 * sum(len(r.coords) - 1 for r in [g.exterior, *g.interiors]) if g.geom_type == 'Polygon' else 0
        add(v[m:], i[i.min(1) >= m] - m)
    return np.concatenate(Vs), np.concatenate(Is)

GREY, PALE, DARK = paint('#a9abab'), paint('#d8d8d4'), paint('#5c5e60')
def slab(c, u, v, a, b, z0, z1): return extrude(_box(c, u, v, a, b), z0, z1, 0)
def frame(p):
    """a footprint's own directions: a corner, the way its long side runs, the way its short side does, and both lengths"""
    c = np.asarray(shapely.geometry.polygon.orient(shapely.minimum_rotated_rectangle(p)).exterior.coords)[:4, :2]
    if math.hypot(*(c[1] - c[0])) < math.hypot(*(c[2] - c[1])): c = np.roll(c, -1, axis=0)
    return c[0], unit(c[1] - c[0]), unit(c[2] - c[1]), math.hypot(*(c[1] - c[0])), math.hypot(*(c[2] - c[1]))
def rooftop(p, z, h):
    """What stands on a flat roof at height z, by its size: air handlers, vents, the head of the stairs, a lift room on a tower:
    [(vertices, triangles, tint or None for the building's own)]"""
    out = []; room = p.buffer(-1.6)
    if room.is_empty or room.area < 25: return out
    o, u, v, A, B = frame(p); used = []
    def put(c, a, b, z1, tint, ab=(None, None)):
        r = _box(c, u, v, a, b)
        if not room.contains(r) or any(r.intersects(t) for t in used): return False
        used.append(r.buffer(.8)); out.append((*slab(c, u, v, a, b, z, z1), tint)); return True
    if h > 26:                                                                      # a tower: the lift room and its plant, stepped back
        q = p.buffer(-math.sqrt(p.area) * .17, join_style='mitre')
        if q.geom_type == 'Polygon' and q.area > 40: out.append((*extrude(q, z, z + 4.2, 0), None)); used.append(q); r = q.buffer(-2.2, join_style='mitre'); out += [(*extrude(r, z + 4.2, z + 6.6, 0), GREY)] if r.geom_type == 'Polygon' and r.area > 20 else []
    elif h > 8.5 and p.area > 260:
        for t in range(12):
            if put(o + u * A * (.2 + .6 * chance(*o, t)) + v * B * (.25 + .5 * chance(*o, t + 40)), 2.7, 1.8, z + 2.8, None): break
    want = int(np.clip(p.area / (170 if h > 26 else 120), 1, 16)); got = 0
    for i, j in sorted(((i, j) for i in range(int(A // 6)) for j in range(int(B // 6))), key=lambda c: chance(*c, o[0] * .1)):
        if got >= want: break
        c = o + u * (A - (A // 6) * 6 + 6) / 2 + v * (B - (B // 6) * 6 + 6) / 2 + u * i * 6 + v * j * 6; r = chance(c[0], c[1], 3)
        got += put(c, 1.0 + .9 * r, .8 + .35 * r, z + 1.1 + .8 * r, GREY if r < .55 else PALE if r < .85 else DARK)
    for t in range(int(np.clip(p.area / 130, 1, 14))): put(o + u * A * chance(*o, t + 80) + v * B * chance(*o, t + 120), .28, .28, z + .75, DARK if t % 3 else PALE)
    return out

RAIL = paint('#8fa3ab')
def balconies(p, z0, h, floor=3.1, first=1, depth=1.55):
    """Balconies up every long face of a block of flats: a slab and a glazed rail a floor: [(vertices, triangles, tint)], all the
    slabs as one solid and all the rails as another"""
    c = np.asarray(shapely.geometry.polygon.orient(p.simplify(.8)).exterior.coords)[:, :2]; S, R = [], []
    for a, b in zip(c, c[1:]):
        L = math.hypot(*(b - a)); u = unit(b - a); m = np.array([u[1], -u[0]])
        if L < 7: continue
        k = max(1, int(L // 8.2)); w = min(5.4, L / k - 1.6) / 2
        for i in range(k):
            q = a + u * L * (i + .5) / k + m * depth / 2
            for z in np.arange(z0 + first * floor + .1, z0 + h - 2.4, floor):
                S.append(slab(q, u, m, w, depth / 2, z - .2, z)); e = [q - u * w - m * depth / 2, q - u * w + m * depth / 2, q + u * w + m * depth / 2, q + u * w - m * depth / 2]
                V = np.vstack([np.column_stack([e, np.full(4, z)]), np.column_stack([e, np.full(4, z + 1.05)])]); R.append((V, np.array([[j, j + 1, 4 + j, j + 1, 5 + j, 4 + j] for j in range(3)]).reshape(-1)))
    return [(*merge(g), t) for g, t in ((S, PALE), (R, RAIL)) if g]
def merge(solids):
    n = np.cumsum([0] + [len(v) for v, _ in solids]); return np.vstack([v for v, _ in solids]), np.concatenate([np.asarray(i).reshape(-1) + k for (_, i), k in zip(solids, n)])

CLOTH = [paint(c) for c in ('#1f4d3a', '#6d1f26', '#22324f', '#26282b', '#b9a98a', '#d9d6cc', '#8a3b22', '#3d6a78')]
def awnings(p, z0, street):
    """Awnings over some of the shopfronts, where a wall faces a street within reach: `street` is the ground of roads and pavements"""
    c = np.asarray(shapely.geometry.polygon.orient(p.simplify(.6)).exterior.coords)[:, :2]; out = []
    for a, b in zip(c, c[1:]):
        L = math.hypot(*(b - a)); u = unit(b - a); m = np.array([u[1], -u[0]])
        if L < 4.5 or not street.contains(Point((a + b) / 2 + m * 3.5)): continue
        k = max(1, int(L // 7))
        for i in range(k):
            q = a + u * L * (i + .5) / k; r = chance(q[0], q[1], 9)
            if r > .52: continue
            w = min(6.0, L / k - .8) / 2; d, zt, zb = 1.25, z0 + 3.5, z0 + 2.75; e, f = q - u * w, q + u * w
            V = np.array([[*e, zt], [*f, zt], [*(e + m * d), zb], [*(f + m * d), zb], [*(e + m * d), zb - .28], [*(f + m * d), zb - .28], [*e, zb], [*f, zb]])
            out.append((V, np.array([2, 3, 0, 3, 1, 0, 4, 5, 2, 5, 3, 2, 6, 4, 2, 6, 2, 0, 5, 7, 3, 7, 1, 3]), CLOTH[int(r * 997) % len(CLOTH)]))
    return out

BRAND = [paint(c) for c in ('#22395c', '#77413a', '#2c5a44', '#3b3d40', '#6b5a48', '#5d7480', '#c9c2b2', '#7a6a55')]        # no shop's own colours, nor its sign
def is_store(p, h, lots, street):
    """whether a shop stands back from the street behind its own car park, as those of a mall and a big box do"""
    if p.area < 700 or h > 16: return False
    c = np.asarray(shapely.geometry.polygon.orient(p.simplify(.8)).exterior.coords)[:, :2]; lot = way = 0.0
    for a, b in zip(c, c[1:]):
        L = math.hypot(*(b - a)); u = unit(b - a); m = np.array([u[1], -u[0]]); q = (a + b) / 2
        if L < 8: continue
        if street is not None and street.contains(Point(q + m * 3.5)): way += L
        elif faces(q, m, lots): lot += L
    return lot > 14 and lot > way
def faces(q, m, lots):
    """whether a wall looks out over a car park: one lies within 22 m of it, straight ahead"""
    return any(lots.contains(Point(q + m * d)) for d in (5.0, 9.0, 14.0, 20.0)) if lots is not None else False
def store(p, z0, h, lots):
    """What is on the walls of a shop that stands behind its car park: glazed fronts and a canopy along a row of small shops, a
    porch at the door of a large one, and loading doors round the back: [(vertices, triangles, what)], where what is
    'shops' for a glazed front, 'dark' for a door's glass, or a tint"""
    c = np.asarray(shapely.geometry.polygon.orient(p.simplify(.8)).exterior.coords)[:, :2]; small = p.area < 1500; out, front, back = [], [], []
    for a, b in zip(c, c[1:]):
        L = math.hypot(*(b - a)); u = unit(b - a); m = np.array([u[1], -u[0]]); q = (a + b) / 2
        if L >= 7: (front if faces(q, m, lots) else back).append((L, q, u, m))
    if not front: return out
    long = max(L for L, *_ in front)
    for L, q, u, m in front:
        if small or not p.contains(Point(q - m * 38)):                                 # no room behind it for a large shop
            if L < long * .2: continue
            out.append((*slab(q + m * .12, u, m, L / 2 - .5, .14, z0 - .5, z0 + min(4.3, h - .2)), 'shops'))
            if h > 4.6: out.append((*slab(q + m * 1.15, u, m, L / 2 - .3, 1.1, z0 + 3.9, z0 + 4.25), DARK if chance(*q, 3) < .5 else GREY))
            for i in range(max(1, int(L // 26))):                                          # a shop here and there has a taller front
                k = max(1, int(L // 26)); w = min(5.5, L / k / 2 - 1); t = q + u * L * ((i + .3 + .4 * chance(*q, i)) / k - .5)
                if h > 4.6 and w > 2: out.append((*slab(t + m * .35, u, m, w, .42, z0 + 4.3, z0 + h + .9), BRAND[int(chance(*t, 5) * 997) % len(BRAND)]))
        elif L >= 16 and L >= long * .3:
            k = max(1, int(round(L / 85)))
            for i in range(k):
                t = q + u * L * ((i + .5 + .24 * (chance(*q, i) - .5)) / k - .5); w = float(np.clip(L / k * .16, 4.5, 9.0)); top = z0 + max(h + 1.1, 6.4); g = BRAND[int(chance(*t, 5) * 997) % len(BRAND)]
                out.append((*slab(t + m * 1.1, u, m, w, 1.3, z0 - .5, top), g)); out.append((*slab(t + m * 2.45, u, m, w * .72, .14, z0 - .5, z0 + 3.4), 'dark'))
                out.append((*slab(t + m * 3.2, u, m, w * .86, .95, z0 + 3.5, z0 + 3.9), PALE)); out.append((*slab(t + m * 2.5, u, m, w * .55, .16, top - 2.4, top - .8), PALE if g != BRAND[6] else DARK))
                for e in (-1, 1): out.append((*slab(t + u * e * w * .8 + m * 3.9, u, m, .2, .2, z0 - .5, z0 + 3.5), PALE))
            out.append((*slab(q + m * .06, u, m, L / 2 - .1, .09, z0 - .5, z0 + 1.0), GREY))
    if not small:
        for L, q, u, m in sorted(back, key=lambda s: -s[0])[:2]:
            if L < 22: continue
            for i in range(min(4, int(L // 16))): t = q + u * (L * (chance(*q, 7) * .3 - .3) + i * 4.6); out.append((*slab(t + m * .1, u, m, 1.4, .12, z0 + .9, z0 + 4.0), PALE)); out.append((*slab(t + m * .2, u, m, 1.7, .25, z0 - .5, z0 + .9), DARK))
    return out
def plant(p, z):
    """the roof of a large shop at height z: air handlers in rows, a gas line's worth of small vents, and on some of them rooflights"""
    o, u, v, A, B = frame(p); room = p.buffer(-2.6); out = []; lit = p.area > 2600 and chance(*o, 11) < .6; shapely.prepare(room)
    nx, ny = max(1, int(A // 17)), max(1, int(B // 15))
    for i in range(nx):
        for j in range(ny):
            c = o + u * A * (i + .5) / nx + v * B * (j + .5) / ny; r = chance(*c, 3); a, b = 1.3 + .7 * r, .95 + .3 * r
            if r < .68 and room.contains(_box(c, u, v, a, b)): out.append((*slab(c, u, v, a, b, z, z + 1.15 + .6 * r), GREY if r < .4 else PALE))
            elif room.contains(Point(c)): out.append((*slab(c, u, v, .3, .3, z, z + .7), DARK))
            if lit:
                for k in (-1, 1):
                    q = c + u * A / nx * .5 + v * k * B / ny * .25
                    if room.contains(_box(q, u, v, 1.3, .7)): out.append((*slab(q, u, v, 1.2, .6, z, z + .3), RAIL))
    return out

def look(use, h, area, cls, r):
    """(style, whether shops line the street, whether it has balconies) for a building in a detailed neighbourhood"""
    home = cls in ('apartments', 'residential', 'dormitory', 'terrace')
    if cls in ('church', 'cathedral', 'chapel'): return 'stone', False, False
    if cls in ('house', 'detached', 'semidetached_house', 'bungalow', 'garage', 'garages', 'shed', 'hut') or use == 'house' and area < 420 and h < 11: return 'wood', False, False
    if use == 'farm' and cls != 'church': return ('wood' if area < 420 and h < 11 else 'industrial'), False, False
    if use == 'works' or cls in ('industrial', 'warehouse', 'hangar'): return 'industrial', False, False
    if use == 'hall' or cls in ('civic', 'government', 'library', 'museum', 'courthouse', 'university', 'college', 'school', 'hospital', 'public', 'train_station'): return ('civic' if r < .6 else 'modern'), False, False
    if h >= 26: return ('glass' if r < .45 else 'modern'), False, cls not in ('office', 'commercial', 'hotel')
    if home or use == 'flats': return ('modern' if r < .55 else 'brick' if r < .75 else 'concrete'), False, h > 7
    if use == 'mixed' and area < 300 and h < 9: return 'wood', False, False
    return ('stone' if r < .36 else 'brick' if r < .68 else 'modern'), h < 26, False
