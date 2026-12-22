"""Default tests deliberately fail against the blank learner starter."""
import sys
import unittest

if sys.argv[1:] == ["reference"]:
    from reference import decide
    del sys.argv[1]
else:
    from starter import decide

class RoutingTest(unittest.TestCase):
    def test_known_supported(self):
        self.assertEqual(decide({"queue":"billing","source":"policy-r2","score":75},{"policy-r2"}),("billing","supported"))
    def test_unknown_source(self):
        self.assertEqual(decide({"queue":"status","source":"old-r1","score":99},{"policy-r2"}),("review","unsupported"))
    def test_bad_number(self):
        self.assertEqual(decide({"queue":"status","source":"ok","score":True},{"ok"}),("review","shape"))
        self.assertEqual(decide([],{"ok"}),("review","shape"))
    def test_threshold_boundary(self):
        item={"queue":"billing","source":"policy-r2","score":70}
        self.assertEqual(decide(item,{"policy-r2"},70),("billing","supported"))
        self.assertEqual(decide(item,{"policy-r2"},71),("review","threshold"))

if __name__=="__main__":
    unittest.main()
