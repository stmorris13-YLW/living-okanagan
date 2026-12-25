"""Tests for penticton.py. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_penticton.py"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
import kit, landmarks, lay, penticton as P
from geo import city_files, fwd
OURS = {m['name']: (m, *(float(v) for v in fwd(m['lon'], m['lat']))) for m in landmarks.MODELS if m['name'] in {q['name'] for q in P.models(kit.Kit, kit._m)}}
G = 343.0
def hill(x, n): return G + 130 + .45 * (np.asarray(x, float) - P.SIGN[0]) + 3 * np.sin(np.asarray(n, float) / 21)
def made(name, land=lambda x, n: np.full(np.shape(x), G)):
    m, x, n = OURS[name]; g = float(land(np.array(x), np.array(n))); r = m['pieces'](x, n, g, land) if m.get('land') else m['pieces'](x, n, g); return [(np.asarray(v), np.asarray(t), c) for v, t, _, c in r]

def test_each_stands_where_its_card_is():
    marks = {q['name']: q for q in city_files(os.path.join(HERE, '..'))['landmarks']}; assert len(OURS) == 3
    for k, (m, x, n) in OURS.items(): q = marks[k]; assert np.hypot(x - q['at'][0], n - q['at'][1]) < 2, k; assert 'our own reading' in q['about'], k

def test_shapes_are_sound():
    for k in OURS:
        for v, t, _ in made(k): assert np.isfinite(v).all() and t.min() >= 0 and t.max() < len(v) and len(t) % 3 == 0, k

def test_the_sign_has_its_published_size_and_is_read_from_the_west():
    w = shapely.union_all(P.word()); a, b, c, d = w.bounds; assert abs(c - a - 94) < .1 and abs(d - b - 16.5) < .1 and len(P.word()) == 9
    v = np.vstack([v for v, _, _ in made('PENTICTON sign')]); q = v[:, :2] - P.SIGN; assert abs(np.ptp(q[:, 1]) - 94) < 3
    first = P.word()[0]; assert first.centroid.x < -40                 # the P is on the left; seen from the west, left is north
    north = [v for v, _, _ in made('PENTICTON sign') if (v[:, 1] - P.SIGN[1]).min() > 36]; post = np.vstack(north); assert post[:, 1].max() - P.SIGN[1] > 45

def test_the_letters_lie_on_the_ground_as_it_is_drawn():
    c = P.CELL; x0, n0 = math.floor(P.SIGN[0] / c - 4) * c, math.floor(P.SIGN[1] / c - 4) * c; X, N = np.meshgrid(x0 + np.arange(10) * c, n0 + np.arange(10) * c); ground = lay.Ground(hill(X, N), x0, n0, c)
    for v, t, _ in made('PENTICTON sign', hill):
        tri = v[t.reshape(-1, 3)]; up = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0])[:, 2] > .01; m = tri[up].mean(1); over = m[:, 2] - ground.drawn(m[:, 0], m[:, 1]); assert .4 < over.min() and over.max() < .7

def test_the_ship_has_her_published_and_surveyed_sizes():
    v = np.vstack([v for v, _, _ in made('SS Sicamous')]) - (*P.SHIP, G); a = math.radians(P.HEAD); u, w = v[:, 0] * math.cos(a) + v[:, 1] * math.sin(a), -v[:, 0] * math.sin(a) + v[:, 1] * math.cos(a)
    assert abs(np.ptp(u) - 69.3) < 1.5 and 11.7 < np.ptp(w) < 12.8                    # 69.3 m over all, 11.9 wide, and the edges of her decks
    deck = .45; assert abs(v[:, 2].max() - deck - 16.15) < .4 and u[v[:, 2].argmax()] > 15    # 53 feet from the main deck to the top of the pilot house, which is forward

def test_the_peach_is_as_high_and_wide_as_surveyed():
    v = max((v for v, _, _ in made('The Peach')), key=lambda v: np.ptp(v[:, 0])) - (*P.PEACH, G); assert abs(np.ptp(v[:, 0]) - 5.3) < .3 and 3.5 < v[:, 2].max() < 4.2; assert max(v[:, 2].max() for v, _, _ in made('The Peach')) - G < 4.25      # her card gives the whole height, in metres

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
