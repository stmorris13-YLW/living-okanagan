"""Tests for the surveyed ground along the lake and the creek (terrain.py). Nothing is fetched: the waters and the survey are made up.
Run: CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/test_terrain.py"""
import json, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '../../../tools/bake'))
import duckdb, numpy as np, shapely, shapely.geometry
import terrain
from geo import inv, to_local
X0, N1, WET = -22000, 50000, 300.0
BAKE = json.load(open(os.path.join(HERE, '../bake.json'), encoding='utf8'))
AREAS = {f['properties']['name']: to_local(shapely.make_valid(shapely.geometry.shape(f['geometry']))) for f in json.load(open(os.path.join(HERE, '../areas.geojson'), encoding='utf8'))['features']}
back = lambda g: shapely.transform(g, lambda c: np.column_stack(inv(c[:, 0], c[:, 1])))
# a lake along the west of Pandosy and Lower Mission, and a creek into it
LAKE, CREEK = shapely.box(-1500, -7000, 0, 1000), shapely.box(0, -4720, 4000, -4700)

def ground(survey, names=('Okanagan Lake', 'Mission Creek')):
    real, terrain.survey = terrain.survey, survey
    try:
        with tempfile.TemporaryDirectory() as d:
            os.makedirs(d + '/overture'); con = duckdb.connect(); con.execute('create table w (name varchar, wkb blob)')
            for n, g in zip(names, (LAKE, CREEK)): con.execute('insert into w values (?, ?)', [n, shapely.to_wkb(back(g))])
            con.execute(f"copy w to '{d}/overture/water.parquet' (format parquet)"); return terrain.GROUND(d, X0, N1)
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

def test_bands():
    b = ground(flat); assert len(b) == len(BAKE['lidar_along']) + len(BAKE['lidar']); shore, creek = b[:2]
    p = shapely.box(20, -7000, 380, -4500).intersection(AREAS['Lower Mission']).buffer(-40).representative_point()
    w, z = at([shore], p.x, p.y)[0]; assert w == 1 and abs(z - 350 + terrain.LOWER) < 1e-3, (p, w, z)
    assert at([creek], 1000, -4650)[0][0] == 1 and at([creek], 1000, -4710)[0][0] == 0, 'the creek itself is no ground'
    for r, c, z, w in b: assert np.concatenate([w[0], w[-1], w[:, 0], w[:, -1]]).max() < .01 and np.isfinite(z).all(), 'a step at the edge of a band'

def test_water_does_not_pull_its_shore_down():
    for r, c, z, w in ground(flat)[:2]: assert abs(z[w > 0] - 350 + terrain.LOWER).max() < 1e-3

def test_the_spared_keep_their_ground():
    for n in BAKE['lidar_not']:
        for r, c, z, w in ground(flat)[:2]:
            X, N = np.meshgrid(X0 + (np.arange(c, c + w.shape[1]) + .5) * 10, N1 - (np.arange(r, r + w.shape[0]) + .5) * 10); m = shapely.contains_xy(AREAS[n], X, N); assert not m.any() or w[m].max() == 0, n

def test_no_survey_without_the_water_layer():
    with tempfile.TemporaryDirectory() as d: assert terrain.along(d) == ([], None, None)

def test_a_name_that_is_not_there_stops_the_bake():
    try: ground(flat, ('Okanagan Lake', 'Another Creek'))
    except SystemExit as e: assert 'Mission Creek' in str(e)
    else: raise AssertionError('went on')

if __name__ == '__main__':
    for k, f in list(globals().items()):
        if k.startswith('test_'): f(); print('ok', k)
