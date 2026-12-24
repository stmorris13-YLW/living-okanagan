"""Tests for what Kelowna adds to the bake. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_bake.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
import areas as A, lamps, opendata, solids as S, trees as T

def test_species_groups():
    g = T.group
    assert [g('Gleditsia triacanthos inermis Thornless honeylocust'), g('Betula papyrifera')] == [S.TREE['airy']] * 2
    assert [g('Pinus ponderosa'), g('Pinus nigra Austrian pine')] == [S.TREE['pine']] * 2
    assert [g('Pseudotsuga menziesii'), g('Picea pungens')] == [S.TREE['spruce']] * 2
    assert g('Quercus rubra') == S.TREE['oak'] and g('Malus spp') == S.TREE['flowering'] and g('Pyrus calleryana Chanticleer') == S.TREE['columnar']
    assert g('Acer platanoides columnar') == S.TREE['columnar'] and g('Acer platanoides') == g('') == g(None) == S.TREE['broad']

def test_height_from_trunk():
    assert T.height(None, S.TREE['broad']) == 2.0 and 11 < T.height(17, S.TREE['broad']) < 14 and T.height(90, S.TREE['flowering']) <= 9

def test_layer_reads_every_page():
    import tempfile
    rows = [{'geometry': {'type': 'Point', 'coordinates': [-119.4, 49.9]}, 'properties': {'OBJECTID': i, 'HeadType': 'Bollard' if i == 0 else 'Cobra'}} for i in range(4100)]
    def fake(_l, q):
        if 'returnCountOnly' in q: return {'count': len(rows)}
        at = int(q.split('resultOffset=')[1].split('&')[0]); return {'features': rows[at:at + opendata.PAGE]}
    real, opendata.get = opendata.get, fake
    try:
        with tempfile.TemporaryDirectory() as d: assert len(lamps.LAMPS(d)) == 4099 and len(lamps.LAMPS(d)) == 4099
        rows_kept = rows[:]; opendata.get = lambda l, q: {'count': 4100} if 'returnCountOnly' in q else {'features': rows_kept[:10]}
        with tempfile.TemporaryDirectory() as d:
            try: lamps.LAMPS(d); raise SystemExit('a short answer was accepted')
            except RuntimeError: assert not os.listdir(os.path.join(d, 'misc')) if os.path.isdir(os.path.join(d, 'misc')) else True
    finally: opendata.get = real

def test_nearest_and_built():
    assert list(A.nearest(np.array([[0, 0], [1000, 0]]), np.array([[10, 0], [900, 5], [9000, 0]]))) == [0, 1, -1]
    street = [(x, y) for x in range(0, 600, 30) for y in (0, 40)]; g = A.built(street + [(9000, 9000)])
    assert g.contains(shapely.Point(300, 20)) and not g.intersects(shapely.Point(9000, 9000).buffer(50))

def test_no_name_crosses_a_lake():
    lake = shapely.box(1000, -6000, 2000, 6000); points = np.array([[500, 0], [2600, 3000]]); homes = np.array([[400, 0], [2100, 0], [2100, -5900], [2300, 2900]])
    assert list(A.nearest(points, homes)) == [0, 0, -1, 1]          # straight across the water, the second home is nearest the first point
    assert list(A.by_land(points, homes, lake)) == [0, 1, -1, 1]
    bay = shapely.box(1000, -400, 1300, 200); assert list(A.by_land(np.array([[900, 0]]), np.array([[1400, 0]]), bay)) == [0]   # round a bay is still the same shore

def test_places_fall_in_their_own_area():
    from geo import to_local
    H = {f['properties']['name']: to_local(shapely.geometry.shape(f['geometry'])) for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features']}
    # x, z of places on both shores (z runs south)
    for name, x, z in [('Glenrosa', -11919, 5383), ('Kettle Valley', -1472, 10392), ('Black Mountain', 10209, 1849), ('UBC Okanagan', 7005, -6115), ('Kelowna Airport', 8387, -7585), ('Downtown Kelowna', 43, -80), ('Westbank Centre', -9514, 6258), ('Lakeview Heights', -3950, 3008), ('Shannon Lake', -8186, 3655)]:
        d = H[name].distance(shapely.Point(x, -z)); assert d < 450, (name, d)
    # McKinley Landing is in Kelowna, on the east shore: its name once stood on the west one, over the houses of Traders Cove
    label = H['McKinley Landing'].representative_point(); assert label.x > 2200 and H['McKinley Landing'].bounds[0] > 2000, label
    # and at the landing itself, not at McKinley Beach to the north; Lumby's stood 2.5 km outside the village
    at = {f['properties']['name']: to_local(shapely.Point(f['properties']['at'])) for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features'] if 'at' in f['properties']}
    for name, x, z in [('McKinley Landing', 2606, -8255), ('McKinley Beach', 3700, -11080), ('Lumby', 38415, -40446), ('West Bench', -9587, 43421), ('Killiney Beach', -96, -33437), ('Benvoulin', 3231, 2424)]:
        assert at[name].distance(shapely.Point(x, -z)) < 500, (name, at[name])
    names = list(H)
    for i, a in enumerate(names):
        for b in names[i + 1:]: assert H[a].buffer(0).intersection(H[b].buffer(0)).area < 20000, (a, b)
    bake = json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8'))
    assert set(bake['dense']) | set(bake['lit']) | set(bake['detail']) | set(bake['roofs']) <= set(H), 'bake.json names an area that is not drawn'

def test_landmarks_stand_where_they_say():
    import landmarks as L
    city = json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8')); c = city['center']; at = {m['name']: m for m in L.MODELS}
    assert len(at) == len(L.MODELS) and {'The Sails', 'Ogopogo', 'Bear', 'Stuart Park Ice Rink'} <= set(at)
    for m in L.MODELS:
        x, n = (m['lon'] - c['lon']) * 71863.334, (m['lat'] - c['lat']) * 111226.887; P = m['pieces'](x, n, 100.0); assert P, m['name']
        for V, t, _, tint in P: V = np.asarray(V); assert np.isfinite(V).all() and np.asarray(t).max() < len(V) and 0 <= tint < 256, m['name']
        V = np.vstack([np.asarray(p[0]) for p in P]); assert V[:, 2].min() > 90 and 101 < V[:, 2].max() < 220, (m['name'], V[:, 2].min(), V[:, 2].max())
    tops = lambda n: max(np.asarray(p[0])[:, 2].max() for p in at[n]['pieces'](0.0, 0.0, 0.0)); assert 11 < tops('The Sails') < 14 and 9 < tops('W.A.C. Bennett Clock Tower') < 13

def test_zoning_to_use():
    import buildings as B
    assert [B.use(z) for z in ('RU1', 'MF1', 'MF3', 'UC1', 'P1', None)] == ['house', 'house', 'flats', 'shop', 'hall', 'mixed']

def test_a_number_shared_by_records_is_asked_for_once():
    import io, json as j, tempfile, urllib.parse as up
    rec = [{'geometry': {'type': 'Point', 'coordinates': [-119.49, 49.86]}, 'properties': {'OBJECTID': k // 3, 'TYPE_CODE': str(k)}} for k in range(900)]; asked = []
    def answer(req, timeout):
        ids = [int(v) for v in up.parse_qs(req.data.decode())['objectIds'][0].split(',')]; asked.extend(ids); return io.StringIO(j.dumps({'features': [r for r in rec if r['properties']['OBJECTID'] in ids]}))
    real = opendata.get, opendata.urllib.request.urlopen; opendata.get = lambda l, q: {'objectIds': [r['properties']['OBJECTID'] for r in rec]}; opendata.urllib.request.urlopen = answer
    try:
        with tempfile.TemporaryDirectory() as d: got = opendata.shapes(d, 'x', 'L', ['TYPE_CODE'], (-120, 49, -119, 50))
    finally: opendata.get, opendata.urllib.request.urlopen = real
    assert len(got) == 900 and len({p['TYPE_CODE'] for _, p in got}) == 900 and len(asked) == len(set(asked)) == 300

def test_trees_in_yards_and_not_wires():
    import roofs
    def top(x, n): return np.maximum(np.maximum(7.0 - .35 * np.hypot(x - 30.3, n - 30.4) ** 2, 7.0 - .35 * np.hypot(x - 70, n - 30) ** 2), np.where(np.abs(n - 60) < .6, 9.0, 0.0)).clip(0)
    got = roofs.yard_trees(shapely.box(0, 0, 100, 100), top, lambda x, n: np.zeros(np.shape(x)), [shapely.box(80, 80, 90, 90)], np.array([[70.5, 30.5]]))
    assert len(got) == 1 and abs(got[0][0] - 30) < 1.5 and abs(got[0][1] - 30) < 1.5 and 6 < got[0][2] <= 7, got      # one is the City's already, and the wire is none

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
