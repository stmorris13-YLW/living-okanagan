"""Tests for Kettle Valley: the surveyed ground, the trees' heights, what the City adds, and the models. Nothing is fetched.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_kettle.py"""
import os, pickle, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import numpy as np, shapely
import landmarks as L, measured, more, terrain
from geo import city_files, inv, to_local
X0, N1 = -22000, 50000

def test_fade():
    assert list(terrain.fade([0, terrain.FADE, 9999])) == [1, 0, 0] and terrain.fade(terrain.FADE / 2) == .5
    f = terrain.fade(np.linspace(0, terrain.FADE, 50)); assert (np.diff(f) <= 0).all()

def ground(survey):
    """Kettle Valley and the towns of Kelowna. The land round Vernon has its own tests, in test_terrain.py"""
    real, land, terrain.survey, terrain.LAND = terrain.survey, terrain.LAND, survey, lambda *a: []
    try:
        with tempfile.TemporaryDirectory() as d: return terrain.GROUND(d, X0, N1), len(os.listdir(os.path.join(d, 'misc')))
    finally: terrain.survey, terrain.LAND = real, land

def test_ground_is_laid_where_it_belongs():
    plane = lambda lon, lat: 500 + (lon + 119.5) * 900 + (lat - 49.79) * 1200          # a slope: smoothing leaves it as it was
    blocks, kept = ground(plane); assert len(blocks) == kept == len(terrain.surveyed()) + len(terrain.surveyed('lidar_ground'))      # Kettle Valley first, then the towns
    r, c, z, w = blocks[0]; assert z.shape == w.shape and np.isfinite(z).all() and w.min() == 0 and w.max() == 1
    area = to_local(terrain.surveyed()[0][1])
    for x, n in ((-1450, -10400), area.buffer(-60).representative_point().coords[0]):
        i, j = int((N1 - n) // 10) - r, int((x - X0) // 10) - c; lon, lat = inv(X0 + (j + c + .5) * 10, N1 - (i + r + .5) * 10)
        assert w[i, j] == 1 and abs(z[i, j] - plane(lon, lat) + terrain.LOWER) < .05, (x, n, z[i, j])
    edge = np.concatenate([w[0], w[-1], w[:, 0], w[:, -1]]); assert edge.max() < .01, 'a step at the edge of the block'
    assert area.contains(shapely.Point(-1450, -10400))

def test_holes_in_the_survey_are_left_alone():
    def holed(lon, lat): z = np.full(lon.shape, 500.0); z[(lon > -119.52) & (lon < -119.515)] = np.nan; return z
    r, c, z, w = ground(holed)[0][0]; assert np.isfinite(z).all() and np.isfinite(w).all() and abs(z[w > 0] - 500 + terrain.LOWER).max() < 1e-6 and (w == 0).any()

def test_canal_at_oyama():
    g = more.canal_banks(); assert g.is_valid; rows = more.CANAL; assert all(a[2] > b[2] and 8 < a[1] - a[0] < 22 for a, b in zip(rows, rows[1:]))      # north to south, no wider than the survey shows
    north, south = shapely.box(7000, 24966, 9000, 26000), shapely.box(7000, 23000, 9000, 24788)
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/osm'); real, more.shapes = more.shapes, fake()
        try:
            for lakes, ok in (([(north, 'lake', 'Kalamalka Lake'), (south, 'lake', 'Wood Lake')], True), ([(north.union(shapely.box(7000, 24860, 9000, 24900)), 'lake', 'Kalamalka Lake'), (south, 'lake', 'Wood Lake')], False)):
                pickle.dump({'road': [], 'water': lakes, 'area': FARM}, open(d + '/osm/layers.pkl', 'wb'))
                try: w = more.MORE(d)['water']
                except RuntimeError: assert not ok; continue
                assert ok and len(w) == 1 and w[0][2] == 'Oyama Canal' and w[0][0].distance(north) == w[0][0].distance(south) == 0 and w[0][0].intersection(north.union(south)).area < 1
                assert all(w[0][0].intersection(k).area > .1 for k in (north, south)), 'the canal only touches a lake: a sliver of land, and a shore wall on it, can close its mouth'
        finally: more.shapes = real

def test_standing():
    name, area = terrain.surveyed()[0]; x, y = area.representative_point().coords[0]
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/misc'); h = np.zeros((40, 40), 'u1'); h[20, 20] = 62; h[5:9, 5:9] = 255        # a tree of 6.2 m, and a gap
        s = 1e-5; np.savez_compressed(f"{d}/misc/standing_{name.lower().replace(' ', '_')}.npz", h=h, at=np.array([s, 0, x - 20.5 * s, 0, -s, y + 20.5 * s]), crs='EPSG:4326')
        got = terrain.standing(d, [x, x + 2 * s, x + 8 * s, x - 14 * s, -119.49], [y, y, y, y + 14 * s, 49.9])
        assert abs(got[0] - 6.2) < .01 and abs(got[1] - 6.2) < .01 and got[2] == 0 and np.isnan(got[4]), got

FARM = [(shapely.box(-9500, -8800, -9200, -8400), 'park', 'Gellatly Nut Farm Regional Park', '')]      # the park that westside.py plants as an orchard
def fake(site=True):
    sq = lambda x, n, r: shapely.transform(shapely.box(x - r, n - r, x + r, n + r), lambda c: np.column_stack(inv(c[:, 0], c[:, 1])))
    def shapes(geo, name, layer, fields, within):
        return {'kettle_zoning': [(sq(-1400, -10240, 60), dict(DateAdopted=more.LEGACY if site else 0)), (sq(-1281, -10240, 60), dict(DateAdopted=more.LEGACY if site else 0)), (sq(-900, -10240, 60), dict(DateAdopted=None))],
                'kettle_humps': [(shapely.Point(*inv(-1165, -10315)), dict(TYPE='Raised Crosswalk')), (shapely.Point(*inv(-927, -9705)), dict(TYPE='Speed Cushion'))],
                'kettle_parks': [(sq(-1650, -10420, 100), dict(LOCATIONDESC='Quilchena Park')), (sq(-1095, -10825, 200), dict(LOCATIONDESC='Mountainside Park'))]}[name]
    return shapes
SURVEYED = {'osm_building': [(shapely.box(0, 0, 10, 10), '', '', '7.50', '', '')], 'part': []}      # in place of the City's survey of heights: test_measured.py
def run_more(**k):
    real, more.shapes = more.shapes, fake(**k); asked, measured.MEASURED = measured.MEASURED, lambda geo: SURVEYED
    try:
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(d + '/osm'); pickle.dump({'area': FARM, 'road': [(shapely.LineString([(-1800, -10500), (-1500, -10500)]), 5), (shapely.LineString([(-1800, -10400), (-1500, -10400)]), 8)]}, open(d + '/osm/layers.pkl', 'wb')); return more.MORE(d)
    finally: more.shapes, measured.MEASURED = real, asked

def test_what_the_city_adds():
    m = run_more(); assert set(m) == {'area', 'street', 'cover', 'road', 'water', *SURVEYED} and all(m[k] is v for k, v in SURVEYED.items()) and all(g.distance(shapely.Point(-1650, -10400)) > 5000 for g, *_ in m['road'])      # the one road is a walkway at Gyro Beach
    assert [a[1] for a in m['area']] == ['construction', 'playground', 'grass', 'orchard', 'grass', 'grass', 'grass'] and 28000 < m['area'][0][0].area < 30500                 # two lots a metre apart are one site
    assert [(round(x), round(n), k) for x, n, k, _ in m['street']] == [(-1165, -10315, 'crossing')]
    assert {c for _, c in m['cover']} == {'grass'}; lawn = shapely.union_all([g for g, _ in m['cover']])
    assert lawn.area > 8000 and lawn.bounds[0] >= -1751 and lawn.bounds[2] <= -1549                               # the mown park, not the hillside
    assert lawn.distance(shapely.LineString([(-1800, -10500), (-1500, -10500)])) > 8 and lawn.intersects(shapely.LineString([(-1800, -10400), (-1500, -10400)]))      # clear of a street, not of a path

def test_no_site_is_an_error():
    try: run_more(site=False)
    except RuntimeError as e: assert 'Legacy' in str(e)
    else: raise AssertionError('a missing site went unnoticed')

def test_models_follow_the_slope():
    land = lambda x, n: 500 + (np.asarray(x) + 1650) * .06 - (np.asarray(n) + 10440) * .05
    ours = [m for m in L.MODELS if m.get('land')]; assert len(ours) >= 3
    for m in ours:
        x, n = (m['lon'] - L.LON) * L.M_LON, (m['lat'] - L.LAT) * L.M_LAT; g = float(land(x, n)); V = np.vstack([np.asarray(p[0]) for p in m['pieces'](x, n, g, land)])
        assert np.isfinite(V).all() and (V[:, 2] - land(V[:, 0], V[:, 1])).max() < 18, m['name']
        low = V[:, 2] - land(V[:, 0], V[:, 1]); assert low.min() < .05, (m['name'], 'floats')

def test_school_is_as_high_as_the_survey_has_it():
    m = next(m for m in L.MODELS if m['name'] == 'Chute Lake Elementary'); P = m['pieces'](0.0, 0.0, 493.0); V = np.vstack([np.asarray(p[0]) for p in P])
    assert 505.0 < V[:, 2].max() < 506.5 and shapely.Polygon(m['outline']).buffer(2.5).contains(shapely.MultiPoint(V[:, :2])) and shapely.Polygon(m['outline']).is_valid
    panels = [np.asarray(p[0]) for p in P if len(np.asarray(p[0])) and np.ptp(np.asarray(p[0])[:, 0]) < 4 and np.ptp(np.asarray(p[0])[:, 2]) < 1]; assert len(panels) == 16

def test_cards():
    c = city_files(os.path.join(HERE, '..')); area = to_local(terrain.surveyed()[0][1]).buffer(60); at = {m['name']: m for m in c['landmarks']}; assert len(at) == len(c['landmarks'])
    for n in ('Quilchena Park', 'Quilchena Park slide', 'Quilchena Park splash park', 'Kettle Valley Village Centre', 'Chute Lake Elementary', 'Kettle Valley Legacy site', 'Jewel Park', 'Jewel Park play train', 'Curlew Park playground'): assert area.contains(shapely.Point(at[n]['at'])), n
    assert sum(bool(m.get('land') and m['name'] in at and area.contains(shapely.Point(at[m['name']]['at']))) for m in L.MODELS) >= 2
    for m in L.MODELS:
        if m.get('land') and m['name'] in at and area.contains(shapely.Point(at[m['name']]['at'])): assert 'reading' in at[m['name']]['about'] and 'representative' in at[m['name']]['about'], m['name']

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
