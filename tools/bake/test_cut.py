"""Tests for cut.py. Run: .geo/venv-world/bin/python tools/bake/test_cut.py"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import shapely
from shapely.geometry import LineString, box
from cut import pieces

EDGE = (0, 0, 1000, 1000)
def inside(l): return pieces(LineString(l), *EDGE)

# a loop at an exchange, then a long way over its own street: one bus, one line
LOOP = [(100, 500), (300, 500), (300, 700), (200, 700), (200, 400), (900, 400)]
assert len(shapely.get_parts(shapely.intersection(LineString(LOOP), box(*EDGE)))) > 1, 'the fault this is for'
assert [list(g.coords) for g in inside(LOOP)] == [LOOP]

# out and back along the same street keeps both ways
BACK = [(100, 100), (600, 100), (100, 100)]
assert [g.length for g in inside(BACK)] == [1000]

# out over the edge and in again: a piece for each time, cut at the edge, the longest first
g = inside([(500, 100), (1200, 100), (1200, 800), (100, 800)])
assert [list(x.coords) for x in g] == [[(1000, 800), (100, 800)], [(500, 100), (1000, 100)]]

# right across without a point inside, wholly outside, standing still, and too short to use
assert [list(x.coords) for x in inside([(-500, 500), (1500, 500)])] == [[(0, 500), (1000, 500)]]
assert inside([(-500, 2000), (1500, 2000)]) == [] and inside([(-10, 5), (-10, 900)]) == []
assert [x.length for x in inside([(100, 100), (100, 100), (400, 100)])] == [300]
assert inside([(100, 100), (150, 100)]) == []

# what is inside is as long as it was, however the line wanders
W = LineString([(50, 50), (950, 900), (50, 900), (1500, 100), (500, -300), (400, 980)])
assert abs(sum(x.length for x in pieces(W, *EDGE, shortest=0)) - shapely.intersection(W, box(*EDGE)).length) < 1e-6
print('cut: ok')
