"""Tests for the shores and washrooms of Kelowna's beaches. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_waterfront.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import http.client, numpy as np, shapely
from shapely.geometry import LineString, Point, box
import landmarks, waterfront as W

line = lambda x, e: (LineString([(x, -200), (x, 200)]), float(e))
PARK = box(4, -15, 60, 15)                              # the water to the west
def test_a_shore_follows_the_city_s_contour_out_to_the_water():
    q = W.along(PARK, [line(0, 342), line(12, 343), line(40, 344)], 8).buffer(5); assert q.contains(Point(-30, 0)) and q.contains(Point(6, 0)) and not q.contains(Point(10, 0)) and q.bounds[3] < 25
def test_a_shore_stops_at_the_foot_of_the_bank():
    q = W.along(PARK, [line(0, 342), line(2, 343), line(4, 344), line(5, 345)], 8).buffer(5); assert q.contains(Point(2, 0)) and not q.contains(Point(5.5, 0))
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
    import beachside; ours = [m for m in landmarks.MODELS if any(m['name'].startswith(p) and ('washrooms' in m['name'] or 'shelter' in m['name']) for p in ('City', 'Waterfront', 'Gyro', 'Rotary', 'Sarsons', 'Bertram', 'Sutherland'))]; assert len(ours) == 11
    for m in ours:
        P = m['pieces'](1000.0, -500.0, 343.0); V = np.vstack([p[0] for p in P]); assert 343 + 2.8 < V[:, 2].max() < 343 + 6.5 and V[:, 2].min() < 342, m['name']
        assert (np.abs(V[:, :2].mean(0) - (1000, -500)) < 4).all() and np.abs(V[:, :2] - (1000, -500)).max() < 22, m['name']
        for v, t, *_ in P: assert np.isfinite(v).all() and len(t) % 3 == 0 and np.max(t) < len(v)
def test_the_apple_is_round_and_stands_on_its_outline():
    P = next(m for m in landmarks.MODELS if m['name'] == 'The Apple')['pieces'](0.0, 0.0, 0.0); V = np.vstack([p[0] for p in P]); assert abs(V[:, 2].max() - 4.818) < .2 and np.abs(V[:, :2]).max() < 6
    skin = max(P, key=lambda p: len(p[0]))[0]; w = np.hypot(*skin[:, :2].T); assert 3 < w.max() < 3.7 and w[skin[:, 2] > skin[:, 2].max() - .01].min() > 1      # a hollow at the top
def test_every_washroom_has_a_card_that_says_what_is_ours():
    C = json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8')); cards = [(m['at'], m.get('about', '')) for m in C['landmarks'] if m['kind'] in ('Washrooms', 'Washrooms and concession', 'Picnic shelter', 'Snack kiosk')]
    import beachside
    for m in beachside.models(landmarks.Kit, landmarks._m):
        x, n = (m['lon'] - W._lonlat(Point(0, 0)).x) * W.MLON, (m['lat'] - W._lonlat(Point(0, 0)).y) * W.MLAT; near = [a for (cx, cn), a in cards if np.hypot(cx - x, cn - n) < 3]; assert near and 'representative' in near[0], m['name']

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
