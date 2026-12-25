"""Ground the City has mapped more closely than anyone else, for the places drawn in detail: the cobble bed and bars of Mission
Creek, from its Sensitive Ecosystems Inventory (2009), and the ponds and wet hollows of the old floodplain, from its wetland survey
(2011). Read by tools/bake/bake.py: GROUND(geo, box) gives (polygon, class of ground) in lon/lat. The water itself is still
OpenStreetMap's: what the inventory calls river and that map does not is the bare stone beside it.

UNDER(geo, box) gives the same for what lies where no map says, from the City's zoning: fields in a farming zone, yards round houses
and flats, lawns in a park or a school's grounds. A zone not named here, such as a shopping one, is left to be paved, which most
of it is."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes

def GROUND(geo, box):
    out = [(g, 'shingle') for g, p in shapes(geo, 'ecosystems', 'OpenData_Environment/MapServer/3', ['SECL_1', 'SESUBCL_1', 'STRCT_S1', 'STAND_A1'], box) if (p.get('SECL_1'), p.get('SESUBCL_1')) == ('RI', 'ri')]
    return out + [(g, 'wetland') for g, p in shapes(geo, 'wetlands', 'OpenData_Environment/MapServer/16', ['WETLNDNAME'], box) if g.geom_type.endswith('Polygon')]

COVER = {'A1': 'grass', 'A2': 'grass', 'RR': 'residential', 'RU': 'residential', 'MF': 'residential', 'MH': 'residential', 'P1': 'campus', 'P2': 'campus', 'P3': 'park', 'P4': 'industrial', 'P5': 'campus', 'I': 'industrial'}
def cover(zone):
    return next((v for k, v in COVER.items() if (zone or '').startswith(k)), None)
def UNDER(geo, box):
    return [(g, cover(p['ZONINGCODE'])) for g, p in shapes(geo, 'zoning', 'OpenData_Planning_and_other/MapServer/2', ['ZONINGCODE'], box) if cover(p['ZONINGCODE']) and g.is_valid]
