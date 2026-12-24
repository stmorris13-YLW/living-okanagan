"""What lies on the ground in Kelowna's detailed neighbourhoods where no map says, from the City's zoning: fields in a farming
zone, yards round houses and flats, lawns in a park or a school's grounds. Read by tools/bake/bake.py: GROUND(geo, box) gives
(outline in lon/lat, cover). A zone not named here, such as a shopping one, is left to be paved, which most of it is."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from opendata import shapes

COVER = {'A1': 'grass', 'A2': 'grass', 'RR': 'residential', 'RU': 'residential', 'MF': 'residential', 'MH': 'residential', 'P1': 'campus', 'P2': 'campus', 'P3': 'park', 'P4': 'industrial', 'P5': 'campus', 'I': 'industrial'}
def cover(zone):
    return next((v for k, v in COVER.items() if (zone or '').startswith(k)), None)
def GROUND(geo, box):
    return [(g, cover(p['ZONINGCODE'])) for g, p in shapes(geo, 'zoning', 'OpenData_Planning_and_other/MapServer/2', ['ZONINGCODE'], box) if cover(p['ZONINGCODE']) and g.is_valid]
