"""The City of Kelowna's open data, a map layer at a time, kept in .geo/kelowna/misc so it is fetched once."""
import concurrent.futures as cf, json, os, urllib.parse, urllib.request, zlib
BASE = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline'
PAGE = 2000

def get(layer, query, where='1=1'):
    d = json.load(urllib.request.urlopen(f'{BASE}/{layer}/query?where={urllib.parse.quote(where)}&{query}', timeout=90))
    if 'error' in d: raise RuntimeError(f"{layer}: {d['error']}")
    return d

def layer(geo, name, layer, fields):
    """[(lon, lat, properties)] of every point in a layer"""
    path = os.path.join(geo, 'misc', name + '.json')
    if not os.path.exists(path):
        n = get(layer, 'returnCountOnly=true&f=json')['count']
        ask = lambda at: get(layer, f"outFields={','.join(fields)}&outSR=4326&orderByFields=OBJECTID&resultOffset={at}&resultRecordCount={PAGE}&f=geojson")['features']
        with cf.ThreadPoolExecutor(4) as ex: got = [f for page in ex.map(ask, range(0, n, PAGE)) for f in page]
        if len(got) != n: raise RuntimeError(f'{layer}: {len(got)} of {n} records')
        out = [[*(f['geometry'] or {}).get('coordinates', [None, None])[:2], f['properties']] for f in got]
        os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(out, open(path + '.part', 'w')); os.replace(path + '.part', path)
    return [(x, y, p) for x, y, p in json.load(open(path)) if x is not None]

def shapes(geo, name, layer, fields, within, where='1=1', step=200, slack=0.0):
    """[(shapely geometry in lon/lat, properties)] of every line or polygon of a layer that meets a box (west, south, east, north).
    The server gives no more than 2,000 at a time and no order to trust, so they are asked for by their numbers, each once: in the
    licences a number is a lot's, and brings all of the licences there. `slack` (degrees) lets it leave out
    corners that lie that close to the line without them: the contours have one every few centimetres."""
    import shapely.geometry
    at = [round(v, 6) for v in within]; path = os.path.join(geo, 'misc', f'{name}_{zlib.crc32((repr(at) + ('' if where == '1=1' else where)).encode()):08x}.json')
    if not os.path.exists(path):
        box = f"geometry={','.join(map(str, at))}&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects"
        ids = get(layer, box + '&returnIdsOnly=true&f=json', where).get('objectIds') or []; each = sorted(set(ids))
        def ask(i):
            q = urllib.parse.urlencode(dict(objectIds=','.join(map(str, each[i:i + step])), outFields=','.join(fields), outSR=4326, f='geojson', **(dict(maxAllowableOffset=slack, geometryPrecision=6) if slack else dict(geometryPrecision=7)))).encode()
            d = json.load(urllib.request.urlopen(urllib.request.Request(f'{BASE}/{layer}/query', data=q), timeout=90))
            if 'error' in d: raise RuntimeError(f"{layer}: {d['error']}")
            return d['features']
        with cf.ThreadPoolExecutor(4) as ex: got = [f for page in ex.map(ask, range(0, len(each), step)) for f in page]
        if len(got) != len(ids): raise RuntimeError(f'{layer}: {len(got)} of {len(ids)} records')
        os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(dict(layer=layer, within=at, features=[[f['geometry'], f['properties']] for f in got]), open(path + '.part', 'w')); os.replace(path + '.part', path)
    return [(shapely.geometry.shape(g), p) for g, p in json.load(open(path))['features'] if g]
