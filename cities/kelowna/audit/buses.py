"""How often a bus comes, and for how many homes, from BC Transit's timetable files. Prints the tables of docs/BUS-SERVICE.md. It changes nothing of the map.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/audit/buses.py [--fresh] [--stops 47:140150 …]     half a minute; --fresh fetches the files again, --stops lists what leaves there

A home is a building of the size and kind the coverage audit calls one. A stop serves it from 400 m, in a straight line. What counts is the best single route in one direction: two routes that share
a stop do not come evenly, and adding them up would promise more than a rider gets."""
import collections, csv, io, json, os, sys, urllib.request, zipfile
import numpy as np, shapely
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import measure as m, sources
from geo import to_local
import pyarrow.parquet as pq
SYSTEMS = {'47': 'Kelowna', '14': 'Vernon', '15': 'South Okanagan'}; DAYS = {'Weekday': '20270113', 'Saturday': '20270116', 'Sunday': '20270117'}; NEAR = 400.0
OFTEN = [(48, '15 min'), (24, '30 min'), (12, 'hour')]     # departures from 7:00 to 19:00

def files(fresh=False):
    for k in SYSTEMS:
        p = os.path.join(sources.G, 'gtfs', k + '.zip')
        if fresh or not os.path.exists(p):
            os.makedirs(os.path.dirname(p), exist_ok=True); b = urllib.request.urlopen(f'https://bct.tmix.se/Tmix.Cap.TdExport.WebApi/gtfs/?operatorIds={k}', timeout=120).read(); open(p, 'wb').write(b)
        yield k, zipfile.ZipFile(p)
def rows(z, name): return csv.DictReader(io.TextIOWrapper(z.open(name), 'utf-8-sig'))
def minute(t): h, q, _ = t.split(':'); return int(h) * 60 + int(q)
def departures(z, sys_id):
    """[(stop, day, route, direction, minute of the day it leaves)]: each trip at each stop where one can get on"""
    runs = collections.defaultdict(set)
    for r in rows(z, 'calendar_dates.txt'):
        if r['exception_type'] == '1': runs[r['service_id']].add(r['date'])
    name = {r['route_id']: r['route_short_name'] for r in rows(z, 'routes.txt')}
    trips = {r['trip_id']: (name[r['route_id']], r['direction_id'], [d for d, on in DAYS.items() if on in runs[r['service_id']]]) for r in rows(z, 'trips.txt')}
    last, all_ = {}, []
    for r in rows(z, 'stop_times.txt'):
        if trips[r['trip_id']][2]: all_.append((r['trip_id'], int(r['stop_sequence']), sys_id + ':' + r['stop_id'], minute(r['departure_time'] or r['arrival_time']), r['pickup_type'])); last[r['trip_id']] = max(last.get(r['trip_id'], 0), int(r['stop_sequence']))
    return [(s, day, trips[t][0], trips[t][1], at) for t, q, s, at, up in all_ if q < last[t] and up != '1' for day in trips[t][2]]

def main():
    A = m.frame(); names = m.SHARED['names']; D, stops, dates = [], {}, {}
    for k, z in files('--fresh' in sys.argv):
        f = next(rows(z, 'feed_info.txt')); dates[k] = f['feed_start_date'], f['feed_end_date']; D += departures(z, k)
        for s in rows(z, 'stops.txt'): stops[k + ':' + s['stop_id']] = (s['stop_name'], float(s['stop_lon']), float(s['stop_lat']))
    print('files', dates, 'stops', len(stops), 'departures', len(D))
    ids = sorted({d[0] for d in D}); at = {s: i for i, s in enumerate(ids)}; P = to_local(shapely.points([stops[s][1:] for s in ids])); tree = shapely.STRtree(P)
    best = {day: np.zeros(len(ids), int) for day in DAYS}; late = {day: np.zeros(len(ids), bool) for day in DAYS}; any_ = {day: np.zeros(len(ids), bool) for day in DAYS}
    for (s, day, _, _), n in collections.Counter((s, day, r, w) for s, day, r, w, t in D if 420 <= t < 1140).items(): best[day][at[s]] = max(best[day][at[s]], n)
    for s, day, _, _, t in D: any_[day][at[s]] = True; late[day][at[s]] |= t >= 1200
    T = pq.read_table(f'{sources.G}/overture/building.parquet').to_pylist(); g = to_local(shapely.from_wkb([bytes(r['wkb']) for r in T])); c = shapely.get_coordinates(shapely.centroid(g)); size = shapely.area(g)
    shed = {'shed', 'garage', 'garages', 'carport', 'greenhouse', 'barn', 'farm_auxiliary', 'roof', 'hut', 'industrial', 'warehouse', 'retail', 'commercial', 'school', 'church', 'service'}
    home = (size >= 60) & (size < 600) & np.array([(r['class'] or '') not in shed for r in T]); c = c[home]; u = m.unit_of(c[:, 0], c[:, 1]); hp = shapely.points(c)
    h, s = tree.query(hp, predicate='dwithin', distance=NEAR)
    def reach(v): o = np.zeros(len(hp), int); np.maximum.at(o, h, v[s].astype(int)); return o
    wk = reach(best['Weekday']); cols = {'any weekday bus': reach(any_['Weekday']) > 0, **{f'every {w}': wk >= n for n, w in OFTEN}, 'after 20:00': reach(late['Weekday']) > 0, 'Saturday': reach(any_['Saturday']) > 0, 'Sunday': reach(any_['Sunday']) > 0}
    U = json.load(open(os.path.join(HERE, 'measures.json')))['units']; town = lambda n: U[n].get('town') or ('Between the areas' if n in m.BETWEEN else 'Outside the towns')
    def table(group, least=0):
        out = []
        for q in dict.fromkeys(group(n) for n in names):
            on = np.isin(u, [i + 1 for i, n in enumerate(names) if group(n) == q]); k = int(on.sum())
            if k >= max(least, 1): out.append((q, k, [100 * float(v[on].mean()) for v in cols.values()]))
        return out
    print('\n| | Homes | ' + ' | '.join(cols) + ' |\n|' + '---|' * (len(cols) + 2))
    for q, k, v in table(town) + [('**All**', len(hp), [100 * float(v.mean()) for v in cols.values()])]: print(f'| {q} | {k:,} | ' + ' | '.join(f'{x:.0f}%' for x in v) + ' |')
    print('\nareas of 300 homes or more where fewer than a tenth have a weekday bus:'); print(', '.join(f'{q} ({k:,})' for q, k, v in table(lambda n: n, 300) if v[0] < 10 and q not in m.BETWEEN))
    print('\nareas of 300 homes or more with a weekday bus for half or more, and none for half on Sunday:'); print(', '.join(f'{q} ({v[0]:.0f}%, {v[-1]:.0f}%)' for q, k, v in table(lambda n: n, 300) if v[0] >= 50 > v[-1]))
    print('\nthe busiest routes on a weekday, at the stop where each comes most often from 7:00 to 19:00')
    r_ = collections.Counter((s.split(':')[0], r, w, s) for s, day, r, w, t in D if day == 'Weekday' and 420 <= t < 1140); top = {}
    for (k, r, w, s), n in r_.items():
        if n > top.get((k, r), (0,))[0]: top[k, r] = n, stops[s][0]
    for (k, r), (n, s) in sorted(top.items(), key=lambda q: -q[1][0]): print(f'{SYSTEMS[k]} {r}: {n} ({s})')
    if '--stops' in sys.argv:
        for name in sys.argv[sys.argv.index('--stops') + 1:]:
            for day in DAYS:
                q = collections.defaultdict(list)
                for s, d, r, w, t in D:
                    if d == day and s == name: q[r, w].append(t)
                for (r, w), ts in sorted(q.items()): print(name, stops[name][0], day, r, w, len(ts), ' '.join(f'{t // 60}:{t % 60:02d}' for t in sorted(ts)))
if __name__ == '__main__': main()
