"""The beaches of a lake: how the sand really slopes, on down under the water, in a mesh fine enough to show it (bake.json "beaches").

The map's ground is a grid of 31 m squares held clear of the water, with a wall at every shore. Near a beach this gives the
squares a finer grid of their own instead: heights from the contours the city publishes, where it does, and otherwise a slope
like that of the beaches it has measured; and below the shore a bed that goes on falling, so that the water's edge moves up
and down the sand with the level of the lake. How the bed falls is nobody's survey: it is representative.

A known fault, for whoever works on the ground next: the ground just behind some beaches is up to half a metre too low. Of 607 mapped
trees within 25 m of Kelowna's sand, 105 stand below the full lake (342.48 m), and real trees do not. By depth: under 0.1 m 23,
0.1 to 0.25 m 35, 0.25 to 0.5 m 43, 0.5 to 1 m 4. By place: more than 10 m inland of the map's shoreline 40, 5 to 10 m 34,
0 to 5 m 15, and up to 5 m out in the lake 16. Kinsmen Park has 35 of them, Cedar Creek and Bluebird Beach 11 each.
(Counted before Kinsmen Park lost its sand and got ground of its own, stand() below.)

Everything here takes and gives plain geometry in local metres, x east and n north, z up, so it is tested apart from bake.py."""
import math, numpy as np, shapely
from shapely import STRtree
from shapely.geometry import Polygon, box
from scipy import ndimage
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from rasterio.transform import Affine

K = 8            # finer squares along each side of one of the map's
RUN = 46.0       # how far out the sand is drawn under the water
FADE = 14.0      # over how many metres the beach's own heights pass into the map's
LAND = 14.0      # how far behind the sand they hold
FACE = 7.0       # so far behind the map's shoreline a survey may still see the face of a wall, not the ground on top of it: at Kinsmen Park the two lie 4 m apart
ENDS, SINK = 12.0, 3.0      # along a wall the bed of the next beach goes down within so many metres, by so much: a low lake would leave it dry
BACK = 45.0      # how far from the water the map's squares, let down to the lake at their corners, sag
DRY = 1 / 18     # the slope of a beach nobody has measured
def fall(d): return np.minimum(d, 22) / 17 + np.maximum(d - 22, 0) / 9      # how far the bed lies below the shore, d metres out
def smooth(t): t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)
def polygons(g): return [p for p in shapely.get_parts(shapely.get_parts(g)) if p.geom_type == 'Polygon' and p.area > .05] if g is not None and not g.is_empty else []

def shoreline(sand, lake, reach=9.0):
    """the part of the lake's edge that is a beach's own"""
    near = sand.buffer(reach); return shapely.intersection(shapely.intersection(lake, near.envelope.buffer(5)).boundary, near).difference(near.envelope.buffer(4).boundary.buffer(1.5))
def joined(sand, lake, but=(), reach=7.0):
    """what lies between a beach and the water where the map leaves a gap between them, less what else is known to be there"""
    loc = shapely.intersection(lake, sand.envelope.buffer(40)); u = shapely.union(sand, loc).buffer(reach).buffer(-reach); g = shapely.intersection(u, sand.buffer(reach + 2)).difference(loc).difference(sand); return (shapely.difference(g, shapely.union_all(list(but))) if len(but) else g).buffer(0)
def upon(a, b, line, near=.05):
    """what of the edges a to b lies on a line, cut where the line begins and ends: an edge of the shore may run on past the end of a beach's bed"""
    A, B = [np.zeros((0, 2))], [np.zeros((0, 2))]
    if line is None or line.is_empty: return A[0], B[0]
    ends = shapely.get_coordinates(line)
    for p, q in zip(np.asarray(a, 'f8'), np.asarray(b, 'f8')):
        d = q - p; l = d @ d
        if l < 1e-12: continue
        t = (ends - p) @ d / l; t = t[(np.hypot(*(p + d * t[:, None] - ends).T) < near) & (t > 0) & (t < 1)]; t = np.unique(np.r_[0, t, 1]); r = p + d * t[:, None]; r[-1] = q
        k = shapely.distance(line, shapely.points((r[1:] + r[:-1]) / 2)) < near; A.append(r[:-1][k]); B.append(r[1:][k])
    return np.concatenate(A), np.concatenate(B)
def rims(land, beds, stood):
    """where walls go round a piece of ground and the beds beside it, if part of it stands on a wall: (the edge of the ground, at the ground's height;
    the outer edge of the beds, at theirs; and where the two meet by `stood`, for a wall from the ground down to the bed)"""
    bank, floor = land.boundary, shapely.union_all(list(beds)).boundary
    return bank, shapely.difference(floor, bank.buffer(.1)), shapely.intersection(shapely.intersection(bank, floor.buffer(.1)), stood.buffer(1))
def under(sands, lake):
    """the bed out from the beaches, as far as it is drawn"""
    if not sands: return Polygon()
    return shapely.union_all([shapely.intersection(lake, p) for p in polygons(shapely.union_all([shoreline(q, lake) for q in sands]).simplify(1.0).buffer(RUN, quad_segs=6))] + [Polygon()])
def strip(park, lake, deep=7.0):
    """the shore of a waterfront park as the lake leaves it, where no beach is mapped: a band along the water"""
    loc = shapely.intersection(lake, park.envelope.buffer(30)); return shapely.intersection(loc.buffer(deep), park.buffer(5)).difference(loc).buffer(-.4).buffer(.4)

def astray(at, kinds, by=1.0):
    """which places stand more than `by` metres inside one of the outlines in `kinds`, lists of polygons: less is within what a map may be off by"""
    out = np.zeros(len(at), bool); p = shapely.points(np.asarray(at, 'f8').reshape(-1, 2))
    for gs in kinds:
        g = np.array(list(gs), object)
        if not len(g) or not len(p): continue
        i, k = STRtree(g).query(p, predicate='within'); far = shapely.distance(p[i], shapely.boundary(g[k])) > by; out[i[far]] = True
    return out

def heights(x, n, sand, lake, level, contours):
    """How high the ground and the bed stand at the points of a regular grid (x and n are its columns and rows, 2-D, n falling down
    the rows) about one stretch of beach. contours are [(line, metres)]; returns (z, far): far is how far each point is from where
    the beach's own heights hold, 0 on them. NaN heights nowhere."""
    step = float(x[0, 1] - x[0, 0]); T = Affine(step, 0, x[0, 0] - step / 2, 0, -step, n[0, 0] + step / 2); shp = x.shape
    ras = lambda gs, touch=False: rasterize([(g, 1) for g in gs if not g.is_empty], out_shape=shp, transform=T, dtype='u1', all_touched=touch).astype(bool) if any(not g.is_empty for g in gs) else np.zeros(shp, bool)
    here = box(x.min() - 60, n.min() - 60, x.max() + 60, n.max() + 60); lk = shapely.intersection(lake, here); wet = ras([lk]); edge = shapely.intersection(lk.boundary, here.buffer(-2))
    own = shoreline(sand, lk); cs = [(shapely.intersection(g, here), float(e)) for g, e in contours if g.intersects(here)]
    low = [g for g, e in cs if e == math.floor(level)]; low = shapely.union_all(low) if low else None; low = None if low is None or low.is_empty else low       # the contour just under full: the City's own shore
    P, Z = [], []
    for g, e in cs:
        if e < math.floor(level): continue
        q = shapely.get_coordinates(shapely.segmentize(g, 4)); P.append(q); Z.append(np.full(len(q), e))
    q = shapely.get_coordinates(shapely.segmentize(edge, 4)); base = (math.floor(level) if low is not None else level) + .1
    d = cKDTree(shapely.get_coordinates(shapely.segmentize(low, 1.5))).query(q)[0] if low is not None else np.full(len(q), 1e9); ze = np.where(d < 45, math.floor(level) - np.minimum(d, 14) / 20, base)
    keep = d > 2.5
    if low is not None:   # where the contour runs out in the lake as the map has it, the map's own edge is not at the water
        c = shapely.get_coordinates(shapely.segmentize(low, 4)); inn = ndimage.distance_transform_edt(wet) * step; out = inn[np.clip(np.round((n[0, 0] - c[:, 1]) / step).astype(int), 0, shp[0] - 1), np.clip(np.round((c[:, 0] - x[0, 0]) / step).astype(int), 0, shp[1] - 1)] > 1
        if out.any(): keep &= cKDTree(c[out]).query(q)[0] >= 14
    P.append(q[keep]); Z.append(ze[keep]); P = np.concatenate(P); Z = np.concatenate(Z)
    # out from the shore, the bed: from the deep water in to the first of the contour and the map's edge
    bar = ras([low], True) if low is not None else np.zeros(shp, bool); lab, k = ndimage.label(wet & ~bar)
    deep = ndimage.distance_transform_edt(np.pad(wet, 1, constant_values=True))[1:-1, 1:-1] * step; big = {int(v) for v in np.unique(lab[(deep > min(28.0, deep.max() * .7)) & (lab > 0)])}; bed = np.isin(lab, list(big)) if big else np.zeros(shp, bool)
    z = np.full(shp, np.nan)
    if len(P) >= 4 and len(np.unique(Z)) > 1:
        try: z = LinearNDInterpolator(P, Z)(x, n)
        except Exception: pass
    # where nothing was measured the ground rises from the water at the usual slope
    db = ndimage.distance_transform_edt(~wet) * step if wet.any() else np.full(shp, 99.0); rise = base + db * DRY
    measured = ndimage.distance_transform_edt(~ras([g for g, e in cs if e > math.floor(level)], True)) * step if any(e > math.floor(level) for _, e in cs) else np.full(shp, 1e9)
    w = smooth((70 - measured) / 30); z = np.where(np.isnan(z), rise, z * w + rise * (1 - w))
    if bed.any() and not bed.all():
        dist, (i, j) = ndimage.distance_transform_edt(bed, return_indices=True); at = np.where(np.isnan(z), base, z)[i, j]
        z = np.where(bed, np.minimum(at, level + .3) - fall(dist * step), z)
        if not own.is_empty:      # beside the beach the bed sinks away, or a low lake would leave it dry up to where it stops, and square
            side = ndimage.distance_transform_edt(~ras([own], True)) * step - dist * step; z = np.where(bed, z - 2.5 * smooth((side - 4) / (RUN * .7)) * smooth(dist * step / 5), z)
    z = ndimage.gaussian_filter(z, 1.1)
    off = lambda g, r: np.maximum(ndimage.distance_transform_edt(~ras([g], True)) * step - r, 0) if not g.is_empty else np.full(shp, 1e9)
    return z, np.minimum(off(sand, LAND), off(own, RUN))

def untwist(z, where, most=.1):
    """a grid of heights with its squares made nearly flat where asked: a square bent like a saddle has two ways to be cut in triangles,
    and the ground may be cut one way and the beach lying on it the other, and show through"""
    z = z.copy(); near = where[:-1, :-1] | where[1:, 1:] | where[:-1, 1:] | where[1:, :-1]
    for _ in range(500):
        t = z[:-1, :-1] + z[1:, 1:] - z[:-1, 1:] - z[1:, :-1]; t = np.where(near & (np.abs(t) > most), t, 0) / 8
        if not t.any(): break
        z[:-1, :-1] -= t; z[1:, 1:] -= t; z[:-1, 1:] += t; z[1:, :-1] += t
    return z

class Fine:
    """The map's height grid with finer squares let into it where there are beaches. `grid` is that grid (rows going north from
    gn0, columns east from gx0, `cell` metres apart), `contours(boxes)` gives the contours in some boxes, and `sands` the beaches.
    `level` is a height, or level(x, n) where the map has two lakes: each beach has that of the water before it.
    `ground(x, n)` is the map's height where part of it is known better than the grid holds it (finer.py): the beaches pass into that."""
    def __init__(s, sands, lake, level, contours, grid, gx0, gn0, cell, ground=None):
        s.ground = ground; s.banks = Polygon(); s.g, s.x0, s.n0, s.c = grid, gx0, gn0, cell; s.at = np.full((grid.shape[0] - 1, grid.shape[1] - 1), -1, 'i4'); s.z = []; s._own = None; s.level = level if callable(level) else lambda x, n: np.full(np.shape(x), float(level)); s.edge = shapely.union_all([shoreline(p, lake) for p in sands]) if sands else Polygon()
        s.sand = shapely.union_all(sands) if sands else Polygon(); plain = s.edge.simplify(1.0)
        s.own = shapely.union(s.edge, s.sand)      # bake.py lays the shallows over the land within 16 m of this: a full lake may come up any of the sand, and a little way onto low ground behind it
        s.zone = shapely.union_all([p.simplify(1.0).buffer(LAND + FADE, quad_segs=4) for p in sands] + [plain.buffer(RUN + FADE, quad_segs=4)]) if sands else Polygon()
        s.water = shapely.intersection(lake, s.zone.envelope) if sands else Polygon(); groups = polygons(s.zone.buffer(cell).buffer(-cell)); lines = contours([g.bounds for g in groups]) if groups else []; lt = STRtree([g for g, _ in lines]) if lines else None; sub = 2; h = cell / K / sub
        for g in groups:
            b = g.buffer(2).bounds; i0, i1 = math.floor((b[0] - gx0) / cell), math.floor((b[2] - gx0) / cell); j0, j1 = math.floor((b[1] - gn0) / cell), math.floor((b[3] - gn0) / cell); w, v = (i1 - i0 + 1) * K * sub, (j1 - j0 + 1) * K * sub
            x, n = np.meshgrid(gx0 + i0 * cell + np.arange(w + 1) * h, gn0 + j0 * cell + np.arange(v, -1, -1) * h); own = shapely.intersection(s.sand, g); near = [lines[k] for k in lt.query(box(*b).buffer(70), predicate='intersects')] if lt is not None else []
            z, far = heights(x, n, own, lake, float(s.level(g.centroid.x, g.centroid.y)), near); m = 1 - smooth(far / FADE); z = (z * m + s.coarse(x, n) * (1 - m))[::-1][::sub, ::sub]; m = m[::-1][::sub, ::sub]; z = untwist(z, shapely.dwithin(shapely.points(x, n), own, 9)[::-1][::sub, ::sub])
            for j in range(j1 - j0 + 1):
                for i in range(i1 - i0 + 1):
                    p = m[j * K:j * K + K + 1, i * K:i * K + K + 1]
                    if p.max() > 0 and 0 <= j + j0 < s.at.shape[0] and 0 <= i + i0 < s.at.shape[1] and s.at[j + j0, i + i0] < 0: s.at[j + j0, i + i0] = len(s.z); s.z.append(z[j * K:j * K + K + 1, i * K:i * K + K + 1])
        s.z = np.round(np.array(s.z, 'f8').reshape(-1, K + 1, K + 1) * 16) / 16; s.bed_ = s.z; s.stood = Polygon()
    def stand(s, park, lake, known):
        """a park that ends at a wall, with no beach. The corners of the map's squares that lie in the lake have the lake's height, and the ground
        behind the wall would sag to them, under a full lake. It gets finer squares, at the heights known(x, n) has for it; on the last
        FACE metres and out over the water those of the ground behind. Beside a beach it passes into the beach's own. The bed keeps its heights (bed()), but goes down where it lies before the wall and no longer before its beach"""
        loc = shapely.intersection(lake, park.envelope.buffer(BACK + 30)); land = shapely.intersection(shapely.difference(park, loc), loc.buffer(BACK)); h = s.c / K
        firm = shapely.difference(land, loc.buffer(FACE))
        if firm.is_empty: return
        b = land.buffer(FADE).bounds; i0, i1, j0, j1 = (math.floor((v - o) / s.c) for v, o in ((b[0], s.x0), (b[2], s.x0), (b[1], s.n0), (b[3], s.n0))); w, v = (i1 - i0 + 1) * K, (j1 - j0 + 1) * K
        x, n = np.meshgrid(s.x0 + i0 * s.c + np.arange(w + 1) * h, s.n0 + j0 * s.c + np.arange(v + 1) * h); at = shapely.points(x, n); z = known(x, n); ok = shapely.contains_xy(firm, x, n) & np.isfinite(z)
        if not ok.any(): raise SystemExit('a park that stands above the lake has no surveyed ground')
        near = ndimage.distance_transform_edt(~ok, return_distances=False, return_indices=True); z = ndimage.gaussian_filter(z[near[0], near[1]], .7)
        m = 1 - smooth(shapely.distance(at, land) / FADE)
        if not s.sand.is_empty: m = m * smooth(shapely.distance(at, s.sand) / FADE)
        m[m < 1e-6] = 0; s.z, s.bed_ = list(s.z), list(s.bed_)
        for j in range(j1 - j0 + 1):
            for i in range(i1 - i0 + 1):
                q = np.s_[j * K:j * K + K + 1, i * K:i * K + K + 1]
                if not m[q].any() or not (0 <= j + j0 < s.at.shape[0] and 0 <= i + i0 < s.at.shape[1]): continue
                k = s.at[j + j0, i + i0]
                if k < 0: k = s.at[j + j0, i + i0] = len(s.z); g = np.round(s.coarse(x[q], n[q]) * 16) / 16; s.z.append(g); s.bed_.append(g)
                s.z[k] = np.round((s.z[k] * (1 - m[q]) + z[q] * m[q]) * 16) / 16
        if not s.sand.is_empty:
            b = land.buffer(RUN + FADE).bounds; g = np.arange(K + 1) * h
            for j in range(max(0, math.floor((b[1] - s.n0) / s.c)), min(s.at.shape[0], math.floor((b[3] - s.n0) / s.c) + 1)):
                for i in range(max(0, math.floor((b[0] - s.x0) / s.c)), min(s.at.shape[1], math.floor((b[2] - s.x0) / s.c) + 1)):
                    if (k := s.at[j, i]) < 0: continue
                    q = shapely.points(*np.meshgrid(s.x0 + i * s.c + g, s.n0 + j * s.c + g)); d = shapely.distance(q, land); t = smooth((shapely.distance(q, s.sand) - d - 2) / (ENDS - 2)) * (1 - smooth((d - RUN) / FADE))
                    if t.any(): s.bed_[k] = np.round((s.bed_[k] - SINK * t) * 16) / 16
        s.z, s.bed_ = np.array(s.z), np.array(s.bed_); s.zone = shapely.union(s.zone, land.buffer(FADE)); s.stood = shapely.union(s.stood, land)
    def raised(s, site, by, ground):
        """ground that is built up inside `site`, like the bank a bridge's road climbs on: by(x, n, ground) gives its height. It is steeper than the map's own
        squares can hold, so every square it touches gets finer ones. `ground(x, n)` is the map's height with the bank in its grid, which is the ground of this from here on"""
        h = s.c / K; b = site.bounds; a = np.arange(K + 1) * h; s.z, s.bed_ = list(s.z), list(s.bed_)
        for j in range(max(0, math.floor((b[1] - s.n0) / s.c)), min(s.at.shape[0], math.floor((b[3] - s.n0) / s.c) + 1)):
            for i in range(max(0, math.floor((b[0] - s.x0) / s.c)), min(s.at.shape[1], math.floor((b[2] - s.x0) / s.c) + 1)):
                x, n = np.meshgrid(s.x0 + i * s.c + a, s.n0 + j * s.c + a); k = s.at[j, i]; z, bed = (s.z[k], s.bed_[k]) if k >= 0 else [np.round(s.coarse(x, n) * 16) / 16] * 2; up = [np.round(by(x, n, v) * 16) / 16 for v in (z, bed)]
                if k >= 0: s.z[k], s.bed_[k] = up
                elif (up[0] != z).any() or (np.abs(ground(x, n) - z) > 1 / 16).any(): s.at[j, i] = len(s.z); s.z.append(up[0]); s.bed_.append(up[1])
        s.z, s.bed_ = (np.array(v).reshape(-1, K + 1, K + 1) for v in (s.z, s.bed_)); s.banks = site; s.ground = ground
    def rooted(s, at, full=.5, over=.06, slope=1 / 6):
        """lifts the ground round trees that somebody has mapped, `at` their places, where a full lake would stand round the trunk: no real tree grows
        there, so it is the ground that is too low. The finer square it stands on is dry, and the land falls from there at `slope` to what it was; what the lake covers at its usual
        level stays as it is, or the water's edge would bulge round every trunk. Tells how many"""
        if not len(at) or not len(s.z): return 0
        x, n = np.asarray(at, 'f8').T; i, j = np.floor((x - s.x0) / s.c).astype(int), np.floor((n - s.n0) / s.c).astype(int); ok = (i >= 0) & (j >= 0) & (j < s.at.shape[0]) & (i < s.at.shape[1]); ok[ok] = s.at[j[ok], i[ok]] >= 0
        x, n = x[ok], n[ok]; top = s.level(x, n) + full + over; low = np.flatnonzero(s(x, n) < top - over); h = s.c / K; wide = h * math.sqrt(2); a = np.arange(K + 1) * h; s.z, s.bed_ = np.array(s.z), np.array(s.bed_)
        for t in low:
            far = wide + 3 / slope      # as far as the lift can reach: no ground by a beach lies 3 m under a full lake
            for j in range(max(0, math.floor((n[t] - far - s.n0) / s.c)), min(s.at.shape[0], math.floor((n[t] + far - s.n0) / s.c) + 1)):
                for i in range(max(0, math.floor((x[t] - far - s.x0) / s.c)), min(s.at.shape[1], math.floor((x[t] + far - s.x0) / s.c) + 1)):
                    k = s.at[j, i]
                    if k < 0: continue
                    X, N = np.meshgrid(s.x0 + i * s.c + a, s.n0 + j * s.c + a); up = np.ceil((top[t] - slope * np.maximum(np.hypot(X - x[t], N - n[t]) - wide, 0)) * 16) / 16
                    under = (np.abs(X - x[t]) < h) & (np.abs(N - n[t]) < h); up[~under & (s.z[k] < top[t] - over - full + .1)] = -np.inf
                    for dj, di in ((-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)):      # next to a square of the map's own the edge stays, or there would be a crack
                        if not (0 <= j + dj < s.at.shape[0] and 0 <= i + di < s.at.shape[1]) or s.at[j + dj, i + di] < 0: up[{-1: 0, 0: slice(None), 1: K}[dj], {-1: 0, 0: slice(None), 1: K}[di]] = -np.inf
                    s.z[k] = np.maximum(s.z[k], up); s.bed_[k] = np.maximum(s.bed_[k], up)
        return len(low)
    def bed(s, x, n): return s(x, n, s.bed_)
    def cut(s, a, b, parts=0):
        """the edges a to b, cut wherever the ground bends under them: on the lines of the map's squares, and in finer ones on theirs and
        on the diagonals they are folded along. A wall drawn straight from corner to corner leaves a slit between it and the ground.
        `parts`: how many the tile draws the map's own squares in, a side, if it shows them folded; none, and they are cut on their lines alone"""
        A, B = [], []; fine = lambda p: s.at[s.cell(p[..., 0], p[..., 1])[3], s.cell(p[..., 0], p[..., 1])[2]] >= 0
        def at(lines):      # where the edge meets the lines of a family: x, n or x + n a whole number of steps
            t = [np.zeros(0)]
            for u, v, c in lines:
                if abs(v) > 1e-9: k = np.arange(math.ceil(min(u, u + v) / c), math.floor(max(u, u + v) / c) + 1); t.append((k * c - u) / v)
            return np.concatenate(t)
        folded = lambda o, d, h: at([(o[0], d[0], h), (o[1], d[1], h), (o.sum(), d.sum(), h)])
        for p, q in zip(np.asarray(a, 'f8'), np.asarray(b, 'f8')):
            o, d = p - [s.x0, s.n0], q - p; t = np.unique(np.clip(np.r_[0, at([(o[0], d[0], s.c), (o[1], d[1], s.c)]), 1], 0, 1)); m = (t[1:] + t[:-1]) / 2; f = fine(p + d * m[:, None])
            for w, k in ((folded(o, d, s.c / K), f), (folded(o, d, s.c / parts) if parts else np.zeros(0), ~f)): w = w[(w > 0) & (w < 1)]; m = np.r_[m, w[k[np.clip(np.searchsorted(t, w) - 1, 0, len(f) - 1)]]]
            t = np.unique(np.r_[t, m[len(f):]]); t = t[np.r_[True, np.diff(t) > 1e-6]]; t[-1] = 1.0; r = p + d * t[:, None]; r[-1] = q; A.append(r[:-1]); B.append(r[1:])
        return np.concatenate(A), np.concatenate(B)
    def cell(s, x, n): fx = np.clip((np.asarray(x, 'f8') - s.x0) / s.c, 0, s.g.shape[1] - 1.001); fn = np.clip((np.asarray(n, 'f8') - s.n0) / s.c, 0, s.g.shape[0] - 1.001); return fx, fn, fx.astype(int), fn.astype(int)
    def coarse(s, x, n):
        if s.ground is not None: return s.ground(x, n)
        fx, fn, i, j = s.cell(x, n); a, b = fx - i, fn - j; g = s.g; return (g[j, i] * (1 - a) + g[j, i + 1] * a) * (1 - b) + (g[j + 1, i] * (1 - a) + g[j + 1, i + 1] * a) * b
    def __call__(s, x, n, Z=None):
        out = s.coarse(x, n)
        if not len(s.z): return out
        fx, fn, i, j = s.cell(x, n); k = s.at[j, i]; m = k >= 0
        if not np.any(m): return out
        u, v = (fx - i) * K, (fn - j) * K; p, q = np.minimum(u.astype(int), K - 1), np.minimum(v.astype(int), K - 1); a, b = u - p, v - q; Z = s.z if Z is None else Z; k_ = np.where(m, k, 0)
        A, B, C, D = Z[k_, q, p], Z[k_, q, p + 1], Z[k_, q + 1, p], Z[k_, q + 1, p + 1]      # flat on either side of the diagonal `squares` cuts along
        return np.where(m, np.where(a + b <= 1, A + a * (B - A) + b * (C - A), D + (1 - a) * (C - D) + (1 - b) * (B - D)), out)
    def over(s, drawn):
        """the ground as it is drawn, where the rest of a tile is drawn as `drawn` says"""
        def f(x, n):
            _, _, i, j = s.cell(x, n); return np.where(s.at[j, i] >= 0, s(x, n), drawn(x, n))
        return f
    def squares(s, x0, n0, size, parts=1):
        """the squares a tile's ground is cut into: the map's own, and the finer ones in their place. A finer one that is bent comes as two
        triangles (five points each, like a square, one of them twice): what is laid on the ground is cut up apart from the ground, and
        only where both are flat does neither show through the other. The map's own come in `parts` by `parts` where a tile is drawn finer"""
        k = round(size / s.c); i0, j0 = round((x0 - s.x0) / s.c), round((n0 - s.n0) / s.c); i, j = np.meshgrid(np.arange(k), np.arange(k)); i, j = i.ravel(), j.ravel()
        inside = (i + i0 >= 0) & (j + j0 >= 0) & (i + i0 < s.at.shape[1]) & (j + j0 < s.at.shape[0]); f = np.zeros(len(i), bool); f[inside] = s.at[j[inside] + j0, i[inside] + i0] >= 0
        e = s.c / parts; p, q = np.meshgrid(np.arange(parts), np.arange(parts)); a, b = (x0 + i[~f, None] * s.c + p.ravel() * e).ravel(), (n0 + j[~f, None] * s.c + q.ravel() * e).ravel()
        out = [shapely.box(a, b, a + e, b + e)]; h = s.c / K; p, q = np.meshgrid(np.arange(K), np.arange(K)); p, q = p.ravel(), q.ravel()
        if f.any():
            a, b = (x0 + i[f, None] * s.c + p * h).ravel(), (n0 + j[f, None] * s.c + q * h).ravel(); k_ = s.at[j[f] + j0, i[f] + i0]; t = np.logical_or(*((z[:, :-1, :-1] + z[:, 1:, 1:] - z[:, :-1, 1:] - z[:, 1:, :-1]).reshape(-1) != 0 for z in (s.z[k_], s.bed_[k_])))
            out.append(shapely.box(a[~t], b[~t], a[~t] + h, b[~t] + h)); a, b = a[t], b[t]
            for tri in (((0, 0), (1, 0), (0, 1), (0, 1), (0, 0)), ((1, 0), (1, 1), (0, 1), (0, 1), (1, 0))): out.append(shapely.polygons(np.stack([np.column_stack([a + u * h, b + v * h]) for u, v in tri], 1)))
        return np.concatenate(out)
    def close(s, g, banks=True): return not s.zone.is_empty and s.zone.intersects(g) or banks and not s.banks.is_empty and s.banks.intersects(g)
    def lower(s, by=.45, full=.5):
        """the squares where nothing wild may be planted: the ground stands well below the map's there, by whose own grid a page plants its
        trees, or a full lake comes over it"""
        h = s.c / K; out = []
        for j, i in np.argwhere(s.at >= 0):
            x, n = np.meshgrid(s.x0 + (i + np.arange(K + 1) / K) * s.c, s.n0 + (j + np.arange(K + 1) / K) * s.c); z = s.z[s.at[j, i]]; d = (s.coarse(x, n) - z > by) | (z < s.level(x, n) + full); q = d[:-1, :-1] | d[1:, 1:] | d[:-1, 1:] | d[1:, :-1]
            if q.any(): v, u = np.nonzero(q); a, b = s.x0 + i * s.c + u * h, s.n0 + j * s.c + v * h; out.append(shapely.union_all(shapely.box(a, b, a + h, b + h)))
        return out
    def out(s, x, n):
        """how much of the bed shows through the water: 255 at the shore and wherever the lake comes up a beach, 0 where it stops being
        drawn, out in the lake or on the low ground beside the beach"""
        if s._own is None: s._own = cKDTree(shapely.get_coordinates(shapely.segmentize(s.edge, 1.5))); shapely.prepare(s.water)
        d = s._own.query(np.column_stack([x, n]))[0]; side = shapely.distance(shapely.points(x, n), s.own)
        return np.round(255 * (1 - np.where(shapely.contains_xy(s.water, x, n), smooth((d - RUN * .45) / (RUN * .5)), smooth((side - 8) / 7.5))))
