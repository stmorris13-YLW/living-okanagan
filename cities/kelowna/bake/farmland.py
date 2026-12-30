"""The Agricultural Land Reserve as a layer of lines (web/src/live/overlays.ts), from the Province. Run by hand, about once a year:

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/farmland.py [--fresh]

It writes cities/kelowna/static/city/o/farmland.json and its line in meta.json, and leaves the other overlays there alone. Areas that touch are one. What lies on a First Nations reserve is left out, and no line is drawn along the border
of a reserve: there the outline is open. Run listed.py first: it fetches the outlines of the reserves."""
import datetime, hashlib, json, os, sys, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
WFS, TYPE, WITHIN = 'https://openmaps.gov.bc.ca/geo/pub/wfs?', 'pub:WHSE_LEGAL_ADMIN_BOUNDARIES.OATS_ALR_POLYS', 20
CLEAR, SHORT = 60, 150       # metres: how far a line stays off a reserve, as the ground round Vernon does, and the shortest piece worth drawing. The two outlines are not from one survey and differ by tens of metres
INFO = dict(id='farmland', name='Farmland kept for farming', color='#c9b23f', group='Nature')

def outline(areas, reserves, box):
    """the outer lines of these areas inside the box, open where a reserve is, none of their corners moved more than WITHIN metres"""
    import shapely
    land = shapely.union_all([g.buffer(0) for g in areas]); g = shapely.line_merge(shapely.intersection(shapely.boundary(land), box))
    near = shapely.buffer(reserves, CLEAR); lines = [shapely.simplify(p, WITHIN) for p in shapely.get_parts(g)]      # simplified first: a line that is simplified after the cut can move back over the border
    return [q for p in lines for q in ([p] if not p.intersects(near) else shapely.get_parts(shapely.line_merge(shapely.difference(p, near)))) if q.length > (2 * WITHIN if not p.intersects(near) else SHORT)]

def main(fresh=False):
    import shapely
    from geo import CITY, CITY_DIR, ROOT, to_local
    B = CITY['bounds']
    G = os.path.join(ROOT, '.geo', 'kelowna'); f = os.path.join(G, 'misc', 'farmland.json'); local = lambda q: to_local(shapely.from_geojson(json.dumps(q['geometry'])))
    if fresh or not os.path.exists(f):
        q = urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', typeName=TYPE, outputFormat='application/json', srsName='EPSG:4326', CQL_FILTER=f"BBOX(GEOMETRY,{B['west']},{B['south']},{B['east']},{B['north']},'EPSG:4326')"))
        d = json.load(urllib.request.urlopen(urllib.request.Request(WFS + q, headers={'User-Agent': 'open-data-client/1.0'}), timeout=120)); assert d['numberMatched'] == len(d['features']), 'not all of it came'; os.makedirs(os.path.dirname(f), exist_ok=True); json.dump(d, open(f, 'w'))
    areas = [local(q) for q in json.load(open(f))['features']]; reserves = shapely.union_all([local(q).buffer(0) for q in json.load(open(os.path.join(G, 'listed', 'reserves.json'), encoding='utf8'))['features'] if q['geometry']])
    box = to_local(shapely.box(B['west'], B['south'], B['east'], B['north'])); lines = outline(areas, reserves, box); assert all(q.distance(reserves) > CLEAR - 1 for q in lines), 'a line comes near a reserve'; day = datetime.date.fromtimestamp(os.path.getmtime(f))
    O = os.path.join(CITY_DIR, 'static', 'city', 'o'); open(os.path.join(O, 'farmland.json'), 'w').write(json.dumps({'lines': [[round(v) for p in q.coords for v in p] for q in lines]}, separators=(',', ':')) + '\n')
    note = f"the Agricultural Land Reserve, as read on {day.day} {day:%B %Y}: where farming is protected, not that anything is farmed. Not drawn on First Nations reserves"
    m = json.load(open(os.path.join(O, 'meta.json'), encoding='utf8')); m['overlays'] = [o for o in m['overlays'] if o['id'] != INFO['id']] + [{**INFO, 'note': note}]
    h = hashlib.sha256(); [h.update(open(os.path.join(O, o['id'] + '.json'), 'rb').read()) for o in m['overlays']]; m['v'] = h.hexdigest()[:10]; json.dump(m, open(os.path.join(O, 'meta.json'), 'w', encoding='utf8'), indent=1, ensure_ascii=False); open(os.path.join(O, 'meta.json'), 'a').write('\n')
    print(len(areas), 'areas,', len(lines), 'lines,', sum(len(q.coords) for q in lines), 'corners'); return lines

if __name__ == '__main__': main('--fresh' in sys.argv)
