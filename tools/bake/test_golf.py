"""Tests for golf.py. Run: .geo/venv-world/bin/python tools/bake/test_golf.py"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely
from shapely.geometry import Point, LineString, box
import golf as G

spot = lambda x, n, r=8: Point(x, n).buffer(r)
lane = lambda *p: LineString(p).buffer(16)

def test_holes_follow_their_fairways():
    # two holes side by side, played opposite ways, and a short one with no fairway; each hole's tees stand near the other's green
    tees = [spot(0, 0, 4), spot(0, -15, 4), spot(60, 400, 4), spot(200, 0, 4)]; greens = [spot(0, 400), spot(60, 0), spot(200, 150)]
    H = G.holes(tees, [lane((0, 80), (0, 370)), lane((60, 320), (60, 30))], greens)
    by = {tuple(round(v) for v in g): (tuple(round(v) for v in a), m) for a, m, g in H}
    assert len(H) == 3 and by[(0, 400)][0] == (0, -15) and by[(60, 0)][0] == (60, 400) and by[(200, 150)] == ((200, 0), [])
    assert all(abs(x) < 3 for x, _ in by[(0, 400)][1]) and len(by[(0, 400)][1]) >= 3   # down the middle

def test_a_long_hole_is_walked_through_both_its_fairways():
    H = G.holes([spot(0, 0, 4)], [lane((0, 90), (0, 200)), lane((0, 260), (0, 430))], [spot(0, 460)])
    assert len(H) == 1 and H[0][1][0][1] < 200 and H[0][1][-1][1] > 300

def test_no_tees_or_greens_no_holes():
    assert G.holes([], [lane((0, 0), (0, 200))], [spot(0, 230)]) == [] == G.holes([spot(0, 0)], [], [])

def test_a_course_drawn_twice_counts_once_and_only_a_bare_one_takes_what_was_seen_from_space():
    a, b = box(0, 0, 600, 600), box(2000, 0, 2600, 600); rows = [(a, 'golf_course', 'Home', '', ''), (box(-300, 0, -20, 200), 'golf_course', 'Home', '', ''), (a.buffer(-20), 'golf_course', '', '', ''), (b, 'golf_course', 'Far', '', '')]
    rows += [(lane((100, y), (400, y)), 'fairway', '', '', '') for y in (100, 200, 300)] + [(spot(420, 100), 'green', '', '', '')]
    seen = [lane((100, 450), (300, 450)), lane((2100, 100), (2300, 100))]; use = G.unmapped(rows, seen); assert use == [seen[1]]
    C = G.courses(rows, use); assert [c['n'] for c in C] == ['Home', 'Far'] and C[0]['k'] == {'fairway': 3, 'green': 1} and C[0]['a'] == 41.6 and C[0]['lanes'] == [] and len(C[1]['lanes']) == 1 and C[1]['holes'] == []
    assert C[1]['o'] == [[2600, 0, 2600, 600, 2000, 600, 2000, 0]]

def test_a_round_goes_from_each_green_to_the_next_tee():
    a, b, c = [(0, 0), (0, 300)], [(40, 310), (300, 310)], [(310, 280), (310, 20)]; assert G.around([c, a, b]) == [a, b, c] and G.around([]) == []
    assert G.around([a, b[::-1], c[::-1]], turn=True) in ([a, b, c], [c[::-1], b[::-1], a[::-1]]) and G.around([a, b[::-1]])[1] in (a, b[::-1])   # a tee stays a tee unless told it may turn

def test_a_fairway_alone_has_a_line_down_its_middle():
    w = G.lane(lane((0, 0), (0, 300))); assert len(w) >= 5 and all(abs(x) < 2 for x, _ in w) and abs(abs(w[0][1] - w[-1][1]) - 316) < 2 and G.lane(lane((0, 0), (0, 40))) is None

def test_corners_are_rounded_and_the_ground_stays():
    p = shapely.union_all([box(0, 0, 40, 100), box(20, 80, 60, 200), box(40, 180, 80, 300)]); q = G.rounded(p); assert q.is_valid and abs(q.area / p.area - 1) < .08 and shapely.intersection(p, q).area > .9 * p.area
    turn = lambda g: max(G.bend((b[0] - a[0], b[1] - a[1]), (c[0] - b[0], c[1] - b[1])) for a, b, c in zip(*(list(g.exterior.coords)[i:] for i in range(3)))); assert turn(p) == 90 and turn(q) < 45

def test_markers_stand_on_a_crooked_tee():
    straight = box(0, 0, 20, 8); assert G.teed(straight) == G.frame(straight)
    bent = shapely.union_all([box(0, 0, 30, 6), box(0, 0, 6, 30)]); x, n, _, l, w = G.teed(bent); m = min(l, w)
    assert not bent.contains(shapely.Point(G.frame(bent)[:2])) and bent.contains(shapely.Point(x, n).buffer(math.hypot(min(2.6, .36 * m), .2 * m)))

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
