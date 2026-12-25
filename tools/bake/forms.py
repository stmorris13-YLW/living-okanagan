"""The shape of a building from its outline and a survey of the surface from the air (lidar): a tower on its podium, the wings
of a house each under its own roof, the machines on a flat roof. For the neighbourhoods a city describes in detail
(bake.json "roofs", cities/<id>/bake/roofs.py). Coordinates are local metres, x east and n north; heights are above the building's ground.

    form(outline, at, h) -> [part], or None where the survey has no such building
    part = (kind, shape, foot, eave, ridge)
      flat   shape: polygon          walls from foot to eave, a level roof
      unit   shape: polygon          the same, a machine or a stair standing on a roof
      gable, hip, shed  shape: 4 corners, the first two along the ridge (shed: along the low side)
      tent   shape: polygon          a roof sloping in from every side of an outline of any form, as far as it can"""
import math, numpy as np, shapely, shapely.affinity, mapbox_earcut as earcut
from rasterio.features import rasterize, shapes
from rasterio.transform import Affine
from scipy import ndimage
from shapely.geometry import Polygon
from solids import extrude

STEP = 0.5       # metres: the grid a building is read on, laid along its own walls
PAD = 4          # cells of open ground kept round a building, so that a roof can be traced past its walls
GONE = 1.8       # metres: a "roof" lower than this is bare ground
STOREY = 1.4     # metres: roofs closer in height than this are one roof
SLOPING = 0.25   # the share of a roof that slopes before a pitched one is tried

def axis(p):
    """the bearing most of a building's walls run along, 0 to a quarter turn"""
    d = np.diff(shapely.get_coordinates(p.exterior), axis=0); L = np.hypot(d[:, 0], d[:, 1]); a = np.arctan2(d[:, 1], d[:, 0]) % (math.pi / 2)
    if not L.sum(): return 0.0
    near = lambda b: np.abs((a - b + math.pi / 4) % (math.pi / 2) - math.pi / 4) < math.radians(4)
    best = max(a, key=lambda b: (L * near(b)).sum()); k = near(best); return float(np.angle((L[k] * np.exp(4j * a[k])).sum()) / 4)

class Frame:
    """a building turned square to its walls, with the surveyed heights inside it"""
    def __init__(s, p, at):
        s.a, s.o = axis(p), p.centroid; s.p = s.turn(p, -1); x0, n0, x1, n1 = s.p.bounds
        s.t = Affine(STEP, 0, x0 - PAD * STEP, 0, -STEP, n1 + PAD * STEP); s.shape = (int(math.ceil((n1 - n0) / STEP)) + 2 * PAD, int(math.ceil((x1 - x0) / STEP)) + 2 * PAD)
        s.m = s.cells(s.p); j, i = np.mgrid[:s.shape[0], :s.shape[1]]; x, n = s.t.c + (i + .5) * STEP, s.t.f - (j + .5) * STEP
        c, q = math.cos(s.a), math.sin(s.a); z = at(s.o.x + (x - s.o.x) * c - (n - s.o.y) * q, s.o.y + (x - s.o.x) * q + (n - s.o.y) * c)
        # a survey is unsure of the last metre before an edge: that takes the height of the roof beside it
        sure = s.cells(s.p.buffer(-1.0)) & np.isfinite(z)
        if sure.sum() < 16: sure = s.m & np.isfinite(z)
        s.ok = sure.sum() * STEP * STEP >= 4
        if s.ok: k = ndimage.distance_transform_edt(~sure, return_distances=False, return_indices=True); s.raw = z[k[0], k[1]]; s.z = ndimage.median_filter(s.raw, 5)
    def turn(s, g, way): return shapely.affinity.rotate(g, way * s.a, origin=s.o, use_radians=True)
    def cells(s, g): return rasterize([(g, 1)], out_shape=s.shape, transform=s.t, dtype='u1').astype(bool) if not g.is_empty else np.zeros(s.shape, bool)
    def outline(s, m, least=6.0):
        """cells back to polygons, without the steps of the grid. Where they reach a wall they are traced past it and cut along it,
        so that the edge there is the building's own and not the grid's"""
        d, k = ndimage.distance_transform_edt(~s.m, return_indices=True); m = m | (m[k[0], k[1]] & ~s.m & (d < PAD))
        for g, v in shapes(m.astype('u1'), mask=m, transform=s.t):
            q = Polygon(g['coordinates'][0], g['coordinates'][1:]).simplify(STEP * 1.5)
            if not q.is_valid: q = q.buffer(0)
            for r in shapely.get_parts(shapely.intersection(q, s.p)):
                if r.geom_type == 'Polygon' and r.area >= least: yield Polygon(r.exterior, [h for h in r.interiors if Polygon(h).area > 4])

def largest(m):
    """the largest rectangle of set cells: (row, column, rows, columns)"""
    best, at = 0, None; up = np.zeros(m.shape[1], int)
    for j, row in enumerate(m):
        up = np.where(row, up + 1, 0); stack = []
        for i, h in enumerate([*up.tolist(), 0]):
            k = i
            while stack and stack[-1][1] >= h:
                k, t = stack.pop()
                if t * (i - k) > best: best, at = t * (i - k), (j - t + 1, k, t, i - k)
            stack.append((k, h))
    return at

def fit(z, rim=0):
    """The simplest roof that explains the heights over a rectangle, but for a rim of cells the survey is unsure of: (kind, turned, eave, ridge). `turned` is a quarter turn: the
    ridge runs down the rows, not across them; a shed's says which side is low, 0 to 3."""
    r, c = z.shape; v, u = np.mgrid[:r, :c]; v, u = (v + .5) / r, (u + .5) / c; core = np.s_[rim:r - rim, rim:c - rim]; z = z[core]; fold = lambda t: 1 - np.abs(2 * t - 1)
    flat = float(np.median(z)); best = ('flat', 0, flat, flat); err = float(np.abs(z - flat).mean()); need = max(err * .72, .12); short = min(r, c)
    slope = [('gable', 0, fold(v)), ('gable', 1, fold(u)), ('hip', int(r > c), np.minimum(1, np.minimum(fold(v) * r, fold(u) * c) / short)), ('shed', 0, 1 - v), ('shed', 1, v), ('shed', 2, u), ('shed', 3, 1 - u)]
    for kind, turned, s in slope:
        s = s[core]; a = np.column_stack([np.ones(z.size), s.ravel()]); e, rise = np.linalg.lstsq(a, z.ravel(), rcond=None)[0]; miss = float(np.abs(a @ (e, rise) - z.ravel()).mean())
        span = (r if kind == 'gable' and not turned or kind == 'shed' and turned < 2 else c if kind in ('gable', 'shed') else short) * STEP
        if rise > .5 and rise < span * (.6 if kind != 'shed' else .5) and e > 1.6 and miss < need: best, need = (kind, turned, float(e), float(e + rise)), miss
    return best

def pitched(f):
    """the parts of a building under sloping roofs, one rectangle at a time from the largest"""
    left, out = f.m.copy(), []; z = ndimage.gaussian_filter(f.z, 1.0)
    while len(out) < 7:
        q = largest(left)
        if q is None or q[2] * q[3] * STEP ** 2 < 9 or min(q[2:]) * STEP < 2.5: break
        j, i, r, c = q; left[j:j + r, i:i + c] = False; kind, turned, eave, ridge = fit(z[j:j + r, i:i + c], 2 if min(r, c) > 8 else 1)
        x0, x1, n1, n0 = f.t.c + i * STEP, f.t.c + (i + c) * STEP, f.t.f - j * STEP, f.t.f - (j + r) * STEP
        if eave < GONE: continue
        if kind == 'flat': out.append(('flat', Polygon([(x0, n0), (x1, n0), (x1, n1), (x0, n1)]), 0.0, eave, eave)); continue
        ring = [(x0, n0), (x1, n0), (x1, n1), (x0, n1)]; k = turned if kind != 'shed' else (0, 2, 3, 1)[turned]; out.append((kind, np.array(ring[k:] + ring[:k]), 0.0, eave, ridge))
    for q in f.outline(ndimage.binary_opening(left, np.ones((3, 3))), 5.0):
        h = float(np.median(z[f.cells(q)])) if f.cells(q).any() else 0.0
        if h > GONE: out.append(('flat', q, 0.0, h, h))
    return out

def levels(f):
    """the parts of a building under level roofs: each level stands on the one below, then what stands on the roofs"""
    z = f.z; calm = (ndimage.maximum_filter(z, 3) - ndimage.minimum_filter(z, 3) < .7) & f.m; lab, n = ndimage.label(calm); cut = STEP * STEP
    keep = [k for k in range(1, n + 1) if (lab == k).sum() * cut >= 18] or [int(np.argmax(np.bincount(lab.ravel())[1:])) + 1] if n else []
    if not keep: h = float(np.median(z[f.m])); return [('flat', f.p, 0.0, h, h)] if h > GONE else []
    hs = {k: float(np.median(z[lab == k])) for k in keep}; size = {k: int((lab == k).sum()) for k in keep}; order = sorted(keep, key=hs.get); groups = [[order[0]]]
    for k in order[1:]: groups[-1].append(k) if hs[k] - hs[groups[-1][-1]] < STOREY else groups.append([k])
    tops = [sum(hs[k] * size[k] for k in g) / sum(size[k] for k in g) for g in groups]; of = {k: i for i, g in enumerate(groups) for k in g}
    near = ndimage.distance_transform_edt(~np.isin(lab, keep), return_distances=False, return_indices=True); lvl = np.vectorize(lambda k: of.get(k, 0))(lab[near[0], near[1]])
    out, below = [], 0.0; box = np.ones((7, 7), bool)
    for i, h in enumerate(tops):
        if h < GONE: continue
        m = (lvl >= i) & f.m; m = m if m.sum() == f.m.sum() else ndimage.binary_closing(ndimage.binary_opening(m, box), box) & f.m
        got = [f.p] if m.sum() >= .97 * f.m.sum() else list(f.outline(m, 12.0))
        if got: out += [('flat', q, below, h, h) for q in got]; below = max(0.0, h - .2)
    roof = np.array(tops)[lvl]; lab, n = ndimage.label((f.z - roof > .9) & (roof > GONE) & f.cells(f.p.buffer(-1.0)))
    for k, w in enumerate(ndimage.find_objects(lab), 1):
        c = lab[w] == k; r, l = c.shape; d = float(np.median((f.z - roof)[w][c]))
        if c.sum() * cut < 5 or c.sum() * cut > 90 or c.mean() < .6 or d > 5: continue
        x0, n1 = f.t.c + w[1].start * STEP, f.t.f - w[0].start * STEP; b = float(np.median(roof[w][c])); q = shapely.intersection(shapely.box(x0, n1 - r * STEP, x0 + l * STEP, n1), f.p)
        if q.geom_type == 'Polygon' and not q.is_empty: out.append(('unit', q, b, b + d, b + d))
    return out

def drawn(f, parts):
    """the heights a building's parts would show from the air, on the grid of the survey"""
    g = np.zeros(f.shape, 'f4'); H, W = f.shape
    for q in parts:
        v, t = solid(q, 0.0); c, r = (v[:, 0] - f.t.c) / STEP - .5, (f.t.f - v[:, 1]) / STEP - .5
        for k in np.asarray(t).reshape(-1, 3):
            x, y, z = c[k], r[k], v[k, 2]; d = (x[1] - x[0]) * (y[2] - y[0]) - (y[1] - y[0]) * (x[2] - x[0])
            if abs(d) < .2: continue
            i0, i1, j0, j1 = max(0, math.ceil(x.min())), min(W - 1, math.floor(x.max())), max(0, math.ceil(y.min())), min(H - 1, math.floor(y.max()))
            if i1 < i0 or j1 < j0: continue
            j, i = np.mgrid[j0:j1 + 1, i0:i1 + 1]; a = ((i - x[0]) * (y[2] - y[0]) - (j - y[0]) * (x[2] - x[0])) / d; b = ((x[1] - x[0]) * (j - y[0]) - (y[1] - y[0]) * (i - x[0])) / d
            on = (a >= -1e-6) & (b >= -1e-6) & (a + b <= 1 + 1e-6); w = g[j0:j1 + 1, i0:i1 + 1]; w[on] = np.maximum(w[on], (z[0] + a * (z[1] - z[0]) + b * (z[2] - z[0]))[on])
    return g

def form(p, at, h=None):
    """the parts of a building, or None where the survey shows none like it: `h` is its height today, if somebody has measured it.
    Level roofs, roofs over rectangles and one roof sloping in from every side are all tried, and the nearest to the survey kept."""
    f = Frame(p, at)
    if not f.ok: return None
    z = f.z[f.m]; mid, top = float(np.median(z)), float(np.percentile(z, 96))
    if mid < GONE or h and top < h - 3.5: return None                              # built, or built higher, since the survey
    if p.area < 600: cap = h + 1.2 if h else mid + 3.0; f.z = np.minimum(f.z, cap); f.raw = np.minimum(f.raw, cap)   # branches over a house are not its roof
    g = np.hypot(*np.gradient(ndimage.gaussian_filter(f.z, 1.0), STEP)); core = f.cells(f.p.buffer(-1.2)); core = core if core.sum() > 20 else f.m
    tries = [levels(f)]
    if ((g > .16) & (g < 1.3))[core].mean() > SLOPING and p.area < 6000:
        tries.append(pitched(f)); rim = f.m & ~f.cells(f.p.buffer(-2.0)); eave, ridge = float(np.median(f.z[rim])), float(np.percentile(z, 93))
        if eave > GONE and ridge > eave + .5: tries.append([('tent', f.p, 0.0, eave, ridge)])
    tries = [t for t in tries if t]
    if not tries: return None
    miss = lambda t: float(np.abs(drawn(f, t) - f.z)[core].mean()) + .02 * len(t)   # a simpler building wins where it is as good
    parts = min(tries, key=miss) if len(tries) > 1 else tries[0]
    if shapely.union_all([Polygon(s) if isinstance(s, np.ndarray) else s for _, s, foot, _, _ in parts if foot < 1]).area < .66 * f.p.area: return None     # built where something smaller stood
    back = lambda s: f.turn(s, 1) if not isinstance(s, np.ndarray) else shapely.get_coordinates(f.turn(shapely.linestrings(s), 1))
    return [(k, back(s), a, e, r) for k, s, a, e, r in parts]

# ---------------------------------------------------------------------------------------------------- to triangles
def solid(part, ground, below=4.0):
    """a part's (corners, triangles), standing on ground at that height"""
    kind, s, foot, eave, ridge = part; z0 = ground + foot - (below if foot < 1 else 0)
    if kind in ('flat', 'unit'): return extrude(s, z0, ground + eave, 0)
    e, r = ground + eave, ground + ridge
    if kind == 'tent': return tent(s, z0, e, r)
    walls = [k for i in range(4) for k in (i, (i + 1) % 4, 4 + i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i)]; c = np.asarray(s, float)
    if kind == 'shed': return np.array([[*q, z0] for q in c] + [[*q, z] for q, z in zip(c, (e, e, r, r))]), np.array(walls + [4, 5, 6, 4, 6, 7])
    m1, m2 = (c[1] + c[2]) / 2, (c[3] + c[0]) / 2; d = m2 - m1; a, b = np.hypot(*(c[1] - c[0])), np.hypot(*(c[2] - c[1])); t = min(.499, b / 2 / max(a, 1e-6)) if kind == 'hip' else 0.0
    return np.array([[*q, z0] for q in c] + [[*q, e] for q in c] + [[*(m1 + d * t), r], [*(m2 - d * t), r]]), np.array(walls + [4, 5, 8, 4, 8, 9, 6, 7, 9, 6, 9, 8, 5, 6, 8, 7, 4, 9])

def tent(p, z0, eave, ridge):
    """walls to the eave, then a slope from every side in to a smaller outline at the ridge"""
    p = p.simplify(.4); V, I = extrude(p, z0, eave, 0); lo, hi = 0.0, 40.0
    for _ in range(12): mid = (lo + hi) / 2; lo, hi = (mid, hi) if p.buffer(-mid).area > .04 * p.area else (lo, mid)
    for q in shapely.get_parts(p.buffer(-lo * .9, join_style='mitre').simplify(.4)):
        if q.geom_type != 'Polygon' or q.is_empty: continue
        W, J = extrude(Polygon(q.exterior), ridge, ridge, 0); I = np.concatenate([I, J + len(V)]); V = np.vstack([V, W])
    rest = shapely.difference(p, p.buffer(-lo * .9, join_style='mitre').simplify(.4)); edge = p.exterior if not p.interiors else shapely.union_all([p.exterior, *p.interiors])
    for q in shapely.get_parts(rest):
        if q.geom_type != 'Polygon' or q.area < .2: continue
        rings = [np.asarray(r.coords)[:-1, :2] for r in (q.exterior, *q.interiors)]; v = np.concatenate(rings); t = earcut.triangulate_float64(v, np.cumsum([len(r) for r in rings]).astype('u4'))
        z = np.where(shapely.distance(shapely.points(v), edge) < .05, eave, ridge); I = np.concatenate([I, t.astype(int) + len(V)]); V = np.vstack([V, np.column_stack([v, z])])
    return V, I
