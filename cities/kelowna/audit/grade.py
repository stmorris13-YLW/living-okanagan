"""Grades the map area by area from measures.json, ranks the gaps, and writes both into docs/COVERAGE-AUDIT.md and grades.csv. Needs nothing but Python:

  python3 cities/kelowna/audit/grade.py            makes them again
  python3 cities/kelowna/audit/grade.py --check    says whether the files still agree with the measures

A to E, by rules written out below and in the report. "?" is what could not be graded, and why is in the report; "-" is what an area has none of."""
import csv, io, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); REPORT = os.path.join(HERE, '../../../docs/COVERAGE-AUDIT.md')

# What is being built on branches that are not on main. Written by hand from the branches themselves on 25 December 2026
UNDER_WAY = {'branch': 'claude/magical-brahmagupta-rc30dv', 'at': '1847d27', 'who': 'WS-NORTHEND',
             'what': {'North End': ['Heights', 'Close-up', 'Outlines', 'Trees', 'Ground'], **{n: ['Ground'] for n in ('Downtown Kelowna', 'Pandosy Village', 'Capri Landmark', 'Midtown', 'Rutland', 'Lower Mission')}}}

def step(v, cuts):
    """the letter of a number, by the least it takes for an A, a B, a C and a D"""
    return next((l for l, c in zip('ABCD', cuts) if v >= c), 'E')
def lower(g, by=1): return g if g not in 'ABCDE' else 'ABCDE'[min(4, 'ABCDE'.index(g) + by)]
def share(a, b): return a / b if b else 0.0

# how much is known by each way of knowing: 4 surveyed, 3 mapped by hand or counted, 2 estimated by a machine from pictures, 1 a default
KNOWN = {'survey': 4, 'tagged': 3, 'floors': 3, 'other': 3, 'image': 2, 'default': 1}
def outlines(u):
    n = u['outlines_survey'] + u['outlines_mapped'] + u['outlines_machine']
    return '-' if not n else step((4 * u['outlines_survey'] + 3 * u['outlines_mapped'] + 2 * u['outlines_machine']) / n, (3.5, 2.75, 2.0, 1.0))
def heights(u): return '-' if not u['buildings'] else step(sum(k * u['height_' + m] for m, k in KNOWN.items()) / u['buildings'], (3.5, 2.5, 1.6, 1.0))
def streets(u):
    if u['streets_km'] < 1: return '-'
    g = step(share(u['streets_drawn_km'], u['streets_km']), (.98, .95, .9, .75)); return g if u.get('detail') else max(g, 'B')      # only a neighbourhood drawn up close has its real kerbs
def lights(u):
    if u['drawn_street_km'] < 1: return '-'
    a = u['lamps'] / u['drawn_street_km']; return ('C' if u.get('spaced_lamps') else 'A') if a >= 8 else 'C' if a >= 3 else '?'
def trees(u):
    """within 25 m of a house: how many of the treetops the laser survey saw are drawn, and how many of those are trees somebody has listed one by one"""
    if u['laser_ha'] < .8 * u['squares_ha'] or u['home_trees_laser'] < 50: return '?'
    one, all_ = u['home_trees_listed'] / u['home_trees_laser'], (u['home_trees_listed'] + u['home_trees_grown']) / u['home_trees_laser']
    return 'A' if one >= .5 else 'B' if one >= .25 else 'C' if .5 <= all_ <= 1.5 else 'D' if .25 <= all_ <= 3 else 'E'
def ground(u):
    """how far its shape is from the laser survey's; one grade less where the whole of it lies more than 3 m too high or too low"""
    if u['ground_shape_m'] is None: return '?'
    g = 'ABCDE'[sum(u['ground_shape_m'] > c for c in (.5, 1.0, 2.0, 3.5))]; return lower(g) if abs(u['ground_bias_m']) > 3 else g
def water(u):
    """lakes and creeks drawn, of those the Province has. No A: the depth and the banks are estimates everywhere"""
    parts = ([share(u['lakes_drawn'], u['lakes'])] if u['lakes'] else []) + ([share(u['creeks_drawn_km'], u['creeks_km'])] if u['creeks_km'] >= .3 else [])
    if not parts: return ('C' if u.get('skaha') else 'B') if u.get('shore') else '-'
    g = max('B', step(sum(parts) / len(parts), (.95, .75, .5, .25))); return max(g, 'C') if u.get('skaha') else g
def places(u): return '-' if u['sights'] < 3 else step(share(u['sights_named'], u['sights']), (.8, .6, .4, .2))
NEAR = {'weather': 5.0, 'gauge': 5.0, 'camera': 5.0, 'air': 10.0}     # kilometres
def instruments(u):
    if 'km_weather' not in u: return '-'
    return step(sum(u['km_' + k] <= d for k, d in NEAR.items()) + (share(u['homes_by_bus'], u['homes']) >= .5), (5, 4, 3, 2))
def close_up(u):
    if u.get('detail'): return 'A' if u['landmarks'] >= 3 else 'B'
    return 'C' if u['landmarks'] >= 3 else 'D' if u['landmarks'] or u['props'] >= u['ha'] else 'E'

# the things graded, and what each weighs for those who live there and for those who come to look. The weights are a judgement
ASPECTS = [('Outlines', outlines, 1.0, 1.0), ('Heights', heights, 2.0, 1.5), ('Streets', streets, 3.0, 1.0), ('Lights', lights, 1.0, .5), ('Trees', trees, 1.5, 1.5), ('Ground', ground, 1.5, 1.5),
           ('Water', water, 1.0, 2.0), ('Places', places, 1.5, 3.0), ('Instruments', instruments, 1.5, 1.0), ('Close-up', close_up, 2.0, 3.0)]
ENOUGH = 1      # a B is good enough: only what falls short of it is a gap
def between(n): return n.startswith('Between')

def grades(M):
    out = {}
    for n, u in M['units'].items():
        g = {a: f(u) for a, f, _, _ in ASPECTS}
        if between(n): g['Close-up'] = g['Instruments'] = '-'
        out[n] = g
    return out
def under_way(n, aspect): return aspect in UNDER_WAY['what'].get(n, [])
def gaps(M, G, even=False):
    """[(town, aspect, residents' score, visitors' score, areas, homes, sights)]: over a town's areas, how far each falls short times the homes, or the sights, in it"""
    U, sums = M['units'], {}; homes, sights = (sum(u[k] for u in U.values()) for k in ('homes', 'sights'))
    for n, g in G.items():
        for a, _, r, v in ASPECTS:
            if g[a] not in 'ABCDE' or under_way(n, a): continue
            short = max(0, 'ABCDE'.index(g[a]) - ENOUGH)
            if not short: continue
            if even: r = v = 1.0
            t = sums.setdefault((U[n].get('town') or n, a), [0.0, 0.0, [], 0, 0]); t[0] += 100 * r * short * U[n]['homes'] / homes; t[1] += 100 * v * short * U[n]['sights'] / sights; t[2].append(n); t[3] += U[n]['homes']; t[4] += U[n]['sights']
    return [(*k, *v) for k, v in sums.items()]
def ranked(rows, by): return sorted(rows, key=lambda r: (-r[by], r[0], r[1]))

def table(head, rows): return '\n'.join(['| ' + ' | '.join(head) + ' |', '|' + '---|' * len(head)] + ['| ' + ' | '.join(str(c) for c in r) + ' |' for r in rows])
def cell(n, a, g): return g + '*' if under_way(n, a) else g
def tables(M):
    G = grades(M); U = M['units']; names = [a for a, *_ in ASPECTS]; T = {}
    order = sorted(U, key=lambda n: (between(n), U[n].get('town') == 'Outside the towns', U[n].get('town') or '', n if not between(n) else ''))
    T['grades'] = table(['Town', 'Area', 'Homes', *names], [[U[n].get('town') or '', n, f"{U[n]['homes']:,}", *(cell(n, a, G[n][a]) for a in names)] for n in order])
    real = [n for n in U if not between(n)]
    T['spread'] = table(['', *'ABCDE', '?', '-'], [[a, *(sum(G[n][a] == l for n in real) for l in 'ABCDE?-')] for a in names])
    say = dict(survey='City survey, in the neighbourhoods drawn up close', tagged='a mapper\'s own figure in OpenStreetMap', floors='floors counted', image='estimated by machine from pictures (Microsoft)', default='a default for its size and kind: nothing is known', other='set by a rule for one building, or a model')
    T['heights'] = table(['Where the height comes from', 'Buildings', 'Share', 'Usual error', 'One in ten is off by more than', 'Leans'], [[say[k], f"{m['buildings']:,}", f"{100 * m['buildings'] / sum(q['buildings'] for q in M['method'].values()):.1f}%", f"{m['off_m']:.1f} m", f"{m['off_p90_m']:.1f} m", 'neither way' if abs(m['bias_m']) < .3 else f"{abs(m['bias_m']):.1f} m too {'high' if m['bias_m'] > 0 else 'low'}"] for k, m in M['method'].items()])
    rows = gaps(M, G); rr, vv = ranked(rows, 2), ranked(rows, 3); where = lambda r: f"{r[0]}: {r[1].lower()}"
    T['residents'] = table(['', 'Gap', 'Score', 'Areas', 'Homes'], [[i + 1, where(r), f'{r[2]:.1f}', len(r[4]), f'{r[5]:,}'] for i, r in enumerate(rr[:15])])
    T['visitors'] = table(['', 'Gap', 'Score', 'Areas', 'Sights'], [[i + 1, where(r), f'{r[3]:.1f}', len(r[4]), f'{r[6]:,}'] for i, r in enumerate(vv[:15])])
    flat = gaps(M, G, even=True); same = lambda by, a: len({r[:2] for r in a[:10]} & {r[:2] for r in ranked(flat, by)[:10]}); T['steady'] = f'With every weight set to one, {same(2, rr)} of the first ten for residents and {same(3, vv)} of the first ten for visitors stay in the first ten.'
    return T, G
def sheet(M, G):
    f = io.StringIO(); w = csv.writer(f, lineterminator='\n'); names = [a for a, *_ in ASPECTS]; keys = [k for k in dict.fromkeys(k for u in M['units'].values() for k in u) if k != 'town']; w.writerow(['town', 'area', *names, 'under way', *keys])
    for n, u in M['units'].items(): w.writerow([u.get('town') or '', n, *(G[n][a] for a in names), ' '.join(UNDER_WAY['what'].get(n, [])), *('' if u.get(k) is None else u[k] for k in keys)])
    return f.getvalue()
def filled(text, T):
    for k, v in T.items():
        a, b = f'<!-- {k} -->', f'<!-- end {k} -->'
        if a not in text: continue
        i, j = text.index(a) + len(a), text.index(b); text = text[:i] + '\n' + v + '\n' + text[j:]
    return text

if __name__ == '__main__':
    M = json.load(open(os.path.join(HERE, 'measures.json'), encoding='utf8')); T, G = tables(M); files = {os.path.join(HERE, 'grades.csv'): sheet(M, G)}
    if os.path.exists(REPORT): files[REPORT] = filled(open(REPORT, encoding='utf8').read(), T)
    if '--check' in sys.argv:
        old = [f for f, t in files.items() if not os.path.exists(f) or open(f, encoding='utf8').read() != t]; print('out of step: ' + ', '.join(os.path.relpath(f) for f in old) if old else 'the report and the table agree with the measures'); sys.exit(bool(old))
    for f, t in files.items(): open(f, 'w', encoding='utf8').write(t)
    if '--show' in sys.argv: print('\n\n'.join(f'{k}\n{v}' for k, v in T.items()))
