"""python cities/kelowna/bake/test_district.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from district import NOT, THEIRS, length
assert length([(1935, 1936)]) == 1935 and length([(585, 500), (430, 426)]) == 1015        # one piece; two, each with its own
assert length([(2650, 1300), (2650, 1431)]) == 2650                                       # each states the whole
assert length([(1020, 1010), (430, 215), (430, 218)]) == 1450                             # one of each kind
assert length([(None, 50)]) is None and length([(500, 50)]) is None                       # not said, or not this line
assert THEIRS.search('sntsk\u2018il\u2019nt\u0259nTrail') and not THEIRS.search("Coyote Trail") and NOT.search('Fire Access Road')
print('ok')
