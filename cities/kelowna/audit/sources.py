"""What the coverage audit compares the map with, fetched once and kept in .geo/<city>/audit. Nothing here is drawn.
The shares and distances worked out from it are told in words on the page (known.py), but for those of the road atlas.

  Overture Maps               the same release the bake read, with what the bake throws away: where each building's height came from
  HRDEM Mosaic                Natural Resources Canada: the ground and the tops of things by laser, read by the window (Open Government Licence - Canada)
  Digital Road Atlas          Province of British Columbia: every road, to compare the drawn streets with. "Access Only": it may be looked at and not copied, so nothing of it goes on the page
  Freshwater Atlas            the Province: lakes, and streams of the fourth order and up (Open Government Licence - British Columbia)
  Municipal boundaries        the Province: which town an area is in (the same licence)
  Reserves                    the Province's copy of the federal list: the land that is left out of every figure
"""
import concurrent.futures as cf, json, os, pickle, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../tools/bake'))
import geo
if geo.CITY_ID == 'boston': raise SystemExit('put CITY=kelowna in front: the frame would be another city\'s')
RELEASE = '2026-12-16.0'     # of Overture: the newest when the map was baked. Overture withdraws a release after some weeks
G = os.path.join(geo.ROOT, '.geo', geo.CITY_ID); A = os.path.join(G, 'audit')
WFS = 'https://openmaps.gov.bc.ca/geo/pub/ows?'
BOX = f"BBOX(GEOMETRY,{geo.W},{geo.S},{geo.E},{geo.N},'EPSG:4326')"
LAYERS = {'roads': ('WHSE_BASEMAPPING.DRA_DGTL_ROAD_ATLAS_MPAR_SP', BOX, ['ROAD_NAME_FULL', 'ROAD_CLASS', 'ROAD_SURFACE', 'FEATURE_TYPE']),
          'lakes': ('WHSE_BASEMAPPING.FWA_LAKES_POLY', 'AREA_HA>=1 AND ' + BOX, ['GNIS_NAME_1', 'AREA_HA']),
          'streams': ('WHSE_BASEMAPPING.FWA_STREAM_NETWORKS_SP', 'STREAM_ORDER>=4 AND ' + BOX, ['GNIS_NAME', 'STREAM_ORDER', 'EDGE_TYPE'])}
LAYERS['towns'] = ('WHSE_LEGAL_ADMIN_BOUNDARIES.ABMS_MUNICIPALITIES_SP', BOX.replace('GEOMETRY', 'SHAPE'), ['ADMIN_AREA_NAME'])
LAYERS['reserves'] = ('WHSE_ADMIN_BOUNDARIES.CLAB_INDIAN_RESERVES', BOX, ['ENGLISH_NAME'])      # only to leave that land out: nothing of it is measured
PAGE = 5000

def kept(name, make):
    p = os.path.join(A, name + '.pkl')
    if not os.path.exists(p):
        os.makedirs(A, exist_ok=True); t = time.time(); v = make(); pickle.dump(v, open(p + '.part', 'wb'), protocol=5); os.replace(p + '.part', p); print(f'  {name}: {len(v)} in {time.time() - t:.0f} s', flush=True)
    return pickle.load(open(p, 'rb'))

def province(key):
    """[(geometry in local metres, properties)]"""
    import shapely.geometry
    layer, where, fields = LAYERS[key]
    def ask(**k):
        q = dict(service='WFS', version='2.0.0', request='GetFeature', typeNames='pub:' + layer, srsName='EPSG:4326', outputFormat='application/json', CQL_FILTER=where, **k)
        for go in range(3):
            try: return json.load(urllib.request.urlopen(WFS + urllib.parse.urlencode(q), timeout=120))
            except Exception:
                if go == 2: raise
    n = ask(count=1)['numberMatched']; pages = range(0, n, PAGE)
    with cf.ThreadPoolExecutor(4) as ex: got = [f for p in ex.map(lambda i: ask(count=PAGE, **(dict(startIndex=i, sortBy='OBJECTID') if n > PAGE else {}), propertyName=','.join(fields + ['SHAPE' if key == 'towns' else 'GEOMETRY']))['features'], pages) for f in p]
    if len(got) != n: raise SystemExit(f'{layer}: {len(got)} of {n}')
    return [(geo.to_local(shapely.geometry.shape(f['geometry'])), f['properties']) for f in got if f['geometry']]

def overture_buildings():
    """{id: {property or '': dataset}}: which dataset each property of a building came from"""
    from overture_layers import fetch
    return {r['id']: {(s.get('property') or '').strip('/').replace('properties/', ''): s.get('dataset') for s in r['sources'] or []} for r in fetch('buildings', 'building', RELEASE)[1]}

def overture_places():
    """[(x, n, name, basic category, confidence)] of what Overture believes is open"""
    import shapely
    from overture_layers import fetch, name
    out = []
    for r in fetch('places', 'place', RELEASE)[1]:
        if name(r) and r.get('operating_status') in (None, 'open'): g = geo.to_local(shapely.from_wkb(bytes(r['geometry']))); out.append((g.x, g.y, name(r), r.get('basic_category') or '', r.get('confidence') or 0.0))
    return out

def everything():
    import shapely.geometry, pyarrow.dataset, pyarrow.fs     # here, not in the threads: two of them importing one module at once trip over each other
    jobs = {**{k: (lambda k=k: province(k)) for k in LAYERS}, 'height_sources': overture_buildings, 'places': overture_places}
    with cf.ThreadPoolExecutor(5) as ex: return dict(zip(jobs, ex.map(lambda k: kept(k, jobs[k]), jobs)))

if __name__ == '__main__': print({k: len(v) for k, v in everything().items()})
