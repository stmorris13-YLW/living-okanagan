"""Every tree of the North End and Knox Mountain, one by one. The City lists the trees it plants along streets and in parks
(trees.py); the ones in gardens and on the hill are nobody's list, but a map of how tall the canopy stands, a height for each
metre of ground, shows them: High Resolution Canopy Height Maps, version 2, by the World Resources Institute and Meta, made by
a machine from satellite pictures (CC BY 4.0). A crown's highest point is taken for a tree. Where they stand and how tall they
are is the map's; what kind each is, is an estimate from where it stands. Read by tools/bake/bake.py: CROWNS(geo) gives
[(area, [(lon, lat, height, group)])], and no other wood is grown in the area."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from solids import TREE

SOURCE = 'https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/0212123122.tif'
WITHIN = (-900, 200, 3200, 5200)      # metres about the city's centre: what is kept of it
LOWEST = 2.5                          # metres: anything lower is a shrub, or a car
R = 6378137.0                         # the source is in web mercator
OFF = (3.0, 4.0)                      # metres east and north the map lies of where the trees stand: laid over the laser survey of 2018 (roofs.py), they agree best there

def tall(geo):
    """(heights in metres, one byte each, row 0 in the north; x, n of the middle of a cell)"""
    from geo import inv, fwd
    path = os.path.join(geo, 'ras', 'canopy_knox.npz')
    if not os.path.exists(path):
        import rasterio
        from rasterio.windows import from_bounds
        (w, e), (s, n) = inv(np.array(WITHIN[::2], float), np.array(WITHIN[1::2], float)); my = lambda la: R * math.asinh(math.tan(math.radians(la)))
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/' + SOURCE) as d:
            win = from_bounds(R * math.radians(w), my(s), R * math.radians(e), my(n), d.transform).round_offsets().round_lengths(); a = d.read(1, window=win); t = d.window_transform(win)
        os.makedirs(os.path.dirname(path), exist_ok=True); np.savez_compressed(path + '.part.npz', a=a, t=np.array(t)[:6]); os.replace(path + '.part.npz', path)
    z = np.load(path); a, t = z['a'], z['t']
    def at(i, j):
        """east and north of the middle of column i, row j"""
        lon = np.degrees((t[2] + (np.asarray(i) + .5) * t[0]) / R); lat = np.degrees(np.arctan(np.sinh((t[5] + (np.asarray(j) + .5) * t[4]) / R))); return fwd(lon, lat)
    return a, at

def tops(a, cell):
    """(columns, rows) of the crowns' highest points: no two nearer than crowns of their height can stand"""
    from scipy import ndimage
    g = ndimage.gaussian_filter(a.astype('f4'), .7 / cell); m = a >= LOWEST
    for over, metres in ((0, 1.7), (9, 2.6), (15, 4.0)):
        r = int(math.ceil(metres / cell)); disc = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) * cell <= metres; m &= (g <= over) | (g == ndimage.maximum_filter(g, footprint=disc))
    # where the canopy is as flat as the map's whole metres every cell is a highest point: there the trees stand as far apart as elsewhere
    lab, k = ndimage.label(m, np.ones((3, 3))); j, i = np.nonzero(m); flat = np.bincount(lab[j, i], minlength=k + 1)[lab[j, i]] > 1; keep = ~flat; seen = {}
    for p in np.nonzero(flat)[0]:
        h = g[j[p], i[p]]; metres = 4.0 if h > 15 else 2.6 if h > 9 else 1.7; near = seen.setdefault(lab[j[p], i[p]], [])
        if all(math.hypot(i[p] - a, j[p] - b) * cell >= metres for a, b in near): near.append((i[p], j[p])); keep[p] = True
    return i[keep], j[keep]

def kind(wild, north, wet, h, r):
    """which tree, from whether it stands on the open hill, how far its slope faces north (-1 to 1), whether by water, its height, and a number from 0 to 1"""
    if wet: return 'broad' if r < .72 else 'spruce' if r < .9 else 'pine'
    if wild: return 'spruce' if r < min(.9, max(.06, .22 + .75 * north)) else 'pine'
    if h < 5: return 'flowering' if r < .4 else 'broad' if r < .85 else 'spruce'
    if h > 15: return 'broad' if r < .42 else 'spruce' if r < .8 else 'pine'
    return 'broad' if r < .60 else 'airy' if r < .72 else 'columnar' if r < .76 else 'spruce' if r < .93 else 'pine'

def area():
    """where the canopy map is taken at its word, in local metres: the hill's fine ground, and the North End to the edge of downtown"""
    import shapely
    from geo import CITY_DIR, TILE, to_local
    from heights import TILES
    hood = {f['properties']['name']: to_local(shapely.geometry.shape(f['geometry'])).buffer(0) for f in json.load(open(os.path.join(CITY_DIR, 'areas.geojson'), encoding='utf8'))['features'] if f['properties'].get('name') in ('North End', 'Downtown Kelowna')}
    return shapely.union(shapely.box(TILES[0] * TILE, TILES[1] * TILE, (TILES[2] + 1) * TILE, (TILES[3] + 1) * TILE), hood['North End'].buffer(60)).difference(hood['Downtown Kelowna'])

def CROWNS(geo):
    import shapely
    from geo import inv
    from cover import wild, watery
    from heights import HEIGHTS
    from buildings import BUILDINGS
    a, at = tall(geo); cell = float(np.diff(at(np.array([0, 100]), np.array([0, 0]))[0])[0]) / 100; i, j = tops(a, cell); x, n = at(i, j); x, n = x - OFF[0], n - OFF[1]; h = a[j, i].astype(float)
    ok = shapely.contains_xy(area(), x, n); x, n, h = x[ok], n[ok], h[ok]
    # nor in a building the City has outlined and the map has not, or has elsewhere
    s = area(); (w, e), (b, t) = inv(np.array(s.bounds[::2]), np.array(s.bounds[1::2])); walls = shapely.union_all([g for g, _, _ in BUILDINGS(geo, (w, b, e, t))]); shapely.prepare(walls); lon, lat = inv(x, n)
    ok = ~shapely.contains_xy(walls, lon, lat); x, n, h = x[ok], n[ok], h[ok]
    H = HEIGHTS(geo)[0][1]; fall = np.nan_to_num((H(x, n + 12) - H(x, n - 12)) / 24); facing = np.clip(-fall / .35, -1, 1)      # falls away to the north
    w = shapely.contains_xy(wild(geo), x, n); u = shapely.contains_xy(watery(geo), x, n); r = (np.sin(x * 12.9898 + n * 78.233) * 43758.5453) % 1.0
    lon, lat = inv(x, n); g = [TREE[kind(*k)] for k in zip(w, facing, u, h, r)]
    s = area(); return [(shapely.transform(s, lambda c: np.column_stack(inv(c[:, 0], c[:, 1]))), list(zip(lon.tolist(), lat.tolist(), h.tolist(), g)))]
