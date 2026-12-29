"""How high Kelowna's buildings are and what stands on their lots, from the City's 2021 building survey and its zoning map.
Read by tools/bake/bake.py for the neighbourhoods in bake.json "detail": BUILDINGS(geo, box) gives (outline, metres or None,
use) in lon/lat. The survey has a height for nine buildings in ten; Overture has one for one in ten. What has gone up since
2021 is not in it, and keeps the height OpenStreetMap or Overture gives. Over the lake neither reaches: westside.py has the buildings there."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely, westside
from opendata import shapes

USE = {'A': 'farm', 'RU': 'house', 'MF1': 'house', 'MF': 'flats', 'UC': 'shop', 'C': 'shop', 'TS': 'mixed', 'I': 'works', 'P': 'hall'}
def use(zone):
    """what a zoning code mostly holds: houses, flats, shops, workshops, public buildings, a farm, or a mixture"""
    return next((v for k, v in USE.items() if (zone or '').startswith(k)), 'mixed')

def BUILDINGS(geo, box):
    zones = shapes(geo, 'zoning', 'OpenData_Planning_and_other/MapServer/2', ['ZONINGCODE'], box); tree = shapely.STRtree([g for g, _ in zones]); out = []
    for g, p in shapes(geo, 'building_outlines', 'OpenData_Planning_and_other/MapServer/17', ['BLDG_HT', 'Bldg_Statu', 'OutlineTyp'], box):
        if p.get('Bldg_Statu') != 'Active' or not g.is_valid: continue
        k = tree.query(g.representative_point(), predicate='within'); h = p.get('BLDG_HT')
        out.append((g, float(h) if h and h > 2 and p.get('OutlineTyp') != 'Under Construction' else None, use(zones[k[0]][1]['ZONINGCODE']) if len(k) else 'mixed'))
    return out + westside.BUILDINGS(geo, box)
