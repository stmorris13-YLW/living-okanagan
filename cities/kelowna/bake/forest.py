"""What grows on Kelowna's hills. The Province maps its forests by ecosystem (Biogeoclimatic Ecosystem Classification, BC
Ministry of Forests): ponderosa pine by the lake, then Douglas-fir, montane spruce, and Engelmann spruce with subalpine
fir at the top. Read by tools/bake/bake.py: FOREST(geo) gives [(kind, polygons)], the kinds in the words of
tools/bake/woods.py. The zones are the Province's; how many of each tree stand in one, and how tall, is an estimate from
the zone's name and character."""
import json, os, sys, urllib.request
from woods import kind
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
WFS = ('https://openmaps.gov.bc.ca/geo/pub/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=pub:WHSE_FOREST_VEGETATION.BEC_BIOGEOCLIMATIC_POLY'
       '&outputFormat=json&srsName=EPSG:4326&propertyName=ZONE,SUBZONE,GEOMETRY&bbox={s},{w},{n},{e},urn:ogc:def:crs:EPSG::4326')
ZONES = {   # share of 10 m cells with a tree, heights, and which trees
    'PP': kind(.17, (12, 25), {'pine': 84, 'spruce': 12, 'airy': 4}),                       # open, grassy, ponderosa
    'BG': kind(.05, (8, 18), {'pine': 90, 'airy': 10}),                                     # bunchgrass, a few pines
    'IDF': kind(.36, (13, 27), {'spruce': 60, 'pine': 32, 'airy': 8}),                      # Douglas-fir, with aspen and birch
    'MS': kind(.47, (11, 22), {'spruce': 46, 'pine': 40, 'subalpine': 14}),                 # hybrid spruce and lodgepole pine
    'ICH': kind(.50, (15, 30), {'spruce': 82, 'subalpine': 10, 'airy': 8}),                 # cedar and hemlock
    'ESSF': kind(.50, (8, 19), {'subalpine': 62, 'spruce': 38}),                            # subalpine fir and Engelmann spruce
}
ALPINE = 2080.0   # metres: above about here the trees at Big White stand apart and short
HIGH = (ALPINE, kind(.24, (3.5, 9), {'subalpine': 90, 'spruce': 10}))
PARKS = {'park': kind(.128, (6.5, 14), {'broad': 52, 'pine': 28, 'spruce': 20}), 'reserve': kind(.10, (8, 18), {'pine': 60, 'spruce': 25, 'broad': 15}),
         'cemetery': kind(.069, (6.5, 13), {'broad': 50, 'spruce': 50}), 'golf': kind(.043, (6.5, 14), {'pine': 60, 'broad': 40})}

# The woods along the water and the dry ones by them, in the places drawn in detail, from the City's Sensitive Ecosystems Inventory (2009). It says what a
# stand is made of (broadleaved, coniferous or both) and how far on it is, from shrubs to old forest; by Mission Creek the
# broadleaved ones are black cottonwood, with birch and dogwood under them. How many trees and how tall is, again, our estimate.
AGE = {'3': ('scrub', .62, (2.5, 6)), '4': ('pole', .80, (7, 14)), '5': ('young', .74, (13, 23)), '6': ('tall', .62, (18, 30)), '7': ('old', .55, (20, 32))}
STAND = {'B': ('cottonwood', {'broad': 70, 'airy': 16, 'flowering': 6, 'spruce': 8}), 'M': ('cottonwood and fir', {'broad': 42, 'airy': 10, 'spruce': 34, 'pine': 14}), 'C': ('fir by the water', {'spruce': 66, 'pine': 22, 'broad': 12})}
# Its dry woods, away from the water, are pine and Douglas-fir: woodland stands open, with grass between the trees, and mature forest closer.
DRY = {'WD': ('open pine and fir', .5), 'MF': ('pine and fir', .8)}      # and how thick, as a share of a stand by the water of the same age
def stand_of(p):
    """(name, kind of wood) of a polygon of the inventory, or None where it is no wood that it tells of"""
    dry, stage = DRY.get(p.get('SECL_1')), AGE.get(str(p.get('STRCT_S1') or '')[:1])
    if dry and stage and p.get('SESUBCL_1') == 'co': return f'{dry[0]}, {stage[0]}', kind(stage[1] * dry[1], stage[2], {'pine': 56, 'spruce': 38, 'airy': 6})
    age, made = AGE.get(str(p.get('STRCT_S1') or '')[:1]), STAND.get(str(p.get('STAND_A1') or '').strip() or 'B')
    if p.get('SECL_1') != 'RI' or p.get('SESUBCL_1') == 'ri' or not age or not made: return None
    return f'{made[0]}, {age[0]}', kind(age[1], age[2], made[1], 0.95)
def STANDS(geo, box):
    from opendata import shapes
    by = {}
    for g, p in shapes(geo, 'ecosystems', 'OpenData_Environment/MapServer/3', ['SECL_1', 'SESUBCL_1', 'STRCT_S1', 'STAND_A1'], box):
        s = stand_of(p)
        if s: by.setdefault(s[0], (s[1], []))[1].append(g)
    return [(n, k, gs) for n, (k, gs) in by.items()]

def zones(geo):
    from geo import S, W, N, E
    path = os.path.join(geo, 'misc', 'bec.json')
    if not os.path.exists(path):
        d = json.load(urllib.request.urlopen(WFS.format(s=S - .01, w=W - .01, n=N + .01, e=E + .01), timeout=180))
        if not d.get('features'): raise RuntimeError('the Province gave no forest zones for these bounds')
        os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(d, open(path + '.part', 'w')); os.replace(path + '.part', path)
    return json.load(open(path))['features']

def FOREST(geo):
    import shapely
    by = {}
    for f in zones(geo): by.setdefault(f['properties']['ZONE'], []).append(shapely.geometry.shape(f['geometry']))
    return [(z, ZONES[z], gs) for z, gs in by.items() if z in ZONES]
