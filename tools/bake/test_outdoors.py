"""  CITY=kelowna .geo/venv-world/bin/python tools/bake/test_outdoors.py"""
import math, os, sys, unittest, numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import detail, outdoors as o
turned = lambda g, deg: shapely.affinity.rotate(g, -deg, origin=(0, 0))   # deg clockwise, as a bearing
import shapely.affinity

class Courts(unittest.TestCase):
    def test_share(self):
        self.assertEqual(o.share('tennis', 36, 18), (1, 1, False)); self.assertEqual(o.share('tennis', 73, 37), (2, 2, False)); self.assertEqual(o.share('tennis', 55, 37), (3, 1, True)); self.assertEqual(o.share('soccer', 100, 60), (1, 1, False))
    def test_court_keeps_its_bearing_and_fits(self):
        for deg in (0, 30, 77, 120):
            c = o.court(turned(box(-9, -18, 9, 18), deg), 'tennis', 'yes'); k, x, n, b, l, w, i, j, turn, L, W, f = c
            self.assertEqual((k, i, j, turn, f), ('tennis', 1, 1, 0, 1)); self.assertLess(min(abs(b - deg) % 180, 180 - abs(b - deg) % 180), 1.1); self.assertAlmostEqual(l, 36, 1); self.assertLessEqual(L, l); self.assertLessEqual(W, w)
    def test_small_and_strange_outlines(self):
        self.assertIsNone(o.court(box(0, 0, 9, 4), 'tennis')); self.assertIsNone(o.court(box(0, 0, 30, 15), 'chess')); self.assertEqual(o.court(box(0, 0, 14, 15), 'basketball')[-1], 2)
        c = o.court(box(0, 0, 50, 30), 'soccer'); self.assertLess(c[9], 50); self.assertLess(c[10], 30)
    def test_ball_field_has_home_at_its_square_corner(self):
        arc = [(90 * math.cos(t), 90 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 24)]; k, x, n, b, reach, base, lit = o.court(Polygon([(0, 0), *arc]), 'baseball')
        self.assertLess(math.hypot(x, n), 1); self.assertLess(abs(b - 45), 3); self.assertEqual((round(reach), base, lit), (90, 27.4, 0))
    def test_home_behind_a_corner_that_is_cut_off(self):
        # the backstop cuts 9 m off the corner at home, and the arc ends in a square corner of its own beside the foul line
        arc = [(60 * math.cos(t), 60 * math.sin(t)) for t in np.linspace(math.radians(12), math.pi / 2, 24)]; g = Polygon([(9, 0), (60, 0), *arc, (0, 9)])
        for deg in (0, 90, 200):
            q = turned(g, deg); k, x, n, b, reach, base, lit = o.court(q, 'softball'); self.assertLess(abs((b - 45 - deg + 180) % 360 - 180), 5)
            self.assertAlmostEqual(math.hypot(x, n), 9 * math.sqrt(.5) + 10, delta=.5); self.assertTrue(q.contains(Point(x, n))); self.assertAlmostEqual(reach, 60 - math.hypot(x, n), delta=1.5)      # the plate is 10 m in front of the backstop
        self.assertEqual(len(list(o.cut_corners(Polygon([(30, 0), (60, 0), (60, 60), (0, 60), (0, 30)])))), 3)      # one cut 21 m deep is no corner any more
    def test_a_home_plate_the_city_gives(self):
        g = box(0, 0, 100, 100); c = o.court(g, 'baseball'); q = {'Old Stadium': {'home': [90, 90], 'to': 225}}; d = o.told_home(c, g, q); self.assertEqual((d[0], d[1], d[2], d[3], d[4], d[5]), ('baseball', 90, 90, 225, round(90 * math.sqrt(2)), 27.4))
        self.assertEqual(o.told_home(c, box(200, 0, 300, 100), q), c); t = o.court(box(0, 0, 18, 36), 'tennis'); self.assertEqual(o.told_home(t, g, q), t)
    def test_track_counts_lanes(self):
        ring = lambda r: LineString([(0, -42), (0, 42)]).buffer(r, 32); c = o.court(shapely.difference(ring(46.2), ring(36.5)), 'running'); self.assertEqual((c[0], c[6]), ('track', 8))
    def test_what_the_city_knows_of_a_court(self):
        g = box(0, 0, 100, 60); q = dict(masts=[[110, 30]], turf=['Field 9'], fenced=['softball'])
        self.assertEqual(o.known(['soccer', 0, 2], g, 'Field 9', q)[-1], 2 | 5 | 8); self.assertEqual(o.known(['softball', 0, 1], g, '', dict(q, masts=[[200, 30]]))[-1], 17); self.assertEqual(o.known(['soccer', 0, 0], g, '', {})[-1], 0)
    def test_grounds_gather_and_name(self):
        rows = [(box(x, 0, x + 18, 36), o.court(box(x, 0, x + 18, 36), 'tennis')) for x in (0, 40, 400)]; g = o.grounds(rows, [(box(-50, -50, 200, 200), 'City Park'), (box(-5000, -5000, 5000, 5000), 'Everything')])
        self.assertEqual([(q['n'], q['k']) for q in g], [('City Park', {'tennis': 2}), ('Everything', {'tennis': 1})])

class Trails(unittest.TestCase):
    def test_joined_measured_and_read_back(self):
        rows = [(LineString([(0, 0), (600, 0)]), 'Creek Greenway', 'path', 'gravel'), (LineString([(600, 0), (600, 600)]), 'Creek Greenway', 'cycleway', 'paved'), (LineString([(0, 0), (2000, 0)]), 'Smith Road', 'track', ''), (LineString([(0, 9), (2000, 9)]), 'Snowmobile Loop', 'track', ''), (LineString([(0, 0), (90, 0)]), 'Short Cut', 'path', '')]
        t = o.trails(rows, box(-10, -10, 5000, 5000), skip='Snowmobile'); self.assertEqual([(q['n'], q['m'], q['h']) for q in t], [('Creek Greenway', 1200, .5)])
        p = np.array(t[0]['p'][0]).reshape(-1, 2).cumsum(0) * 2; self.assertAlmostEqual(LineString(p).length, 1200, delta=6)
        self.assertEqual(o.trails([(LineString([(0, 0), (900, 0)]), 'Phase I', 'path', '')], box(-10, -10, 5000, 5000), call={'Phase I': 'Greenway'})[0]['n'], 'Greenway')
    def test_a_piece_that_is_not_open(self):
        rows = [(LineString([(0, 0), (2000, 0), (2000, 1000)]), 'Rail Trail', 'path', ''), (LineString([(2000, 1500), (2000, 2500)]), 'Rail Trail', 'path', '')]; way = lambda q: LineString(np.array(q).reshape(-1, 2).cumsum(0) * 2)
        t = o.trails(rows, box(-10, -10, 5000, 5000), shut={'Rail Trail': {'from': [2003, 200], 'to': [600, 4]}})[0]; self.assertEqual(t['m'], 4000)
        self.assertEqual([list(way(q).coords) for q in t['x']], [[(600, 0), (2000, 0), (2000, 200)]]); self.assertEqual(sorted(round(way(q).length) for q in t['p']), [600, 800, 1000])
        self.assertNotIn('x', o.trails(rows, box(-10, -10, 5000, 5000))[0])
        for bad in ({'Rail Trail': {'from': [600, 0], 'to': [2000, 2000]}}, {'Other': {'from': [0, 0], 'to': [1, 1]}}): self.assertRaises(SystemExit, o.trails, rows, box(-10, -10, 5000, 5000), shut=bad)

class Docks(unittest.TestCase):
    lake = box(-500, 0, 500, 1000)
    def test_a_mark_on_the_shore_becomes_a_dock_over_the_water(self):
        d = o.typical([Point(0, 0), Point(300, -200)], [self.lake], []); self.assertEqual(len(d), 1); self.assertGreater(d[0].intersection(self.lake).length, 7); self.assertLess(abs(d[0].coords[-1][0]), 1)
        self.assertEqual(o.typical([Point(0, 0)], [self.lake], [LineString([(1, 0), (1, 20)])]), [])
    def test_a_boat_lies_in_open_water_beside_the_dock(self):
        line = LineString([(0, -2), (0, 22)]); deck = line.buffer(.95, cap_style='flat'); x, n, b = o.beside(line, .95, self.lake, deck)
        hull = detail._box(np.array([x, n]), np.array([math.cos(b), math.sin(b)]), np.array([-math.sin(b), math.cos(b)]), 3.6, 1.2); self.assertFalse(hull.intersects(deck)); self.assertTrue(self.lake.contains(hull)); self.assertLess(hull.distance(deck), 1.2)
        self.assertIsNone(o.beside(LineString([(0, 0), (0, 4)]), .95, self.lake, deck))
    def test_groups_and_spine(self):
        self.assertEqual(o.groups([box(0, 0, 9, 1), box(9, 0, 10, 9), box(50, 0, 60, 1)]), [[0, 1], [2]]); l, h = o.spine(box(0, 0, 2, 20)); self.assertAlmostEqual(l.length, 20); self.assertAlmostEqual(h, 1); self.assertIsNone(o.spine(box(0, 0, 30, 60))[0])
    def test_marina_takes_the_nearest_listing(self):
        m = o.marinas([(box(0, 0, 100, 100), ''), (box(900, 0, 999, 99), 'Yacht Club')], [('Bay Marina', 120, 50), ('Far Marina', 5000, 0)], {'Bay Marina': 'Shelter Bay'}, ['Far Marina']); self.assertEqual([q[0] for q in m], ['Shelter Bay', 'Yacht Club', 'Far Marina'])

class Makers(unittest.TestCase):
    def row(self, n, k='winery', at=(0, 0), c=.99, street='1 Hill Rd', web=(), **q): return dict(id=n, names={'primary': n}, basic_category=k, confidence=c, at=at, addresses=[{'freeform': street, 'locality': 'Naramata'}], websites=list(web), **q)
    def test_kinds_doubles_and_what_the_city_says(self):
        rows = [self.row('Hill Winery'), self.row('Hill Winery Ltd', c=.96), self.row('Oak Cider Co', 'brewery', street='2 Hill Rd'), self.row('Bee Meadery', street='3 Hill Rd'), self.row('Valley Wine Tours', street='4 Hill Rd'), self.row('Doubtful Winery', c=.6), self.row('Known Winery', c=.6, street='5 Hill Rd'), self.row('Shut Winery', operating_status='permanently_closed'), self.row('U Brew')]
        got = o.makers(rows, lambda q: True, {'also': ['Known Winery'], 'skip': ['U Brew'], 'call': {'Known Winery': 'Known Estate'}}); self.assertEqual([(q['k'], q['n']) for q in got], [('cidery', 'Oak Cider Co'), ('meadery', 'Bee Meadery'), ('winery', 'Hill Winery'), ('winery', 'Known Estate')]); self.assertEqual(got[0]['a'], '2 Hill Rd, Naramata'); self.assertEqual(o.makers(rows, lambda q: True, {'vague': ['Nara']})[0]['a'], '2 Hill Rd')
    def test_places_to_go(self):
        self.assertEqual([o.visit_kind(*q) for q in (('Hill RV Park', 'rv_park'), ('Hill Bible Camp', 'campground'), ('Hill Arena', None), ('Hill Arena Skate Shop', None), ('Hill Dog Park', 'park'), ("Hill Farmers' Market", 'farmers_market'), ('Hill Fruit Stand', 'farmers_market'), ('Hill Curling Club', None))], ['campground', None, 'arena', None, 'dogpark', 'market', None, 'curling'])
        sq = lambda x, s: box(x, 0, x + s, s); rows = [self.row('Lake Camp', 'campground', (50, 50), .5, web=['https://lakecamp.ca']), self.row('Next Camp', 'campground', (400, 0)), self.row('Doubtful Camp', 'campground', (900, 0), .5), self.row('Off Leash Dog Park', 'dog_park', (2050, 20), .5), self.row('Ridge Disc Golf Course', 'sport_field', (5000, 0))]
        got = o.visits([('campground', sq(0, 100), '', {'capacity': '40'}), ('campground', sq(6000, 100), '', {}), ('dogpark', sq(2000, 40), 'Dog Run', {}), ('dogpark', sq(3000, 10), 'Yard', {})],
            [(Point(8000, 0), '', {'website': 'https://camps.ca/REC1'}), (Point(8050, 0), '', {'website': 'https://camps.ca/REC1'}), (Point(9000, 0), '', {}), (Point(9500, 0), '', {'website': 'https://camps.ca/REC2'})], rows, lambda q: True, [(sq(1990, 90), 'City Park'), (sq(9550, 90), 'Red Lake Recreation Site')], [(sq(8060, 50), 'Blue Lake')], {'note': {'Ridge Disc Golf Course': ['Shut for works', 'https://news.ca/ridge']}})
        self.assertEqual([(q['k'], q['n'], q.get('p'), q.get('c'), q.get('t')) for q in got], [('campground', 'Lake Camp', None, 40, None), ('campground', 'Next Camp', None, None, None), ('campground', 'Red Lake Recreation Site', None, None, None), ('campground', '', 'Blue Lake', None, None), ('discgolf', 'Ridge Disc Golf Course', None, None, 'Shut for works'), ('dogpark', '', 'City Park', None, None)])
        self.assertEqual(got[0]['u'], 'https://lakecamp.ca'); self.assertEqual(got[3]['u'], 'https://camps.ca/REC1')
    def test_what_has_closed_or_changed_its_name(self):
        rows = [self.row('Old Winery'), self.row('Shut Cider', street='2 Hill Rd'), self.row('Hill Winery', street='3 Hill Rd')]; say = {'call': {'Old Winery': 'New Winery'}, 'closed': {'Shut Cider': 'https://news.ca/shut'}}
        self.assertEqual([q['n'] for q in o.makers(rows, lambda q: True, say)], ['Hill Winery', 'New Winery']); self.assertEqual([q[0] for q in o.former(rows, lambda q: True, [say, {}])], ['Old Winery', 'Shut Cider'])
    def test_one_put_in_by_hand_stands_in_place_of_a_listing(self):
        say = {'add': {'New Brewing': {'k': 'brewery', 'at': [40, 0], 'a': '9 Hill Rd, Naramata', 'u': 'https://newbrewing.ca', 'from': ['https://guide.ca/new']}}}
        self.assertEqual(o.makers([], lambda q: True, say), [dict(k='brewery', n='New Brewing', x=40, y=0, a='9 Hill Rd, Naramata', u='https://newbrewing.ca')]); got = o.makers([self.row('New Brewing Co', 'brewery'), self.row('New Brewing', 'brewery', (9000, 0))], lambda q: True, say); self.assertEqual([(q['x'], q['a']) for q in got], [(40, '9 Hill Rd, Naramata'), (9000, '1 Hill Rd, Naramata')])
        self.assertRaises(SystemExit, o.makers, [], lambda q: False, say); self.assertRaises(SystemExit, o.makers, [], lambda q: True, {'add': {'New Bakery': {'k': 'bakery', 'at': [0, 0]}}})
    def test_only_a_place_s_own_page(self):
        self.assertEqual(o.own_page('Hill Winery', 'http://www.HillWinery.ca/?utm=1'), 'https://www.hillwinery.ca'); self.assertEqual(o.own_page('Hill Winery', 'https://www.news.ca/hill'), ''); self.assertEqual(o.own_page('Hill Winery', 'https://linktr.ee/hillwinery'), 'https://linktr.ee/hillwinery'); self.assertEqual(o.own_page('Kelowna Winery', 'https://kelownanews.com', {'kelowna'}), '')

class Listed(unittest.TestCase):
    L = dict(places=[dict(k='campground', n='Blue Lake Recreation Site', x=100, y=0, s='rec', c=5, t='Listed as closed for the winter on 1 May 2026', u='https://x/REC1'), dict(k='campground', n='Red Lake Recreation Site', x=5000, y=0, s='rec', c=2, u='https://x/REC2'), dict(k='school', n='Hill School', x=0, y=0, s='ed')])
    V = [dict(k='campground', n='Blue Lake Rec Site', x=0, y=0), dict(k='campground', n='Red Lake Campsite', x=0, y=9000, c=40), dict(k='library', n='Hill School', x=0, y=0)]
    def test_fills_what_the_map_has_and_adds_the_rest(self):
        got = o.listed(self.V, self.L); at = {(q['k'], q['n']): q for q in got}; self.assertEqual(len(got), 5)
        self.assertEqual(at['campground', 'Blue Lake Rec Site'], dict(k='campground', n='Blue Lake Rec Site', x=0, y=0, c=5, t='Listed as closed for the winter on 1 May 2026', b='rec'))   # the map's name and place, the list's pitches and note
        self.assertEqual(at['campground', 'Red Lake Recreation Site']['s'], 'rec'); self.assertEqual(at['campground', 'Red Lake Campsite'], self.V[1]); self.assertEqual(at['library', 'Hill School'], self.V[2])   # the same name far off, or of another kind, is another place
    def test_twice_comes_to_the_same_and_forgets_what_the_list_dropped(self):
        got = o.listed(self.V, self.L); self.assertEqual(o.listed(got, self.L), got); self.assertEqual(o.listed(got, {}), sorted(self.V, key=lambda q: (q['k'], q['n'].lower())))
        open_ = dict(places=[{k: v for k, v in self.L['places'][0].items() if k != 't'}]); self.assertNotIn('t', next(q for q in o.listed(got, open_) if q['n'] == 'Blue Lake Rec Site'))

class Owned(unittest.TestCase):
    T = [dict(n='Rim', m=1950, k='path', h=0, p=[[0, 0, 5, 5]]), dict(n='Creek', m=1000, k='path', h=0, p=[[0, 0, 5, 5]])]
    L = [dict(n='Creek', o='district', l=990, w='Bay Park', d='easy'), dict(n='Loop', m=1500, k='path', s='district', o='district', l=1490, p=[[0, 0, 9, 9]])]
    def test_facts_and_new_ones(self):
        got = o.owned(self.T, self.L); self.assertEqual([t['n'] for t in got], ['Rim', 'Loop', 'Creek']); self.assertEqual((got[2]['l'], got[2]['m'], got[2]['w']), (990, 1000, 'Bay Park')); self.assertNotIn('l', got[0]); self.assertNotIn('l', self.T[1])
        self.assertEqual(o.owned(got, self.L), got); self.assertEqual(o.owned(got, []), self.T)
    def test_a_name_that_does_not_fit_stops_it(self):
        with self.assertRaises(AssertionError): o.owned(self.T, [dict(n='Gone', l=5)])
        with self.assertRaises(AssertionError): o.owned(self.T, [dict(n='Rim', s='district', m=5, p=[])])

if __name__ == '__main__': unittest.main()
