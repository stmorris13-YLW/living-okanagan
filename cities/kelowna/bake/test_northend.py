"""Tests for the trees of the North End and Knox Mountain (crowns.py). Nothing is fetched. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_northend.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np
import crowns

def test_a_flat_canopy_has_its_trees_apart():
    a = np.zeros((60, 60), 'u1'); a[10:40, 28:33] = 17; i, j = crowns.tops(a, .77)       # a hedge of one height all along
    assert 4 <= len(i) <= 12 and all(np.hypot(i[p] - i[q], j[p] - j[q]) * .77 >= 4 for p in range(len(i)) for q in range(p)), len(i)
def test_two_trees_stay_two():
    y, x = np.mgrid[:60, :60]; a = np.maximum(18 - np.hypot(x - 15, y - 30), 20 - np.hypot(x - 40, y - 30)).clip(0).round().astype('u1'); i, j = crowns.tops(a, .77)
    big = sorted(int(p) for p, q in zip(i, j) if a[q, p] > 15); assert big == [15, 40], big
if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok  ', k)
