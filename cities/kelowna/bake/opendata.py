"""The City of Kelowna's open data, a map layer at a time, kept in .geo/kelowna/misc so it is fetched once."""
import concurrent.futures as cf, json, os, urllib.request
BASE = 'https://geoportal.kelowna.ca/arcgis/rest/services/ArcGISOnline'
PAGE = 2000

def get(layer, query):
    d = json.load(urllib.request.urlopen(f'{BASE}/{layer}/query?where=1%3D1&{query}', timeout=90))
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
