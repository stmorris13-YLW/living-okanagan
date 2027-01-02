"""Tests for beach.py. Run: .geo/venv-world/bin/python tools/bake/test_beach.py"""
import sys, numpy as np, shapely
from shapely.geometry import LineString, Point, Polygon, box
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import beach as B

LEVEL = 100.0
LAKE = box(-1000, -1000, 0, 1000)                      # water to the west, its edge along x = 0
SAND = box(0, -60, 25, 60)
def fine(sands=(SAND,), lines=(), high=103.0): return B.Fine(list(sands), LAKE, LEVEL, lambda boxes: list(lines), np.full((40, 40), high), -625.0, -625.0, 31.25)
def at(f, x, n=0.0): return float(f(np.array([float(x)]), np.array([float(n)]))[0])

def test_the_bed_goes_on_falling_from_the_shore():
    d = np.linspace(0, B.RUN, 60); assert B.fall(0) == 0 and (np.diff(B.fall(d)) > 0).all()
    f = fine(); z = [at(f, x) for x in (14, 6, -6, -14, -24, -34)]; assert all(a > b for a, b in zip(z, z[1:])), z
    assert LEVEL - .2 < at(f, 0) < LEVEL + .5 and at(f, -34) < LEVEL - 2, z

def test_sand_nobody_has_measured_rises_gently():
    f = fine(); assert abs((at(f, 16) - at(f, 4)) / 12 - B.DRY) < .02

def test_sand_follows_the_contours_where_there_are_some():
    lines = [(LineString([(x, -400), (x, 400)]), e) for x, e in ((0, 100.0), (10, 101.0), (20, 102.0), (30, 103.0))]; f = fine(lines=lines)
    assert abs(at(f, 10) - 101) < .15 and abs(at(f, 20) - 102) < .15, (at(f, 10), at(f, 20))

def test_each_of_two_lakes_has_beaches_at_its_own_level():
    """level may be a function of the place: the sand by the lower lake meets that one's water, and the other beach is as it was"""
    far = box(0, 340, 25, 400); low = lambda x, n: np.where(np.asarray(n) > 200, LEVEL - 4.2, LEVEL); f = B.Fine([SAND, far], LAKE, low, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25); one = fine()
    assert abs(at(f, 0, 370) - at(one, 0) + 4.2) < .1 and at(f, -34, 370) < LEVEL - 6.2 and at(f, 16, 370) > LEVEL - 4.2, (at(f, 0, 370), at(one, 0)); assert all(at(f, x) == at(one, x) for x in (-34, -6, 0, 6, 14))
    drowned = shapely.union_all(f.lower(by=99)); assert drowned.contains(Point(3, 0)) and not drowned.contains(Point(20, 370))

def test_when_a_lake_goes_down_the_ground_by_it_only_sinks_and_by_no_more():
    """the same shore with its lake 4.2 m lower, where nobody measured: no point rises, on the beach or behind it, and none sinks by more than the lake"""
    east = np.mgrid[0:40, 0:40][1] * 31.25 - 625; grid = lambda level: np.maximum(98 + east / 400, level + np.where(east <= 0, 0, 1.15)); f = lambda level, g: B.Fine([SAND], LAKE, level, lambda boxes: [], g, -625.0, -625.0, 31.25)
    x, n = np.meshgrid(np.linspace(-60, 200, 131), np.linspace(-200, 200, 101)); old = f(LEVEL, grid(LEVEL))(x, n); d = f(LEVEL - 4.2, grid(LEVEL - 4.2))(x, n) - old
    assert d.max() < .1 and -4.3 < d.min() < -4, (d.min(), d.max()); high = f(LEVEL, grid(LEVEL + 1))(x, n) - old; assert high.max() > .5, 'would not see ground that rose'

def test_the_rest_of_the_map_keeps_its_own_heights():
    f = fine(); x, n = np.meshgrid(np.linspace(-500, 500, 21), np.linspace(-500, 500, 21)); away = shapely.distance(shapely.points(x, n), SAND) > 150
    assert (f(x, n)[away] == 103).all() and fine(sands=()).z.shape[0] == 0 and at(fine(sands=()), 5) == 103

def walled():
    """a park on a wall, on ground that sags to the lake as the map's own squares do, with a beach 60 m up the shore; a survey sees the face of the wall for 6 m"""
    g = np.full((40, 40), 101.3); g[:, :21] = 100.0
    f = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], g, -625.0, -625.0, 31.25); old = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], g, -625.0, -625.0, 31.25)
    f.stand(box(-5, -300, 90, -120), box(-1000, -1000, -2, 1000), lambda x, n: np.where(x < 4, 99.5, 101.2)); return f, old
def test_a_lawn_behind_a_wall_stands_clear_of_a_full_lake():
    f, old = walled(); x, n = np.meshgrid(np.linspace(0, 40, 41), np.linspace(-295, -125, 60))
    assert (old(x, n) < LEVEL + .48).any(), 'nothing to put right'; assert abs(f(x, n) - 101.2).max() < .07, f(x, n).min()
def test_a_wall_leaves_beach_bed_and_the_rest_as_they_were():
    f, old = walled(); x, n = np.meshgrid(np.linspace(-60, 60, 61), np.linspace(-60, 60, 61)); assert (f(x, n) == old(x, n)).all()
    x, n = np.meshgrid(np.linspace(-60, -.1, 61), np.linspace(-320, 60, 90)); assert (f.bed(x, n) - old(x, n)).max() <= 1 / 32, 'the bed rose to the wall'
    x, n = np.meshgrid(np.linspace(150, 500, 30), np.linspace(-500, 500, 50)); assert (f(x, n) == old(x, n)).all()
    q = f.squares(-500, -500, 1000); assert abs(shapely.area(q).sum() - 1e6) < 1 and abs(shapely.union_all(q).area - 1e6) < 1
def test_ground_that_is_built_up_has_finer_squares_and_ends_where_it_should():
    f = fine(); x, n = np.meshgrid(np.linspace(-60, 400, 231), np.linspace(-200, 200, 201)); before, bed = f(x, n), f.bed(x, n); squares = len(f.z); by = lambda x, n, z: np.where((np.abs(n) < 22) & (x > 3), np.maximum(z, 107.0), z)
    f.raised(box(0, -25, 300, 25), by, lambda x, n: np.full(np.shape(x), 103.0)); on = (np.abs(n) < 18) & (x > 8) & (x < 300); off = (np.abs(n) > 27) | (x < -2)
    assert len(f.z) > squares and f.z.shape == f.bed_.shape and (f(x, n)[on] >= 107).all() and np.allclose(f(x, n)[off], before[off]) and np.allclose(f.bed(x, n)[off], bed[off]) and f.close(box(250, -5, 260, 5)) and not f.close(box(250, -5, 260, 5), False)      # no beach there
def test_a_wall_follows_every_bend_of_the_ground():
    """from the cut edges alone, straight between their ends, the ground is nowhere further off than half a step of a tile's heights, a sixteenth of a metre"""
    f, _ = walled(); a, b = np.array([[.3, -320.], [.3, 58.], [140., 10.]]), np.array([[.3, 58.], [140., 10.], [77., -200.]]); p, q = f.cut(a, b)
    off = lambda p, q: max(abs(f(*(p + (q - p) * t).T) - (f(*p.T) * (1 - t) + f(*q.T) * t)).max() for t in np.linspace(0, 1, 9))
    fine_ = lambda p, q: f.at[f.cell(*((p + q) / 2).T)[3], f.cell(*((p + q) / 2).T)[2]] >= 0; m = fine_(p, q); assert m.sum() > 50 and off(a, b) > .3 and off(p[m], q[m]) <= 1 / 32, (off(a, b), off(p[m], q[m]))
    k = f.at[f.cell(*np.array([[3.], [-200.]]))[3][0], f.cell(*np.array([[3.], [-200.]]))[2][0]]; f.z[k, 4, 4] += 1; m = np.array([[0., -218.75]]); c, d = f.cut(m + [.1, .1], m + [31., 31.2])      # a hump: its squares are folded along their diagonals
    assert off(m + [.1, .1], m + [31., 31.2]) > .5 and off(c, d) <= 1 / 32, 'not cut where a square is folded'
    assert (p[1:] == q[:-1]).all(1).sum() == len(p) - 1 and (p[0] == a[0]).all() and (q[-1] == b[-1]).all(), 'a hole in the wall'

def test_the_lawn_passes_into_a_beach_that_touches_it():
    f = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25); before = f.z.copy(); f.stand(box(0, -300, 90, -60), LAKE, lambda x, n: np.full(x.shape, 106.0))
    old = lambda x, n: f(x, n, f.bed_); x, n = np.meshgrid(np.linspace(1, 24, 12), np.linspace(-59, 59, 30)); assert abs(f(x, n) - old(x, n)).max() < .2, 'the sand rose with the lawn'
    assert (f.z[:len(before)] >= before - 1 / 16).all() and at(f, 20, -90) > 105.9 and f.stood.contains(shapely.Point(20, -90)) and f.close(box(10, -290, 11, -280))
    x = [at(f, 20, n) for n in np.arange(-90, -58, 1.0)]; assert abs(np.diff(x)).max() < .5, 'a step in the lawn'
def test_no_sand_is_left_dry_before_a_wall():
    """the bed of a beach runs on past its end: before a wall it goes down, before the beach it stays"""
    f = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25); before = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25); f.stand(box(0, -300, 90, -60), LAKE, lambda x, n: np.full(x.shape, 103.0)); low = LEVEL - .8; drawn = B.under([SAND], LAKE)
    x, n = np.meshgrid(np.linspace(-45, -.5, 40), np.linspace(-110, -60 - B.ENDS - 4, 30)); m = shapely.contains_xy(drawn, x, n); x, n = x[m], n[m]; assert (before(x, n) > low).any(), 'nothing to put right'; assert f.bed(x, n).max() < low - .5, f.bed(x, n).max()
    x, n = np.meshgrid(np.linspace(-45, -.5, 40), np.linspace(-56, 59, 40)); assert abs(f.bed(x, n) - before(x, n)).max() < .1, 'the beach lost its bed'
    x, n = np.full(9, -8.), np.linspace(-100, -78, 9); assert np.allclose(before(x, n) - f.bed(x, n), 3, atol=.1), '18 m from the sand the bed is 3 m lower'
def test_the_bed_never_rises_with_the_lawn():
    f, old = walled(); new = np.argwhere((f.at >= 0) & (old.at < 0)); assert len(new); up = 0
    for j, i in new:
        x, n = np.meshgrid(f.x0 + i * f.c + np.arange(B.K + 1) * f.c / B.K, f.n0 + j * f.c + np.arange(B.K + 1) * f.c / B.K); k = f.at[j, i]; high = f.z[k] > f.coarse(x, n) + .3; up += high.sum(); assert (f.bed_[k] <= f.coarse(x, n) + 1 / 16).all() and (f.bed_[k] <= f.coarse(x, n) - B.SINK + .1)[high].all(), 'in a new square the bed took the height of the lawn'
    assert up
    x, n = np.meshgrid(np.linspace(-60, 60, 60), np.linspace(-320, 60, 90)); assert (f.bed(x, n) - B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25)(x, n)).max() < .2
def test_a_wall_over_the_maps_own_squares_is_cut_where_they_bend():
    from lay import Ground
    H = 100 + np.random.default_rng(2).uniform(0, 3, (40, 40)); f = B.Fine([], LAKE, LEVEL, lambda boxes: [], H, 0., 0., 31.25); g = Ground(H, 0., 0., 31.25); a, b = np.array([[120.3, 130.2]]), np.array([[700.1, 811.]])
    off = lambda z, q, r: max(abs(z(*(q + (r - q) * t).T) - (z(*q.T) * (1 - t) + z(*r.T) * t)).max() for t in np.linspace(0, 1, 9)); assert off(g.drawn, *f.cut(a, b)) > .1 and off(g.drawn, *f.cut(a, b, 1)) < 1e-6; n = len(f.cut(a, b)[0]); assert n == 1 + sum(int(b[0, k] // 31.25) - int(a[0, k] // 31.25) for k in (0, 1)), n
def test_no_wall_between_ground_and_bed_away_from_the_park():
    foot = B.rims(box(0, 0, 50, 100), [box(-40, 0, 0, 100)], box(0, 0, 45, 30))[2]; assert abs(foot.length - 31) < .2, foot.length
def test_a_wall_follows_finer_ground_too():
    from finer import Patch, STEP
    f = B.Fine([], LAKE, LEVEL, lambda boxes: [], np.full((64, 64), 103.0), 0.0, 0.0, 31.25); rng = np.random.default_rng(1); p = Patch((0, 0, 0, 0), lambda x, n: 110 + 8 * np.sin(x / 17) * np.cos(n / 13), lambda x, n: np.full(np.shape(x), 103.0)); a, b = np.array([[120.3, 130.2], [700.1, 811.]]), np.array([[700.1, 811.], [640., 200.]])
    off = lambda q, r: max(abs(p.drawn(*(q + (r - q) * t).T) - (p.drawn(*q.T) * (1 - t) + p.drawn(*r.T) * t)).max() for t in np.linspace(0, 1, 7)); assert off(*f.cut(a, b)) > .5 and off(*f.cut(a, b, STEP)) < 1e-3, (off(*f.cut(a, b)), off(*f.cut(a, b, STEP)))
def test_a_square_folded_in_the_bed_alone_is_drawn_in_two():
    f, _ = walled(); c = np.array([[3.], [-200.]]); k = f.at[f.cell(*c)[3][0], f.cell(*c)[2][0]]; n = len(f.squares(-500, -500, 1000)); f.bed_ = f.bed_.copy(); f.bed_[k, 4, 4] += 1; assert len(f.squares(-500, -500, 1000)) > n
def test_walls_go_all_the_way_round_and_no_further():
    """ground on 100 m of shore, a bed beside part of it whose ends are no corner of the shore's: no hole, nothing twice"""
    land, stood = box(0, 0, 50, 100), box(0, 0, 45, 100); ring = lambda g: (lambda c: (c[:-1], c[1:]))(shapely.get_coordinates(g)); size = lambda p: np.hypot(*(p[1] - p[0]).T).sum()
    for a, b in ((0, 40), (0, 60), (30, 70)):
        bed = box(-40, a, 0, b); dry = shapely.union_all([land, bed]); bank, rim, foot = B.rims(land, [bed], stood); up, low, mid = B.upon(*ring(dry), bank), B.upon(*ring(dry), rim), B.upon(*ring(land), foot)
        assert abs(size(up) + size(low) - dry.length) < .3 and abs(size(low) - (80 + b - a)) < .3, 'the outline'; assert abs(size(mid) - (b - a)) < .3, ('from the ground down to the bed', a, b, size(mid))
        assert abs(np.concatenate(mid)[:, 0]).max() < .11
    assert not len(B.upon(*ring(land), shapely.LineString())[0]), 'no line is not every line'

def test_a_tile_is_cut_into_squares_once():
    f = fine(); q = f.squares(-500, -500, 1000); assert abs(shapely.area(q).sum() - 1e6) < 1 and abs(shapely.union_all(q).area - 1e6) < 1
    n = 1024 + 63 * int((f.at[4:36, 4:36] >= 0).sum()); assert n < len(q) <= n + 64 * len(f.z) and (shapely.get_num_coordinates(q) == 5).all() and f.close(box(-50, -50, 50, 50)) and not f.close(box(300, 300, 400, 400))

def test_every_piece_is_flat_so_nothing_shows_through():
    f = fine(lines=[(LineString([(4 + n % 3 * 5, -400), (9 - n % 2 * 6, 400)]), e) for n, e in enumerate((100.0, 101.0, 102.0))]); r = np.random.default_rng(2); bent = 0
    for g in f.squares(-500, -500, 1000):
        c = shapely.get_coordinates(g)[:4]; z = f(c[:, 0], c[:, 1])
        if g.area > 500: continue
        w = r.dirichlet((1, 1, 1)); m = w @ c[:3]; assert abs(f(m[:1], m[1:])[0] - w @ z[:3]) < 1e-9; bent += len(np.unique(c, axis=0)) == 3
    assert bent > 100, bent

def test_a_beach_in_ground_known_better_passes_into_that_ground():
    known = lambda x, n: 103 + .5 * np.sin(np.asarray(x, float) / 40); f = B.Fine([SAND], LAKE, LEVEL, lambda boxes: [], np.full((40, 40), 103.0), -625.0, -625.0, 31.25, known)
    x, n = np.meshgrid(np.linspace(-500, 500, 21), np.linspace(-500, 500, 21)); away = shapely.distance(shapely.points(x, n), SAND) > 150; assert np.allclose(f(x, n)[away], known(x, n)[away])
    q = f.squares(-500, -500, 1000, 3); assert abs(shapely.area(q).sum() - 1e6) < 1 and abs(shapely.union_all(q).area - 1e6) < 1 and abs(np.sqrt(shapely.area(q).max()) - 31.25 / 3) < .01
    g = f.over(lambda x, n: np.full(np.shape(x), 7.0)); assert at(g, 300) == 7 and at(g, 6) == at(f, 6) < 102

def test_strip_is_the_land_along_the_water():
    park = box(-20, -30, 80, 30); q = B.strip(park, LAKE, 8); assert q.area > 8 * 58 and q.bounds[0] >= -.01 and q.bounds[2] <= 8.01 and q.bounds[3] <= 35.01
    assert B.strip(box(60, -30, 90, 30), LAKE, 8).is_empty

def test_a_gap_between_sand_and_water_is_filled():
    g = B.joined(box(5, -40, 25, 40), LAKE); assert g.contains(Point(2.5, 0)) and not g.intersects(LAKE.buffer(-.1)) and B.joined(SAND, LAKE).area < 30      # no more than the corners rounded off

def test_the_filling_leaves_what_else_is_there_and_may_be_none_at_all():
    rock = box(1, -10, 4, 10); g = B.joined(box(5, -40, 25, 40), LAKE, [rock]); assert g.intersection(rock).area < 1e-6 and g.contains(Point(2.5, 20)) and not g.contains(Point(2.5, 0))
    none = B.polygons(B.joined(box(300, -60, 325, 60), LAKE)); assert none == [] and len(shapely.STRtree([]).query(box(0, 0, 9, 9), predicate='intersects')) == 0      # bake.py asks for what crosses a tile, of none too

def test_the_bed_reaches_out_from_the_beach_alone():
    u = B.under([SAND], LAKE); assert u.contains(Point(-B.RUN + 3, 0)) and not u.contains(Point(-B.RUN - 3, 0)) and not u.contains(Point(-5, 150)) and u.intersection(box(1, -99, 99, 99)).is_empty

def test_the_bed_sinks_away_beside_the_beach():
    f = fine(); front = at(f, -8); z = [at(f, -8, 60 + k) for k in (0, 12, 24, 38)]; assert abs(z[0] - front) < .15 and z[1] >= z[2] > z[3], (front, z)
    assert front > LEVEL - .7 and z[3] < LEVEL - 1.3 and at(f, 1, 60 + 38) > LEVEL - .5, z      # a low lake is some 1.2 m below a full one

def test_shallows_cover_all_of_the_sand_and_fade_out():
    f = fine(); o = lambda x, n=0.0: float(f.out(np.array([float(x)]), np.array([float(n)]))[0])
    assert o(1) == o(12) == o(24) == 255 and o(-4) == 255 and o(-B.RUN) == 0
    assert o(25 + 15.9) == 0 and o(10, 60 + 9 + 15.9) == 0 and 0 < o(25 + 12) < 255      # bake.py lays them 16 m round what `own` covers
    assert f.own.buffer(16).covers(SAND)

def test_nothing_wild_grows_under_a_full_lake():
    low = shapely.union_all(fine().lower()); assert low.covers(Point(-3, 0)) and low.covers(Point(2, 0)) and not low.covers(Point(100, 0))

def test_a_mapped_tree_out_in_the_water_is_astray():
    pond = box(50, 0, 60, 10).difference(box(54, 4, 56, 6)); assert B.astray([(-5, 0), (-.5, 0), (3, 0), (52, 2), (55, 5), (200, 5)], [[LAKE], [pond], []]).tolist() == [True, False, False, True, False, False]      # on the island in the pond it stands
    assert len(B.astray([], [[LAKE]])) == 0

def test_a_mapped_tree_stands_on_dry_ground():
    f, was = fine(), fine(); places = [(1.0, 0.0), (22.0, 30.0), (900.0, 900.0)]; assert at(f, 1) < LEVEL + .5 <= at(f, 22, 30), (at(f, 1), at(f, 22, 30))
    assert f.rooted(places) == 1 and at(f, 1) >= LEVEL + .5 and f.rooted(places) == 0      # the tree in the dry and the one off the beaches change nothing, and once is enough
    x, n = np.meshgrid(np.arange(-60, 60, 2.0), np.arange(-90, 90, 2.0)); up = f(x, n) - was(x, n); assert (up >= 0).all() and up.max() < 1.2 and not up[np.hypot(x - 1, n) > 16].any()
    assert np.allclose(f.bed(x, n) - was.bed(x, n), up)      # the bed under it too, or the tree would stand over the water

def test_ground_lifted_for_a_tree_leaves_no_crack():
    """by the last of the finer squares the ground stays what the map's own squares have it beside them"""
    f, was = fine(), fine(); j, i = np.argwhere(f.at >= 0)[-1]; x, n = f.x0 + (i + 1) * f.c - 1.0, f.n0 + (j + .5) * f.c; f.rooted([(x, n)], full=9.0); g = np.linspace(0, 1, 33); e = f.x0 + (i + 1) * f.c - 1e-9
    assert f.at[j, i + 1] < 0 and at(f, x, n) > at(was, x, n) and np.allclose(f(np.full(33, e), f.n0 + (j + g) * f.c), was(np.full(33, e), f.n0 + (j + g) * f.c), atol=1e-6)

def test_steep_squares_are_not_left_bent():
    r = np.random.default_rng(1); z = r.random((9, 9)) * 3; w = np.ones((9, 9), bool); t = lambda a: np.abs(a[:-1, :-1] + a[1:, 1:] - a[:-1, 1:] - a[1:, :-1])
    assert t(z).max() > 1 and t(B.untwist(z, w)).max() < .2 and (B.untwist(z, ~w) == z).all() and abs(B.untwist(z, w).mean() - z.mean()) < .2

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; import traceback; print('FAIL', k, '-', type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].line)
    sys.exit(1 if fails else 0)
