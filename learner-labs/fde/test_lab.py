import unittest
from contextlib import closing
from lab import (LABS, acceptance, db_conn, deliver, demo, handoff_check, normalize,
                 normalize_money, operator_view, retry_plan, run_tenant, tenant_rows, validate_brief)

class FDEExercises(unittest.TestCase):
    def test_all_demos(self):
        self.assertEqual(len(LABS),10)
        self.assertTrue(all(demo(x) is not None for x in LABS))
    def test_discovery_and_acceptance(self):
        self.assertEqual(demo("f11")["no_fallback"]["missing"],["fallback"])
        self.assertFalse(validate_brief({"pilot_agreed":"yes"})["ready"])
        self.assertTrue(all(demo("f12")["within_scope"].values()))
        self.assertEqual(demo("f12")["failed_scope"],{"valid_saved_in_window":False,"invalid_rejected":True,"invalid_not_saved":False})
    def test_contracts_and_decimal(self):
        conf={"version":"x","quantity_key":"units"}
        self.assertEqual(normalize({"sku":"P","units":500},conf)["units"],500)
        for v in (0,501,"3",True,None):
            self.assertEqual(normalize({"sku":"P","units":v},conf)["status"],"rejected")
        self.assertEqual(normalize_money({"amount_minor":305,"currency":"USD"})["amount"],"3.05")
        self.assertEqual(normalize_money({"amount_minor":300,"currency":"USD"})["amount"],"3.00")
        self.assertEqual(normalize_money({"amount_minor":305,"currency":"CAD"})["status"],"rejected")
    def test_bounded_retry(self):
        self.assertEqual(retry_plan(["timeout","timeout","timeout","ok"])["final"],"escalate")
        self.assertEqual(retry_plan(["invalid","ok"])["attempts"],[(0,"invalid")])
        self.assertEqual(retry_plan(["timeout"])["final"],"fixture incomplete")
    def test_duplicate_scope_and_isolation(self):
        with closing(db_conn()) as db:
            OK={"status":"accepted","sku":"P","units":1}
            a=deliver(db,"A","SRC","E",OK)
            b=deliver(db,"A","SRC","E",dict(OK,units=9))
            c=deliver(db,"B","SRC","E",OK)
            self.assertEqual([r["state"] for r in (a,b,c)],["written","replayed","written"])
            self.assertEqual(tenant_rows(db,"A"),[("E","P",1)])
            self.assertEqual(tenant_rows(db,"B"),[("E","P",1)])
            self.assertEqual(run_tenant(db,"C",{},{"sku":"P"},"E")["state"],"rejected unknown tenant")
        rollback=demo("f52")
        self.assertEqual(rollback["new_contract"]["state"],"rejected")
        self.assertEqual(rollback["saved_rows"],[("n1","T7",7)])
    def test_adoption_is_labeled(self):
        self.assertEqual(operator_view([("U","pending")])["pending_ids"],["U"])
        self.assertFalse(demo("f42")["labeled"]["operator_observation_self_reported"])
        self.assertFalse(handoff_check({"tested_by":"consenting operator"})["operator_observation_self_reported"])
        full={key:"fictional attribute" for key in ("operator","scope","fixture","expected","observed","next_owner")}
        full["tested_by"]="consenting operator"
        checked=handoff_check(full)
        self.assertTrue(checked["operator_observation_self_reported"])
        self.assertNotIn("operator_validation",checked)

if __name__=="__main__":
    unittest.main()

