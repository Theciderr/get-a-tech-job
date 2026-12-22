"""Implementation checks for the local release gate; the starter starts red."""
import sys
import unittest

if "--reference" in sys.argv:
    from reference_solution import decide
    sys.argv.remove("--reference")
else:
    from starter import decide

GOOD = {"artifact": "build-7", "passed": True}


class ReleaseDecisionTests(unittest.TestCase):
    def test_matches_immutable_artifact(self):
        self.assertEqual(decide("build-7", {"artifact": "build-6", "passed": True}, True, ["ok"] * 10),
                         ("hold", "candidate-unverified"))

    def test_candidate_test_fail(self):
        self.assertEqual(decide("build-7", {**GOOD, "passed": False}, True, ["ok"] * 10),
                         ("hold", "candidate-unverified"))

    def test_started_does_not_imply_ready(self):
        self.assertEqual(decide("build-7", GOOD, "started", ["ok"] * 10), ("hold", "not-ready"))

    def test_insufficient_replay(self):
        self.assertEqual(decide("build-7", GOOD, True, ["ok"] * 9), ("hold", "replay-incomplete"))

    def test_unknown_result_not_ignored(self):
        self.assertEqual(decide("build-7", GOOD, True, ["ok"] * 10 + ["missing"]), ("hold", "replay-incomplete"))

    def test_below_threshold(self):
        self.assertEqual(decide("build-7", GOOD, True, ["ok"] * 8 + ["error", "timeout"]),
                         ("hold", "replay-below-target"))

    def test_nine_of_ten_meets_exact_boundary(self):
        self.assertEqual(decide("build-7", GOOD, True, ["ok"] * 9 + ["timeout"]),
                         ("eligible-for-review", "criteria-met"))

    def test_maintains_replay_fixture_unchanged(self):
        timeline = ["ok"] * 10
        decide("build-7", GOOD, True, timeline)
        self.assertEqual(timeline, ["ok"] * 10)


if __name__ == "__main__":
    unittest.main()
