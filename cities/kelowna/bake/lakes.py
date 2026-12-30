"""How clear the five lakes were, and how much phosphorus was in them, year by year: writes cities/kelowna/static/city/lakes.json from the Province's samples (EnMoDS).

  .geo/venv-world/bin/python cities/kelowna/bake/lakes.py [--fresh]     some seconds; --fresh fetches the four files again, 2 GB and more, of which the eight places are kept

One place in open water for each part of a lake: docs/WATER-QUALITY-ASSESSMENT.md says why these, and which of the Province's own reports the numbers were held against.
Two times of the year, once each: the first sample of March and April, and the last from the middle of August to the end of September. Nothing is averaged, neither over a year nor over a lake.
What is left out, each counted when it runs:
  blanks and second bottles (QC_Type other than NORMAL);
  phosphorus "not detected" by a method that sees no less than 0.01 mg/L, as in about 1996 to 2001: it says nothing here;
  (by a finer method it stays, marked: it was less than that)
  phosphorus not from the top of the lake: from 2 m down at most, to 20 m at most;
  two bottles of one day and depth of which one has twice as much as the other: nobody can tell which is right;
  clarity of more than twice what is usual at that place and time of the year (the median), and more than 2 m over it: three readings, two of them over 20 m in lakes that never show it again. Such a value stands
  in May 2024 too, 17.1 m in Armstrong Arm, and the Province's own report of that year left it out: its highest there is 6.2 m."""
import collections, csv, datetime, json, os, statistics, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); GEO = os.path.join(HERE, '..', '..', '..', '.geo', 'kelowna', 'lakes'); OUT = os.path.join(HERE, '..', 'static', 'city', 'lakes.json')
FILES = {'now': '84ed1220-bd51-40a8-9f29-d916144e2dfe', 'y2': '6edecb56-d06a-4b2e-9ab0-48584eba3df0', 'y5': '55e77e5a-ea9d-41e3-ab98-473fafabb0d6', 'old': 'd88adc20-297e-4585-8de9-76a6342dd8e7'}
URL = 'https://coms.api.gov.bc.ca/api/v1/object/%s?download=proxy'
LAKES = [('Okanagan Lake', [('0500236', 'Off Kelowna'), ('0500454', 'North of Summerland'), ('0500730', 'North of Okanagan Centre'), ('0500239', 'Armstrong Arm')]), ('Skaha Lake', [('0500615', 'Opposite Gillies Creek')]),
         ('Kalamalka Lake', [('0500847', 'Deep basin')]), ('Wood Lake', [('0500848', 'Deep basin')]), ('Ellison Lake', [('0500265', 'Middle of the lake')])]
ABOUT = {'by': ['Province of British Columbia, EnMoDS', 'https://catalogue.data.gov.bc.ca/dataset/bc-environmental-monitoring-data-system-results'],     # what the page says of the source, and where it sends people for what a sample does not say
         'note': 'The Province marks most of its results as preliminary.',
         'ask': [['Beaches: Interior Health', 'https://www.interiorhealth.ca/health-and-wellness/environmental-health-and-hazards/public-beaches'], ['Invasive mussels: Province of British Columbia', 'https://www2.gov.bc.ca/gov/content/invasive-mussels']]}
PLACES = {i for _, l in LAKES for i, _ in l}
CLARITY, PHOSPHORUS = 'Extinction Depth (len.)', 'Phosphorus Total (fl. conc.)'     # the first is what the Province calls the depth at which a white disc is lost to sight
SEASONS = [('0301', '0430', 0), ('0815', '0930', -1)]     # which of several samples counts: the first of spring, the last of late summer

def place(r): return r['Location_ID'].lstrip('E').zfill(7)
def fetch():
    os.makedirs(GEO, exist_ok=True)
    for name, key in FILES.items():
        with urllib.request.urlopen(urllib.request.Request(URL % key, headers={'user-agent': 'open-data-client/1.0'}), timeout=120) as r, open(os.path.join(GEO, name + '.part'), 'w', newline='', encoding='utf8') as f:
            rows = csv.DictReader((line.decode('utf-8-sig') for line in r)); w = csv.DictWriter(f, rows.fieldnames); w.writeheader(); n = 0
            for x in rows:
                if place(x) in PLACES: w.writerow(x); n += 1
        os.replace(os.path.join(GEO, name + '.part'), os.path.join(GEO, name + '.csv')); print(name, n, 'results', flush=True)

def sound(rows, left):
    """{(place, 'c' or 'p'): [(day, value, top, bottom, less than that), ...]}, by day: metres of clarity, micrograms of phosphorus in a litre"""
    out = collections.defaultdict(list)
    for r in rows:
        what = {CLARITY: 'c', PHOSPHORUS: 'p'}.get(r['Observed_Property_ID']); i = place(r)
        if i not in PLACES or not what or r['Medium'] != 'Water - Fresh' or (what == 'p' and r['Fraction'] != 'TOTAL'): continue
        if r['QC_Type'] != 'NORMAL': left['a blank or a second bottle'] += 1; continue
        assert r['Result_Unit'] == {'c': 'm', 'p': 'mg/L'}[what], r['Result_Unit']; day, v = int(r['Observed_Date_Time'][:10].replace('-', '')), float(r['Result_Value'])
        if v <= 0: left['nothing measured'] += 1; continue
        if what == 'c': out[i, 'c'].append((day, v, None, None, False)); continue
        if r['Detection_Condition'] == 'NOT_DETECTED' and v >= 0.01: left['not detected, by too coarse a method'] += 1; continue
        if not r['Depth_Upper'] or not r['Depth_Lower'] or float(r['Depth_Upper']) > 2 or float(r['Depth_Lower']) > 20: left['phosphorus from deeper down'] += 1; continue
        out[i, 'p'].append((day, round(v * 1000, 1), float(r['Depth_Upper']), float(r['Depth_Lower']), r['Detection_Condition'] == 'NOT_DETECTED'))
    return {k: single(sorted(set(l)), left) for k, l in out.items()}
def single(l, left):
    """one value for a day: of two that nearly agree the one from more of the water, or else the first; none where one is twice the other"""
    days = collections.defaultdict(list); [days[x[0]].append(x) for x in l]; out = []
    for _, q in sorted(days.items()):
        v = [x[1] for x in q]
        if max(v) >= 2 * min(v): left['two of one day that do not agree'] += 1; continue
        out.append(max(q, key=lambda x: (x[3] or 0) - (x[2] or 0)))
    return out
def yearly(l, season, clarity, left):
    a, b, which = season; q = [x for x in l if int(a) <= x[0] % 10000 <= int(b)]
    if clarity and q:
        usual = statistics.median(x[1] for x in q); far = [x for x in q if x[1] > 2 * usual and x[1] > usual + 2]; left['clarity that cannot be'] += len(far); [print('  left out:', x[0], x[1], 'm, usual', usual) for x in far]; q = [x for x in q if x not in far]
    years = collections.defaultdict(list); [years[x[0] // 10000].append(x) for x in q]; return [sorted(v)[which] for _, v in sorted(years.items())]
def short(x): return [x[0], round(x[1], 1)] + ([round(x[2], 1), round(x[3], 1)] if x[3] is not None else []) + ([1] if x[4] else [])

def build(rows, read, left):
    s = sound(rows, left); lakes = []
    for name, places in LAKES:
        l = []
        for i, n in places:
            c, p = ([yearly(s.get((i, k), []), q, k == 'c', left) for q in SEASONS] for k in 'cp'); l.append({'n': n, 'c': [[short(x) for x in q] for q in c], 'p': [[short(x) for x in q] for q in p]})
        lakes.append({'n': name, 'at': l})
    return {'read': read, 'lakes': lakes}

if __name__ == '__main__':
    if '--fresh' in sys.argv or not all(os.path.exists(os.path.join(GEO, f + '.csv')) for f in FILES): fetch()
    rows = [r for f in FILES for r in csv.DictReader(open(os.path.join(GEO, f + '.csv'), encoding='utf-8-sig'))]; left = collections.Counter()
    read = datetime.date.fromtimestamp(os.path.getmtime(os.path.join(GEO, 'now.csv'))).isoformat() if '--fresh' in sys.argv else (json.load(open(OUT))['read'] if os.path.exists(OUT) else '2026-12-29')
    d = build(rows, read, left); open(OUT, 'w', encoding='utf8').write(json.dumps({'read': d['read'], **ABOUT}, ensure_ascii=False)[:-1] + ',"lakes":[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in d['lakes']) + '\n]}\n')
    for k, v in left.most_common(): print(f'left out, {k}: {v}')
    for x in d['lakes']:
        for p in x['at']: print(x['n'], '|', p['n'], '| clarity', [len(q) for q in p['c']], 'years, last', p['c'][1][-1], '| phosphorus', [len(q) for q in p['p']], p['p'][1][-1])
    print(os.path.getsize(OUT), 'bytes')
