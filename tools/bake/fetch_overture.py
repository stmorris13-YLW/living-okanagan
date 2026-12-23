"""Clip the newest Overture Maps release (buildings, water) to the city's bounds.

The window comes from geo.py, the same frame the bake uses, and the result is checked against it: a clip
that misses the frame once produced a bake with no buildings and no error."""
import sys, re, urllib.request, duckdb
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from geo import S, W, N, E
out = sys.argv[1]
x = urllib.request.urlopen('https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/', timeout=60).read().decode()
rel = sorted(re.findall(r'<Prefix>release/([0-9][^/]+)/</Prefix>', x))[-1]
print('overture release', rel, flush=True)
c = duckdb.connect()
bb = f'bbox.xmin<{E + 0.01} and bbox.xmax>{W - 0.01} and bbox.ymin<{N + 0.01} and bbox.ymax>{S - 0.01}'
p = f's3://overturemaps-us-west-2/release/{rel}'
def with_duckdb():
    c.execute("install spatial;load spatial;install httpfs;load httpfs;set s3_region='us-west-2'")
    c.execute(f"copy (select id,height,num_floors,min_height,roof_shape,roof_height,ST_AsWKB(geometry) wkb,names.primary as name,subtype,class,has_parts,sources[1].dataset as ds from read_parquet('{p}/theme=buildings/type=building/*') where {bb}) to '{out}/building.parquet' (format parquet)")
    c.execute(f"copy (select id,subtype,class,names.primary as name,is_salt,ST_AsWKB(geometry) wkb from read_parquet('{p}/theme=base/type=water/*') where {bb} and ST_GeometryType(geometry) in ('POLYGON','MULTIPOLYGON')) to '{out}/water.parquet' (format parquet)")
def with_arrow():
    """the same two files without DuckDB's extensions, for a machine that cannot reach extensions.duckdb.org"""
    import pyarrow as pa, pyarrow.parquet as pq, shapely
    from overture_layers import fetch
    inside = lambda r: r['bbox']['xmin'] < E + .01 and r['bbox']['xmax'] > W - .01 and r['bbox']['ymin'] < N + .01 and r['bbox']['ymax'] > S - .01
    nm = lambda r: (r.get('names') or {}).get('primary')
    B = [dict({k: r[k] for k in ('id', 'height', 'num_floors', 'min_height', 'roof_shape', 'roof_height')}, wkb=bytes(r['geometry']), name=nm(r), subtype=r['subtype'], **{'class': r['class']}, has_parts=r['has_parts'], ds=((r['sources'] or [{}])[0] or {}).get('dataset')) for r in fetch('buildings', 'building', rel)[1] if inside(r)]
    A = [dict(id=r['id'], subtype=r['subtype'], **{'class': r['class']}, name=nm(r), is_salt=r['is_salt'], wkb=bytes(r['geometry'])) for r in fetch('base', 'water', rel)[1] if inside(r) and shapely.from_wkb(bytes(r['geometry'])).geom_type in ('Polygon', 'MultiPolygon')]
    pq.write_table(pa.Table.from_pylist(B), out + '/building.parquet'); pq.write_table(pa.Table.from_pylist(A), out + '/water.parquet')
try: with_duckdb()
except duckdb.Error as e: print('DuckDB could not fetch it (' + str(e).split('\n')[0][:120] + '); reading it with Arrow instead', flush=True); with_arrow()
print('overture clipped ok', flush=True)

# Verify the clip actually covers the frame. A window mismatch here is silent downstream: the buildings
# land tens of km outside the tile grid, every tile finds none, and the bake still "succeeds".
import shapely
lo, slo, hi, shi = shapely.total_bounds(shapely.from_wkb([bytes(r[0]) for r in c.execute(f"select wkb from '{out}/building.parquet'").fetchall()]))
print(f'clip extent lon {lo:.3f}..{hi:.3f} lat {slo:.3f}..{shi:.3f}; frame {W}..{E} {S}..{N}', flush=True)
n = c.execute(f"select count(*) from '{out}/building.parquet'").fetchone()[0]
assert n > 300, f'overture clip has only {n} buildings'
# Every clipped building must fall inside the frame. A clip of some other place fails here: its
# buildings sit outside and the bake would silently draw nothing.
assert lo >= W - 0.02 and hi <= E + 0.02 and slo >= S - 0.02 and shi <= N + 0.02, \
    f'clip is not inside the bake frame: clip {lo:.3f}..{hi:.3f} / {slo:.3f}..{shi:.3f} vs frame {W}..{E} / {S}..{N}'
print(f'{n} buildings inside the frame', flush=True)
