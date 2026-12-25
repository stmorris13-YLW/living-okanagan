"""Ground the City has mapped more closely than anyone else, for the places drawn in detail: the cobble bed and bars of Mission
Creek, from its Sensitive Ecosystems Inventory (2009), and the ponds and wet hollows of the old floodplain, from its wetland survey
(2011). Read by tools/bake/bake.py: GROUND(geo, box) gives (polygon, class of ground) in lon/lat. The water itself is still
OpenStreetMap's: what the inventory calls river and that map does not is the bare stone beside it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes

def GROUND(geo, box):
    out = [(g, 'shingle') for g, p in shapes(geo, 'ecosystems', 'OpenData_Environment/MapServer/3', ['SECL_1', 'SESUBCL_1', 'STRCT_S1', 'STAND_A1'], box) if (p.get('SECL_1'), p.get('SESUBCL_1')) == ('RI', 'ri')]
    return out + [(g, 'wetland') for g, p in shapes(geo, 'wetlands', 'OpenData_Environment/MapServer/16', ['WETLNDNAME'], box) if g.geom_type.endswith('Polygon')]
