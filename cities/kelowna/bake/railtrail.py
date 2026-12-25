"""The line of the Okanagan Rail Trail, for its tour: static/city/tours/okanagan-rail-trail.json. Run by hand, after a bake has
fetched the map's layers, and again when the missing piece opens:
  CITY=kelowna PYTHONPATH=tools/bake .geo/venv-world/bin/python cities/kelowna/bake/railtrail.py
The trail is OpenStreetMap's, by way of Overture. Two things come from elsewhere:
- North of Beaver Lake Road the map has none for 0.7 km, though the District has built it: there it follows the rail corridor (City of Kelowna).
- `gap` is the piece that is not open. The City says 2.6 km of it is left, south from Beaver Lake Road, on land that is to go back to the
  Okanagan Indian Band's reserve (August 2026). The map has a path there, and does not say that it is closed.
The City's 13 kilometre markers, 38 to 50, are only a check: the line has to pass within 10 m of each, and in their order."""
import json, os, pickle, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely, shapely.ops
from shapely.geometry import LineString, Point
from opendata import layer, shapes

NAME, GAP, CITY_BOX = 'Okanagan Rail Trail', 2600, (-119.55, 49.8, -119.3, 50.05)
BEAVER_LAKE_ROAD = (7024, 14788)                       # where the trail meets it, in local metres east and north
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'static', 'city', 'tours', 'okanagan-rail-trail.json')

def chain(parts, start):
    """the pieces of a way laid end to end, each turned the way it is met, beginning nearest to `start`"""
    out, at, left = [], Point(start), list(parts)
    while left:
        p = min(left, key=lambda q: min(at.distance(Point(q.coords[0])), at.distance(Point(q.coords[-1])))); left.remove(p); c = list(p.coords)
        if at.distance(Point(c[-1])) < at.distance(Point(c[0])): c.reverse()
        out.append(c); at = Point(c[-1])
    return out

def split(line, a, b):
    """a line in three: before, between and after two distances along it"""
    return [list(shapely.ops.substring(line, *q).coords) for q in ((0, a), (a, b), (b, line.length))]

def main(geo):
    from geo import to_local
    pieces = [r[0] for r in pickle.load(open(os.path.join(geo, 'osm', 'layers.pkl'), 'rb'))['road'] if r[6].startswith(NAME) and r[13] != 'crosswalk']
    m = shapely.ops.linemerge(shapely.union_all(pieces)); parts = [p for p in getattr(m, 'geoms', [m]) if p.length > 150]   # shorter ones are links to a street
    run = chain(parts, (16340, 38505)); corridor = to_local(shapely.ops.linemerge([g for g, _ in shapes(geo, 'rail_corridor', 'OpenData_Transportation/MapServer/4', ['RAILWAY'], CITY_BOX)]))
    k = next(i for i in range(len(run) - 1) if Point(run[i + 1][0]).distance(Point(BEAVER_LAKE_ROAD)) < 30)                   # the hole in the map, filled along the corridor
    a, b = corridor.project(Point(run[k][-1])), corridor.project(Point(run[k + 1][0])); fill = list(shapely.ops.substring(corridor, a, b).coords)
    line = LineString([q for i, c in enumerate(run) for q in (c + fill if i == k else c)]); at = line.project(Point(BEAVER_LAKE_ROAD)); north, gap, south = split(line, at, at + GAP)
    marks = sorted((int(p['Distance_KM'][:-2]), to_local(Point(x, y))) for x, y, p in layer(geo, 'rail_markers', 'OpenData_Transportation/MapServer/10', ['Distance_KM'])); far = max(line.distance(p) for _, p in marks); order = [line.project(p) for _, p in marks]
    if far > 10 or order != sorted(order): raise RuntimeError(f'the line misses the City\'s kilometre markers, by up to {far:.0f} m')
    flat = lambda c: [round(v) for x, n in LineString(c).simplify(1.5).coords for v in (x, -n)]
    json.dump(dict(note='metres east and south of the middle of the map; made by bake/railtrail.py. Map data © OpenStreetMap contributors (ODbL), by way of Overture; corridor: City of Kelowna', open=[flat(north), flat(south)], gap=[flat(gap)]), open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'{line.length / 1000:.1f} km, {GAP / 1000} of it not open; markers within {far:.1f} m;', 'the line reaches them at', {k: round(o / 1000, 2) for (k, _), o in zip(marks, order)}, f'; {os.path.getsize(OUT)} bytes; filled {b - a:.0f} m; joins', [round(Point(p[-1]).distance(Point(q[0]))) for p, q in zip(run, run[1:])])

if __name__ == '__main__': main(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '.geo', 'kelowna'))
