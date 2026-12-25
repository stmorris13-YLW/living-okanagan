"""What the open ground of Knox Mountain is covered with, on the hill's fine ground. The City's Sensitive Ecosystem Inventory
(2009) maps which places are woodland, grassland, rock outcrop, talus, shrub or wetland, often several to a place with the
share of each; the canopy map (crowns.py) shows where the trees are; and the slope itself says where, within a place, its rock
shows. How they are put together, and the colours, are our own estimate: no picture of the ground was used. Read by
tools/bake/bake.py: COVER(geo) gives, for each piece of HEIGHTS, a function of points and their heights to four shares from 0
to 1: under trees, bare rock or scree, green and damp, and how far this is open hillside at all (0 in streets and gardens)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from opendata import shapes

OPEN = ('Knox Mountain Park',)        # parks that are hillside, not lawn
BARE = {('SV', 'ro'): 1.0, ('SV', 'ta'): 1.0}
DAMP = {'WN': 1.0, 'RI': .9, 'MF': .5}
_kept = {}

def within():
    from geo import TILE, inv
    from heights import TILES
    (w, e), (s, n) = inv(np.array([TILES[0], TILES[2] + 1]) * TILE, np.array([TILES[1], TILES[3] + 1]) * TILE); return float(w), float(s), float(e), float(n)
def places(geo):
    """[(outline in local metres, [(class, subclass, share)])]"""
    from geo import to_local
    if 'places' not in _kept:
        f = ['OBJECTID'] + [f'{k}_{i}' for i in (1, 2, 3) for k in ('SDEC', 'SECL', 'SESUBCL')]; out = []
        for g, p in shapes(geo, 'ecosystems_knox', 'OpenData_Environment/MapServer/3', f, within()):
            out.append((to_local(g).buffer(0), [((p.get(f'SECL_{i}') or '').strip(), (p.get(f'SESUBCL_{i}') or '').strip(), float(p.get(f'SDEC_{i}') or 0) / 10) for i in (1, 2, 3) if (p.get(f'SECL_{i}') or '').strip()]))
        _kept['places'] = out
    return _kept['places']
def parks(geo):
    from geo import to_local
    if 'parks' not in _kept: _kept['parks'] = [(p.get('LOCATIONDESC') or '', to_local(g).buffer(0)) for g, p in shapes(geo, 'parks_knox', 'OpenData_Planning_and_other/MapServer/14', ['LOCATIONDESC', 'NOTE1'], within())]
    return _kept['parks']
def wild(geo):
    """the open hillside: the big park, and the ground the inventory calls anything but built up"""
    import shapely
    if 'wild' not in _kept:
        built = shapely.union_all([g for g, c in places(geo) if c and c[0][0] == 'NS'] or [shapely.Polygon()]); park = shapely.union_all([g for n, g in parks(geo) if n in OPEN])
        g = shapely.union_all([park] + [g for g, c in places(geo) if c and c[0][0] != 'NS']); g = shapely.union(g.difference(built), park); _kept['wild'] = g.buffer(12).buffer(-12); shapely.prepare(_kept['wild'])
    return _kept['wild']
def watery(geo):
    import shapely
    if 'watery' not in _kept: _kept['watery'] = shapely.union_all([g.buffer(8) for g, c in places(geo) if sum(s for k, _, s in c if k in DAMP) >= .5] or [shapely.Polygon()]); shapely.prepare(_kept['watery'])
    return _kept['watery']

def mottle(x, n, size):
    """soft patches about `size` metres across, -1 to 1, the same ones every time"""
    u, v = np.asarray(x) / size, np.asarray(n) / size; i, j = np.floor(u), np.floor(v); a, b = u - i, v - j; a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    r = lambda i, j: (np.sin(i * 127.1 + j * 311.7 + size) * 43758.5453) % 1.0
    return ((r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b) * 2 - 1

def COVER(geo):
    import shapely
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    from scipy import ndimage
    from crowns import tall
    def cover(X, N, Z):
        """X, N, Z: a regular grid of points, row 0 in the south"""
        cell = float(X[0, 1] - X[0, 0]); T = Affine(cell, 0, X[0, 0] - cell / 2, 0, cell, N[0, 0] - cell / 2); ras = lambda gs: rasterize(gs, out_shape=X.shape, transform=T, dtype='f4', fill=0) if gs else np.zeros(X.shape, 'f4')
        soft = lambda v, m: ndimage.gaussian_filter(v, m / cell)
        share = lambda f: ras([(g, v) for g, c in places(geo) if (v := sum(s * f(k, u) for k, u, s in c)) > 0])
        open_ = soft(ras([(wild(geo), 1)]), 7)
        a, at = tall(geo); ax, an = at(np.arange(a.shape[1]), np.zeros(a.shape[1])), at(np.zeros(a.shape[0]), np.arange(a.shape[0])); crown = np.zeros(X.shape, 'f4'); n_ = np.zeros(X.shape, 'f4')
        i = np.round((ax[0] - X[0, 0]) / cell).astype(int); j = np.round((an[1] - N[0, 0]) / cell).astype(int); ii = (i >= 0) & (i < X.shape[1]); jj = (j >= 0) & (j < X.shape[0])
        sub = (a[jj][:, ii] >= 2).astype('f4'); jg, ig = np.meshgrid(j[jj], i[ii], indexing='ij'); np.add.at(crown, (jg.ravel(), ig.ravel()), sub.ravel()); np.add.at(n_, (jg.ravel(), ig.ravel()), 1); crown = soft(crown / np.maximum(n_, 1), 4)
        dn, dx = np.gradient(Z, cell); steep = np.hypot(dn, dx); stand = Z - soft(Z, 45); north = np.clip(-dn / .35, -1, 1)
        # a place that is part rock shows it where it is steep or stands out, in outcrops with grass between them; elsewhere only a cliff is bare
        rocky = soft(share(lambda k, u: BARE.get((k, u), 0)), 6); patch = mottle(X, N, 46) * .6 + mottle(X, N, 21) * .4
        bare = np.clip((steep - (1.0 - .45 * rocky)) / .3 + rocky * (.10 + np.clip(stand / 9, -.3, .35) + .95 * patch), 0, 1) * np.clip(.25 + rocky * 1.2 + (steep > .8), 0, 1); bare = soft(bare.astype('f4'), 3)
        # damper on slopes that face north and in the gullies, and no two places quite alike
        damp = soft(share(lambda k, u: DAMP.get(k, .35 if u == 'sh' else 0)), 10); green = np.clip(damp + .30 + .40 * north - .045 * stand + .30 * (crown - .25) + .30 * mottle(X, N, 140) + .22 * mottle(X, N, 38), 0, 1) * (1 - bare)
        return np.stack([crown, bare, green, open_])
    return [cover]
