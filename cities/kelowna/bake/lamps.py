"""Kelowna's street lights, from the City's inventory. Read by tools/bake/bake.py: LAMPS(geo) gives (lon, lat) for each.
The inventory stops at the city limits. West Kelowna, Westbank First Nation, Lake Country and Peachland publish none that
we found, so bake.json "lit" has lamps spaced along their streets instead."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import layer

def LAMPS(geo):
    return [(x, y) for x, y, p in layer(geo, 'street_lights', 'OpenData_Transportation/MapServer/12', ['OBJECTID', 'HeadType']) if p.get('HeadType') != 'Bollard']
