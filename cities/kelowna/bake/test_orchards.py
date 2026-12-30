"""Tests for orchards.py, and that its list fits the map. Nothing is fetched. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_orchards.py"""
import json, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import orchards as o

def test_a_tenth_of_the_ground_that_was_seen():
    seen = np.ones(100, bool); tall = np.zeros(100, bool); tall[:10] = True; assert o.share(tall, seen) == .1; seen[50:] = False; assert o.share(tall, seen) == .2; seen[40:] = False; assert o.share(tall, seen) is None
    assert o.likely([(2, 1, .1), (1, 1, .5), (3, 1, .09), (4, 1, None)]) == [(1, 1), (2, 1)]

def test_a_field_with_a_crop_is_not_asked():
    assert o.asked({'landuse': 'vineyard'}) and not o.asked({'crop': 'grape'}) and not o.asked({'trees': 'apple_trees'})

def test_the_list():
    """points in Kelowna, each once, and nothing that says who farms them or what"""
    d = json.load(open(o.OUT, encoding='utf8')); assert set(d) == {'what', 'release', 'of', 'at'} and 'stimated' in d['what']; at = d['at']
    assert 150 < len(at) < d['of'] / 2 and len({tuple(p) for p in at}) == len(at) and all(-119.60 < x < -119.28 and 49.75 < y < 50.03 for x, y in at)

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok  ', k)
