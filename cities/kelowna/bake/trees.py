"""Kelowna's street and park trees, from the City's inventory: each with its genus, species and trunk diameter. Read by
tools/bake/bake.py: TREES(geo) gives (lon, lat, height in metres, group) for each, the group naming the shape and the
colours the renderer gives it (tools/bake/solids.py TREE)."""
import math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import layer
from solids import TREE

RULES = [   # first match wins, on "genus species 'cultivar' common name"
    (r'columnar|fastigiat|pyramidal|armstrong|^ginkgo|^pyrus|bowhall', 'columnar'),
    (r'^(syringa|amelanchier|malus|cercis|prunus|magnolia|crataegus|cornus|cotinus|styrax|koelreuteria|rhus|corylus)\b|^acer (palmatum|ginnala|tataricum|campestre)', 'flowering'),
    (r'^quercus', 'oak'),
    (r'^(gleditsia|gymnocladus|robinia|betula|cercidiphyllum|styphnolobium|sophora)\b', 'airy'),
    (r'^pinus', 'pine'),
    (r'^(picea|abies|thuja|tsuga|juniperus|pseudotsuga|cedrus|chamaecyparis|sequoiadendron|sequoia|metasequoia|taxus|taxodium|larix)\b', 'spruce'),
]
def group(text):
    n = ' '.join((text or '').lower().split())
    return TREE[next((g for rx, g in RULES if re.search(rx, n)), 'broad')]

def height(dbh_cm, grp):
    """height in metres from trunk diameter at breast height, a common urban growth curve; flowering trees stay small"""
    d = max(0.0, float(dbh_cm or 0)); top = 9.0 if grp == TREE['flowering'] else 18.0 if grp == TREE['columnar'] else 26.0
    return max(2.0, 1.3 + (top - 1.3) * (1 - math.exp(-0.035 * d)))

def TREES(geo):
    out = []
    for x, y, p in layer(geo, 'trees', 'OpenData_Environment/MapServer/17', ['OBJECTID', 'Genus', 'Species', 'CultivarOrVariety', 'CommonName', 'TreeType', 'dbh_cm']):
        if p.get('TreeType') == 'No Tree': continue   # an empty planting site
        g = group(' '.join(str(p.get(k) or '') for k in ('Genus', 'Species', 'CultivarOrVariety', 'CommonName'))); out.append((x, y, height(p.get('dbh_cm'), g), g))
    return out
