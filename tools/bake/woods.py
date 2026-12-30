"""Woods as a grid instead of a list of trees. A square kilometre of forest is thousands of trees nobody has surveyed, so a
tile says only what grows where, one byte for each 10 m cell (0: nothing), and the page plants the trees itself
(web/src/engine/canopy.ts), the same ones every time. That is a few hundred bytes a tile where a list took 17 kB, which
is what lets a city take in whole mountains. Surveyed trees are still listed one by one.

A kind of wood is { d: how many of its cells hold a tree, h: [lowest, tallest] in metres, mix: [[group, share], ...] with
the groups of solids.TREE, j: how far a tree may stand from the middle of its cell, 0 to 1 }."""
import numpy as np
from solids import TREE
CELL, N = 10.0, 100   # 100 x 100 cells of 10 m in a 1 km tile

def kind(d, h, mix, j=0.7): return dict(d=round(float(d), 3), h=[round(float(v), 1) for v in h], mix=[[TREE[k], w] for k, w in mix.items()], j=j)

# what stands on each class of land where a city says no more: mixed trees, as far apart as they always were here
ANY = {'unknown': 1}
KINDS = {'wood': kind(.309, (8.5, 15), ANY), 'park': kind(.128, (6.5, 10.5), ANY), 'reserve': kind(.087, (6.5, 10.5), ANY), 'cemetery': kind(.069, (6.5, 10.5), ANY),
         'scrub': kind(.057, (4.2, 8.2), ANY), 'golf': kind(.043, (6.5, 10.5), ANY), 'orchard': kind(.92, (3, 4.2), {'flowering': 1}, .12)}

def grid(classes, blocked, order):
    """One byte a cell, row 0 in the north. classes: {name: 100 x 100 mask}, later in `order` winning; blocked: 200 x 200, the
    5 m squares no tree may stand on (streets, roofs, water). Returns the bytes, 0 or 1 + the kind's place in `order`."""
    out = np.zeros((N, N), 'u1')
    for i, k in enumerate(order):
        if k in classes: out[classes[k]] = i + 1
    b = blocked.reshape(N, 2, N, 2).any(axis=(1, 3)); out[b] = 0
    return out

def orchards(areas, points):
    """the kinds of land with every vineyard that holds one of the points made an orchard, and how many were. Records are (shape, class, ...). The points were set in an
    earlier release of the map's data: where a tenth of them lie in no vineyard or orchard any more, the list is out of date, and the bake stops"""
    import shapely
    t = shapely.STRtree(points); out, n, seen = [], 0, set()
    for a in areas:
        if a[1] in ('vineyard', 'orchard'):
            k = t.query(a[0], predicate='intersects'); seen.update(k.tolist())
            if len(k) and a[1] == 'vineyard': a = (a[0], 'orchard', *a[2:]); n += 1
        out.append(a)
    if len(points) - len(seen) > .1 * len(points): raise SystemExit(f'orchards.json: {len(points) - len(seen)} of its {len(points)} fields are not on the map: make it again')
    return out, n
