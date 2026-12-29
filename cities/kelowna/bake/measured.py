"""How high the buildings of Kelowna are, all over the city, from the City's 2021 building survey: MEASURED(geo) gives records for the
layer `osm_building` (tools/bake/bake.py), which has the last word on a building's height where Overture has none. That is so for nine
buildings in ten here; without this they get a default for their size and kind, usually 2.5 m off (docs/COVERAGE-AUDIT.md).

The survey has one height for an outline: that of its highest part. A hotel of two storeys with one tower would be a wall 40 m high all
round. So for the few that are large and high, the laser survey of 2018 (terrain.py names it) says how much of the building stands that
high. That part is given to the layer `part`, as a tower, and the rest has the height it has. Where the laser saw nothing so high the
building is newer than 2018, and the City's figure stands for all of it.

Left as they are: the neighbourhoods in bake.json "detail", which have their heights from the same survey through buildings.py, and every
building that Overture has a height for. What has gone up since 2021 is not in the survey, and keeps its default."""
import json, os, sys, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import numpy as np, shapely
from opendata import shapes

LEAST = 2.0      # metres: what the survey has lower than this is a slip or a slab, and buildings.py leaves it out too
SMALL = 12.0     # square metres: the bake draws nothing smaller
LAKE = 340.0     # metres above the sea: no ground in the city is lower. Seven records have their ground at 0, and so a roof's height above the sea, up to 647 m, for the building's
SLIM = 1.2       # a building over 10 m that is higher than this many times its width is taken for a tree over a roof: 20 m over a house, where the laser survey of 2018 saw 6
LARGE, HIGH = 400.0, 12.0      # square metres and metres: what is asked of the laser survey. Houses are not: their height is the ridge's, and the bake pitches the roof below it
NEAR, MOST, TOWER = .7, .6, 100.0      # a roof is at the top from this share of the height; most of a building is, if its middle height is this share; the least a tower covers, square metres
MAST = .3        # a roof under a mast is at least this share of the mast's height, or it is not the roof the City measured
GRID = 2.0       # metres between the places looked at

def record(outline, p):
    """an outline of the survey as the bake wants it, (shape, kind, name, height, floors, roof), or None if it says nothing of a height"""
    h = p.get('BLDG_HT')
    if p.get('Bldg_Statu') != 'Active' or p.get('OutlineTyp') == 'Under Construction' or not h or h <= LEAST or not outline.is_valid or outline.area < SMALL: return None
    if (p.get('Ground_Z') or 0) < LAKE or h > max(10.0, SLIM * outline.area ** .5): return None
    return (outline, '', '', f'{h:.2f}', '', '')

def split(outline, h, x, n, up):
    """(height of the most of it, [towers]) of a building `h` high at its highest, from how high what stands in it is (`up`, nan if not flown) at places
    GRID apart"""
    ok = np.isfinite(up); x, n, up = x[ok], n[ok], up[ok]
    if len(up) * GRID ** 2 < .5 * outline.area or np.median(up) >= MOST * h: return h, []
    top = up >= NEAR * h; cells = shapely.union_all(shapely.box(x[top] - GRID / 2, n[top] - GRID / 2, x[top] + GRID / 2, n[top] + GRID / 2)) if top.any() else shapely.Polygon()
    towers = [g for g in shapely.get_parts(cells.buffer(-GRID * .75).buffer(GRID * .75)) if g.area >= TOWER]      # a mast or the crown of a tree is none
    low = float(np.median(up[~top]))
    if low < LEAST or not top.any(): return h, []      # the rest was not there yet, or nothing so high was: it is newer
    if not towers: return (round(low, 2), []) if low >= MAST * h else (h, [])      # a mast on the roof; or a tree beside what stood there before
    if low >= .5 * h: return round(float(np.median(up)), 2), []      # not a tower on a base: levels of one building
    square = lambda g: (lambda o: o if g.area >= .7 * o.area else g.simplify(GRID))(g.minimum_rotated_rectangle)
    return round(low, 2), [q for g in towers for q in shapely.get_parts(square(g).intersection(outline)) if q.geom_type == 'Polygon' and q.area >= TOWER / 2]

def looked_at(geo, outlines):
    """[(x, n, how high what stands there is)] at places GRID apart in each outline, from the laser survey; kept in .geo"""
    P = []
    for g in outlines:
        a, b, c, d = g.bounds; x, n = (v.ravel() for v in np.meshgrid(np.arange(a + GRID / 2, c, GRID), np.arange(b + GRID / 2, d, GRID))); q = shapely.contains_xy(g.buffer(-1), x, n); P.append((x[q], n[q]))
    path = os.path.join(geo, 'misc', f"roofs_{zlib.crc32(b''.join(v.tobytes() for q in P for v in q)):08x}.npy")
    if not os.path.exists(path):
        import rasterio
        from concurrent.futures import ThreadPoolExecutor
        from rasterio.warp import transform
        from rasterio.windows import Window
        from geo import inv
        from terrain import SOURCE
        def look(q):
            if not len(q[0]): return np.zeros(0)
            lon, lat = inv(*q); got = []
            for kind in ('dsm', 'dtm'):
                with rasterio.open('/vsicurl/' + SOURCE % kind) as d:
                    u, v = (np.array(w) for w in transform('EPSG:4326', d.crs, np.asarray(lon).tolist(), np.asarray(lat).tolist())); c, r = (np.floor(w).astype(int) for w in ~d.transform * (u, v))
                    z = d.read(1, window=Window(c.min(), r.min(), np.ptp(c) + 1, np.ptp(r) + 1), masked=True).filled(np.nan); got.append(z[r - r.min(), c - c.min()])
            return got[0] - got[1]
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), ThreadPoolExecutor(8) as ex: V = np.concatenate(list(ex.map(look, P)))
        os.makedirs(os.path.dirname(path), exist_ok=True); np.save(path + '.part.npy', V); os.replace(path + '.part.npy', path)
    V = np.load(path); at = np.cumsum([0] + [len(x) for x, _ in P]); return [(x, n, V[a:b]) for (x, n), a, b in zip(P, at, at[1:])]

def MEASURED(geo):
    """{layer: records} for more.py"""
    from geo import CITY_DIR, inv, to_local
    fs = json.load(open(os.path.join(CITY_DIR, 'areas.geojson'), encoding='utf8'))['features']; near = set(json.load(open(os.path.join(CITY_DIR, 'bake.json'), encoding='utf8'))['detail'])
    close = shapely.union_all([to_local(shapely.geometry.shape(f['geometry'])).buffer(0) for f in fs if f['properties']['name'] in near]); shapely.prepare(close); out = []
    # the whole of the city: its limits, from Okanagan Mission Park to the airport
    for g, p in shapes(geo, 'measured', 'OpenData_Planning_and_other/MapServer/17', ['BLDG_HT', 'Ground_Z', 'Bldg_Statu', 'OutlineTyp'], CITY, step=500):
        r = record(to_local(g), p)
        if r and not close.contains(r[0].representative_point()): out.append(r)
    if len(out) < 30000: raise RuntimeError(f"the City's building survey gave {len(out)} heights, not the 33,000 or so it has outside the detailed neighbourhoods: see bake/measured.py")
    big = [k for k, q in enumerate(out) if float(q[3]) > HIGH and q[0].area > LARGE]; parts = []
    for k, seen in zip(big, looked_at(geo, [out[k][0] for k in big])):
        g, top = out[k][0], out[k][3]; low, towers = split(g, float(top), *seen)
        out[k] = (g, '', '', f'{low:.2f}', '', ''); parts += [(t, {'building:part': 'yes', 'height': top}) for t in towers]
    return {'osm_building': out, 'part': parts}
CITY = (-119.62, 49.74, -119.30, 50.03)     # lon/lat, a little over the limits of the city
