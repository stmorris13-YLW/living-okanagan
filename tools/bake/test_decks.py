"""Tests for how high docks are drawn. Run: python3 tools/bake/test_decks.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, shapely
from shapely.geometry import box
from decks import decks, OVER

cliff = lambda x, n: np.where(np.asarray(x) < 50, 14., .2) + 100      # ground from the nearest shore: a cliff on one side, a beach below the water's edge on the other
lake, sea = box(0, 0, 100, 100), box(200, 0, 300, 100)
docks = shapely.union_all([box(10, 40, 13, 60), box(80, 40, 83, 60), box(210, 40, 213, 60)])

def test_a_dock_lies_over_its_lake_whatever_the_shore():
    (rest, high), (own, up) = decks(docks, cliff, [(lake, 100.)]); assert rest.equals(box(210, 40, 213, 60)) and high is cliff
    assert own.area == 120 and set(np.ravel(up(np.array([[11., 81.]]), np.array([[50., 50.]])))) == {100. + OVER}

def test_without_named_lakes_nothing_changes():
    assert decks(docks, cliff, []) == [(docks, cliff)] and decks(shapely.Polygon(), cliff, []) == []

def test_each_lake_has_its_own_level():
    a, b = decks(docks, cliff, [(lake, 100.), (sea, 50.)]); assert a[1](0., 0.) == 100 + OVER and b[1](0., 0.) == 50 + OVER and a[0].area + b[0].area == docks.area

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
