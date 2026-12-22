import unittest
from kit_count import check

class Packing(unittest.TestCase):
    def test_equal(self):
        self.assertEqual(check([2, 3], 5), "packed=5 target=5 result=ready")
    def test_one_short(self):
        self.assertEqual(check([2, 2], 5), "packed=4 target=5 result=short")
    def test_negative_count(self):
        with self.assertRaisesRegex(ValueError, "nonnegative"):
            check([-1], 5)

if __name__ == "__main__":
    unittest.main()
