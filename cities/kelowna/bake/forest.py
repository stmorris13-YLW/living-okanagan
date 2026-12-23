"""What grows on Kelowna's hills. The Province maps its forests by ecosystem (Biogeoclimatic Ecosystem Classification, BC
Ministry of Forests): ponderosa pine by the lake, then Douglas-fir, montane spruce, and Engelmann spruce with subalpine
fir at the top. Read by tools/bake/bake.py: FOREST(geo) gives [(kind, polygons)], the kinds in the words of
tools/bake/woods.py. The zones are the Province's; how many of each tree stand in one, and how tall, is an estimate from
the zone's name and character."""
import json, os, urllib.request
from woods import kind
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
