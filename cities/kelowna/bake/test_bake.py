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

def test_places_fall_in_their_own_area():
    from geo import to_local
    H = {f['properties']['name']: to_local(shapely.geometry.shape(f['geometry'])) for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features']}
    # x, z of places on both shores (z runs south)
    for name, x, z in [('Glenrosa', -11919, 5383), ('Kettle Valley', -1472, 10392), ('Black Mountain', 10209, 1849), ('UBC Okanagan', 7005, -6115), ('Airport', 8387, -7585), ('Downtown', 43, -80), ('Westbank Centre', -9514, 6258), ('Lakeview Heights', -3950, 3008), ('Shannon Lake', -8186, 3655)]:
        d = H[name].distance(shapely.Point(x, -z)); assert d < 450, (name, d)
    names = list(H)
    for i, a in enumerate(names):
        for b in names[i + 1:]: assert H[a].buffer(0).intersection(H[b].buffer(0)).area < 20000, (a, b)
    bake = json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8'))
    assert set(bake['dense']) | set(bake['lit']) <= set(H), 'bake.json names an area that is not drawn'

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
