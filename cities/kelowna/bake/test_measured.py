"""Tests for measured.py: what of the City's building survey may say how high a building is.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_measured.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
from shapely.geometry import box, Polygon
import numpy as np
from measured import record, split

HOUSE = box(0, 0, 12, 15)
def said(outline=HOUSE, **p): return record(outline, {'BLDG_HT': 7.5, 'Ground_Z': 410.0, 'Bldg_Statu': 'Active', 'OutlineTyp': 'Normal', **p})

def test_a_surveyed_house_is_given_its_height(): assert said() == (HOUSE, '', '', '7.50', '', '')
def test_it_is_a_height_the_bake_can_read():
    assert said(BLDG_HT=10.379)[3] == '10.38'      # text, in metres and without a unit: parse_num() in bake.py
def test_what_was_not_measured_or_is_gone_says_nothing():
    for p in (dict(BLDG_HT=None), dict(BLDG_HT=0), dict(BLDG_HT=1.4), dict(BLDG_HT=-3.0), dict(Bldg_Statu='Demolished'), dict(OutlineTyp='Under Construction')): assert said(**p) is None, p
def test_a_height_above_the_sea_is_no_height_of_a_building():      # as the City has it for seven, in Wilden and McKinley Beach
    assert said(BLDG_HT=647.046, Ground_Z=0.0) is None and said(Ground_Z=None) is None and said(BLDG_HT=7.5, Ground_Z=0.0) is None
def test_a_tree_over_a_house_is_no_tower():
    assert said(BLDG_HT=24.9) is None and said(BLDG_HT=15.0) is not None
    assert said(box(0, 0, 30, 30), BLDG_HT=35.0) is not None and said(box(0, 0, 4, 4), BLDG_HT=8.0) is not None      # a block of flats; a narrow tower
def test_an_outline_that_is_no_shape_or_too_small_is_left_out():
    assert said(Polygon([(0, 0), (10, 10), (10, 0), (0, 10)])) is None and said(box(0, 0, 3, 3)) is None

BLOCK = box(0, 0, 60, 40)
def stood(f):
    """what the laser saw of BLOCK, `f(x, n)` metres high"""
    x, n = (v.ravel() for v in np.meshgrid(np.arange(1, 60, 2.0), np.arange(1, 40, 2.0))); return x, n, np.array([f(a, b) for a, b in zip(x, n)], float)
def test_a_tower_stands_on_its_base():
    low, towers = split(BLOCK, 40.0, *stood(lambda x, n: 39.0 if x < 16 and n < 16 else 6.0))
    assert low == 6.0 and len(towers) == 1 and abs(towers[0].area - 256) < 30 and towers[0].within(BLOCK.buffer(.01)) and towers[0].centroid.distance(box(7, 7, 9, 9)) < 1
def test_a_building_of_one_height_is_left_whole(): assert split(BLOCK, 20.0, *stood(lambda x, n: 19.0)) == (20.0, [])
def test_one_newer_than_the_flight_keeps_the_citys_height():
    assert split(BLOCK, 20.0, *stood(lambda x, n: .1)) == (20.0, []) and split(BLOCK, 20.0, *stood(lambda x, n: np.nan)) == (20.0, [])
    assert split(BLOCK, 20.0, *stood(lambda x, n: 5.5)) == (20.0, [])                                 # something lower stood there
    assert split(BLOCK, 20.0, *stood(lambda x, n: 19.0 if x < 16 and n < 16 else .1)) == (20.0, [])   # half built
def test_a_mast_is_no_tower_nor_the_height_of_the_roof():
    assert split(BLOCK, 28.0, *stood(lambda x, n: 28.0 if x < 4 and n < 4 else 9.0)) == (9.0, [])
    assert split(BLOCK, 28.0, *stood(lambda x, n: 28.0 if x < 4 and n < 4 else 3.0)) == (28.0, [])    # a tree beside a bungalow, where a block stands now
def test_levels_near_in_height_are_drawn_at_the_middle_one(): assert split(BLOCK, 20.0, *stood(lambda x, n: 19.0 if x < 16 else 11.0)) == (11.0, [])

if __name__ == '__main__':
    fs = [(k, f) for k, f in list(globals().items()) if k.startswith('test_')]
    for k, f in fs: f(); print('ok', k)
    print(len(fs), 'passed')
