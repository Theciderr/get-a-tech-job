"""Forward-deployed learner lab: fictional operations, stdlib + SQLite only."""
import argparse
from contextlib import closing
from decimal import Decimal
import json
import sqlite3

def validate_brief(item):
    required = ("owner","input","destination","success","fallback")
    errors = [key for key in required if not isinstance(item.get(key),str) or not item[key].strip()]
    if item.get("pilot_agreed") is not True:
        errors.append("pilot_agreed")
    return {"ready":not errors,"missing":errors}

def acceptance(manifest, outcomes):
    """Toy pilot oracle: use explicit IDs and elapsed minutes; no human outcomes invented."""
    if type(manifest.get("deadline_min")) is not int or manifest["deadline_min"] <= 0:
        raise ValueError("Specify a positive deadline_min")
    outcomes=set((r["id"],r["state"],r["elapsed"]) for r in outcomes)
    return {
        "valid_saved_in_window":any(i==manifest["valid_id"] and state=="saved" and 0<=elapsed<=manifest["deadline_min"] for i,state,elapsed in outcomes),
        "invalid_rejected":any(i==manifest["invalid_id"] and state=="rejected" for i,state,_ in outcomes),
        "invalid_not_saved":not any(i==manifest["invalid_id"] and state=="saved" for i,state,_ in outcomes)
    }

def normalize(payload,contract):
    source=contract["quantity_key"]
    item=payload.get("sku")
    qty=payload.get(source)
    if not isinstance(item,str) or not item.strip():
        return {"status":"rejected","reason":"missing sku"}
    if type(qty) is not int or not 1<=qty<=500:
        return {"status":"rejected","reason":"invalid "+source}
    return {"status":"accepted","sku":item.strip(),"units":qty,"contract":contract["version"]}

def normalize_money(payload):
    amount=payload.get("amount_minor"); currency=payload.get("currency")
    if type(amount) is not int or not 0<=amount<=999_999 or currency!="USD":
        return {"status":"rejected","reason":"expected USD integer minor units"}
    return {"status":"accepted","currency":"USD","amount":f"{Decimal(amount)/100:.2f}"}

def db_conn():
    db=sqlite3.connect(":memory:")
    db.executescript("""
      CREATE TABLE actions(tenant TEXT, source TEXT, event TEXT, sku TEXT, units INTEGER CHECK(units>0), PRIMARY KEY(tenant,source,event));
    """)
    return db

def deliver(db,tenant,source,event,normalized):
    if normalized.get("status")!="accepted":
        return {"state":"rejected","event":event}
    with db:
        res=db.execute("""
          INSERT INTO actions VALUES(?,?,?,?,?)
          ON CONFLICT(tenant,source,event) DO NOTHING
        """,(tenant,source,event,normalized["sku"],normalized["units"]))
        if res.rowcount:
            return {"state":"written","event":event}
    return {"state":"replayed","event":event}

def retry_plan(outcomes, offsets=(0,2,5)):
    attempts=[]
    for minute,outcome in zip(offsets,outcomes):
        if outcome not in ("ok","timeout","invalid"):
            raise ValueError("Unknown fixture status")
        attempts.append((minute,outcome))
        if outcome=="ok":
            return {"attempts":attempts,"final":"done"}
        if outcome=="invalid":
            return {"attempts":attempts,"final":"repair input"}
    if len(attempts)==len(offsets):
        return {"attempts":attempts,"final":"escalate"}
    return {"attempts":attempts,"final":"fixture incomplete"}

def operator_view(rows):
    """Return counts and the permitted next action without echoing raw payloads."""
    states=("accepted","pending","rejected")
    counts={state:0 for state in states}
    for row_id,state in rows:
        if state not in counts:
            raise ValueError("Unexpected outcome")
        counts[state]+=1
    return {"counts":counts,"pending_ids":[i for i,s in rows if s=="pending"],
            "next":"review pending only" if counts["pending"] else "no pending rows"}

def handoff_check(record):
    """Check fields and preserve a self-reported label; never verify consent or observation."""
    keys=("operator","scope","fixture","expected","observed","next_owner")
    missing=[k for k in keys if not isinstance(record.get(k),str) or not record[k].strip()]
    label=record.get("tested_by")
    accepted={"simulated walkthrough","solo cold rerun","consenting peer","consenting operator"}
    if label not in accepted:
        missing.append("tested_by")
    return {"complete_record":not missing,"missing":missing,
            "operator_observation_self_reported":not missing and label=="consenting operator",
            "evidence_label":label if isinstance(label,str) and label in accepted else "unclassified"}

def run_tenant(db,tenant,configs,payload,event):
    if tenant not in configs:
        return {"state":"rejected unknown tenant"}
    return deliver(db,tenant,"sandbox",event,normalize(payload,configs[tenant]))

def tenant_rows(db,tenant):
    return list(db.execute("SELECT event,sku,units FROM actions WHERE tenant=? ORDER BY event",(tenant,)))

LABS=("f11","f12","f21","f22","f31","f32","f41","f42","f51","f52")

def demo(lab):
    if lab=="f11":
        sample={"owner":"Demo scheduler","input":"fixture CSV","destination":"sandbox list","success":"one mapped item","fallback":"notify demo scheduler","pilot_agreed":True}
        missing=dict(sample,fallback="")
        return {"complete":validate_brief(sample),"no_fallback":validate_brief(missing)}
    if lab=="f12":
        manifest={"deadline_min":4,"valid_id":"A","invalid_id":"B"}
        passing=[{"id":"A","state":"saved","elapsed":4},{"id":"B","state":"rejected","elapsed":2}]
        failing=[{"id":"A","state":"saved","elapsed":5},{"id":"B","state":"saved","elapsed":1},{"id":"B","state":"rejected","elapsed":2}]
        return {"within_scope":acceptance(manifest,passing),"failed_scope":acceptance(manifest,failing)}
    if lab=="f21":
        contract={"version":"v1","quantity_key":"item_count"}
        return {"mapped":normalize({"sku":"T7","item_count":3},contract),
                "missing":normalize({"sku":"T7"},contract),"invalid":normalize({"sku":"T7","item_count":True},contract)}
    if lab=="f22":
        return {"mapped":normalize_money({"amount_minor":4235,"currency":"USD"}),
                "missing":normalize_money({"amount_minor":4235})}
    if lab=="f31":
        normalized={"status":"accepted","sku":"T7","units":3}
        with closing(db_conn()) as db:
            a=deliver(db,"red","sample","evt-7",normalized)
            b=deliver(db,"red","sample","evt-7",normalized)
            c=deliver(db,"red","separate","evt-7",normalized)
            return {"first":a,"replay":b,"other_source":c,"rows":len(tenant_rows(db,"red"))}
    if lab=="f32":
        return {"recovers":retry_plan(["timeout","ok"]),
                "exhausts":retry_plan(["timeout","timeout","timeout"]),
                "bad_input":retry_plan(["invalid"])}
    if lab=="f41":
        return operator_view([("X","accepted"),("Y","pending"),("Z","accepted")])
    if lab=="f42":
        record={"operator":"fictional clerk","scope":"sandbox upload","fixture":"three-row sample",
                "expected":"find pending row","observed":"simulated pending row located","next_owner":"demo operator",
                "tested_by":"simulated walkthrough"}
        return {"labeled":handoff_check(record),"without_owner":handoff_check(dict(record,next_owner=""))}
    if lab=="f51":
        configs={"alder":{"version":"1","quantity_key":"item_count"},
                 "birch":{"version":"2","quantity_key":"item_quantity"}}
        with closing(db_conn()) as db:
            first=run_tenant(db,"alder",configs,{"sku":"T7","item_count":2},"same-event")
            second=run_tenant(db,"birch",configs,{"sku":"T7","item_quantity":6},"same-event")
            wrong=run_tenant(db,"birch",configs,{"sku":"T7","item_count":9},"other-event")
            return {"alder":first,"birch":second,"wrong_version":wrong,
                    "alder_query":tenant_rows(db,"alder"),"birch_query":tenant_rows(db,"birch")}
    if lab=="f52":
        version1={"alder":{"version":"1","quantity_key":"item_count"}}
        version2={"alder":{"version":"2","quantity_key":"item_quantity"}}
        with closing(db_conn()) as db:
            using_new=run_tenant(db,"alder",version2,{"sku":"T7","item_count":7},"n1")
            using_rollback=run_tenant(db,"alder",version1,{"sku":"T7","item_count":7},"n1")
            return {"new_contract":using_new,"rollback":using_rollback,"saved_rows":tenant_rows(db,"alder")}
    raise ValueError("Unknown lab")

def main():
    p=argparse.ArgumentParser(description="Run one synthetic FDE exercise.")
    p.add_argument("lab",choices=(*LABS,"brief"))
    p.add_argument("--json",dest="path",help="Path to your fictional JSON brief when running 'brief'.")
    args=p.parse_args()
    if args.lab=="brief":
        if not args.path:
            p.error("brief needs --json YOUR_FILE")
        with open(args.path,encoding="utf-8") as f:
            brief=json.load(f)
        if not isinstance(brief,dict):
            p.error("brief must be a JSON object")
        answer=validate_brief(brief)
    else:
        answer=demo(args.lab)
    print(json.dumps(answer,ensure_ascii=False,indent=2))

if __name__=="__main__":
    main()

