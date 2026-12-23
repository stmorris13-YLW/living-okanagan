"""Where Kelowna's kerbs are, and what may stop at them, from the City's map of on-street parking: a line along each stretch of
kerb with its rule. Read by tools/bake/bake.py for the neighbourhoods in bake.json "detail": KERBS(geo, box) gives (line in
lon/lat, how full of parked cars it is drawn). No street's width is published; the lines stand at the kerb, so they give it."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes

FULL = {'2 Hour Parking': .72, 'Pay Parking': .72, '1 Hour Parking': .72, '30 Minute Parking': .5, 'Residential Permit Parking Only': .6, 'Loading Zone': .3, 'Taxi Zone': .3}
def KERBS(geo, box):
    return [(g, FULL.get(p.get('TYPE'), 0.0)) for g, p in shapes(geo, 'street_parking', 'Parking_Public/MapServer/4', ['TYPE'], box) if g.geom_type == 'LineString']
