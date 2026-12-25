"""What the City of Kelowna knows that the map does not have yet. Read by tools/bake/bake.py before anything else: MORE(geo) gives
records for the map's own layers (tools/bake/overture_layers.py), in local metres."""
import os, pickle, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, shapely
from opendata import shapes

KETTLE_VALLEY = (-119.535, 49.782, -119.495, 49.803)
LAWNS = {'Quilchena Park', 'Main Street Park', 'Winslow Park', 'Providence Park', 'Jewell Park', 'Curlew Park'}
LEGACY = 1720396800000                                # 8 July 2024, as the City's server writes it

CURLEW = [(-906, -10051), (-899, -10040), (-887, -10040), (-886, -10053), (-895, -10053), (-900, -10059), (-906, -10058)]     # round what stood in the playground of Curlew Park when it was surveyed
CELL = 1000 / 32                                       # the ground is drawn in squares of this many metres
def whole(g, away):
    """the part of a shape in squares of the ground that none of `away` crosses, a hand's breadth short of their edges: changing the ground
    in part of a square changes how the whole of it is folded, and a street there would go under"""
    a, b, c, d = g.bounds; i, j = np.meshgrid(np.arange(a // CELL, c // CELL + 1), np.arange(b // CELL, d // CELL + 1)); q = shapely.box(i.ravel() * CELL, j.ravel() * CELL, (i.ravel() + 1) * CELL, (j.ravel() + 1) * CELL)
    q = q[shapely.intersects(q, g) & ~shapely.intersects(q, away)]; return shapely.intersection(shapely.union_all(q), g).buffer(-.1)

def MORE(geo):
    from geo import to_local
    # Kettle Valley Legacy, the last 14 acres of the neighbourhood: graded in 2024, and still bare earth when last heard of (Castanet,
    # September 2026). The streets and houses planned there are in the City's records and are left out until they are built.
    # The site is the land that was rezoned for it.
    site = [g for g, p in shapes(geo, 'kettle_zoning', 'OpenData_Planning_and_other/MapServer/2', ['ZONINGCODE', 'DateAdopted'], KETTLE_VALLEY) if abs((p.get('DateAdopted') or 0) - LEGACY) < 864e5]
    if not site: raise RuntimeError('the zoning map no longer has the Legacy site of Kettle Valley: see bake/more.py')
    site = to_local(shapely.union_all([g if g.is_valid else g.buffer(0) for g in site])).buffer(1.5).buffer(-1.5)
    # The bare ground of a detailed neighbourhood is drawn as paving, and where a slope folds it comes through what lies on it. Under the
    # parks that the City mows it is lawn.
    streets = shapely.union_all([r[0] for r in pickle.load(open(os.path.join(geo, 'osm', 'layers.pkl'), 'rb'))['road'] if r[1] <= 6 and r[0].intersects(to_local(shapely.box(*KETTLE_VALLEY)))]).buffer(9)
    lawn = [whole(to_local(g if g.is_valid else g.buffer(0)).difference(site), streets) for g, p in shapes(geo, 'kettle_parks', 'OpenData_Planning_and_other/MapServer/14', ['LOCATIONDESC'], KETTLE_VALLEY) if p.get('LOCATIONDESC') in LAWNS]
    # crossings raised to the height of the pavement, painted across
    raised = [to_local(g) for g, p in shapes(geo, 'kettle_humps', 'OpenData_Transportation/MapServer/9', ['TYPE'], KETTLE_VALLEY) if p.get('TYPE') == 'Raised Crosswalk']
    import gyro      # a walkway in the park at Gyro Beach
    from measured import MEASURED      # the City's word on how high its buildings are, and which have a tower
    return {**MEASURED(geo), 'road': [(shapely.LineString(gyro.WALKWAY), 8, False, False, False, '0', '', '', '', '', '', '', 'footway', '', '')], 'area': [*((g, 'construction', '', '') for g in shapely.get_parts(site) if g.area > 400), (shapely.Polygon(CURLEW).buffer(2), 'playground', '', '')],
            'cover': [(q, 'grass') for g in lawn for q in shapely.get_parts(g) if q.area > 300], 'street': [(float(p.x), float(p.y), 'crossing', 'marked/zebra') for p in raised]}
