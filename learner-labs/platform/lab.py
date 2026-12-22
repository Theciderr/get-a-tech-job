"""Small local Fieldwork reliability exercises. No sockets, services or writes."""
import argparse
import json


def layers(x):
    for key, stage in (("name_found", "name"), ("listener_reached", "connection")):
        if not x[key]:
            return {"stage": stage, "http_status": None}
    return {"stage": "application", "http_status": x["http_status"]}


def readiness(x):
    config = x["config"]
    errors = []
    if config.get("mode") not in ("demo", "practice"):
        errors.append("mode")
    limit = config.get("workers")
    if type(limit) is not int or not 1 <= limit <= 8:
        errors.append("workers")
    return {"process": "started", "ready": not errors, "invalid_fields": errors}


def artifact(x):
    chosen = x["candidate"]
    matches = [r for r in x["ci"] if r["id"] == chosen and r["status"] == "passed"]
    return {"artifact": chosen, "approve": bool(matches), "evidence": matches[0]["run"] if matches else None}


def fresh_seed(x):
    target = x["target"]
    expected = x["seed"] + [target]
    outcomes = [list(start) + [target] for start in x["starts"]]
    return {"output_runs": outcomes, "matches_seeded_result": [run == expected for run in outcomes]}


def sli(x):
    valid = [status for status in x["events"] if status in ("ok", "error", "timeout")]
    good = valid.count("ok")
    enough = len(valid) >= x["minimum"]
    if enough:
        verdict = "met" if good * 100 >= x["target_pct"] * len(valid) else "missed"
    else:
        verdict = "insufficient"
    return {"good": good, "eligible": len(valid), "unknown": len(x["events"]) - len(valid),
            "sample_success_pct": round(100 * good / len(valid), 1) if valid else None, "verdict": verdict}


def trace(x):
    spans = sorted((event for event in x["events"] if event[0] == x["request"]), key=lambda row: row[1])
    missing = [stage for stage in x["expected_stages"] if not any(row[2] == stage for row in spans)]
    failures = [row[2] for row in spans if row[3] in ("timeout", "error")]
    return {"request": x["request"], "sequence": [row[2] + ":" + row[3] for row in spans],
            "first_observed_failure": failures[0] if failures else None, "missing": missing}


def restore(x):
    ready = x["restored_release"] == x["known_good"] and x["config_compatible"]
    successes = sum(1 for v in x["verification"] if v == "ok")
    known = sum(1 for v in x["verification"] if v in ("ok", "error", "timeout"))
    verified = ready and known >= x["sample_required"] and successes >= x["good_required"]
    return {"build_restored": x["restored_release"] == x["known_good"], "ready": ready,
            "verification_successes": successes, "verified_recovery": verified}


def timeline(x):
    start = x["start"]
    detected, action, verified = x["detected"], x["action"], x["verified"]
    if not start <= detected <= action or (verified is not None and verified < action):
        return {"valid": False, "reason": "out-of-order-timestamps"}
    return {"valid": True, "detection_lag_min": detected - start,
            "action_to_verification_min": None if verified is None else verified - action,
            "verified_recovery": verified is not None}


def canary(x):
    old_total, old_bad, new_total, new_bad = (x[key] for key in ("old_total", "old_bad", "new_total", "new_bad"))
    if not (0 <= old_bad <= old_total and 0 <= new_bad <= new_total):
        return {"decision": "wait", "reason": "invalid count", "difference_pp": None}
    if min(old_total, new_total) < max(1, x["minimum"]):
        return {"decision": "wait", "reason": "insufficient comparable evidence", "difference_pp": None}
    numerator = 100 * (new_bad * old_total - old_bad * new_total)
    denominator = new_total * old_total
    ok = numerator <= x["maximum_increase_pp"] * denominator
    return {"decision": "continue staged trial" if ok else "hold",
            "reason": "policy threshold", "difference_pp": round(numerator / denominator, 2)}


def queue_capacity(x):
    worker_capacity = x["workers"] * x["per_worker"]
    effective = min(worker_capacity, x["dependency_limit"])
    net = effective - x["arrivals"]
    return {"worker_capacity": worker_capacity, "effective_per_minute": effective, "net_drain_per_minute": net,
            "backlog_after_window": max(0, x["starting_backlog"] - net * x["minutes"])}


LABS = {
    "follow-request": (layers,
        {"name_found": True, "listener_reached": True, "http_status": 404},
        {"name_found": True, "listener_reached": False, "http_status": None}),
    "declare-readiness": (readiness,
        {"config": {"mode": "practice", "workers": 2}},
        {"config": {"mode": "practice", "workers": "2"}}),
    "pin-release": (artifact,
        {"candidate": "sample-22", "ci": [{"id": "sample-22", "status": "passed", "run": "ci-42"}, {"id": "sample-23", "status": "pending", "run": "ci-43"}]},
        {"candidate": "sample-31", "ci": [{"id": "sample-30", "status": "passed", "run": "ci-50"}, {"id": "sample-31", "status": "failed", "run": "ci-51"}]}),
    "repeat-ci": (fresh_seed,
        {"seed": ["first"], "target": "draft", "starts": [["first"], ["first"]]},
        {"seed": ["open", "closed"], "target": "paused", "starts": [["open", "closed"], ["open", "closed", "paused"]]}),
    "calculate-sli": (sli,
        {"events": ["ok", "ok", "ok", "ok", "error"], "minimum": 5, "target_pct": 80},
        {"events": ["ok", "ok", "timeout", "ok", "missing"], "minimum": 5, "target_pct": 75}),
    "read-request-trace": (trace,
        {"request": "A2", "expected_stages": ["edge", "read", "finish"], "events": [["A1", 0, "edge", "ok"], ["A2", 0, "edge", "ok"], ["A2", 40, "read", "timeout"], ["A2", 41, "finish", "error"]]},
        {"request": "B7", "expected_stages": ["edge", "catalogue", "finish"], "events": [["B6", 0, "edge", "ok"], ["B7", 41, "finish", "error"], ["B6", 22, "catalogue", "ok"], ["B7", 0, "edge", "ok"]]}),
    "verify-rollback": (restore,
        {"known_good": "v4", "restored_release": "v4", "config_compatible": True, "verification": ["ok", "ok", "error"], "sample_required": 3, "good_required": 2},
        {"known_good": "v8", "restored_release": "v8", "config_compatible": False, "verification": ["ok", "ok"], "sample_required": 2, "good_required": 2}),
    "review-incident": (timeline,
        {"start": 2, "detected": 6, "action": 8, "verified": 11},
        {"start": 5, "detected": 9, "action": 12, "verified": None}),
    "calibrate-canary": (canary,
        {"old_total": 20, "old_bad": 1, "new_total": 20, "new_bad": 3, "minimum": 20, "maximum_increase_pp": 10},
        {"old_total": 20, "old_bad": 0, "new_total": 10, "new_bad": 0, "minimum": 20, "maximum_increase_pp": 10}),
    "estimate-capacity": (queue_capacity,
        {"workers": 3, "per_worker": 4, "dependency_limit": 10, "arrivals": 9, "starting_backlog": 6, "minutes": 3},
        {"workers": 5, "per_worker": 4, "dependency_limit": 12, "arrivals": 13, "starting_backlog": 2, "minutes": 4}),
}


def run(name, variant):
    fn, guided, independent = LABS[name]
    return fn(guided if variant == "guided" else independent)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("exercise", choices=sorted(LABS))
    parser.add_argument("variant", choices=("guided", "independent"))
    args = parser.parse_args()
    print(json.dumps(run(args.exercise, args.variant), sort_keys=True))


if __name__ == "__main__":
    main()
