"""Car parks in Rutland that nobody has drawn on the map. Read by tools/bake/bake.py for the neighbourhoods in bake.json
"detail": LOTS(geo, roads, known) gives outlines in local metres. Two kinds of evidence, and nothing else counts:
a parking aisle of OpenStreetMap that lies in no mapped car park, and a service road across a lot the City zones for shops.
A row of stalls is put on either side of both. These outlines are our own judgment, not a survey: nobody publishes where the stalls
are. Where one is doubtful it is left out: a scrap beside a service road is a drive or a loading bay as likely as a car park."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely
from opendata import shapes

SHOPS = ('UC', 'C1', 'C2')
REACH = 8.7                                                  # half an aisle and a stall
def rutland():
    from geo import to_local
    f = next(f for f in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../areas.geojson'), encoding='utf8'))['features'] if f['properties']['name'] == 'Rutland')
    return to_local(shapely.geometry.shape(f['geometry']))

def rows(aisles, service, known, shops, parcels, paths=()):
    """outlines a stall deep on either side of the aisles, and of the service roads that cross the shops' land; on nobody's
    street or footpath, in no car park the map has, and no scraps"""
    if not aisles and not service: return []
    land = shapely.union_all(parcels).buffer(-.6); shop = shapely.union_all(shops)
    lines = list(aisles) + [g for g in shapely.get_parts([shapely.intersection(s, shop) for s in service]) if g.geom_type == 'LineString' and g.length > 14]
    got = shapely.union_all([g.buffer(REACH, cap_style='flat', join_style='mitre') for g in lines]) if lines else shapely.Polygon()
    got = got.intersection(land).difference(shapely.union_all(known).buffer(.5) if known else shapely.Polygon()).buffer(-1.5).buffer(1.5)
    if len(paths): got = got.difference(shapely.union_all([g.buffer(1.8) for g in paths]))
    sure = shapely.union_all(aisles) if aisles else shapely.Point()
    return [p for p in shapely.get_parts(got) if p.geom_type == 'Polygon' and p.area > (90 if p.intersects(sure) else 500)]

def LOTS(geo, roads, known):
    from geo import inv, to_local
    here = rutland(); w, s, e, n = here.buffer(100).bounds; box = tuple(float(v) for v in (*inv(w, s), *inv(e, n))); near = lambda g: here.intersects(g); P = 'OpenData_Planning_and_other/MapServer/'
    zones = [(to_local(g), p['ZONINGCODE'] or '') for g, p in shapes(geo, 'zoning', P + '2', ['ZONINGCODE'], box)]
    shops = [g for g, z in zones if z.startswith(SHOPS) and near(g)]
    r = [(g, t[8]) for g, *t in roads if t[0] == 6 and not t[2] and not t[3] and near(g)]                    # neither bridge nor tunnel
    aisles = [g for g, s in r if s == 'parking_aisle']; service = [g for g, s in r if not s]; tree = shapely.STRtree(aisles + service)
    parcels = [g for g in (to_local(g) for g, _ in shapes(geo, 'parcels', P + '3', ['OBJECTID'], box)) if near(g) and g.is_valid and len(tree.query(g, predicate='intersects'))]
    return rows(aisles, service, [g for g, _ in known if near(g)], shops, parcels, [g for g, *t in roads if t[0] == 8 and near(g)])
