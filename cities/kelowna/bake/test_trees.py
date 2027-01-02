"""Tests for trees.py: Penticton's list. Nothing is fetched. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_trees.py"""
import os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import trees as t
from solids import TREE
NAN = float('nan')

def test_the_height_that_is_written_down():
    p = dict(GENUS='Quercus', SPECIES='Quercus rubra (Red oak)', TYPE='Deciduous', DBH=30, HEIGHT=12)
    assert t.sized(p, NAN, 2.7) == t.sized(p, 14.0, 2.7) == t.sized(p, .2, 2.7) == (12, TREE['oak'])      # the survey misses bare crowns
    assert t.sized(dict(p, HEIGHT=.5), NAN, 2.7)[0] == 2 and t.sized(dict(p, HEIGHT=50), NAN, 2.7)[0] == t.TALLEST

def test_from_the_trunk_where_no_height_is():
    p = dict(GENUS='Acer', SPECIES='', TYPE='Deciduous', DBH=30, HEIGHT=None); assert t.sized(p, NAN, 2.7)[0] == t.height(30, TREE['broad'])

def test_a_tree_of_no_size_needs_to_have_been_seen():
    p = dict(GENUS=None, SPECIES=None, TYPE='Deciduous', DBH=None, HEIGHT=None)
    assert t.sized(p, NAN, 2.7) is None and t.sized(p, 1.9, 2.7) is None and t.sized(p, 8.0, 2.7) == (8.0 + 2.7, TREE['broad']) and t.sized(dict(p, TYPE='Coniferous'), 8.0, 2.7)[1] == TREE['pine']

def test_the_kind_as_the_city_writes_it():
    k = lambda g, s: t.sized(dict(GENUS=g, SPECIES=s, TYPE='Deciduous', DBH=10, HEIGHT=5), NAN, 2.7)[1]
    assert k('Acer', 'Acer campestre (Hedge maple)') == TREE['flowering'] and k('Acer', 'Acer platanoides') == TREE['broad'] and k('Ginko', 'Ginkgo biloba (Maidenhair tree)') == TREE['columnar'] == k('Ginko', None)
    assert k('Cedrus', 'White ') == TREE['spruce'] and k('Quercus', None) == TREE['oak'] and k(None, None) == TREE['broad']

def test_a_tree_keeps_the_whole_distance_from_a_reserve():
    import shapely, terrain
    own = shapely.box(0, 0, 100, 100); a = np.linspace(0, np.pi / 2, 50); ring = lambda d: np.column_stack([100 + d * np.cos(a), 100 + d * np.sin(a)]); kept = [own.buffer(terrain.MARGIN, quad_segs=2)]
    assert not t.clear(ring(terrain.MARGIN), kept).any() and t.clear(ring(terrain.MARGIN + 6), kept).all() and not t.clear(np.array([[50.0, 50.0]]), kept).any()

def test_no_tree_twice():
    assert t.apart(np.array([[0, 0], [.3, 0], [5, 0], [5, .2], [5, 3.0]])) == [True, False, True, False, True] and t.apart(np.zeros((0, 2))) == []

def test_nothing_that_could_name_a_person_is_asked_for():
    assert 'COMMENT' not in t.ASKED and 'COMMENT' not in t.STANDS and '*' not in t.ASKED

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok  ', k)
