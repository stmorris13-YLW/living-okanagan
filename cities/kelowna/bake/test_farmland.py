"""python -m unittest: how the outline of the farmland is made (farmland.py)."""
import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shapely
from farmland import outline
B = shapely.box

class Outline(unittest.TestCase):
    def test_areas_that_touch_are_one(self): self.assertAlmostEqual(sum(q.length for q in outline([B(0, 0, 500, 500), B(500, 0, 1000, 500)], B(5000, 5000, 5001, 5001), B(-99, -99, 2000, 2000))), 3000, 3)
    def test_nothing_on_a_reserve_nor_along_its_border(self):
        reserve = B(400, -100, 900, 900); lines = outline([B(0, 0, 1000, 500)], reserve, B(-99, -99, 2000, 2000)); self.assertTrue(lines)
        for q in lines: self.assertGreaterEqual(q.distance(reserve), 4.9)
    def test_the_edge_of_the_map_is_no_line(self): self.assertAlmostEqual(sum(q.length for q in outline([B(0, 0, 1000, 500)], B(5000, 5000, 5001, 5001), B(-99, -99, 600, 900))), 1700, 3)

if __name__ == '__main__': unittest.main()
