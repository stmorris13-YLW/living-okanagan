"""Tests for fine ground. Run: .geo/venv-world/bin/python tools/bake/test_finer.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, finer as F

CELL = 1000 / 32; G = np.fromfunction(lambda j, i: 400 + 3 * np.sin(i / 3) + 2 * np.cos(j / 4), (4 * 32 + 1, 4 * 32 + 1)); coarse = lambda x, n: F.bilinear(G, x, n, -1000, -1000, CELL)
hill = lambda x, n: np.where(np.asarray(x) > 1900, np.nan, 450 + 100 * np.exp(-((np.asarray(x) - 700) ** 2 + (np.asarray(n) - 900) ** 2) / 200 ** 2))

def test_no_crack_at_the_edge():
    p = F.Patch((0, 0, 1, 1), hill, coarse)
    for t in np.linspace(0, 2000, 97 * 2 - 1):       # every fine corner along each side lies on the coarse ground
        for x, n in ((t, 0), (t, 2000), (0, t), (2000, t)): assert abs(p.height(x, n) - coarse(x, n)) <= 1 / 16, (x, n, p.height(x, n), coarse(x, n))
def test_knows_the_hill():
    p = F.Patch((0, 0, 1, 1), hill, coarse); assert 547 < p.height(700, 900) < 550.1 and abs(p.height(1000, 900) - hill(1000, 900)) < 1
    assert abs(p.height(1950, 1000) - coarse(1950, 1000)) < 1.5            # nothing known there: the map's own ground
def test_water_and_dry_land():
    p = F.Patch((0, 0, 1, 1), lambda x, n: np.full(np.shape(x), 300.0), coarse, water=lambda x, n: np.where(np.asarray(x) < 500, 342.0, np.nan), floor=343.0)
    assert p.height(300, 1000) == 342 and p.height(800, 1000) == 343
def test_coarse_grid_follows():
    p = F.Patch((0, 0, 1, 1), hill, coarse); A = G.astype('f4').copy(); p.coarsen(A, -1000, -1000, CELL); at = lambda x, n: F.bilinear(A, x, n, -1000, -1000, CELL)
    for x, n in ((687.5, 906.25), (0, 0), (1000, 500)): assert abs(at(x, n) - p.height(x, n)) < 1e-3
    assert np.array_equal(A[:32], G.astype('f4')[:32]) and p.tile(1, 1) and not p.tile(2, 0) and p.holds(2000, 0) and not p.holds(2001, 0)
def test_meta_says_how_to_read_it():
    m = F.Patch((0, 0, 1, 0), hill, coarse).meta(); assert (m['w'] - 1) * m['cell'] == 2000 and (m['h'] - 1) * m['cell'] == 1000 and m['k'] == 2 and m['x0'] == 0
def test_cover_lies_on_the_drawn_points():
    p = F.Patch((0, 0, 1, 0), hill, coarse); assert 'cover' not in p.meta()
    p.lay(lambda x, n, z: np.stack([x / 2000, n / 1000, z * 0 + .5, z * 0 - 3])); assert p.cover.shape == (4, *p.mesh.shape) and p.meta()['cover'] == 4
    assert p.cover[0, 0, -1] == 255 and p.cover[0, 0, 0] == 0 and p.cover[1, -1, 0] == 255 and p.cover[1, 0, 9] == 0 and 120 < p.cover[2, 3, 3] < 136 and not p.cover[3].any()
def test_drawn_ground_is_two_flat_triangles_a_cell():
    p = F.Patch((0, 0, 1, 1), hill, coarse); c = p.cell; i, j = 66, 86; x, n = i * c, j * c; z = [float(p.mesh[j + b, i + a]) for a, b in ((0, 0), (1, 0), (0, 1), (1, 1))]
    for a, b, want in ((0, 0, z[0]), (1, 0, z[1]), (0, 1, z[2]), (.5, .5, (z[1] + z[2]) / 2), (.25, .25, z[0] / 2 + (z[1] + z[2]) / 4), (.75, .75, z[3] / 2 + (z[1] + z[2]) / 4)): assert abs(p.drawn(x + a * c, n + b * c) - want) < 1e-6, (a, b)
    assert np.isfinite(p.drawn(np.array([0, 2000.]), np.array([0, 2000.]))).all() and abs(p.drawn(700, 900) - p.height(700, 900)) < 1
def test_open_country_has_no_pavement():
    p = F.Patch((0, 0, 1, 0), hill, coarse); line = lambda a, b: np.linspace((a, 500), (b, 500), 20); assert not p.wild(line(1200, 1800))      # no cover known: a town like any other
    p.lay(lambda x, n, z: np.stack([z * 0, z * 0, z * 0, np.where(x > 1000, 1, 0)])); assert p.wild(line(1200, 1800)) and not p.wild(line(100, 900)) and p.wild(line(800, 1800)) and not p.wild(line(200, 1200))

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
