"""Tests for how far down the wall under a shore goes. Run: python3 tools/bake/test_banks.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from shapely.geometry import box
from banks import beside, cliff, foot, CLIFF, STONE, UNDER

lake, pond = box(0, 0, 100, 100), box(200, 0, 300, 100)
a, b = np.array([[0., 0.], [200., 0.], [104., 0.], [150., 0.]]), np.array([[0., 100.], [300., 0.], [104., 100.], [150., 100.]])

def test_an_edge_knows_the_lake_it_lies_beside():
    at = beside(a, b, [(lake, 100.), (pond, 50.)], .5); assert at[0] == 100 and at[1] == 50 and np.isnan(at[2:]).all()
    assert beside(a, b, [(lake, 100.)], 8)[2] == 100      # from far away the shore is simplified, and lies a few metres off
    assert np.isnan(beside(a, b, [], 8)).all()

def test_the_wall_reaches_the_water_under_a_cliff():
    f = foot(np.array([130., 103., 100.]), np.array([100., 100., 100.]), 7); assert list(f) == [100 - UNDER, 96, 93], f

def test_elsewhere_it_is_as_deep_as_it_was():
    assert list(foot(np.array([130., 3.]), np.full(2, np.nan), 7)) == [123, -4]

def test_a_high_bank_is_stone_and_a_low_one_or_another_shore_is_not():
    z = np.array([100 + CLIFF + 1, 101., 130.]); assert list(cliff(z, z - 2, np.array([100., 100., np.nan]))) == [True, False, False]

def test_the_page_knows_the_stone_as_upright():
    import re; page = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/src/engine/ground.ts'), encoding='utf8').read()
    m = re.findall(r"\['(\w+)', '#", page).index(STONE); assert re.search(rf'if\([^{{]*m=={m}\b[^{{]*\)\{{ N=normalize\(cross', page), m

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
