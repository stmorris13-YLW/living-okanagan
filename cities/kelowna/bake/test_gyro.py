"""Tests for gyro.py. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_gyro.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np
import gyro, landmarks
from geo import fwd
OURS = [(m, *(float(v) for v in fwd(m['lon'], m['lat']))) for m in landmarks.MODELS if m['name'] in {q['name'] for q in gyro.models(landmarks.Kit, landmarks.sheet, landmarks._m)}]
made = lambda m, x, n: [(np.asarray(v), np.asarray(t)) for v, t, *_ in m['pieces'](x, n, 344.0)]

def test_everything_is_there_and_has_its_card():
    marks = {q['name']: q for q in json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8'))['landmarks']}
    assert len({m['name'] for m, _, _ in OURS}) == len(OURS) == 4
    for m, x, n in OURS: q = marks[m['name']]; assert 'representative' in q['about'] and np.hypot(x - q['at'][0], n - q['at'][1]) < 1, m['name']

def test_shapes_are_sound():
    for m, x, n in OURS:
        for v, t in made(m, x, n): assert np.isfinite(v).all() and t.min() >= 0 and t.max() < len(v) and len(t) % 3 == 0, m['name']
        v = np.vstack([v for v, _ in made(m, x, n)]); assert np.hypot(v[:, 0] - x, v[:, 1] - n).max() < 24 and v[:, 2].max() < 344 + 5.2, m['name']

def test_a_court_is_a_court():
    m, x, n = next(q for q in OURS if q[0]['name'] == 'Gyro Beach volleyball'); v = np.vstack([v for v, _ in made(m, x, n)]); a = np.radians(gyro.SHORE); d = v[:, :2] - (x, n); along, across = d @ (np.sin(a), np.cos(a)), d @ (np.cos(a), -np.sin(a))
    up = v[:, 2] > 344 + 1.5; assert abs(np.ptp(across[up]) - 9.6 - 12.2) < .3 and np.ptp(along[up]) < .5 and 2.4 < v[:, 2].max() - 344 < 3.2      # two nets in a line, across the shore: a court to the west, a court to the east

def test_sand_lies_between_the_promenade_and_the_road_either_side_of_the_walkway():
    at = {m['name']: np.array([x, n]) for m, x, n in OURS}; a, b = (np.array(q) for q in gyro.WALKWAY); side = lambda p: np.sign((b - a)[0] * (p - a)[1] - (b - a)[1] * (p - a)[0])
    assert side(at['Gyro Beach sand soccer']) == 1 and side(at['Gyro Beach volleyball']) == -1
    import shapely
    from geo import to_local
    for g, name in gyro.sands(): assert to_local(g).distance(shapely.LineString(gyro.WALKWAY)) > 4, name      # half the strip is 3 m

def test_the_sand_as_ground_lies_under_the_sand_of_the_models():
    import shapely
    from geo import to_local
    for g, name in gyro.sands():
        m, x, n = next(q for q in OURS if q[0]['name'] == name); q = to_local(g); L, W = gyro.SANDS[name][2:4]; assert q.is_valid and abs(q.area - L * W) < 5
        for v, _ in made(m, x, n): assert q.buffer(.3).contains(shapely.MultiPoint(v[:, :2])), name

def test_the_sand_courts_and_the_play_ground_keep_clear_of_each_other():
    P = [np.vstack([v for v, _ in made(m, x, n)])[:, :2] for m, x, n in OURS]
    from shapely.geometry import MultiPoint
    H = [MultiPoint(p).convex_hull for p in P]
    for i in range(len(H)):
        for j in range(i): assert H[i].distance(H[j]) > 1.5, (OURS[i][0]['name'], OURS[j][0]['name'])

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
