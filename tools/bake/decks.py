"""How high docks are drawn. In the big lake, and in the sea, a dock is as high as the ground beside it but never lower than a full lake. In a smaller
lake that a city names in bake.json "docks" it lies at one height over that lake: the ground there is taken from the nearest shore, which is a
wall under a cliff and too low on a flat beach. Plain shapes in and out, so it is tested apart from bake.py."""
import numpy as np, shapely

OVER = .9      # metres a dock lies over the water

def decks(docks, high, lakes):
    """docks: their shape over water; high(x, n): how high they are otherwise; lakes: [(shape, level)] -> [(shape, how high)], without empty ones"""
    out, rest = [], docks
    for lake, level in lakes:
        d = shapely.intersection(rest, lake).buffer(0)
        if not d.is_empty: out.append((d, lambda x, n, up=level + OVER: np.full(np.shape(x), up))); rest = shapely.difference(rest, lake).buffer(0)
    return ([] if rest.is_empty else [(rest, high)]) + out
