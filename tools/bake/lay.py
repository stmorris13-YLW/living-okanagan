"""Streets that lie on the ground as it is drawn. The ground is a grid of squares, each drawn as two flat triangles. A street, a path or a
field laid over it takes its height only at its own corners, and between them it runs straight: under a fold of the ground, or over a
hollow. Here every triangle that lies further off the drawn ground than a city allows (bake.json "lay", in metres) is cut where the
ground folds, and its pieces are laid on it. Its place in the order of drawing, its colour and its markings stay. Triangles nearer than
that stay whole, for each cut costs the page a few bytes; so do the walls and piers in the ground's own mesh, which were never meant to lie on it.
Local metres, x east and n north; plain arrays in and out, so it is tested apart from bake.py."""
import numpy as np, shapely

FOLD, LEAST, ON, RISE = .1, .02, .05, .1      # how deep a square must be folded for the ground's own odd pieces to be parted there; the least piece kept, m2; how near height() a corner lies that was put on the ground; how far a piece may float, whatever a city allows, for a pavement in the air hides the street beside it
SEAM, SPAN, BESIDE = 1 / 16, 4, .07      # how far, at least and at most, a corner lies off an edge that runs past it, up or down, for the edge to be given that corner; how near the edge it has to be in plan
_n = 8; WITHIN = np.array([(a, b, _n - a - b) for a in range(_n + 1) for b in range(_n + 1 - a)]) / _n      # where a triangle is compared with the ground

class Ground:
    """G: heights at the corners of square cells, rows going north from n0, columns east from x0; but: the cells whose ground is drawn some other way"""
    def __init__(s, G, x0, n0, cell, but=None):
        s.but = but if but is not None and but.any() else None; s.G, s.x0, s.n0, s.c = np.asarray(G, 'f8'), x0, n0, cell; h, w = s.G.shape; i, j = (v.ravel() for v in np.meshgrid(np.arange(w - 1), np.arange(h - 1)))
        x, n = x0 + i * cell, n0 + j * cell; q = np.stack([np.stack([x + cell, n], 1), np.stack([x + cell, n + cell], 1), np.stack([x, n + cell], 1), np.stack([x, n], 1)], 1)
        s.half = np.concatenate([shapely.polygons(q[:, [0, 1, 2]]), shapely.polygons(q[:, [0, 2, 3]])]); s.tree = shapely.STRtree(s.half); s.fold = np.abs(s.G[:-1, 1:] + s.G[1:, :-1] - s.G[:-1, :-1] - s.G[1:, 1:])
    def at(s, x, n):
        h, w = s.G.shape; u, v = (np.asarray(x, float) - s.x0) / s.c, (np.asarray(n, float) - s.n0) / s.c; i, j = np.clip(u.astype(int), 0, w - 2), np.clip(v.astype(int), 0, h - 2)
        return i, j, u - i, v - j, s.G[j, i], s.G[j, i + 1], s.G[j + 1, i], s.G[j + 1, i + 1]
    def smooth(s, x, n): i, j, a, b, sw, se, nw, ne = s.at(x, n); return (sw * (1 - a) + se * a) * (1 - b) + (nw * (1 - a) + ne * a) * b      # what things are put on
    def drawn(s, x, n): i, j, a, b, sw, se, nw, ne = s.at(x, n); return np.where(a + b < 1, sw + (se - sw) * a + (nw - sw) * b, ne + (nw - ne) * (1 - a) + (se - ne) * (1 - b))      # what is seen
    def clear(s, x, n):
        """on this ground, and not on the edge of a cell that is drawn some other way"""
        ok = s.holds(x, n)
        if s.but is not None:
            for e in (-.01, .01):
                for f in (-.01, .01): i, j = s.at(x + e, n + f)[:2]; ok = ok & ~s.but[j, i]
        return ok
    def holds(s, x, n): h, w = s.G.shape; return (x >= s.x0) & (n >= s.n0) & (x <= s.x0 + (w - 1) * s.c) & (n <= s.n0 + (h - 1) * s.c)

def plan(t): return ((t[:, 1, 0] - t[:, 0, 0]) * (t[:, 2, 1] - t[:, 0, 1]) - (t[:, 1, 1] - t[:, 0, 1]) * (t[:, 2, 0] - t[:, 0, 0])) / 2
def flat(t, g):
    """the triangles that can be seen from above, and lie within the ground we have"""
    ok = (np.abs(plan(t)) > LEAST) & g.holds(t[..., 0], t[..., 1]).all(1)
    if g.but is not None and len(t): p = t[..., :2] + (t[..., :2].mean(1, keepdims=True) - t[..., :2]) * .01; i, j = g.at(p[..., 0], p[..., 1])[:2]; ok &= ~g.but[j, i].any(1)      # one that ends on the edge of such a cell is not in it
    return ok
def strays(t, g):
    """how far each triangle goes under the drawn ground, and how far over it"""
    if not len(t): return np.zeros(0), np.zeros(0)
    p = np.einsum('pk,tkd->tpd', WITHIN, t[:, :, :3]); d = p[..., 2] - g.drawn(p[..., 0], p[..., 1]); return np.maximum(-d.min(1), 0), np.maximum(d.max(1), 0)
def off(t, g): return np.maximum(*strays(t, g))
def once(v, a, i):
    """the same triangles in the same order, a corner that several share kept once"""
    r = np.column_stack([np.round(v * [16, 16, 16, 1]), a]).astype('i8')[i.ravel()]; _, f, inv = np.unique(r, axis=0, return_index=True, return_inverse=True); o = np.argsort(f); rank = np.empty(len(o), 'i8'); rank[o] = np.arange(len(o)); k = i.ravel()[f[o]]
    return v[k], a[k], rank[inv.ravel()].reshape(-1, 3)
def cut(v, a, i, g, hit):
    """v: x, n, height, metres along; a: four bytes a corner; i: the triangles; hit: those to be cut along the folds and laid on the ground"""
    q = np.flatnonzero(hit)
    if not len(q): return v, a, i
    tri = shapely.polygons(v[i[q]][:, :, :2]); m, h = g.tree.query(tri, predicate='intersects'); p = shapely.get_parts(shapely.intersection(tri[m], g.half[h]), return_index=True); p, m = p[0], m[p[1]]; keep = (shapely.get_type_id(p) == 3) & (shapely.area(p) > LEAST); p, m = p[keep], m[keep]
    gone = ~np.isin(np.arange(len(q)), m); hit = hit.copy(); hit[q[gone]] = False
    if not len(p): return v, a, i
    k = shapely.get_num_coordinates(p) - 1; c, ix = shapely.get_coordinates(p, return_index=True); last = np.r_[ix[1:] != ix[:-1], True]; c, ix = c[~last], ix[~last]; of = q[m[ix]]
    t = v[i[of]]; d = plan(t) * 2; x, n = c[:, 0] - t[:, 0, 0], c[:, 1] - t[:, 0, 1]; e, f = t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]; w1, w2 = (x * f[:, 1] - n * f[:, 0]) / d, (e[:, 0] * n - e[:, 1] * x) / d; w = np.stack([1 - w1 - w2, w1, w2], 1).clip(0, 1)
    b = a[i[of]].astype(float); nb = np.round((w[:, :, None] * b).sum(1)); same = (b == b[:, :1]).all(1); nb = np.where(same, b[:, 0], nb).astype('u1'); nv = np.column_stack([c, g.drawn(c[:, 0], c[:, 1]), (w * t[:, :, 3]).sum(1)])
    # a height on the fold itself belongs to both halves; each piece is taken as a fan from its first corner, turned the way its triangle was
    st = np.r_[0, np.cumsum(k)[:-1]]; F, o = [], []
    for z in range(3, int(k.max()) + 1): j = np.flatnonzero(k >= z); s = st[j]; F.append(np.stack([s, s + z - 2, s + z - 1], 1)); o.append(j * 16 + z)
    F = np.concatenate(F)[np.argsort(np.concatenate(o), kind='stable')]; turn = np.sign(plan(nv[F])) != np.sign(plan(v[i[of[F[:, 0]]]])); F[turn] = F[turn][:, ::-1]
    key = np.concatenate([np.flatnonzero(~hit), of[F[:, 0]]]); return np.concatenate([v, nv]), np.concatenate([a, nb]), np.concatenate([i[~hit], F + len(v)])[np.argsort(key, kind='stable')]
def sewn(v, a, i, g, near):
    """a piece that is cut bends along its edges, and the piece beside it, left whole, does not: between the two there is a crack, and what lies under the street shows
    through as a hairline. So where a corner lies along another's edge and off it by more than SEAM, that edge is given the same corner, and its triangle is split there.
    Only among the triangles of one material, only where the corner and both ends of the edge lie within `near` metres of the drawn ground, and by no more than SPAN: a bridge
    is not tied to the street below it"""
    for _ in range(64):
        P, first, inv = np.unique(np.round(v[i.ravel()][:, :3] * 16).astype('i8'), axis=0, return_index=True, return_inverse=True); c = inv.reshape(-1, 3); P = P / 16; m = a[i[:, 0], 0].astype('i8'); area = plan(P[c]); ok = np.abs(area) > LEAST
        U = v[i.ravel()[first]]; on = g.clear(U[:, 0], U[:, 1]); on[on] = np.abs(U[on, 2] - g.drawn(U[on, 0], U[on, 1])) < near      # as it was before rounding, which on a steep slope is a few centimetres
        # the edges that only one triangle has, and the corners at their ends
        T = np.tile(np.arange(len(i)), 3); K = np.repeat(np.arange(3), len(i)); A, B = c[T, K], c[T, (K + 1) % 3]; f = ok[T] & (A != B); T, K, A, B = T[f], K[f], A[f], B[f]
        _, u, n = np.unique(np.column_stack([m[T], np.minimum(A, B), np.maximum(A, B)]), axis=0, return_index=True, return_counts=True); u = u[(n == 1)]; u = u[on[A[u]] & on[B[u]]]; T, K, A, B = T[u], K[u], A[u], B[u]
        if not len(u): break
        at = np.unique(np.concatenate([np.column_stack([m[T], A]), np.column_stack([m[T], B])]), axis=0); j, e = shapely.STRtree(shapely.linestrings(P[np.column_stack([A, B])][:, :, :2])).query(shapely.points(P[at[:, 1], :2]), predicate='dwithin', distance=BESIDE)
        f = at[j, 0] == m[T[e]]; j, e = at[j[f], 1], e[f]; p, q, r = P[A[e]], P[B[e]], P[j]; d = q - p; l2 = (d[:, :2] ** 2).sum(1); s = ((r - p)[:, :2] * d[:, :2]).sum(1) / np.maximum(l2, 1e-9); l = np.sqrt(l2); gap = np.abs(r[:, 2] - p[:, 2] - s * d[:, 2])
        # both halves have to be real triangles, turned as the whole one was
        w = P[c[T[e], (K[e] + 2) % 3]]; h1, h2 = plan(np.stack([p, r, w], 1)), plan(np.stack([r, q, w], 1)); z = np.sign(area[T[e]]); f = (gap > SEAM) & (gap < SPAN) & (s * l > 2 * BESIDE) & ((1 - s) * l > 2 * BESIDE) & (h1 * z > LEAST) & (h2 * z > LEAST)
        if not f.any(): break
        j, e, s, gap = j[f], e[f], s[f], gap[f]; o = np.lexsort((-gap, T[e])); o = o[np.r_[True, np.diff(T[e][o]) > 0]]; j, e, s = j[o], e[o], s[o]; t, k = T[e], K[e]      # one a triangle at a time
        x, y, w = i[t, k], i[t, (k + 1) % 3], i[t, (k + 2) % 3]; new = len(v) + np.arange(len(t)); s = s[:, None]; nv = v[x] * (1 - s) + v[y] * s; nv[:, :3] = v[i.ravel()[first[j]], :3]
        v, a = np.concatenate([v, nv]), np.concatenate([a, np.round(a[x] * (1 - s) + a[y] * s).astype('u1')]); half = np.column_stack([new, y, w]); i = i.copy(); i[t] = np.column_stack([x, new, w]); i = np.insert(i, t + 1, half, axis=0)
    return v, a, i
def fitted(v, a, i, g, off, near):
    """cut where off(under, over) says so, and sewn; a piece that sewing takes too far off the ground is cut in its turn"""
    for k in range(6):
        t = v[i]; hit = flat(t, g); hit[hit] = off(*strays(t[hit], g))
        if k and not hit.any(): break
        v, a, i = sewn(*cut(v, a, i, g, hit), g, near)
    return once(v, a, i)
def laid(v, a, i, g, allow):
    """a tile's overlay on the drawn ground, nowhere further under it than `allow` metres, nor further over it than RISE. A street is drawn level from side to side, so on a
    slope it has no corner on the ground at all: whatever is in the overlay is taken to belong on it"""
    return fitted(v, a, i, g, lambda low, high: (low > allow) | (high > min(allow, RISE)), max(allow, RISE) + ON)
def eased(v, a, i, g, deep, ends=None):
    """the same with a lighter hand, for the hills, where laid() would double a tile: every corner is put on the ground as it is drawn, which costs next to nothing,
    and only what still lies deeper under it than `deep` metres is cut. The ground's own odd pieces have to be parted() for it, as for laid(). ends: x, n and reach
    of each end of a bridge: a deck is level from side to side, and a corner that meets it is not brought down from it"""
    v = v.copy(); on = g.clear(v[:, 0], v[:, 1]); z = g.drawn(v[on, 0], v[on, 1])
    if ends is not None and len(ends): z = np.where((np.hypot(v[on, 0, None] - ends[:, 0], v[on, 1, None] - ends[:, 1]) < ends[:, 2]).any(1), np.maximum(z, v[on, 2]), z)
    v[on, 2] = z; return fitted(v, a, i, g, lambda low, high: low > deep, ON)
def tops(v, i, reach=.05, most=12.):
    """the ground as it came out in the end, for the walls at its edge: f(x, n, z) gives how high it is drawn at a point, or within `reach` of it. Where a lawn and
    a beach meet at two heights it is the one nearest to z, and z itself where nothing is drawn within `most` metres of that: on a cliff the ground is drawn up to 9 m off its expected height"""
    t = v[i][:, :, :3]; t = t[np.abs(plan(t)) > LEAST]; tree = shapely.STRtree(shapely.polygons(t[:, :, :2]))
    def f(x, n, z):
        z = np.array(z, 'f8'); p, k = tree.query(shapely.points(x, n), predicate='dwithin', distance=reach)
        if not len(p): return z
        q = t[k]; e, g = q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]; d = e[:, 0] * g[:, 1] - e[:, 1] * g[:, 0]; u, w = np.asarray(x)[p] - q[:, 0, 0], np.asarray(n)[p] - q[:, 0, 1]
        h = q[:, 0, 2] + (u * g[:, 1] - w * g[:, 0]) / d * e[:, 2] + (e[:, 0] * w - e[:, 1] * u) / d * g[:, 2]; h = np.clip(h, q[:, :, 2].min(1), q[:, :, 2].max(1)); far = np.abs(h - z[p])
        o = np.lexsort((-far, p)); o = o[far[o] < most]; z[p[o]] = h[o]; return z
    return f
def cells(t, g):
    """the squares of the ground that these triangles lie on, by row and column"""
    m = np.zeros(g.fold.shape, bool); p = np.einsum('pk,tkd->tpd', WITHIN, t[:, :, :2]).reshape(-1, 2); i, j = g.at(*p[g.holds(p[:, 0], p[:, 1])].T)[:2]; m[j, i] = True; return m
def parted(v, a, i, g, only=None):
    """the ground itself: a piece of a square, where a shore or another cover cuts through it, bends where the whole square does. only: the squares worth it (cells()), or all"""
    t = v[i]; hit = flat(t, g) & (np.abs(t[..., 2] - g.smooth(t[..., 0], t[..., 1])).max(1) < ON); m = t.mean(1); x, n = (m[:, 0] - g.x0) / g.c, (m[:, 1] - g.n0) / g.c; h, w = g.fold.shape; hit &= g.fold[np.clip(n.astype(int), 0, h - 1), np.clip(x.astype(int), 0, w - 1)] > FOLD
    if only is not None: hit &= only[np.clip(n.astype(int), 0, h - 1), np.clip(x.astype(int), 0, w - 1)]
    hit[hit] = off(t[hit], g) > 1 / 16; return cut(v, a, i, g, hit)
