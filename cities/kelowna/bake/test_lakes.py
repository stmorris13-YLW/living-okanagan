"""python cities/kelowna/bake/test_lakes.py: which samples of a lake are kept (lakes.py)."""
import collections, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import lakes

def row(what, day, v, top='', bottom='', place='0500236', **more):
    return {'Location_ID': place, 'Observed_Property_ID': what, 'Medium': 'Water - Fresh', 'Fraction': 'TOTAL' if what == lakes.PHOSPHORUS else '', 'QC_Type': 'NORMAL', 'Result_Unit': 'mg/L' if what == lakes.PHOSPHORUS else 'm', 'Observed_Date_Time': day + 'T09:00-07:00', 'Result_Value': str(v), 'Detection_Condition': '', 'Depth_Upper': top, 'Depth_Lower': bottom, **more}
C, P = lakes.CLARITY, lakes.PHOSPHORUS
def kept(rows): left = collections.Counter(); return lakes.build(rows, 'x', left)['lakes'][0]['at'][0], left

# the first of spring and the last of late summer, one for a year, and nothing from between or from another lake
q, _ = kept([row(C, '2020-02-20', 14), row(C, '2020-03-10', 11), row(C, '2020-04-10', 7), row(C, '2020-06-10', 4), row(C, '2020-08-20', 8), row(C, '2020-09-08', 9.04), row(C, '2020-10-02', 10), row(C, '2021-09-01', 8.5), row(C, '2020-03-12', 1, place='0500999')])
assert q['c'] == [[[20200310, 11.0]], [[20200908, 9.0], [20210901, 8.5]]], q
# a place whose number has a letter before it is the same place
assert kept([row(C, '2020-03-10', 11, place='E500236')])[0]['c'][0] == [[20200310, 11.0]]
# clarity that cannot be; but a clear year, or a murky lake with half a metre more, stays
q, left = kept([row(C, f'20{y}-09-01', 7) for y in range(10, 16)] + [row(C, '2016-09-01', 21.3), row(C, '2017-09-01', 12)]); assert [x[1] for x in q['c'][1]] == [7, 7, 7, 7, 7, 7, 12] and left['clarity that cannot be'] == 1
q, left = kept([row(C, f'20{y}-09-01', 0.7) for y in range(10, 16)] + [row(C, '2016-09-01', 1.7)]); assert len(q['c'][1]) == 7 and not +left
# phosphorus: micrograms, from the top only; "not detected" counts where the method was fine enough
q, left = kept([row(P, '2020-03-10', 0.0057, '1.0', '10.0'), row(P, '2021-03-10', 0.006, '20.0', '45.0'), row(P, '2022-03-10', 0.1, '1.0', '10.0', Detection_Condition='NOT_DETECTED'), row(P, '2023-03-10', 0.002, '1.0', '10.0', Detection_Condition='NOT_DETECTED'), row(P, '2024-03-10', 0.006, '1.0', '10.0', Fraction='DISSOLVED')])
assert q['p'][0] == [[20200310, 5.7, 1.0, 10.0], [20230310, 2.0, 1.0, 10.0, 1]] and left['not detected, by too coarse a method'] == 1, (q, left)
# two bottles of one day: the one from more of the water, and none where one has twice the other; blanks never
q, left = kept([row(P, '2020-03-10', 0.005, '1.0', '1.0'), row(P, '2020-03-10', 0.006, '1.0', '10.0'), row(P, '2021-03-10', 0.006, '1.0', '10.0'), row(P, '2021-03-10', 0.0213, '1.0', '10.0'), row(P, '2022-03-10', 0.005, '1.0', '10.0', QC_Type='BLANK')]); assert q['p'][0] == [[20200310, 6.0, 1.0, 10.0]] and left['two of one day that do not agree'] == 1, q
print('test_lakes.py: ok')
