"""Tests for solids.py. Run: .geo/venv-world/bin/python tools/bake/test_solids.py"""
import sys, math, numpy as np
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import solids as S

def test_hbyte():
    assert [S.hbyte(h) for h in (0, 120, 200, 202, 204, 207, 292, 420, 900)] == [0, 120, 200, 200, 201, 201, 223, 255, 255]

from shapely.geometry import Polygon, Point
SQ = Polygon([(0, 0), (40, 0), (40, 20), (0, 20)])
def inside(V, poly, tol=0.01):
    b = poly.buffer(tol); return all(b.contains(Point(x, n)) for x, n, _ in V)

def test_part_levels():
    assert S.part_levels({'height': '120', 'min_height': '30 m'}) == (30.0, 120.0)
    assert S.part_levels({'building:levels': '10', 'building:min_level': '2'}) == (6.4, 32.0)
    assert S.part_levels({'building:part': 'yes'}) is None

def test_flat_part_spans_base_to_top():
    V, t = S.part_solid(SQ, 30, 120, 'flat')
    assert abs(V[:, 2].min() - 30) < 1e-6 and abs(V[:, 2].max() - 120) < 1e-6 and inside(V, SQ) and len(t) % 3 == 0

def test_pyramid_apex_over_centre():
    V, t = S.part_solid(SQ, 0, 50, 'pyramidal')
    i = int(np.argmax(V[:, 2])); assert abs(V[i, 2] - 50) < 1e-6 and abs(V[i, 0] - 20) < 0.5 and abs(V[i, 1] - 10) < 0.5 and inside(V, SQ)

def test_dome_reaches_top_inside_footprint():
    c = Point(0, 0).buffer(100, 32); V, t = S.part_solid(c, 0, 86, 'dome')
    assert abs(V[:, 2].max() - 86) < 1e-6 and inside(V, c, 0.5)

def test_skillion_slopes_within_part():
    V, t = S.part_solid(SQ, 10, 40, 'skillion')
    tops = V[V[:, 2] > 10.01]; assert abs(tops[:, 2].max() - 40) < 1e-6 and tops[:, 2].min() >= 10 and tops[:, 2].min() < 40 and inside(V, SQ)

def test_raised_part_is_closed_underneath():
    V, t = S.part_solid(SQ, 330, 370, 'flat')
    T = V[np.asarray(t).reshape(-1, 3)]; under = [k for k in T if np.allclose(k[:, 2], 330)]
    assert under, 'a part that starts high up needs a floor'

def test_parts_usable():
    P = [(SQ, 0, 100), (SQ, 100, 200)]
    assert S.parts_usable(P, 210) and not S.parts_usable(P, 300) and not S.parts_usable(P + [(SQ, 0, None)], 200) and S.parts_usable(P, None)

def test_part_material():
    assert S.part_material({'building:material': 'glass', 'building:colour': '#FFD700'}) == ('glass', S.TINT['goldglass'])
    assert S.part_material({'building:material': 'glass', 'building:colour': '#ADD8E6'}) == ('glass', 0)
    assert S.part_material({'building:material': 'concrete'}) == ('concrete', 0)
    assert S.part_material({'building:material': 'metal', 'building:colour': '#1e90ff'}) == ('structure', S.TINT['titanium'])
    assert S.part_material({'building:material': 'metal', 'building:colour': '#c0c0c0'}) == ('structure', S.TINT['metal'])
    assert S.part_material({'building:colour': 'black', 'building:material': 'glass'}) == ('glass', S.TINT['darkglass'])
    assert S.part_material({}) is None

def test_tints_are_new():
    assert len(set(S.TINT.values())) == len(S.TINT) and not set(S.TINT.values()) & {0, 1, 2, 3, 5, 6, 9}

def test_level_deck_ramps_to_the_ground():
    s = np.linspace(0, 600, 121); g = np.zeros_like(s); z = S.level_profile(s, g, 3, 0.0, None)
    assert abs(z[60] - 18) < 0.5 and abs(z[0]) < 0.5 and np.max(np.abs(np.diff(z) / np.diff(s))) <= 0.061

def test_level_deck_without_lower_neighbours_stays_up():
    s = np.linspace(0, 300, 61); z = S.level_profile(s, np.full_like(s, 80.0), 3, None, None)
    assert np.allclose(z, 98.0)

def test_short_ramp_climbs_as_high_as_it_can():
    s = np.linspace(0, 100, 21); z = S.level_profile(s, np.zeros_like(s), 3, 0.0, 0.0)
    assert abs(z[0]) < 0.5 and abs(z[-1]) < 0.5 and 2.5 < z.max() <= 3.05

def test_ramp_climbs_to_a_higher_deck():
    s = np.linspace(0, 400, 81); z = S.level_profile(s, np.zeros_like(s), 1, 0.0, 18.0)
    assert abs(z[0]) < 0.5 and abs(z[-1] - 18) < 0.5 and np.max(np.abs(np.diff(z) / np.diff(s))) <= 0.061

def test_model_replaces_only_buildings_centred_under_it():
    M = [(0.0, 0.0, 110.0), (1000.0, 0.0, 40.0)]
    assert S.replaces(M, 50, 50) and S.replaces(M, 1030, 0) and not S.replaces(M, 120, 0) and not S.replaces(M, 1000, 45)

def closed(I):
    """every edge of a closed surface is shared by exactly two triangles"""
    from collections import Counter
    t = np.asarray(I).reshape(-1, 3); e = Counter(tuple(sorted(p)) for a, b, c in t for p in ((a, b), (b, c), (c, a)))
    return all(v == 2 for v in e.values())

def test_lathe_is_closed_and_follows_its_profile():
    V, I = S.lathe([(0, 0), (10, 0), (12, 5), (8, 9), (0, 9)], 24)
    assert closed(I) and abs(V[:, 2].max() - 9) < 1e-9 and abs(np.hypot(V[:, 0], V[:, 1]).max() - 12) < 1e-6

def test_loft_is_closed():
    sq = lambda r: np.array([[-r, -r], [r, -r], [r, r], [-r, r]], float)
    V, I = S.loft([sq(10), sq(8), sq(3)], [0, 50, 120])
    assert closed(I) and abs(V[:, 2].max() - 120) < 1e-9 and abs(V[V[:, 2] > 119][:, 0].max() - 3) < 1e-9

def test_model_with_an_outline_replaces_what_lies_inside_it():
    L = [(500.0, 0.0, 10.0, [[-200, -20], [200, -20], [200, 20], [-200, 20]])]
    assert S.replaces(L, 650, 5) and not S.replaces(L, 500, 60)

def test_no_tree_grows_through_a_model():
    c = S.clears; assert c(dict(radius=10), 7.9, 0) and not c(dict(radius=10), 8.1, 0) and not c(dict(radius=40), 1, 0)
    assert c(dict(radius=40, clear=30), 0, 29) and not c(dict(radius=40, clear=30), 0, 31)
    L = dict(radius=40, clear=[(0, 0), (50, 0), (50, 10), (10, 10), (10, 50), (0, 50)]); assert c(L, 45, 5) and c(L, 5, 45) and not c(L, 30, 30) and not c(L, -1, 5)

def test_parts_must_cover_the_footprint():
    big = Polygon([(0, 0), (200, 0), (200, 200), (0, 200)]); small = Polygon([(0, 0), (40, 0), (40, 40), (0, 40)])
    assert not S.parts_cover(big, [small]) and S.parts_cover(big, [big.buffer(-2), small])

def test_joint_height():
    assert S.joint_height(10.0, [3, 1], ground_road=True) == 10.0
    assert S.joint_height(10.0, [3, 1], ground_road=False) == 10.0 + 3 * S.LEVEL
    assert S.joint_height(10.0, [], ground_road=False) is None

def test_short_bridge_pinned_at_both_ends_has_no_step():
    s = np.linspace(0, 60, 13); z = S.level_profile(s, np.zeros_like(s), 3, 18.0, 0.0)
    assert abs(z[0] - 18) < 0.1 and abs(z[-1]) < 0.4

def test_residual_keeps_what_a_model_does_not_cover():
    b = Polygon([(-10, -10), (120, -10), (120, 40), (-10, 40)])
    r = S.residual(b, (0.0, 0.0, 30.0, None)); assert r is not None and r.area > 0.7 * b.area
    assert S.residual(Point(0, 0).buffer(25), (0.0, 0.0, 30.0, None)) is None

def test_a_road_passing_under_a_bridge_end_does_not_join_it():
    under = np.array([[-50.0, 0.4], [50.0, 0.4]]); joined = np.array([[0.0, 0.0], [0.0, 80.0]])
    assert not S.joins(under, (0.0, 0.0)) and S.joins(joined, (0.0, 0.0))

def test_a_told_deck():
    """a bridge 400 m long, due east along n = 100, its middle 5 m to the north, 20 m up in the middle over water at 342"""
    from shapely.geometry import LineString
    d = S.Deck(dict(name='b', line=[[0, 100], [400, 100]], reach=20, middle=5, half=13, heights=[[-50, 1], [0, 8], [200, 20], [400, 6]], banks=[[-50, 30, 20]]), 342)
    assert d.has(LineString([(0, 100), (200, 101), (400, 100)])) and d.has(LineString([(400, 110), (0, 110)])) and d.has(LineString([(0, 95), (400, 95)]))      # both roadways and the path
    assert not d.has(LineString([(0, 130), (400, 130)])) and not d.has(LineString([(200, -200), (200, 400)])) and not d.has(LineString([(-200, 100), (200, 100)]))      # beside it, under it, and the road that leads to it
    assert np.allclose(d.at([0, 100, 200, 400], [100] * 4), [350, 356, 362, 348])
    d.meet(lambda x, n: np.where(x < 200, 347.0, 350.0)); z = d.at(np.arange(0, 401.), np.full(401, 100.))
    assert abs(z[0] - 347) < 1e-6 and abs(z[-1] - 350) < 1e-6 and abs(z[200] - 362) < 1e-6 and np.abs(np.diff(z)).max() < .2      # down to the ground at both ends, with no step
    m = d.meta(); assert m['heights'][0] == [0.0, 347.0] and m['heights'][-1] == [400.0, 350.0] and m['line'] == [[0.0, 100.0], [400.0, 100.0]]
    e = S.Deck(dict(name='s', line=[[0, 0], [20, 0]], heights=[[0, 4], [20, 4]]), 100).meet(lambda x, n: np.where(x < 10, 103.0, 105.0)); assert np.allclose(e.at([0, 20], [0, 0]), [103, 105])      # a short one too
    q = np.arange(0, 401.); assert np.abs(np.interp(q, *zip(*m['heights'])) - z).max() < .05      # what the page makes of that is the deck, also where it bends down to the ground
    low = np.full(5, 343.0); g = d.banked(np.array([-60., -25, 0, 0, 0]), np.array([105., 105, 105, 170, 100]), low)
    assert np.allclose(g, [343, 346.5, 350, 343, 350]) and np.allclose(d.banked(np.array([0.]), np.array([105.]), np.array([400.])), 400)      # it only ever fills
    p = np.column_stack([np.arange(0, 401, 8.), np.full(51, 100.)]); w, e = d.stretches(p, lambda q: q[:, 0] < 200), d.stretches(p, lambda q: q[:, 0] >= 200)
    assert w == [(0, 25)] and e == [(25, 50)] and d.stretches(p, lambda q: q[:, 0] > 900) == []      # two tiles share the road, and no piece of it is in both or in neither

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
