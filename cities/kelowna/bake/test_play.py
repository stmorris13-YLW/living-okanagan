"""Tests for play.py: the sun and the shade, plain outlines, and pieces that are not set down on one another.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_play.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import numpy as np
from shapely.geometry import box
from play import foot, ring_of, room, set_out, shaded, slope, sun

KINDS = {'a': ['A', 'As', '', '', 6, 4], 'b': ['B', 'Bs', '', '', 3, 2], 'swing': ['Swing', 'Swings', '', '', 4, 3]}
FLAT = np.full((61, 61), 100.); MID = np.zeros((61, 61), bool); MID[28:33, 28:33] = True

def test_the_sun_of_july():
    alt, az = sun(13); assert 60 < alt < 63 and 160 < az < 185, (alt, az)         # an hour before it is highest: summer time, and west of the meridian
    assert 80 < sun(10)[1] < 125 and 235 < sun(16)[1] < 265 and sun(10)[0] < alt and sun(1)[0] < 0
def test_open_ground_has_no_shade(): assert shaded(FLAT, FLAT, MID, 45, 180) == 0
def test_a_tree_gives_shade_away_from_the_sun():
    top = FLAT.copy(); top[36:40, 25:36] = 120                                       # to the south: rows go from north to south
    assert shaded(FLAT, top, MID, 45, 180) == 1 and shaded(FLAT, top, MID, 45, 0) == 0
def test_under_a_tree_is_shade():
    top = FLAT.copy(); top[20:41, 20:41] = 110; assert shaded(FLAT, top, MID, 80, 180) == 1
def test_a_low_thing_is_no_shade():
    top = FLAT.copy(); top[33:35, 25:36] = 101.5; assert shaded(FLAT, top, MID, 45, 180) == 0
def test_a_slope_in_per_cent(): assert abs(slope(FLAT + np.arange(61) * .05, MID) - 5) < 1e-6
def test_a_plain_outline_lies_where_it_is_said():
    r = ring_of({'ring': 'box 40 20 90', 'at': [100, 50]}); r = r if hasattr(r, 'bounds') else __import__('shapely.geometry', fromlist=['Polygon']).Polygon(r); x0, n0, x1, n1 = r.bounds
    assert abs((x0 + x1) / 2 - 100) < 1 and abs((n0 + n1) / 2 - 50) < 1 and x1 - x0 > 1.6 * (n1 - n0), r.bounds
def test_swings_take_room_by_their_seats(): assert room({'k': 'swing', 'seats': 'bbbb'}, KINDS)[0] > room({'k': 'swing', 'seats': 'bb'}, KINDS)[0] and room({'k': 'a'}, KINDS) == (6, 4)
def test_no_piece_stands_on_another():
    gear = [{'k': k} for k in 'aabbbb']; out = set_out(box(0, 0, 30, 20), gear, KINDS); f = [foot(*o, *room(g, KINDS)) for g, o in zip(gear, out)]
    for i in range(len(f)):
        assert box(-1, -1, 31, 21).contains(f[i]), out[i]
        for j in range(i): assert f[i].distance(f[j]) > 1, (out[i], out[j])
    assert out == set_out(box(0, 0, 30, 20), gear, KINDS)
def test_a_place_that_is_known_is_kept(): assert set_out(box(0, 0, 30, 20), [{'k': 'a', 'at': [3, -2], 'turn': 15}, {'k': 'b'}], KINDS)[0] == (18.0, 8.0, 15)

if __name__ == '__main__':
    fs = [(k, f) for k, f in list(globals().items()) if k.startswith('test_')]
    for k, f in fs: f(); print('ok', k)
    print(len(fs), 'passed')
