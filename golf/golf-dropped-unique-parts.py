"""NOT PART OF THE BUILD. The parts of Golf's dropped play.py (24 December 2026) that no saved branch has, kept so they are not lost.
Cut unchanged from golf-dropped-beaches-courts.patch (sha256 4d147f4f...), which has the whole of it and applies to 7992517.
  beaches()  the shore of every beach on any lake as lines with the water on the left. The Beaches branch does the lakeshore of Okanagan
             Lake only, in the ground itself; this is a list of 140 beaches with names, areas and shorelines, for cards or people.
  named()    gives a beach, course or trail the name the city uses, from a hand-kept things.json (which was never written).
  spots()    farmers' markets, campgrounds and skating rinks from Overture. Courts has the makers of drink and the marinas already."""
import math, re, numpy as np, shapely
R = lambda v, k=1: round(float(v), k)
xy = lambda g: (float(g.x), float(g.y))

def beaches(areas, waters, least=250.0, reach=14.0):
    """[{n, c, a square metres, y height of the water, p outline, s its shore as lines with the water on the left}] for sand that meets a lake or the
    sea; a dune or a gravel bar with no such shore is not a beach. waters: [(outline, level or None for a river, large enough to swim in)]"""
    W_ = [w for w in waters if w[2] and w[1] is not None]
    if not W_: return []
    tree = shapely.STRtree([w[0] for w in W_]); out = []
    for g, n in areas:
        if g.area < least: continue
        best = None
        for k in tree.query(g, predicate='dwithin', distance=reach):
            w, y, _ = W_[k]; edge = shapely.intersection(shapely.boundary(shapely.intersection(w, g.buffer(200).envelope)), g.buffer(reach))
            edge = shapely.line_merge(shapely.union_all([p for p in shapely.get_parts(edge) if p.geom_type == 'LineString'])) if not edge.is_empty else edge
            if best is None or edge.length > best[0].length: best = (edge, w, y)
        if best is None or best[0].length < 18: continue
        edge, w, y = best; shapely.prepare(w); lines = []
        for p in sorted((q for q in shapely.get_parts(edge.simplify(1.5)) if q.geom_type == 'LineString' and q.length > 12), key=lambda q: -q.length)[:4]:
            c = shapely.get_coordinates(p); m = p.interpolate(.5, normalized=True); q = p.interpolate(min(.5 + 2 / p.length, 1), normalized=True); u = np.array([q.x - m.x, q.y - m.y]); u /= max(np.hypot(*u), 1e-6)
            if not shapely.contains_xy(w, m.x - u[1] * 3, m.y + u[0] * 3): c = c[::-1]
            lines.append([R(v) for v in c.ravel()])
        if not lines: continue
        r = g.representative_point(); big = max(shapely.get_parts(g), key=lambda q: q.area).simplify(1.2)
        out.append(dict(n=n, c=[R(r.x), R(r.y)], a=round(g.area), y=R(y, 2), p=[R(v) for v in shapely.get_coordinates(big.exterior)[:-1].ravel()], s=lines))
    return sorted(out, key=lambda b: -b['a'])

def named(items, things, kind, reach, whole=lambda i: i['c']):
    """give each item the name the city uses for the nearest thing of its kind: [{k, n, x, north}] from things.json"""
    ts = [t for t in things if t[0] == kind]
    for t in ts:
        near = sorted((math.dist(whole(i), t[2]), k) for k, i in enumerate(items) if math.dist(whole(i), t[2]) < reach)
        for d, k in near[:1]:
            if d < items[k].get('_d', 1e9): items[k]['n'] = t[1]; items[k]['_d'] = d
    for i in items: i.pop('_d', None)
    return items


COMMON = {'winery', 'estate', 'cellars', 'golf', 'club', 'farm', 'market', 'marina', 'brewing', 'wine', 'wines', 'family', 'resort', 'arena', 'park', 'vineyard', 'vineyards', 'course', 'country', 'courses', 'company', 'okanagan', 'kelowna'}
flat = lambda t: re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower())
own_words = lambda name: {w for w in map(flat, re.split(r"[^\w']+", name)) if len(w) > 3 and w not in COMMON}
def own_page(name, url):
    """the address, if it looks like the place's own: a word of its name stands in it. Listings give strangers' pages for some."""
    u = url.split('?')[0]; return u if any(w in flat(u) for w in own_words(name)) or len(flat(name)) > 6 and flat(name) in flat(u) else ''

def spots(rows, golf, inside):
    """[[kind, name, x, n, address]] of the wineries, breweries, markets and so on; a golf course gives its name and address to the course drawn there"""
    out = []
    for x, y, k, n, u in rows:
        if not inside(x, y) or re.search(r'\b(Tours?|Trail|Central)\b', n): continue
        u = own_page(n, u)
        if k == 'golf_course':
            near = min(golf, key=lambda c: math.dist(c['c'], (x, y)), default=None)
            if near and near['n'] and own_words(near['n']) & own_words(n) and u and not near.get('u'): near['u'] = u
            if near and not near['n'] and math.dist(near['c'], (x, y)) < 700: near['n'] = n; near['u'] = u
        else: out.append([k, n, round(x), round(y), u])
    return out

