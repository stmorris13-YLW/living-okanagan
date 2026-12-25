"""Kelowna's street lights, from the City's inventory. Read by tools/bake/bake.py: LAMPS(geo) gives (lon, lat, shape)
for each: a lamp on an arm over the road, one on top of its own post, or the mast of a ball field's floodlights. The inventory
calls a floodlight a post top like any other; its pole gives it away, being the Parks department's and plain galvanized steel.
The inventory stops at the city limits. West Kelowna, Westbank First Nation, Lake Country and Peachland publish none that
we found, so bake.json "lit" has lamps spaced along their streets instead."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import layer

def LAMPS(geo):
    poles = {p['PoleTag']: p for _, _, p in layer(geo, 'poles', 'OpenData_Transportation/MapServer/11', ['OBJECTID', 'PoleTag', 'PoleOwner', 'PoleFinish']) if p.get('PoleTag')}
    def shape(p):
        head, pole = p.get('HeadType') or 'Cobra', poles.get(p.get('PoleTag'), {})
        return 'davit' if head.startswith('Cobra') else 'mast' if head == 'Post Top' and pole.get('PoleOwner') == 'CofK Parks' and pole.get('PoleFinish') == 'Galvanized' else 'post'
    return [(x, y, shape(p)) for x, y, p in layer(geo, 'lamps', 'OpenData_Transportation/MapServer/12', ['OBJECTID', 'HeadType', 'PoleTag']) if p.get('HeadType') != 'Bollard']
