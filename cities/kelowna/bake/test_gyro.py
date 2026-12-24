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
        v = np.vstack([v for v, _ in made(m, x, n)]); assert np.hypot(v[:, 0] - x, v[:, 1] - n).max() < 15 and v[:, 2].max() < 344 + 5.2, m['name']

def test_a_court_is_a_court():
    m, x, n = next(q for q in OURS if q[0]['name'] == 'Gyro Beach volleyball'); v = np.vstack([v for v, _ in made(m, x, n)]); a = np.radians(gyro.SHORE); d = v[:, :2] - (x, n); along, across = d @ (np.sin(a), np.cos(a)), d @ (np.cos(a), -np.sin(a))
    assert abs(np.ptp(along) - 16) < .3 and abs(np.ptp(across) - 9.8 - 12.5) < .3 and 2.4 < v[:, 2].max() - 344 < 3.1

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
