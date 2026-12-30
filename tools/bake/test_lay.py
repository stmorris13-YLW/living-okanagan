"""Tests for the streets laid on the drawn ground (lay.py). Run: python tools/bake/test_lay.py"""
import sys, numpy as np; sys.path.insert(0, __file__.rsplit('/', 1)[0])
import lay
rng = np.random.default_rng(4); C = 31.25
HILL = np.round(rng.normal(0, 1.2, (12, 12)).cumsum(0) * 16) / 16 + 400; G = lay.Ground(HILL, 0., 0., C)
def strip(x0, n0, x1, n1, w=8., step=24., mat=9):
    """a street the way bake.py draws one: two edges, a point every 24 m, each at height()"""
    p, q = np.array([x0, n0]), np.array([x1, n1]); L = np.hypot(*(q - p)); s = np.arange(0, L + step, step).clip(0, L); u = (q - p) / L; m = np.array([-u[1], u[0]]); c = p + s[:, None] * u; e = np.empty((2 * len(s), 2)); e[0::2], e[1::2] = c + m * w / 2, c - m * w / 2
    v = np.column_stack([e, G.smooth(e[:, 0], e[:, 1]), np.repeat(s, 2) * 4]); a = np.tile([mat, 0, 32, 5], (len(e), 1)).astype('u1'); a[1::2, 1] = 255; k = np.arange(len(s) - 1) * 2; return v, a, np.column_stack([k + 1, k + 3, k, k, k + 3, k + 2]).reshape(-1, 3)
def both(*m):
    v, a, i, n = [], [], [], 0
    for V, A, I in m: v.append(V); a.append(A); i.append(I + n); n += len(V)
    return np.concatenate(v), np.concatenate(a), np.concatenate(i)
STREETS = both(strip(20, 30, 330, 290), strip(300, 25, 40, 310, mat=11))

def test_nothing_strays_further_than_allowed():
    v, a, i = STREETS; assert lay.off(v[i], G).max() > .5, 'the made-up hill has no folds'
    for allow in (.25, .15): V, A, I = lay.laid(v, a, i, G, allow); low, high = lay.strays(V[I], G); assert low.max() <= allow + 1e-6 and high.max() <= lay.RISE + 1e-6, allow
def test_the_street_keeps_its_shape_and_its_order():
    v, a, i = STREETS; V, A, I = lay.laid(v, a, i, G, .25); area = lambda V, A, I, m: np.abs(lay.plan(V[I[A[I[:, 0], 0] == m]])).sum()
    for m in (9, 11): assert abs(area(V, A, I, m) / area(v, a, i, m) - 1) < 1e-3, m
    k = A[I[:, 0], 0]; assert (np.diff(k.astype(int)) >= 0).all() and set(k) == {9, 11}, 'one street has slipped under the other'
    assert (np.sign(lay.plan(V[I])) == np.sign(lay.plan(v[i]))[0]).all(), 'a piece is turned over'
def test_a_street_level_from_side_to_side_is_laid_too():
    v, a, i = STREETS; v = v.copy(); m = (v[0::2, :2] + v[1::2, :2]) / 2; v[0::2, 2] = v[1::2, 2] = G.smooth(m[:, 0], m[:, 1]); assert abs(v[:, 2] - G.smooth(v[:, 0], v[:, 1])).max() > .3
    V, A, I = lay.laid(v, a, i, G, .25); assert lay.off(V[I], G).max() <= .25 + 1e-6
def test_markings_run_on():
    v, a, i = strip(20, 30, 330, 290); V, A, I = lay.laid(v, a, i, G, .1); u = np.array([310, 260]) / np.hypot(310, 260); d = V[:, :2] - [20, 30]; s, t = d @ u, d @ np.array([u[1], -u[0]])
    assert abs(V[:, 3] - s * 4).max() < .3 and abs(A[:, 1] - (t / 8 + .5) * 255).max() < 2 and (A[:, [0, 2, 3]] == [9, 32, 5]).all()
def test_a_beach_is_left_alone():
    """cells drawn some other way, like the finer squares of a beach: nothing on them is moved, and all the rest is laid as ever"""
    but = np.zeros((11, 11), bool); but[2:5, 3:6] = True; g = lay.Ground(HILL, 0., 0., C, but); v, a, i = both(strip(20, 30, 330, 290, step=4), strip(300, 25, 40, 310, step=4, mat=11)); V, A, I = lay.laid(v, a, i, g, .1)
    on = lambda t: (lambda p: but[(p[..., 1] // C).astype(int), (p[..., 0] // C).astype(int)].any(1))(t[..., :2] * .99 + t[..., :2].mean(1, keepdims=True) * .01); was, now = v[i], V[I]
    k = lambda t: {tuple(np.round(q[:, :3], 6).ravel()) for q in t}; assert on(was).sum() > 20 and k(was[on(was)]) <= k(now), 'the beach was touched'
    assert lay.off(now[~on(now)], G).max() <= .1 + 1e-6 and len(I) < len(lay.laid(v, a, i, G, .1)[2])
def test_a_lighter_hand_in_the_hills():
    v, a, i = STREETS; v = v.copy(); m = (v[0::2, :2] + v[1::2, :2]) / 2; v[0::2, 2] = v[1::2, 2] = G.smooth(m[:, 0], m[:, 1]); deep = lay.strays(v[i], G)[0]; assert (deep > .5).sum() > 5
    V, A, I = lay.eased(v, a, i, G, 9.); assert len(I) == len(i) and abs(V[:, 2] - G.drawn(V[:, 0], V[:, 1])).max() < 1e-9 and (A[I] == a[i]).all() and np.allclose(V[I][..., [0, 1, 3]], v[i][..., [0, 1, 3]])      # nothing cut: only the heights are others
    before = lay.strays(V[I], G)[0]; V, A, I = lay.eased(v, a, i, G, .3); assert before.max() > .3 >= lay.strays(V[I], G)[0].max() - 1e-6 and len(i) < len(I) < len(lay.laid(v, a, i, G, .1)[2])
    k = A[I[:, 0], 0]; assert (np.diff(k.astype(int)) >= 0).all() and abs(np.abs(lay.plan(V[I])).sum() / np.abs(lay.plan(v[i])).sum() - 1) < 1e-3
    but = np.zeros((11, 11), bool); but[2:5, 3:6] = True; g = lay.Ground(HILL, 0., 0., C, but); V = lay.eased(v, a, i, g, 9.)[0]; near = lambda p: (p[:, 0] >= 3 * C) & (p[:, 0] <= 6 * C) & (p[:, 1] >= 2 * C) & (p[:, 1] <= 5 * C)
    k = lambda p: {tuple(q) for q in np.round(p[near(p), :3], 6)}; assert near(v).sum() > 5 and k(V) == k(v), 'a beach was touched'
def cracks(V, A, I, g=G):
    """how far each corner lies off an edge of the same material that runs past it, up or down"""
    P, n = np.unique(np.round(V[I.ravel()][:, :3] * 16), axis=0, return_inverse=True); P = P / 16; I = n.reshape(-1, 3); E = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), 1); E, n = np.unique(E, axis=0, return_counts=True); out = [0.]
    for p, q in P[E[n == 1]]:
        d = q - p; l = np.hypot(*d[:2]); s = ((P - p)[:, :2] @ d[:2]) / l ** 2; f = (s * l > .2) & ((1 - s) * l > .2) & (np.abs((P - p)[:, 0] * d[1] - (P - p)[:, 1] * d[0]) / l < .06); out += np.abs(P[f, 2] - p[2] - s[f] * d[2]).tolist()
    return np.array(out)
def test_no_cracks_between_a_piece_that_is_cut_and_one_that_is_not():
    one = strip(20, 30, 330, 290); one[0][0::2, 2] = one[0][1::2, 2] = G.smooth(*(one[0][0::2, :2] + one[0][1::2, :2]).T / 2); sew = lay.sewn
    for f, k, (v, a, i) in ((lay.eased, .3, one), (lay.laid, .25, STREETS)):
        lay.sewn = lambda v, a, i, *_: (v, a, i)
        try: old = f(v, a, i, G, k)
        finally: lay.sewn = sew
        V, A, I = new = f(v, a, i, G, k); assert cracks(*new).max() < .1 and cracks(*old).max() > .2 and len(old[2]) <= len(I) < len(old[2]) * 1.5, (cracks(*old).max(), cracks(*new).max(), len(old[2]), len(I))
        assert abs(np.abs(lay.plan(V[I])).sum() / np.abs(lay.plan(v[i])).sum() - 1) < 1e-3 and (np.sign(lay.plan(V[I])) == np.sign(lay.plan(v[i]))[0]).all()
        m = A[:, 0] == 9; V, A = V[m], A[m]; u = np.array([310, 260]) / np.hypot(310, 260); d = V[:, :2] - [20, 30]; assert abs(V[:, 3] - d @ u * 4).max() < .4 and abs(A[:, 1] - (d @ np.array([u[1], -u[0]]) / 8 + .5) * 255).max() < 3, 'the markings are bent'
def beside(h=(0, 0, 0, 0, 0, 0), mats=(9, 9), g=None, x=C, n=C):
    """two triangles either side of a line, the second with a corner half way along the first one's edge, over a hollow a metre deep; h: how far each corner stands over the ground"""
    if g is None: Z = np.full((5, 5), 400.); Z[:, 1] = 399.; g = lay.Ground(Z, 0., 0., C)
    e = np.array([[x - 20, n], [x + 20, n], [x, n + 15], [x, n], [x + 9, n - 9], [x - 9, n - 9]]); v = np.column_stack([e, g.drawn(e[:, 0], e[:, 1]) + h, np.r_[0, 160, 80, 7, 7, 7]]); a = np.zeros((6, 4), 'u1'); a[:3, 0], a[3:, 0] = mats; return v, a, np.array([[0, 1, 2], [3, 4, 5]]), g
def test_what_is_sewn_and_what_is_not():
    v, a, i, g = beside(); V, A, I = lay.sewn(v, a, i, g, .05); assert v[0, 2] - v[3, 2] > .5 and len(I) == 3 and cracks(V, A, I).max() < 1e-6 and I[2].tolist() == [3, 4, 5] and V[I[:2]][..., 3].tolist() == [[0, 80, 80], [80, 160, 80]], 'not sewn, out of order, or its markings are bent'
    for name, k in {'another material': dict(mats=(9, 11)), 'one end in the air': dict(h=(0, .5, 0, 0, 0, 0)), 'the other end': dict(h=(.5, 0, 0, 0, 0, 0)), 'the corner in the air': dict(h=(0, 0, 0, .3, .3, .3)), 'a bridge over it': dict(h=(6, 6, 6, 0, 0, 0))}.items(): v, a, i, g = beside(**k); assert len(lay.sewn(v, a, i, g, .05)[2]) == 2, name
    Z = np.full((5, 5), 400.); Z[:, 1] = 390; v, a, i, g = beside(g=lay.Ground(Z, 0., 0., C)); assert len(lay.sewn(v, a, i, g, .05)[2]) == 2, 'a span over a deep hollow is pulled down into it'
    v, a, i, g = beside(); but = np.zeros((4, 4), bool); but[:2, :2] = True; assert len(lay.sewn(v, a, i, lay.Ground(g.G, 0., 0., C, but), .05)[2]) == 2, 'a beach was touched'
    v = np.array([[40., 40, 400, 0], [41, 40, 400, 0], [40.5, 40.0625, 400, 0], [40.5, 40, 400.5, 0], [41, 39, 400, 0], [40, 39, 400, 0]]); f = lay.Ground(np.full((5, 5), 400.), 0., 0., C); assert len(lay.sewn(v, a, i, f, 1)[2]) == 2, 'a sliver is split'; v[2, 1] = 41; assert len(lay.sewn(v, a, i, f, 1)[2]) == 3
def test_an_edge_takes_every_corner_that_lies_along_it():
    x = np.linspace(40, 72, 9); v = np.vstack([[40, 40, 400, 0], [72, 40, 400, 0], [56, 60, 400, 0], np.column_stack([x, 0 * x + 40, 400 + np.sin(x / 6), x]), [56, 20, 400, 0]]); v[[3, 11], 2] = 400; a = np.zeros((13, 4), 'u1'); i = np.array([[0, 1, 2]] + [[k + 1, k, 12] for k in range(3, 11)])
    V, A, I = lay.sewn(v, a, i, lay.Ground(np.full((5, 5), 400.), 0., 0., C), 2); assert cracks(v, a, i).max() > .5 and cracks(V, A, I).max() <= lay.SEAM and 12 <= len(I) <= 16
def test_the_end_of_a_bridge_is_not_pulled_down():
    v, a, i, g = beside(h=(1, 1, 1, 0, 0, 0)); V, _, I = lay.eased(v, a, i, g, 9., np.array([[C, C + 18, 30.]])); assert len(I) == 2 and np.allclose(V[I[0], 2], v[:3, 2]), V[I[0]]
def test_no_cracks_on_a_steep_slope():
    """a corner is rounded to 1/16 m, which on a steep slope takes it a few centimetres off the ground: it is sewn all the same"""
    r = np.random.default_rng(2); worst = []
    for _ in range(12):
        Z = np.round((np.arange(12) * C * 1.2 + r.normal(0, 2, (12, 12))) * 16) / 16 + 400; g = lay.Ground(Z, 0., 0., C); p = r.uniform(20, 120, 2); q = r.uniform(200, 320, 2); v, a, i = strip(*p, *q); v[:, 2] = g.smooth(v[:, 0], v[:, 1]); worst.append(cracks(*lay.eased(v, a, i, g, .6)).max())
    assert max(worst) < .1, worst
def test_a_street_stays_up_where_it_meets_a_bridge():
    v, a, i = STREETS; v = v.copy(); v[:4, 2] += [1.5, 1.5, 0, 0]; e = np.array([[20., 30., 9.]]); V = lay.eased(v, a, i, G, 9., e)[0]; d = V[:, 2] - G.drawn(V[:, 0], V[:, 1]); near = np.hypot(V[:, 0] - 20, V[:, 1] - 30) < 9
    assert near.sum() == 2 and d[near].min() > .5 and abs(d[~near]).max() < 1e-9; assert abs(lay.eased(v, a, i, G, 9., e[:0])[0][:, 2] - lay.eased(v, a, i, G, 9.)[0][:, 2]).max() == 0
    low = v.copy(); low[:2, 2] -= 5; V = lay.eased(low, a, i, G, 9., e)[0]; assert abs(V[:, 2] - G.drawn(V[:, 0], V[:, 1])).max() < 1e-9, 'a corner under the ground is still brought up'
def test_the_rim_of_a_tile_is_split_the_other_way():
    """the ground's own squares at a tile's edge may be cut along the other diagonal: parted() first, or a street put on the ground as drawn lies under them"""
    j, i = np.unravel_index(G.fold.argmax(), G.fold.shape); x, n = i * C, j * C; e = np.array([[x, n], [x + C, n], [x + C, n + C], [x, n + C]]); b = np.column_stack([e, G.smooth(e[:, 0], e[:, 1]), np.zeros(4)]); t = np.array([[0, 1, 2], [0, 2, 3]]); other = t if lay.off(b[t], G).max() > .1 else np.array([[0, 1, 3], [1, 2, 3]])
    m = b[:, :2].mean(0); q = m + np.array([[-3, -3], [3, -3], [3, 3], [-3, 3]]); s = np.column_stack([q, G.smooth(q[:, 0], q[:, 1]), np.zeros(4)]); c = np.zeros((4, 4), 'u1'); S = lay.eased(s, c, t, G, .6)[0]; B, _, I = lay.parted(b, c, other, G)
    m = lay.cells(s[t], G); assert m.sum() == 1 and m[j, i] and len(lay.parted(b, c, other, G, m)[2]) == len(I) and len(lay.parted(b, c, other, G, ~m)[2]) == 2, 'parted where nothing lies, or not where something does'
    assert lay.off(b[other], G).max() > .1 and lay.off(B[I], G).max() < .01 and abs(S[:, 2] - G.drawn(S[:, 0], S[:, 1])).max() < .05
def test_a_wall_ends_at_the_ground_as_it_was_drawn():
    """a piece of a square that parted() folded, its edge, and a wall along it: at the corners and wherever the wall is cut"""
    j, i = np.unravel_index(G.fold.argmax(), G.fold.shape); x, n = i * C, j * C; e = np.array([[x, n], [x + C, n], [x + C, n + C * .8], [x, n + C]]); v = np.column_stack([e, G.smooth(e[:, 0], e[:, 1]), np.zeros(4)]); V, A, I = lay.parted(v, np.zeros((4, 4), 'u1'), np.array([[0, 1, 2], [0, 2, 3]]), G)
    s = np.linspace(.02, .98, 25)[:, None]; p = e[2] * (1 - s) + e[3] * s; z = G.smooth(*p.T); t = lay.tops(V, I); assert abs(z - G.drawn(*p.T)).max() > .1 and abs(t(*p.T, z) - G.drawn(*p.T)).max() < .02
    assert (t(p[:, 0] + 500, p[:, 1], z) == z).all() and (t(*p.T, z + 20) == z + 20).all(), 'nothing drawn there, or something else'
    assert abs(t(*p.T, z + 9) - G.drawn(*p.T)).max() < .02, 'on a cliff the drawn ground lies metres off'
def test_a_wall_takes_no_height_from_far_off_or_from_a_sliver():
    v = np.array([[0, 0, 340, 0], [10, 0, 340, 0], [10, 10, 340, 0], [0, 10, 340, 0], [10, 2, 341, 0], [10.002, 5, 341, 0], [10, 8, 341, 0], [20, 0, 350, 0], [21, 0, 340, 0], [20, 10, 350, 0]], float); f = lay.tops(v, np.array([[0, 1, 2], [0, 2, 3], [4, 5, 6], [7, 8, 9]]))
    assert np.allclose(f([10.5, 10., 10.04], [5., 5., 5.], [340.9, 340.9, 340.9]), [340.9, 340, 340]), 'half a metre off, or a sliver'
    assert np.allclose(f([19.96], [5.]  , [350.2]), [350]), 'higher than any corner of what is drawn'
def test_where_a_lawn_and_a_bed_meet_each_wall_has_its_own_height():
    sq = lambda x, z: np.array([[x, 0, z, 0], [x + 10, 0, z, 0], [x + 10, 10, z, 0], [x, 10, z, 0]], float); t = np.array([[0, 1, 2], [0, 2, 3]]); f = lay.tops(np.concatenate([sq(0, 340.), sq(10, 341.2)]), np.concatenate([t, t + 4])); assert np.allclose(f([10., 10.], [5., 5.], [340.3, 341.]), [340, 341.2])
def test_flat_ground_costs_nothing():
    f = lay.Ground(np.full((12, 12), 400.), 0., 0., C); v, a, i = STREETS; v = v.copy(); v[:, 2] = 400; V, A, I = lay.laid(v, a, i, f, .25); assert len(I) == len(i) and np.allclose(V[I], v[i])
def test_a_wall_and_a_pier_stay_as_they_are():
    wall = (np.array([[50., 50, 400, 0], [90, 50, 401, 0], [90, 50, 396, 0]]), np.zeros((3, 4), 'u1'), np.array([[0, 1, 2]])); deck = strip(20, 200, 300, 200); deck[0][:, 2] = HILL.max() + 3
    v, a, i = both(wall, deck); V, A, I = lay.parted(v, a, i, G); assert np.allclose(V[I], v[i]) and len(I) == len(i)
def test_what_reaches_over_the_edge_is_not_lost():
    v, a, i = strip(-20, 40, 200, 180); V, A, I = lay.laid(v, a, i, G, .1); assert abs(np.abs(lay.plan(V[I])).sum() / np.abs(lay.plan(v[i])).sum() - 1) < 1e-3
def test_a_piece_of_a_square_bends_with_it():
    j, i = np.unravel_index(G.fold.argmax(), G.fold.shape); x, n = i * C, j * C; e = np.array([[x, n], [x + C, n], [x + C, n + C * .8], [x, n + C]]); v = np.column_stack([e, G.smooth(e[:, 0], e[:, 1]), np.zeros(4)]); t = np.array([[0, 1, 2], [0, 2, 3]]); a = np.zeros((4, 4), 'u1')
    assert lay.off(v[t], G).max() > .1; V, A, I = lay.parted(v, a, t, G); assert lay.off(V[I], G).max() < .01 and abs(np.abs(lay.plan(V[I])).sum() - np.abs(lay.plan(v[t])).sum()) < .1

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
