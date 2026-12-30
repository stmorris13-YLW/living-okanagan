"""Farm gates and fruit stands of Kelowna, from the City's business licences of the kind "Farm Retail", and the usual seasons of fruit from the Province's table of 2015. Writes cities/kelowna/static/city/farms.json.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/farms.py [--fresh]

Which licences become marks was decided by reading them, in cities/kelowna/farms.json (docs/FARMLAND-ASSESSMENT.md): a stand, a shop or a farm gate for the public, never under a person's name. A licence that nobody has read yet
is counted here and not shown. Licence numbers are not kept. Penticton, Summerland and Naramata have no row in the Province's table, so their markets are told no season. Run listed.py first: it fetches the outlines of the reserves."""
import datetime, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
LAYER, KIND = 'OpenData_Planning_and_other/MapServer/5', '%Farm Retail%'
ALL = ['Cherries', 'Apricots', 'Peaches', 'Pears', 'Apples']

def address(a):
    """"3652 EAST KELOWNA RD" -> "3652 East Kelowna Rd": McCulloch keeps its second capital, and K.L.O. its points"""
    return ' '.join('Mc' + w[2:].capitalize() if w.startswith('MC') and len(w) > 4 else w if '.' in w or w[0].isdigit() else w.capitalize() for w in a.split())

def fruit(name, kind, sells):
    """the fruits it names, or 1 for all that grow here where it is a stand or an orchard that names none, or 0"""
    said = [q for q in ALL if q.lower() in sells.lower()]
    return said or int(bool(re.search('fruit|orchard|farm gate', f'{name} {kind} {sells}', re.I)))

def main(fresh=False):
    import shapely, urllib.parse, urllib.request
    from geo import CITY_DIR, ROOT, to_local
    from opendata import BASE
    G = os.path.join(ROOT, '.geo', 'kelowna'); f = os.path.join(G, 'misc', 'farms.json'); reserves = os.path.join(G, 'listed', 'reserves.json'); own = json.load(open(os.path.join(CITY_DIR, 'farms.json'), encoding='utf8'))
    if fresh or not os.path.exists(f):
        q = urllib.parse.urlencode(dict(where=f"TYPE_DESCRIPTION LIKE '{KIND}'", outFields='NAME,LICENSE_LOCATION', outSR=4326, f='geojson')); d = json.load(urllib.request.urlopen(f'{BASE}/{LAYER}/query?{q}', timeout=60)); assert 'error' not in d and len(d['features']) > 30, d.get('error')
        os.makedirs(os.path.dirname(f), exist_ok=True); json.dump(d, open(f, 'w'))
    rows = json.load(open(f))['features']; read = datetime.date.fromtimestamp(os.path.getmtime(f)).isoformat(); land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(q['geometry']))).buffer(0) for q in json.load(open(reserves, encoding='utf8'))['features'] if q['geometry']]); shapely.prepare(land)
    out, new = [], 0
    for begins, name, sells, kind, *when in own['take']:
        r = next((r for r in rows if r['properties']['NAME'].startswith(begins) and r['geometry']), None)
        if not r: print('no licence any more:', name); continue
        p = to_local(shapely.from_geojson(json.dumps(r['geometry']))).representative_point()
        if land.intersects(p): print('on a reserve, left out:', name); continue
        out.append([name, kind, round(p.x), round(p.y), address(r['properties']['LICENSE_LOCATION']) + ', Kelowna', sells, when[0] if when else '', fruit(name, kind, sells)])
    known = [q[0] for q in own['take'] + own['leave']]; new = sum(1 for r in rows if not any(r['properties']['NAME'].startswith(k) for k in known))
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False); s = own['seasons']
    with open(os.path.join(CITY_DIR, 'static', 'city', 'farms.json'), 'w', encoding='utf8') as o: o.write('{"note":"made by cities/kelowna/bake/farms.py",\n"read":' + row(read) + ',\n"from":' + row(own['from']) + ',\n"says":' + row(own['says']) + ',\n"farms":[\n' + ',\n'.join(map(row, out)) + '\n],\n"seasons":' + row(s) + '}\n')
    print(len({r['properties']['NAME'] for r in rows}), 'licences,', len(out), 'shown,', new, 'rows neither taken nor left by name (a person\'s name, or not read yet)'); return out

if __name__ == '__main__': main('--fresh' in sys.argv)
