"""Golf courses for golf.json beside the tiles: each with its tees, its greens and which plays to which. The turf itself (rough, fairway,
green, tee, sand) is painted by bake.py.

Everything here is worked out from outlines. Nothing is made up where a map is blank: a course without mapped greens has no flags."""
import math, collections, numpy as np, shapely
R = lambda v, k=1: round(float(v), k)
xy = lambda g: (float(g.x), float(g.y))
FEW = 3   # a course with fewer fairways than this on the map is as good as unmapped

def frame(p):
    """(centre x, n, bearing of the long side in radians from east to north, length, width) of an outline"""
    c = shapely.get_coordinates(shapely.minimum_rotated_rectangle(p))
    if len(c) < 5: return None
    a, b = c[1] - c[0], c[2] - c[1]; la, lb = math.hypot(*a), math.hypot(*b)
    if lb > la: a, la, lb = b, lb, la
    m = c[:4].mean(0); return float(m[0]), float(m[1]), math.atan2(a[1], a[0]) % math.pi, la, lb

def teed(p):
    """the frame of a tee, for the two markers golf.ts stands on it: where the tee is so crooked that they would be in the rough, they
    go in the widest round part of it instead"""
    f = frame(p)
    if not f: return None
    m = min(f[3], f[4])
    if shapely.contains(p, shapely.Point(f[0], f[1]).buffer(math.hypot(min(2.6, .36 * m), .2 * m))): return f
    c = shapely.get_coordinates(shapely.maximum_inscribed_circle(p, .2)); return float(c[0][0]), float(c[0][1]), f[2], f[3], 2 * math.dist(c[0], c[1])

def groups(points, near=38.0):
    """tee boxes that stand together belong to one hole: [[index, ...]]"""
    left, out = set(range(len(points))), []
    while left:
        todo, g = [left.pop()], []
        while todo:
            i = todo.pop(); g.append(i); hit = [j for j in left if math.dist(points[i], points[j]) < near]; left.difference_update(hit); todo += hit
        out.append(sorted(g))
    return out

def runs(g, fairways, ends):
    """the ways back from a green: chains of fairways that begin beside it, each going on from where the last one ends, as
    [(fairways from the green out, points where each begins and ends, metres of gaps)]"""
    out = []; pg = shapely.points(g)
    def go(chain, pts, gap, at):
        for k, f in enumerate(fairways):
            if k in chain or ends[k] < (60 if not chain else 35): continue
            q = shapely.points(at); d = f.distance(q)
            if d > (62 if not chain else 115): continue
            near = shapely.get_coordinates(shapely.shortest_line(f, q))[0]; c = shapely.get_coordinates(f); far = c[int(np.argmax(np.hypot(*(c - near).T)))]; run = math.dist(near, far)
            if run < .6 * ends[k] or math.dist(far, g) > 560 or math.dist(far, g) < math.dist(at, g) + 40: continue
            if chain and bend(np.subtract(pts[-1][1], pts[-1][0]), np.subtract(far, near)) > 65: continue
            n = (chain + [k], pts + [(tuple(near), tuple(far))], gap + d); out.append(n)
            if len(n[0]) < 3: go(*n, tuple(far))
    go([], [], 0.0, g); return out
def bend(u, v): return math.degrees(math.acos(max(-1, min(1, float(np.dot(u, v)) / max(1e-6, float(np.hypot(*u) * np.hypot(*v)))))))

def holes(tees, fairways, greens):
    """Which tee plays to which green, by way of which fairways: [(tee point, [points between], green point)]. The map has the pieces
    but not which belong together, so each green is followed back along its fairway to the tees beyond it, and the course is
    shared out so that no tee is used twice and the whole is likeliest. A guess, good enough to walk golfers round."""
    from scipy.optimize import linear_sum_assignment
    if not tees or not greens: return []
    tp = [xy(t.centroid) for t in tees]; G = [xy(g.centroid) for g in greens]; T = groups(tp); ends = [frame(f)[3] for f in fairways]; W = [runs(g, fairways, ends) for g in G]
    cost = np.full((len(G), len(T)), 1e6); via = {}
    for i, g in enumerate(G):
        more = {tuple(c[:-1]) for c, _, _ in W[i]}; long = any(ends[c[0]] > 120 for c, _, _ in W[i])
        for j, t in enumerate(T):
            a = tp[max(t, key=lambda k: math.dist(tp[k], g))]; d = math.dist(a, g)
            if 70 < d < 235: cost[i, j] = 60 + abs(d - 150) * .3 + (90 if long else 0)   # one shot, no fairway between
            for c, pts, gap in W[i]:
                (_, _), (near, far) = pts[0], pts[-1]; dt = math.dist(a, far)
                if dt > 260 or math.dist(a, g) < 150: continue
                v = gap * .6 + max(0, dt - 60) * .3 + max(0, bend(np.subtract(far, near), np.subtract(a, far)) - 50) * 1.2 * min(1, dt / 40) + (30 if tuple(c) in more else 0)
                if v < cost[i, j]: cost[i, j] = v; via[i, j] = (c, pts)
    out, used = [], set(); r, c = linear_sum_assignment(cost)
    for i, j in sorted(zip(r, c), key=lambda q: cost[q]):
        ks, pts = via.get((i, j), ([], []))
        if cost[i, j] > 170 or used & set(ks): continue
        used |= set(ks); a = tp[max(T[j], key=lambda q: math.dist(tp[q], G[i]))]
        out.append((a, [q for k, (near, far) in reversed(list(zip(ks, pts))) for q in middle(fairways[k], far, near)], G[i]))
    return out

def middle(f, a, b, step=60.0):
    """points down the middle of a fairway from one end to the other, round a bend if it has one"""
    a, b = np.array(a), np.array(b); d = b - a; L = float(np.hypot(*d)); u = d / max(L, 1e-6); side = np.array([-u[1], u[0]]); out, last = [], a
    for s in np.arange(25, max(26, L - 15), step):
        q = shapely.intersection(f, shapely.LineString([a + u * s - side * 160, a + u * s + side * 160])); at = shapely.points(last + u * step)
        ps = [p for p in shapely.get_parts(q) if p.geom_type == 'LineString' and p.length > 1]
        if ps: last = np.array(xy(min(ps, key=lambda p: p.distance(at)).centroid)); out.append(tuple(last))
    return out

def around(ways, turn=False):
    """the ways of a course in an order to walk them: from the end of each to the nearest start of another. With `turn` a way may
    be walked from either end, for a fairway whose tee is not mapped. The numbers on the card are not in the map, so this is a guess too."""
    left = [list(w) for w in ways]
    if not left: return []
    def go(first):
        rest = [w for i, w in enumerate(left) if i != first]; out = [left[first]]; far = 0.0
        while rest:
            at = out[-1][-1]; d, i, back = min((math.dist(at, w[-1] if b else w[0]), i, b) for i, w in enumerate(rest) for b in ((False, True) if turn else (False,)))
            far += d; w = rest.pop(i); out.append(w[::-1] if back else w)
        return far, out
    return min((go(i) for i in range(len(left))), key=lambda q: q[0])[1]

def lane(f):
    """down the middle of a fairway whose tee and green are not mapped, or None for a scrap of one"""
    q = frame(f)
    if not q or q[3] < 110: return None
    x, n, b, l, _ = q; h = l / 2 - 8; a, z = (x - math.cos(b) * h, n - math.sin(b) * h), (x + math.cos(b) * h, n + math.sin(b) * h)
    return [a] + middle(f, a, z) + [z]

def outline(g):
    """the rings round a course, coarse: enough to tell which one was clicked"""
    return [[R(v, 0) for p in shapely.get_coordinates(q.exterior)[:-1] for v in p] for q in shapely.get_parts(shapely.simplify(g, 8)) if q.geom_type == 'Polygon' and q.area > 2000]

def courses(golf, extra=(), near=45.0):
    """[{n name, c centre, a hectares, o outline, greens, tees [x, n, bearing, length, width], holes [[x, n, ...] from tee to green] in an order to walk
    them, k count of each part, lanes: down the middle of each fairway seen from space}], one for each course. A course drawn twice
    counts once, and one without a name keeps ''. A scrap of ground with nothing mapped on it is no course."""
    C = []
    for g, c, n, *_ in sorted((r for r in golf if r[1] == 'golf_course'), key=lambda r: (not r[2], -r[0].area)):
        if g.area > 4000 and not any(shapely.intersection(g, q[0]).area > .5 * g.area for q in C): C.append((g, n))
    if not C: return []
    # one course in two or more pieces, either side of a road
    M = []
    for g, n in C:
        k = next((i for i, (q, m) in enumerate(M) if n and m == n and q.distance(g) < 1500), None)
        if k is None: M.append((g, n))
        else: M[k] = (shapely.union(M[k][0], g), n)
    C = M; tree = shapely.STRtree([g for g, _ in C]); own = collections.defaultdict(lambda: collections.defaultdict(list))
    for g, c, *_ in golf:
        if c == 'golf_course': continue
        hit = tree.query(g, predicate='dwithin', distance=near)
        if len(hit): own[min(hit, key=lambda i: (C[i][0].distance(g), C[i][0].area))][c].append(g)
    for g in extra:
        hit = tree.query(g.representative_point(), predicate='within')
        if len(hit) and len(own[hit[0]]['fairway']) < FEW: own[hit[0]]['sky'].append(g)
    out = []
    for i, (g, n) in enumerate(C):
        o = own[i]; p = g.representative_point(); H = holes(o['tee'], o['fairway'], o['green'])
        lanes = around([w for w in map(lane, o['sky']) if w], turn=True)
        if not n and g.area < 1e4 and not o['green']: continue
        flat = lambda w: [R(v) for q in w for v in q]
        out.append(dict(n=n, c=[R(p.x), R(p.y)], a=R(g.area / 1e4), o=outline(g), greens=[[R(v) for v in xy(q.representative_point())] for q in o['green']],
                        tees=[[R(f[0]), R(f[1]), R(f[2], 2), R(f[3]), R(f[4])] for f in map(teed, o['tee']) if f],
                        holes=[flat(w) for w in around([[a] + v_ + [z] for a, v_, z in H])], lanes=[flat(w) for w in lanes],
                        k={k: len(v) for k, v in sorted(o.items()) if k not in ('sky', 'rough') and v}))
    return out

def rounded(p, times=3):
    """an outline traced from square pixels with its corners cut, as a mower leaves them; much the same ground is inside"""
    def ring(c):
        c = np.asarray(c)[:-1]
        for _ in range(times): n = np.roll(c, -1, 0); c = np.stack([.75 * c + .25 * n, .25 * c + .75 * n], 1).reshape(-1, 2)
        return c
    q = shapely.simplify(p, 6)
    if q.geom_type != 'Polygon' or q.is_empty: return p
    r = shapely.simplify(shapely.Polygon(ring(q.exterior.coords), [ring(h.coords) for h in q.interiors]).buffer(1.5), .4)
    return r if r.geom_type == 'Polygon' and r.is_valid and not r.is_empty else p

def unmapped(golf, seen):
    """the fairways seen from space that are still needed: those of courses with hardly any mapped"""
    C = [g for g, c, *_ in golf if c == 'golf_course']; F = [g for g, c, *_ in golf if c == 'fairway']
    if not C or not seen: return []
    tree = shapely.STRtree(C); have = [sum(f.intersects(g) for f in F) for g in C]; out = []
    for s in seen:
        hit = tree.query(s.representative_point(), predicate='within')
        if len(hit) and max(have[i] for i in hit) < FEW and not any(f.intersects(s) for f in F): out.append(s)
    return out
