"""Places that the Province of British Columbia lists and the map does not have, or knows less of: how many pitches a recreation site has and
whether it was closed, the recreation sites that are missing, and the public libraries, community halls and schools. And what BC Parks
lists of its campgrounds: their season, their sites and where to book. Run by hand:

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/listed.py [--cached]     then     … tools/bake/outdoors.py --listed

It writes cities/kelowna/listed.json, which is kept with the code; tools/bake/outdoors.py puts what is in it into outdoors.json, now and
at every later run. --cached reads the lists downloaded before (.geo/kelowna/listed). Coordinates are local metres, x east, n north.

Never read: who runs a recreation site, and their telephone numbers (the fields OPERATOR_*), which can be a person's own.
Nothing on a reserve is added (docs/PRODUCT-BACKLOG.md, PD-13): the outlines are used for that alone and are not kept.
The Province finds its points from addresses, and some are wrong by hundreds of metres: where the map has the place, its spot is used."""
import glob, datetime, json, os, re, sys, urllib.parse, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'tools', 'bake'))

PARKS = 'https://bcparks.api.gov.bc.ca/api/'   # open to all; its data are under the Open Government Licence – British Columbia
WFS = 'https://openmaps.gov.bc.ca/geo/pub/wfs?'
#            the Province's layer, its geometry, the fields asked for
LISTS = {
    'rec': ('WHSE_FOREST_TENURE.FTEN_REC_SITE_POINTS_SVW', 'GEOMETRY', 'FOREST_FILE_ID,PROJECT_NAME,NUM_CAMP_SITES,CLOSURE_DESCRIPTION'),
    'schools': ('WHSE_IMAGERY_AND_BASE_MAPS.GSR_SCHOOLS_K_TO_12_SVW', 'SHAPE', 'OCCUPANT_NAME,SCHOOL_CATEGORY,FACILITY_TYPE,PHYSICAL_ADDRESS,WEBSITE_URL,DATE_UPDATED'),
    'libraries': ('WHSE_IMAGERY_AND_BASE_MAPS.GSR_OCCUPANTS_OGL_SVW', 'SHAPE', 'OCCUPANT_NAME,OCCUPANT_TYPE_DESCRIPTION,PHYSICAL_ADDRESS,WEBSITE_URL,DATE_UPDATED'),
    'halls': ('WHSE_IMAGERY_AND_BASE_MAPS.GSR_CIVIC_FACILITIES_SV', 'SHAPE', 'FACILITY_NAME,CIVIC_FACILITY_TYPE,PHYSICAL_ADDRESS,DATE_UPDATED'),
    'reserves': ('WHSE_ADMIN_BOUNDARIES.CLAB_INDIAN_RESERVES', 'GEOMETRY', 'ENGLISH_NAME'),
}
FROM = {
    'bcparks': ['BC Parks', 'https://catalogue.data.gov.bc.ca/dataset/bc-parks-data-api-access'],
    'rec': ['Recreation Sites and Trails BC', 'https://catalogue.data.gov.bc.ca/dataset/recreation-sites-subset-information-purposes-only'],
    'schools': ['Schools of BC, Province of British Columbia', 'https://catalogue.data.gov.bc.ca/dataset/bc-schools-k-12-with-francophone-indicators'],
    'libraries': ['Public libraries of BC, Province of British Columbia', 'https://catalogue.data.gov.bc.ca/dataset/bc-public-libraries-systems-branches-and-locations'],
    'halls': ['Civic facilities of BC, Province of British Columbia', 'https://catalogue.data.gov.bc.ca/dataset/civic-facilities'],
    # the pages that the places in MORE were read on
    'westkelowna': ['City of West Kelowna, on the opening of its City Hall and library', 'https://www.westkelownacity.ca/news/posts/city-orl-wfn-and-and-service-providers-celebrate-opening-of-city-halllibrary-building/'],
    'rdco': ['Regional District of Central Okanagan, its community halls', 'https://www.rdco.com/en/parks-recreation-and-culture/community-halls.aspx'],
    'sd67': ['School District 67, on its school in Summerland', 'https://educationnewscanada.com/article/education/level/k12/3/1225744/school-district-no-67-announces-completion-of-new-child-care-centre-at-summerland-elementary-school.html'],
}

FIRES = 'https://www2.gov.bc.ca/gov/content/safety/wildfire-status/prevention/fire-bans-and-restrictions'   # linked to from every campground, and never told: it changes by the day

# ---------------------------------------------------------------- what the lists have wrong, by hand, each with where that was read
LEAVE = {   # not put on the map, though a list has it: why, and the page that says so
    'Oyama Branch': ('the library closed on 29 October 2021', 'https://www.lakecountry.bc.ca/node/357'),
    'Westbank Branch': ('moved in 2024 into the City Hall: added below under its new address', 'https://www.westkelownacity.ca/news/posts/city-orl-wfn-and-and-service-providers-celebrate-opening-of-city-halllibrary-building/'),
    "En'owkin Centre": ('on reserve land', None), 'South Okanagan Events Centre': ('an arena, and on the map as one', None),
    'Unisus Senior School': ('on the grounds of the junior school, and named with it', None),
    'Caetani Cultural Centre': ('a house of artists, no community hall', None), 'Ellison Heritage School Community Centre': ('not to be hired until the end of 2027, says the Regional District', 'https://www.rdco.com/en/parks-recreation-and-culture/community-halls.aspx'),
}
MORE = [   # open, and in no list; map: what the map calls it
    dict(k='library', s='westkelowna', n='West Kelowna Library', a='3731 Old Okanagan Hwy, West Kelowna', u='https://www.orl.bc.ca/hours-locations/westbank', map='Westbank Library'),
    dict(k='hall', s='rdco', n='Killiney Beach Community Hall', a='516 Udell Rd', map='Killiney Beach Community Hall'),
    dict(k='school', s='sd67', n='Summerland Elementary School', map='Summerland Middle School'),   # the middle school until 2025
]
CAMPS = {   # the campgrounds of BC Parks on the map: the name there, the park's number, and which of its parts belong to it. Ellison and Kekuli Bay keep their plain mark until the user has spoken with the Okanagan Indian Band
    'Bear Creek Campground': (307, r'.'), 'Fintry Campground': (9213, r'.'),
    'Okanagan Lake Provincial Park, North Campground': (54, r'North Campground'), 'Okanagan Lake Provincial Park, South Campground': (54, r'(?!.*North)'),
}
THERE = {'Showers': 'showers', 'Pit or flush toilets': 'toilets', 'Playground': 'a playground', 'Boat launch': 'a boat launch', 'Sani-station': 'a sani-station'}   # campfires and drinking water are left out: whether one may be lit, and whether the water must be boiled, changes with the day
CARDS = [   # names of the base map that a card of cities/kelowna/places tells better: a slip of the pen, or a name that more than one town has
    ('Cenotaph Park', 'Cenotaph Park, Vernon'), ('Chevalier Park', 'Chevallier Park'), ('Julia St. Kinsmen Park', 'Julia Street Park'), ('Kiawanis Park', 'Kiwanis Park, Penticton'), ('Kinsmen Park', 'Kinsmen Park, Summerland'),
    ('Memorial Park', 'Memorial Park, Summerland'), ('Okanangan Lake Park', 'Okanagan Lake Park'), ('Pioneer Park', 'Pioneer Park, Vernon'), ('Rotary Park', 'Rotary Park, Penticton'), ('Swim Bay Beach', 'Swim Bay'), ('Turner St. Park', 'Turner Street Park'),
    ('Downtown Marina Kelowna', 'Downtown Marina'), ('Kelowna Downtown Marina', 'Downtown Marina'), ('Lakeview Wading Pool', 'Lakeview Pool'), ('The Laurel Packing House', 'Laurel Packinghouse'), ('W.A.C. Bennett Memorial Clock Tower', 'W.A.C. Bennett Clock Tower'), ('Whistler Park', 'Silver Star Foothills Community Park')]
TWICE = [   # names the base map has a second time, spelt wrong, beside the right one
    ['Litte White Mountain', 11997, -21040],   # Little White Mountain in the Province's names, https://catalogue.data.gov.bc.ca/dataset/bc-geographical-names
]
SAID = {   # names of parks and places in outdoors.json, as the owner writes them
    'Kiawanis Park': 'Kiwanis Park', 'Bouleau Lake Rec Site': 'Bouleau Lake Recreation Site', 'Flyfish Lake # 2 Recreation Site': 'Flyfish Lake #2 Recreation Site', 'Anne Mclymont Primary': 'Anne McClymont Elementary',
}
FORMER = {   # names the base map still has: why it is one no more
    'Whitevale Elementary School': 'closed in 2006', "Giant's Head Elementary School": 'closed in 2025, its pupils at Summerland Elementary', 'Summerland Middle School': 'an elementary school since 2025',
    'Anne Mclymont Primary': 'one school, Anne McClymont Elementary, in the list', 'Anne Mclymont Elementary': 'spelt McClymont', 'Okanagan Adventist Academy': 'the list has Okanagan Christian School at its address', 'Studio9 Independent School of the Arts': 'the list has Kelowna Arts Academy at its address', 'Springvalley Elementary and Middle School': 'two schools',
}
ASIDE = {'Secondaire de Penticton': 'Entre-lacs'}   # the list gives both the same address, and the point of another school to the first
CALL = {
    'A S Matheson Elementary': 'A.S. Matheson Elementary', 'B X Elementary': 'BX Elementary', 'Entre-lacs': 'École Entre-lacs', 'Secondaire de Penticton': 'École secondaire de Penticton', 'Unisus Junior School': 'Unisus Junior and Senior School',
    # what a place is called, where the list's own word would tell nobody which it is
    'Vernon Branch': 'Vernon Library', 'Lumby Branch': 'Lumby Library', 'Lake Country Branch': 'Lake Country Library', 'UBC Okanagan Branch': 'Okanagan Library', 'Kelowna Branch': 'Kelowna Downtown Library', 'Rutland Branch': 'Kelowna Rutland Library',
    'Mission Branch': 'Kelowna Mission Library', 'Naramata Branch': 'Naramata Library', 'Summerland Branch': 'Summerland Library', 'Peachland Branch': 'Peachland Library',
    'Oyama Coummunity Club': 'Oyama Community Club', 'Mable Lake Community Hall': 'Shuswap Falls Community Hall', 'Whitevalley Community Centre': 'White Valley Community Centre', 'Westbank Lions Community Hall/Westside Youth Centre': 'Westbank Lions Community Centre',
    'McCULLOCH RESERVOIR': 'McCulloch Reservoir', 'Goat Mtn. Lake': 'Goat Mountain Lake', 'Copper Kettle Lk': 'Copper Kettle Lake', 'Kettle Canyon / Kettle Bench': 'Kettle Canyon', 'Clark - Maloney Lakes': 'Clark and Maloney Lakes', 'Joan - Cleo Lake': 'Joan and Cleo Lake',
}
ADDRESS = {'Vernon Library': '2800 30th Ave, Vernon'}   # the list has the building before 2012: https://orl.bc.ca/hours-locations/vernon

def fetch(k, box, d):
    t, geom, fields = LISTS[k]; q = dict(service='WFS', version='2.0.0', request='GetFeature', typeName=f'pub:{t}', outputFormat='application/json', srsName='EPSG:4326', propertyName=f'{geom},{fields}', CQL_FILTER=f"BBOX({geom},{','.join(f'{v:.5f}' for v in box)},'EPSG:4326')")
    f = os.path.join(d, k + '.json')
    if '--cached' not in sys.argv or not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(WFS + urllib.parse.urlencode(q), headers={'User-Agent': 'open-data-client/1.0'}), timeout=120) as r: b = r.read()
        json.loads(b); os.makedirs(d, exist_ok=True); open(f, 'wb').write(b)
    return json.load(open(f, encoding='utf8'))['features'], datetime.date.fromtimestamp(os.path.getmtime(f)).isoformat()

def ask(what, filters, d):
    """all there is of one kind in the service of BC Parks"""
    f = os.path.join(d, f'bcparks-{what}.json')
    if '--cached' not in sys.argv or not os.path.exists(f):
        with urllib.request.urlopen(urllib.request.Request(f'{PARKS}{what}?' + urllib.parse.urlencode({**filters, 'pagination[pageSize]': 100}), headers={'User-Agent': 'open-data-client/1.0'}), timeout=60) as r: b = r.read()
        assert json.loads(b)['meta']['pagination']['pageCount'] == 1, f'{what}: more than a page'; os.makedirs(d, exist_ok=True); open(f, 'wb').write(b)
    return json.load(open(f, encoding='utf8'))['data'], datetime.date.fromtimestamp(os.path.getmtime(f)).isoformat()

def camps(parks, parts, year):
    """what BC Parks lists of its campgrounds on the map: o the seasons [first day, last day], c the sites, q how many can be booked, e with power, l sites for groups, f what the park has, r where to book"""
    out = []; n = lambda v: int(v) if re.fullmatch(r'\d+', str(v or '')) else 0; by = {p['orcs']: p for p in parks}
    for name, (orcs, which) in CAMPS.items():
        P = by[orcs]; L = [q for q in parts if q['protectedArea']['orcs'] == orcs and q['isActive'] and q['isOpen'] and (n(q['frontcountrySites']) or n(q['groupSites'])) and re.match(which, q['parkFeatureName'])]
        main = max(L, key=lambda q: n(q['frontcountrySites'])); own = [q for q in L if n(q['frontcountrySites'])]
        when = sorted({(d['startDate'], d['endDate']) for d in main['parkDates'] if d['isActive'] and (d['parkDateType'] or {}).get('dateType') == 'Operation' and (d['operatingYear'] or 0) >= year}); assert when, name
        have = {f['name'].split(':', 1)[-1] for f in P['parkFacilities'] if f['isActive']}; book = (P['parkOperation'] or {}).get('reservationUrl') or ''; assert book.startswith('https://camping.bcparks.ca/'), (name, book)
        out.append(dict(k='campground', n=name, m=1, s='bcparks', u=P['url'].rstrip('/'), c=sum(n(q['frontcountrySites']) for q in own), q=sum(n(q['reservableSites']) for q in own), e=sum(n(q['electrifiedSites']) for q in own), l=sum(n(q['groupSites']) for q in L), o=when, f=[w for h, w in THERE.items() if h in have], r=book))
    return [{k: v for k, v in o.items() if v} for o in out]

LEVEL = frozenset({'elementary', 'middle', 'secondary', 'regional', 'high', 'branch', 'library'})   # may be left out of a name, but not be another

def words(n):
    """the words of a name that tell it from another: "École K.L.O. Middle School" is klo middle"""
    import unicodedata
    t = ''.join(c for c in unicodedata.normalize('NFKD', n.lower()) if not unicodedata.combining(c)).replace("'", '').replace('\u2019', ''); t = re.sub(r'\b([a-z])\b[. ]*(?=[a-z]\b)', r'\1', re.sub(r'\.', ' ', t))
    t = re.sub(r'\b([a-z]) (?=[a-z]\b)', r'\1', t); return frozenset(re.findall(r'[a-z0-9]+', t)) - {'school', 'ecole', 'senior', 'the', 'st', 'street', 'saint', 'catholic', 'of', 'and', 'de', 'la', 'l', 'lanse', 'traditional'}

def address(a):
    """'9885 Hwy 97, Lake Country, BC' without the province; a post box is no place"""
    a = re.sub(r',?\s*(BC|British Columbia)$', '', (a or '').strip()).strip(' ,'); a = re.sub(r'\bAvenue\b', 'Ave', re.sub(r'\bStreet\b', 'St', re.sub(r'\bRoad\b', 'Rd', a))); return '' if re.match(r'(P\.?O\.? )?Box|General Delivery|$', a, re.I) or not re.match(r'[\d#]', a) else a

def spot(n, at, have, reach):
    """(where the map has a place of this name, its name there), the nearest within reach; or (at, None)"""
    w = words(n); l = sorted((at.distance(p), m, p) for m, p in have if (v := words(m)) and (v == w or w ^ v <= LEVEL and w & v - LEVEL and len(w & LEVEL) < 2 and len(v & LEVEL) < 2 and not (w & LEVEL and v & LEVEL))); return (l[0][2], l[0][1]) if l and l[0][0] < reach else (at, None)

def build(got, day, have, inside, reserve):
    """the places of cities/kelowna/listed.json, and what was left out and why. got: {list: [(properties, point)]}; have: {kind: [(name, point)]} of the map"""
    out, left = [], []
    def put(k, s, n, p, why=None, **more):
        why = why or (None if inside(p) else 'outside the map') or ('on reserve land' if reserve(p) else None)
        if why: left.append([s, n, why])
        else: out.append(dict(k=k, n=n, x=round(p.x), y=round(p.y), s=s, **{a: b for a, b in more.items() if b}))
    # recreation sites with somewhere to camp. A closure is told with the day it was read, never as if it were so now
    for q, p in got['rec']:
        n = CALL.get(q['PROJECT_NAME'], q['PROJECT_NAME']).strip(); c = q['NUM_CAMP_SITES'] or 0; t = (q['CLOSURE_DESCRIPTION'] or '').strip()
        why = 'nowhere to camp: a cabin, a ski area or a parking place' if not c else None; m = re.search(r'closed for (the winter season|wildfire recovery)', t); assert not t or m, t
        put('campground', 'rec', f'{n} Recreation Site', p, why, c=c, u=f"https://www.sitesandtrailsbc.ca/resource/{q['FOREST_FILE_ID']}", t=t and f"Listed as closed for {'the winter' if 'winter' in m[1] else 'recovery from a wildfire'} on {datetime.date.fromisoformat(day['rec']):%-d %B %Y}")
    # schools with pupils in a building of their own: not the courses taken from home, nor those for adults
    for q, p in got['schools']:
        n = re.sub(r'\s+', ' ', q['OCCUPANT_NAME']).strip(); why = None if q['FACILITY_TYPE'] == 'Standard School' else f"no school of its own building: {q['FACILITY_TYPE'].lower()}"
        if n in ASIDE: p = next(q for m, q in got['schools'] if m['OCCUPANT_NAME'] == ASIDE[n]); p = type(p)(p.x + 40, p.y)
        at, m = spot(n, p, have['school'], 2500); put('school' if q['SCHOOL_CATEGORY'].startswith('Public') else 'independent', 'schools', m or CALL.get(n, n), at, why or LEAVE.get(n, [None])[0], a=address(q['PHYSICAL_ADDRESS']), u=q['WEBSITE_URL'] or '', g=0 if m else 1)
    for q, p in got['libraries']:
        if q['OCCUPANT_TYPE_DESCRIPTION'] != 'Public Library Locations': continue
        o = q['OCCUPANT_NAME']; n = CALL.get(o, o); at, m = spot(n, p, have['library'], 1500); put('library', 'libraries', n, at, LEAVE.get(o, [None])[0], a=ADDRESS.get(n) or address(q['PHYSICAL_ADDRESS']), u=q['WEBSITE_URL'] or '', g=0 if m else 1)
    for q, p in got['halls']:
        if q['CIVIC_FACILITY_TYPE'] != 'COMMUNITYHALL': continue
        o = q['FACILITY_NAME']; n = CALL.get(o, o); at, m = spot(n, p, have['hall'], 1500); put('hall', 'halls', n, at, LEAVE.get(o, [None])[0], a=address(q['PHYSICAL_ADDRESS']), g=0 if m else 1)
    for q in MORE:
        p = next((p for m, p in have[q['k']] if m == q['map']), None); assert p is not None, q['n']; put(q['k'], q['s'], q['n'], p, a=q.get('a'), u=q.get('u'))
    for i, o in enumerate(out):   # two under one roof: a mark each, side by side
        while any(abs(o['x'] - p['x']) + abs(o['y'] - p['y']) < 25 for p in out[:i]): o['x'] += 30
    return sorted(out, key=lambda o: (o['k'], o['n'].lower())), sorted(left, key=lambda l: (l[0] or '', l[1]))

def main():
    import shapely, outdoors
    from geo import CITY_DIR, ROOT, N, E, S, W, fwd, to_local
    from overture_layers import name
    d = os.path.join(ROOT, '.geo', 'kelowna', 'listed'); got, day = {}, {}
    for k in LISTS: l, day[k] = fetch(k, (W, S, E, N), d); got[k] = [(f['properties'], to_local(shapely.from_geojson(json.dumps(f['geometry'])))) for f in l if f['geometry']]
    limit = shapely.box(*(float(v) for v in fwd(W, S)), *(float(v) for v in fwd(E, N))); land = shapely.union_all([g.buffer(0) for _, g in got.pop('reserves')]); shapely.prepare(land)
    _, R = outdoors.rows(); place = lambda r: to_local(shapely.from_wkb(r['geometry'])); sure = lambda r: (r.get('confidence') or 0) >= .3 and r.get('operating_status') in (None, 'open')
    have = {'school': [(name(r), place(r).representative_point()) for r in R['land_use'] if r['class'] == 'school' and name(r)],
            'library': [(name(r), place(r)) for r in R['place'] if r.get('basic_category') == 'library' and sure(r)],
            'hall': [(name(r), place(r)) for r in R['place'] if re.search(r'\b(hall|community (centre|club))\b', name(r), re.I) and sure(r)]}
    out, left = build(got, day, have, limit.contains, land.intersects)
    ids = {f'filters[orcs][$in][{i}]': o for i, o in enumerate(sorted({o for o, _ in CAMPS.values()}))}
    parks, day['bcparks'] = ask('protected-areas', {**ids, 'populate[parkFacilities][fields][0]': 'name', 'populate[parkFacilities][fields][1]': 'isActive', 'populate[parkOperation]': 'true'}, d)
    parts, _ = ask('park-features', {**{k.replace('filters', 'filters[protectedArea]'): v for k, v in ids.items()}, 'populate[protectedArea][fields][0]': 'orcs', 'populate[parkDates][populate]': 'parkDateType'}, d)
    out += camps(parks, parts, int(day['bcparks'][:4]))
    at = {m['name']: m['at'] for f in glob.glob(os.path.join(CITY_DIR, 'places', '*.json')) for m in json.load(open(f, encoding='utf8')).get('landmarks', ())}
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    with open(os.path.join(CITY_DIR, 'listed.json'), 'w', encoding='utf8') as o:
        o.write('{"note":"made by cities/kelowna/bake/listed.py",\n"read":' + row(max(day.values())) + ',\n"from":' + row(FROM) + ',\n"fires":' + row(FIRES) + ',\n"places":[\n' + ',\n'.join(map(row, out)) + '],\n"former":[\n' + ',\n'.join(row(q) for q in sorted([[m, round(p.x), round(p.y)] for m, p in have['school'] if m in FORMER] + [[m, *at[c]] for m, c in CARDS] + TWICE)) + '],\n"said":' + row(SAID) + ',\n"left":[\n' + ',\n'.join(map(row, left)) + ']}\n')
    import collections; print(collections.Counter(o['k'] for o in out), len(left), 'left out'); return out, left

if __name__ == '__main__':
    out, left = main()
    for l in left: print('left', l)
