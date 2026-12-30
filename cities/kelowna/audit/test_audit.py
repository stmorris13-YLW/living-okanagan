"""Tests for the coverage audit: what it reads back from the map, how it traces a height, and that the grades follow from the measures.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/test_audit.py     (after the map is there: CITY=kelowna sh tools/get-city.sh)"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import numpy as np
import shapely
import codec, grade as g, known as w, measure as m
M = json.load(open(os.path.join(HERE, 'measures.json'), encoding='utf8')); G = g.grades(M)

def test_unpack_undoes_the_codec():
    r = np.random.default_rng(1)
    for a in (r.integers(-30000, 30000, (500, 4)).astype('i2'), r.integers(0, 255, (300, 3)).astype('u1'), r.integers(0, 2 ** 31, 400).astype('u4')):
        t = a.dtype.str[1:]; w = a.shape[1] if a.ndim > 1 else 1; assert (np.asarray(m.unpack(codec.enc(a), a.size, t, w)).reshape(a.shape) == a).all(), t
def test_a_height_is_traced_to_its_rule():
    t = lambda drawn, h, f, ds='Microsoft ML Buildings', d=7.0, near=False: m.traced(drawn, h, f, ds, d, near)
    assert t(5.0, 5.1, None) == 'image' and t(5.0, 5.1, None, 'OpenStreetMap') == 'tagged'
    assert t(2 * 3.2 + 1.2, None, 2) == 'floors' and t(7.1, None, None) == 'default'
    assert t(11.0, None, None, near=True) == 'survey' and t(11.0, None, None) == 'other'      # no rule gives it
    assert t(11.0, 5.1, None, near=True) == 'survey'                                          # surveyed over an estimate
def test_every_area_is_there_once():
    A, shut = m.areas(); names = [n for n, _ in A]; assert len(m.every()) == 112 and len(names) == len(set(names)) == 106 and set(names) | set(m.BETWEEN) == set(M['units'])
    assert max(a.intersection(shut).area for _, a in A) < 1      # no land on a reserve, and none of an area that is left out
def test_land_on_a_reserve_is_left_out():
    box = shapely.box; A = [('most', box(0, 0, 10, 10)), ('some', box(20, 0, 30, 10)), ('none', box(40, 0, 50, 10))]; got, shut = m.parted(A, shapely.union(box(0, 0, 5, 10), box(20, 0, 22, 10)))
    assert [(n, a.area) for n, a in got] == [('some', 80), ('none', 100)] and shut.area == 120      # the whole of the first, with what of it is on none
def test_the_words_follow_the_rule():
    base = dict(buildings=100, height_default=10, height_survey=80, height_other=0, height_tagged=5, height_floors=5, height_image=0, checked=90, height_off_m=.6); b = lambda **k: w.buildings({**base, **k})[:2]
    assert b() == ('well', 'high') and b(height_off_m=1.96) == b(height_off_m=2.04) == ('well', 'low') and b(height_off_m=1.94) == ('well', 'medium')     # by the figure that is told
    assert b(height_survey=0, height_image=80) == ('well', 'medium')                                     # an estimate is never high
    assert b(checked=40, height_off_m=5.0) == ('well', 'high')                                           # too few compared to say anything
    assert b(checked=40, height_survey=0, height_image=80) == ('well', 'not known') and b(checked=40, height_survey=0, height_default=90) == ('little', 'low')
    t = lambda l, g, s, wide=True: w.trees(dict(home_trees_listed=l, home_trees_grown=g, home_trees_laser=s), wide)[:2]
    assert t(90, 10, 110) == ('well', 'high') and t(60, 10, 300) == ('little', 'medium') and t(0, 40, 100) == ('part', 'low') and t(0, 90, 100) == ('well', 'medium') and t(0, 90, 100, False) == ('not known', 'not known')
    assert w.ground(dict(ground_off_m=9.0), True, True)[1] == 'high' and w.ground(dict(ground_off_m=3.0), False, True)[1] == 'low' and w.ground(dict(ground_off_m=None), False, True)[1] == 'medium'
def test_every_answer_of_the_words_has_its_reason():
    A = w.known(M, json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8')))
    for n, q in A.items():
        assert len(q) == len(w.GROUPS) and M['units'][n]['buildings'] >= w.FEW and not n.startswith('Between'), n
        for r in q: assert r is None or r[0] in ('well', 'part', 'little', 'not known') and r[1] in ('high', 'medium', 'low', 'not known', None) and r[2].endswith('.'), (n, r)
def test_the_words_are_of_these_measures_and_these_of_the_map():
    assert open(w.OUT, encoding='utf8').read() == w.written()[1] and M['map'] == w.pinned()
def test_every_grade_is_a_letter_or_says_it_is_not():
    for n, q in G.items(): assert set(q) == {a for a, *_ in g.ASPECTS} and set(q.values()) <= set('ABCDE?-'), n
def test_what_the_laser_survey_did_not_see_is_not_graded():
    for n, u in M['units'].items():
        if not u['laser_ha']: assert G[n]['Trees'] == '?' and G[n]['Ground'] == '?', n
def test_buildings_add_up():
    for n, u in M['units'].items(): assert sum(u['height_' + k] for k in g.KNOWN) == u['buildings'], n
def test_letters():
    assert [g.step(v, (4, 3, 2, 1)) for v in (5, 4, 3.9, 2, 1, .5)] == list('AABCDE') and g.lower('A') == 'B' and g.lower('E') == 'E' and g.lower('?') == '?'
def test_ground_that_lies_too_high_loses_a_grade():
    assert g.ground(dict(ground_shape_m=.4, ground_bias_m=0.2)) == 'A' and g.ground(dict(ground_shape_m=.4, ground_bias_m=6.8)) == 'B' and g.ground(dict(ground_shape_m=None, ground_bias_m=None)) == '?'
def test_work_under_way_is_no_gap():
    U = M['units']; assert set(g.UNDER_WAY['what']) <= set(U)
    for town, aspect, _, _, areas, *_ in g.gaps(M, G): assert not any(g.under_way(n, aspect) for n in areas), (town, aspect)
def test_good_enough_is_no_gap():
    for town, aspect, _, _, areas, *_ in g.gaps(M, G): assert all(G[n][aspect] in 'CDE' for n in areas)
def test_the_files_agree_with_the_measures():
    T, q = g.tables(M); assert open(os.path.join(HERE, 'grades.csv'), encoding='utf8').read() == g.sheet(M, q)
    if os.path.exists(g.REPORT): r = open(g.REPORT, encoding='utf8').read(); assert g.filled(r, T) == r

if __name__ == '__main__':
    fs = [(k, f) for k, f in list(globals().items()) if k.startswith('test_')]
    for k, f in fs: f(); print('ok', k)
    print(len(fs), 'passed')
