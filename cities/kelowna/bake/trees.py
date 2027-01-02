"""Kelowna's street and park trees, from the City's inventory, and Penticton's from its own: each with its genus, species and trunk diameter. Read by
tools/bake/bake.py: TREES(geo) gives (lon, lat, height in metres, group) for each, the group naming the shape and the
colours the renderer gives it (tools/bake/solids.py TREE). A trunk's girth says little of a tree's height where the trees are young and
the hillside dry: in the neighbourhoods surveyed by laser (bake.json "lidar") no tree is drawn taller than it can have grown to since.

Penticton writes down how tall a tree is, for three in four, and that is what is drawn. The survey does not overrule it: with nine years' growth added it put 781 of the 2,208 broad-leaved
trees of 8 m or more at under 60% of that, but 32 of the 760 conifers, and the trunks side with the City: what it missed were bare crowns. The other trees have a place and
little more, so they are drawn only where the survey saw something stand, as tall as that and what it has grown since. Left out: what the City marks as gone, stumps, places for a tree to come, dead trees, and every tree on a
reserve or within terrain.MARGIN of one. The City's remarks are never read: some name people."""
import datetime, json, math, os, re, sys, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import layer
from solids import TREE

RULES = [   # first match wins, on "genus species 'cultivar' common name"
    (r'columnar|fastigiat|pyramidal|armstrong|^ginkg?o|^pyrus|bowhall', 'columnar'),
    (r'^(syringa|amelanchier|malus|cercis|prunus|magnolia|crataegus|cornus|cotinus|styrax|koelreuteria|rhus|corylus)\b|^acer (palmatum|ginnala|tataricum|campestre)', 'flowering'),
    (r'^quercus', 'oak'),
    (r'^(gleditsia|gymnocladus|robinia|betula|cercidiphyllum|styphnolobium|sophora)\b', 'airy'),
    (r'^pinus', 'pine'),
    (r'^(picea|abies|thuja|tsuga|juniperus|pseudotsuga|cedrus|chamaecyparis|sequoiadendron|sequoia|metasequoia|taxus|taxodium|larix)\b', 'spruce'),
]
GROWTH = .3        # metres a year, a middling street tree
def group(text):
    n = ' '.join((text or '').lower().split())
    return TREE[next((g for rx, g in RULES if re.search(rx, n)), 'broad')]

def height(dbh_cm, grp):
    """height in metres from trunk diameter at breast height, a common urban growth curve; flowering trees stay small"""
    d = max(0.0, float(dbh_cm or 0)); top = 9.0 if grp == TREE['flowering'] else 18.0 if grp == TREE['columnar'] else 26.0
    return max(2.0, 1.3 + (top - 1.3) * (1 - math.exp(-0.035 * d)))

OWN = 'https://services1.arcgis.com/ZMQyarkhNAnn8lip/arcgis/rest/services/Parks_PRD/FeatureServer/1355'      # City of Penticton, "City Owned Trees"
STANDS = "Status='ACT' AND TYPE IN ('Deciduous','Coniferous') AND (InitialCondtionScore IS NULL OR UPPER(InitialCondtionScore)<>'DEAD')"     # the field's name is spelled so
ASKED = ('GENUS', 'SPECIES', 'TYPE', 'DBH', 'HEIGHT')
SEEN, TALLEST = 2.0, 35.0      # metres: something stands there, and as tall as a tree of the map can be

def listed(geo):
    """Penticton's list: [(lon, lat, properties)]"""
    path = os.path.join(geo, 'misc', 'penticton_trees.json')
    if not os.path.exists(path):
        def ask(**q):
            d = json.load(urllib.request.urlopen(f'{OWN}/query?' + urllib.parse.urlencode(dict(where=STANDS, **q)), timeout=90))
            if 'error' in d: raise RuntimeError(f"Penticton's trees: {d['error']}")
            return d
        n = ask(returnCountOnly='true', f='json')['count']; got = [f for at in range(0, n, 2000) for f in ask(outFields=','.join(ASKED), outSR=4326, orderByFields='OBJECTID', resultOffset=at, resultRecordCount=2000, f='geojson')['features']]
        if len(got) != n: raise RuntimeError(f"Penticton's trees: {len(got)} of {n} records")
        os.makedirs(os.path.dirname(path), exist_ok=True); json.dump([[*f['geometry']['coordinates'][:2], f['properties']] for f in got if f['geometry']], open(path + '.part', 'w')); os.replace(path + '.part', path)
    return json.load(open(path))

def named(p):
    """the genus and the species of one of Penticton's trees. Most of its species begin with the genus, and some are only the rest of a name: "White", of a Cedrus"""
    g, s = (' '.join(str(p.get(k) or '').split()) for k in ('GENUS', 'SPECIES')); return s if s.lower().startswith(g.lower()) else f'{g} {s}'.strip()

def clear(at, kept, spare=5.0):
    """which places are off the reserves and the whole of terrain.MARGIN from them: `kept`, from terrain.reserves(), cuts its corners by up to 4.6 m"""
    import shapely
    land = shapely.union_all(kept).buffer(spare); shapely.prepare(land); return ~shapely.contains_xy(land, *at.T)

def sized(p, then, grown):
    """(height, group) of one of Penticton's trees, or None where nothing says that it stands. `then` is how tall what stood there was when the survey was flown"""
    g = group(named(p)); tall, wide = float(p.get('HEIGHT') or 0), float(p.get('DBH') or 0)
    if g == TREE['broad'] and p.get('TYPE') == 'Coniferous': g = TREE['pine']      # of no kind that is told: most of the town's are ponderosa pines
    if tall or wide:
        return min(TALLEST, max(2.0, tall or height(wide, g))), g
    return (min(TALLEST, then + grown), g) if then >= SEEN else None

def apart(at, near=1.0):
    """which of these places, in metres, are the first within `near` of where they are: a tree that is on the list twice stands once"""
    from scipy.spatial import cKDTree
    off = {j for _, j in cKDTree(at).query_pairs(near)} if len(at) else set(); return [i not in off for i in range(len(at))]

def PENTICTON(geo):
    import numpy as np, shapely, terrain
    from geo import fwd
    rows = listed(geo); lon, lat = np.array([r[:2] for r in rows], float).T; at = np.column_stack(fwd(lon, lat)); free = clear(at, terrain.reserves(geo))
    down, up = lambda v: math.floor(v * 50), lambda v: math.ceil(v * 50); w, e = down(lon.min()), up(lon.max())      # the town in pieces of 2 km, each small enough to read, and named for where it lies: the list may change
    then = terrain.standing(geo, lon, lat, areas=[(f"Penticton trees {s} {w} {e}", shapely.box(w / 50, s / 50, e / 50, (s + 1) / 50)) for s in range(down(lat.min()), up(lat.max()))]); grown = GROWTH * max(0, datetime.date.today().year - terrain.FLOWN)
    said = [sized(p, t, grown) for (*_, p), t in zip(rows, then)]; keep = [s is not None for s in said]; ix = [i for i, k in enumerate(keep) if k and free[i]]; ix = [i for i, k in zip(ix, apart(at[ix])) if k]
    return [(lon[i], lat[i], *said[i]) for i in ix]

def TREES(geo):
    import terrain
    out = []
    for x, y, p in layer(geo, 'trees', 'OpenData_Environment/MapServer/17', ['OBJECTID', 'Genus', 'Species', 'CultivarOrVariety', 'CommonName', 'TreeType', 'dbh_cm']):
        if p.get('TreeType') == 'No Tree': continue   # an empty planting site
        g = group(' '.join(str(p.get(k) or '') for k in ('Genus', 'Species', 'CultivarOrVariety', 'CommonName'))); out.append((x, y, height(p.get('dbh_cm'), g), g))
    then = terrain.standing(geo, [t[0] for t in out], [t[1] for t in out]); grown = GROWTH * max(0, datetime.date.today().year - terrain.FLOWN)
    return PENTICTON(geo) + [t if h != h else (t[0], t[1], max(2.0, min(t[2], (h if h > 1 else 1.5) + grown)), t[3]) for t, h in zip(out, then)]     # h != h: not surveyed. Under a metre: planted since
