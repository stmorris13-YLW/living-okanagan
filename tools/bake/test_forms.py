"""Tests for forms.py. Run: .geo/venv-world/bin/python tools/bake/test_forms.py"""
import sys, math, os, numpy as np, shapely, shapely.affinity
from shapely.geometry import Polygon, box
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import forms as F

def turned(p, deg, at=(700.0, -2500.0)): return shapely.affinity.translate(shapely.affinity.rotate(p, deg, origin=(0, 0)), *at)
def survey(z, deg, at=(700.0, -2500.0), rough=.05):
    """what a survey sees of a building laid out square at the origin, then turned and moved: a point a metre, a little rough"""
    t = math.radians(deg); g = np.random.default_rng(3)
    def look(x, n):
        x, n = np.floor(np.asarray(x)) + .5 - at[0], np.floor(np.asarray(n)) + .5 - at[1]; h = z(x * math.cos(t) + n * math.sin(t), -x * math.sin(t) + n * math.cos(t)); return h + g.normal(0, rough, np.shape(h))
    return look
def top(parts): return max(p[4] for p in parts)

def test_a_tower_stands_on_its_podium():
    p = box(-20, -15, 20, 15); z = lambda x, n: np.where((abs(x) <= 20) & (abs(n) <= 15), np.where((x > 2) & (x < 16) & (abs(n) < 9), 32.0, 6.0), 0.0)
    for deg in (0, 17):
        got = sorted(F.form(turned(p, deg), survey(z, deg)), key=lambda q: q[3]); assert [q[0] for q in got] == ['flat', 'flat'], got
        low, high = got; assert abs(low[3] - 6) < .3 and low[1].area > 1190 and abs(high[3] - 32) < .3 and abs(high[1].area - 14 * 18) < 40 and 5 < high[2] < 6.1

def test_a_house_has_its_ridge_along_it():
    z = lambda x, n: np.where((abs(x) <= 9) & (abs(n) <= 5), 3.0 + 2.6 * (1 - abs(n) / 5), 0.0)
    for deg in (0, 28):
        got = F.form(turned(box(-9, -5, 9, 5), deg), survey(z, deg)); assert [q[0] for q in got] == ['gable'], got
        _, c, foot, eave, ridge = got[0]; assert foot == 0 and abs(eave - 3) < .6 and abs(ridge - 5.6) < .6
        way = math.degrees(math.atan2(*(c[1] - c[0])[::-1])) % 180; assert min(abs(way - deg), 180 - abs(way - deg)) < 3

def test_what_the_survey_has_not_seen():
    p = turned(box(-15, -10, 15, 10), 0); at = lambda z: survey(lambda x, n: np.broadcast_to(z(x), np.shape(x)), 0)
    assert F.form(p, at(lambda x: 0 * x)) is None                                  # bare ground
    assert F.form(p, at(lambda x: np.where(x < 0, 4.0, 0.0))) is None              # something smaller stood there
    assert F.form(p, at(lambda x: 0 * x + 5.0), 21.0) is None and F.form(p, at(lambda x: 0 * x + 5.0), 5.2)     # built higher since; and as it was
    assert F.form(p, lambda x, n: np.full(np.shape(x), np.nan)) is None            # off the edge of it

def test_branches_over_a_house_are_not_its_roof():
    z = lambda x, n: np.where(np.hypot(x - 8, n - 4) < 3.5, 13.0, np.where((abs(x) <= 9) & (abs(n) <= 5), 4.0, 0.0))
    assert top(F.form(turned(box(-9, -5, 9, 5), 0), survey(z, 0), 4.2)) < 5.6

def test_solids_stand_on_the_ground_and_reach_the_ridge():
    sq = np.array([(0.0, 0.0), (10, 0), (10, 6), (0, 6)]); L = Polygon([(0, 0), (20, 0), (20, 8), (8, 8), (8, 18), (0, 18)])
    for part in [('gable', sq, 0.0, 3.0, 5.0), ('hip', sq, 0.0, 3.0, 5.0), ('shed', sq, 0.0, 3.0, 5.0), ('flat', L, 0.0, 5.0, 5.0), ('tent', L, 0.0, 3.0, 5.0)]:
        v, t = F.solid(part, 100.0); assert abs(v[:, 2].max() - 105) < 1e-6 and abs(v[:, 2].min() - 96) < 1e-6 and len(t) % 3 == 0 and np.max(t) < len(v), part[0]
    v, _ = F.solid(('flat', L, 6.0, 9.0, 9.0), 100.0); assert v[:, 2].min() == 106                 # a storey above others does not reach the ground
    f = F.Frame(turned(L, 0), survey(lambda x, n: np.full(np.shape(x), 5.0), 0)); assert abs(F.drawn(f, [('flat', f.p, 0.0, 5.0, 5.0)])[f.cells(f.p.buffer(-1))] - 5).max() < 1e-4

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
