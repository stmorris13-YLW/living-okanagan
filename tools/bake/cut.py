"""Cut a line to the map's edges without breaking it where it crosses itself."""
import numpy as np, shapely


def pieces(line, x0, n0, x1, n1, shortest=80):
    """The parts of a line inside a box, in one piece for each time it comes in, the longest first.
    shapely.intersection also splits a line at every place it crosses or runs over itself, as a bus does that turns round
    at an exchange: what comes back then is scraps, in no useful order."""
    p = shapely.get_coordinates(line); runs, run = [], []
    for a, b in zip(p[:-1], p[1:]):
        d = b - a; lo, hi = 0.0, 1.0   # the part of this step that is inside (Liang and Barsky)
        for i, low, high in ((0, x0, x1), (1, n0, n1)):
            if d[i] == 0:
                if not low <= a[i] <= high: lo, hi = 1.0, 0.0
            else:
                s, t = sorted(((low - a[i]) / d[i], (high - a[i]) / d[i])); lo, hi = max(lo, s), min(hi, t)
        if lo > hi:
            runs.append(run); run = []; continue
        if lo > 0 or not run:
            runs.append(run); run = [a + d * lo]
        run.append(a + d * hi)
        if hi < 1: runs.append(run); run = []
    runs.append(run)
    out = [shapely.LineString(np.array(r)) for r in runs if len(r) > 1]
    return sorted((g for g in out if g.length > shortest), key=lambda g: -g.length)
