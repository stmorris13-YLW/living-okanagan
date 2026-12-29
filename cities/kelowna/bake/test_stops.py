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

out, to = stops.departures(Z(), ['20270113', '20270115', '20270116', '20270117'])
assert set(out) == {'A'}, out                                              # not where it ends, nor where nobody may get on, nor a day that is taken out
L, ends = stops.lines(out['A'], to['A'])
assert L == [['1', 'Lakeshore', [2, 2, 0, 1], 1]], L                       # 19:00 is after "7:00 to 19:00"
assert ends == [[420, 1140], [420, 1140], 0, [1500, 1500]], ends           # an hour past midnight belongs to the day before
assert stops.said('College /  HIllcrest ') == 'College / Hillcrest' and stops.iso('20270113') == '2027-01-13'
print('ok')
