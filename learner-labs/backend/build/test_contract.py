"""Public tests. Defaults to student starter. Set WORKBOOK_TARGET=reference for optional reference."""
import importlib
import os
import unittest

target = os.environ.get("WORKBOOK_TARGET","starter")
if target not in ("starter","reference"):
    raise ValueError("WORKBOOK_TARGET must be starter or reference")
module=importlib.import_module(target)

class TransitionContract(unittest.TestCase):
    def setUp(self):
        self.seed={"id":"R-12","state":"queued","version":7}
    def test_valid_transition_and_immutable_input(self):
        status,new=module.transition(self.seed,"ready",7)
        self.assertEqual((status,new),(200,{"id":"R-12","state":"ready","version":8}))
        self.assertEqual(self.seed,{"id":"R-12","state":"queued","version":7})
        self.assertEqual(module.view_message(status,new),"Saved: ready.")
    def test_stale_version(self):
        status,new=module.transition(self.seed,"ready",6)
        self.assertEqual((status,new),(409,self.seed))
        self.assertEqual(module.view_message(status,new),"Reload the saved request; no change was made.")
    def test_disallowed_skip(self):
        self.assertEqual(module.transition(self.seed,"closed",7),(409,self.seed))
    def test_invalid_shape_and_boolean_version(self):
        self.assertEqual(module.transition(self.seed,"gone",7),(422,self.seed))
        self.assertEqual(module.transition(self.seed,"ready",True),(422,self.seed))
        self.assertEqual(module.view_message(422,self.seed),"Choose a valid state and version.")

if __name__=="__main__":
    unittest.main()

