"""The trails that the Regional District of Central Okanagan lists in its parks, for the walking trails of the map: writes cities/kelowna/trails.json, which `outdoors.py --listed` puts in.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/district.py [--cached]     then tools/bake/outdoors.py --listed

A trail the map has already gets the district's length, difficulty and marks (SAME, matched by hand and tested on the ground, both ways: the map's "Ridge Trail" has a piece 7.5 km from the district's, so it gets nothing). One it has not, and that nobody else's name lies on, is put in with the
district's own line. Left out: what is closed, on reserve land or named in nsyilxcən (docs/PRODUCT-BACKLOG.md, PD-13), service roads, and what is shorter than 400 m. Read it again in spring: trails close and open."""
import collections, datetime, json, os, re, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
URL = 'https://www.rdcogis.com/arcgis/rest/services/DataDownload/RDCO_Parks_Data_Download/MapServer/15'
FROM = ['Regional District of Central Okanagan, its designated trails', URL]
SAME = {   # the map's name: the names of the district's pieces, and its park
    'Ephemeral Pond': (['Ephemeral Pond Trail'], 'Black Mountain'), 'Coyote Trail': (['Coyote Trail'], 'Black Mountain'), 'Hoodoo Trail': (['Hoodoo Trail'], 'Black Mountain'), 'Grasslands Trail': (['Grassland Trail'], 'Black Mountain'),
    'Flume Trail': (['Flume Trail'], 'Black Mountain'), 'Mountain Goat': (['Mountain Goat Trail'], 'Goats Peak'), 'Sutherland Hills Loop': (['Sutherland Hills Trail'], 'Mission Creek'),
    'Trepanier Creek Greenway': (['Trepanier Creek Greenway'], 'Trepanier Creek Greenway'),
    'Mission Creek Greenway': (['Mission Creek Greenway - Gerstmar to Hollywood', 'Mission Creek Greenway - Lakeshore to Creekside', 'Mission Creek Greenway - Hollywood to Hydraulic Cr'], 'Mission Creek Greenway'),
}
PARK = {"John's FNC": 'Johns Family Nature Conservancy'}
NOT = re.compile('Service Road|Fire Access|Connection|Tenured'); THEIRS = re.compile('[‘’ə]'); LEAST = 400

def pieces(d, cached):
    f = os.path.join(d, 'rdco-trails.json')
    if not cached or not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(URL + '/query?where=1%3D1&outFields=*&outSR=4326&f=geojson', headers={'User-Agent': 'open-data-client/1.0'}), timeout=60) as r: b = r.read()
        assert len(json.loads(b)['features']) > 100; os.makedirs(d, exist_ok=True); open(f, 'wb').write(b)
    return json.load(open(f, encoding='utf8'))['features'], datetime.date.fromtimestamp(os.path.getmtime(f)).isoformat()

def length(l):
    """the length of a trail in pieces [(stated, measured)]: some pieces state their own, others that of the whole, each time again, so it is the sum of all or of those that differ, whichever is nearer to
    the line on the ground. None where a piece states none, or where it is more than a tenth off"""
    s = [a for a, _ in l]; m = sum(b for _, b in l)
    if not all(s): return None
    v = min(sum(s), sum(set(s)), key=lambda v: abs(v - m)); return round(v) if abs(v - m) < .1 * m else None

def main(cached=False):
    import shapely, outdoors
    from geo import CITY_DIR, ROOT, to_local
    d = os.path.join(ROOT, '.geo', 'kelowna', 'listed'); F, day = pieces(d, cached); local = lambda f: to_local(shapely.from_geojson(json.dumps(f['geometry'])))
    land = shapely.union_all([local(f).buffer(0) for f in json.load(open(os.path.join(d, 'reserves.json'), encoding='utf8'))['features'] if f['geometry']]); shapely.prepare(land)
    have = [t for t in json.load(open(os.path.join(CITY_DIR, 'static', 'city', 'outdoors.json'), encoding='utf8'))['trails'] if 's' not in t]; import numpy as np
    line = lambda t: shapely.MultiLineString([np.cumsum(np.array(q).reshape(-1, 2), 0) * 2 for q in t["p"] if len(q) > 3]); ours = {t['n']: line(t) for t in have}; near = shapely.union_all(list(ours.values())).buffer(20)
    by = collections.defaultdict(list)
    for f in F: q = f['properties']; by[(q['DesignatedTrailName'] or '').strip(), (q['Park_Name'] or '').split(' / ')[0]].append((q, local(f)))
    def facts(l, park):
        one = lambda k: next(iter(v)) if len(v := {str(q[k] or '').strip().lower() for q, _ in l}) == 1 else ''; level = one('DesignatedTrailDifficulty'); mark = one('DesignatedTrailMarkerColour')
        m = length([(q['DesignatedTrailLength'], g.length) for q, g in l]); return {k: v for k, v in dict(o='rdco-trails', l=m, w=park if 'Greenway' in park or 'Trail' in park else f'{PARK.get(park, park)} Regional Park', d=level if level in ('very easy', 'easy', 'moderate', 'difficult') else '', c='' if mark == 'none' else mark).items() if v}
    out, left = [], []
    for n, (names, park) in SAME.items():
        l = [q for m in names for q in by[m, park]]; assert l and n in ours, n; g = shapely.union_all([x for _, x in l]); assert g.intersection(ours[n].buffer(25)).length > .9 * g.length, f'{n}: not on the same ground'
        far = [round(p.distance(g)) for p in shapely.get_parts(ours[n]) if p.distance(g) > 500]; assert not far, f'{n}: a piece of ours lies {far} m from it, and is another trail'
        if all(q['Admin_TrailStatus'] == 'Open' for q, _ in l): out.append(dict(n=n, **facts(l, park)))
        else: left.append((n, 'closed'))
    done = {(m, p) for names, p in SAME.values() for m in names}; called = collections.Counter(n for n, _ in by)
    for (n, park), l in sorted(by.items()):
        if (n, park) in done or not n: continue
        g = shapely.line_merge(shapely.union_all([x for _, x in l])); m = g.length
        why = 'closed' if any(q['Admin_TrailStatus'] != 'Open' or q['Status'] != 'Active' for q, _ in l) else 'named in nsyilxcən' if THEIRS.search(n) else 'not for a list of trails' if NOT.search(n) else 'on reserve land' if land.intersects(g) else 'short' if m < LEAST else f'{g.intersection(near).length / m:.0%} of it has another name' if g.intersection(near).length > .3 * m else ''
        if why: left.append((n, park, why)); continue
        P = [outdoors.pack(p.simplify(4)) for p in sorted(shapely.get_parts(g), key=lambda p: -p.length) if p.length > 25]
        # the owner's name, with the park where the map has another trail of that name
        out.append(dict(n=f'{n}, {park}' if n in ours or called[n] > 1 else n, m=round(m), k='path', s='rdco-trails', p=P, **facts(l, park)))
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    with open(os.path.join(CITY_DIR, 'trails.json'), 'w', encoding='utf8') as o: o.write('{"note":"made by cities/kelowna/bake/district.py",\n"from":' + row({'rdco-trails': [*FROM, day]}) + ',\n"trails":[\n' + ',\n'.join(map(row, out)) + ']}\n')
    print(len(out), 'trails,', sum('p' in t for t in out), 'of them new,', round(sum(t.get('m', 0) for t in out) / 1000, 1), 'km'); return out, left

if __name__ == '__main__':
    out, left = main('--cached' in sys.argv)
    for t in out: print({k: v for k, v in t.items() if k != 'p'})
    for l in left: print('left', l)
