"""What each tree of the City of Kelowna's inventory is, for the card that a press on it opens: writes cities/kelowna/static/city/trees/, one file for every square of
4 km that has trees, and kinds.json, the names they share.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/treelist.py [--fresh]     about a minute the first time

The page draws trees in bulk and does not know which is which; the place is the key. So the places and heights here are those that trees.py gives the bake, and a tree that the installed map does not draw
is left out here: one that trees.py leaves out, and one that the bake did, for it stood in the water, inside a building or in a landmark's model. Install the released map first (tools/get-city.sh). The City gives a trunk's width, a kind and for some trees the day of the record; no height, no age, no health. "spp." says that the species is not known. Trees on
reserve land are left out (docs/PRODUCT-BACKLOG.md, PD-13): run listed.py first, which fetches the outlines."""
import collections, datetime, json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
SIDE, UNIT = 4000, 10          # metres of a square, steps in a metre
FIELDS = ['OBJECTID', 'Genus', 'Species', 'CultivarOrVariety', 'CommonName', 'TreeType', 'dbh_cm', 'InventoryDate']
NEAR = 0.15                    # metres: as far as a drawn tree may stand from its place on the list; a tile keeps places to a sixteenth of a metre
STOUT = 150                    # cm: a trunk recorded as wider is more likely a slip of the pen; its width is not told

words = lambda s: ' '.join((s or '').split())
def kind(p):
    """(common name, name in Latin, variety): as the City has them, with "spp." for what it is, not known"""
    g, s, c = words(p.get('Genus')), words(p.get('Species')), words(p.get('CultivarOrVariety')); s = '' if re.match(r'sp(p|\.|$)', s, re.I) else s
    n = words(p.get('CommonName')) or g; return n[:1].upper() + n[1:], (f'{g} {s}' if g and s else g), c.strip("'\"")

def year(p): v = p.get('InventoryDate'); return datetime.datetime.fromtimestamp(v / 1000, datetime.timezone.utc).year if v else 0
def steps(v): return [b - a for a, b in zip([0, *v], v)]

def squares(trees):
    """{(column, row): [tree]} by the square each stands in; a tree is (x, n, height, kind, trunk, year)"""
    out = collections.defaultdict(list)
    for t in trees: out[tuple(math.floor(round(v * UNIT) / UNIT / SIDE) for v in t[:2])].append(t)
    return {k: sorted(v, key=lambda t: (t[0] // 250, t[1], t[0])) for k, v in sorted(out.items())}

def drawn(at):
    """which of these places, in local metres, have a tree on the installed map"""
    import numpy as np
    from scipy.spatial import cKDTree
    sys.path.append(os.path.join(HERE, '..', 'audit')); from measure import TILE, tile
    at = np.asarray(at, float).reshape(-1, 2); near = {(c + i, r + j) for c, r in {tuple(q) for q in np.floor(at / TILE).astype(int).tolist()} for i in (-1, 0, 1) for j in (-1, 0, 1)}
    there = [np.column_stack([t[:, 0] / 16 + (c + .5) * TILE, (r + .5) * TILE - t[:, 2] / 16]) for c, r in sorted(near) for t in tile('t', c, r, {'t'}).values()]
    assert there, 'no tree on the installed map: run tools/get-city.sh first'
    return cKDTree(np.concatenate(there)).query(at, distance_upper_bound=NEAR)[0] <= NEAR

def main(fresh=False):
    import shapely, terrain, trees
    from geo import CITY_DIR, ROOT, to_local
    from opendata import layer
    G = os.path.join(ROOT, '.geo', 'kelowna'); path = os.path.join(G, 'misc', 'treelist.json'); reserves = os.path.join(G, 'listed', 'reserves.json'); assert os.path.exists(reserves), 'run listed.py first: it fetches the outlines of the reserves'
    if fresh and os.path.exists(path): os.remove(path)
    rows = [r for r in layer(G, 'treelist', 'OpenData_Environment/MapServer/17', FIELDS) if r[2].get('TreeType') != 'No Tree']; read = datetime.date.fromtimestamp(os.path.getmtime(path)).isoformat()
    land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(f['geometry']))).buffer(0) for f in json.load(open(reserves, encoding='utf8'))['features'] if f['geometry']]); shapely.prepare(land)
    said = [trees.group(' '.join(str(p.get(k) or '') for k in ('Genus', 'Species', 'CultivarOrVariety', 'CommonName'))) for *_, p in rows]; first = [trees.height(p.get('dbh_cm'), g) for (*_, p), g in zip(rows, said)]
    then = terrain.standing(G, [r[0] for r in rows], [r[1] for r in rows]); grown = trees.GROWTH * max(0, int(json.load(open(os.path.join(ROOT, 'web', 'public', 'city', 'meta.json'), encoding='utf8'))['built'][:4]) - terrain.FLOWN)      # to the year of the map, as it drew them
    tall = [h if s != s else max(2.0, min(h, (s if s > 1 else 1.5) + grown)) for h, s in zip(first, then)]     # as trees.TREES has it: the crown that is pressed is the crown that is drawn
    at = [to_local(shapely.points(r[0], r[1])) for r in rows]; own = [bool(land.intersects(q)) for q in at]; gone = ~drawn([(q.x, q.y) for q in at]); off = [o or bool(g) for o, g in zip(own, gone)]; kinds = collections.Counter(kind(p) for (*_, p), o in zip(rows, off) if not o); names = [k for k, _ in kinds.most_common()]; ix = {k: i for i, k in enumerate(names)}
    all_ = [(q.x, q.y, h, ix[kind(p)], round(p.get('dbh_cm') or 0) if (p.get('dbh_cm') or 0) < STOUT else 0, year(p)) for (*_, p), q, h, o in zip(rows, at, tall, off) if not o]
    d = os.path.join(CITY_DIR, 'static', 'city', 'trees'); os.makedirs(d, exist_ok=True); [os.remove(os.path.join(d, f)) for f in os.listdir(d) if f.endswith('.json')]
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False); sq = squares(all_)
    for (c, r), l in sq.items():
        l = [(round(t[0] * UNIT), round(t[1] * UNIT), round(t[2] * 10), t[3], t[4], t[5] and t[5] - 2000) for t in l]
        with open(os.path.join(d, f'{c}_{r}.json'), 'w', encoding='utf8') as o: o.write('{' + ',\n'.join(f'"{k}":{row(v)}' for k, v in zip('xnhkdy', [steps([t[0] for t in l]), steps([t[1] for t in l]), *([t[i] for t in l] for i in (2, 3, 4, 5))])) + '}\n')
    with open(os.path.join(d, 'kinds.json'), 'w', encoding='utf8') as o: o.write('{"note":"made by cities/kelowna/bake/treelist.py",\n"read":' + row(read) + f',\n"side":{SIDE},\n"trees":{len(all_)},\n"squares":' + row([f'{c}_{r}' for c, r in sq]) + ',\n"kinds":[\n' + ',\n'.join(row(k) for k in names) + ']}\n')
    print(len(all_), 'trees in', len(sq), 'squares;', len(names), 'kinds;', sum(own), 'on reserve land and', int(gone.sum()), 'that the map does not draw left out;', sum(1 for t in all_ if not t[4]), 'without a trunk;', sum(1 for t in all_ if not t[5]), 'without a year;', sum(1 for s in then if s != s), 'not surveyed'); return all_

if __name__ == '__main__': main('--fresh' in sys.argv)
