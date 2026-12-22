"""Verify permissions in a pure function against fictional objects."""
import sys
import unittest

if "--reference" in sys.argv:
    from reference_solution import allows, audit_row
    sys.argv.remove("--reference")
else:
    from starter import allows, audit_row

EDITOR = {"id": "demo-person", "role": "editor"}
VIEWER = {"id": "demo-reader", "role": "viewer"}
DRAFT = {"owner": "demo-person", "state": "draft", "visibility": "private"}
PUBLIC = {"owner": "demo-staff", "state": "published", "visibility": "public"}


class PolicyTests(unittest.TestCase):
    def test_editor_can_edit_own_draft(self):
        self.assertTrue(allows(EDITOR, "edit-caption", DRAFT))

    def test_viewer_can_read_public_summary(self):
        self.assertTrue(allows(VIEWER, "view-summary", PUBLIC))

    def test_viewer_cannot_read_private_summary(self):
        self.assertFalse(allows(VIEWER, "view-summary", DRAFT))

    def test_no_authority_without_a_fixture_id(self):
        self.assertFalse(allows({"role": "viewer"}, "view-summary", PUBLIC))

    def test_editor_does_not_edit_another_draft(self):
        self.assertFalse(allows(EDITOR, "edit-caption", {**DRAFT, "owner": "another-demo"}))

    def test_editor_does_not_edit_own_final_record(self):
        self.assertFalse(allows(EDITOR, "edit-caption", {**DRAFT, "state": "published"}))

    def test_policy_does_not_mutate_record(self):
        old = dict(DRAFT)
        allows(EDITOR, "edit-caption", old)
        self.assertEqual(old, DRAFT)


class AuditTests(unittest.TestCase):
    def test_only_named_fields_survive(self):
        row = audit_row("r-12", "edit-caption", True, {"draft_body": "invented private value", "actor_name": "fiction"})
        self.assertEqual(row, {"request_ref": "r-12", "action": "edit-caption", "decision": "allow"})

    def test_unrecognized_action_does_not_echo_input(self):
        row = audit_row("r-13", "unrecognized control", False, {"decision": "allow"})
        self.assertEqual(row, {"request_ref": "r-13", "action": "unsupported", "decision": "deny"})

    def test_nonboolean_approval_does_not_allow(self):
        row = audit_row("r-14", "view-summary", "true", {})
        self.assertEqual(row.get("decision"), "deny")


if __name__ == "__main__":
    unittest.main()
