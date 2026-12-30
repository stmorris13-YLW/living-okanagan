"""Which of Kelowna's vineyards are most likely orchards. OpenStreetMap has 593 fields of 0.3 to 12 ha there as vineyards, without a crop, more than there are; vines are kept lower
than 2.6 m, and most fruit trees are not. For each field, less EDGE metres at its rim, the share of the ground with plants over TALL metres in the federal laser survey of 2018 is
counted, and a field with LEAST of it or more goes into orchards.json, by a point in it. tools/bake/bake.py draws those as orchards. An estimate, which docs/FARMLAND-ASSESSMENT.md
checked on fields whose crop is known; it says nothing of what was replanted since, and the page tells no crop of a field.

  CITY=kelowna PYTHONPATH=tools/bake .geo/venv-world/bin/python cities/kelowna/bake/orchards.py        (writes orchards.json; run it again after a new release of the map's data; --check measures the fields whose crop is known as well)

  Fields: OpenStreetMap by Overture Maps (ODbL). Height of the plants: Natural Resources Canada, HRDEM Mosaic (Open Government Licence - Canada)."""
import concurrent.futures as cf, json, os, sys, numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
TALL, LEAST, EDGE, SIZE = 2.6, .10, 4.0, (.3, 12.0)
OUT = os.path.join(HERE, '../orchards.json')

def share(tall, seen):
    """how much of the ground that was surveyed has tall plants; None where most of it was not"""
    return None if seen.sum() < .5 * seen.size or not seen.any() else float((tall & seen).sum() / seen.sum())
def likely(fields):
    """[(x, y, share)] -> those that pass, from west to east"""
    return sorted((round(x, 6), round(y, 6)) for x, y, s in fields if s is not None and s >= LEAST)
def asked(tags):
    """is a field one whose crop nobody has said?"""
    return not any(tags.get(k) for k in ('crop', 'trees', 'produce'))

def measure(fields):
    """[(outline in lon/lat, hectares)] -> [(x, y, share of tall plants or None, hectares)], x and y a point in each"""
    import rasterio, terrain
    from rasterio.features import rasterize
    from rasterio.warp import transform_geom
    from rasterio.windows import Window, from_bounds
    def one(group):
        out = []
        with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rasterio.open('/vsicurl/' + terrain.SOURCE % 'dtm') as lo, rasterio.open('/vsicurl/' + terrain.SOURCE % 'dsm') as hi:
            for g, a in group:
                q = shapely.geometry.shape(transform_geom('EPSG:4326', lo.crs, shapely.geometry.mapping(g))).buffer(-EDGE); p = g.representative_point(); s = None
                if not q.is_empty:
                    w = from_bounds(*q.bounds, lo.transform); w = Window(int(w.col_off), int(w.row_off), int(w.width) + 1, int(w.height) + 1); z = [d.read(1, window=w, masked=True).filled(np.nan) for d in (lo, hi)]
                    h = (z[1] - z[0])[rasterize([(q, 1)], out_shape=z[0].shape, transform=lo.window_transform(w), dtype='u1').astype(bool)]; s = share(h > TALL, np.isfinite(h)) if h.size else None
                out.append((p.x, p.y, s, a))
        return out
    f = sorted(fields, key=lambda t: t[0].centroid.y)
    with cf.ThreadPoolExecutor(8) as ex: return [v for l in ex.map(one, [f[k:k + 20] for k in range(0, len(f), 20)]) for v in l]

def main(check=False):
    from geo import to_local
    from overture_layers import fetch, release
    rel = release(); (_, use), (_, town) = cf.ThreadPoolExecutor(2).map(lambda a: fetch(*a, rel), [('base', 'land_use'), ('divisions', 'division_area')])
    city = shapely.union_all([shapely.from_wkb(bytes(r['geometry'])) for r in town if (r.get('names') or {}).get('primary') == 'Kelowna' and r['subtype'] == 'locality' and r['class'] == 'land']); assert not city.is_empty, 'no border of Kelowna'
    kinds = {}
    for r in use:
        if r['class'] not in ('vineyard', 'orchard'): continue
        g = shapely.make_valid(shapely.from_wkb(bytes(r['geometry']))); a = to_local(g).area / 1e4; t = dict(r.get('source_tags') or [])
        if g.geom_type in ('Polygon', 'MultiPolygon') and SIZE[0] <= a <= SIZE[1]: kinds.setdefault(('Kelowna' if city.contains(g.representative_point()) else 'elsewhere', r['class'], 'no crop said' if asked(t) else 'grapes' if 'grape' in t.get('crop', '') else 'another'), []).append((g, a))
    ours = ('Kelowna', 'vineyard', 'no crop said')
    for k in sorted(kinds) if check else [ours]:
        F = measure(kinds[k]); yes = [f for f in F if f[2] is not None and f[2] >= LEAST]
        print(rel, *k, '|', len(F), 'fields,', round(sum(f[3] for f in F)), 'ha |', len(yes), 'with tall plants,', round(sum(f[3] for f in yes)), 'ha,', f'{len(yes) / len(F):.0%} |', sum(f[2] is None for f in F), 'not surveyed', flush=True)
        if k == ours: json.dump({'what': f'Fields mapped as vineyards in Kelowna that are most likely orchards: plants over {TALL} m on a tenth of the ground or more in the laser survey of 2018. A point in each. Estimated: made by bake/orchards.py', 'release': rel, 'of': len(F), 'at': likely([f[:3] for f in F])}, open(OUT, 'w', encoding='utf8'), separators=(',', ':'))
if __name__ == '__main__': main('--check' in sys.argv)
