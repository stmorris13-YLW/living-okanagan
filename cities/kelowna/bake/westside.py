"""West Kelowna: five hand-built landmarks, and what the map lacks on the ground there. Our own work: no third-party model, nothing traced
from a photograph. Read by landmarks.py and more.py. Local metres, x east, n north, z up. Sizes and places are from the federal laser
survey of 2018 (terrain.py SOURCE), heights above the lake from 341.7 m, where it stood that day.

  M.V. Pendozi       40 m long and 11 m wide, as OpenStreetMap has her outline; roof 5.5 m over the water, wheelhouse 9.4 m, funnel 10.2 m.
  CNR Wharf          a deck 7 m wide and 41 m long, rebuilt in 2014 with two lift towers (City of West Kelowna, annual report 2014). The
                     survey has the deck 3 m over the water and the towers 8 m, on either side of it.
  Mission Hill       the bell tower: 5.5 m square and 32 m high.
  Telemark Chalet    21 by 15 m, eaves at 4.3 m and ridge at 8.3 m.
  Julia's Junction   opened in 2023, after the survey. The circle is OpenStreetMap's; what stands in it is what the City lists: a whirl,
                     Balance Trax, a playhouse, a cocoon, a glider, an electronic game, music, a fence with gates, all on level ground.
Where each piece of the playground stands, and windows, rails and colours everywhere, are ours."""
import math, os, pickle, numpy as np, shapely
from shapely.geometry import Point, Polygon, box
import kit
from solids import extrude, lathe, part_solid, TINT

LAKE = 342.0                                           # the lake as the map has it
WHITE, DARK, GLASS, TIMBER, STEEL = '#f1efe8', '#33383a', TINT['darkglass'], '#9a7d58', '#7d8488'
# ---------------------------------------------------------------------------------------------------- the ferry
FERRY, HEAD = (-9026.1, -7975.1), 164.1              # her middle, and the way she lies, in degrees north of east
HALF = [(-20.2, 1.2), (-18.6, 2.6), (-16, 4.1), (-12, 5.1), (-6, 5.6), (6, 5.6), (12, 5.1), (16, 4.1), (18.6, 2.6), (20.2, 1.2)]      # the hull: how far from her middle, half its width there
def plank(a, b, more=0.0): u = np.array(sorted({a, b, *(p for p, _ in HALF if a < p < b)})); w = np.interp(u, *zip(*HALF)) + more; return Polygon([*zip(u, -w), *zip(u[::-1], w[::-1])])
def ferry(x, n, g):
    k = kit.Kit(); add = lambda p, a, b, c: k.add(extrude(p, a, b, 0), c)
    add(plank(-20.2, 20.2), -1.6, .5, DARK); add(plank(-20.2, 20.2, .12), .45, 1.5, WHITE); add(plank(-20.2, 20.2, .2), 1.45, 1.62, '#2f5d50')      # the hull, open at both ends for the cars
    add(plank(-15, 18, -.35), 1.6, 5.2, WHITE); add(plank(-15.6, 18.6, .2), 5.2, 5.5, '#c9c6bd')                                                 # the car deck, closed in as a clubhouse
    for c in np.arange(-13, 17, 2.6):
        h = float(np.interp(c, *zip(*HALF))) - .35
        for s in (-1, 1): k.block(c - .85, s * h - .1, c + .85, s * h + .1, 2.7, 4.3, GLASS)
    for c in np.arange(-14, 18.1, 3.2):                                                                                                          # the rail round the upper deck
        h = float(np.interp(c, *zip(*HALF))); [k.bar((c, s * h, 5.5), (c, s * h, 6.5), .06, WHITE) for s in (-1, 1)]
        if c < 17: q = float(np.interp(c + 3.2, *zip(*HALF))); [k.bar((c, s * h, 6.5), (c + 3.2, s * q, 6.5), .065, WHITE) for s in (-1, 1)]
    k.block(-3.4, -2.6, 5.4, 2.6, 5.45, 7.4, WHITE); k.block(-2.2, -2.1, 3.8, 2.1, 7.4, 9.15, WHITE); k.block(-2.3, -2.2, 3.9, 2.2, 7.95, 8.75, GLASS); k.block(-2.7, -2.6, 4.3, 2.6, 9.15, 9.4, '#c9c6bd')      # the wheelhouse
    k.tube([(.6, 0, 9.3), (.6, 0, 10.2)], .55, '#2f5d50', 10); return k.set(x, n, LAKE, HEAD)
# ---------------------------------------------------------------------------------------------------- the wharf
PIER, RUN = (-8804.6, -7306.5), -63.6                # the middle of the deck, at the end of a bank of stones, and the way it runs out
DECK, OVER, OFF, TOWERS, TALL = (-20.5, 20.5), 3.0, 0.0, 8.8, 8.0
def wharf(x, n, g):
    k = kit.Kit(); a, b = DECK; y0, y1 = OFF - 3.5, OFF + 3.5; k.block(a, y0, b, y1, OVER - .3, OVER, TIMBER); [k.block(a, y - .15, b, y + .15, OVER - .75, OVER - .28, STEEL) for y in (y0 + .2, y1 - .2)]
    for c in np.arange(a + 1, b, 5.5): [k.tube([(c, y, -5), (c, y, OVER - .3)], .28, STEEL, 8) for y in (y0 + .5, y1 - .5)]
    for y in (y0 + .15, y1 - .15): k.block(a, y - .12, b, y + .12, OVER, OVER + .25, TIMBER)
    for s, y in ((-1, y0 - .9), (1, y1 + .9)):                                                                                              # a lift tower on either side, lit, with the old pulleys
        for c in (TOWERS - 1, TOWERS + 1): [k.tube([(c, y + d, -5), (c, y + d, TALL - .25)], .16, STEEL, 6) for d in (-.55, .55)]
        for z in (OVER + .4, OVER + 2.6): k.bar((TOWERS - 1, y - .55, z), (TOWERS + 1, y - .55, z + 1.9), .08, STEEL); k.bar((TOWERS - 1, y + .55, z), (TOWERS + 1, y + .55, z + 1.9), .08, STEEL)
        k.block(TOWERS - 1.3, y - .85, TOWERS + 1.3, y + .85, TALL - .25, TALL, STEEL); w = np.linspace(0, 2 * math.pi, 13); k.tube([(TOWERS + .55 * math.cos(q), y - s * .75, TALL - 1.0 + .55 * math.sin(q)) for q in w], .1, '#7a4a2c', 5)
    return k.set(x, n, LAKE, RUN)
# ---------------------------------------------------------------------------------------------------- Mission Hill's bell tower
BELL, SIDE, BELL_TOP = (-6593.5, -5817.0), 5.5, 32.0
def bells(x, n, g):
    k, S, h = kit.Kit(), '#d8cfbd', SIDE / 2; k.block(-h, -h, h, h, -.5, 25.0, S)
    for s, t in ((-1, -1), (-1, 1), (1, -1), (1, 1)): k.block(min(s * h, s * (h - 1.15)), min(t * h, t * (h - 1.15)), max(s * h, s * (h - 1.15)), max(t * h, t * (h - 1.15)), 25.0, 30.6, S)      # the belfry, open on four sides
    k.block(-h, -h, h, h, 30.6, 31.6, S); k.block(-h - .2, -h - .2, h + .2, h + .2, 31.6, BELL_TOP, '#c3b9a5'); k.bar((-h + .6, 0, 30.2), (h - .6, 0, 30.2), .14, DARK)
    for c, r in ((-.95, .7), (.8, .85)): k.add(lathe([(r, 28.4), (r * .8, 28.75), (r * .62, 29.4), (r * .4, 29.85), (0, 30.0)], 14, c, 0), '#8a7440')
    for z in (6, 12, 18): [k.block(-.35, s * h - .06, .35, s * h + .06, z, z + 2.2, GLASS) for s in (-1, 1)]
    return k.set(x, n, g, 27.0)
# ---------------------------------------------------------------------------------------------------- Telemark's chalet
CHALET, LIE = (-15695.7, -2685.8), 15.2
def chalet(x, n, g):
    k, W, R = kit.Kit(), '#6d5a47', '#4a5a50'; kit.gabled(k, -9.7, -7.2, 9.7, 7.2, 4.3, 8.3, W, R, 'x', 1.0, -.6, .25)
    for c in np.arange(-7.6, 8, 3.0): [k.block(c - .8, s * 7.2 - .07, c + .8, s * 7.2 + .07, 1.3, 2.9, GLASS) for s in (-1, 1)]
    for s in (-1, 1): k.block(s * 9.7 - .07, -2.6, s * 9.7 + .07, 2.6, 1.0, 5.6, GLASS)
    k.block(-9.7, -10.4, 9.7, -7.2, -.6, .35, TIMBER); [k.tube([(c, -10.1, .35), (c, -10.1, 1.35)], .08, W, 5) for c in np.arange(-9.4, 9.6, 2.35)]; k.bar((-9.4, -10.1, 1.35), (9.4, -10.1, 1.35), .09, W)      # the deck toward the stadium
    k.block(3.4, 1.4, 4.6, 2.6, 6.5, 9.2, '#8a8580'); return k.set(x, n, g, LIE)
# ---------------------------------------------------------------------------------------------------- Julia's Junction
PLAY, ROUND = (-9989.2, -6768.2), 11.0
def junction(x, n, g, height=None):
    # the lawn falls across it, so it is laid level at the lawn's highest point, on a low footing
    if height is not None: a, r = (v.ravel() for v in np.meshgrid(np.linspace(0, 2 * math.pi, 48), (0, 4, 8, ROUND + .4))); g = float(np.max(height(x + r * np.cos(a), n + r * np.sin(a)))) + .06
    k = kit.Kit(); BLUE, SUN, RED, GREEN, PLUM = '#2f7fb8', '#f0b51e', '#d1453b', '#5aa553', '#7d4f93'; ring = lambda cx, cy, r, z, w, c, m=24, a=0.0, b=2 * math.pi: k.tube([(cx + r * math.cos(q), cy + r * math.sin(q), z) for q in np.linspace(a, b, m)], w, c, 5)
    k.disc(0, 0, ROUND + .3, -1.6, .02, '#b9b2a3', 48)
    for r, q, c in ((10.6, 7.4, '#5f9fc4'), (7.4, 4.0, '#8cc07a'), (4.0, 0, '#e2c15a')): k.add(kit.extrude(Point(0, 0).buffer(r, quad_segs=9).difference(Point(0, 0).buffer(q, quad_segs=9)), .02, .10, 0), c)      # soft ground, side by side: laid on one another they flicker
    gate = math.radians(62); gap = .16
    for z in (.3, 1.15): ring(0, 0, ROUND, z, .06, DARK, 40, gate + gap, gate + 2 * math.pi - gap)                                                    # fenced all round, with a gate toward the car park
    for q in np.linspace(gate + gap, gate + 2 * math.pi - gap, 46): k.bar((ROUND * math.cos(q), ROUND * math.sin(q), 0), (ROUND * math.cos(q), ROUND * math.sin(q), 1.2), .06, DARK)
    p, q = [(ROUND * math.cos(gate + s * gap), ROUND * math.sin(gate + s * gap)) for s in (-1, 1)]; [k.bar((*c, 0), (*c, 1.5), .1, SUN) for c in (p, q)]; k.bar((*p, .3), (p[0] * .86, p[1] * .86, .3), .06, SUN); k.bar((*p, 1.15), (p[0] * .86, p[1] * .86, 1.15), .06, SUN)
    k.disc(-4.6, 3.4, 1.7, .08, .2, BLUE, 24); [k.bar((-4.6 + 1.3 * math.cos(t), 3.4 + 1.3 * math.sin(t), .2), (-4.6 + 1.3 * math.cos(t), 3.4 + 1.3 * math.sin(t), 1.2), .07, SUN) for t in np.arange(6) * math.pi / 3]; ring(-4.6, 3.4, 1.3, 1.15, .07, SUN, 19)      # the whirl, level with the ground
    for s in (-1, 1): k.bar((4.6 + s * 2.6, 3.0, .1), (4.6 + s * 1.9, 3.0, 2.5), .1, GREEN); k.bar((4.6 + s * 1.9, 3.0, 2.5), (4.6 + s * 1.5, 3.0, .55), .07, DARK); k.block(4.6 + s * 1.9 - .3, 2.1, 4.6 + s * 1.9 + .3, 3.9, .3, 1.35, GREEN)      # the glider, with a place at each end
    k.block(2.9, 2.1, 6.3, 3.9, .22, .36, SUN); [k.bar((2.9, y, 1.2), (6.3, y, 1.2), .07, GREEN) for y in (2.1, 3.9)]
    kit.gabled(k, -7.4, -4.2, -5.0, -1.8, 1.5, 2.4, SUN, RED, 'x', .25, .08, .12); k.block(-5.05, -3.4, -4.95, -2.6, .1, 1.35, DARK)                        # the playhouse
    k.add(lathe([(.9, .08), (1.25, .7), (1.1, 1.4), (.6, 1.85), (0, 1.95)], 16, -1.6, -6.6), PLUM); k.block(-1.95, -5.55, -1.25, -5.3, .1, 1.1, DARK)                      # the cocoon
    for i, h in enumerate((.3, .5, .35, .6, .4)): k.disc(1.6 + i * 1.15, -6.3 + .5 * math.sin(i * 1.3), .5, .08, h, (BLUE, RED, SUN, GREEN, PLUM)[i], 14)       # stepping places to balance on, between rails
    for y in (-7.3, -5.3): k.bar((1.1, y, .95), (6.6, y, .95), .06, STEEL); [k.bar((c, y, 0), (c, y, .95), .06, STEEL) for c in (1.1, 3.85, 6.6)]
    ring(0, 0, 1.7, 2.2, .1, BLUE, 25); [(k.tube([(1.7 * math.cos(t), 1.7 * math.sin(t), 0), (1.7 * math.cos(t), 1.7 * math.sin(t), 2.2)], .1, BLUE, 6), k.block(1.7 * math.cos(t) - .22, 1.7 * math.sin(t) - .22, 1.7 * math.cos(t) + .22, 1.7 * math.sin(t) + .22, 1.0, 1.5, RED)) for t in np.arange(8) * math.pi / 4]      # the game one plays all round
    for i in range(6): k.tube([(7.6, -2.6 + i * .42, .1), (7.6, -2.6 + i * .42, 1.0 + i * .13)], .12, (RED, SUN, GREEN, BLUE, PLUM, RED)[i], 8)                 # chimes
    return k.set(x, n, g)

# ---------------------------------------------------------------------------------------------------- the buildings
# In the places drawn close up a building whose use nobody gives is drawn as a shop. Kelowna's zoning says what stands there, and stops at the lake.
# So here the map's own class of a building says it, and after that the land it stands on: a hut in a park is no shop, nor is a winery's cellar.
PLACES = ('Westbank Centre', 'Boucherie Road', 'Mission Hill', 'Gellatly Bay', 'Telemark')
def use(cls, sub, area, land):
    """what a building is for, in the words of buildings.py: `land` is the kinds of ground of the map it stands on"""
    if cls in ('house', 'detached', 'garage', 'shed'): return 'house'
    if sub in ('civic', 'education', 'religious', 'medical'): return 'hall'
    if sub == 'industrial' or 'industrial' in land: return 'works'
    if 'vineyard' in land or sub == 'agricultural': return 'farm'
    if sub == 'commercial' or cls in ('retail', 'office') or 'commercial' in land or 'retail' in land: return 'shop'
    if cls == 'apartments' or area >= 420 and 'residential' in land: return 'flats'
    return 'farm'                                                                                              # small: plain wood; large: a plain shed

def roof(ground, top, inside):
    """how high a roof stands, from the survey's two heights at each metre and which of them the outline holds; None where there was no building"""
    h = (top - ground)[inside & np.isfinite(top - ground)]
    if len(h) < 6 or np.median(h) < 2: return None                                                             # put up since 2018, or a roof too low to tell
    return round(float(min(np.percentile(h, 90), np.median(h) * 1.6)), 1)                                      # a branch over the eaves is no roof

def measure(shapes):
    """the height of each of these buildings (lon/lat), from the federal survey"""
    import concurrent.futures as cf, rasterio, terrain
    from rasterio.features import geometry_mask
    from rasterio.warp import transform_geom
    from rasterio.windows import Window, from_bounds
    def one(some):
        out = []
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/' + terrain.SOURCE % 'dtm') as lo, rasterio.open('/vsicurl/' + terrain.SOURCE % 'dsm') as hi:
            for g in some:
                q = shapely.geometry.shape(transform_geom('EPSG:4326', lo.crs, shapely.geometry.mapping(g))); w = from_bounds(*q.buffer(2).bounds, lo.transform); w = Window(int(w.col_off), int(w.row_off), int(w.width) + 1, int(w.height) + 1)
                a, b = (d.read(1, window=w, masked=True).filled(np.nan) for d in (lo, hi)); keep = ~geometry_mask([q.buffer(-1) if not q.buffer(-1).is_empty else q], a.shape, lo.window_transform(w)); out.append(roof(a, b, keep))
        return out
    n = 24; parts = [shapes[i:i + n] for i in range(0, len(shapes), n)]
    with cf.ThreadPoolExecutor(6) as ex: return [h for r in ex.map(one, parts) for h in r]

def BUILDINGS(geo, within):
    """(outline, metres or None, use) of the buildings of these places in a box, all in lon/lat. A height only where the maps have none"""
    import json, os, pickle, shapely.geometry, pyarrow.parquet as pq
    from geo import CITY_DIR, to_local
    spots = [shapely.geometry.shape(f['geometry']).buffer(0) for f in json.load(open(os.path.join(CITY_DIR, 'detail.geojson'), encoding='utf8'))['features'] if f['properties']['name'] in PLACES]
    here = shapely.union_all(spots).intersection(box(*within))
    if here.is_empty: return []
    t = pq.read_table(os.path.join(geo, 'overture', 'building.parquet'), columns=['id', 'height', 'subtype', 'class', 'wkb']); g = shapely.from_wkb(t['wkb'].to_numpy(zero_copy_only=False)); k = np.flatnonzero(shapely.intersects(g, here))
    rows = t.select(['id', 'height', 'subtype', 'class']).take(k).to_pylist(); g = g[k]; path = os.path.join(geo, 'misc', 'westside_roofs.json'); known = json.load(open(path)) if os.path.exists(path) else {}
    ask = [i for i, r in enumerate(rows) if not r['height'] and r['id'] not in known]
    if ask: known.update(zip([rows[i]['id'] for i in ask], measure([g[i] for i in ask]))); json.dump(known, open(path + '.part', 'w')); os.replace(path + '.part', path)
    land = [(a[0], a[1]) for a in pickle.load(open(os.path.join(geo, 'osm', 'layers.pkl'), 'rb'))['area'] if a[1] in ('industrial', 'commercial', 'retail', 'residential', 'vineyard')]; tree = shapely.STRtree([a for a, _ in land]); out = []
    for q, r in zip(g, rows):
        p = to_local(q); out.append((q, None if r['height'] else known.get(r['id']), use(r['class'], r['subtype'], p.area, {land[j][1] for j in tree.query(p.representative_point(), predicate='within')})))
    return out

def ring_of(p, deg, more=0.0): return [tuple(c) for c in np.asarray(shapely.affinity.rotate(p.buffer(more, join_style='mitre'), deg, origin=(0, 0)).exterior.coords)[:-1]]
def models(Kit, _m):      # each has the name of its card, so that a tap on it opens that
    hull, deck, tower = plank(-20.2, 20.2), box(DECK[0], OFF - 5.2, DECK[1], OFF + 5.2), box(-SIDE / 2, -SIDE / 2, SIDE / 2, SIDE / 2)
    return [_m('M.V. Pendozi', *FERRY, 21, ferry, clear=ring_of(hull, HEAD, 2)), _m('CNR Wharf', *PIER, 21, wharf, outline=ring_of(deck, RUN), clear=ring_of(deck, RUN, 2)),
            _m('Mission Hill Family Estate Winery', *BELL, 4, bells, clear=5), _m('Telemark', *CHALET, 11, chalet, clear=15), _m("Julia's Junction", *PLAY, 11, junction, clear=11.5, land=True)]

# ---------------------------------------------------------------------------------------------------- the ground
# Three openings in the forest at the foot of Telemark's trails, where the survey found nothing taller than a metre and a half: the stadium by the
# chalet, the range, and the car park with the road to it. The map has forest over all of it.
OPEN = [[(-15819, -2766), (-15819, -2716), (-15810, -2710), (-15711, -2706), (-15668, -2693), (-15656, -2682), (-15620, -2696), (-15610, -2706), (-15619, -2734), (-15608, -2740), (-15644, -2778), (-15690, -2779), (-15740, -2774), (-15806, -2776)],
        [(-15696, -2963), (-15702, -2948), (-15678, -2928), (-15675, -2890), (-15648, -2880), (-15632, -2878), (-15628, -2847), (-15646, -2817), (-15633, -2820), (-15598, -2823), (-15618, -2848), (-15618, -2868), (-15588, -2893), (-15566, -2914), (-15574, -2956), (-15622, -2950), (-15620, -2979), (-15649, -3002), (-15689, -2976)],
        [(-15618, -2664), (-15602, -2632), (-15533, -2626), (-15504, -2594), (-15450, -2642), (-15414, -2678), (-15385, -2712), (-15324, -2772), (-15306, -2776), (-15306, -2802), (-15350, -2789), (-15411, -2807), (-15440, -2785), (-15464, -2722), (-15527, -2652), (-15580, -2648)]]
def GROUND(geo):
    """records for more.py: the orchard of the nut farm, which the map has as a park, and the openings at Telemark"""
    L = pickle.load(open(os.path.join(geo, 'osm', 'layers.pkl'), 'rb')); park = [r[0] for r in L['area'] if r[1] == 'park' and r[2] == 'Gellatly Nut Farm Regional Park']
    if len(park) != 1: raise RuntimeError('the map no longer has the park of the Gellatly nut farm as one shape: see bake/westside.py')
    houses = Polygon([(-9470, -8605), (-9225, -8605), (-9225, -8730), (-9470, -8730)])                     # the farm's own buildings and the shore, which are not planted
    nuts = max(shapely.get_parts(park[0].difference(houses).buffer(-6)), key=lambda q: q.area)
    return [(nuts, 'orchard', 'Gellatly Nut Farm', ''), *((Polygon(p).buffer(0).buffer(3), 'grass', '', '') for p in OPEN)]
