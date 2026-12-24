"""What the City of Kelowna knows that the map does not have yet. Read by tools/bake/bake.py before anything else: MORE(geo) gives
records for the map's own layers (tools/bake/overture_layers.py), in local metres."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely
from opendata import shapes

KETTLE_VALLEY = (-119.535, 49.782, -119.495, 49.803)
LEGACY = 1720396800000                                # 8 July 2024, as the City's server writes it

def MORE(geo):
    from geo import to_local
    # Kettle Valley Legacy, the last 14 acres of the neighbourhood: graded in 2024, and still bare earth when last heard of (Castanet,
    # September 2026). The streets and houses planned there are in the City's records and are left out until they are built.
    # The site is the land that was rezoned for it.
    site = [g for g, p in shapes(geo, 'kettle_zoning', 'OpenData_Planning_and_other/MapServer/2', ['ZONINGCODE', 'DateAdopted'], KETTLE_VALLEY) if abs((p.get('DateAdopted') or 0) - LEGACY) < 864e5]
    if not site: raise RuntimeError('the zoning map no longer has the Legacy site of Kettle Valley: see bake/more.py')
    site = to_local(shapely.union_all([g if g.is_valid else g.buffer(0) for g in site])).buffer(1.5).buffer(-1.5)
    # crossings raised to the height of the pavement, painted across
    raised = [to_local(g) for g, p in shapes(geo, 'kettle_humps', 'OpenData_Transportation/MapServer/9', ['TYPE'], KETTLE_VALLEY) if p.get('TYPE') == 'Raised Crosswalk']
    return {'area': [(g, 'construction', '', '') for g in shapely.get_parts(site) if g.area > 400], 'street': [(float(p.x), float(p.y), 'crossing', 'marked/zebra') for p in raised]}
