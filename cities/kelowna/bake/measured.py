"""How high the buildings of Kelowna are, all over the city, from the City's 2021 building survey: MEASURED(geo) gives records for the
layer `osm_building` (tools/bake/bake.py), which has the last word on a building's height where Overture has none. That is so for nine
buildings in ten here; without this they get a default for their size and kind, usually 2.5 m off (docs/COVERAGE-AUDIT.md).

Left as they are: the neighbourhoods in bake.json "detail", which have their heights from the same survey through buildings.py, and every
building that Overture has a height for. What has gone up since 2021 is not in the survey, and keeps its default."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import shapely
from opendata import shapes

LEAST = 2.0      # metres: what the survey has lower than this is a slip or a slab, and buildings.py leaves it out too
SMALL = 12.0     # square metres: the bake draws nothing smaller
LAKE = 340.0     # metres above the sea: no ground in the city is lower. Seven records have their ground at 0, and so a roof's height above the sea, up to 647 m, for the building's
SLIM = 1.2       # a building over 10 m that is higher than this many times its width is taken for a tree over a roof: 20 m over a house, where the laser survey of 2018 saw 6

def record(outline, p):
    """an outline of the survey as the bake wants it, (shape, kind, name, height, floors, roof), or None if it says nothing of a height"""
    h = p.get('BLDG_HT')
    if p.get('Bldg_Statu') != 'Active' or p.get('OutlineTyp') == 'Under Construction' or not h or h <= LEAST or not outline.is_valid or outline.area < SMALL: return None
    if (p.get('Ground_Z') or 0) < LAKE or h > max(10.0, SLIM * outline.area ** .5): return None
    return (outline, '', '', f'{h:.2f}', '', '')

def MEASURED(geo):
    from geo import CITY_DIR, inv, to_local
    fs = json.load(open(os.path.join(CITY_DIR, 'areas.geojson'), encoding='utf8'))['features']; near = set(json.load(open(os.path.join(CITY_DIR, 'bake.json'), encoding='utf8'))['detail'])
    close = shapely.union_all([to_local(shapely.geometry.shape(f['geometry'])).buffer(0) for f in fs if f['properties']['name'] in near]); shapely.prepare(close); out = []
    # the whole of the city: its limits, from Okanagan Mission Park to the airport
    for g, p in shapes(geo, 'measured', 'OpenData_Planning_and_other/MapServer/17', ['BLDG_HT', 'Ground_Z', 'Bldg_Statu', 'OutlineTyp'], CITY, step=500):
        r = record(to_local(g), p)
        if r and not close.contains(r[0].representative_point()): out.append(r)
    if len(out) < 30000: raise RuntimeError(f"the City's building survey gave {len(out)} heights, not the 33,000 or so it has outside the detailed neighbourhoods: see bake/measured.py")
    return out
CITY = (-119.62, 49.74, -119.30, 50.03)     # lon/lat, a little over the limits of the city
