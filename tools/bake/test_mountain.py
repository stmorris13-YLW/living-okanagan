"""Tests for woods.py and ski.py. Run: .geo/venv-world/bin/python tools/bake/test_mountain.py"""
import sys, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import ski, woods
from shapely.geometry import LineString, Polygon, box

flat = lambda x, n: np.full(np.shape(x), 1700.0)
slope = lambda x, n: 1700 + np.asarray(x, float) * .3

def test_grid_marks_what_grows_and_leaves_streets_bare():
    wood, park, blocked = np.zeros((100, 100), bool), np.zeros((100, 100), bool), np.zeros((200, 200), bool)
    wood[:50] = True; park[40:60] = True; blocked[0, 0] = True; blocked[199, 199] = True
    g = woods.grid({'wood': wood, 'park': park}, blocked, ['wood', 'park'])
    assert g[10, 10] == 1 and g[45, 10] == 2 and g[55, 10] == 2 and g[80, 10] == 0 and g[0, 0] == 0 and g[0, 1] == 1 and g.dtype == np.uint8

def test_swath_lies_on_the_ground_and_faces_up():
    V, f, s, tri = ski.swath(np.array([[0, 0], [100, 0], [200, 40]], float), 30, slope); tri = tri.reshape(-1, 3)
    assert np.allclose(V[:, 2], slope(V[:, 0], V[:, 1])) and f.min() == 0 and f.max() == 1 and abs(s.max() - 100 - np.hypot(100, 40)) < 1e-6
    a, b, c = (V[tri[:, i], :2] for i in range(3)); u, v = b - a, c - a; area = u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0]; assert (area > 0).all() and abs(area.sum() / 2 - 30 * s.max()) < 300
    assert ski.swath(np.array([[0, 0], [0, 0.01]]), 30, flat) is None

def test_lift_goes_from_the_bottom_up_at_its_mapped_speed():
    l = ski.lift([[1000, 0], [0, 0]], 'chair_lift', 'Test', '4', '00:05:00', '2400', [[250, 1], [750, 2], [500, 400]], slope)
    assert l['p'][0][0] == 0 and l['p'][-1][0] == 1000 and l['v'] == 3.33 and l['timed'] and l['s'] == 4 and l['gap'] == 20.0
    assert [t[0] for t in l['t']] == [250, 750]   # the pylon 400 m away belongs to another lift

def test_lift_without_figures_gets_the_usual_ones_and_says_so():
    l = ski.lift([[0, 0], [1000, 0]], 'gondola', 'Test', None, None, None, [], slope)
    assert not l['timed'] and l['v'] == 5.0 and l['s'] == 8 and l['gap'] == 70.0 and len(l['t']) == 10
    assert not ski.lift([[0, 0], [1000, 0]], 'chair_lift', '', None, '0:01', None, [], slope)['timed']   # sixty times too fast: a slip
    assert ski.lift([[0, 0], [16, 0]], 'magic_carpet', 'Short', None, None, None, [], slope) is None

def test_numbers_and_ranks():
    assert ski.number('6.5') == 6.5 and ski.number('00:06:30') == 6.5 and ski.number('6:30') == 6.5 and ski.number('soon') is None
    assert ski.info('downhill', 'easy', True) == 9 and ski.info('nordic', 'easy', False) == 0 and ski.info('downhill', None, False) == 2

def test_listed_keeps_the_downhill_runs_on_the_map_longest_first():
    r = ski.listed([(LineString([(0, 0), (50, 0)]), 'downhill', 'Short', 'easy', False, True), (LineString([(0, 0), (0, 500)]), 'downhill', '"Long"', 'expert', True, False),
                    (LineString([(0, 0), (90, 0)]), 'nordic', 'Loop', 'easy', False, False), (LineString([(9000, 0), (9900, 0)]), 'downhill', 'Away', 'easy', False, False), (Polygon([(0, 0), (9, 0), (9, 9)]), 'downhill', '', 'easy', False, False)], box(-1000, -1000, 1000, 1000))
    assert [q['n'] for q in r] == ['Long', 'Short', ''] and r[0]['d'] == 4 and r[0]['g'] == 1 and r[1]['l'] == 1 and r[2]['a'] == 1 and r[1]['p'] == [0, 0, 50, 0]

def test_a_cat_track_stops_at_the_edge_of_a_lit_run():
    line = LineString([(0, 0), (200, 0)]); lit = ski.lit_ground([(line, 'downhill', 'Night', 'easy', False, True), (LineString([(500, 0), (600, 0)]), 'downhill', 'Day', 'easy', False, False)])
    assert ski.clear(LineString([(10, 0), (190, 0)]), lit) == []
    a, b = ski.clear(LineString([(100, -100), (100, 100)]), lit); assert abs(a.length - 82) < .1 and abs(b.length - 82) < .1
    day = LineString([(510, 0), (590, 0)]); assert ski.clear(day, lit) == [day] and ski.clear(day, ski.lit_ground([])) == [day]

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
