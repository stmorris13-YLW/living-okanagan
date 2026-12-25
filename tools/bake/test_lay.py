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
def test_a_beach_with_squares_of_its_own_is_left_alone():
    v, a, i = STREETS; other = np.zeros((11, 11), bool); other[3:6, 2:6] = True; g = lay.Ground(HILL, 0., 0., C, other)
    j = np.array([[4 * C, 4 * C], [4 * C + 8, 4 * C], [4 * C + 8, 4 * C + 8], [4 * C, 4 * C + 8]]); sand = (np.column_stack([j, G.smooth(j[:, 0], j[:, 1]) - .7, np.zeros(4)]), np.tile([7, 128, 0, 0], (4, 1)).astype('u1'), np.array([[0, 1, 2], [0, 2, 3]]))
    beside = (sand[0] + [2 * C, 0, 0, 0], sand[1], sand[2])      # sand 0.7 m under the coarse ground, up to the edge of the beach's own squares, and the same beyond them
    v, a, i = both(sand, beside); V, A, I = lay.laid(v, a, i, g, .1); t = V[I]; here = t[..., 0].max(1) < 6 * C - 1e-6; assert np.allclose(np.sort(t[here][..., 2].ravel()), np.sort(sand[0][sand[2]][..., 2].ravel())) and lay.off(t[~here], g).max() < .11
    v, a, i = STREETS; V, A, I = lay.laid(v, a, i, g, .1); free = lay.flat(V[I], g); assert 0 < free.sum() < len(I) and max(d.max() for d in lay.strays(V[I][free], g)) <= .1 + 1e-6

if __name__ == '__main__':
    fails = 0
    for k, f in list(globals().items()):
        if k.startswith('test_'):
            try: f(); print('ok  ', k)
            except Exception as e: fails += 1; print('FAIL', k, '-', type(e).__name__, e)
    sys.exit(1 if fails else 0)
