"""Where one can stay: hotels, motels, resorts, inns and hostels, by the one rule of docs/EAT-AND-STAY-ASSESSMENT.md. Writes cities/kelowna/static/city/stay.json.

  CITY=kelowna .geo/venv-world/bin/python cities/kelowna/bake/stay.py [--fresh]     about a minute the first time

Overture Maps says what there is; the Province's HelloBC list of June 2025 confirms it, and gives the better name and kind. Neither says what has closed. cities/kelowna/stay.json is what a person found on going through the
list one by one: names put right, what is left out and why, and what has closed. A place in "closed" is left out at every run. Run listed.py first, which fetches the outlines of the reserves (PD-13)."""
import datetime, difflib, hashlib, json, math, os, pickle, re, sys, unicodedata, urllib.parse, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', 'tools', 'bake')]
KINDS = {'hotel': 'hotel', 'motel': 'motel', 'inn': 'inn', 'resort': 'resort', 'beach_resort': 'resort', 'hostel': 'hostel'}      # Overture's own kinds; a bed and breakfast has another
SURE, YEAR, BESIDE = .95, 365, 50      # Overture's confidence, the age of a listing in days, metres from a reserve
HOME = re.compile(r"\bB ?(&|and|n) ?B\b|\bBnB\b|bed (&|and|n) breakfast|guest ?house|vacation|cottages?\b|rental|reservation|private residence|\bvillas\b|home services|homestay|airbnb|\btours?\b|transportation|marketing", re.I)
WFS, TABLE = 'https://openmaps.gov.bc.ca/geo/pub/ows?', 'WHSE_IMAGERY_AND_BASE_MAPS.GSR_HELLOBC_ACCOMMODATIONS_SVW'
CHAINS = 'marriott|hilton|ihg|wyndham|choicehotels|bestwestern|coasthotels|sandmanhotels|accentinns|hyatt|redlion|sonesta|prestigehotels|kanatainns|hihostels|bigwhite|silverstar|super8|qualityinn|slumberlodge'

plain = lambda t: re.sub(r'\s+', ' ', re.sub('[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', t or '').encode('ascii', 'ignore').decode().lower().replace('&', ' and ').replace("'", ''))).strip()
TOWNS = r'\b(west kelowna|kelowna|penticton|vernon|summerland|peachland|lake country|winfield|naramata|big white|silver ?star|okanagan|bc|canada|downtown)\b'
COMMON = r'\b(the|and|by|at|hotels?|motels?|inn|suites?|resorts?|lodge|conference|convention|cent(re|er)|wyndham|marriott|hilton)\b'
def core(n): a = plain(n); b = plain(re.sub(TOWNS, ' ', a)); return plain(re.sub(COMMON, ' ', b)) or b or a
def same(a, b): x, y = core(a), core(b); return x == y or x.replace(' ', '') == y.replace(' ', '') or min(len(x), len(y)) >= 4 and (set(x.split()) <= set(y.split()) or set(y.split()) <= set(x.split()) or difflib.SequenceMatcher(None, x, y).ratio() >= .88)
def street(a):
    """house number and the first word of the street, without the unit"""
    w = [re.sub(r'^(\d+)(st|nd|rd|th)$', r'\1', q) for q in re.sub(r'\bhighway\b|\bbc (?=\d)', 'hwy ', plain(a)).split() if q not in ('unit', 'suite', 'ste')]
    i = next((i for i, q in enumerate(w[:-1]) if re.match(r'^\d{2,5}[a-z]?$', q) and not re.match(r'^\d{3,5}$', w[i + 1])), 0 if len(w) > 1 and w[0].isdigit() else None); return None if i is None else ' '.join(w[i:i + (3 if w[i + 1] == 'hwy' else 2)])
def tidy(n):
    """a name of HelloBC without what it adds to it: "Hotel Zed - Kelowna", "Oasis Inn (formerly Chinook & Oasis Motel)" """
    n = re.sub(r'\s*\((formerly|YHA)[^)]*\)|\s+- by .*$|, an IHG Hotel$|, Vernon$', '', n); return re.sub(r'\s+- (Kelowna|Penticton|Vernon|Naramata|Big White)\b', '', n).strip()
def page(name, l):
    """the first of these pages whose address fits the name, or is that of a chain; without what follows a question mark"""
    w = [q for q in core(name).split() if len(q) > 3] + [core(name).replace(' ', '')]
    for u in l:
        s = urllib.parse.urlsplit(u or '')
        if s.scheme in ('http', 'https') and not re.search('tripadvisor|visitpenticton|facebook|members.shaw', s.netloc) and (re.search(CHAINS, s.netloc) or any(q in plain(s.netloc + s.path).replace(' ', '') for q in w)): return urllib.parse.urlunsplit((s.scheme, s.netloc, s.path, '', ''))
    return ''
def address(a):
    a = re.sub(r'^(Big White Ski Resort|Silver Star Mountain), ', '', a); a = re.sub(r'\b(Hwy|HWY|BC)[ -]?97 ?(N?)\b', lambda m: 'Highway 97' + (m[2] and ' N'), a); a = re.sub(r'^(\d+) ?- ?(?=\d)', r'\1 ', a); return re.sub(r'\b(St|Ave)\.', r'\1', a).strip()
def hello(d):
    if 'B&B' in d or 'Camp' in d or 'Parks' in d or 'Cabin' in d and 'Hotel' not in d and 'Resort' not in d: return ''
    return next((w.lower() for w in ('Hotel', 'Motel', 'Resort', 'Hostel') if w in d), '')

def overture(d, fresh):
    f, v = os.path.join(d, 'place.pkl'), os.path.join(d, 'place-release'); os.makedirs(d, exist_ok=True)
    if fresh or not os.path.exists(v):
        from overture_layers import fetch, release
        rel = release(); _, l = fetch('places', 'place', rel); l = [r for r in l if ((r.get('taxonomy') or {}).get('hierarchy') or [''])[0] == 'lodging' or (r.get('taxonomy') or {}).get('primary') in KINDS]; pickle.dump(l, open(f, 'wb')); open(v, 'w').write(rel)
    return open(v).read().strip(), pickle.load(open(f, 'rb'))
def hellobc(d, fresh):
    f = os.path.join(d, 'hellobc.json')
    if fresh or not os.path.exists(f):
        from geo import N, E, S, W
        q = dict(service='WFS', version='2.0.0', request='GetFeature', typeName=f'pub:{TABLE}', outputFormat='application/json', srsName='EPSG:4326', CQL_FILTER=f'LONGITUDE BETWEEN {W} AND {E} AND LATITUDE BETWEEN {S} AND {N}')
        with urllib.request.urlopen(urllib.request.Request(WFS + urllib.parse.urlencode(q), headers={'User-Agent': 'open-data-client/1.0'}), timeout=90) as r: b = r.read()
        got = json.loads(b); assert got['numberMatched'] == len(got['features']), 'not all of it came'; os.makedirs(d, exist_ok=True); open(f, 'wb').write(b)
    return [q['properties'] for q in json.load(open(f, encoding='utf8'))['features']]

def main(fresh=False):
    import shapely
    from geo import CITY_DIR, ROOT, to_local
    G = os.path.join(ROOT, '.geo', 'kelowna'); reserves = os.path.join(G, 'listed', 'reserves.json'); assert os.path.exists(reserves), 'run listed.py first: it fetches the outlines of the reserves'
    rel, rows = overture(os.path.join(G, 'overture', 'rows'), fresh); H = hellobc(os.path.join(G, 'listed'), fresh); own = json.load(open(os.path.join(CITY_DIR, 'stay.json'), encoding='utf8')); since = (datetime.date.fromisoformat(rel[:10]) - datetime.timedelta(days=YEAR)).isoformat()
    land = shapely.union_all([to_local(shapely.from_geojson(json.dumps(f['geometry']))).buffer(0) for f in json.load(open(reserves, encoding='utf8'))['features'] if f['geometry']]).buffer(BESIDE); shapely.prepare(land); meet = lambda x, y: math.dist(x['at'], y['at'])
    P = []
    for r in rows:
        q = to_local(shapely.from_wkb(bytes(r['geometry']))); a = (r['addresses'] or [{}])[0]; src = (r['sources'] or [{}])[0]
        if not land.intersects(q): P.append(dict(id=r['id'], n=r['names']['primary'], k=KINDS.get((r['taxonomy'] or {}).get('primary'), ''), at=(q.x, q.y), a=a.get('freeform') or '', t=a.get('locality') or '', c=r['confidence'], u=r['websites'] or [], shut=r.get('operating_status') not in (None, 'open'), new=str(src.get('update_time') or '')[:10] >= since))
    L = []
    for h in H:
        q = to_local(shapely.points(h['LONGITUDE'], h['LATITUDE']))
        if not land.intersects(q): L.append(dict(n=h['OCCUPANT_NAME'], k=hello(h['DESCRIPTION']), at=(q.x, q.y), a=h['STREET_ADDRESS'] or '', t=h['LOCALITY'] or '', u=h['WEBSITE_URL'] or ''))
    def partner(h, pool):
        c = [(-r['c'], meet(h, r), r['id'], r) for r in pool if (meet(h, r) < 400 or street(h['a']) and street(h['a']) == street(r['a']) and meet(h, r) < 5000) and same(h['n'], r['n'])]; return min(c)[3] if c else None
    for h in L:     # the homes of HelloBC tell which of Overture's hotels are homes
        r = partner(h, P)
        if r: r['h' if h['k'] or r['n'] in own['keep'] else 'home'] = h
    gone = lambda r: any(street(r['a']) == street(a) for _, a, *_ in own['out']) or any(same(r['n'], n) and street(r['a']) == street(a) for n, a, *_ in own['closed'])     # what is left out stays out under an older name at the same address
    ok = [r for r in P if not r['shut'] and 'home' not in r and not HOME.search(r['n']) and re.match(r'^\s*#?\w{0,5}[\s,\-–]*\d', r['a']) or 'h' in r and not r['shut'] and not HOME.search(r['n'])]
    ok = [r for r in ok if ('h' in r and r['c'] >= .5 or r['k'] and r['c'] >= SURE and r['new']) and not gone(r)]
    out = []
    for r in sorted(ok, key=lambda r: ('h' not in r, -r['c'], r['id'])):     # once each: the same name near by, or the same address
        if not any(meet(r, o) < 200 and same(r['n'], o['n']) or street(r['a']) and street(r['a']) == street(o['a']) and meet(r, o) < 3000 for o in out): out.append(r)
    for n, k, a, t, u in own['add']:
        h = next(h for h in L if tidy(h['n']) == n); assert h['k'], n; out.append(dict(id='hellobc ' + n, n=n, k=k, at=h['at'], a=a, t=t, u=[u], h=dict(h, a=a, t=t, k=k), c=0))
    names = {(plain(n), street(a)): s for n, a, *s in own['names']}; used = set(); S = []
    for r in out:
        h = r.get('h'); key = (plain(r['n']), street(r['a'])); used |= {key} & set(names); say = [*names.get(key, []), '', '', '', ''][:4]; n = say[0] or (tidy(h['n']) if h else r['n']); a, t = say[1] or address((h or r)['a']), re.sub(r' (Ski|Mountain) Resort$', '', say[2] or (h or r)['t'])
        S.append([n, (h or r)['k'] or r['k'], round(r['at'][0]), round(r['at'][1]), a if not t or t in a else f'{a}, {t}', say[3] or page(n, [h['u'] if h else '', *r['u']]), (1 if r['c'] else 0) + (2 if h else 0), hashlib.sha256(r['id'].encode()).hexdigest()[:8]])
    assert used == set(names), ('a name put right that is no longer there', set(names) - used); S.sort(key=lambda s: s[7])     # by chance, and the same for everybody: an order by name would favour the letter A
    row = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    with open(os.path.join(CITY_DIR, 'static', 'city', 'stay.json'), 'w', encoding='utf8') as o: o.write('{"note":"made by cities/kelowna/bake/stay.py",\n"release":' + row(rel[:10]) + ',\n"stays":[\n' + ',\n'.join(map(row, S)) + '\n]}\n')
    print(rel, len(P), 'places to stay of any kind off reserves,', len(ok), 'by the rule,', len(S), 'shown'); return S, L, P

if __name__ == '__main__':
    S, L, P = main('--fresh' in sys.argv)
    if '--list' in sys.argv: print('\n'.join(' | '.join(map(str, s)) for s in sorted(S, key=lambda s: (s[4].split(', ')[-1], s[0])))); print('of HelloBC, not shown:', [h['n'] for h in L if h['k'] and not any(same(h['n'], s[0]) and math.dist(h['at'], s[2:4]) < 800 for s in S)])
