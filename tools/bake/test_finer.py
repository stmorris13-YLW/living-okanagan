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
def baker():
    """bake.py is a program and cannot be imported: the few of its functions that lay shapes on the ground, by themselves"""
    import ast, shapely, mapbox_earcut as earcut; src = open(__file__.rsplit('/', 1)[0] + '/bake.py').read(); want = {'Mesh', 'tri_poly', 'polys', 'grid_cells', 'marks', 'halves', 'drape'}
    d = [n for n in ast.parse(src).body if getattr(n, 'name', '') in want]; assert {n.name for n in d} == want; g = dict(np=np, shapely=shapely, earcut=earcut); exec(compile(ast.Module(d, []), 'bake.py', 'exec'), g); return g
def test_halves_of_a_cell_are_the_two_drawn():
    import shapely; B = baker(); c = B['grid_cells'](0, 0, 40, 4); h = B['halves'](c); assert len(h) == 32 and len(B['halves'](c[:0])) == 0
    for i, q in enumerate(c):
        a, b = h[i], h[i + 16]; x0, n0, x1, n1 = q.bounds; assert abs(a.area - 50) < 1e-9 and abs(b.area - 50) < 1e-9 and shapely.union(a, b).equals(q)
        assert shapely.intersection(a, b).equals(shapely.LineString([(x1, n0), (x0, n1)]))      # south-east to north-west, as drawn() has it and a whole cell is cut
def test_a_shore_bends_with_the_ground():
    import ast, math; from scipy import ndimage; src = open(__file__.rsplit('/', 1)[0] + '/bake.py').read(); f = [n for n in ast.parse(src).body if getattr(n, 'name', '') == 'bent']; assert f
    w = np.zeros((40, 40)); w[:, :20] = 1.0; g = dict(np=np, math=math, ndimage=ndimage, RUNS=[(0, 0, None, w, None)], N_END=400, GX0=0, GN0=0, CELL=31.25); exec(compile(ast.Module(f, []), 'bake.py', 'exec'), g)
    a, b = np.array([[5., 10.], [150., 300.], [300., 5.]]), np.array([[110., 80.], [20., 300.], [390., 90.]]); A, B = g['bent'](a, b)      # two by the creek, one far from it
    assert (A[0] == a[0]).all() and (A[-1] == a[2]).all() and (B[-1] == b[2]).all() and len(A) == 6 + 5 + 1, len(A)
    at = np.vstack([A[1:6], A[7:11]]) / 31.25; assert (abs(at - np.round(at)).min(1) < 1e-9).all()                       # cut on the lines of the grid, and nowhere else
    n = np.hypot(*(B - A).T); assert np.allclose([n[:6].sum(), n[6:11].sum()], np.hypot(*(b - a)[:2].T)) and np.allclose(A[1:6], B[:5]) and np.allclose(A[7:11], B[6:10])      # end to end
def test_a_shore_beside_a_known_lake_bends_too():
    import ast, math; from scipy import ndimage; src = open(__file__.rsplit('/', 1)[0] + '/bake.py').read(); f = [n for n in ast.parse(src).body if getattr(n, 'name', '') == 'bent']
    g = dict(np=np, math=math, ndimage=ndimage, RUNS=[], N_END=400, GX0=0, GN0=0, CELL=31.25); exec(compile(ast.Module(f, []), 'bake.py', 'exec'), g)
    a, b = np.array([[5., 10.], [5., 200.]]), np.array([[110., 10.], [110., 200.]]); by = np.array([True, False]); assert len(g['bent'](a, b)[0]) == 2      # no creek, no lake: left whole
    A, B = g['bent'](a, b, by); assert len(A) == 5 and np.allclose(A[1:4, 0], [31.25, 62.5, 93.75]) and (A[4] == a[1]).all() and (B[4] == b[1]).all()
    assert np.allclose(g['bent'](a, b, by, 50.)[0][1:3, 0], [50, 100])      # a coarser grid, for the land far away
def test_nothing_takes_the_name_of_a_function():
    # bake.py is one long script: a list that is called what a function is called breaks the tiles that need the function, and only those
    import ast; body = ast.parse(open(__file__.rsplit('/', 1)[0] + '/bake.py').read()).body; defs = {f.name for f in body if isinstance(f, ast.FunctionDef)}
    main = [b for b in body if isinstance(b, ast.If) and '__main__' in ast.dump(b.test)]; names = {t.id for b in body if b not in main and not isinstance(b, ast.FunctionDef) for a in ast.walk(b) if isinstance(a, ast.Assign) for t in a.targets if isinstance(t, ast.Name)}
    assert not defs & names, defs & names
def test_shapes_cut_by_halves_lie_on_the_ground():
    import shapely; B = baker(); p = F.Patch((0, 0, 0, 0), hill, coarse); c = B['grid_cells'](0, 0, 1000, 96); t = shapely.STRtree(c); g = shapely.union(shapely.Point(480, 520).buffer(47), shapely.box(300, 300, 420, 333))
    def lay(halve):
        m = B['Mesh'](); B['drape'](m, g, c, t, 7, p.drawn, halve=halve); V = np.concatenate(m.v)[:, :3]; T = V[np.concatenate(m.i).reshape(-1, 3)]; a, b = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]
        M = T.mean(1); return (a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]).sum() / 2, np.abs(M[:, 2] - p.drawn(M[:, 0], M[:, 1])).max()
    (whole, off), (cut, on) = lay(False), lay(True); assert abs(whole - g.area) < .01 and abs(cut - g.area) < .01 and on < 1e-6 < off, (whole, cut, g.area, on, off)

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
