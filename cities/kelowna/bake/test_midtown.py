"""Tests for kit.py and midtown.py. Run: PYTHONPATH=tools/bake .geo/venv-world/bin/python cities/kelowna/bake/test_midtown.py"""
import json, math, os, sys, numpy as np
from shapely.geometry import Point, Polygon, box
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import kit as K, midtown as M, solids as S

def loose(V, T):
    """how many edges of a solid are not shared by two triangles that run opposite ways along them"""
    key = {}; ix = [key.setdefault(tuple(np.round(v, 4)), len(key)) for v in np.asarray(V, float)]; e = {}
    for t in np.asarray(T).reshape(-1, 3):
        a = [ix[i] for i in t]
        if len(set(a)) == 3:
            for i in range(3): p, q = a[i], a[(i + 1) % 3]; e[p, q] = e.get((p, q), 0) + 1
    return sum(n != e.get((q, p), 0) for (p, q), n in e.items())
def extent(P): V = np.vstack([np.asarray(p[0], float) for p in P]); return V.min(0), V.max(0)
def pieces(name): return next(m for m in M.MODELS if m['name'] == name)['pieces'](0.0, 0.0, 0.0)

def test_a_gabled_wing():
    for along in 'xy':
        k = K.gabled(K.Kit(), 0, 0, 10, 10, 3.0, 7.0, '#ffffff', '#333333', along, .5); lo, hi = extent(k.set(0, 0, 0)); assert abs(hi[2] - 7.2) < 1e-6 and np.allclose(lo[:2], -.5) and np.allclose(hi[:2], 10.5), (along, lo, hi)
        assert all(loose(V, T) == 0 for V, T, _, _ in k.parts[1:]), along                          # the gables and each slope are closed solids
    V = K.gabled(K.Kit(), 0, 0, 10, 6, 3.0, 7.0, '#ffffff', '#333333').parts[1][0]; assert set(V[V[:, 2] > 6][:, 1]) == {3.0}       # the ridge runs down the middle

def test_an_arch_on_a_wall():
    a = K.pointed(2.0, 1.0, 4.0); assert a.is_valid and a.bounds == (-1.0, 1.0, 1.0, 4.0) and a.contains(Point(0, 3.8)) and not a.contains(Point(.8, 3.8))
    for facing, out in ((0, (1, 0)), (90, (0, 1)), (180, (-1, 0)), (270, (0, -1))):
        V, _ = K.flatwise(a, (10, 20), facing, .1, .2); d = (V[:, :2] - (10, 20)) @ np.array(out); assert abs(d.min() - .1) < 1e-9 and abs(d.max() - .3) < 1e-9 and V[:, 2].min() == 1.0 and V[:, 2].max() == 4.0, facing

def test_a_kit_turns_and_is_set_down():
    P = K.Kit().block(0, 0, 4, 2, 0, 3, '#ffffff').set(100, 50, 10, 90); lo, hi = extent(P); assert np.allclose(lo, (98, 50, 10)) and np.allclose(hi, (100, 54, 13))

def test_orchard_park_keeps_to_its_outline_and_height():
    whole = Polygon([(a - M.MALL[0], b - M.MALL[1]) for a, b in M.PARK]); assert whole.is_valid and 74000 < whole.area < 78000        # the map has 76,053 m²
    P = pieces('Orchard Park'); lo, hi = extent(P); assert 11.3 <= hi[2] < 13
    V = np.vstack([np.asarray(p[0]) for p in P]); assert all(whole.buffer(7).contains(Point(q)) for q in np.unique(V[:, :2].round(1), axis=0))
    for x, n, f, w, *_ in M.DOORS:              # every door is on a wall, and looks away from the building
        c = np.array([x - M.MALL[0], n - M.MALL[1]]); d = np.array([math.cos(math.radians(f)), math.sin(math.radians(f))]); assert whole.exterior.distance(Point(c)) < 2.5 and not whole.contains(Point(c + d * 6)) and whole.contains(Point(c - d * 6)), (x, n)

def test_benvoulin_church():
    lo, hi = extent(pieces('Benvoulin Church')); assert abs(hi[2] - 15.0) < .1                    # as the City's survey has it
    t = math.radians(M.TURN); at = Polygon([(x * math.cos(t) - y * math.sin(t), x * math.sin(t) + y * math.cos(t)) for x, y in M.CHURCH_AT]); assert 280 < at.area < 340
    V = np.vstack([np.asarray(p[0]) for p in pieces('Benvoulin Church')]); assert max(at.distance(Point(q)) for q in V[:, :2]) < 1.6

def test_the_mission_stands_on_its_outlines():
    kinds = [y[5] for y in M.YARD]; assert kinds.count('barn') == 1 and kinds.count('chapel') == 1; hull = Polygon(next(m for m in M.MODELS if m['name'] == 'Father Pandosy Mission')['outline'])
    rect = lambda x, y, L, W, deg: Polygon([(x + a * math.cos(math.radians(deg)) - b * math.sin(math.radians(deg)), y + a * math.sin(math.radians(deg)) + b * math.cos(math.radians(deg))) for a, b in ((-L / 2, -W / 2), (L / 2, -W / 2), (L / 2, W / 2), (-L / 2, W / 2))])
    R = [rect(*y[:5]) for y in M.YARD]; assert all(hull.contains(r.centroid) for r in R) and all(a.intersection(b).area < .01 for i, a in enumerate(R) for b in R[i + 1:])
    assert 6 < extent(pieces('Father Pandosy Mission'))[1][2] < 10

def test_the_landmark_towers_have_their_published_heights():
    for name, h in dict({k: v[2] for k, v in M.OFFICES.items()}, **{'Landmark 6': 81.0, 'Landmark 7': 91.0}).items():
        P = pieces(name); lo, hi = extent(P); assert abs(hi[2] - h) < .05 and lo[2] == -M.FOUND, (name, hi[2]); out = Polygon(next(m for m in M.MODELS if m['name'] == name)['outline'])
        assert out.is_valid and all(out.buffer(2.6).contains(Point(q)) for p in P for q in np.asarray(p[0])[:, :2]), name      # it keeps to its own ground
    P = [m for m in M.MODELS if m['name'].startswith('Landmark')]; at = [Polygon([(a + m['lon'] * K.M_LON, b + m['lat'] * K.M_LAT) for a, b in m['outline']]) for m in P]; assert len(P) == 7 and all(not a.intersects(b) for i, a in enumerate(at) for b in at[i + 1:])

def test_parkinson_old_and_new():
    m = next(m for m in M.MODELS if m['name'] == 'Parkinson Recreation Centre'); assert S.clears(m, 23.3, -4.8) and not S.clears(m, 28.1, -45.1)      # the one mapped tree that stood in its wall, and one beside it
    p = Polygon(M.REC_AT); assert p.is_valid and abs(p.area - 5099) < 60; assert abs(extent(pieces('Parkinson Recreation Centre'))[1][2] - 7.3) < .01
    L = box(*M.LONG).union(box(*M.SHORT)); assert L.geom_type == 'Polygon' and abs(2 * L.area - 15169) < 200 and len(L.exterior.coords) in (7, 8)      # an L; two storeys of it are the 15,169 m² published
    a, b = M.REC, M.NEWREC; assert not Polygon([(x + a[0], y + a[1]) for x, y in M.REC_AT]).intersects(Polygon([(x + b[0], y + b[1]) for x, y in L.exterior.coords]))

def test_the_grist_mill_has_two_floors():
    lo, hi = extent(pieces("Brent's Grist Mill")); assert 7.5 < hi[2] < 8.5; hull = Polygon(next(m for m in M.MODELS if m['name'] == "Brent's Grist Mill")['outline']); assert hull.is_valid and hull.contains(Point(0, 0)) and hull.contains(Point(M.BARN[0] - M.MILL[0], M.BARN[1] - M.MILL[1]))

def test_solids_are_sound_and_no_thinner_than_the_bake_keeps():
    for m in M.MODELS:
        for V, T, sty, tint in m['pieces'](0.0, 0.0, 0.0):
            V = np.asarray(V, float); T = np.asarray(T); assert np.isfinite(V).all() and 0 <= T.min() and T.max() < len(V) and len(T) % 3 == 0 and 0 <= tint < 256, m['name']
            u = np.linalg.svd(V - V.mean(0), full_matrices=False)[2]; assert np.ptp(V @ u[2]) > .1199, (m['name'], np.ptp(V, axis=0))

def test_cards_say_what_is_representative():
    city = json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8')); card = {m['name']: m for m in city['landmarks']}
    for m in M.MODELS:
        c = card[m['name']]; x, n = (m['lon'] - K.LON) * K.M_LON, (m['lat'] - K.LAT) * K.M_LAT; assert math.hypot(c['at'][0] - x, c['at'][1] - n) < 2 and ('representative' in c['about'] or 'our own reading' in c['about']) and c['link'][1].startswith('https://'), m['name']
    assert 'Midtown and Orchard Park' in [p[0] for p in city['places']]

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
