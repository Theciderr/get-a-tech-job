"""Fieldwork defensive policy and release checks against standalone fictional data."""
import argparse
from datetime import date
import json


def allowed(identity, operation, resource):
    actor_id = identity.get("id")
    if not isinstance(actor_id, str) or not actor_id.strip():
        return False
    if identity.get("role") == "reader":
        return operation == "read" and resource.get("owner") == actor_id
    if identity.get("role") == "curator":
        team = identity.get("team")
        return operation == "read" and isinstance(team, str) and bool(team.strip()) and resource.get("team") == team
    return False


def matrix(x):
    return {case["name"]: allowed(case["identity"], case["operation"], case["resource"]) for case in x["cases"]}


def boundary(x):
    actor = x["trusted_directory"].get(x["identity_ref"])
    if actor is None:
        return {"decision": "deny", "reason": "unknown identity"}
    group = actor.get("group")
    approved = isinstance(group, str) and bool(group.strip()) and group == x["resource_group"] and x["operation"] == "view-summary"
    return {"decision": "allow" if approved else "deny", "reason": "approved group and action" if approved else "outside policy scope"}


def draft_change(x):
    old = x["record"]
    field = x["change"].get("field")
    grant = old["owner"] == x["actor"] and old["status"] == "draft"
    value = x["change"].get("value")
    okay = grant and field == "caption" and isinstance(value, str) and 1 <= len(value.strip()) <= 60
    return {"allowed": okay, "record": {**old, "caption": value.strip()} if okay else dict(old)}


def log_record(x):
    keep = ("request_ref", "action", "decision", "reason_code")
    row = x["event"]
    return {"safe_record": {k: row[k] for k in keep if k in row}, "omitted_count": sum(k not in keep for k in row)}


def grant_review(x):
    intended, granted = set(x["needed"]), set(x["actual"])
    return {"missing": sorted(intended - granted), "excess": sorted(granted - intended),
            "unchanged_required": sorted(intended & granted)}


def verify_change(x):
    result = {}
    for task, expected in x["expected"].items():
        actual = task in x["after"]
        result[task] = {"expected": expected, "actual": actual, "matches": actual == expected}
    return {"all_expected": bool(result) and all(case["matches"] for case in result.values()), "checks": result}


def approval(x):
    record = x["record"]
    if not record.get("owner") or record.get("scope") != x["scope"]:
        return {"release": "hold", "reason": "missing owner or incorrect scope"}
    if record.get("revision") != x["revision"]:
        return {"release": "hold", "reason": "revision mismatch"}
    try:
        deadline = date.fromisoformat(record["expires_on"])
    except (ValueError, KeyError, TypeError):
        return {"release": "hold", "reason": "unreadable expiration"}
    if date.fromisoformat(x["today"]) >= deadline:
        return {"release": "hold", "reason": "approval expired"}
    return {"release": "eligible for review", "reason": "approval prerequisites verified"}


def audit_stream(x):
    expected = set(x["expected_refs"])
    seen = {row[0] for row in x["events"] if row[1] in {"allow", "deny"}}
    counts = {k: sum(row[1] == k for row in x["events"]) for k in ("allow", "deny")}
    missing = sorted(expected - seen)
    return {"valid_decisions": counts, "missing_refs": missing, "complete": not missing,
            "unknown_entries": len(x["events"]) - sum(counts.values())}


def identity_lifecycle(x):
    old = x["retired"]
    links = [row["job"] for row in x["jobs"] if row["identity"] == old]
    if links:
        return {"decision": "stop and review dependencies", "dependent_jobs": links}
    if x["owner_approved"] is not True:
        return {"decision": "await owner approval", "dependent_jobs": []}
    return {"decision": "ready for authorized review", "dependent_jobs": []}


def evidence_review(x):
    needed = set(x["required"])
    matching = {check["name"] for check in x["checks"] if check["revision"] == x["revision"] and check["observed"] == check["expected"]}
    return {"check_revision": x["revision"], "supported": sorted(needed & matching), "missing": sorted(needed - matching),
            "scope": "synthetic control only"}


LABS = {
    "decide-scope": (matrix,
        {"cases": [{"name": "own-loan", "identity": {"id": "demo-p", "role": "reader"}, "operation": "read", "resource": {"owner": "demo-p"}}, {"name": "other-loan", "identity": {"id": "demo-p", "role": "reader"}, "operation": "read", "resource": {"owner": "demo-q"}}]},
        {"cases": [{"name": "same-team", "identity": {"id": "demo-c", "role": "curator", "team": "north"}, "operation": "read", "resource": {"team": "north"}}, {"name": "write", "identity": {"id": "demo-c", "role": "curator", "team": "north"}, "operation": "write", "resource": {"team": "north"}}]}),
    "trust-boundary": (boundary,
        {"trusted_directory": {"staff-alpha": {"group": "studio"}}, "identity_ref": "staff-alpha", "resource_group": "studio", "operation": "view-summary"},
        {"trusted_directory": {"staff-orchid": {"group": "atrium"}}, "identity_ref": "staff-orchid", "resource_group": "reading-room", "operation": "view-summary"}),
    "enforce-draft": (draft_change,
        {"actor": "invented-author", "record": {"owner": "invented-author", "status": "draft", "caption": "Hill"}, "change": {"field": "caption", "value": " Meadow "}},
        {"actor": "sample-author", "record": {"owner": "sample-author", "status": "published", "caption": "Morning"}, "change": {"field": "caption", "value": "Evening"}}),
    "retain-audit-fields": (log_record,
        {"event": {"request_ref": "case-15", "action": "read-summary", "decision": "deny", "reason_code": "out-of-scope", "raw_note": "synthetic appointment note", "email": "sample@example.test"}},
        {"event": {"request_ref": "case-52", "action": "edit-draft", "decision": "allow", "reason_code": "owned-draft", "draft_text": "invented sentence", "added_label": "not on allowlist", "actor_display": "fictional member"}}),
    "diff-grants": (grant_review,
        {"needed": ["read-labels", "write-audit"], "actual": ["read-labels", "export-catalogue"]},
        {"needed": ["read-inventory", "edit-own-note"], "actual": ["read-inventory", "delete-inventory"]}),
    "regress-policy": (verify_change,
        {"after": ["read-own", "write-note"], "expected": {"read-own": True, "write-note": True, "grant-editor": False}},
        {"after": ["read-summary", "publish-report"], "expected": {"read-summary": True, "edit-draft": True, "publish-report": False}}),
    "gate-approval": (approval,
        {"scope": "demo-report", "revision": "r4", "today": "2026-03-07", "record": {"owner": "review-team", "scope": "demo-report", "revision": "r4", "expires_on": "2026-03-08"}},
        {"scope": "local-status", "revision": "r7", "today": "2026-04-09", "record": {"owner": "demo-owners", "scope": "local-status", "revision": "r7", "expires_on": "2026-04-09"}}),
    "check-audit-coverage": (audit_stream,
        {"expected_refs": ["P1", "P2"], "events": [["P1", "allow"], ["P2", "deny"]]},
        {"expected_refs": ["Q2", "Q3", "Q4"], "events": [["Q2", "allow"], ["Q3", "unknown"], ["Q5", "deny"]]}),
    "plan-retirement": (identity_lifecycle,
        {"retired": "old-demo-export", "jobs": [{"job": "fixture-summary", "identity": "current-demo-reader"}], "owner_approved": True},
        {"retired": "old-sample-reader", "jobs": [{"job": "sample-yearly", "identity": "old-sample-reader"}, {"job": "sample-daily", "identity": "current-demo-reader"}], "owner_approved": True}),
    "assemble-control-proof": (evidence_review,
        {"revision": "policy-3", "required": ["allowed-read", "denied-edit"], "checks": [{"name": "allowed-read", "revision": "policy-3", "expected": "allow", "observed": "allow"}, {"name": "denied-edit", "revision": "policy-3", "expected": "deny", "observed": "deny"}]},
        {"revision": "policy-5", "required": ["allowed-summary", "denied-publish"], "checks": [{"name": "allowed-summary", "revision": "policy-5", "expected": "allow", "observed": "allow"}, {"name": "denied-publish", "revision": "policy-4", "expected": "deny", "observed": "deny"}]}),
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
