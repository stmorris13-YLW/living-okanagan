"""Tests for the surveyed ground along the lake and the creek (terrain.py). Nothing is fetched: the waters and the survey are made up.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_terrain.py"""
import functools, json, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import duckdb, numpy as np, shapely, shapely.geometry
import terrain
from geo import inv, to_local
X0, N1, WET = -22000, 59000, 300.0
BAKE = json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8'))
AREAS = {f['properties']['name']: to_local(shapely.make_valid(shapely.geometry.shape(f['geometry']))) for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features']}
back = lambda g: shapely.transform(g, lambda c: np.column_stack(inv(c[:, 0], c[:, 1])))
# a lake along the west of Pandosy and Lower Mission, and a creek into it
LAKE, CREEK = shapely.box(-1500, -7000, 0, 1000), shapely.box(0, -4720, 4000, -4700)

# a made-up reserve in the middle of Coldstream, and the pieces of land of "lidar_land"
RESERVE = AREAS['Coldstream'].representative_point().buffer(300); SHORES, terrain.shores = terrain.shores, lambda geo, names, reach: []      # the real lakes are not in this made-up water
REAL_RIVERS, terrain.rivers = terrain.rivers, lambda geo: []
PIECES = terrain.pieces(''); P = len(PIECES)
MUST, terrain.must = terrain.must, lambda: []      # the real ones are not on this made-up land

def ground(survey, names=('Okanagan Lake', 'Mission Creek'), make=None):
    real, terrain.survey = terrain.survey, survey
    try:
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(d + '/overture'); con = duckdb.connect(); con.execute('create table w (name varchar, wkb blob)')
            for n, g in zip(names, (LAKE, CREEK)): con.execute('insert into w values (?, ?)', [n, shapely.to_wkb(back(g))])
            con.execute(f"copy w to '{d}/overture/water.parquet' (format parquet)"); os.makedirs(d + '/misc'); json.dump([shapely.to_wkt(back(RESERVE))], open(d + '/misc/reserves.json', 'w')); return (make or terrain.GROUND)(d, X0, N1)
    finally: terrain.survey = real
def at(blocks, x, n):
    """how much each block counts there, and its height"""
    out = []
    for r, c, z, w in blocks:
        i, j = int((N1 - n) // 10) - r, int((x - X0) // 10) - c; out.append((float(w[i, j]), float(z[i, j])) if 0 <= i < w.shape[0] and 0 <= j < w.shape[1] else (0.0, np.nan))
    return out
def flat(lon, lat):
    """land at 350, water at WET"""
    q = shapely.get_coordinates(to_local(shapely.MultiPoint(np.column_stack([lon.ravel(), lat.ravel()])))); return np.where(shapely.contains_xy(LAKE, q[:, 0], q[:, 1]) | shapely.contains_xy(CREEK, q[:, 0], q[:, 1]), WET, 350.0).reshape(lon.shape)

@functools.cache
def whole(): return ground(flat)

def test_bands():
    b = whole(); assert len(b) == sum(len(BAKE[k]) for k in ('lidar_land', 'lidar', 'lidar_ground', 'lidar_along')); shore, creek = b[-2:]
    p = shapely.box(20, -7000, 380, -4500).intersection(AREAS['Lower Mission']).buffer(-40).representative_point()
    w, z = at([shore], p.x, p.y)[0]; assert w == 1 and abs(z - 350 + terrain.LOWER) < 1e-3, (p, w, z)
    assert at([creek], 1000, -4650)[0][0] == 1 and at([creek], 1000, -4710)[0][0] == 0, 'the creek itself is no ground'
    for r, c, z, w in b: assert np.concatenate([w[0], w[-1], w[:, 0], w[:, -1]]).max() < .01 and np.isfinite(z).all(), 'a step at the edge of a band'

def test_water_does_not_pull_its_shore_down():
    for r, c, z, w in whole()[P + len(BAKE['lidar']):]: assert abs(z[w > 0] - 350 + terrain.LOWER).max() < 1e-3

def test_each_town_by_its_name():
    first = P + len(BAKE['lidar']); b = whole()
    for k, n in enumerate(BAKE['lidar_ground']):
        p = shapely.difference(AREAS[n], shapely.union(LAKE, CREEK).buffer(60)).representative_point(); (w, z), = at([b[first + k]], p.x, p.y); assert w == 1 and abs(z - 350 + terrain.LOWER) < 1e-3, (n, w, z)
    assert not set(BAKE['lidar']) & set(BAKE['lidar_ground']), 'named twice'

def test_a_piece_of_land():
    """neighbourhoods that lie together are one piece, with the land between them; none of it on a reserve"""
    (r, c, z, w), *more = ground(flat, make=terrain.LAND); assert {g.geom_type for g in PIECES} == {'Polygon'}, 'in pieces, with a step of ground between them'
    for q, g in zip(BAKE['lidar_land'], PIECES):
        for n in q['areas']: assert g.buffer(1).contains(AREAS[n]), n
    assert len(more) == P - 1 and all(b[3].max() == 1 for b in more)
    names = {n for q in BAKE['lidar_land'] for n in q['areas']}; assert not names & (set(BAKE['lidar']) | set(BAKE['lidar_ground'])), 'named twice'
    i, j = np.indices(w.shape); x, n = X0 + (c + j + .5) * 10, N1 - (r + i + .5) * 10; on = lambda g: shapely.contains_xy(g, x, n)
    assert terrain.MARGIN >= 60, 'outlines differ by tens of metres'; assert not w[on(RESERVE.buffer(59))].any(), 'the ground of a reserve moved'
    assert not w[~on(PIECES[0].buffer(terrain.FADE + 20))].any() and (w[on(PIECES[0]) & ~on(RESERVE.buffer(terrain.MARGIN + terrain.FADE + 30))] == 1).all()
    assert max(abs(np.diff(w, axis=k)).max() for k in (0, 1)) < .08, 'a step'; assert abs(z[w > 0] - 350 + terrain.LOWER).max() < 1e-3

def test_the_land_lies_the_right_way_round():
    """a slope up to the north and the east, read in several goes, is that slope in every one"""
    def slope(lon, lat): q = shapely.get_coordinates(to_local(shapely.MultiPoint(np.column_stack([lon.ravel(), lat.ravel()])))); return (400 + q[:, 0] * .003 + q[:, 1] * .01).reshape(lon.shape)
    (r, c, z, w), *_ = ground(slope, make=terrain.LAND); i, j = np.indices(w.shape); assert min(w.shape) > 1000, 'read in one go'
    m = np.s_[20:-20, 20:-20]; assert abs(z - (400 + (X0 + (c + j + .5) * 10) * .003 + (N1 - (r + i + .5) * 10) * .01 - terrain.LOWER))[m].max() < .1

def test_a_reserve_that_is_missing_stops_the_bake():
    """every reserve beside the land is known by a point in it; outlines without one of them are not taken"""
    points = MUST(); assert len(points) >= 3; near = [shapely.Point(p).buffer(50) for p in points]
    def read(shapes):
        with tempfile.TemporaryDirectory() as d: os.makedirs(d + '/misc'); json.dump([shapely.to_wkt(back(g)) for g in shapes], open(d + '/misc/reserves.json', 'w')); return terrain.reserves(d)
    made, terrain.must = terrain.must, MUST
    try:
        assert len(read(near)) == len(near)
        for k in range(len(near)):
            try: read(near[:k] + near[k + 1:])
            except SystemExit as e: assert str(points[k][0]) in str(e)
            else: raise AssertionError('went on without one')
    finally: terrain.must = made

def test_the_land_round_a_lake():
    """a lake in "around" is in the piece with its shore; one that the map does not have stops the bake"""
    lake = shapely.box(20000, -3000, 21000, 0)
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/overture'); con = duckdb.connect(); con.execute('create table w (name varchar, wkb blob)'); con.execute('insert into w values (?, ?)', ['Wood Lake', shapely.to_wkb(back(lake))]); con.execute(f"copy w to '{d}/overture/water.parquet' (format parquet)")
        (g,) = SHORES(d, ['Wood Lake'], 800); assert g.contains(lake.buffer(780)) and not g.intersects(shapely.Point(20500, 830))
        try: SHORES(d, ['Another Lake'], 800)
        except SystemExit as e: assert 'Another Lake' in str(e)
        else: raise AssertionError('went on without the lake')

def test_land_that_was_not_flown():
    """where the survey stops, the ground goes over into the tiles' without a step"""
    edge = PIECES[0].representative_point().x; half = lambda lon, lat: np.where(shapely.get_coordinates(to_local(shapely.MultiPoint(np.column_stack([lon.ravel(), lat.ravel()]))))[:, 0].reshape(lon.shape) < edge, flat(lon, lat), np.nan)
    (r, c, z, w), *_ = ground(half, make=terrain.LAND); assert np.isfinite(z).all() and w.max() == 1 and max(abs(np.diff(w, axis=k)).max() for k in (0, 1)) < .08
    assert not w[:, int((edge - X0) // 10) - c + 2:].any()

def test_a_lake_on_a_reserve_is_left_with_it():
    pond, lake = RESERVE.centroid.buffer(200), shapely.box(*RESERVE.centroid.buffer(4000).bounds)      # one all on it, one hardly
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/overture'); os.makedirs(d + '/misc'); con = duckdb.connect(); con.execute('create table w (wkb blob)'); json.dump([shapely.to_wkt(back(shapely.box(*RESERVE.bounds)))], open(d + '/misc/reserves.json', 'w'))
        for g in (shapely.union(pond, shapely.box(RESERVE.centroid.x, RESERVE.centroid.y, RESERVE.centroid.x + 600, RESERVE.centroid.y + 50)), lake): con.execute('insert into w values (?)', [shapely.to_wkb(back(g))])
        con.execute(f"copy w to '{d}/overture/water.parquet' (format parquet)"); kept = shapely.union_all(terrain.reserves(d)); x, y = RESERVE.centroid.x, RESERVE.centroid.y
        assert kept.contains(shapely.Point(x + 590, y + 25)), 'a lake with two levels'; assert not kept.contains(shapely.Point(x + 3000, y)), 'all of a big lake kept for a corner of it'

def test_no_reserves_no_ground():
    """if nobody can say where the reserves are, the bake stops: it does not go on without them"""
    import overture_layers as o
    real = o.fetch, o.release; o.fetch, o.release = lambda *a: ('land_use', [{'class': 'park'}]), lambda: ''
    try:
        with tempfile.TemporaryDirectory() as d: terrain.reserves(d)
    except SystemExit as e: assert 'reserve' in str(e)
    else: raise AssertionError('went on')
    finally: o.fetch, o.release = real

def falling(lon, lat, cell=5):
    """a creek that falls 2 m in a kilometre to a lake at 342, with a log across it at 1,500 m, a hole in the survey at 2,500 and a bridge at 3,000; banks 3 m higher"""
    q = shapely.get_coordinates(to_local(shapely.MultiPoint(np.column_stack([lon.ravel(), lat.ravel()])))); x = q[:, 0]; z = 342 + np.maximum(x, 0) * .002
    z = z + 3.0 * ~shapely.contains_xy(CREEK, x, q[:, 1]) + 1.5 * (abs(x - 1500) < 25) + 2.5 * (abs(x - 3000) < 15); z[abs(x - 2500) < 60] = np.nan; return z.reshape(lon.shape)

def test_the_creek_runs_downhill():
    (r, c, z, w, bed), = ground(falling, make=terrain.CREEKS); i = int((N1 + 4710) // 10) - r; x = np.arange(20, 3960, 10); v = z[i, ((x - X0) // 10).astype(int) - c]
    assert (np.diff(v) >= -1e-6).all(), 'uphill on the way to the lake'
    off = v - (342 + x * .002 - terrain.LOWER); assert abs(off).max() < .8 and np.median(abs(off)) < .1, (abs(off).max(), np.median(abs(off)))
    assert bed[i, ((x - X0) // 10).astype(int) - c].all() and w[bed].min() >= 0 and (w > 0).sum() < bed.sum() * 12

def test_a_river_falls_from_one_lake_to_the_other():
    """a river that the map gives no name is known by a point on it, and falls to the lake it runs to; one that is not there stops the bake"""
    river, low = shapely.box(100, -48000, 130, -43000), shapely.box(-1000, -52000, 1000, -47990)
    def fall(lon, lat, cell=5): q = shapely.get_coordinates(to_local(shapely.MultiPoint(np.column_stack([lon.ravel(), lat.ravel()])))); return (338 + np.maximum(q[:, 1] + 48000, 0) * .0006 + 2.0 * ~shapely.contains_xy(river, q[:, 0], q[:, 1])).reshape(lon.shape)
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(d + '/overture'); os.makedirs(d + '/misc'); con = duckdb.connect(); con.execute('create table w (name varchar, wkb blob)')
        for n, g in ((None, river), ('Skaha Lake', low)): con.execute('insert into w values (?, ?)', [n, shapely.to_wkb(back(g))])
        con.execute(f"copy w to '{d}/overture/water.parquet' (format parquet)"); real = json.load; at = [115, -45000]
        terrain.json.load = lambda f: {'rivers': [{'at': at, 'to': 'Skaha Lake'}]} if f.name.endswith('bake.json') else real(f)
        try:
            (run, to), = REAL_RIVERS(d); assert abs(run.area - river.area) < 1 and abs(to.area - low.area) < 10
            at[0] = 900
            try: REAL_RIVERS(d)
            except SystemExit as e: assert 'rivers' in str(e)
            else: raise AssertionError('went on without the river')
        finally: terrain.json.load = real
        kept = terrain.rivers, terrain.survey, terrain.along; terrain.rivers, terrain.survey, terrain.along = lambda geo: [(run, to)], fall, lambda geo: ([], [])
        try: (r, c, z, w, bed), = terrain.CREEKS(d, X0, N1)
        finally: terrain.rivers, terrain.survey, terrain.along = kept
    j = int((115 - X0) // 10) - c; v = z[(N1 - np.arange(-43100, -47900, -100)) // 10 - r, j]; assert (np.diff(v) <= 1e-6).all() and abs(v[0] - (338 + 4900 * .0006 - terrain.LOWER)) < .1 and abs(v[-1] - 338.06 + terrain.LOWER) < .1, v

def test_what_keeps_the_old_heights_when_the_lake_goes_down():
    """on a reserve by the lower lake, and 60 m round it, every square keeps the heights of the elevation tiles; the change comes in over 250 m from there, and nothing is kept elsewhere"""
    here, north = shapely.box(-9000, -47000, -8000, -46000), shapely.box(-9000, 1000, -8000, 2000); real, terrain.reserves = terrain.reserves, lambda geo: [g.buffer(terrain.MARGIN) for g in (here, north)]
    try: k = terrain.KEPT('', X0, N1, (11100, 7000))
    finally: terrain.reserves = real
    at = lambda x, n: float(k[int((N1 - n) // 10), int((x - X0) // 10)]); assert all(at(x, n) == 1 for x, n in ((-8500, -46500), (-7950, -46500), (-8500, -47055))) and at(-7600, -46500) == 0 and 0 < at(-7800, -46500) < 1 and at(-8500, 1500) == 0
    assert max(abs(np.diff(k, axis=a)).max() for a in (0, 1)) < .07, 'a step'

def test_the_way_of_the_water():
    wet = np.zeros((9, 9), bool); wet[4, :] = True; wet[0, 0] = True; start = np.zeros_like(wet); start[:, 0] = True; start[0, 0] = False; far = terrain.downstream(wet, start)
    assert far[4, 0] == 0 and far[4, 8] == 8 and np.isinf(far[0, 0]) and np.isinf(far[2, 2])

def test_no_survey_without_the_water_layer():
    with tempfile.TemporaryDirectory() as d: assert terrain.along(d) == ([], [])

def test_a_name_that_is_not_there_stops_the_bake():
    try: ground(flat, ('Okanagan Lake', 'Another Creek'))
    except SystemExit as e: assert 'Mission Creek' in str(e)
    else: raise AssertionError('went on')

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
