"""What Kelowna's hand-built landmarks are put together from (landmarks.py, midtown.py): solids gathered about a point, round ones,
curved sheets and gabled roofs. Local metres, x east, n north, z up."""
import math, numpy as np
from shapely.geometry import Point, Polygon, box
from solids import extrude, paint, part_solid

LAT, LON, M_LAT, M_LON = 49.8872, -119.4965, 111226.887, 71863.334     # the middle of the map, and metres in a degree there
def _ll(x, n): return dict(lat=LAT + n / M_LAT, lon=LON + x / M_LON)
def _turn(v, deg):
    a = math.radians(deg); v = np.asarray(v, float).copy(); c, s = math.cos(a), math.sin(a); v[:, 0], v[:, 1] = v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c; return v
class Kit:
    """solids gathered about a point, then turned and set down"""
    def __init__(k): k.parts = []
    def add(k, vt, colour, style='structure'): k.parts.append((np.asarray(vt[0], float), np.asarray(vt[1]).reshape(-1), style, paint(colour) if isinstance(colour, str) else colour)); return k
    def block(k, x0, y0, x1, y1, z0, z1, colour, style='structure'): return k.add(part_solid(box(x0, y0, x1, y1), z0, z1, floor=z0 > .3, below=0), colour, style)
    def disc(k, x, y, r, z0, z1, colour, n=24): return k.add(extrude(Point(x, y).buffer(r, quad_segs=n // 4), z0, z1, 0), colour)
    def tube(k, path, radii, colour, sides=8): return k.add(tube(path, radii, sides), colour)
    def bar(k, a, b, r, colour): return k.add(tube([a, b], [r, r], 4), colour)
    def set(k, x, n, g, deg=0.0): return [(_turn(v, deg) + (x, n, g), t, s, c) for v, t, s, c in k.parts]
def tube(path, radii, sides=8):
    """a round solid along a path, closed at both ends"""
    P = np.asarray(path, float); R = np.broadcast_to(np.asarray(radii, float), len(P)); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1), 1e-9)[:, None]
    up = np.array([0, 0, 1.0]) if abs(T[0][2]) < .9 else np.array([1.0, 0, 0]); V, I, a = [], [], np.arange(sides)
    for p, t, r in zip(P, T, R):
        u = np.cross(up, t); u = u / max(np.linalg.norm(u), 1e-9); w = np.cross(t, u); up = w; q = 2 * math.pi * (a + .5) / sides; V.append(p + r * (np.cos(q)[:, None] * u + np.sin(q)[:, None] * w))
    j = (a + 1) % sides
    for i in range(len(P) - 1): n = i * sides; I.append(np.column_stack([n + a, n + j, n + sides + a, n + j, n + sides + j, n + sides + a]))
    e = (len(P) - 1) * sides; I += [np.array([[0, m + 1, m] for m in range(1, sides - 1)]), np.array([[e, e + m, e + m + 1] for m in range(1, sides - 1)])]
    return np.vstack(V), np.concatenate([i.reshape(-1) for i in I])
def sheet(f, nu, nv, thick=.2):
    """a curved sheet: f(u, v) -> a point, u and v from 0 to 1, with a back, and an edge between"""
    U, W = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1), indexing='ij'); P = np.array([[f(u, v) for u, v in zip(a, b)] for a, b in zip(U, W)], float)
    du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1); N = np.cross(du, dv); N /= np.maximum(np.linalg.norm(N, axis=2), 1e-6)[..., None]; A, B = P + N * thick / 2, P - N * thick / 2; k = (nu + 1) * (nv + 1); ix = lambda i, j: i * (nv + 1) + j; T = []
    for i in range(nu):
        for j in range(nv): a, b, c, d = ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1); T += [(a, b, c), (a, c, d), (k + a, k + c, k + b), (k + a, k + d, k + c)]
    rim = [ix(i, 0) for i in range(nu + 1)] + [ix(nu, j) for j in range(1, nv + 1)] + [ix(i, nv) for i in range(nu - 1, -1, -1)] + [ix(0, j) for j in range(nv - 1, 0, -1)]
    for a, b in zip(rim, rim[1:] + rim[:1]): T += [(a, k + a, b), (b, k + a, k + b)]
    return np.vstack([A.reshape(-1, 3), B.reshape(-1, 3)]), np.array(T).reshape(-1)

def flatwise(p, at, facing, out=.0, thick=.14):
    """an outline drawn on a wall, (along it, up it), as a thin solid: `at` is a point of the wall and `facing` the way it looks, in degrees from east"""
    V, I = extrude(p, out, out + thick, 0); a = math.radians(facing); m, u = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
    return np.column_stack([np.asarray(at) + V[:, :1] * u + V[:, 2:] * m, V[:, 1]]), I
def pointed(w, z0, z1, rise=None):
    """a pointed arch w wide from z0 to its tip at z1"""
    r = rise or w * .85; h = w / 2; t = np.linspace(0, 1, 6)[1:]; right = [(h * (1 - q) ** .62, z1 - r + r * q) for q in t[:-1]]
    return Polygon([(-h, z0), (h, z0), (h, z1 - r), *right, (0, z1), *[(-x, z) for x, z in right[::-1]], (-h, z1 - r)])
def gabled(k, x0, y0, x1, y1, eave, ridge, wall, roof, along='x', over=.45, foot=0.0, thick=.2):
    """a wing under a gable: walls to the eaves, a gable at each end, and two slopes of roof that hang over; `along` is the way the ridge runs"""
    swap = (lambda P: P) if along == 'x' else (lambda P: [(y, x, z) for x, y, z in P]); (a0, b0, a1, b1) = (x0, y0, x1, y1) if along == 'x' else (y0, x0, y1, x1); m = (b0 + b1) / 2; s = (ridge - eave) / ((b1 - b0) / 2)
    k.block(x0, y0, x1, y1, foot, eave, wall)
    k.add((np.array(swap([(a, b, z) for a in (a0, a1) for b, z in ((b0, eave - .05), (b1, eave - .05), (m, ridge - .05))])), np.array([0, 2, 1, 3, 4, 5, 0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 2, 0, 3, 2, 3, 5])), wall)
    for e, b in ((-1, b0), (1, b1)):
        lo, hi = (b + e * over, eave - over * s), (m, ridge); q = [(a, y, z + t) for t in (0, thick) for a, (y, z) in ((a0 - over, lo), (a1 + over, lo), (a1 + over, hi), (a0 - over, hi))]
        k.add((np.array(swap(q)), np.array([0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7])), roof)
    return k

def _m(name, x, n, radius, pieces, **more): return dict(name=name, **_ll(x, n), radius=radius, pieces=pieces, **more)
