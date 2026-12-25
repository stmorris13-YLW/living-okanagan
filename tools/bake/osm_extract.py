"""OSM PBF -> pickled layers in local metres for the city."""
import sys, pickle, osmium, shapely, numpy as np, time
from shapely import wkb
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from geo import *
pbf, out = sys.argv[1], sys.argv[2]
fab = osmium.geom.WKBFactory()
PAD = 0.015
L = {k: [] for k in ('road', 'rail', 'area', 'water', 'waterway', 'pier', 'tree', 'lamp', 'place', 'poi', 'runway', 'barrier', 'named_building', 'osm_building', 'part', 'golf')}
from osm_tags import ROAD, AREA, GOLF, POI
def inb(lon, lat): return W - PAD < lon < E + PAD and S - PAD < lat < N + PAD
t0 = time.time(); n = 0
fp = osmium.FileProcessor(pbf).with_locations().with_areas()
for o in fp:
    n += 1
    if n % 5000000 == 0: print(n, round(time.time() - t0), {k: len(v) for k, v in L.items()}, flush=True)
    t = o.tags
    if not t: continue
    if o.is_node():
        if not inb(o.location.lon, o.location.lat): continue
        x, y = fwd(o.location.lon, o.location.lat); x, y = float(x), float(y)
        if t.get('natural') == 'tree': L['tree'].append((x, y, t.get('leaf_type', ''), t.get('height', '')))
        if t.get('highway') == 'street_lamp': L['lamp'].append((x, y))
        if 'place' in t and 'name' in t: L['place'].append((x, y, t['place'], t['name'], t.get('population', '')))
        if 'name' in t:
            for k, vs in POI.items():
                if t.get(k) in vs: L['poi'].append((x, y, k, t[k], t['name'], t.get('wikidata', ''), 0.0, 'n%d' % o.id)); break
        if t.get('man_made') == 'lighthouse' and 'name' not in t: L['poi'].append((x, y, 'man_made', 'lighthouse', 'Lighthouse', '', 0.0, 'n%d' % o.id))
        continue
    if o.is_way():
        hw, rw, ww = t.get('highway'), t.get('railway'), t.get('waterway')
        ae, mm = t.get('aeroway'), t.get('man_made')
        if not (hw or rw or ww or ae or mm == 'breakwater' or t.get('barrier') in ('city_wall', 'wall')): continue
        if o.is_closed() and (t.get('area') == 'yes'): continue
        try: g = wkb.loads(fab.create_linestring(o), hex=True)
        except Exception: continue
        c = shapely.get_coordinates(g)
        if not (inb(*c[0]) or inb(*c[-1])): continue
        g = to_local(g)
        br = t.get('bridge') not in (None, 'no'); tn = t.get('tunnel') not in (None, 'no') ; ly = t.get('layer', '0')
        if hw in ROAD:
            L['road'].append((g, ROAD[hw], hw.endswith('_link'), br, tn, ly, t.get('name', ''), t.get('lanes', ''), t.get('oneway', ''), t.get('service', ''), t.get('ref', ''), t.get('sidewalk', ''), hw, t.get('maxspeed', ''), t.get('lit', '')))
        elif rw in ('rail', 'subway', 'light_rail', 'tram', 'narrow_gauge'):
            L['rail'].append((g, rw, br, tn, ly, t.get('name', ''), t.get('service', ''), t.get('usage', '')))
        elif ww in ('river', 'stream', 'canal'): L['waterway'].append((g, ww, t.get('name', ''), tn, t.get('width', '')))
        elif ae in ('runway', 'taxiway'): L['runway'].append((g, ae, t.get('ref', ''), t.get('width', '')))
        elif t.get('barrier') or mm: L['barrier'].append((g, t.get('barrier') or mm))
        continue
    if o.is_area():
        nat, mm, lu, b = t.get('natural'), t.get('man_made'), t.get('landuse'), t.get('building')
        want = nat == 'water' or t.get('waterway') in ('riverbank', 'dock') or lu in ('reservoir', 'basin') or mm in ('pier', 'breakwater', 'quay', 'groyne') or bool(b) or 'building:part' in t
        cls = None
        for (k, v), c in AREA.items():
            if t.get(k) == v: cls = c; break
        part = t.get('golf', '')
        if part in GOLF: cls = GOLF[part]
        if t.get('highway') in ('pedestrian', 'footway') and t.get('area') != 'yes' and o.from_way(): cls = None if cls == 'plaza' else cls
        poi = None
        if 'name' in t:
            for k, vs in POI.items():
                if t.get(k) in vs: poi = (k, t[k]); break
        if not (want or cls or poi): continue
        try: g = wkb.loads(fab.create_multipolygon(o), hex=True)
        except Exception: continue
        c = g.bounds
        if c[2] < W - PAD or c[0] > E + PAD or c[3] < S - PAD or c[1] > N + PAD: continue
        g = to_local(g)
        if not g.is_valid: g = g.buffer(0)
        if g.is_empty: continue
        if nat == 'water' or t.get('waterway') in ('riverbank', 'dock') or lu in ('reservoir', 'basin'):
            if t.get('intermittent') != 'yes': L['water'].append((g, t.get('water', ''), t.get('name', ''), t.get('salt', ''), t.get('tidal', '')))
        elif mm in ('pier', 'breakwater', 'quay', 'groyne'): L['pier'].append((g, mm, t.get('floating', '')))
        elif cls: L['area'].append((g, cls, t.get('name', ''), t.get('sport', '')))
        if part in GOLF or t.get('leisure') == 'golf_course': L['golf'].append((g, part if part in GOLF else 'golf_course', t.get('name', ''), t.get('ref', ''), t.get('par', '')))
        if 'building:part' in t: L['part'].append((g, dict((x.k, x.v) for x in t)))
        elif b:
            nm = t.get('name', '')
            ht = t.get('height', '')
            lv = t.get('building:levels', '')
            rs = t.get('roof:shape', '')
            if nm: L['named_building'].append((g, nm, b, ht, t.get('wikidata', '')))
            L['osm_building'].append((g, b, nm, ht, lv, rs))
        if poi:
            r = g.representative_point(); L['poi'].append((r.x, r.y, poi[0], poi[1], t['name'], t.get('wikidata', ''), g.area, 'a%d' % o.id))
print({k: len(v) for k, v in L.items()}, round(time.time() - t0), flush=True)
pickle.dump(L, open(out, 'wb'), protocol=5)
