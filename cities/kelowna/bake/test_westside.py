"""Tests for westside.py. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_westside.py"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
import kit, landmarks, westside as W
from geo import city_files, fwd
OURS = {m['name']: (m, *(float(v) for v in fwd(m['lon'], m['lat']))) for m in landmarks.MODELS if m['name'] in {q['name'] for q in W.models(kit.Kit, kit._m)}}
def made(name, g=342.0, lie=None): m, x, n = OURS[name]; return [(np.asarray(v), np.asarray(t), c) for v, t, _, c in (m['pieces'](x, n, g, lie) if lie else m['pieces'](x, n, g))]
def along(name, at, deg, g=342.0): v = np.vstack([v for v, _, _ in made(name, g)]) - (*at, g); a = math.radians(deg); return v[:, 0] * math.cos(a) + v[:, 1] * math.sin(a), -v[:, 0] * math.sin(a) + v[:, 1] * math.cos(a), v[:, 2]

def test_each_stands_where_its_card_is():
    marks = {q['name']: q for q in city_files(os.path.join(HERE, '..'))['landmarks']}; assert len(OURS) == 5
    for k in OURS:      # the same name, or a tap on the model opens a plain building's card
        _, x, n = OURS[k]; q = marks[k]; assert np.hypot(x - q['at'][0], n - q['at'][1]) < 2, k; assert 'our own reading' in q['about'] and q['shape'] == 'representative', k

def test_shapes_are_sound():
    for k in OURS:
        for v, t, _ in made(k): assert np.isfinite(v).all() and t.min() >= 0 and t.max() < len(v) and len(t) % 3 == 0, k

def test_they_have_the_surveyed_sizes():
    u, w, z = along('M.V. Pendozi', W.FERRY, W.HEAD); assert abs(np.ptp(u) - 40.4) < .8 and abs(np.ptp(w) - 11.3) < .6 and abs(z.max() - 10.2) < .1
    u, w, z = along('CNR Wharf', W.PIER, W.RUN); wood = [v for v, _, c in made('CNR Wharf') if np.ptp(v[:, 2]) < .4 and np.ptp(np.hypot(v[:, 0], v[:, 1])) > 5]; assert abs(np.ptp(u) - 41) < .1 and wood and abs(z.max() - 8) < .3
    _, _, z = along('Mission Hill Family Estate Winery', W.BELL, 27, 440.0); assert abs(z.max() - 32) < .1
    _, _, z = along('Telemark', W.CHALET, W.LIE, 1003.0); assert 8.3 < z.max() < 9.4

def test_the_two_on_the_water_stand_on_the_lake_whatever_the_ground():
    for k in ('M.V. Pendozi', 'CNR Wharf'): assert np.allclose(made(k, 340)[0][0], made(k, 351)[0][0]), k

def test_the_playground_is_level_and_keeps_to_its_circle():
    u, w, z = along("Julia's Junction", W.PLAY, 0); assert np.hypot(u, w).max() < W.ROUND + .4 and z.max() < 2.7
    ground = [v for v, _, _ in made("Julia's Junction")][:4]; assert all(v[:, 2].max() - 342 < .15 for v in ground)      # no step up to anything
    _, x, n = OURS["Julia's Junction"]; slope = lambda a, b: 500 + (np.asarray(a) - x) * .05; soft = [v for v, _, _ in made("Julia's Junction", 500.0, slope)][:4]
    assert min(v[:, 2].max() for v in soft) > 500 + W.ROUND * .05 and soft[0][:, 2].min() < 500 - W.ROUND * .05      # over the lawn on the high side, and down to it on the low one

def test_the_openings_at_telemark_hold_what_stands_there():
    a, b, c = (shapely.Polygon(p).buffer(0) for p in W.OPEN); assert all(1e4 < q.area < 2.4e4 for q in (a, b, c)); assert a.distance(shapely.Point(W.CHALET)) < 20

def test_a_building_is_a_shop_only_where_something_says_so():
    assert W.use(None, None, 110, set()) == 'farm' and W.use(None, None, 110, {'commercial'}) == 'shop' and W.use('retail', 'commercial', 900, set()) == 'shop'
    assert W.use(None, None, 5000, {'vineyard'}) == 'farm' and W.use('house', 'residential', 200, {'commercial'}) == 'house' and W.use(None, 'religious', 400, {'commercial'}) == 'hall' and W.use(None, None, 900, {'residential'}) == 'flats'

def test_a_roof_is_measured_and_a_tree_over_it_is_not():
    a = np.full((10, 10), 400.0); b = a + 4; inside = np.ones((10, 10), bool); assert W.roof(a, b, inside) == 4; b[0, :] += 12; b[1, 0] += 12; assert W.roof(a, b, inside) == 6.4
    assert W.roof(a, a + .3, inside) is None and W.roof(a, b, np.zeros((10, 10), bool)) is None      # nothing stood there in 2018, or too little to tell

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
