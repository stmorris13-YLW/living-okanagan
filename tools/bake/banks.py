"""How far down the wall under a shore goes. Under most shores it is as deep everywhere. Beside a lake whose level is known (city.json "lakes")
it goes on until it is under the water: on a steep shore the land at the edge can stand far above the lake, and water showed beneath the wall.
Plain numbers in and out, so it is tested apart from bake.py."""
import numpy as np, shapely

UNDER = 2.      # metres the wall goes on below the lake
CLIFF = 4.      # metres over the lake from which a bank is bare stone, and not a wall somebody built
STONE = 'deckside'      # the page knows only walls, piers and the sides of bridges as upright: 'rock' is ground to it, and snow would cover the cliff

def beside(a, b, lakes, reach):
    """the level of the lake that each edge a to b of a shore lies beside, at most `reach` metres off; nan for an edge beside none. lakes: [(shape, level)]"""
    m = shapely.points((np.asarray(a, float) + b) / 2); out = np.full(len(m), np.nan)
    for lake, level in lakes: out[np.isnan(out) & (shapely.distance(m, lake) <= reach)] = level
    return out

def cliff(za, zb, level):
    """which edges stand so high over their lake that they are drawn as bare stone"""
    return np.fmax(za, zb) - np.where(np.isnan(level), np.inf, level) > CLIFF

def foot(z, level, depth):
    """how high the foot of the wall is, where its top is at z"""
    return np.where(np.isnan(level), z - depth, np.fmin(z - depth, level - UNDER))
