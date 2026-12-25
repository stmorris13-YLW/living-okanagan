"""The shape of Knox Mountain, from the City of Kelowna's contours, one for every metre of height. The open elevation tiles the
rest of the valley stands on are about 20 m to a sample, and the map keeps one height in 31 m of them: enough for a hillside
seen across the lake, too little for bluffs, gullies and the shelf a trail runs on. Read by tools/bake/bake.py: HEIGHTS(geo)
gives [((first tile east, first north, last east, last north), heights)], heights(x, n) being metres above the sea at local
points. tools/bake/finer.py lays them into the map."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, shapely
from opendata import shapes

TILES = (0, 1, 2, 4)      # Knox Mountain Park and the streets about its foot
SLACK = 8e-6              # degrees, under a metre
GRAIN = 2.5               # metres between the heights kept

def HEIGHTS(geo):
    from geo import TILE, inv, to_local
    from finer import bilinear
    path = os.path.join(geo, 'ras', 'ground_knox.npy'); a, b, c, d = TILES[0] * TILE - 150, TILES[1] * TILE - 150, (TILES[2] + 1) * TILE + 150, (TILES[3] + 1) * TILE + 150
    if not os.path.exists(path):      # triangles between the contours, read off once
        from scipy.interpolate import LinearNDInterpolator
        (w, e), (s, n) = (tuple(float(v) for v in q) for q in inv(np.array([a, c]), np.array([b, d]))); P = []
        for g, p in shapes(geo, 'contours_knox', 'OpenData_Environment/MapServer/0', ['ELEVATION'], (w, s, e, n), slack=SLACK):
            q = shapely.get_coordinates(to_local(g)); q = q[(q[:, 0] > a) & (q[:, 0] < c) & (q[:, 1] > b) & (q[:, 1] < d)]
            if len(q): P.append(np.column_stack([q, np.full(len(q), float(p['ELEVATION']))]))
        P = np.concatenate(P); G = LinearNDInterpolator(P[:, :2], P[:, 2])(*np.meshgrid(np.arange(a, c + 1, GRAIN), np.arange(b, d + 1, GRAIN))).astype('f4')
        os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path + '.part.npy', G); os.replace(path + '.part.npy', path)
    G = np.load(path); return [(TILES, lambda x, n: bilinear(G, x, n, a, b, GRAIN))]
