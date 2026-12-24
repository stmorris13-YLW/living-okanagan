"""The waterfront of Kelowna, from the City's open data, read by tools/bake/bake.py when bake.json asks for "beaches":
CONTOURS(geo, boxes) the 1 m contours near the beaches, which give the sand its slope; PARKS(geo) the parks along the lake; and
SHORES(geo) the public shores too small for the map to have drawn a beach on, each a park and how deep its band of shore is."""
import hashlib, os, sys, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes
CITY = (-119.60, 49.74, -119.30, 50.02)      # the City's own ground: it surveys nobody else's shore
TOP = 348                                     # metres above the sea: well over any beach, the lake being 342.5 when full

def CONTOURS(geo, boxes):
    """[(line in lon/lat, metres above the sea)] for a list of boxes (west, south, east, north)"""
    boxes = [tuple(round(float(v), 5) for v in b) for b in boxes if b[0] < CITY[2] and b[2] > CITY[0] and b[1] < CITY[3] and b[3] > CITY[1]]
    one = lambda b: shapes(geo, 'contours_' + hashlib.md5(repr(b).encode()).hexdigest()[:8], 'OpenData_Environment/MapServer/0', ['ELEVATION'], b, f'ELEVATION<={TOP}', 40)
    with cf.ThreadPoolExecutor(4) as ex: got = [r for rows in ex.map(one, boxes) for r in rows]
    return [(g, float(p['ELEVATION'])) for g, p in {(g.wkb, p['ELEVATION']): (g, p) for g, p in got}.values()]

def _parks(geo): return shapes(geo, 'parks', 'OpenData_Planning_and_other/MapServer/14', ['LOCATIONDESC', 'STATUS_CLASS', 'DOG_STATUS_DESC'], CITY)
def PARKS(geo):
    """[(outline in lon/lat, name)]"""
    return [(g, (p['LOCATIONDESC'] or '').strip()) for g, p in _parks(geo)]

# How deep the band of shore is, in metres, and whether it is sand (0) or stones (1): the City names these as places to reach the
# water, but neither it nor OpenStreetMap has drawn the beach. The depth is representative; the park and the water's edge are not.
BANDS = {'Braeloch Road Beach Access': (8, 1), 'Cascia Linear Park': (7, 1), 'Collett Road Beach Access': (7, 1), 'Farris Road Beach Access': (7, 1), 'Eldorado Road Beach Access': (8, 1),
         'Hobson Road Beach Access': (8, 0), 'Central Okanagan Sailing Association': (10, 0), 'Waterfront Walkway - Mission Shores': (9, 0), 'Truswell Park': (12, 0), 'Cook Road Beach Access': (12, 0),
         'Waterfront Walkway - El Dorado Hotel/Manteo Resort': (9, 0), 'Kinsmen Park': (9, 0), 'Dewdney Road #1 Beach Access (No Washroom Facilities)': (8, 1), 'Dewdney Road #3 Beach Access (No Washroom Facilities)': (8, 1), 'Dewdney Road #5 Beach Access (No Washroom Facilities)': (8, 1),
         'Lochview Road Beach Access': (8, 1), 'Cedar Creek Park': (11, 1), 'Bertram Creek Regional Park': (7, 1)}
def SHORES(geo):
    """[(outline of the park, how deep, 0 sand or 1 stones, name)]"""
    out = [(g, *BANDS[n], n) for g, n in PARKS(geo) if n in BANDS]
    return out + [(_about(-119.4940, 49.90500, 90), 7, 1, 'Poplar Point dog beach'), (_about(-119.49259, 49.91394, 110), 8, 1, 'Poplar Point')]      # in Knox Mountain Park
def _about(lon, lat, r):
    import math, shapely; e, n = r / 111227 / math.cos(math.radians(lat)), r / 111227; return shapely.box(lon - e, lat - n, lon + e, lat + n)
