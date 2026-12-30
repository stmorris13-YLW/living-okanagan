"""Tests for woods.py. Run: .geo/venv-world/bin/python tools/bake/test_woods.py"""
import sys, numpy as np, shapely
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import woods

F = [(shapely.box(k * 100, 0, k * 100 + 90, 90), c, '', '') for k, c in enumerate(['vineyard', 'orchard', 'vineyard', 'park'])]

def test_only_the_vineyards_that_are_named_become_orchards():
    out, n = woods.orchards(F, [shapely.Point(45, 45), shapely.Point(145, 45)]); assert n == 1 and [a[1] for a in out] == ['orchard', 'orchard', 'vineyard', 'park'] and all(a[0] is b[0] and len(a) == 4 for a, b in zip(out, F))
    assert [a[1] for a in F] == ['vineyard', 'orchard', 'vineyard', 'park'], 'the records it was given changed'

def test_a_list_that_is_out_of_date_stops_the_bake():
    try: woods.orchards(F, [shapely.Point(45, 45), shapely.Point(345, 45)])
    except SystemExit as e: assert '1 of its 2' in str(e)
    else: raise AssertionError('went on')

def test_the_woods_keep_out_of_the_way():
    m = np.ones((woods.N, woods.N), bool); b = np.zeros((200, 200), bool); b[0, 0] = True; g = woods.grid({'orchard': m}, b, ['wood', 'orchard']); assert g[0, 0] == 0 and (g.ravel()[1:] == 2).all()

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok  ', k)
