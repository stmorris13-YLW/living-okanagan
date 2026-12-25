"""A neighbourhood of Kelowna building by building, as it was surveyed from the air. Read by tools/bake/bake.py for the names in
bake.json "roofs": ROOFS(geo, name, area) gives its buildings, the trees in its yards, its gardens and paved lots, and its bike lanes.

  Outlines and heights         City of Kelowna, Building Outlines
  The shape of each roof       Natural Resources Canada, HRDEM: a lidar survey of the Okanagan flown in 2018, a point a metre
  Trees on the lots            the same survey. Street and park trees are the City's inventory (trees.py)
  Where the shops are          City of Kelowna, Business License: how many shops and places to eat a lot has. Only the kind of
                               business is read, never whose it is
  Gardens, paving, bike lanes  City of Kelowna, Zoning and Legal Parcel; Active Transportation

What is newer than the survey has the City's outline and height under a plain roof. Another neighbourhood needs only its name in
"roofs" and "detail", as long as it lies in the same square of the survey: see HRDEM."""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, shapely
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
import forms
from buildings import use
from opendata import shapes

# buildings the maps have no name for, or only a wing's: a point inside each. The name is what finds a building's card in city.json
NAMES = {'SOPA Square': (-119.49186, 49.86341), 'Okanagan College': (-119.48163, 49.86174), 'Kelowna Secondary School': (-119.47822, 49.86409),
         'KLO Middle School': (-119.47676, 49.86017), 'Raymer Elementary School': (-119.48869, 49.86491),
         'Movala': (-119.49216, 49.85743), 'Caban': (-119.49034, 49.85614), 'Cristalina Parc': (-119.49067, 49.86161)}
# Buildings newer than the survey whose height the City's outlines leave out too. Without this they are all drawn 9.8 m tall. The storeys are the City's: it numbers a
# flat by its floor, and lists them all (open data, "Address Points", December 2026). What agrees with them, or stands in for them: Movala, towers of 14 and 10
# storeys (Construction Canada, Daily Hive), whose blocks are OpenStreetMap's; Caban, two of six on a podium of shops (its architect); Cristalina Parc, nine
# (developkelowna.ca); the college's residence, six (Province of BC). How far each upper level stands back follows how many flats fewer it has; that Movala's
# terraces come down toward the lake, from the end where the lifts are, is our reading.
#   levels: [(the top storey of a level, its shape)], from the ground up, and stacks: more such lists, each standing on the levels
#   shape: None the whole outline; a number, that many metres in from it; a list of corners, local metres; (corners, bearing, share), the share of them farthest that way
_NORTH = [(353.3, -3253.0), (341.6, -3253.7), (332.9, -3256.6), (323.4, -3260.2), (310.0, -3265.6), (292.3, -3269.6), (272.5, -3276.1), (249.4, -3286.7), (258.7, -3310.5), (272.0, -3305.3), (273.5, -3307.9), (319.1, -3292.2), (330.3, -3293.2), (342.1, -3294.0), (342.1, -3296.1), (354.1, -3295.5)]
_SOUTH = [(324.2, -3315.4), (321.7, -3321.8), (321.6, -3341.6), (319.6, -3351.8), (313.0, -3358.6), (292.9, -3370.6), (303.1, -3386.0), (341.6, -3370.5), (349.9, -3370.3), (361.7, -3348.5), (355.8, -3339.7), (354.8, -3307.5), (336.5, -3308.9), (329.9, -3311.5)]
BUILT = {
    'Movala': dict(at=(-119.49216, 49.85743), shops=True, levels=[(2, None)], stacks=[
        [(6, _NORTH), (8, (_NORTH, 72, .85)), (10, (_NORTH, 72, .70)), (12, (_NORTH, 72, .52)), (14, (_NORTH, 72, .30))], [(5, _SOUTH), (6, (_SOUTH, 25, .82)), (8, (_SOUTH, 25, .60)), (10, (_SOUTH, 25, .36))]]),
    'Caban': dict(at=(-119.48985, 49.85610), shops=True, levels=[(1, None)], stacks=[
        [(5, [(431.6, -3502.9), (458.2, -3487.4), (486, -3481), (483, -3503), (478, -3518), (467, -3529), (457, -3531), (448, -3531)]), (6, ([(434, -3504), (458.6, -3490), (482, -3485), (480, -3503), (475, -3516), (465, -3526), (457, -3528), (449, -3528)], 60, .70))],
        [(3, [(481.7, -3421.7), (492.8, -3423.2), (484.8, -3475.2), (474, -3473.6)])]]),
    'Caban, north': dict(at=(-119.49034, 49.85614), shops=True, levels=[(5, None), (6, 3.2)]),
    'Cristalina Parc': dict(at=(-119.49067, 49.86161), shops=True, levels=[(2, None), (7, 1.5), (9, 6.0)]),
    '3051 Abbott Street': dict(at=(-119.49300, 49.86237), shops=False, levels=[(6, None)]),
    '720 KLO Road': dict(at=(-119.48781, 49.86216), shops=True, levels=[(5, None)]),
    'Okanagan College residence': dict(at=(-119.48432, 49.86131), shops=False, levels=[(6, None)]),
    '450 Groves Avenue': dict(at=(-119.49270, 49.86390), shops=False, levels=[(4, None), (6, 2.0)]),
    '550 Osprey Avenue': dict(at=(-119.49080, 49.86620), shops=True, levels=[(5, None), (6, 3.0)]),
    '417 Cedar Avenue': dict(at=(-119.49257, 49.86172), shops=True, levels=[(4, None), (6, 2.0)]),
}
HRDEM = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-mosaic-1m/2_3-mosaic-1m-%s.tif'
SHOPS = {'1220', '1090', '1056', '1150', '1110'}      # licences that mean a shop: sales, food, cannabis, liquor, petrol
DESKS = {'1240', '1120', '1080'}                      # and that may: services, health, culture. Two on a lot count as a shop
BUSY = ('UC', 'C1', 'C2', 'VC', 'TS')                 # zones where a licence is for premises and not for somebody's home

# ------------------------------------------------------------------------------------------------------- the survey
def surface(geo, name, bounds):
    """(surface, ground) over bounds in local metres, each a function of (x, n) in metres above the sea"""
    from geo import inv
    path = os.path.join(geo, 'misc', f'hrdem_{name}.npz')
    if not os.path.exists(path):
        import rasterio
        from rasterio.warp import transform_bounds
        from rasterio.windows import from_bounds
        os.environ.setdefault('GDAL_DISABLE_READDIR_ON_OPEN', 'EMPTY_DIR'); x0, n0, x1, n1 = bounds; w, s = inv(x0, n0); e, n = inv(x1, n1); got = {}
        for k in ('dsm', 'dtm'):
            with rasterio.open('/vsicurl/' + HRDEM % k) as r:
                q = from_bounds(*transform_bounds('EPSG:4326', r.crs, w, s, e, n), r.transform).round_offsets().round_lengths(); a = r.read(1, window=q)
                got[k] = np.where(a == r.nodata, np.nan, a).astype('f4'); got['t'] = np.array(r.window_transform(q))[:6]; got['crs'] = r.crs.to_string()
        if np.isfinite(got['dsm']).mean() < .5: raise RuntimeError(f'the survey does not cover {name}')
        os.makedirs(os.path.dirname(path), exist_ok=True); np.savez_compressed(path + '.part.npz', **got); os.replace(path + '.part.npz', path)
    from rasterio.warp import transform
    z = np.load(path); t, cell = z['t'], .5; w, h = (int((bounds[k + 2] - bounds[k]) / cell) for k in (0, 1))      # laid once on the city's own axes
    lon, lat = inv(*np.meshgrid(bounds[0] + (np.arange(w) + .5) * cell, bounds[3] - (np.arange(h) + .5) * cell)); u, v = (np.array(q).reshape(h, w) for q in transform('EPSG:4326', str(z['crs']), lon.ravel(), lat.ravel()))
    c, r = np.floor((u - t[2]) / t[0]).astype(int), np.floor((v - t[5]) / t[4]).astype(int); H, W = z['dsm'].shape; ok = (c >= 0) & (r >= 0) & (c < W) & (r < H); c, r = np.clip(c, 0, W - 1), np.clip(r, 0, H - 1)
    def look(a):
        g = np.where(ok, a[r, c], np.nan)
        def at(x, n):
            i, j = np.floor((np.asarray(x) - bounds[0]) / cell).astype(int), np.floor((bounds[3] - np.asarray(n)) / cell).astype(int); on = (i >= 0) & (j >= 0) & (i < w) & (j < h)
            return np.where(on, g[np.clip(j, 0, h - 1), np.clip(i, 0, w - 1)], np.nan)
        return at
    return look(z['dsm']), look(z['dtm'])

def yard_trees(area, top, bare, keep_off, known):
    """[(x, n, height, 0)] of the trees the survey saw outside keep_off and away from the trees already known. A tree is a
    height that stands above its surroundings and has a crown: a wire or a pole has none."""
    from scipy import ndimage
    from scipy.spatial import cKDTree
    from rasterio.features import rasterize
    from rasterio.transform import Affine
    x0, n0, x1, n1 = area.bounds; w, h = int(x1 - x0), int(n1 - n0); xs, ns = np.meshgrid(x0 + np.arange(w) + .5, n1 - np.arange(h) - .5); T = Affine(1, 0, x0, 0, -1, n1)
    z = top(xs, ns) - bare(xs, ns); inside = rasterize([(area, 1)], out_shape=(h, w), transform=T, dtype='u1').astype(bool); off = rasterize([(g, 1) for g in keep_off], out_shape=(h, w), transform=T, dtype='u1').astype(bool)
    z = np.where(np.isfinite(z) & ~off, z, 0); s = ndimage.gaussian_filter(z, 1.1); disc = np.hypot(*np.mgrid[-2:3, -2:3]) <= 2.3
    crown = ndimage.convolve((z > .45 * np.maximum(s, 2.5)).astype('f4'), disc / disc.sum()); peak = (s == ndimage.maximum_filter(s, footprint=np.hypot(*np.mgrid[-3:4, -3:4]) <= 3.2)) & (s > 2.6) & (crown > .72) & inside
    # a wire is a line: as high ten metres on and ten metres back, with nothing three metres to either side
    j, i = np.nonzero(peak); wire = np.zeros(len(j), bool); up = ndimage.maximum_filter(z, 3); see = lambda a, b, g: g[np.clip(np.round(j + b).astype(int), 0, h - 1), np.clip(np.round(i + a).astype(int), 0, w - 1)]
    for q in np.arange(0, math.pi, math.pi / 16):
        c, d = math.cos(q), math.sin(q); along = np.min([see(c * k, d * k, up) for k in (-10, -7, -4, 4, 7, 10)], 0); wire |= (along > 4) & (np.maximum(see(-d * 3.5, c * 3.5, z), see(d * 3.5, -c * 3.5, z)) < 2.5)
    j, i = j[~wire], i[~wire]; tall = ndimage.maximum_filter(z, 3)[j, i]; p = np.column_stack([xs[j, i], ns[j, i]]); ok = (tall > 3.5) & (tall < 38)
    if len(known): ok &= cKDTree(known).query(p)[0] > 4.0
    return [(float(a), float(b), float(t), 0) for (a, b), t in zip(p[ok], tall[ok])]

# -------------------------------------------------------------------------------------------- trees over a roof
def lowered(part, h, top):
    """A part of a roof well above the height the City measured, and rough where a roof is smooth, is a tree over it: it is brought down
    to that height, or left out where it stood on another"""
    kind, s, foot, eave, ridge = part
    if ridge < h + 2: return part
    p = s if isinstance(s, Polygon) else Polygon(s); q = p.buffer(-.7); a, b, c, d = q.bounds if not q.is_empty else p.bounds; X, N = np.meshgrid(np.arange(a, c, .5), np.arange(b, d, .5)); z = top(X, N) if min(X.shape) > 2 else None
    if z is not None: steep = np.hypot(*np.gradient(z, .5))[shapely.contains_xy(q, X, N)]
    if p.area > 40 and z is not None and np.isfinite(steep).any() and np.nanmedian(steep) < .35: return part
    return ('flat', p, foot, float(h), float(h)) if foot < h - 1.5 else None

# ------------------------------------------------------------------------------------- what is newer than the survey
def rise(storeys, shops):
    """how high so many storeys come, by the surveyed buildings here: flats of 3 and 4 stand 9.7 and 12 m, flats over shops of 4, 5 and 14 stand 15, 19 and 47"""
    return 4.8 + 3.3 * (storeys - 1) if shops else 3.1 * storeys
def side(p, bearing, share):
    """the part of an outline farthest along a bearing (degrees from north), cut straight across to leave a share of its area"""
    a = math.radians(bearing); d, s = np.array([math.sin(a), math.cos(a)]), np.array([math.cos(a), -math.sin(a)]); at = shapely.get_coordinates(p) @ d; lo, hi = at.min(), at.max(); far = hi + 1; o = np.array(p.centroid.coords[0]); o = o - d * (o @ d)
    half = lambda k: shapely.intersection(p, Polygon([o + d * k - s * 999, o + d * k + s * 999, o + d * far + s * 999, o + d * far - s * 999]))
    for _ in range(24): mid = (lo + hi) / 2; lo, hi = (mid, hi) if half(mid).area > share * p.area else (lo, mid)
    return half(lo)
def raised(foot, b):
    """the parts (forms.py) of a building known by its storeys"""
    def shape(s):
        if s is None: return foot
        if isinstance(s, (int, float)): return foot.buffer(-s, join_style='mitre')
        return shapely.intersection(foot, side(Polygon(s[0]), *s[1:]) if isinstance(s, tuple) else Polygon(s))
    out = []
    def stack(levels, base):
        for top, s in levels:
            h = rise(top, b['shops']); out.extend(('flat', q, base, h, h) for q in shapely.get_parts(shape(s)) if q.geom_type == 'Polygon' and q.area > 12); base = h - .2
        return base
    base = stack(b['levels'], 0.0)
    for levels in b.get('stacks', []): stack(levels, base)
    return out

# ------------------------------------------------------------------------------------------------------- the area
def ROOFS(geo, name, area):
    from geo import inv, fwd, to_local
    x0, n0, x1, n1 = area.bounds; w, s = inv(x0 - 60, n0 - 60); e, n = inv(x1 + 60, n1 + 60); bb = (float(w), float(s), float(e), float(n)); key = name.lower().replace(' ', '_')
    get = lambda what, layer, fields: [(to_local(g), p) for g, p in shapes(geo, f'{key}_{what}', f'OpenData_{layer}', fields, bb)]
    plan = 'Planning_and_other/MapServer/'; drawn = get('outlines', plan + '17', ['OutlineTyp', 'BLDG_HT', 'Bldg_Statu']); zones = get('zones', plan + '2', ['ZONINGCODE'])
    trade, lots, ways = get('licences', plan + '5', ['TYPE_CODE']), get('lots', plan + '3', ['KID']), get('ways', 'Transportation/MapServer/0', ['FacilityType'])
    top, bare = surface(geo, key, (x0 - 80, n0 - 80, x1 + 80, n1 + 80)); foots, now = [], []
    for g, p in drawn:
        for q in shapely.get_parts(g):
            if q.geom_type != 'Polygon' or q.area < 12: continue
            foots.append(q)
            if p['Bldg_Statu'] == 'Active' and area.contains(q.centroid): now.append((q, p['BLDG_HT'] if (p['BLDG_HT'] or 0) > 2 else None))
    zt, tt, lt = (STRtree([g for g, _ in v]) for v in (zones, trade, lots)); named = {k: Point(*(float(v) for v in fwd(*at))) for k, at in NAMES.items()}; out, rebuilt, told = [], [], []; fresh = {k: Point(*(float(v) for v in fwd(*b['at']))) for k, b in BUILT.items()}
    for q, h in now:
        c = q.representative_point(); z = [zones[j][1]['ZONINGCODE'] or '' for j in zt.query(c, predicate='within')]; zone = z[0] if z else ''
        a, b = shapely.get_coordinates(q.buffer(2.5).exterior).T; low = bare(a, b); low = low[np.isfinite(low)]; parts = None
        if len(low): base = float(np.median(low)); parts = forms.form(q, lambda x, n_: top(x, n_) - base, h)
        if parts and h: parts = [m for m in (lowered(p, h, top) for p in parts) if m]
        if parts is None:
            rebuilt.append(q); known = next((k for k, pt in fresh.items() if q.contains(pt)), None) if not h else None
            if known: parts = raised(q, BUILT[known]); told.append(known)
        kinds = [trade[j][1]['TYPE_CODE'] for j in tt.query(c, predicate='within')] if zone.startswith(BUSY) and q.area > 90 else []
        out.append(dict(foot=q, name=next((k for k, pt in named.items() if q.contains(pt)), ''), use=use(zone), shops=sum(k in SHOPS for k in kinds) + sum(k in DESKS for k in kinds) // 2 > 0, high=h, parts=parts,
            r=(math.sin(q.centroid.x * 12.9898 + q.centroid.y * 78.233) * 43758.5453) % 1.0))
    lost = [k for k, pt in fresh.items() if k not in told and area.contains(pt)]
    if lost: print('  the City has measured, or drawn anew, since roofs.py BUILT was written:', ', '.join(lost), flush=True)
    # lots built on since the survey have lost the trees it saw
    cleared = [lots[j][0] for q in rebuilt for j in lt.query(q.representative_point(), predicate='within') if lots[j][0].area < 40000]
    import trees
    lon, lat = np.array([t[:2] for t in trees.TREES(geo)]).T; grown = yard_trees(area, top, bare, [g.buffer(1.3) for g in foots] + cleared, np.column_stack(fwd(lon, lat)))
    # where every tree is known already (crowns.py) the yards' are among them
    from crowns import area as known
    k_ = known(); shapely.prepare(k_); grown = [t for t in grown if not shapely.contains_xy(k_, t[0], t[1])]
    # on the lots only: the trees of the street are the City's, which has its own list of them, and how wide a street is nobody here knows
    lots_ = shapely.union_all([g for g, _ in lots]); shapely.prepare(lots_); every = len(grown); grown = [t for t in grown if lots_.contains(Point(t[0], t[1]))]
    # a lot where somebody trades, or with a large low building on land zoned for trade, is paved, and so is the street's own land beside it; the rest are gardens,
    # those of blocks of flats too, which stand on the same zoning
    tall = lambda b: max((p[4] for p in b['parts'] or []), default=b['high'] or 0.0)
    paved, green, ot = [], [], STRtree([b['foot'].representative_point() for b in out])
    for g, _ in lots:
        c = g.representative_point(); z = next((zones[j][1]['ZONINGCODE'] or '' for j in zt.query(c, predicate='within')), ''); on = [out[j] for j in ot.query(g, predicate='contains')]
        (paved if use(z) == 'shop' and any(b['shops'] or b['foot'].area > 300 and tall(b) < 9 for b in on) else green).append(g)
    paved = shapely.union_all(paved) if paved else Polygon(); yards = shapely.intersection(shapely.union_all(green).difference(paved), area); paved = shapely.intersection(paved.union(paved.buffer(9).difference(lots_)), area)
    lanes = [p for g, k in ways if k['FacilityType'] in ('Bike Lane', 'Cycle Track') for p in shapely.get_parts(shapely.intersection(g, area)) if p.geom_type == 'LineString' and p.length > 4]
    print(f'{name}: {len(out)} buildings, {len(rebuilt)} newer than the survey, {sum(b["shops"] for b in out)} with shops; {len(grown)} trees in yards, {every - len(grown)} off the lots left out; {sum(l.length for l in lanes) / 1000:.1f} km of bike lanes', flush=True)
    return dict(buildings=out, trees=grown, yards=yards, paved=paved, lanes=lanes)
