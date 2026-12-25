"""Ground known better than the rest of the map. The bake keeps the land's height on one grid, a point every 31 m. Where a city
knows a place better (cities/<id>/bake/ground.py), the tiles there are drawn on a grid three times as fine, and their shading,
which costs a page far less than triangles do, on one six times as fine. At the edge of the patch the fine ground eases into the
coarse, so that no crack opens between a fine tile and its neighbour. Local metres, x east and n north; tested apart from bake.py."""
import numpy as np
from scipy import ndimage

STEP, SHADE = 3, 2      # fine cells to a coarse one; heights to a fine cell, for the shading alone
EASE = 90.0             # metres over which the fine ground gives way to the coarse at the patch's edge

def bilinear(G, x, n, x0, n0, cell):
    h, w = G.shape; fx = np.clip((np.asarray(x, float) - x0) / cell, 0, w - 1.001); fn = np.clip((np.asarray(n, float) - n0) / cell, 0, h - 1.001)
    i, j = fx.astype(int), fn.astype(int); a, b = fx - i, fn - j
    return (G[j, i] * (1 - a) + G[j, i + 1] * a) * (1 - b) + (G[j + 1, i] * (1 - a) + G[j + 1, i + 1] * a) * b

class Patch:
    """tiles: the first tile east and north and the last; known(x, n): heights, nan where it knows none; coarse(x, n): the map's;
    water(x, n): the level of the water there, nan on land, or None; floor: the least height of dry land; cell: the coarse grid's"""
    def __init__(s, tiles, known, coarse, water=None, floor=-1e9, tile=1000, cell=1000 / 32, q=16.0):
        s.tiles = tiles; s.cell = cell / STEP; s.x0, s.n0 = tiles[0] * tile, tiles[1] * tile; s.x1, s.n1 = (tiles[2] + 1) * tile, (tiles[3] + 1) * tile
        fine = s.cell / SHADE; w, h = (round((b - a) / fine) + 1 for a, b in ((s.x0, s.x1), (s.n0, s.n1)))
        # looked up at twice the grain and smoothed: between two contours a hill is a staircase of flat triangles
        k = 2; X, N = np.meshgrid(s.x0 + np.arange((w - 1) * k + 1) * fine / k, s.n0 + np.arange((h - 1) * k + 1) * fine / k)
        Z = np.asarray(known(X, N), 'f8'); C = np.asarray(coarse(X, N), 'f8'); Z = np.where(np.isfinite(Z), Z, C)
        Z = ndimage.gaussian_filter(Z, 1.5, mode='nearest')[::k, ::k]; X, N, C = X[::k, ::k], N[::k, ::k], C[::k, ::k]
        Z = np.maximum(Z, floor)
        if water is not None: L = np.asarray(water(X, N), 'f8'); Z = np.where(np.isfinite(L), L, Z)
        edge = np.minimum.reduce([X - s.x0, s.x1 - X, N - s.n0, s.n1 - N]); t = np.clip(edge / EASE, 0, 1); t = t * t * (3 - 2 * t)
        s.H = (np.round((C + (Z - C) * t) * q) / q).astype('f4'); s.shade = fine; s.cover = None; s.mesh = s.H[::SHADE, ::SHADE]
    def holds(s, x, n): return (np.asarray(x) >= s.x0) & (np.asarray(x) <= s.x1) & (np.asarray(n) >= s.n0) & (np.asarray(n) <= s.n1)
    def height(s, x, n): return bilinear(s.mesh, x, n, s.x0, s.n0, s.cell)
    def drawn(s, x, n):
        """the ground as its triangles lie, two to a cell, parted from the south-east corner to the north-west one; height() is what things stand on"""
        x, n = np.asarray(x, float), np.asarray(n, float); h, w = s.mesh.shape; u, v = (x - s.x0) / s.cell, (n - s.n0) / s.cell; i, j = np.clip(u.astype(int), 0, w - 2), np.clip(v.astype(int), 0, h - 2); a, b = u - i, v - j
        G = s.mesh.astype('f8'); sw, se, nw, ne = G[j, i], G[j, i + 1], G[j + 1, i], G[j + 1, i + 1]; return np.where(a + b < 1, sw + (se - sw) * a + (nw - sw) * b, ne + (nw - ne) * (1 - a) + (se - ne) * (1 - b))
    def tile(s, tx, ty): return s.tiles[0] <= tx <= s.tiles[2] and s.tiles[1] <= ty <= s.tiles[3]
    def coarsen(s, G, gx0, gn0, cell):
        """write the patch into the map's own grid, which holds what the far ground and the shape of the hills are drawn from"""
        i0, j0 = round((s.x0 - gx0) / cell), round((s.n0 - gn0) / cell); m = s.mesh[::STEP, ::STEP]; G[j0:j0 + m.shape[0], i0:i0 + m.shape[1]] = m
    def lay(s, cover):
        """what covers the ground at the drawn points: cover(X, N, heights) gives shares from 0 to 1, kept in 32 steps"""
        h, w = s.mesh.shape; X, N = np.meshgrid(s.x0 + np.arange(w) * s.cell, s.n0 + np.arange(h) * s.cell); s.cover = np.round(np.round(np.clip(cover(X, N, s.mesh.astype('f8')), 0, 1) * 31) * 255 / 31).astype('u1')
    def wild(s, c):
        """does this line run through open country (the fourth share of the cover), for the most part? No pavement runs beside a road there"""
        return s.cover is not None and float(np.mean(bilinear(s.cover[3], c[:, 0], c[:, 1], s.x0, s.n0, s.cell))) > 128
    def meta(s): return dict(x0=s.x0, n0=s.n0, cell=s.shade, w=int(s.H.shape[1]), h=int(s.H.shape[0]), k=SHADE, **(dict(cover=len(s.cover)) if s.cover is not None else {}))
