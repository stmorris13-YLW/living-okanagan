"""Tests for roofs.py, on a made-up block. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_roofs.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
from shapely.geometry import LineString, Point, box
import roofs as R, trees
from geo import inv, fwd

X, N = 400.0, -2700.0       # where the block stands, metres from the centre of the map
AREA = box(X - 50, N - 50, X + 250, N + 100)
SHOP, HOUSE, FLATS, NEW = box(X + 10, N + 10, X + 40, N + 30), box(X + 70, N + 10, X + 82, N + 18), box(X + 110, N + 10, X + 150, N + 30), box(X + 170, N + 10, X + 182, N + 20)
LOTS = [box(X + a, N, X + a + 50, N + 50) for a in (0, 50, 100, 150)]
TREES = [(X + 62.3, N + 40.4, 8.0), (X + 175, N + 40, 9.0), (X + 75, N - 12, 7.0)]      # in a garden, on the lot built since, in the street

def world(g): return shapely.transform(g, lambda c: np.column_stack(inv(c[:, 0], c[:, 1])))
def top(x, n):
    x, n = np.asarray(x, float), np.asarray(n, float); z = np.zeros(np.broadcast(x, n).shape)
    for g, h in ((SHOP, 6.0), (FLATS, 13.0)): a, b, c, d = g.bounds; z = np.where((x >= a) & (x <= c) & (n >= b) & (n <= d), h, z)
    a, b, c, d = HOUSE.bounds; z = np.where((x >= a) & (x <= c) & (n >= b) & (n <= d), 5.0 - 2.0 * np.abs(n - (b + d) / 2) / (d - b) * 2, z)
    for a, b, h in TREES: z = np.maximum(z, h - .5 * ((x - a) ** 2 + (n - b) ** 2))
    return 350.0 + np.maximum(z, 0)
def block(trade=(), known=(), new=7.0):
    """what ROOFS makes of the block, with the City's layers and the survey standing in"""
    made = {'outlines': [(g, dict(OutlineTyp='Building', BLDG_HT=h, Bldg_Statu=s)) for g, h, s in ((SHOP, 6.1, 'Active'), (HOUSE, None, 'Active'), (FLATS, 13.2, 'Active'), (NEW, new, 'Active'), (box(X + 60, N + 32, X + 66, N + 36), 3.0, 'Demolished'))],
            'zones': [(LOTS[0], dict(ZONINGCODE='UC5')), (LOTS[1], dict(ZONINGCODE='RU1')), (LOTS[2], dict(ZONINGCODE='UC5')), (LOTS[3], dict(ZONINGCODE='RU1'))], 'lots': [(g, dict(KID=k)) for k, g in enumerate(LOTS)],
            'licences': [(LOTS[k], dict(TYPE_CODE=c)) for k, c in trade], 'ways': [(LineString([(X, N - 8), (X + 200, N - 8)]), dict(FacilityType='Bike Lane')), (LineString([(X, N - 20), (X + 200, N - 20)]), dict(FacilityType='Shared Street'))]}
    real = R.shapes, R.surface, trees.TREES
    R.shapes = lambda geo, name, layer, fields, bb: [(world(g), p) for g, p in made[name.split('_')[-1]]]; R.surface = lambda *a: (top, lambda x, n: np.full(np.shape(x), 350.0))
    far = [(X + 900, N)]; trees.TREES = lambda geo: [(*(float(v) for v in inv(*t)), 6.0, 0) for t in [*far, *known]]
    try: return R.ROOFS('', 'Test', AREA)
    finally: R.shapes, R.surface, trees.TREES = real
def at(d, g): return next(b for b in d['buildings'] if b['foot'].contains(g.centroid))

def test_what_the_bake_is_given():
    d = block(); assert set(d) == {'buildings', 'trees', 'yards', 'paved', 'lanes'} and all(set(b) == {'foot', 'name', 'use', 'shops', 'high', 'parts', 'r'} and 0 <= b['r'] < 1 for b in d['buildings'])
    assert len(d['buildings']) == 4                                                     # the one pulled down is not drawn
    assert len(d['lanes']) == 1 and abs(d['lanes'][0].length - 200) < 1                  # a shared street has no lane painted on it

def test_shapes_come_from_the_survey():
    d = block(); assert [p[0] for p in at(d, SHOP)['parts']] == ['flat'] and abs(at(d, SHOP)['parts'][0][4] - 6) < .3 and at(d, HOUSE)['parts'][0][0] == 'gable'
    assert at(d, NEW)['parts'] is None and at(d, NEW)['high'] == 7.0                       # newer than the survey: the City's outline and height

def test_storeys_stand_in_where_nobody_has_measured():
    real = R.BUILT; made = lambda **b: dict(at=tuple(float(v) for v in inv(X + 176, N + 15)), shops=False, **b)
    try:
        R.BUILT = {'New': made(levels=[(2, None), (4, 2.0)], stacks=[[(6, ([(X + 170, N + 10), (X + 182, N + 10), (X + 182, N + 20), (X + 170, N + 20)], 90, .5))]])}
        assert at(block(), NEW)['parts'] is None                                       # the City has: its height is kept
        p = at(block(new=None), NEW)['parts']; assert [round(q[4], 1) for q in p] == [6.2, 12.4, 18.6] and p[0][1].symmetric_difference(NEW).area < .1 and abs(p[1][1].area - 48) < .1
        assert abs(p[2][1].area - 60) < .5 and p[2][1].bounds[0] > X + 175.9 and all(b[2] < a[4] for a, b in zip(p, p[1:]))      # the eastern half, and no gap between the levels
    finally: R.BUILT = real

def test_the_storeys_given_agree_with_themselves():
    assert abs(R.rise(10, True) - 113 * .3048) < 1                                      # Movala's lower roof, by its drawings (skyscraperpage.com)
    foot = box(-2000, -5000, 2000, 5000)
    for k, b in R.BUILT.items():
        for levels in [b['levels'], *b.get('stacks', [])]: assert [t for t, _ in levels] == sorted({t for t, _ in levels}), k
        for levels in b.get('stacks', []):
            assert levels[0][0] > b['levels'][-1][0], k; areas = [q[1].area for q in R.raised(foot, dict(b, levels=[], stacks=[levels]))]; assert areas == sorted(areas, reverse=True) and areas[-1] > 100, (k, areas)      # each level stands on the one below

def test_a_tree_over_a_roof_is_not_a_tower():
    rough = lambda x, n: 360 + 3 * np.sin(np.asarray(x) * 2) * np.cos(np.asarray(n) * 2); smooth = lambda x, n: np.full(np.shape(x), 366.0); p = ('flat', box(0, 0, 10, 10), 0.0, 14.0, 14.0)
    assert R.lowered(p, 8.0, rough)[4] == 8 and R.lowered(p, 8.0, smooth) == p and R.lowered(p, 13.0, rough) == p and R.lowered(('unit', box(0, 0, 10, 10), 7.0, 14.0, 14.0), 8.0, rough) is None

def test_shops_are_where_a_licence_and_the_zoning_agree():
    assert not any(b['shops'] for b in block()['buildings'])
    d = block([(0, '1220'), (1, '1220')]); assert at(d, SHOP)['shops'] and not at(d, HOUSE)['shops']      # a trade run from home puts up no shopfront
    assert not at(block([(0, '1240')]), SHOP)['shops'] and at(block([(0, '1240'), (0, '1120')]), SHOP)['shops']      # one office is none, two services are

def test_flats_and_houses_have_gardens_and_shops_do_not():
    d = block([(0, '1220')]); on = lambda g, p: g.contains(Point(X + p[0], N + p[1]))
    assert on(d['paved'], (5, 5)) and not on(d['yards'], (5, 5)) and all(on(d['yards'], p) and not on(d['paved'], p) for p in ((55, 5), (105, 5), (160, 5)))
    assert on(d['paved'], (25, -4)) and not on(d['paved'], (75, -4))                     # and so is the street's own land beside a shop
    assert on(block([(0, '1220'), (2, '1220')])['paved'], (105, 5))                     # flats over a shop

def test_trees_stand_in_yards_only():
    near = lambda d, t: [q for q in d['trees'] if abs(q[0] - t[0]) < 2 and abs(q[1] - t[1]) < 2]
    d = block(); assert len(near(d, TREES[0])) == 1 and 6.5 < near(d, TREES[0])[0][2] <= 8 and len(d['trees']) == 1, d['trees']      # not in the street, nor where a house has been built since
    assert not near(block(known=[TREES[0][:2]]), TREES[0])                             # one the City lists is not drawn twice

def test_named_buildings_have_their_card():
    marks = {m['name']: m for m in json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8'))['landmarks']}
    for k, ll in R.NAMES.items():
        x, n = (float(v) for v in fwd(*ll)); assert k in marks and np.hypot(x - marks[k]['at'][0], n - marks[k]['at'][1]) < 120, k

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
