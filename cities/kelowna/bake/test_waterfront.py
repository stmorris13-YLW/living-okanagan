"""Tests for the shores and washrooms of Kelowna's beaches. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_waterfront.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import http.client, numpy as np, shapely
from shapely.geometry import LineString, Point, box
import landmarks, waterfront as W
from geo import city_files

line = lambda x, e: (LineString([(x, -200), (x, 200)]), float(e))
PARK = box(4, -15, 60, 15)                              # the water to the west
def test_a_shore_follows_the_city_s_contour_out_to_the_water():
    q = W.along(PARK, [line(0, 342), line(12, 343), line(40, 344)], 8).buffer(5); assert q.contains(Point(-30, 0)) and q.contains(Point(6, 0)) and not q.contains(Point(10, 0)) and q.bounds[3] < 25
def test_a_shore_stops_at_the_foot_of_the_bank():
    q = W.along(PARK, [line(0, 342), line(2, 343), line(4, 344), line(5, 345)], 8).buffer(5); assert q.contains(Point(2, 0)) and not q.contains(Point(5.5, 0))
def test_lines_through_a_surveyed_shore():
    """a beach that rises one in ten to the north, with a hole in the survey: each level is one line where it belongs"""
    n = np.arange(0, 80, 2.0); z = np.repeat((341.5 + n / 10)[:, None], 60, 1); z[30:33, 10:14] = np.nan; got = W.level_lines(z, 100., 500., 2.0, (342, 342.5, 344, 360))
    assert [e for _, e in got] == [342, 342.5, 344]
    for l, e in got: c = shapely.get_coordinates(l); assert abs(c[:, 1] - 500 - (e - 341.5) * 10).max() < .5 and l.length > 115, e
def test_no_shore_without_the_contour(): assert W.along(PARK, [line(12, 343)], 8).is_empty and W.along(PARK, [line(-40, 342), line(12, 343)], 8).is_empty
def test_a_narrow_access_gets_no_wide_beach():
    q = W.along(box(12, -6, 60, 6), [line(0, 342), line(12, 343)], 7, 15).buffer(5); assert 0 < q.bounds[3] - q.bounds[1] < 32
def test_a_cut_off_answer_is_asked_for_again():
    said = []
    def ask():
        said.append(1)
        if len(said) < 2: raise http.client.IncompleteRead(b'')
        return 7
    real, W.time.sleep = W.time.sleep, lambda s: None
    try: assert W._again(ask) == 7 and len(said) == 2
    finally: W.time.sleep = real
def test_there_and_back(): g = box(-119.50, 49.80, -119.49, 49.81); assert W._lonlat(W._local(g)).equals_exact(g, 1e-9)

def test_washrooms_stand_on_the_ground_and_as_high_as_surveyed():
    import beachside; ours = [m for m in beachside.models(landmarks.Kit, landmarks._m) if m['name'] != 'The Apple']; assert len(ours) == 11
    for m in ours:
        P = m['pieces'](1000.0, -500.0, 343.0); V = np.vstack([p[0] for p in P]); assert 343 + 2.8 < V[:, 2].max() < 343 + 6.5 and V[:, 2].min() < 342, m['name']
        assert (np.abs(V[:, :2].mean(0) - (1000, -500)) < 4).all() and np.abs(V[:, :2] - (1000, -500)).max() < 22, m['name']
        for v, t, *_ in P: assert np.isfinite(v).all() and len(t) % 3 == 0 and np.max(t) < len(v)
def test_the_washrooms_at_tugboat_bay_sell_nothing():
    """a serving window has an awning of a red that nothing else on these buildings has"""
    import beachside, inspect; assert '#c8382e' not in inspect.getsource(beachside.block) and any(m['name'] == 'Waterfront Park washrooms' for m in beachside.models(landmarks.Kit, landmarks._m))
def test_kinsmen_park_is_given_no_band_of_sand(): assert 'Kinsmen Park' not in W.BANDS and 'Kinsmen Park' in W.LAWN
def test_a_park_on_a_wall_has_no_band_and_its_own_ground():
    """WALLS and BANDS say opposite things of a shore; the heights are the survey's, counted from the lake's zero"""
    import tempfile, terrain
    assert W.WALLS and not set(W.WALLS) & set(W.BANDS); real, W.PARKS, sv = W.PARKS, lambda geo: [(box(0, 0, 1, 1), n) for n in ('Kinsmen Park', 'City Park')], terrain.survey; terrain.survey = lambda lon, lat, cell: 343 + (lat - 49.8872)
    try:
        with tempfile.TemporaryDirectory() as d: (g, known), = W.WALLED(d); z = known(np.zeros((2, 2)), np.array([[0, 0], [W.MLAT, W.MLAT]])); assert abs(z - (np.array([[343, 343], [344, 344]]) - terrain.LOWER)).max() < 1e-6, z
    finally: W.PARKS, terrain.survey = real, sv
def test_the_apple_is_round_and_has_a_hollow_at_the_top():
    P = next(m for m in landmarks.MODELS if m['name'] == 'The Apple')['pieces'](0.0, 0.0, 0.0); V = np.vstack([p[0] for p in P]); assert abs(V[:, 2].max() - 4.4) < .2 and np.abs(V[:, :2]).max() < 6
    skin = max(P, key=lambda p: len(p[0]))[0]; w = np.hypot(*skin[:, :2].T); assert 2.4 < w.max() < 3.2 and w[skin[:, 2] > skin[:, 2].max() - .01].min() > 1
def test_every_building_of_ours_has_a_card_of_its_very_name():
    import beachside; C = {m['name']: m for m in city_files(os.path.join(HERE, '..'))['landmarks']}; o = W._lonlat(Point(0, 0))
    for m in beachside.models(landmarks.Kit, landmarks._m):      # a click on a building finds its card by the name
        c = C.get(m['name']); assert c, 'no card for ' + m['name']; assert 'representative' in c['about'], m['name']
        assert np.hypot((m['lon'] - o.x) * W.MLON - c['at'][0], (m['lat'] - o.y) * W.MLAT - c['at'][1]) < 3 and landmarks.MODELS.count(m) <= 1 and sum(q['name'] == m['name'] for q in landmarks.MODELS) == 1, m['name']

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
