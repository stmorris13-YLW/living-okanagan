"""Kelowna's hand-built landmarks, all of them, for tools/bake/bake.py. Nothing is added here: a neighbourhood has a module of its own beside
this one (downtown.py, midtown.py ...), and every module there with a `def models(Kit, _m)`, which gives a list of _m(...), is read. Local
metres, x east, n north, z up; pieces(x, n, ground) gives [(vertices, triangles, style, tint)]. The bake keeps sixteenths of a metre, so
nothing is thinner than 0.12 m."""
import importlib, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kit import Kit, LAT, LON, M_LAT, M_LON, _m

PARTS = [f[:-3] for f in sorted(os.listdir(HERE)) if f.endswith('.py') and not f.startswith('test_') and re.search(r'^def models\(', open(os.path.join(HERE, f), encoding='utf8').read(), re.M)]
MODELS, _from = [], {}
for part in PARTS:
    for m in importlib.import_module(part).models(Kit, _m):
        if m['name'] in _from: raise SystemExit(f"{m['name']} is built twice: in {_from[m['name']]}.py and in {part}.py")
        _from[m['name']] = part; MODELS.append(m)
