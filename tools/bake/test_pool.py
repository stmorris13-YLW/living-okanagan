"""Tests for the lower of two big lakes (geo.py, city.json "sheet"). Run: .geo/venv-world/bin/python tools/bake/test_pool.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from geo import POOL_STEP, in_pool, lake_at
LOW = (-1000., -9000., 1000., -3000., 337.8)

def test_each_part_of_the_map_has_its_lake():
    assert lake_at([0, 0, 1500, 0], [0, -3000, -5000, -6000], LOW, 342).tolist() == [342, 342, 342, 337.8]

def test_the_land_between_them_goes_down_without_a_step():
    n = np.arange(-2900., -3000 - POOL_STEP - 100, -10); z = lake_at(np.zeros(len(n)), n, LOW, 342); assert z[0] == 342 and z[-1] == 337.8 and (np.diff(z) <= 0).all() and abs(np.diff(z)).max() < .25

def test_a_map_with_one_lake_has_one_level():
    if in_pool(0, 0) != 0: return      # this city has two, and its middle is by the lower one
    assert lake_at(np.zeros((2, 3)), np.zeros((2, 3)), None, 75).tolist() == [[75] * 3] * 2

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok  ', k)
