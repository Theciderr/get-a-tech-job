"""Public tests. Defaults to student starter. Set WORKBOOK_TARGET=reference for optional reference."""
import importlib
import os
import unittest

target=os.environ.get("WORKBOOK_TARGET","starter")
if target not in ("starter","reference"):
    raise ValueError("WORKBOOK_TARGET must be starter or reference")
module=importlib.import_module(target)

class ContractTests(unittest.TestCase):
    def test_normalize_and_strict_range(self):
        self.assertEqual(module.normalize({"box":" B1 ","books":30}),{"box_id":"B1","units":30})
        for n in (31,0,True,"2"):
            self.assertIsNone(module.normalize({"box":"B1","books":n}))
    def test_ordered_dedupe(self):
        items=[{"box":"B1","books":2,"event_id":"E1"},
               {"box":"B1","books":8,"event_id":"E1"},
               {"box":"B2","books":3,"event_id":"E2"}]
        self.assertEqual(module.process_batch(items),{"outcomes":["accepted","duplicate","accepted"],
            "writes":[{"box_id":"B1","units":2,"event_id":"E1"},{"box_id":"B2","units":3,"event_id":"E2"}]})
    def test_invalid_input_does_not_consume_event_id(self):
        items=[{"box":"B3","books":0,"event_id":"E3"},{"box":"B3","books":4,"event_id":"E3"}]
        self.assertEqual(module.process_batch(items),{"outcomes":["rejected","accepted"],
            "writes":[{"box_id":"B3","units":4,"event_id":"E3"}]})
    def test_missing_id_and_blank_box(self):
        items=[{"box":"B4","books":2},{"box":" ","books":1,"event_id":"E4"}]
        self.assertEqual(module.process_batch(items),{"outcomes":["rejected","rejected"],"writes":[]})

if __name__=="__main__":
    unittest.main()

