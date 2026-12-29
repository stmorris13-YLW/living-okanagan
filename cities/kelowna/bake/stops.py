"""The bus stops, and what leaves from each: writes cities/kelowna/static/city/stops.json from BC Transit's timetable files. Run it again when a timetable changes.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/stops.py [--fresh] [--week 20270111]     some seconds; --fresh fetches the timetables again

--week is the Monday of an ordinary week, without holidays. Monday to Thursday are counted as one where they are alike; where a route runs on some of them only, its days are named. Friday is told apart, because more buses run on its evening. The way a stop is counted
is that of docs/BUS-SERVICE.md (cities/kelowna/audit/buses.py): each trip where one can get on, not where it ends. "Often" is the best single route in one direction from 7:00 to 19:00.
Many routes run at the two peaks only: where the longest wait is more than half as long again as an even one, that wait is kept too, and the card tells it instead of "about every".
Stops on reserve land are left out (docs/PRODUCT-BACKLOG.md, PD-13): the communities are consulted first. How many is printed, and stands in the file.
So do the outlines of that land where a stop is within a kilometre ("land"), never drawn: the card of a place there does not say what bus is near."""
import collections, csv, datetime, io, json, os, re, sys, urllib.request, zipfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
SYSTEMS = [('47', 'Kelowna Regional', 'kelowna'), ('14', 'Vernon Regional', 'vernon'), ('15', 'South Okanagan-Similkameen', 'south-okanagan-similkameen')]
NAMES = ('Mon', 'Tue', 'Wed', 'Thu'); SHOWN = (2, 4, 5, 6)     # Wednesday, Friday, Saturday and Sunday are the dates that the file names
URL = 'https://bct.tmix.se/Tmix.Cap.TdExport.WebApi/gtfs/?operatorIds='

def rows(z, name): return csv.DictReader(io.TextIOWrapper(z.open(name), 'utf-8-sig'))
def minute(t): h, m, _ = t.split(':'); return int(h) * 60 + int(m)
def said(t): return re.sub(r'\s+', ' ', t.replace('HIllcrest', 'Hillcrest')).strip()
def number(s):
    """the stop's own number, which its lasting name on the page is made of (web/src/live/stops.ts): the one BC Transit gives it, the same in both columns"""
    assert s['stop_code'] == s['stop_id'] and s['stop_code'].isdigit(), s; return s['stop_code']
def iso(d): return f'{d[:4]}-{d[4:6]}-{d[6:]}'

def departures(z, days):
    """{stop: {(route, direction): [[minutes on day 0], [day 1], ...], ...}} and {(route, direction): {where it says it goes: trips}} """
    runs = collections.defaultdict(set)
    for r in rows(z, 'calendar_dates.txt'):
        if r['exception_type'] == '1': runs[r['service_id']].add(r['date'])
    name = {r['route_id']: r['route_short_name'] for r in rows(z, 'routes.txt')}; trips = {}
    for r in rows(z, 'trips.txt'):
        on = [i for i, d in enumerate(days) if d in runs[r['service_id']]]
        if on: trips[r['trip_id']] = (name[r['route_id']], r['direction_id']), on, said(r['trip_headsign'])
    last, calls = {}, []
    for r in rows(z, 'stop_times.txt'):
        if r['trip_id'] not in trips: continue
        q = int(r['stop_sequence']); last[r['trip_id']] = max(last.get(r['trip_id'], 0), q)
        if r['pickup_type'] != '1': calls.append((r['trip_id'], q, r['stop_id'], minute(r['departure_time'] or r['arrival_time'])))
    out = collections.defaultdict(lambda: collections.defaultdict(lambda: [[] for _ in days])); to = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))
    for t, q, s, at in calls:
        if q < last[t]:
            way, on, head = trips[t]; to[s][way][head] += len(on)
            for i in on: out[s][way][i].append(at)
    return out, to

def wait(times):
    """the longest time without a bus between 7:00 and 19:00, [the bus before it, the bus after it], 0 for none in those hours; or 0 where nine buses or more come evenly, or fewer than nine come at all"""
    d = sorted(t for t in times if 420 <= t < 1140)
    if len(d) < 9: return 0
    q = [420, *d, 1140]; i = max(range(len(q) - 1), key=lambda i: q[i + 1] - q[i]); return [q[i] if i else 0, q[i + 1] if i < len(d) else 0] if q[i + 1] - q[i] > 1.5 * 720 / len(d) else 0

def sign(c):
    """where the buses say they go: two signs are both told, of more the most frequent"""
    l = [k for k, _ in c.most_common()]; return l[0] if len(l) == 1 else ' or '.join(l) if len(l) == 2 else f'{l[0]} and others'

def lines(ways, heads):
    """what leaves from one stop: [route, where to, departures on each kind of day, of the first of them from 7:00 to 19:00, the longest wait if they are uneven, its days if they are not all of Monday to
    Thursday], and the first and last bus of each kind of day. `ways` has the seven days from Monday"""
    L, week = [], {}
    for (r, w), days in ways.items():
        on = [i for i in range(4) if days[i]]; like = {tuple(sorted(days[i])) for i in on}; assert len(like) < 2, f'route {r}: Monday to Thursday are not alike'
        first = list(like.pop()) if like else []; week[r, w] = first; l = [r, sign(heads[r, w]), [len(first), *map(len, days[4:])], sum(420 <= t < 1140 for t in first), wait(first), ' and '.join(NAMES[i] for i in on) if len(on) in (1, 2, 3) else '']
        while not l[-1] and len(l) > 4: l.pop()
        L.append(l)
    L.sort(key=lambda l: (-l[3], -sum(l[2]), int(re.sub(r'\D', '', l[0]) or 0))); every = [sorted(t for d in week.values() for t in d)] + [sorted(t for d in ways.values() for t in d[i]) for i in (4, 5, 6)]
    return L, [[d[0], d[-1]] if d else 0 for d in every]

def quiet(land, points, near=1000, room=12):
    """the outlines of land where a point is within `near` metres, a little wide and in few corners, as [x, y, x, y, ...]: nothing of the land is outside them"""
    import shapely
    at = shapely.multipoints(points); parts = [g for g in shapely.get_parts(land) if g.distance(at) <= near]
    if not parts: return []
    wide = shapely.simplify(shapely.union_all([shapely.buffer(g, room * 2) for g in parts]), room)
    out = [[round(v) for c in shapely.get_coordinates(g.exterior)[:-1] for v in c] for g in shapely.get_parts(wide)]; whole = shapely.union_all([shapely.make_valid(shapely.Polygon([(p[i], p[i + 1]) for i in range(0, len(p), 2)])) for p in out]); assert whole.covers(shapely.union_all(parts)), 'an outline is too narrow'; return out

def main(week='20270111', fresh=False):
    import shapely
    from geo import CITY_DIR, ROOT, to_local, N, E, S, W
    first = datetime.datetime.strptime(week, '%Y%m%d'); assert first.weekday() == 0, 'not a Monday'; days = [(first + datetime.timedelta(i)).strftime('%Y%m%d') for i in range(7)]; G = os.path.join(ROOT, '.geo', 'kelowna'); reserves = os.path.join(G, 'listed', 'reserves.json')
    assert os.path.exists(reserves), 'run listed.py first: it fetches the outlines of the reserves'
    land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(f['geometry']))).buffer(0) for f in json.load(open(reserves, encoding='utf8'))['features'] if f['geometry']]); shapely.prepare(land)
    systems, stops, left, read = [], [], collections.Counter(), []
    for i, (k, name, page) in enumerate(SYSTEMS):
        p = os.path.join(G, 'gtfs', k + '.zip')
        if fresh or not os.path.exists(p):
            os.makedirs(os.path.dirname(p), exist_ok=True); b = urllib.request.urlopen(urllib.request.Request(URL + k, headers={'User-Agent': 'open-data-client/1.0'}), timeout=120).read(); zipfile.ZipFile(io.BytesIO(b)); open(p, 'wb').write(b)
        read.append(datetime.date.fromtimestamp(os.path.getmtime(p)).isoformat()); z = zipfile.ZipFile(p); f = next(rows(z, 'feed_info.txt')); assert f['feed_start_date'] <= days[0] and days[-1] <= f['feed_end_date'], f'{name}: the week is not in the timetable'
        systems.append({'n': name, 'from': iso(f['feed_start_date']), 'to': iso(f['feed_end_date']), 'u': f'https://www.bctransit.com/{page}/'}); out, to = departures(z, days)
        for s in rows(z, 'stops.txt'):
            lon, lat = float(s['stop_lon']), float(s['stop_lat'])
            if s['stop_id'] not in out: left['no bus in that week'] += 1; continue
            if not (W < lon < E and S < lat < N): left['off the map'] += 1; continue
            q = to_local(shapely.points(lon, lat))
            if land.intersects(q): left['on reserve land'] += 1; continue
            L, ends = lines(out[s['stop_id']], to[s['stop_id']]); stops.append([i, said(s['stop_name']), round(q.x), round(q.y), L, ends, number(s)])
    assert len({(s[0], s[6]) for s in stops}) == len(stops), 'two stops of one system have one number'     # where two systems use one stop it has the same number in both, and a card for each
    stops.sort(key=lambda s: (s[0], s[1], s[2])); row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False); outlines = quiet(land, [s[2:4] for s in stops])
    with open(os.path.join(CITY_DIR, 'static', 'city', 'stops.json'), 'w', encoding='utf8') as o:
        o.write('{"note":"made by cities/kelowna/bake/stops.py",\n"read":' + row(min(read)) + ',\n"days":' + row([iso(days[i]) for i in SHOWN]) + ',\n"reserve":' + str(left['on reserve land']) + ',\n"land":' + row(outlines) + ',\n"systems":' + row(systems) + ',\n"stops":[\n' + ',\n'.join(map(row, stops)) + ']}\n')
    print(len(stops), 'stops', dict(collections.Counter(s[0] for s in stops)), 'left out', dict(left)); return stops

if __name__ == '__main__': main(sys.argv[sys.argv.index('--week') + 1] if '--week' in sys.argv else '20270111', '--fresh' in sys.argv)
