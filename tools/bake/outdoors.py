"""What there is to do out of doors, for a city whose map has it: courts and pitches, named trails, docks with the boats at them, and
where wine, beer, cider and spirits are made. It writes cities/<CITY>/static/city/outdoors.json, which is kept with the code, so it
needs no new tiles (web/src/live/outdoors.ts draws it).

  CITY=... .geo/venv-world/bin/python tools/bake/outdoors.py [--fresh]

It reads Overture Maps (as overture_layers.py does) and keeps the rows it downloads in .geo/<CITY>/overture/rows; --fresh gets the newest
release. What the map cannot know (which listings are shops, what a place calls itself) a city may say in cities/<CITY>/outdoors.json:
see docs/NEW_CITY.md. Places from other lists (a province's campsites, schools) stand in cities/<CITY>/listed.json, made by a script of the
city's own; they are put in at every run. --listed puts in only those, and leaves the rest of outdoors.json as it is; --makers makes only the makers of drink
anew, from the release the file was made of, while Overture still has it. Coordinates here are local metres, x east and n north; the file's units are given where each part is made."""
import collections, json, math, os, pickle, re, sys, unicodedata, numpy as np, shapely, shapely.ops
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import detail
from overture_layers import name, surface

FILE_NOTE = 'made by tools/bake/outdoors.py'
xy = lambda g: (float(g.x), float(g.y))
polys = lambda g: [p for p in shapely.get_parts(g) if p.geom_type == 'Polygon']
def tags(r): return dict(r.get('source_tags') or {})
def bearing(dx, dn): return round(math.degrees(math.atan2(dx, dn)) % 360)   # degrees clockwise from north

def frame(p):
    """(x, n of the middle, unit vector of the long side, length, width) of an outline"""
    c = shapely.get_coordinates(shapely.minimum_rotated_rectangle(p))
    if len(c) < 5: return None
    a, b = c[1] - c[0], c[2] - c[1]; la, lb = math.hypot(*a), math.hypot(*b)
    if lb > la: a, la, lb = b, lb, la
    if lb < .5: return None
    m = c[:4].mean(0); return float(m[0]), float(m[1]), a / la, la, lb

# ------------------------------------------------------------------ courts and pitches
SPORT = {'tennis': 'tennis', 'pickleball': 'pickleball', 'basketball': 'basketball', 'beachvolleyball': 'volleyball', 'volleyball': 'volleyball', 'soccer': 'soccer', 'baseball': 'baseball', 'softball': 'softball', 'canadian_football': 'gridiron', 'american_football': 'gridiron', 'running': 'track'}
SIZE = {'tennis': (23.77, 10.97), 'pickleball': (13.41, 6.10), 'basketball': (28, 15), 'volleyball': (16, 8), 'soccer': (105, 68), 'gridiron': (137.2, 59.4)}   # the playing lines, in metres
ROOM = {'tennis': (36.6, 18.3), 'pickleball': (18.3, 9.1), 'basketball': (30, 17), 'volleyball': (22, 14)}   # with the room round them
FIELD = {'soccer', 'gridiron'}
def share(kind, l, w):
    """How courts fill an outline l by w: (how many along it, how many across it, whether they lie across it)"""
    if kind not in ROOM: return 1, 1, False
    a, c = ROOM[kind]; best = None
    for turn, (p, q) in ((False, (a, c)), (True, (c, a))):
        i, j = max(1, round(l / p)), max(1, round(w / q)); off = abs(math.log(l / i / p)) + abs(math.log(w / j / q)) + (1e-6 if turn else 0)
        if best is None or off < best[0]: best = (off, min(i, 12), min(j, 8), turn)
    return best[1:]

def court(g, sport, lit='', hoops=''):
    """One outline as the file has it: [sport, x, n, bearing of its long side, length, width, how many along, how many across, 1 where they
    lie across it, length and width of the playing lines, 1 lit | 2 half a court], or None. A ball field is [sport, x, n of home plate,
    bearing to second base, how far it reaches, metres between the bases, 1 lit], a running track [.., length, width, lanes, 1 lit]."""
    k = next((SPORT[s] for s in str(sport or '').split(';') if s in SPORT), None)
    if not k or not polys(g): return None
    big = max(polys(g), key=lambda p: p.area); f = frame(big); on = int(lit == 'yes')
    if not f: return None
    x, n, u, l, w = f; b = bearing(*u)
    if k in ('baseball', 'softball'):
        if w < 25: return None
        return diamond(k, *home(big), on)
    if k == 'track':
        if not big.interiors or l < 60: return None
        wide = min(LineString(big.interiors[0].coords).distance(Point(c)) for c in big.exterior.coords); return [k, round(x, 1), round(n, 1), b, round(l, 1), round(w, 1), max(1, min(10, round(wide / 1.22))), on]
    L, W = SIZE[k]; i, j, turn = share(k, l, w); al, aw = (w / j, l / i) if turn else (l / i, w / j); half = 0
    if k in FIELD:   # a field for children is smaller, and its lines keep in step with it
        if l < 25 or w < 15: return None
        L, W = min(L, al * .93), min(W, aw * .92)
    else:
        if k == 'basketball' and (hoops == '1' or l < 19 or l / w < 1.25) and i == j == 1: half = 2; L, W = min(14, l * .95), min(15, w * .95)
        s = min(1.0, al * .97 / L, aw * .97 / W); L, W = L * s, W * s
        if s < .5 or min(L, W) < 3.4: return None
    return [k, round(x, 1), round(n, 1), b, round(l, 1), round(w, 1), i, j, int(turn), round(L, 1), round(W, 1), on | half]

def diamond(k, h, to, far, on): return [k, round(float(h[0]), 1), round(float(h[1]), 1), bearing(*to), round(far), 27.4 if k == 'baseball' and far > 85 else 18.3, on]
def told_home(c, g, homes):
    """A ball field whose home plate the city gives, for an outline no rule can read: homes is {name: {"home": [x, n], "to": bearing to second base}}"""
    q = next((q for q in homes.values() if g.contains(Point(q['home']))), None)
    if q is None or c[0] not in ('baseball', 'softball'): return c
    a = math.radians(q['to']); to = np.array([math.sin(a), math.cos(a)]); return diamond(c[0], q['home'], to, reach(max(polys(g), key=lambda p: p.area), np.array(q['home'], float), to), c[-1])

def known(c, g, n, q):
    """A court with what the city knows of it added to its last number: 1 lit and 4 where its floodlights stand is known (they are drawn there), 8 artificial turf, 16 fenced all round.
    q: {"masts": [[x, n]], "turf": [names], "fenced": [sports]}, of the park it lies in"""
    f = (5 if any(g.distance(Point(m)) < 20 for m in q.get('masts', ())) else 0) | (8 if n and n in q.get('turf', ()) else 0) | (16 if c[0] in q.get('fenced', ()) else 0)
    return [*c[:-1], c[-1] | f]

def fan(p, h, to):
    """how well an outline is a quarter circle about home, 0 to 1"""
    r = math.sqrt(4 * p.area / math.pi); b = math.atan2(to[1], to[0]); q = Polygon([tuple(h), *((h[0] + r * math.cos(b + t), h[1] + r * math.sin(b + t)) for t in np.linspace(-math.pi / 4, math.pi / 4, 17))])
    return q.intersection(p).area / q.union(p).area

PLATE = 10.0     # from the backstop to home plate, in metres: 7.6 at least on a softball field, 18 on a great baseball field, 11 at Elks Stadium in Kelowna
def in_front(p, h, to):
    """how far home plate lies into the field from a corner h outside it: the cut is the backstop, and the plate is in front of that"""
    cut = LineString([h, h + to * 60]).intersection(p).distance(Point(h)); return cut + PLATE if cut > 1 else 0.0

def cut_corners(p, least=12.0, out=14.0):
    """The corners an outline would have had, where the backstop cuts one off: where two straight sides near square to each other would meet, with the way into the field"""
    c = shapely.get_coordinates(p.simplify(1.5).exterior)[:-1]; e = np.roll(c, -1, 0) - c; l = np.hypot(*e.T); m = np.array(xy(p.centroid)); long = np.flatnonzero(l >= least)
    for i in long:
        for j in long[long > i]:
            u, v = e[i] / l[i], e[j] / l[j]; det = u[0] * v[1] - u[1] * v[0]
            if abs(det) < .9: continue
            d = c[j] - c[i]; h = c[i] + u * (d[0] * v[1] - d[1] * v[0]) / det
            if p.distance(Point(h)) > out: continue
            to = sum(w / max(np.hypot(*w), 1e-9) for w in (c[k] + e[k] / 2 - h for k in (i, j))); to = to / max(np.hypot(*to), 1e-9)
            if to @ (m - h) > 0: yield h, to

def home(p):
    """A ball field is a fan with home plate at its sharpest square corner, or at one that is cut off where that makes a clearly better fan: ((x, n), unit vector to second base, how far the field reaches)"""
    c = shapely.get_coordinates(p.simplify(4).exterior)[:-1]; m = np.array(xy(p.centroid)); best = None
    for i in range(len(c)):
        a, b = c[i - 1] - c[i], c[(i + 1) % len(c)] - c[i]; la, lb = np.hypot(*a), np.hypot(*b)
        if min(la, lb) < 12: continue
        t = math.degrees(math.acos(max(-1, min(1, float(a @ b) / (la * lb))))); h = a / la + b / lb; h /= max(np.hypot(*h), 1e-9)
        if h @ (m - c[i]) <= 0: continue   # a corner that points into the field
        s = abs(t - 90) - min(la, lb) * .15
        if best is None or s < best[0]: best = (s, c[i], h)
    if best is None: q = c[np.argmax(np.hypot(*(c - m).T))]; best = (0, q, (m - q) / max(np.hypot(*(m - q)), 1e-9))
    _, at, to = best; fit = fan(p, at, to) + .04
    for h, d in cut_corners(p):
        if np.hypot(*(h - best[1])) < 8: continue      # the same corner, a step further out
        f = fan(p, h, d)
        if f > fit: fit, at, to = f, h + d * in_front(p, h, d), d
    return at, to, reach(p, at, to)

def reach(p, at, to): return max(0.0, *((shapely.get_coordinates(p.exterior) - at) @ to))

PLACES = {'park', 'school', 'college', 'university', 'recreation_ground', 'camp_site', 'military', 'barracks', 'resort', 'stadium', 'playground', 'sports_centre'}   # what courts may be named after
def grounds(rows, parks, near=70.0):
    """Courts that lie together, as one place to go to: [{n the park or school they are in, x, n, k {sport: how many}, l 1 where lit}].
    rows: [(outline, court())]; parks: [(outline, name)]"""
    left, out = set(range(len(rows))), []; tree = STRtree([g for g, _ in rows]) if rows else None; pt = STRtree([g for g, _ in parks]) if parks else None
    while left:
        todo, got = [min(left)], []; left.discard(todo[0])
        while todo:
            i = todo.pop(); got.append(i); hit = [int(j) for j in tree.query(rows[i][0], predicate='dwithin', distance=near) if int(j) in left]; left.difference_update(hit); todo += hit
        k = collections.Counter()
        for i in got: r = rows[i][1]; k[r[0]] += r[6] * r[7] if len(r) == 12 else 1
        c = shapely.union_all([rows[i][0] for i in got]); p = rows[max(got, key=lambda i: -rows[i][0].centroid.distance(c.centroid))][0].representative_point()
        inside = sorted((parks[j][0].area, parks[j][1]) for j in pt.query(p, predicate='within')) if pt is not None else []
        out.append(dict(n=inside[0][1] if inside else '', x=round(p.x), y=round(p.y), k=dict(k.most_common()), l=int(any(rows[i][1][-1] & 1 for i in got)), **({'t': t} if (t := sum(len(rows[i][1]) == 12 and rows[i][1][-1] >> 3 & 1 for i in got)) else {}), **({'m': 1} if any(rows[i][1][-1] & 4 for i in got) else {})))
    return out

# ------------------------------------------------------------------ trails
WAYS = {'path', 'footway', 'cycleway', 'track', 'pedestrian', 'steps', 'bridleway'}
HARD = {'paved', 'asphalt', 'concrete', 'paving_stones'}
ROADS = r'\b(Road|Rd|Street|St|Avenue|Ave|Drive|Crescent|Court|Lane|Highway|FSR|F S R|Forest Service)$'
def pack(p):
    """a line as [x, n, then steps], in units of 2 m"""
    c = np.round(shapely.get_coordinates(p) / 2).astype(int); d = np.diff(c, axis=0); d = d[np.any(d != 0, 1)]; return [int(v) for v in np.vstack([c[:1], d]).ravel()]
def cut(lines, a, b, near=30.0):
    """(the lines without the piece between two points, that piece): both points have to lie on one of the lines, within `near` metres"""
    a, b = Point(a), Point(b); k = next((k for k, p in enumerate(lines) if p.distance(a) < near and p.distance(b) < near), None)
    if k is None: raise SystemExit(f'"shut" in outdoors.json: no line of that trail passes both ({a.x:.0f}, {a.y:.0f}) and ({b.x:.0f}, {b.y:.0f})')
    p = lines[k]; u, v = sorted((p.project(a), p.project(b))); at = lambda i, j: shapely.ops.substring(p, i, j)
    return [*lines[:k], *(q for q in (at(0, u), at(v, p.length)) if q.length > 1), *lines[k + 1:]], at(u, v)
def trails(rows, limit, least=700.0, skip=None, call=None, shut=None):
    """[{n, m its length, k path|cycle|track, h share of it paved, p [lines: x, n, then steps, in units of 2 m]}] of the paths that have
    a name, longest first. rows: (line, name, class, surface). `skip` is a pattern of names that are not for walking or cycling. `shut` is
    {name: {"from": [x, n], "to": [x, n]}}: a piece that is not open, which goes in x, in the form of p, and still counts in m."""
    by = collections.defaultdict(list); no = re.compile('|'.join(q for q in (ROADS, skip) if q))
    for g, n, c, s in rows:
        n = (call or {}).get(n, n)
        if c in WAYS and n and not no.search(n) and g.intersects(limit): by[n].append((shapely.intersection(g, limit), c, s))
    out = []
    for n, gs in by.items():
        g = shapely.line_merge(shapely.union_all([q for q, *_ in gs])); m = g.length
        if m < least: continue
        w = collections.Counter(); hard = 0.0
        for q, c, s in gs: w['cycle' if c == 'cycleway' else 'track' if c == 'track' else 'path'] += q.length; hard += q.length * (s in HARD)
        lines = [p for p in shapely.get_parts(g) if p.geom_type == 'LineString']; not_open = []
        if n in (shut or {}): lines, q = cut(lines, shut[n]['from'], shut[n]['to']); not_open = [pack(q.simplify(4))]
        P = [pack(p.simplify(4)) for p in sorted((p for p in lines if p.length > 25), key=lambda p: -p.length)]
        if P: out.append(dict(n=n, m=round(m), k=w.most_common(1)[0][0], h=round(hard / max(sum(w.values()), 1), 2), p=P, **(dict(x=not_open) if not_open else {})))
    if set(shut or {}) - {t['n'] for t in out}: raise SystemExit(f"\"shut\" in outdoors.json names no trail here: {sorted(set(shut) - {t['n'] for t in out})}")
    return sorted(out, key=lambda t: -t['m'])

# ------------------------------------------------------------------ docks, and boats at them
FLOATS, MARINA, INLAND, TYPICAL = 1, 2, 4, 8
def typical(points, waters, avoid, long=(16, 28)):
    """A dock where the map has only a mark on the shore: straight out over the water, of a usual length for its place."""
    out, tree, at = [], STRtree(waters), STRtree(avoid) if avoid else None
    for p in points:
        w = waters[tree.nearest(p)]; e = shapely.boundary(w)
        if e.distance(p) > 12: continue
        q = e.interpolate(e.project(p)) if e.geom_type != 'MultiLineString' else shapely.ops.nearest_points(e, p)[0]; ring = Point(q).buffer(14); arc = shapely.intersection(ring, w)
        if arc.is_empty: continue
        c = arc.centroid; d = np.array([c.x - q.x, c.y - q.y]); L = float(np.hypot(*d))
        if L < 1: continue
        d /= L; a = np.array([q.x, q.y]) - d * 2.5; r = long[0] + (long[1] - long[0]) * detail.chance(p.x, p.y, 7)
        for m in (r, long[0], 10):
            g = LineString([a, a + d * m])
            if w.contains(LineString([a + d * 4, a + d * (m + 5)])) and (at is None or not len(at.query(g, predicate='dwithin', distance=5))): out.append(g); break
    return out

def groups(gs, near=2.4):
    """docks that touch, together: [[index]]"""
    tree, left, out = STRtree(gs), set(range(len(gs))), []
    while left:
        todo, got = [min(left)], []; left.discard(todo[0])
        while todo:
            i = todo.pop(); got.append(i); hit = [int(j) for j in tree.query(gs[i], predicate='dwithin', distance=near) if int(j) in left]; left.difference_update(hit); todo += hit
        out.append(sorted(got))
    return out

def beside(line, half, water, solid):
    """a boat at a dock of someone's own: alongside its outer end, on whichever side has the room. (x, n, bearing in radians from east) or None"""
    c = shapely.get_coordinates(line); ends = [(c[-1], c[-2]), (c[0], c[1])]; ends.sort(key=lambda e: -shapely.boundary(water).distance(Point(e[0])))
    e, b = ends[0]; d = e - b; L = float(np.hypot(*d)); left = 1 if detail.chance(*e, 3) < .5 else -1
    if L < 6: return None
    d /= L; s = np.array([-d[1], d[0]])
    for q in (left, -left):
        m = e - d * 4.4 + s * q * (half + 1.75); hull = detail._box(m, d, s, 3.8, 1.3)
        if water.contains(hull) and not solid.intersects(hull): return float(m[0]), float(m[1]), math.atan2(d[1], d[0])
    return None

def spine(p):
    """the line down the middle of a dock drawn as an outline, and half its width; a broad pier has none"""
    f = frame(p)
    if not f or p.area > 260 or f[4] > 9: return None, 0
    x, n, u, l, w = f; return LineString([(x - u[0] * l / 2, n - u[1] * l / 2), (x + u[0] * l / 2, n + u[1] * l / 2)]), w / 2

def marinas(outlines, listed, call=None, also=(), skip=()):
    """[(name, x, n, outline or None)]. An outline without a name takes that of the nearest listing; a listing with no outline stands alone if the city asks for it.
    outlines: [(outline, name)]; listed: [(name, x, n)]"""
    call = call or {}; out = []
    for g, n in outlines:
        if not n:
            near = sorted((g.distance(Point(x, y)), m) for m, x, y in listed if m not in skip); n = near[0][1] if near and near[0][0] < 160 else ''
        p = g.representative_point(); out.append((call.get(n, n), p.x, p.y, g))
    for n in also:
        hit = next(((x, y) for m, x, y in listed if m == n), None)
        if hit and not any(q[0] == call.get(n, n) for q in out): out.append((call.get(n, n), *hit, None))
    return out

# ------------------------------------------------------------------ where wine, beer, cider and spirits are made
MAKES = {'winery': 'winery', 'brewery': 'brewery', 'distillery': 'distillery'}
DRINKS = {*MAKES, 'cidery', 'meadery'}
CIDER, MEAD, NOT = re.compile(r'\bcider|cidery', re.I), re.compile(r'\bmead(ery)?\b|honey wine', re.I), re.compile(r'\b(Tours?|Trail|Route|Wine Shop(pe)?|Accessories)\b', re.I)
CONFIDENT = .95   # listings come from businesses' own pages; below this many are closed, moved or listed twice
COMMON = {'winery', 'estate', 'cellars', 'farm', 'farms', 'brewing', 'brewery', 'wine', 'wines', 'family', 'vineyard', 'vineyards', 'company', 'cider', 'cidery', 'craft', 'distillery', 'spirits', 'organic'}
flat = lambda t: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower())
def own_page(n, url, common=()):
    """the address, if it looks like the place's own: a word of its name stands in it. Listings give strangers' pages for some."""
    u = re.sub('^(https?://)([^/]+)', lambda m: m[1] + m[2].lower(), (url or '').split('?')[0].rstrip('/'))
    if not re.match(r'https?://', u): return ''
    host = flat(u.split('/', 3)[2] + (u.split('/', 3)[3] if u.count('/') > 2 and re.search(r'linktr\.ee|instagram', u) else ''))
    words = {w for w in map(flat, re.split(r"[^\w']+", n)) if len(w) > 2 and w not in COMMON and w not in common}
    return re.sub('^http:', 'https:', u) if any(w in host for w in words) else ''

def address(r, vague=()):
    """street and town of a listing, where the street is one. vague: words of a \"town\" that is none, but a district"""
    a = (r.get('addresses') or [{}])[0]; s = re.sub(r'\s+', ' ', a.get('freeform') or '').strip(); town = a.get('locality') or ''
    return '' if not re.match(r'^[\d#]', s) or re.search(r'(\d+) \1 ', s) else ', '.join(q for q in (s, '' if any(w in town for w in vague) else town) if q)
def web(u):
    """an address the map itself gives"""
    return re.sub('^http:', 'https:', u.rstrip('/')) if re.match(r'https?://[^/\s]+\.\w+', u or '') and 'env.gov.bc.ca' not in u else ''

def makers(rows, inside, say=None, common=()):
    """[{k winery|brewery|cidery|distillery|meadery, n, x, y, a address, u page}] of the places that make a drink and pour it. rows: Overture places.
    say: what the city knows better: {"vague": [words of towns that are none], "skip": [names], "closed": {name: a page that says it has closed or been replaced}, "also": [names below CONFIDENT], "kind": {name: kind}, "call": {name: name}, "page": {name: address},
    "add": {name: {k, at [x, n], a, u, from [the pages that say so]}} of those the listings lack or have wrong: it stands in place of a listing of that name within 1500 m,
    "from": {name: a page that says what is made there}, for whoever reads the file}"""
    say = say or {}; also, kind, call, page = (say.get(k, {}) for k in ('also', 'kind', 'call', 'page')); skip = {*say.get('skip', ()), *say.get('closed', ())}; out = []; seen = collections.defaultdict(list)
    for n, q in say.get('add', {}).items():
        if q['k'] not in DRINKS or not inside(q['at']): raise SystemExit(f'"add" in outdoors.json: {n} is of no known kind, or lies off the map')
        seen[re.sub('(ltd|inc|co|company)$', '', flat(n.replace('&', 'and')))].append((q['at'], '')); out.append(dict(k=q['k'], n=n, x=q['at'][0], y=q['at'][1], **{i: q[i] for i in 'au' if q.get(i)}))
    for r in sorted(rows, key=lambda r: (-(r.get('confidence') or 0), r['id'])):
        n = re.sub(r'\s+', ' ', name(r)).strip(); k = MAKES.get(r.get('basic_category'))
        if not n or n in skip or r.get('operating_status') not in (None, 'open'): continue
        k = kind.get(n) or ('cidery' if CIDER.search(n) else 'meadery' if MEAD.search(n) else k)
        if not k or n not in also and ((r.get('confidence') or 0) < CONFIDENT or NOT.search(n)): continue
        g = r['at']
        if not inside(g): continue
        shown = call.get(n, n); key = re.sub('(ltd|inc|co|company)$', '', flat(shown.replace('&', 'and')))
        street = re.sub(r'\s+', ' ', (r.get('addresses') or [{}])[0].get('freeform') or '').strip(); a = address(r, say.get('vague', ()))
        if any(n in also or math.dist(g, q) < 1500 or street and street == t for q, t in seen[key]): continue   # listed twice
        seen[key].append((g, street))
        u = page[n] if n in page else next((q for q in (own_page(shown, w, common) for w in r.get('websites') or []) if q), '')
        out.append(dict(k=k, n=shown, x=round(g[0]), y=round(g[1]), **({'a': a} if a else {}), **({'u': u} if u else {})))
    return sorted(out, key=lambda o: (o['k'], o['n'].lower()))

# ------------------------------------------------------------------ places to go: markets, campgrounds, arenas, skateparks, disc golf, dog parks
def visit_kind(n, cat):
    """what a listing is, by its name and its category, or None"""
    if NOWHERE.search(n): return None
    if cat in ('campground', 'rv_park'): return 'campground'
    for k, w in (('curling', r'\bcurling\b'), ('discgolf', r'\bdisc golf\b.*\b(course|park)\b'), ('bmx', r'\bbmx\b'), ('skatepark', r'\bskate ?(board )?park\b'), ('dogpark', r'\bdog (park|beach|run)\b'), ('arena', r'\barena$')):
        if re.search(w, n, re.I): return k
    return 'market' if cat == 'farmers_market' and re.search(r"farmers.*market|crafters", n, re.I) else None
NOWHERE = re.compile(r'\b(Bible|Easter Seal|Anglican|Catholic|Foundation|Scouts?|Guide|Cadet|Mobile Home|Estates|Shop|Rentals?|VR|Roping|Boarding)\b', re.I)   # not open to whoever comes, or not a place of the kind
VAGUE = re.compile(r'^((temporary|private|off.?leash) )?(dog (park|beach|run)|campground|campsite|skate ?park|tent area)$', re.I)   # a name that says only what it is
LEAST = dict(campground=1500, dogpark=500, skatepark=400, bmx=1000)   # m2; what is smaller belongs to a yard or to something else
def visits(outlines, points, rows, inside, parks=(), lakes=(), say=None, common=()):
    """[{k, n '' where the map gives no name, x, y, p the park or lake it is at, a address, u page, c pitches for camping, t what the city says, d what the map draws there without knowing it}].
    outlines: [(kind, outline, name, tags)]; points: [(point, name, tags)] of campsites without an outline; rows: Overture places; parks, lakes: [(outline, name)]
    say: {"vague": as makers, "also": [names below CONFIDENT], "skip": [names], "call": {name: name}, "kind": {name: kind}, "at": {name: [x, n]}, "page": {name: address}, "note": {name: [what to say, the page that says so]}, "drawn": {name: which part of the city's own model there is a reading}}"""
    say = say or {}; also, call, kinds, at, page, note, drawn = (say.get(k, {}) for k in ('also', 'call', 'kind', 'at', 'page', 'note', 'drawn')); skip = {*say.get('skip', ()), *say.get('closed', ())}; out = []; L = []
    for r in sorted(rows, key=lambda r: (-(r.get('confidence') or 0), r['id'])):
        n = re.sub(r'\s+', ' ', name(r)).strip(); k = kinds.get(n) or visit_kind(n, r.get('basic_category'))
        if k and n not in skip and r.get('operating_status') in (None, 'open') and inside(r['at']): L.append((k, n, Point(at.get(n, r['at'])), r))
    def put(k, n, q, r=None, u='', **more):
        a, own = address(r, say.get('vague', ())) if r else '', next((w for w in (own_page(n, w, common) for w in (r or {}).get('websites') or []) if w), ''); u = page[n] if n in page else u or own; t = note.get(n, [''])[0]
        out.append(dict(k=k, n=call.get(n, n), x=round(q.x), y=round(q.y), **{i: v for i, v in dict(p='' if n else more.get('p', ''), a=a, u=u, c=more.get('c'), t=t, d=drawn.get(n)).items() if v}))
    def park(q): return next((m for _, m in sorted((g.area, m) for g, m in parks if g.contains(q))), '')
    used, done = set(), []
    for k, g, n, t in outlines:
        if n in skip or g.area < LEAST[k]: continue
        q = g.representative_point(); near = sorted((g.distance(p), i) for i, (kk, m, p, _) in enumerate(L) if kk == k and i not in used); near = near[0][1] if near and near[0][0] < 200 else None; r = None
        if not n or VAGUE.match(n): n = ''
        if near is not None and (not n or flat(n)[:5] == flat(L[near][1])[:5]): used.add(near); r = L[near][3]; n = n or ('' if VAGUE.match(L[near][1]) else L[near][1])
        if n and any(kk == k and m == n and h.distance(g) < 600 for kk, h, m in done): continue   # one place in several parts
        done.append((k, g, n))
        if k == 'campground' and not n: continue   # somebody's land, for all the map says
        put(k, n, q, r, web(t.get('website')), p=park(q), c=int(t['capacity']) if re.fullmatch(r'\d+', t.get('capacity', '')) else None)
    seen = {flat(m) for _, _, m in done if m}
    for i, (k, n, p, r) in enumerate(L):
        if i in used or flat(n) in seen or n not in also and (r.get('confidence') or 0) < CONFIDENT: continue
        if any(kk == k and (g.distance(p) < 1 or g.distance(p) < 250 and flat(m)[:5] == flat(n)[:5]) for kk, g, m in done): continue   # the outline says it already
        seen.add(flat(n)); put(k, '' if VAGUE.match(n) else n, p, r, p=park(p))
    pages = {o.get('u') for o in out}
    for p, n, t in points:   # campsites in the forest: the province's page tells one from another
        u, n = web(t.get('website')), '' if n in skip or VAGUE.match(n) else n; n = n or next((m for d, m in sorted((g.distance(p), m) for g, m in parks if re.search(r'\bRec(reation)? Site$', m)) if u and d < 150), ''); lake = min(((g.distance(p), m) for g, m in lakes), default=(9e9, ''))
        if n and flat(n) in seen or u and u in pages or not n and not (u and lake[0] < 300): continue
        seen.add(flat(n)); pages.add(u); put('campground', n, p, None, u, p=lake[1] if lake[0] < 300 else '')
    return sorted(out, key=lambda o: (o['k'], o['n'].lower() or '~', o['x'], o['y']))

def former(rows, inside, say):
    """[[name, x, n]] of the listings that the city says have closed or go by another name: the base map may still have them, and the client leaves those out"""
    names = {n for s in say for k in ('closed', 'call') for n in s.get(k, ())}
    return sorted({(name(r), round(r['at'][0]), round(r['at'][1])) for r in rows if name(r) in names and inside(r['at'])})

TOLD = ('b', 'c', 't', 'o', 'q', 'e', 'l', 'f', 'r')   # what a list adds to a place of the map
def listed(V, L):
    """the visits with what cities/<CITY>/listed.json has. L's places: {k, n, x, y, s the list it is from, c, u, t, a, g 1 where the place is that of its address, m 1 where it is known by its name on the map alone, and o, q, e, l, f, r of a campground that can be booked}.
    One the map has as well (the same page, or the same name within 600 m) gets the list's pitches and note, marked b; the others are put in, marked s. Done twice it comes to the same"""
    out = [{k: v for k, v in o.items() if not ('b' in o and k in TOLD)} for o in V if 's' not in o]; bare = lambda n: re.sub(r'(recreation|rec|camp)(site|ground)$|the', '', flat(n))
    for q in L.get('places', ()):
        if q.get('m'):
            same = next((o for o in out if o['k'] == q['k'] and o['n'] == q['n']), None); assert same, f"{q['n']} is not on the map"
            same.update({k: q[k] for k in TOLD if q.get(k)}, b=q['s'], u=q['u']); continue
        same = next((o for o in out if o['k'] == q['k'] and 's' not in o and (q.get('u') and o.get('u') == q['u'] or bare(o['n']) == bare(q['n']) and math.hypot(o['x'] - q['x'], o['y'] - q['y']) < 600)), None)
        if same is None: out.append(dict(q))
        elif q.get('s') and (q.get('c') or q.get('t')): same.update({k: q[k] for k in ('c', 't') if q.get(k)}, b=q['s'])
    return sorted(out, key=lambda o: (o['k'], o['n'].lower() or '~', o['x'], o['y']))

# ------------------------------------------------------------------ the file
def write(f, out):
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    with open(f, 'w', encoding='utf8') as o:   # a line to each thing, so that a change to the file can be read
        o.write('{' + ',\n'.join(f'{row(k)}:' + ('[\n' + ',\n'.join(map(row, v)) + ']' if isinstance(v, list) else '{\n' + ',\n'.join(f'{row(a)}:{row(b)}' for a, b in v.items()) + '}' if isinstance(v, dict) else row(v)) for k, v in out.items()) + '}\n')

def owned(T, L):
    """the trails with what cities/<CITY>/trails.json has. L: [{n, o the list of its owner, l the length it gives, w its park, d how hard its owner calls it, c the colour of its marks; and of a trail the map has not: m, k, p as above, s the list it is from}]. Done twice it comes to the same"""
    out = [{k: v for k, v in t.items() if k not in 'lwdco'} for t in T if 's' not in t]; at = {t['n']: t for t in out}
    for q in L:
        if 's' in q: assert q['n'] not in at, f"{q['n']} is on the map"; out.append(dict(q))
        else: assert q['n'] in at, f"{q['n']} is not on the map"; at[q['n']].update({k: q[k] for k in 'lwdco' if k in q})
    return sorted(out, key=lambda t: -t['m'])

def with_listed(out, d):
    """what is to be written, with the places of cities/<CITY>/listed.json and the trails of trails.json"""
    p = os.path.join(d, 'trails.json'); own = json.load(open(p, encoding='utf8')) if os.path.exists(p) else None
    if own: out = dict(out, trails=owned(out['trails'], own['trails']), lists={**out.get('lists', {}), **own['from']})
    p = os.path.join(d, 'listed.json')
    if not os.path.exists(p): return out
    L = json.load(open(p, encoding='utf8')); was = {tuple(q) for q in L.get('former', ())}
    said = lambda l: [dict(o, n=L.get('said', {}).get(o['n'], o['n'])) for o in l]   # names the map has wrong
    return dict(out, visits=listed(said(out['visits']), L), grounds=said(out['grounds']), former=sorted({tuple(q) for q in out['former']} | was), lists={**{k: [*v, L['read']] for k, v in L['from'].items()}, **(own['from'] if own else {})}, **({'fires': L['fires']} if 'fires' in L else {}))

TYPES = [('base', 'land_use'), ('base', 'infrastructure'), ('base', 'water'), ('transportation', 'segment'), ('places', 'place')]
def rows(fresh=False):
    """the rows of Overture this needs, downloaded once: (release, {type: rows})"""
    from geo import CITY_ID, ROOT
    d = os.path.join(ROOT, '.geo', CITY_ID, 'overture', 'rows'); os.makedirs(d, exist_ok=True); v = os.path.join(d, 'release'); need = [t for t in TYPES if fresh or not os.path.exists(f'{d}/{t[1]}.pkl')]
    if need:
        import concurrent.futures as cf; from overture_layers import fetch, release
        rel = open(v).read().strip() if os.path.exists(v) and not fresh and len(need) < len(TYPES) else release()
        with cf.ThreadPoolExecutor(3) as ex:
            for t, l in ex.map(lambda t: fetch(*t, rel), need): pickle.dump(l, open(f'{d}/{t}.pkl', 'wb'))
        open(v, 'w').write(rel)
    return open(v).read().strip(), {t: pickle.load(open(f'{d}/{t}.pkl', 'rb')) for _, t in TYPES}

def main():
    from geo import CITY, CITY_DIR, LAKE_NAMES, N, E, S, W, fwd, to_local
    if '--listed' in sys.argv:
        f = os.path.join(CITY_DIR, 'static', 'city', 'outdoors.json'); o = with_listed(json.load(open(f, encoding='utf8')), CITY_DIR); write(f, o); return print(f, 'visits', dict(collections.Counter(q['k'] for q in o['visits'])))
    if '--makers' in sys.argv:
        from geo import CITY_ID, ROOT; from overture_layers import fetch
        f = os.path.join(CITY_DIR, 'static', 'city', 'outdoors.json'); o = json.load(open(f, encoding='utf8')); p = os.path.join(CITY_DIR, 'outdoors.json'); say = json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}; limit = shapely.box(*(float(v) for v in fwd(W, S)), *(float(v) for v in fwd(E, N)))
        d = os.path.join(ROOT, '.geo', CITY_ID, 'overture', 'rows'); kept = os.path.exists(f'{d}/place.pkl') and open(f'{d}/release').read().strip() == o['v']
        L = pickle.load(open(f'{d}/place.pkl', 'rb')) if kept else fetch('places', 'place', o['v'])[1]; inside = lambda q: limit.contains(Point(q))
        for r in L: r['at'] = xy(to_local(shapely.from_wkb(r['geometry'])))
        o['makers'] = makers(L, inside, say.get('makers'), {flat(CITY['name']), *map(flat, CITY.get('region', '').split())}); o['former'] = former(L, inside, [say.get(k, {}) for k in ('makers', 'marinas', 'visits')])
        write(f, with_listed(o, CITY_DIR)); return print(f, 'makers', dict(collections.Counter(q['k'] for q in o['makers'])))
    rel, R = rows('--fresh' in sys.argv); p = os.path.join(CITY_DIR, 'outdoors.json'); say = json.load(open(p, encoding='utf8')) if os.path.exists(p) else {}
    limit = shapely.box(*(float(v) for v in fwd(W, S)), *(float(v) for v in fwd(E, N)))
    geo = lambda r: (lambda g: g if g.is_valid else g.buffer(0))(to_local(shapely.from_wkb(r['geometry'])))
    # courts
    use = [(geo(r), r) for r in R['land_use'] if r['class'] in ('pitch', 'track') or name(r)]; C = []; told = [(g, say['courts'][name(r)]) for g, r in use if name(r) in say.get('courts', {}) and r['class'] in PLACES]
    for g, r in use:
        t = tags(r)
        if r['class'] not in ('pitch', 'track') or not limit.contains(g): continue
        q = next((v for p, v in told if p.contains(g.representative_point())), {}); sport = t.get('sport') or ('running' if r['class'] == 'track' else ''); sport = q.get('sport', {}).get(name(r) or '?') or q.get('sport', {}).get(sport, sport)
        c = court(g, sport, t.get('lit', ''), t.get('hoops', '')); c = c and known(told_home(c, g, say.get('diamonds', {})), g, name(r), q)
        if c and not any(q.intersection(g).area > .5 * g.area for q, o in C[-60:] if o[0] == c[0]): C.append((g, c))
    parks = [(g, name(r)) for g, r in use if name(r) and polys(g) and r['class'] in PLACES]
    play = grounds(C, parks)
    # trails
    t = say.get('trails', {}); T = trails([(geo(r), name(r), r.get('class'), surface(r)) for r in R['segment'] if r.get('subtype') == 'road' and name(r) and r.get('class') in WAYS], limit, t.get('least', 700), t.get('skip'), t.get('call'), t.get('shut'))
    # docks: lines the bake leaves out, the broad ones it draws, and marks on a shore
    waters = [(q, name(r)) for r in R['water'] if r['class'] in ('lake', 'reservoir', 'ocean', 'bay', 'river') or r['subtype'] == 'ocean' for q in polys(geo(r)) if q.area > 2e4]; wet = [q for q, _ in waters]; tree = STRtree(wet)
    lines, broad, marks = [], [], []
    for r in R['infrastructure']:
        if r['class'] != 'pier': continue
        g, q = geo(r), tags(r)
        if not limit.contains(g): continue
        if g.geom_type == 'LineString' and g.length > 4: lines.append((g, q))
        elif g.geom_type == 'Point': marks.append(g)
        else: broad += polys(g)
    lines += [(g, {'typical': '1'}) for g in typical(marks, wet, [g for g, _ in lines] + broad)]
    m = say.get('marinas', {}); boat = re.compile('marina|yacht|boat', re.I); listed = [(name(r), *xy(geo(r))) for r in R['place'] if (r.get('basic_category') == 'marina' or name(r) in m.get('also', []) or name(r) in m.get('call', {})) and (boat.search(name(r)) or name(r) in m.get('also', []))]
    M = [q for q in marinas([(g, name(r)) for r in R['land_use'] if r['class'] == 'marina' or tags(r).get('leisure') == 'marina' for g in [geo(r)] if polys(g) and limit.contains(g)], listed, m.get('call'), m.get('also', ()), m.get('skip', ()))]
    MA = shapely.union_all([q[3].buffer(25) for q in M if q[3] is not None] or [Polygon()]); shapely.prepare(MA)
    half = lambda g, q, big: (float(q['width']) / 2 if re.fullmatch(r'[\d.]+', q.get('width', '')) else 1.0 if big and g.length > 45 else .75 if big else .95)
    solid = [g for g, _ in lines] + broad; tiles = collections.defaultdict(lambda: dict(d=[], b=[])); berths = []
    for got in groups(solid):
        gs = [solid[i] for i in got]; whole = shapely.union_all(gs); big = MA.intersects(whole) or sum(solid[i].length if i < len(lines) else solid[i].length / 2 for i in got) > 170 and len(got) > 4
        k = int(tree.nearest(whole)); w = shapely.intersection(wet[k], whole.buffer(60)); inland = waters[k][1] not in LAKE_NAMES and waters[k][1] != ''
        hs = [half(*lines[i], big) if i < len(lines) else 0 for i in got]; decks = [solid[i].buffer(h, cap_style='flat', join_style='mitre') if h else solid[i] for i, h in zip(got, hs)]
        for i, h in zip(got, hs):
            if not h: continue
            g, q = lines[i]; c = np.round(shapely.get_coordinates(g.simplify(.3)) * 10).astype(int); fl = (FLOATS if q.get('floating') == 'yes' or big else 0) | (MARINA if big else 0) | (INLAND if inland else 0) | (TYPICAL if q.get('typical') else 0)
            tiles[int(c[0][0] // 10000), int(c[0][1] // 10000)]['d'].append([fl, round(h * 20), *(int(v) for v in np.vstack([c[:1], np.diff(c, axis=0)]).ravel())])
        if big: B = detail.berths(decks, w)
        else: s = shapely.union_all(decks); B = [b for i, h in zip(got, hs) for g, k_ in [(solid[i], h) if h else spine(solid[i])] if g is not None and detail.chance(*shapely.get_coordinates(solid[i])[0], 5) < .72 for b in [beside(g, k_, w, s)] if b]
        for x, n, b in B: berths.append((x, n)); tx, ty = int(x // 1000), int(n // 1000); tiles[tx, ty]['b'] += [round((x - tx * 1000 - 500) * 16), round((n - ty * 1000 - 500) * 16), detail.prop_code('yacht' if detail.chance(x, n, 4) < (.27 if big else .05) else 'launch', b)]
    bt = STRtree([Point(b) for b in berths]) if berths else None
    H = [dict(n=n, x=round(x), y=round(y), b=len(bt.query((g.buffer(25) if g is not None else Point(x, y).buffer(130)), predicate='intersects')) if bt is not None else 0) for n, x, y, g in M if n]
    # places
    for r in R['place']: r['at'] = xy(to_local(shapely.from_wkb(r['geometry'])))
    P = makers(R['place'], lambda q: limit.contains(Point(q)), say.get('makers'), {flat(CITY['name']), *map(flat, CITY.get('region', '').split())})
    own = lambda r: r['class'] if r['class'] in ('camp_site', 'dog_park') else tags(r).get('sport'); KIND = {'camp_site': 'campground', 'dog_park': 'dogpark', 'skateboard': 'skatepark', 'bmx': 'bmx'}
    spots = [(KIND[own(r)], g, name(r), tags(r)) for r in R['land_use'] if own(r) in KIND for g in [geo(r)] if g.area and limit.contains(g)]
    camps = [(g, name(r), tags(r)) for r in R['infrastructure'] if r['class'] == 'camp_site' for g in [geo(r).representative_point()] if limit.contains(g)]
    V = visits(spots, camps, R['place'], lambda q: limit.contains(Point(q)), [q for q in parks if q[1] and not VAGUE.match(q[1])], [(geo(r), name(r)) for r in R['water'] if name(r) and r['class'] in ('lake', 'reservoir')], say.get('visits'), {flat(CITY['name']), *map(flat, CITY.get('region', '').split())})
    out = dict(note=FILE_NOTE, v=rel, courts=[c for _, c in C], masts=[m for _, v in told for m in v.get('masts', ())], grounds=play, trails=T, marinas=sorted(H, key=lambda h: -h['b']), former=former(R['place'], lambda q: limit.contains(Point(q)), [say.get(k, {}) for k in ('makers', 'marinas', 'visits')]), tiles={f'{a}_{b}': {k: v for k, v in t.items() if v} for (a, b), t in sorted(tiles.items())}, makers=P, visits=V)
    f = os.path.join(CITY_DIR, 'static', 'city', 'outdoors.json'); os.makedirs(os.path.dirname(f), exist_ok=True)
    write(f, with_listed(out, CITY_DIR))
    print(f'{f}: {os.path.getsize(f) / 1024:.0f} kB from Overture {rel}: courts', dict(collections.Counter(c[0] for _, c in C)), 'in', len(play), 'places; trails', len(T), f"{sum(q['m'] for q in T) / 1000:.0f} km; docks", sum(len(t['d']) for t in tiles.values()), 'berths', len(berths), 'marinas', len(H), '; makers', dict(collections.Counter(q['k'] for q in P)), '; visits', dict(collections.Counter(q['k'] for q in V)))

if __name__ == '__main__': main()
