"""Tests for detail.py. Run: .geo/venv-world/bin/python tools/bake/test_detail.py"""
import sys, math, os, re, numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import detail as D, solids as S

def test_codes_fit_the_tile_and_match_the_page():
    assert max(D.prop_code(k, 6.28) for k in D.PROP) < 32768 and D.prop_code('yacht', math.pi) == 2 * 512 + 256 and D.prop_code('car', -math.pi / 2) == 384
    src = open(os.path.join(HERE, '../../web/src/engine/props.ts')).read(); kinds = re.findall(r"'(\w+)'", re.search(r'KINDS = \[(.*?)\]', src).group(1)); assert kinds == list(D.PROP)

def test_an_area_kept_plain_is_left_out():
    a, b = box(0, 0, 100, 100), box(100, 0, 200, 100); assert D.without(a.union(b), [b]).equals(a) and D.without(a, []) is a and D.without(None, [b]) is None

def test_kerbs_come_from_the_lines_along_a_street():
    st = LineString([(0, 0), (100, 0)]); roads = [(st, 4, 7.0, 'Main', True), (LineString([(100, 0), (200, 0)]), 4, 7.0, 'Main', True), (LineString([(0, 300), (100, 300)]), 4, 7.0, 'Other', True)]
    got = D.kerb_widths(roads, [LineString([(5, 7.5), (95, 7.5)]), LineString([(5, -7.5), (95, -7.5)])], [])
    assert abs(got[0][0] - 7.8) < .1 and abs(got[1][0] - 7.8) < .1 and got[2][0] == D.HALF[4]      # measured, the rest of the same street, a street of that kind
    near = D.kerb_widths(roads[:1], [], [box(0, 5.5, 100, 20)]); assert near[0][0] < 4               # none is drawn into a building

def test_no_street_is_drawn_out_to_its_trees():
    st = [(LineString([(0, 0), (100, 0)]), 4, 7.0, 'Main', True)]; row = [Point(x, 5.4) for x in range(2, 100, 8)]
    assert abs(D.kerb_widths(st, [], [], row)[0][0] - 4.7) < .3 and D.kerb_widths(st, [], [])[0][0] == D.HALF[4]
    assert D.kerb_widths(st, [], [], [Point(x, .5) for x in range(2, 100, 8)])[0][0] == D.HALF[4]        # these stand in a median

def test_a_bike_lane_runs_along_the_kerb_as_drawn():
    st = LineString([(0, 0), (120, 0)]); lane = LineString([(0, 9), (120, 9)]); at = lambda qs: sorted({round(float(q[:, 1].mean()), 1) for q in qs})
    assert at(D.bike_lane(lane, st, 7.0, lambda p: False)) == [5.5] and at(D.bike_lane(lane, st, 7.0, lambda p: True)) == [3.1, 4.6]
    assert at(D.bike_lane(lane, st, 7.0, lambda p: p.x < 30)) == [5.5]                                    # one parked stretch does not bend it
    cut = D.bike_lane(lane, st, 7.0, lambda p: False, [(60, 0)]); assert cut and all(math.hypot(x - 60, n) > 8 for q in cut for x, n in q)

def test_junctions_and_roundabouts():
    assert [(round(x), round(n), len(e)) for x, n, e in D.junctions([(LineString([(0, 0), (9, 0)]),), (LineString([(9, 0), (20, 0)]),), (LineString([(9, 0), (9, 9)]),)])] == [(9, 0, 3)]
    a = np.linspace(0, 2 * math.pi, 25); c = np.column_stack([14 * np.cos(a), 14 * np.sin(a)]); c[-1] = c[0]; assert len(D.roundabouts([LineString(c[:13]), LineString(c[12:])])) == 1
    assert not D.roundabouts([LineString([(0, 0), (90, 0)]), LineString([(90, 0), (90, 20)]), LineString([(90, 20), (0, 20)]), LineString([(0, 20), (0, 0)])])

def test_lines_stop_where_another_street_crosses():
    main = [(LineString([(0, 0), (100, 0)]), 6.0), (LineString([(100, 0), (200, 0)]), 6.0)]; side = (LineString([(100, 90), (100, 0)]), 4.0)
    assert np.allclose(D.bare(main + [side]), [(0, 5), (5, 0), (0, 7)])                # as far as the other one's roadway reaches, and a metre; the free ends keep their lines
    assert np.allclose(D.bare(main), 0)                                                # a street in two pieces is no junction
    ramp = (LineString([(100, 0), (200, 12)]), 3.0); assert np.allclose(D.bare(main + [ramp]), 0)            # nor is a ramp that leaves almost straight on
    short = (LineString([(100, 4), (100, 0)]), 4.0); assert np.allclose(D.bare(main + [short])[2], (0, 4))   # never more than there is of it

def test_a_crossing_split_at_a_refuge_is_squared():
    u = np.array([0.0, 1.0]); t = math.radians(12); got = D.paired([(np.array([-4.0, 0.0]), np.array([math.sin(t), math.cos(t)]), 6.0), (np.array([4.0, 0.0]), np.array([-math.sin(t), math.cos(t)]), 6.0)])
    assert all(abs(abs(np.dot(g[1], u)) - 1) < 1e-6 for g in got); lo = [g[0][0] - g[2] for g in got]; hi = [g[0][0] + g[2] for g in got]; assert abs(hi[0] - lo[1]) < 1e-6 and lo[0] == -10 and hi[1] == 10
    assert D.marks('traffic_signals/') == 'lines' and D.marks('uncontrolled/zebra') == 'bars' and D.marks('unmarked/no') == ''

def test_stalls_keep_clear():
    lot = box(0, 0, 60, 36); aisle = LineString([(0, 18), (60, 18)]); shed = box(10, 20, 20, 30); ss = D.stalls(lot, [aisle], [shed], [(40, 12)]); cars = [Polygon(D.quad((x, n), np.array([math.cos(b), math.sin(b)]), np.array([-math.sin(b), math.cos(b)]), 2.3, .95)) for x, n, b in ss]
    assert len(ss) > 20 and all(lot.buffer(1).contains(c) and not c.intersects(shed) and c.distance(aisle) > 2 and c.distance(Point(40, 12)) > .5 for c in cars) and all(a.intersection(b).area < .01 for i, a in enumerate(cars) for b in cars[i + 1:])
    assert D.parked(ss, 1.0) == D.parked(ss, 1.0) and len(D.parked(ss, 0)) == 0 and len(D.stall_lines(ss)) < 2 * len(ss)

def test_cars_at_a_kerb_face_with_the_traffic_beside_them():
    road = LineString([(0, 0), (100, 0)]); s = D.along_kerb(LineString([(0, -7), (100, -7)]), 1.0, road, 7.3, None); n = D.along_kerb(LineString([(0, 7), (100, 7)]), 1.0, road, 7.3, None)
    assert len(s) > 10 and all(math.cos(b) > .99 and -7.3 < y < -5 for _, y, b in s) and all(math.cos(b) < -.99 and 5 < y < 7.3 for _, y, b in n)

def test_boats_lie_on_the_water_clear_of_the_docks():
    docks = [box(0, 0, 3, 80)] + [box(3, y, 13, y + .8) for y in range(4, 80, 9)]; sea = box(-60, -60, 90, 140); b = D.berths(docks, sea); hulls = [Polygon(D.quad((x, n), np.array([math.cos(t), math.sin(t)]), np.array([-math.sin(t), math.cos(t)]), 3.9, 1.35)) for x, n, t in b]
    assert len(b) > 12 and all(sum(d.intersection(h).area for d in docks) < 1.3 for h in hulls) and all(p.intersection(q).area < .01 for i, p in enumerate(hulls) for q in hulls[i + 1:])

def test_buildings_wear_what_is_drawn_on_them():
    p = Polygon([(0, 0), (40, 0), (40, 20), (0, 20)]); V, I = D.crown(p, 100, 112); assert V[:, 2].max() == 112 and I.max() < len(V); t = V[I.reshape(-1, 3)]; up = [x for x in t if np.ptp(x[:, 2]) == 0 and x[0, 2] == 111.2]; assert up
    roof = D.rooftop(p, 112, 12); assert roof and all(p.contains(Point(x, n)) and z >= 112 for v, _, _ in roof for x, n, z in v)
    for v, i, tint in D.balconies(p, 100, 40): assert i.max() < len(v) and v[:, 2].min() > 100 and v[:, 2].max() < 141
    a = D.awnings(p, 100, box(-10, -14, 50, 0)); assert a and all(v[:, 1].max() <= .01 for v, _, _ in a)       # only on the side by the street

def test_courts():
    t = D.court(box(0, 0, 36, 18), 'tennis'); assert len(t) == 10 and np.allclose(np.ptp(np.vstack(t), axis=0), (23.77 + .12, 10.97 + .12)); assert D.court(box(0, 0, 36, 18), 'cricket') == []
    f = np.vstack(D.court(box(0, 0, 90, 55), 'soccer')); assert np.ptp(f[:, 0]) < 90 and np.ptp(f[:, 1]) < 55

def test_a_tree_seen_over_a_street_stands_behind_its_kerb():
    from shapely.geometry import LineString, Point
    way = LineString([(0, 0), (100, 0)]); road = way.buffer(5, cap_style='flat'); free = lambda p: not road.contains(p)
    assert np.allclose(D.behind_kerb((40, 3), way, 5, free), (40, 5.9)) and np.allclose(D.behind_kerb((40, -1), way, 5, free), (40, -5.9))
    assert np.allclose(D.behind_kerb((40, 3), way, 5, lambda p: free(p) and p.y < 0), (40, -5.9)) and D.behind_kerb((40, 3), way, 5, lambda p: False) is None

def test_paint_is_what_the_page_makes_of_it():
    assert len(S._PALETTE) == 124 and 128 <= S.paint('#ffffff') < 252 and S.paint('#000000') in (128, 136)      # the darkest grey, or the darkest stone
    lin = lambda c: S._PALETTE[S.paint(c) - 128]; r, g, b = lin('#c62828'); assert r > 3 * g and r > 3 * b; r, g, b = lin('#2f7d45'); assert g > r and g > b; r, g, b = lin('#c9cdd0'); assert r == g == b
    src = open(os.path.join(HERE, '../../web/src/engine/buildings.ts')).read(); assert 'wall=(.03+.80*k*k)*(q<8?vec3(1.):vec3(1.,.90,.72))' in src and 's=sk==0?.35:sk==1?.65:.92, v=vk==0?.10:vk==1?.30:.62' in src

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
