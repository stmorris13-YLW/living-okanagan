"""Tests for Rutland's landmarks. Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_rutland.py"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
from shapely.geometry import Polygon
import landmarks as L, rutland as R
CITY = json.load(open(os.path.join(HERE, '../city.json'), encoding='utf8')); MINE = R.models(L.Kit, L._m)
def at(m): return (m['lon'] - L.LON) * L.M_LON, (m['lat'] - L.LAT) * L.M_LAT
def shape(m, g=0.0): return [(np.asarray(v, float), np.asarray(t).reshape(-1, 3), c) for v, t, _, c in m['pieces'](0.0, 0.0, g)]
def volume(v, t): a = v[t] - v.mean(0); return np.einsum('ij,ij->i', a[:, 0], np.cross(a[:, 1], a[:, 2])).sum() / 6

def test_all_are_read_by_the_bake():
    names = [m['name'] for m in L.MODELS]
    assert len(set(names)) == len(names) and {m['name'] for m in MINE} <= set(names)

def test_the_bake_can_load_them():
    """bake.py loads landmarks.py under a name of its own, with nothing of it imported before"""
    import subprocess
    code = f"import sys, importlib.util as u; sys.path.insert(0, {os.path.join(HERE, '../../../tools/bake')!r}); s = u.spec_from_file_location('city_landmarks', {os.path.join(HERE, 'landmarks.py')!r}); m = u.module_from_spec(s); s.loader.exec_module(m); print(len(m.MODELS))"
    r = subprocess.run([sys.executable, '-c', code], capture_output=True, text=True); assert r.returncode == 0 and int(r.stdout) == len(L.MODELS), r.stderr[-300:]

def test_they_stand_in_rutland():
    from geo import to_local
    f = next(f for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features'] if f['properties']['name'] == 'Rutland'); area = to_local(shapely.geometry.shape(f['geometry']))
    for m in MINE: assert area.contains(shapely.Point(at(m))), m['name']

def test_solids_are_closed_and_face_out():
    for m in MINE:
        for v, t, c in shape(m):
            assert np.isfinite(v).all() and t.min() >= 0 and t.max() < len(v) and 0 <= c < 256, m['name']
            assert volume(v, t) > 0, (m['name'], 'inside out', v.min(0), v.max(0))

def test_nothing_is_too_thin_to_keep():
    for m in MINE:
        for v, _, _ in shape(m): assert np.ptp(v, axis=0).min() > .09, (m['name'], np.ptp(v, axis=0))

def test_as_tall_as_the_survey():
    top = {m['name']: max(v[:, 2].max() for v, _, _ in shape(m)) for m in MINE}
    assert abs(top["St. Aidan's Church"] - 6.86) < .1 and 12.1 <= top['Old Rutland Elementary School'] < 14      # its chimney is above the roof
    assert abs(top['Rutland Centennial Hall'] - 7.4) < .3 and abs(top['Okanagan Sikh Temple'] + 1.9 - 18.9) < .1          # read as measured from the foot of the east side, about 1.9 m below the middle

def test_each_keeps_to_its_own_ground():
    """within the City's outline of the building (local to the model), give or take the eaves"""
    church = [(8.3, 12.2), (-2.8, 12.3), (-2.9, 6.6), (-11.1, 6.7), (-11.2, -1.5), (-2.9, -1.6), (-3.1, -12.4), (8, -12.5), (8.2, -1.1), (10.6, -.9), (10.6, 5.7), (8.2, 5.6)]
    school = [(9.7, 14.4), (-9.7, 14.4), (-9.7, -14.4), (9.7, -14.4)]; play = [(6.1, 14.5), (-6.6, 13.8), (-11, 4.4), (-8.7, -8.3), (0, -14.4), (13, -4.2), (8.6, 5.1)]
    hall = [(-10.6, 11.3), (-18.9, 11.3), (-18.6, 3.1), (-19.3, 3.1), (-19.1, -8.5), (-19.7, -8.5), (-19.7, -11.2), (19.4, -11.1), (19.3, 11.7), (11.3, 11.7), (11.3, 8.4), (-10.6, 8.4)]
    porch = Polygon(hall).union(shapely.box(-10.6, 8, 11.3, 12))
    for name, o, slack in (('Rutland Centennial Hall', porch, 1.0), ('Roxby Square', R.SQUARE, .1), ('Kelowna BMX Club', R.TRACK, .1), ('Ben Lee Waterpark', R.SPLASH, .1), ('Ben Lee Park playground', R.SWINGS, .1), ('Okanagan Sikh Temple', shapely.box(-32, -5.8, -28, 6.5).union(Polygon(R.TEMPLE)), .5), ("St. Aidan's Church", church, 1.7), ('Old Rutland Elementary School', school, 1.0), ('Rutland Centennial Park playground', play, .6)):
        ground = (Polygon(o) if isinstance(o, list) else o).buffer(slack, join_style='mitre'); m = next(m for m in MINE if m['name'] == name)
        for v, _, _ in shape(m):
            out = [tuple(p) for p in v[:, :2] if not ground.contains(shapely.Point(p))]; assert not out, (name, out[:3])

def test_low_things_lie_on_whatever_ground_there_is():
    """a track, a wet floor and a play area follow the ground: tipped, each stands over it as it would over level ground"""
    hill = lambda x, n: 400 + np.asarray(x) * .08 - np.asarray(n) * .03 + np.sin(np.asarray(x) / 20)
    for name in ('Kelowna BMX Club', 'Ben Lee Waterpark', 'Ben Lee Park playground'):
        m = next(m for m in MINE if m['name'] == name); assert m['land']; g = float(hill(0, 0)); lie = m['pieces'](0.0, 0.0, g, hill); flat = m['pieces'](0.0, 0.0, 0.0)
        a = np.concatenate([np.asarray(v)[:, 2] - hill(np.asarray(v)[:, 0], np.asarray(v)[:, 1]) for v, *_ in lie]); b = np.concatenate([np.asarray(v)[:, 2] for v, *_ in flat]); d = a - b
        assert (d.min() > -.6 and d.max() < 1.1) if 'BMX' in name else abs(d).max() < 1e-6, (name, d.min(), d.max())      # the track is level from side to side, and so stands on the higher one

def test_the_maps_own_blocks_make_way():
    """the outlines of these buildings as the map has them (metres from the model) leave nothing behind"""
    from solids import residual, replaces
    church, school = MINE[0], MINE[1]; hall = next(m for m in MINE if m['name'] == 'Rutland Centennial Hall')
    for m, o in ((hall, [(-18.5, -11.8), (20.5, -11.8), (20.5, 11.1), (-18.5, 11.1)]), (church, [(5.1, 20.5), (-6.7, 20.7), (-6.8, 12.7), (7.4, 13.7), (7.5, 19.4)]), (school, [(10.85, -15), (10.75, 14), (-8.65, 14), (-8.65, -15)])):
        c = Polygon(o).centroid; mdl = (0, 0, m['radius'], m['outline']); assert replaces([mdl], c.x, c.y) and residual(Polygon(o), mdl) is None, m['name']

def test_every_model_has_a_card_that_owns_up():
    cards = {c['name']: c for c in CITY['landmarks']}
    for m in MINE:
        if m['name'] == 'Kelowna BMX Club': assert m['name'] not in cards; continue                       # it has a pin of its own among the bike tracks: not a second one
        c = cards[m['name']]; assert np.hypot(*(np.array(c['at']) - at(m))) < 3 and 'representative' in c['about'], m['name']

def test_lots_are_drawn_only_where_the_map_or_the_zoning_says():
    """a mapped aisle, or a service road on shops' land, gets a row of stalls on either side; nothing else does"""
    import lots; from shapely.geometry import LineString as Line, box
    yard = [box(0, 0, 100, 60)]; aisle = [Line([(10, 30), (90, 30)])]
    a = lots.rows(aisle, [], [], [], yard); assert len(a) == 1 and abs(a[0].area - 80 * 2 * lots.REACH) < 15
    assert lots.rows([], aisle, [], [], yard) == [] and lots.rows([], [], [], yard, yard) == []            # a service road among houses, and a shop's yard with none
    b = lots.rows([], aisle, [], [box(0, 0, 50, 60)], yard); assert len(b) == 1 and b[0].bounds[2] <= 50.1
    c = lots.rows(aisle, [], [box(0, 0, 50, 60)], [], yard); assert len(c) == 1 and c[0].bounds[0] >= 50.4                          # what the map has already is left to it
    walk = Line([(50, 0), (50, 60)]); e = lots.rows(aisle, [], [], [], yard, [walk]); assert len(e) == 2 and all(p.distance(walk) > 1.7 for p in e)
    assert lots.rows([], [Line([(10, 30), (30, 30)])], [], yard, yard) == []                                     # too little of a service road to be sure of
    d = lots.rows([Line([(10, 3), (90, 3)])], [], [], [], yard); assert d[0].bounds[1] > .5                       # and none reaches into the street

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
