"""The map's layers from Overture Maps alone, for a place whose OpenStreetMap extract is too big or out of reach
(bake.json "osm": "overture"). Overture builds its roads, land use, water, piers and trees from OpenStreetMap and keeps
the original tags on most of them, so this writes the same layers.pkl as osm_extract.py. It downloads only the city's
bounds (some tens of MB) from Overture's public bucket.

What it lacks against an extract: lane counts, lit streets, and amenities mapped as points."""
import sys, os, re, pickle, collections, urllib.request, concurrent.futures as cf, shapely, shapely.ops
sys.path.insert(0, __file__.rsplit('/', 1)[0])

# the kind of place a point is, for labels and search: Overture's basic category -> OpenStreetMap's tag
PLACES = {'museum': ('tourism', 'museum'), 'art_gallery': ('tourism', 'gallery'), 'winery': ('tourism', 'attraction'), 'hospital': ('amenity', 'hospital'),
          'library': ('amenity', 'library'), 'college_university': ('amenity', 'university'), 'stadium_arena': ('leisure', 'stadium'), 'movie_theater': ('amenity', 'cinema'),
          'performing_arts_venue': ('amenity', 'theatre'), 'theatre_venue': ('amenity', 'theatre'), 'farmers_market': ('amenity', 'marketplace'), 'marina': ('leisure', 'marina')}
CONFIDENT = 0.95   # places come from business listings; below this many are closed or misplaced
NOT_WATER = {'swimming_pool', 'wastewater', 'fountain', 'reflecting_pool', 'hot_tub'}
HOODS = {'neighborhood': 'neighbourhood', 'macrohood': 'suburb', 'microhood': 'neighbourhood'}

# ski runs and lifts, for a place with a mountain
PISTES = {'downhill', 'nordic', 'snow_park', 'sleigh'}
LIFTS = {'gondola', 'cable_car', 'chair_lift', 'mixed_lift', 't-bar', 'j-bar', 'drag_lift', 'platter', 'rope_tow', 'magic_carpet'}
# what grows where nobody has mapped it: satellite land cover (ESA WorldCover, by way of Overture) -> the bake's own words
COVER = {'forest': 'wood', 'shrub': 'scrub', 'grass': 'grass', 'crop': 'grass', 'moss': 'scrub', 'barren': 'rock', 'wetland': 'wetland'}

def spans(rules, key):
    """[(from, to, value)] of a list of Overture rules, whose `between` is a stretch of the segment or None for all of it"""
    return [(*(r.get('between') or (0.0, 1.0)), r[key]) for r in rules or []]

def split(row):
    """A segment cut where it goes on or off a bridge, into a tunnel, or to another level: [(from, to, flags, level)]"""
    fl, lv = spans(row.get('road_flags') or row.get('rail_flags'), 'values'), spans(row.get('level_rules'), 'value')
    fl = [s for s in fl]; cuts = sorted({0.0, 1.0, *(v for s in fl + lv for v in s[:2])}); out = []
    for a, b in zip(cuts, cuts[1:]):
        if b - a < 1e-6: continue
        m = (a + b) / 2; flags = {f for x, y, v in fl if x <= m <= y for f in v}; level = next((v for x, y, v in lv if x <= m <= y), 0)
        if out and out[-1][2] == flags and out[-1][3] == level: out[-1] = (out[-1][0], b, flags, level)
        else: out.append((a, b, flags, level))
    return out

def oneway(row):
    """'yes' where driving against the line is not allowed, '-1' where driving along it is not"""
    for r in row.get('access_restrictions') or []:
        w = r.get('when') or {}
        if r.get('access_type') == 'denied' and w.get('heading') and not (w.get('mode') or w.get('during') or w.get('vehicle') or w.get('using') or w.get('recognized')): return 'yes' if w['heading'] == 'backward' else '-1'
    return ''

# what stands along a street, for the neighbourhoods drawn in detail (detail.py): Overture's class -> the bake's word
COURT = {'beachvolleyball': 'beach', 'basketball': 'plaza', 'skateboard': 'plaza'}   # what is underfoot where a game is not played on grass
STREET = {'crossing': 'crossing', 'traffic_signals': 'signal', 'stop': 'stop', 'bench': 'bench', 'bus_stop': 'shelter', 'picnic_table': 'table', 'information': 'board'}
GROUNDS = {'dog_park', 'allotments'}   # ground with something built on it besides a game: a fence, garden beds
def surface(row):
    """what most of a road or path is made of, or ''"""
    w = collections.Counter()
    for a, b, v in spans(row.get('road_surface'), 'value'): w[v or ''] += b - a
    return w.most_common(1)[0][0] if w else ''

def name(row): return (row.get('names') or {}).get('primary') or ''

def release():
    """the newest Overture release"""
    x = urllib.request.urlopen('https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/', timeout=60).read().decode()
    return sorted(re.findall(r'<Prefix>release/([0-9][^/]+)/</Prefix>', x))[-1]

def fetch(theme, typ, rel):
    """(type, its rows within the city's bounds)"""
    import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as fs
    from geo import S, W, N, E
    p, f = .015, lambda k: pc.field('bbox', k)
    s3 = fs.S3FileSystem(anonymous=True, region='us-west-2', **({'tls_ca_file_path': os.environ['AWS_CA_BUNDLE']} if os.environ.get('AWS_CA_BUNDLE') else {}))
    t = ds.dataset(f'overturemaps-us-west-2/release/{rel}/theme={theme}/type={typ}/', filesystem=s3, format='parquet').to_table(
        filter=(f('xmin') < E + p) & (f('xmax') > W - p) & (f('ymin') < N + p) & (f('ymax') > S - p))
    return typ, t.to_pylist()

def layers(R):
    """the rows of each Overture type -> the layers of osm_extract.py, in local metres"""
    from geo import to_local
    from osm_tags import ROAD, AREA, GOLF, POI
    L = {k: [] for k in ('road', 'rail', 'area', 'water', 'waterway', 'pier', 'tree', 'lamp', 'place', 'poi', 'runway', 'barrier', 'named_building', 'osm_building', 'part', 'cover', 'piste', 'lift', 'pylon', 'surface', 'street', 'lot', 'court', 'golf')}
    geo = lambda r: to_local(shapely.from_wkb(bytes(r['geometry'])))
    sound = lambda g: g if g.is_valid else g.buffer(0)
    for r in R['segment']:
        c, sub = r['class'], r.get('subclass') or ''
        if r['subtype'] not in ('road', 'rail') or (r['subtype'] == 'road' and c not in ROAD): continue
        g, ow, nm = geo(r), oneway(r), name(r)
        for a, b, flags, level in split(r):
            if flags & {'is_abandoned', 'is_under_construction'}: continue
            q = g if b - a > 1 - 1e-6 else shapely.ops.substring(g, a, b, normalized=True)
            if q.geom_type != 'LineString' or q.length < .5: continue
            br, tn = 'is_bridge' in flags, 'is_tunnel' in flags
            if r['subtype'] == 'rail':
                if c in ('standard_gauge', 'subway', 'light_rail', 'tram', 'narrow_gauge'): L['rail'].append((q, 'rail' if c == 'standard_gauge' else c, br, tn, str(level), nm, '', ''))
                continue
            link = sub == 'link' or 'is_link' in flags
            L['road'].append((q, ROAD[c], link, br, tn, str(level), nm, '', ow, sub if sub in ('driveway', 'parking_aisle', 'alley', 'crosswalk', 'sidewalk') else '', '', '', c, '', '')); L['surface'].append(surface(r))
    for typ in ('land_use', 'land', 'infrastructure'):
        for r in R[typ]:
            t = dict(r.get('source_tags') or []); c = r['class']; g = geo(r); nm = name(r); poly = g.geom_type in ('Polygon', 'MultiPolygon')
            if c == 'tree': L['tree'].append((g.x, g.y, t.get('leaf_type', ''), t.get('height', ''))) if g.geom_type == 'Point' else None; continue
            if c == 'street_lamp': L['lamp'].append((g.x, g.y)) if g.geom_type == 'Point' else None; continue
            if c in STREET and g.geom_type == 'Point' and not (c == 'bus_stop' and t.get('shelter') != 'yes') and not (c == 'information' and t.get('information') in ('office', 'visitor_centre')): L['street'].append((g.x, g.y, STREET[c], '/'.join((t.get('crossing', ''), t.get('crossing:markings', '')))))
            if c == 'parking' and poly: L['lot'].append((sound(g), t.get('parking', '')))
            if c in ('runway', 'taxiway'):
                if g.geom_type == 'LineString': L['runway'].append((g, c, t.get('ref', ''), t.get('width', '')))
                continue
            if c in ('pier', 'breakwater', 'quay', 'groyne'):
                if g.geom_type == 'LineString': g = g.buffer(1.2, cap_style='flat')          # a dock drawn as a line, at a dock's width
                if g.geom_type in ('Polygon', 'MultiPolygon'): L['pier'].append((sound(g), c, t.get('floating', '')))
                continue
            cls = next((v for (k, w), v in AREA.items() if t.get(k) == w), None)
            if typ == 'land_use' and c in ('vineyard', 'orchard'): cls = c
            if r['subtype'] == 'golf' and c in GOLF: cls = GOLF[c]
            if poly and (c in GOLF or c == 'golf_course'): L['golf'].append((sound(g), c, nm, t.get('ref', ''), t.get('par', '')))
            if r['subtype'] == 'winter_sports':
                if c in PISTES: L['piste'].append((sound(g) if poly else g, c, nm or t.get('piste:name', ''), t.get('piste:difficulty', ''), t.get('gladed') == 'yes', t.get('lit') == 'yes'))
                continue
            if r['subtype'] == 'aerialway':
                if c == 'pylon': L['pylon'].append((g.x, g.y)) if g.geom_type == 'Point' else None
                elif g.geom_type == 'LineString' and c in LIFTS: L['lift'].append((g, c, nm, t.get('aerialway:occupancy', ''), t.get('aerialway:duration', ''), t.get('aerialway:capacity', '')))
                continue
            if poly and c == 'pitch' and t.get('sport'): L['court'].append((sound(g), t['sport']))
            if poly and c in GROUNDS: L['court'].append((sound(g), c))
            if poly and cls: L['area'].append((sound(g), COURT.get(t.get('sport'), cls) if c == 'pitch' else cls, nm, t.get('sport') or ('shingle' if t.get('natural') == 'shingle' else '')))
            k = next((k for k, vs in POI.items() if t.get(k) in vs), None)
            if nm and k: p = g if g.geom_type == 'Point' else g.representative_point(); L['poi'].append((p.x, p.y, k, t[k], nm, r.get('wikidata') or '', g.area if poly else 0.0, r['id']))
    for r in R.get('land_cover', []):
        if COVER.get(r['subtype']) and ((r.get('cartography') or {}).get('min_zoom') or 0) >= 8: L['cover'].append((sound(geo(r)), COVER[r['subtype']]))   # the finer of its two drawings
    for r in R['water']:
        g = geo(r)
        if g.geom_type in ('Polygon', 'MultiPolygon') and r['class'] == 'swimming_pool': L['area'].append((sound(g), 'pool', '', '')); continue
        if g.geom_type == 'LineString' and r['subtype'] in ('stream', 'canal'): t = dict(r.get('source_tags') or []); L['waterway'].append((g, r['class'], name(r), t.get('tunnel') not in (None, 'no'), t.get('width', ''))); continue
        if g.geom_type not in ('Polygon', 'MultiPolygon') or r['subtype'] in ('ocean', 'physical', 'human_made') or r['class'] in NOT_WATER or r.get('is_intermittent'): continue
        L['water'].append((sound(g), r['class'] or '', name(r), 'yes' if r.get('is_salt') else '', ''))
    for r in R['division']:
        k = HOODS.get(r['subtype']) or (r['class'] if r['subtype'] == 'locality' else None) or ('locality' if r['subtype'] == 'locality' else None)
        if k and name(r): g = geo(r); L['place'].append((g.x, g.y, k, name(r), str(r.get('population') or '')))
    have = {n.lower() for *_, n, _, _, _ in L['poi']}
    for r in sorted(R['place'], key=lambda r: -(r.get('confidence') or 0)):
        k = PLACES.get(r.get('basic_category')); n = name(r)
        if not k or not n or n.lower() in have or (r.get('confidence') or 0) < CONFIDENT or r.get('operating_status') not in (None, 'open'): continue
        have.add(n.lower()); g = geo(r); L['poi'].append((g.x, g.y, *k, n, '', 0.0, r['id']))
    for r in R['building_part']:
        g = geo(r); t = {'building:part': 'yes'}
        for a, b in (('height', 'height'), ('min_height', 'min_height'), ('num_floors', 'building:levels'), ('min_floor', 'building:min_level'), ('roof_shape', 'roof:shape'), ('roof_height', 'roof:height'), ('facade_color', 'building:colour'), ('facade_material', 'building:material')):
            if r.get(a) is not None: t[b] = str(r[a])
        if g.geom_type in ('Polygon', 'MultiPolygon') and not r.get('is_underground'): L['part'].append((sound(g), t))
    return L

if __name__ == '__main__':
    rel = release(); print('overture release', rel, flush=True)
    with cf.ThreadPoolExecutor(6) as ex:
        R = dict(ex.map(lambda a: fetch(*a, rel), [('transportation', 'segment'), ('base', 'land_use'), ('base', 'land'), ('base', 'infrastructure'), ('base', 'land_cover'), ('base', 'water'), ('buildings', 'building_part'), ('divisions', 'division'), ('places', 'place')]))
    L = layers(R); print({k: len(v) for k, v in L.items() if v}, flush=True)
    assert len(L['road']) > 50, 'Overture has hardly any roads here: check the bounds'
    pickle.dump(L, open(sys.argv[1], 'wb'), protocol=5)
