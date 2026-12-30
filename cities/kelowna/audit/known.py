"""What the map knows of each area, in words for a visitor: how much of what is there has data (coverage), and how sure that is (confidence). Worked out from measures.json
by the rule of docs/COVERAGE-CONFIDENCE-ASSESSMENT.md, and written to static/city/coverage.json, which the page fetches when somebody asks. Needs nothing but Python:

  python3 cities/kelowna/audit/known.py            makes it again
  python3 cities/kelowna/audit/known.py --check    says whether the file still agrees with the measures, and the measures with the map in tiles.env

It has to be made again with every map release, after measure.py. An area without words is not in the file, and the file says nothing of why: it may be too small to
rate, or lie on or beside a reserve, whose community is asked first. The weather is not in it: which stations speak is worked out on the page."""
import json, os, statistics, sys
from collections import defaultdict
HERE = os.path.dirname(os.path.abspath(__file__)); CITY = os.path.join(HERE, '..'); OUT = os.path.join(CITY, 'static/city/coverage.json')
FEW = 100       # buildings: an area with fewer says too little of itself
GROUPS = ['Ground', 'Buildings', 'Streets', 'Street lights', 'Trees by the houses', 'Water', 'Names of places']
# The limits of the rule. close, far: how far off the data may be for high, and from where on it is low. Heights and ground in metres, the rest as shares
WELL, PART = .75, .25
GROUND, HEIGHTS, STREETS, TREES, LEVEL = (1.0, 3.0), (1.0, 2.0), (.90, .75), (.25, .5), 3.0

def share(a, b): return a / b if b else 0.0
def cover(x): return 'well' if x >= WELL else 'part' if x >= PART else 'little'
def off(e, limits): e = round(e, 1); return 'high' if e <= limits[0] else 'medium' if e < limits[1] else 'low'
def pc(x): return f'{min(99, 100 * x):.0f}%'
def m(x): return f'{x:.1f} m'
def listed(l): return ' and '.join(l)

def ground(u, laser, wide):
    if laser: return 'well', 'high', 'Taken from a laser survey flown in 2018.'
    if u['ground_off_m'] is None or not wide: return 'well', 'medium', 'From coarse elevation data. No laser survey here to compare it with.'
    return 'well', off(u['ground_off_m'], GROUND), f"From coarse elevation data, usually {m(u['ground_off_m'])} off."
def buildings(u):
    n = u['buildings']; own = share(n - u['height_default'], n); surveyed, written = u['height_survey'] + u['height_other'], u['height_tagged'] + u['height_floors']; say = 'All have a height of their own' if own == 1 else f'{pc(own)} have a height of their own, the rest a usual one for their size'
    if u['height_off_m'] is None or u['checked'] < .5 * n:      # the comparison has to have seen half of them
        return cover(own), 'high' if surveyed > .5 * n else 'medium' if surveyed + written > .5 * n else 'low' if u['height_default'] > .5 * n else 'not known', say + '. No survey here to compare them with.'
    f = off(u['height_off_m'], HEIGHTS); f = 'medium' if f == 'high' and surveyed + written <= .5 * n else f      # what is estimated is never high
    return cover(own), f, f"{say}. Heights are usually {m(u['height_off_m'])} off."
def streets(u):
    if u['streets_km'] < 1: return None
    s, p = share(u['streets_drawn_km'], u['streets_km']), min(1.0, share(u['streets_drawn_km'] + u['backroads_drawn_km'], u['drawn_street_km']))
    return cover(s), 'high' if p >= STREETS[0] else 'medium' if p >= STREETS[1] else 'low', f"{'All' if s >= .995 else pc(s)} of the streets in the Province's road atlas are drawn, and the atlas has {'all' if p >= .995 else 'nearly all' if p >= .9 else pc(p)} of what the map draws."
def lights(u):
    if u['drawn_street_km'] < 1: return None
    if u['spaced_lamps']: return 'little', 'low', 'No list of them is known here, so the map sets them at even spaces.'
    a = u['lamps'] / u['drawn_street_km']
    return ('well', 'medium', "From the City's own list, which was not compared with another.") if a >= 8 else ('part', 'medium', 'Some are mapped by hand.') if a >= 3 else ('not known', 'not known', 'Hardly any are drawn, and no list says whether there are any.')
def trees(u, wide):
    l, g, s = u['home_trees_listed'], u['home_trees_grown'], u['home_trees_laser']; rec = l > .5 * (l + g); how = 'Most are from a list.' if rec else 'Most are not single trees that somebody mapped: the map plants woods and gardens by itself.'
    if not wide or s < 50: return 'not known', 'medium' if rec and l + g >= 50 else 'not known', 'No laser survey here to count them against.'
    r = (l + g) / s; d = abs(r - 1); f = ('high' if d <= TREES[0] else 'medium') if rec else 'medium' if d <= TREES[1] else 'low'
    return cover(r), f, f'{l + g:,} are drawn, and a laser survey of 2018 saw {s:,}. {how}'
def water(u, levels):
    p, w = [], []
    if u['lakes']: p.append(share(u['lakes_drawn'], u['lakes'])); w.append(f"{u['lakes_drawn']} of {u['lakes']} lake{'s' * (u['lakes'] > 1)}")
    if u['creeks_km'] >= .3: p.append(share(u['creeks_drawn_km'], u['creeks_km'])); w.append(f"{u['creeks_drawn_km']:g} of {u['creeks_km']:g} km of the larger creeks")
    if not p and not u['shore']: return None
    c = cover(sum(p) / len(p)) if p else 'well'; say = f"{listed(w)} {'is' if w == ['1 of 1 lake'] else 'are'} drawn." if w else 'The shore of the lake is drawn.'
    if u['skaha']: return c, 'low', say + ' Skaha Lake is drawn about 4 m too high.'
    if not u['creeks_drawn_km'] and not u['lakes_drawn'] and not u['shore']: return 'little', None, say
    e = statistics.median(levels) if levels else 0.0
    return c, 'low' if e > LEVEL else 'medium', say + (f' The water is usually {m(e)} off in height.' if e > LEVEL else ' Depths are estimates.')
def names(u):
    if u['sights'] < 3: return 'not known', None, 'Too few sights are listed here to tell.'
    return cover(share(u['sights_named'], u['sights'])), None, f"{u['sights_named']} of {u['sights']} sights in an open list have their name on the map."

def known(M, bake):
    """{area: [[coverage, confidence or null, why] or null where there is none of it, one for each of GROUPS]}"""
    surveyed = set(bake['lidar']) | set(bake['lidar_ground']) | {a for q in bake['lidar_land'] for a in q['areas']}; levels = defaultdict(list); out = {}
    for q in M['lakes']:
        if q['drawn'] and q['laser'] is not None and q['level'] is not None: levels[q['unit']].append(abs(q['level'] - q['laser']))
    for n, u in M['units'].items():
        if n.startswith('Between') or u['buildings'] < FEW: continue
        wide = u['laser_ha'] >= .8 * u['squares_ha']
        out[n] = [list(q) if q else None for q in (ground(u, n in surveyed, wide), buildings(u), streets(u), lights(u), trees(u, wide), water(u, levels[n]), names(u))]
    return out
def pinned(): return dict(l.strip().split('=', 1) for l in open(os.path.join(CITY, 'tiles.env')) if '=' in l)['CITY_FILE']
def written():
    M = json.load(open(os.path.join(HERE, 'measures.json'), encoding='utf8')); B = json.load(open(os.path.join(CITY, 'bake.json'), encoding='utf8')); A = known(M, B)
    return M, '{"note": "made by cities/kelowna/audit/known.py",\n "map": %s, "compared": %s, "flown": 2018,\n "groups": %s,\n "areas": {\n%s\n}}\n' % (*(json.dumps(v, ensure_ascii=False) for v in (M['map'], M['compared'], GROUPS)), ',\n'.join(f'  {json.dumps(n)}: {json.dumps(A[n], ensure_ascii=False)}' for n in sorted(A)))

if __name__ == '__main__':
    M, text = written()
    if '--check' in sys.argv:
        bad = [w for w, q in (('coverage.json is not what the measures say: run known.py', not os.path.exists(OUT) or open(OUT, encoding='utf8').read() != text), (f"the measures are of {M['map']}, the map is {pinned()}: run measure.py, then grade.py and known.py", M['map'] != pinned())) if q]
        print('\n'.join(bad) or 'the words agree with the measures, and those are of the map in tiles.env'); sys.exit(bool(bad))
    open(OUT, 'w', encoding='utf8').write(text); print(f"{len(json.loads(text)['areas'])} areas, {len(text.encode()) / 1000:.0f} kB")
