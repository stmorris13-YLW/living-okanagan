"""Tests for the list of traffic signals, stop signs and crossings. Nothing is fetched.
Run: CITY=kelowna python3 cities/kelowna/bake/test_signals.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely, signals
LAND = shapely.box(1000, 1000, 2000, 2000)

def test_sorted_and_whole():
    got, left = signals.sort([('traffic_signals', 10.4, 20.6), ('traffic_signals', 5, -300), ('stop', 80, 0), ('traffic_signals', 10.3, 20.7)], LAND)
    assert got['signals'] == [5, -300, 10, 21] and got['stops'] == [80, 0] and not left

def test_reserve_land_is_left_out():
    got, left = signals.sort([('traffic_signals', 1500, 1500), ('stop', 1200, 1300), ('stop', 900, 900), ('crossing', 1500, 1510)], LAND)
    assert got == {'signals': [], 'stops': [900, 900], 'walks': []} and left == {'signals': 1, 'stops': 1, 'walks': 1}

def test_only_crossings_where_traffic_stops():
    got, _ = signals.sort([('traffic_signals', 0, 0), ('crossing', 12, 0), ('crossing', 400, 0)], LAND); assert got['walks'] == [12, 0]
    assert signals.sort([('crossing', 12, 0)], LAND)[0]['walks'] == []

if __name__ == '__main__':
    for n, f in sorted(globals().items()):
        if n.startswith('test_'): f(); print('ok', n)
