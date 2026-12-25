"""The lie of the land from a survey by laser, for the neighbourhoods in bake.json "lidar". The elevation tiles the rest of the map
stands on are older than some of the hillsides people live on: in Kettle Valley they are up to 10 m out.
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

def GROUND(geo, x0, n1):
    import shapely
    from geo import inv, to_local
    from scipy import ndimage
    out = []
    for name, outline in surveyed():
        area = to_local(outline); a, b, c, d = area.buffer(FADE).bounds
        c0, c1, r0, r1 = int((a - x0) // CELL), int((c - x0) // CELL) + 1, int((n1 - d) // CELL), int((n1 - b) // CELL) + 1
        path = os.path.join(geo, 'misc', f'ground_{r0}_{c0}_{r1}_{c1}.npy'); X, N = np.meshgrid(x0 + (np.arange(c0, c1) + .5) * CELL, n1 - (np.arange(r0, r1) + .5) * CELL)
        if not os.path.exists(path): os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path, survey(*(np.asarray(v) for v in inv(X, N))))
        z = np.load(path); known = np.isfinite(z); have = ndimage.gaussian_filter(known.astype(float), SMOOTH); z = ndimage.gaussian_filter(np.where(known, z, 0.0), SMOOTH) / np.maximum(have, 1e-6)
        out.append((r0, c0, z, np.where(known, fade(shapely.distance(area, shapely.points(X, N))), 0.0)))
    return out
