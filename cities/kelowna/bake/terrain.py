"""The lie of the land from a survey by laser, for the neighbourhoods in bake.json "lidar", and for the land along a lake or a creek in
"lidar_along": [[name of the water, metres either side, SMOOTH there, [the neighbourhoods it is wanted in], or [west, south, east, north]
in local metres]]. "lidar_not" names those that
keep the ground they have, whatever runs through them, unless "lidar" names them too. The elevation tiles the rest of the map
stands on are older than some of the hillsides people live on: in Kettle Valley they are up to 10 m out. By the lake they put land under
the water, and they turn the banks of a creek into walls.
Read by tools/bake/bake.py: GROUND(geo, x0, n1) gives blocks of its 10 m grid, whose north-west corner is (x0, n1) in local metres,
as (row, column, metres, how much they count). They count in full in the neighbourhood and fade out over FADE metres round it.
trees.py asks it how tall the trees stood: standing(geo, lon, lat).

  Natural Resources Canada, HRDEM Mosaic: the bare ground, and the top of whatever stands on it, a point a metre (Open Government Licence - Canada). The Okanagan was
  flown in 2018. What has been dug or filled since is not in it."""
import json, os, numpy as np

SOURCE = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/2_3-mosaic-1m-%s.tif'     # dtm the ground, dsm the top
FADE, CELL, FLOWN = 250.0, 10.0, 2018
# The map draws the ground in squares of 31 m, each folded once. Ground smoothed over about 20 m folds less, so fewer streets go under a
# fold (over 25 cm under, in Kettle Valley: 4.4% with the elevation tiles, 3.8% unsmoothed, 0.8% so), for a mean error of 1.2 m, not 0.8 (3.2 with the tiles).
SMOOTH = 2.0                                           # squares of CELL
# The survey counts its heights from CGVD2013, the lake's gauge (and city.json "lake") from the older CGVD28. The newer figure is the higher
# one: by 0.24 m at Kelowna General Hospital, says the FAQ of the Okanagan flood maps (Okanagan Basin Water Board, 2020; known to us from an
# extract in a web search, not read in full). Checked on the lake itself: the survey has it at 341.76, the gauge (Water Survey of Canada
# 08NM083, zero 340.236 m) had it at 341.43 to 341.47 between 9 and 27 April 2018, about when the low land was flown: 0.32 by that reckoning.
# Higher ground was flown later that year, from the same zero.
LOWER = 0.24
CITY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def fade(d):
    """1 inside, 0 from FADE metres away, and smooth between"""
    t = np.clip(1 - np.asarray(d, float) / FADE, 0, 1); return t * t * (3 - 2 * t)

def survey(lon, lat):
    """the height of the ground, averaged over about 10 m, at arrays of places"""
    import rasterio
    from rasterio.enums import Resampling
    from rasterio.warp import transform
    from rasterio.windows import from_bounds
    from scipy import ndimage
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/' + SOURCE % 'dtm') as d:
        x, y = (np.array(v).reshape(lon.shape) for v in transform('EPSG:4326', d.crs, lon.ravel(), lat.ravel()))
        w = from_bounds(x.min() - 40, y.min() - 40, x.max() + 40, y.max() + 40, d.transform); h, k = round(w.height / CELL), round(w.width / CELL)
        z = d.read(1, window=w, out_shape=(h, k), resampling=Resampling.average, masked=True).filled(np.nan).astype('f4'); left, _, _, top = d.window_bounds(w)
    return ndimage.map_coordinates(z, [(top - y) / (w.height / h) - .5, (x - left) / (w.width / k) - .5], order=1, mode='nearest')

def surveyed():
    """the neighbourhoods of bake.json "lidar": [(name, outline in lon/lat)]"""
    import shapely.geometry
    names = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')).get('lidar', [])
    areas = {f['properties']['name']: f['geometry'] for f in json.load(open(os.path.join(CITY, 'areas.geojson'), encoding='utf8'))['features']}
    return [(n, shapely.geometry.shape(areas[n])) for n in names]

def standing(geo, lon, lat, reach=2):
    """how high whatever stands at each of these places stood when the survey was flown, the highest within `reach` metres; nan where
    it was not surveyed"""
    import rasterio, shapely
    from rasterio.warp import transform, transform_bounds
    from rasterio.windows import Window, from_bounds
    from scipy import ndimage
    lon, lat = np.asarray(lon, float), np.asarray(lat, float); out = np.full(len(lon), np.nan)
    for name, area in surveyed():
        path = os.path.join(geo, 'misc', 'standing_' + name.lower().replace(' ', '_') + '.npz')
        if not os.path.exists(path):
            got = {}
            with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'):
                for k in ('dtm', 'dsm'):
                    with rasterio.open('/vsicurl/' + SOURCE % k) as d:
                        w = from_bounds(*transform_bounds('EPSG:4326', d.crs, *area.bounds), d.transform); w = Window(int(w.col_off), int(w.row_off), int(w.width) + 1, int(w.height) + 1)
                        got[k] = d.read(1, window=w, masked=True).filled(np.nan); at, crs = d.window_transform(w), d.crs.to_string()
            os.makedirs(os.path.dirname(path), exist_ok=True); np.savez_compressed(path, h=np.nan_to_num(np.clip((got['dsm'] - got['dtm']) * 10, 0, 254), nan=255).astype('u1'), at=np.array(at)[:6], crs=crs)
        z = np.load(path); at = rasterio.Affine(*z['at']); inside = np.flatnonzero(shapely.contains_xy(area, lon, lat))
        if not len(inside): continue
        h = np.where(z['h'] == 255, np.nan, z['h'] / 10.0); h = ndimage.maximum_filter(np.nan_to_num(h, nan=-1), 2 * reach + 1)
        c, r = ~at @ tuple(np.array(v) for v in transform('EPSG:4326', str(z['crs']), lon[inside], lat[inside])); v = h[np.clip(r.astype(int), 0, h.shape[0] - 1), np.clip(c.astype(int), 0, h.shape[1] - 1)]
        out[inside] = np.where(v < 0, np.nan, v)
    return out

def along(geo):
    """the land along the waters of bake.json "lidar_along": [(outline in local metres, SMOOTH there)], those waters, and what is left out"""
    import duckdb, shapely, shapely.geometry
    from geo import to_local
    bake = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')); path = os.path.join(geo, 'overture', 'water.parquet')
    if not bake.get('lidar_along') or not os.path.exists(path): return [], None, None
    whole = lambda g: g if g.is_valid else g.buffer(0)
    areas = {f['properties']['name']: whole(to_local(shapely.geometry.shape(f['geometry']))) for f in json.load(open(os.path.join(CITY, 'areas.geojson'), encoding='utf8'))['features']}; out, waters = [], []
    for name, reach, smooth, where in bake['lidar_along']:
        water = shapely.union_all([whole(to_local(shapely.from_wkb(bytes(b)))) for b, in duckdb.connect().execute(f"select wkb from '{path}' where name = ?", [name]).fetchall()])
        if water.is_empty: raise SystemExit(f'bake.json "lidar_along": no water is called {name}')
        waters.append(water); out.append((water.buffer(reach).intersection(shapely.union_all([areas[a] for a in where]) if isinstance(where[0], str) else shapely.box(*where)), smooth))
    return out, shapely.union_all(waters), shapely.union_all([areas[a] for a in bake.get('lidar_not', []) if a not in bake.get('lidar', [])])

def GROUND(geo, x0, n1):
    import shapely
    from geo import inv, to_local
    from scipy import ndimage
    bands, water, spared = along(geo); out = []
    for k, (area, smooth) in enumerate(bands + [(to_local(g), SMOOTH) for _, g in surveyed()]):
        a, b, c, d = area.buffer(FADE).bounds
        c0, c1, r0, r1 = int((a - x0) // CELL), int((c - x0) // CELL) + 1, int((n1 - d) // CELL), int((n1 - b) // CELL) + 1
        path = os.path.join(geo, 'misc', f'ground_{r0}_{c0}_{r1}_{c1}.npy'); X, N = np.meshgrid(x0 + (np.arange(c0, c1) + .5) * CELL, n1 - (np.arange(r0, r1) + .5) * CELL)
        if not os.path.exists(path): os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, survey(*(np.asarray(v) for v in inv(X, N))))
        z = np.load(path) - LOWER; at = shapely.points(X, N); known = np.isfinite(z)
        if k < len(bands): shapely.prepare(water); known &= ~shapely.contains_xy(water, X, N)      # the water's own surface is no ground, and would pull its shore down
        have = ndimage.gaussian_filter(known.astype(float), smooth); z = ndimage.gaussian_filter(np.where(known, z, 0.0), smooth) / np.maximum(have, 1e-6); w = np.where(known, fade(shapely.distance(area, at)), 0.0)
        if k < len(bands) and not spared.is_empty: w *= 1 - fade(shapely.distance(spared, at))
        out.append((r0, c0, z, w))
    return out
