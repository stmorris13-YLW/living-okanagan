"""Tests for bridge.py and the deck it carries. Run: .geo/venv-world/bin/python cities/kelowna/bake/test_bridge.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '../../../tools/bake')]
import numpy as np
import bridge as B
from kit import Kit, _m
from solids import Deck

WATER = 342.0; D = Deck(B.SAID, WATER); M = B.models(Kit, _m)[0]; MID = D.a + D.u * D.long / 2 + D.v * D.middle
def parts(): return [(np.asarray(v), np.asarray(t).reshape(-1, 3)) for v, t, _, _ in M['pieces'](*MID, WATER)]
def over(a, b, across=(-13.2, 13.2)):
    """how high the corners of the model stand above the water between a and b metres along it"""
    V = np.vstack([v for v, _ in parts()]); s, o = D.along(V[:, 0], V[:, 1]); o = o - D.middle; return V[(s >= a) & (s <= b) & (o >= across[0]) & (o <= across[1]), 2] - WATER

def test_the_deck_is_as_the_survey_has_it():
    z = lambda s: float(D.above(s)); assert abs(D.long - 1065) < 1 and abs(max(D.Z) - 22) < .3 and 240 <= D.S[D.Z.argmax()] <= 280      # the top, near the west end
    assert all(abs(z(s) - 2.7) < .15 for s in range(660, 900, 20)) and 6 < z(D.long) < 7.5      # low on the pontoons, and up again to Kelowna
    assert np.abs(np.diff(D.above(np.arange(0, D.long)))).max() < .08      # no steeper than 8 in 100

def test_boats_go_under_the_west_end():
    """18 m from the water to the underside of the highest span, and nothing in the water between two piers"""
    a, b = sorted(B.PIERS)[-2:]; V = over(a + 5, b - 5); assert len(V) and V.min() > 17.5, V.min()

def test_it_stands_on_something():
    assert len(B.PIERS) == 5 and abs(B.AFLOAT[1] - B.AFLOAT[0] - 690) < 1 and abs(D.long - B.AFLOAT[1] + 12 - 54) < 6
    for p in B.PIERS: assert over(p - 4, p + 4).min() < 0
    for s in range(340, 1010, 60): assert over(s - 45, s + 45).min() < 0      # a pontoon

def test_the_model_keeps_to_the_deck():
    V = np.vstack([v for v, _ in parts()]); s, o = D.along(V[:, 0], V[:, 1]); top = V[:, 2] - D.at(V[:, 0], V[:, 1]); o = o - D.middle
    assert np.abs(o).max() < 13.3 and -20 < s.min() and s.max() < D.long + 2
    road = (np.abs(o) > 1.2) & (np.abs(o) < 9.5) & (s > 0); assert top[road & (top < 5)].max() < .05      # nothing stands on the lanes

def test_solids_are_closed_and_face_out():
    for i, (v, t) in enumerate(parts()): w = (v - v.mean(0))[t]; assert np.einsum('ij,ij->', w[:, 0], np.cross(w[:, 1], w[:, 2])) > 0, i
    assert sum(len(t) for _, t in parts()) < 15000

def test_it_is_seen_from_both_ends():
    """a tile is drawn when a ball of 740 m round its middle is in view: whatever stands beyond would come and go as one looks about"""
    for v, _ in parts():
        c = (v[:, :2].min(0) + v[:, :2].max(0)) / 2; at = (np.floor(c / 1000) + .5) * 1000; assert np.hypot(*(v[:, :2] - at).T).max() < 740, c

def test_a_click_finds_the_bridge_and_not_the_lake():
    assert all(max(b[2] - b[0], b[3] - b[1]) < 100 for b in M['boxes']); x = [b[0] for b in M['boxes']]; assert len(x) > 8 and min(b[0] for b in M['boxes']) + MID[0] > -1660 and max(b[2] for b in M['boxes']) + MID[0] < -500

def test_every_lamp_shines_where_its_head_is():
    V = np.vstack([v for v, _ in parts()]); L = np.array(M['lamps']); assert len(L) == 2 * len(B.LIT) >= 30
    for a, b, up in L: d = np.linalg.norm(V - [MID[0] + a, MID[1] + b, WATER + up], axis=1); assert d.min() < .8, d.min()

if __name__ == '__main__':
    for n, f in list(globals().items()):
        if n.startswith('test_'): f(); print('ok', n)
