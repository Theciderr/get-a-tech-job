"""Default target is intentionally red until the learner writes ingest()."""
import sys
import unittest

if sys.argv[1:] == ["reference"]:
    from reference import ingest
    del sys.argv[1]
else:
    from starter import ingest

class IngestTest(unittest.TestCase):
    def test_normal_and_replay(self):
        initial={}
        first,n=ingest(initial,[("p",9),("q",7)])
        self.assertEqual(initial,{})
        self.assertEqual(first,{"p":9,"q":7})
        self.assertEqual(n,{"new":2,"duplicate":0,"invalid":0,"conflict":0})
        after,m=ingest(first,[("p",9),("q",7)])
        self.assertEqual(after,first)
        self.assertEqual(m,{"new":0,"duplicate":2,"invalid":0,"conflict":0})
    def test_bad_or_disagreeing_amount(self):
        facts,counts=ingest({"p":9},[("p",11),("q",True),("",5),("r",-1),("s",0)])
        self.assertEqual(facts,{"p":9,"s":0})
        self.assertEqual(counts,{"new":1,"duplicate":0,"invalid":3,"conflict":1})
    def test_same_id_but_changed_value_does_not_overwrite(self):
        facts={"unit":4}
        self.assertEqual(ingest(facts,[("unit",4)])[1]["duplicate"],1)
        changed,count=ingest(facts,[("unit",5)])
        self.assertEqual(changed,{"unit":4})
        self.assertEqual(count["conflict"],1)

if __name__=="__main__":
    unittest.main()
