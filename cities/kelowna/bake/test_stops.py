"""python cities/kelowna/bake/test_stops.py"""
import collections, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stops

class Z:
    """a small timetable: route 1 on two days, twice a day; stop C is where it ends, and at D nobody may get on"""
    F = {'calendar_dates.txt': 'service_id,date,exception_type\nw,20270113,1\nw,20270115,1\ns,20270117,1\nx,20270113,2\n', 'routes.txt': 'route_id,route_short_name\n1-K,1\n',
         'trips.txt': 'route_id,service_id,trip_id,trip_headsign,direction_id\n1-K,w,a,Lakeshore ,0\n1-K,w,b,Lakeshore,0\n1-K,s,c,To HIllcrest,0\n1-K,x,d,Never,0\n',
         'stop_times.txt': 'trip_id,stop_id,stop_sequence,arrival_time,departure_time,pickup_type\n' + ''.join(f'{t},A,1,,{h}:00:00,0\n{t},D,2,,{h}:05:00,1\n{t},C,3,{h}:10:00,,0\n' for t, h in (('a', 7), ('b', 19), ('c', 25), ('d', 9)))}
    def open(self, n): import io; return io.BytesIO(self.F[n].encode())

out, to = stops.departures(Z(), [f'202701{d}' for d in range(11, 18)])
assert set(out) == {'A'}, out                                              # not where it ends, nor where nobody may get on, nor a day that is taken out
L, ends = stops.lines(out['A'], to['A'])
assert L == [['1', 'Lakeshore or To Hillcrest', [2, 2, 0, 1], 1, 0, 'Wed']], L      # 19:00 is after "7:00 to 19:00"; it runs on one day of the four, and says so
assert ends == [[420, 1140], [420, 1140], 0, [1500, 1500]], ends           # an hour past midnight belongs to the day before
peaks = [420, 440, 460, 480, 500, 900, 920, 940, 960, 980]
assert stops.wait(peaks) == [500, 900] and stops.wait(range(420, 1140, 60)) == 0 and stops.wait([420, 1000]) == 0
assert stops.wait(range(420, 800, 40)) == [780, 0] and stops.wait(range(800, 1140, 30)) == [0, 800]      # none after, none before
assert stops.lines({('4', '0'): [peaks] * 4 + [[]] * 3}, {('4', '0'): collections.Counter(x=3, y=2, z=1)})[0] == [['4', 'x and others', [10, 0, 0, 0], 10, [500, 900]]]
try: stops.lines({('4', '0'): [[1], [2], [1], [1], [], [], []]}, {('4', '0'): collections.Counter('x')}); raise SystemExit('days that differ went through')
except AssertionError: pass
assert stops.said('College /  HIllcrest ') == 'College / Hillcrest' and stops.iso('20270113') == '2027-01-13'
assert stops.number({'stop_id': '103079', 'stop_code': '103079'}) == '103079'
for bad in ({'stop_id': '103079', 'stop_code': '7'}, {'stop_id': 'x', 'stop_code': 'x'}):
    try: stops.number(bad); raise SystemExit('a number that will not last went through')
    except AssertionError: pass
import shapely
two = shapely.union_all([shapely.box(0, 0, 500, 300), shapely.Point(9000, 0).buffer(400)]); got = stops.quiet(two, [[1200, 100]]); assert len(got) == 1 and len(got[0]) <= 24, got      # the near one alone, in few corners
assert min(got[0]) < 0 and stops.quiet(two, [[5000, 5000]]) == []
print('ok')
