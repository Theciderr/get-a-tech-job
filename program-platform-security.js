/* Private Fieldwork pilot. Independent original educational material and supplied toy code. */
(function(w){
"use strict";
const reference={
 http:["IETF RFC 9110: HTTP Semantics","https://www.rfc-editor.org/rfc/rfc9110.html"],
 config:["Google SRE: Release Engineering","https://sre.google/sre-book/release-engineering/"],
 ready:["Kubernetes: Liveness, Readiness and Startup Probes","https://kubernetes.io/docs/concepts/workloads/pods/probes/"],
 test:["Python: unittest","https://docs.python.org/3/library/unittest.html"],
 slo:["Google SRE Workbook: Implementing SLOs","https://sre.google/workbook/implementing-slos/"],
 monitoring:["Google SRE: Monitoring Distributed Systems","https://sre.google/sre-book/monitoring-distributed-systems/"],
 incident:["Google SRE Workbook: Incident Response","https://sre.google/workbook/incident-response/"],
 canary:["Google SRE Workbook: Canarying Releases","https://sre.google/workbook/canarying-releases/"],
 overload:["Google SRE: Handling Overload","https://sre.google/sre-book/handling-overload/"],
 auth:["OWASP: Authorization Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"],
 logs:["OWASP: Logging Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"],
 nice:["NIST: Occupations, Jobs and Work Roles","https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/occupations-jobs-and-work-roles"],
 ssdf:["NIST SP 800-218: Secure Software Development Framework","https://csrc.nist.gov/pubs/sp/800/218/final"],
 controls:["NIST SP 800-53: Security and Privacy Controls","https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final"]
};
const runs={
 "platform": {
  "follow-request": {
   "code": "def layers(x):\n    for key, stage in ((\"name_found\", \"name\"), (\"listener_reached\", \"connection\")):\n        if not x[key]:\n            return {\"stage\": stage, \"http_status\": None}\n    return {\"stage\": \"application\", \"http_status\": x[\"http_status\"]}",
   "guided": {
    "input": {
     "name_found": true,
     "listener_reached": true,
     "http_status": 404
    },
    "output": {
     "stage": "application",
     "http_status": 404
    }
   },
   "independent": {
    "input": {
     "name_found": true,
     "listener_reached": false,
     "http_status": null
    },
    "output": {
     "stage": "connection",
     "http_status": null
    }
   }
  },
  "declare-readiness": {
   "code": "def readiness(x):\n    config = x[\"config\"]\n    errors = []\n    if config.get(\"mode\") not in (\"demo\", \"practice\"):\n        errors.append(\"mode\")\n    limit = config.get(\"workers\")\n    if type(limit) is not int or not 1 <= limit <= 8:\n        errors.append(\"workers\")\n    return {\"process\": \"started\", \"ready\": not errors, \"invalid_fields\": errors}",
   "guided": {
    "input": {
     "config": {
      "mode": "practice",
      "workers": 2
     }
    },
    "output": {
     "process": "started",
     "ready": true,
     "invalid_fields": []
    }
   },
   "independent": {
    "input": {
     "config": {
      "mode": "practice",
      "workers": "2"
     }
    },
    "output": {
     "process": "started",
     "ready": false,
     "invalid_fields": [
      "workers"
     ]
    }
   }
  },
  "pin-release": {
   "code": "def artifact(x):\n    chosen = x[\"candidate\"]\n    matches = [r for r in x[\"ci\"] if r[\"id\"] == chosen and r[\"status\"] == \"passed\"]\n    return {\"artifact\": chosen, \"approve\": bool(matches), \"evidence\": matches[0][\"run\"] if matches else None}",
   "guided": {
    "input": {
     "candidate": "sample-22",
     "ci": [
      {
       "id": "sample-22",
       "status": "passed",
       "run": "ci-42"
      },
      {
       "id": "sample-23",
       "status": "pending",
       "run": "ci-43"
      }
     ]
    },
    "output": {
     "artifact": "sample-22",
     "approve": true,
     "evidence": "ci-42"
    }
   },
   "independent": {
    "input": {
     "candidate": "sample-31",
     "ci": [
      {
       "id": "sample-30",
       "status": "passed",
       "run": "ci-50"
      },
      {
       "id": "sample-31",
       "status": "failed",
       "run": "ci-51"
      }
     ]
    },
    "output": {
     "artifact": "sample-31",
     "approve": false,
     "evidence": null
    }
   }
  },
  "repeat-ci": {
   "code": "def fresh_seed(x):\n    target = x[\"target\"]\n    expected = x[\"seed\"] + [target]\n    outcomes = [list(start) + [target] for start in x[\"starts\"]]\n    return {\"output_runs\": outcomes, \"matches_seeded_result\": [run == expected for run in outcomes]}",
   "guided": {
    "input": {
     "seed": [
      "first"
     ],
     "target": "draft",
     "starts": [
      [
       "first"
      ],
      [
       "first"
      ]
     ]
    },
    "output": {
     "output_runs": [
      [
       "first",
       "draft"
      ],
      [
       "first",
       "draft"
      ]
     ],
     "matches_seeded_result": [
      true,
      true
     ]
    }
   },
   "independent": {
    "input": {
     "seed": [
      "open",
      "closed"
     ],
     "target": "paused",
     "starts": [
      [
       "open",
       "closed"
      ],
      [
       "open",
       "closed",
       "paused"
      ]
     ]
    },
    "output": {
     "output_runs": [
      [
       "open",
       "closed",
       "paused"
      ],
      [
       "open",
       "closed",
       "paused",
       "paused"
      ]
     ],
     "matches_seeded_result": [
      true,
      false
     ]
    }
   }
  },
  "calculate-sli": {
   "code": "def sli(x):\n    valid = [status for status in x[\"events\"] if status in (\"ok\", \"error\", \"timeout\")]\n    good = valid.count(\"ok\")\n    enough = len(valid) >= x[\"minimum\"]\n    if enough:\n        verdict = \"met\" if good * 100 >= x[\"target_pct\"] * len(valid) else \"missed\"\n    else:\n        verdict = \"insufficient\"\n    return {\"good\": good, \"eligible\": len(valid), \"unknown\": len(x[\"events\"]) - len(valid),\n            \"sample_success_pct\": round(100 * good / len(valid), 1) if valid else None, \"verdict\": verdict}",
   "guided": {
    "input": {
     "events": [
      "ok",
      "ok",
      "ok",
      "ok",
      "error"
     ],
     "minimum": 5,
     "target_pct": 80
    },
    "output": {
     "good": 4,
     "eligible": 5,
     "unknown": 0,
     "sample_success_pct": 80.0,
     "verdict": "met"
    }
   },
   "independent": {
    "input": {
     "events": [
      "ok",
      "ok",
      "timeout",
      "ok",
      "missing"
     ],
     "minimum": 5,
     "target_pct": 75
    },
    "output": {
     "good": 3,
     "eligible": 4,
     "unknown": 1,
     "sample_success_pct": 75.0,
     "verdict": "insufficient"
    }
   }
  },
  "read-request-trace": {
   "code": "def trace(x):\n    spans = sorted((event for event in x[\"events\"] if event[0] == x[\"request\"]), key=lambda row: row[1])\n    missing = [stage for stage in x[\"expected_stages\"] if not any(row[2] == stage for row in spans)]\n    failures = [row[2] for row in spans if row[3] in (\"timeout\", \"error\")]\n    return {\"request\": x[\"request\"], \"sequence\": [row[2] + \":\" + row[3] for row in spans],\n            \"first_observed_failure\": failures[0] if failures else None, \"missing\": missing}",
   "guided": {
    "input": {
     "request": "A2",
     "expected_stages": [
      "edge",
      "read",
      "finish"
     ],
     "events": [
      [
       "A1",
       0,
       "edge",
       "ok"
      ],
      [
       "A2",
       0,
       "edge",
       "ok"
      ],
      [
       "A2",
       40,
       "read",
       "timeout"
      ],
      [
       "A2",
       41,
       "finish",
       "error"
      ]
     ]
    },
    "output": {
     "request": "A2",
     "sequence": [
      "edge:ok",
      "read:timeout",
      "finish:error"
     ],
     "first_observed_failure": "read",
     "missing": []
    }
   },
   "independent": {
    "input": {
     "request": "B7",
     "expected_stages": [
      "edge",
      "catalogue",
      "finish"
     ],
     "events": [
      [
       "B6",
       0,
       "edge",
       "ok"
      ],
      [
       "B7",
       41,
       "finish",
       "error"
      ],
      [
       "B6",
       22,
       "catalogue",
       "ok"
      ],
      [
       "B7",
       0,
       "edge",
       "ok"
      ]
     ]
    },
    "output": {
     "request": "B7",
     "sequence": [
      "edge:ok",
      "finish:error"
     ],
     "first_observed_failure": "finish",
     "missing": [
      "catalogue"
     ]
    }
   }
  },
  "verify-rollback": {
   "code": "def restore(x):\n    ready = x[\"restored_release\"] == x[\"known_good\"] and x[\"config_compatible\"]\n    successes = sum(1 for v in x[\"verification\"] if v == \"ok\")\n    known = sum(1 for v in x[\"verification\"] if v in (\"ok\", \"error\", \"timeout\"))\n    verified = ready and known >= x[\"sample_required\"] and successes >= x[\"good_required\"]\n    return {\"build_restored\": x[\"restored_release\"] == x[\"known_good\"], \"ready\": ready,\n            \"verification_successes\": successes, \"verified_recovery\": verified}",
   "guided": {
    "input": {
     "known_good": "v4",
     "restored_release": "v4",
     "config_compatible": true,
     "verification": [
      "ok",
      "ok",
      "error"
     ],
     "sample_required": 3,
     "good_required": 2
    },
    "output": {
     "build_restored": true,
     "ready": true,
     "verification_successes": 2,
     "verified_recovery": true
    }
   },
   "independent": {
    "input": {
     "known_good": "v8",
     "restored_release": "v8",
     "config_compatible": false,
     "verification": [
      "ok",
      "ok"
     ],
     "sample_required": 2,
     "good_required": 2
    },
    "output": {
     "build_restored": true,
     "ready": false,
     "verification_successes": 2,
     "verified_recovery": false
    }
   }
  },
  "review-incident": {
   "code": "def timeline(x):\n    start = x[\"start\"]\n    detected, action, verified = x[\"detected\"], x[\"action\"], x[\"verified\"]\n    if not start <= detected <= action or (verified is not None and verified < action):\n        return {\"valid\": False, \"reason\": \"out-of-order-timestamps\"}\n    return {\"valid\": True, \"detection_lag_min\": detected - start,\n            \"action_to_verification_min\": None if verified is None else verified - action,\n            \"verified_recovery\": verified is not None}",
   "guided": {
    "input": {
     "start": 2,
     "detected": 6,
     "action": 8,
     "verified": 11
    },
    "output": {
     "valid": true,
     "detection_lag_min": 4,
     "action_to_verification_min": 3,
     "verified_recovery": true
    }
   },
   "independent": {
    "input": {
     "start": 5,
     "detected": 9,
     "action": 12,
     "verified": null
    },
    "output": {
     "valid": true,
     "detection_lag_min": 4,
     "action_to_verification_min": null,
     "verified_recovery": false
    }
   }
  },
  "calibrate-canary": {
   "code": "def canary(x):\n    old_total, old_bad, new_total, new_bad = (x[key] for key in (\"old_total\", \"old_bad\", \"new_total\", \"new_bad\"))\n    if not (0 <= old_bad <= old_total and 0 <= new_bad <= new_total):\n        return {\"decision\": \"wait\", \"reason\": \"invalid count\", \"difference_pp\": None}\n    if min(old_total, new_total) < max(1, x[\"minimum\"]):\n        return {\"decision\": \"wait\", \"reason\": \"insufficient comparable evidence\", \"difference_pp\": None}\n    numerator = 100 * (new_bad * old_total - old_bad * new_total)\n    denominator = new_total * old_total\n    ok = numerator <= x[\"maximum_increase_pp\"] * denominator\n    return {\"decision\": \"continue staged trial\" if ok else \"hold\",\n            \"reason\": \"policy threshold\", \"difference_pp\": round(numerator / denominator, 2)}",
   "guided": {
    "input": {
     "old_total": 20,
     "old_bad": 1,
     "new_total": 20,
     "new_bad": 3,
     "minimum": 20,
     "maximum_increase_pp": 10
    },
    "output": {
     "decision": "continue staged trial",
     "reason": "policy threshold",
     "difference_pp": 10.0
    }
   },
   "independent": {
    "input": {
     "old_total": 20,
     "old_bad": 0,
     "new_total": 10,
     "new_bad": 0,
     "minimum": 20,
     "maximum_increase_pp": 10
    },
    "output": {
     "decision": "wait",
     "reason": "insufficient comparable evidence",
     "difference_pp": null
    }
   }
  },
  "estimate-capacity": {
   "code": "def queue_capacity(x):\n    worker_capacity = x[\"workers\"] * x[\"per_worker\"]\n    effective = min(worker_capacity, x[\"dependency_limit\"])\n    net = effective - x[\"arrivals\"]\n    return {\"worker_capacity\": worker_capacity, \"effective_per_minute\": effective, \"net_drain_per_minute\": net,\n            \"backlog_after_window\": max(0, x[\"starting_backlog\"] - net * x[\"minutes\"])}",
   "guided": {
    "input": {
     "workers": 3,
     "per_worker": 4,
     "dependency_limit": 10,
     "arrivals": 9,
     "starting_backlog": 6,
     "minutes": 3
    },
    "output": {
     "worker_capacity": 12,
     "effective_per_minute": 10,
     "net_drain_per_minute": 1,
     "backlog_after_window": 3
    }
   },
   "independent": {
    "input": {
     "workers": 5,
     "per_worker": 4,
     "dependency_limit": 12,
     "arrivals": 13,
     "starting_backlog": 2,
     "minutes": 4
    },
    "output": {
     "worker_capacity": 20,
     "effective_per_minute": 12,
     "net_drain_per_minute": -1,
     "backlog_after_window": 6
    }
   }
  }
 },
 "security": {
  "decide-scope": {
   "code": "def matrix(x):\n    return {case[\"name\"]: allowed(case[\"identity\"], case[\"operation\"], case[\"resource\"]) for case in x[\"cases\"]}",
   "guided": {
    "input": {
     "cases": [
      {
       "name": "own-loan",
       "identity": {
        "id": "demo-p",
        "role": "reader"
       },
       "operation": "read",
       "resource": {
        "owner": "demo-p"
       }
      },
      {
       "name": "other-loan",
       "identity": {
        "id": "demo-p",
        "role": "reader"
       },
       "operation": "read",
       "resource": {
        "owner": "demo-q"
       }
      }
     ]
    },
    "output": {
     "own-loan": true,
     "other-loan": false
    }
   },
   "independent": {
    "input": {
     "cases": [
      {
       "name": "same-team",
       "identity": {
        "id": "demo-c",
        "role": "curator",
        "team": "north"
       },
       "operation": "read",
       "resource": {
        "team": "north"
       }
      },
      {
       "name": "write",
       "identity": {
        "id": "demo-c",
        "role": "curator",
        "team": "north"
       },
       "operation": "write",
       "resource": {
        "team": "north"
       }
      }
     ]
    },
    "output": {
     "same-team": true,
     "write": false
    }
   }
  },
  "trust-boundary": {
   "code": "def boundary(x):\n    actor = x[\"trusted_directory\"].get(x[\"identity_ref\"])\n    if actor is None:\n        return {\"decision\": \"deny\", \"reason\": \"unknown identity\"}\n    group = actor.get(\"group\")\n    approved = isinstance(group, str) and bool(group.strip()) and group == x[\"resource_group\"] and x[\"operation\"] == \"view-summary\"\n    return {\"decision\": \"allow\" if approved else \"deny\", \"reason\": \"approved group and action\" if approved else \"outside policy scope\"}",
   "guided": {
    "input": {
     "trusted_directory": {
      "staff-alpha": {
       "group": "studio"
      }
     },
     "identity_ref": "staff-alpha",
     "resource_group": "studio",
     "operation": "view-summary"
    },
    "output": {
     "decision": "allow",
     "reason": "approved group and action"
    }
   },
   "independent": {
    "input": {
     "trusted_directory": {
      "staff-orchid": {
       "group": "atrium"
      }
     },
     "identity_ref": "staff-orchid",
     "resource_group": "reading-room",
     "operation": "view-summary"
    },
    "output": {
     "decision": "deny",
     "reason": "outside policy scope"
    }
   }
  },
  "enforce-draft": {
   "code": "def draft_change(x):\n    old = x[\"record\"]\n    field = x[\"change\"].get(\"field\")\n    grant = old[\"owner\"] == x[\"actor\"] and old[\"status\"] == \"draft\"\n    value = x[\"change\"].get(\"value\")\n    okay = grant and field == \"caption\" and isinstance(value, str) and 1 <= len(value.strip()) <= 60\n    return {\"allowed\": okay, \"record\": {**old, \"caption\": value.strip()} if okay else dict(old)}",
   "guided": {
    "input": {
     "actor": "invented-author",
     "record": {
      "owner": "invented-author",
      "status": "draft",
      "caption": "Hill"
     },
     "change": {
      "field": "caption",
      "value": " Meadow "
     }
    },
    "output": {
     "allowed": true,
     "record": {
      "owner": "invented-author",
      "status": "draft",
      "caption": "Meadow"
     }
    }
   },
   "independent": {
    "input": {
     "actor": "sample-author",
     "record": {
      "owner": "sample-author",
      "status": "published",
      "caption": "Morning"
     },
     "change": {
      "field": "caption",
      "value": "Evening"
     }
    },
    "output": {
     "allowed": false,
     "record": {
      "owner": "sample-author",
      "status": "published",
      "caption": "Morning"
     }
    }
   }
  },
  "retain-audit-fields": {
   "code": "def log_record(x):\n    keep = (\"request_ref\", \"action\", \"decision\", \"reason_code\")\n    row = x[\"event\"]\n    return {\"safe_record\": {k: row[k] for k in keep if k in row}, \"omitted_count\": sum(k not in keep for k in row)}",
   "guided": {
    "input": {
     "event": {
      "request_ref": "case-15",
      "action": "read-summary",
      "decision": "deny",
      "reason_code": "out-of-scope",
      "raw_note": "synthetic appointment note",
      "email": "sample@example.test"
     }
    },
    "output": {
     "safe_record": {
      "request_ref": "case-15",
      "action": "read-summary",
      "decision": "deny",
      "reason_code": "out-of-scope"
     },
     "omitted_count": 2
    }
   },
   "independent": {
    "input": {
     "event": {
      "request_ref": "case-52",
      "action": "edit-draft",
      "decision": "allow",
      "reason_code": "owned-draft",
      "draft_text": "invented sentence",
      "added_label": "not on allowlist",
      "actor_display": "fictional member"
     }
    },
    "output": {
     "safe_record": {
      "request_ref": "case-52",
      "action": "edit-draft",
      "decision": "allow",
      "reason_code": "owned-draft"
     },
     "omitted_count": 3
    }
   }
  },
  "diff-grants": {
   "code": "def grant_review(x):\n    intended, granted = set(x[\"needed\"]), set(x[\"actual\"])\n    return {\"missing\": sorted(intended - granted), \"excess\": sorted(granted - intended),\n            \"unchanged_required\": sorted(intended & granted)}",
   "guided": {
    "input": {
     "needed": [
      "read-labels",
      "write-audit"
     ],
     "actual": [
      "read-labels",
      "export-catalogue"
     ]
    },
    "output": {
     "missing": [
      "write-audit"
     ],
     "excess": [
      "export-catalogue"
     ],
     "unchanged_required": [
      "read-labels"
     ]
    }
   },
   "independent": {
    "input": {
     "needed": [
      "read-inventory",
      "edit-own-note"
     ],
     "actual": [
      "read-inventory",
      "delete-inventory"
     ]
    },
    "output": {
     "missing": [
      "edit-own-note"
     ],
     "excess": [
      "delete-inventory"
     ],
     "unchanged_required": [
      "read-inventory"
     ]
    }
   }
  },
  "regress-policy": {
   "code": "def verify_change(x):\n    result = {}\n    for task, expected in x[\"expected\"].items():\n        actual = task in x[\"after\"]\n        result[task] = {\"expected\": expected, \"actual\": actual, \"matches\": actual == expected}\n    return {\"all_expected\": bool(result) and all(case[\"matches\"] for case in result.values()), \"checks\": result}",
   "guided": {
    "input": {
     "after": [
      "read-own",
      "write-note"
     ],
     "expected": {
      "read-own": true,
      "write-note": true,
      "grant-editor": false
     }
    },
    "output": {
     "all_expected": true,
     "checks": {
      "read-own": {
       "expected": true,
       "actual": true,
       "matches": true
      },
      "write-note": {
       "expected": true,
       "actual": true,
       "matches": true
      },
      "grant-editor": {
       "expected": false,
       "actual": false,
       "matches": true
      }
     }
    }
   },
   "independent": {
    "input": {
     "after": [
      "read-summary",
      "publish-report"
     ],
     "expected": {
      "read-summary": true,
      "edit-draft": true,
      "publish-report": false
     }
    },
    "output": {
     "all_expected": false,
     "checks": {
      "read-summary": {
       "expected": true,
       "actual": true,
       "matches": true
      },
      "edit-draft": {
       "expected": true,
       "actual": false,
       "matches": false
      },
      "publish-report": {
       "expected": false,
       "actual": true,
       "matches": false
      }
     }
    }
   }
  },
  "gate-approval": {
   "code": "def approval(x):\n    record = x[\"record\"]\n    if not record.get(\"owner\") or record.get(\"scope\") != x[\"scope\"]:\n        return {\"release\": \"hold\", \"reason\": \"missing owner or incorrect scope\"}\n    if record.get(\"revision\") != x[\"revision\"]:\n        return {\"release\": \"hold\", \"reason\": \"revision mismatch\"}\n    try:\n        deadline = date.fromisoformat(record[\"expires_on\"])\n    except (ValueError, KeyError, TypeError):\n        return {\"release\": \"hold\", \"reason\": \"unreadable expiration\"}\n    if date.fromisoformat(x[\"today\"]) >= deadline:\n        return {\"release\": \"hold\", \"reason\": \"approval expired\"}\n    return {\"release\": \"eligible for review\", \"reason\": \"approval prerequisites verified\"}",
   "guided": {
    "input": {
     "scope": "demo-report",
     "revision": "r4",
     "today": "2026-03-07",
     "record": {
      "owner": "review-team",
      "scope": "demo-report",
      "revision": "r4",
      "expires_on": "2026-03-08"
     }
    },
    "output": {
     "release": "eligible for review",
     "reason": "approval prerequisites verified"
    }
   },
   "independent": {
    "input": {
     "scope": "local-status",
     "revision": "r7",
     "today": "2026-04-09",
     "record": {
      "owner": "demo-owners",
      "scope": "local-status",
      "revision": "r7",
      "expires_on": "2026-04-09"
     }
    },
    "output": {
     "release": "hold",
     "reason": "approval expired"
    }
   }
  },
  "check-audit-coverage": {
   "code": "def audit_stream(x):\n    expected = set(x[\"expected_refs\"])\n    seen = {row[0] for row in x[\"events\"] if row[1] in {\"allow\", \"deny\"}}\n    counts = {k: sum(row[1] == k for row in x[\"events\"]) for k in (\"allow\", \"deny\")}\n    missing = sorted(expected - seen)\n    return {\"valid_decisions\": counts, \"missing_refs\": missing, \"complete\": not missing,\n            \"unknown_entries\": len(x[\"events\"]) - sum(counts.values())}",
   "guided": {
    "input": {
     "expected_refs": [
      "P1",
      "P2"
     ],
     "events": [
      [
       "P1",
       "allow"
      ],
      [
       "P2",
       "deny"
      ]
     ]
    },
    "output": {
     "valid_decisions": {
      "allow": 1,
      "deny": 1
     },
     "missing_refs": [],
     "complete": true,
     "unknown_entries": 0
    }
   },
   "independent": {
    "input": {
     "expected_refs": [
      "Q2",
      "Q3",
      "Q4"
     ],
     "events": [
      [
       "Q2",
       "allow"
      ],
      [
       "Q3",
       "unknown"
      ],
      [
       "Q5",
       "deny"
      ]
     ]
    },
    "output": {
     "valid_decisions": {
      "allow": 1,
      "deny": 1
     },
     "missing_refs": [
      "Q3",
      "Q4"
     ],
     "complete": false,
     "unknown_entries": 1
    }
   }
  },
  "plan-retirement": {
   "code": "def identity_lifecycle(x):\n    old = x[\"retired\"]\n    links = [row[\"job\"] for row in x[\"jobs\"] if row[\"identity\"] == old]\n    if links:\n        return {\"decision\": \"stop and review dependencies\", \"dependent_jobs\": links}\n    if x[\"owner_approved\"] is not True:\n        return {\"decision\": \"await owner approval\", \"dependent_jobs\": []}\n    return {\"decision\": \"ready for authorized review\", \"dependent_jobs\": []}",
   "guided": {
    "input": {
     "retired": "old-demo-export",
     "jobs": [
      {
       "job": "fixture-summary",
       "identity": "current-demo-reader"
      }
     ],
     "owner_approved": true
    },
    "output": {
     "decision": "ready for authorized review",
     "dependent_jobs": []
    }
   },
   "independent": {
    "input": {
     "retired": "old-sample-reader",
     "jobs": [
      {
       "job": "sample-yearly",
       "identity": "old-sample-reader"
      },
      {
       "job": "sample-daily",
       "identity": "current-demo-reader"
      }
     ],
     "owner_approved": true
    },
    "output": {
     "decision": "stop and review dependencies",
     "dependent_jobs": [
      "sample-yearly"
     ]
    }
   }
  },
  "assemble-control-proof": {
   "code": "def evidence_review(x):\n    needed = set(x[\"required\"])\n    matching = {check[\"name\"] for check in x[\"checks\"] if check[\"revision\"] == x[\"revision\"] and check[\"observed\"] == check[\"expected\"]}\n    return {\"check_revision\": x[\"revision\"], \"supported\": sorted(needed & matching), \"missing\": sorted(needed - matching),\n            \"scope\": \"synthetic control only\"}",
   "guided": {
    "input": {
     "revision": "policy-3",
     "required": [
      "allowed-read",
      "denied-edit"
     ],
     "checks": [
      {
       "name": "allowed-read",
       "revision": "policy-3",
       "expected": "allow",
       "observed": "allow"
      },
      {
       "name": "denied-edit",
       "revision": "policy-3",
       "expected": "deny",
       "observed": "deny"
      }
     ]
    },
    "output": {
     "check_revision": "policy-3",
     "supported": [
      "allowed-read",
      "denied-edit"
     ],
     "missing": [],
     "scope": "synthetic control only"
    }
   },
   "independent": {
    "input": {
     "revision": "policy-5",
     "required": [
      "allowed-summary",
      "denied-publish"
     ],
     "checks": [
      {
       "name": "allowed-summary",
       "revision": "policy-5",
       "expected": "allow",
       "observed": "allow"
      },
      {
       "name": "denied-publish",
       "revision": "policy-4",
       "expected": "deny",
       "observed": "deny"
      }
     ]
    },
    "output": {
     "check_revision": "policy-5",
     "supported": [
      "allowed-summary"
     ],
     "missing": [
      "denied-publish"
     ],
     "scope": "synthetic control only"
    }
   }
  }
 }
};
const content=w.FieldProgramContent||(w.FieldProgramContent={});
const platform=[],security=[];
function row(path,gate,part,slug,title,outcome,minutes,level,prerequisites,terms,theory,work,lab,steps,transfer,proof,ref){
 const gateId=path+"-g"+gate, [workSteps,observation,limit]=work, [failure,fix]=lab, [task,hint,why]=transfer;
 const [resourceKey,how]=ref,[sourceTitle,url]=reference[resourceKey], [artifact,...criteria]=proof, data=runs[path][slug];
 const file="learner-labs/"+path+"/lab.py", command="python3 -B "+file+" "+slug;
 const prototype=slug==="verify-rollback"?" Then open learner-labs/platform/build/README.md in the kit and write the failing-to-passing One-command service platform prototype.":slug==="enforce-draft"?" Then open learner-labs/security/build/README.md in the kit and write the failing-to-passing Secure sample document portal prototype.":"";
 const fmt=x=>JSON.stringify(x,null,2);
 return {id:gateId+"-m"+part,gateId,title,outcome,minutes,level,prerequisites,
  concepts:terms.map(([term,meaning])=>({term,meaning})),theory,
  worked:{input:fmt(data.guided.input),steps:workSteps,expected:observation+"\n"+fmt(data.guided.output),limit},
  lab:{file,setup:"Extract the learner kit. Open its root folder in a terminal and verify Python 3 with python3 --version (Windows often uses py -3). Use the same executable prefix below. The excerpt is from the shipped lab file. All inputs are invented in the script; there is no service, credential, installer, network traffic or external account."+prototype,
   command:command+" guided",code:data.code,expected:fmt(data.guided.output),failure,fix},
  guided:steps.map(([doTask,observe,reason])=>({do:doTask,observe,why:reason})),
  transfer:{task,input:fmt(data.independent.input),hint,check:"After writing your prediction, run "+command+" independent. Compare:\n"+fmt(data.independent.output),why},
  proof:{artifact,criteria},resource:{title:sourceTitle,url,how},review:"AI-authored; human review pending"};
}
const P=(...v)=>platform.push(row("platform",...v));
const S=(...v)=>security.push(row("security",...v));

P(1,1,"follow-request","Locate the first boundary that failed","Classify one local request trace without testing unrelated components.",18,"foundation",
 ["Read a small JSON object; open a terminal only when ready to run Python."],
 [["Listener","A process accepting connections at a local network address and port."],["HTTP status","A numbered outcome in an HTTP response. No reply is not itself a status."]],
 ["A teammate may say the app is down when the request never reached it. Follow the boundaries in order: name lookup, connection, and an application response. A named boundary tells you which evidence can actually exist.",
  "An HTTP 404 is a response: the request reached a responding HTTP component, but the requested resource was not found or not disclosed. A failed connection produces no HTTP status. Don’t rewrite a route to fix a service that never accepted a connection."],
 [["Read the true name_found field.","Read listener_reached: this fixture reached a listener.","Use the observed HTTP status to label the last boundary."],
  "The outcome is application with status 404; this is not a DNS or connection result.","This is a trace-reading model, not a port check or a diagnosis of any live system."],
 ["A status field is None, yet a dashboard labels it as 404.","Keep no-response as its own state; verify which earlier boundary did not pass. Never synthesize an HTTP code."],
 [["Draw name → connection → response and circle the first failed or last observed stage.","The normal path reaches the responder before any status can be observed.","The diagram prevents changing an unrelated app layer."],
  ["Run the guided command. Match each output field with one input observation.","The response says application and 404, rather than connection or name.","This turns the diagram into an auditable conclusion."],
  ["In a scratch copy, make name_found false. Run the guided case again and annotate what evidence is unavailable.","The inferred stage is name and HTTP status is null.","Changes are on a toy copy and demonstrate causal ordering."]],
 ["Predict the failure stage when name lookup succeeds but no listener answers. Explain whether a web status could exist.", "Look for the first false boundary before reading the status.","There is no delivered status if the preceding connection is absent."],
 ["A one-line boundary diagnosis beside the input trace.","Differentiate no connection from a valid HTTP response.","Name the observed stage without claiming a specific underlying cause."],
 ["http","Read Section 15.5.5 on 404 and contrast receiving an HTTP response with this exercise’s no-response branch."]);

P(1,2,"declare-readiness","Separate process start from readiness","Diagnose a configuration problem using a typed local readiness check.",21,"foundation",
 ["Know how to read a key and value; no container runtime needed."],
 [["Process","A running copy of a program."],["Ready","Able to do the agreed useful work, not merely started."],["Type","The kind of data a value represents, such as a whole number or text."]],
 ["A process running after start does not guarantee that it can accept useful work. Separate the operating observation from the readiness contract so a failed prerequisite is reported without guessing whether the program exists.",
  "The example accepts two named modes and an integer worker count from 1 to 8. A value written as text does not match this toy contract. It is better to reject the mismatch clearly than to invent a silent default that makes local and release behavior differ."],
 [["Name the two required settings and their expected data kinds.","Check practice is allowed and workers=2 is an integer in range.","Keep process state separate from the readiness result."],"Both values pass and the process is ready in this example.","No actual process manager, health network, disk checks or capacity claim is involved."],
 ["The service indicator says started but readiness is false with workers listed.","Inspect the exact setting type and range. In the local fixture put a number, not a quoted number; then replay to verify."],
 [["Underline the mode and list the allowed worker boundaries from the code.","The allowed worker range includes both 1 and 8.","Boundary cases often expose off-by-one assumptions."],
  ["Run the guided example and compare process to ready.","A started process can report ready true here; the fields are separate.","Independent fields let the display distinguish distinct outcomes."],
  ["In a copy, try workers=8 then workers=9 and compare invalid_fields.","8 passes the stated bound; 9 flags workers.","A boundary pair is more informative than repeating the same normal example."]],
 ["Predict readiness on an otherwise correct config where workers is text, and name the setting that makes the difference.","JSON quotes distinguish a string from a number.","Configuration is part of a release’s behavior; accepting the wrong shape weakens reproducibility."],
 ["A three-row configuration matrix.","Include numeric in range, exact high boundary, and type mismatch.","Say what is simulated and what a real readiness probe still needs."],
 ["ready","Read the readiness probe section; compare its purpose with the two distinct result fields, without deploying a cluster."]);

P(2,1,"pin-release","Stage the build that actually passed","Link one immutable artifact ID to the CI record that tested it.",24,"core",
 ["Understand a file-version label and the difference between a candidate and an approved release."],
 [["Artifact","A byte-for-byte release output, such as a packaged application."],["CI","A repeatable process that builds or checks a change."],["Pinned ID","A specific artifact ID selected explicitly rather than by a moving label."]],
 ["Reproducible releases separate what was built, what was checked, and what is about to run. A name such as ‘next’ identifies editorial intent but not a particular checked artifact if the name can move between runs.",
  "The lab requires a passed check naming the exact candidate. A failed check for the selected candidate is not erased by a green check for yesterday’s different artifact. Record both the artifact ID and the CI reference so another engineer can read the decision back."],
 [["Find the requested candidate sample-22.","Match reports on exact artifact first; then require status passed.","Capture the CI run stored with the matching report."],"sample-22 is approved by ci-42, not the pending sample-23 report.","This verifies fixture metadata only. It does not validate any real build system or artifact provenance."],
 ["A teammate presents a passed CI run for a different candidate.","Resolve the exact artifact under review, then verify the check row matches it. Retest the intended artifact rather than borrowing the earlier pass."],
 [["Mark which fixture row tests sample-22 and which merely exists.","Only ci-42 joins to the selected artifact and has passed.","Both relationships are required to conclude this candidate was tested."],
  ["Run the example and capture artifact, evidence and approve together.","The green decision always carries a concrete evidence ID here.","A decision without a source would be hard to audit."],
  ["In a scratch copy select sample-23 without editing its CI report.","Its pending check cannot approve the artifact; evidence is null.","This covers the status boundary independently of the selected ID."]],
 ["The newest candidate has a failed report while the prior version has a passed one. Decide whether the named candidate may stage under this toy policy.", "Join on the requested artifact ID before examining the status.","The run must prove the tested build is the build being staged."],
 ["Release selection record with artifact, CI run and decision.","Show one matching-pass and one selected-artifact failure.","Don’t interpret the metadata check as production readiness."],
 ["config","Read the release-engineering discussion of reproducible builds; identify the ID and verification record you would retain for this local example."]);

P(2,2,"repeat-ci","Run a regression from the same seed","Show why isolating test setup makes repeated results meaningful.",25,"core",
 ["Read short lists and compare values; no Git, CI service or project credentials needed."],
 [["Seed","Known starting state supplied to every run."],["Regression","A previously working behavior lost after a change."],["Isolated run","A test whose inputs do not accidentally include state left by another test."]],
 ["A test is a comparison between what happened and what was promised. If yesterday’s run leaves a row present before today’s run, an apparent duplicate can be an environment issue rather than a change in business logic.",
  "These runs append one item to separate copies of a planned list. The independent fixture intentionally supplies one used list as the second starting input; treat that as contaminated setup. Don’t 'fix' the application by deleting every repeated value, which might remove intentional production data."],
 [["Write the known seed and target separately.","Copy each run’s starting list before adding its target.","Compare both resulting lists with exactly one expected addition."],"Each guided start is [first]; both produce [first,draft].","Pure lists model test isolation. They do not test a database, transaction or deployment."],
 ["The second run contains two copies of a target even though the first passed.","Inspect and reset that run’s starting state before instrumenting application code. Run both cases again from independently prepared fixtures."],
 [["Predict from the visible seed what a single successful run contains.","Both expected runs start with one item; the target is appended once.","Specifying the initial condition makes the check repeatable."],
  ["Run the guided case and inspect each inner output list, not just one pass flag.","Both actual lists match the seeded expectation.","Comparing both prevents a clean first run hiding a contaminated repeat."],
  ["In a scratch copy label a starting row as pre-existing, then record why only that scenario changes.","The flag for the mismatched run changes without altering the output of the clean run.","This is a controlled way to distinguish setup drift from behavior drift."]],
 ["Predict which run fails when the second starting list already has the target. Separate test setup from the business feature.", "Compare each exact starting list to the declared seed.","Repeatability requires the same intended initial condition as well as the same code."],
 ["A repeatability note showing starting and ending rows for both runs.","Identify which run was contaminated and what to reset.","State what a separate idempotence test would need to assert."],
 ["test","Read the test fixture and setUp sections; use the fixture idea without copying any example code."]);

P(3,1,"calculate-sli","Count user success without inventing data","Calculate a bounded service signal from a defined denominator.",27,"core",
 ["Compute a simple fraction; know the difference between an event and the time window that contains it."],
 [["Service-level indicator (SLI)","A measured quantity about a user-facing action, such as successful requests divided by eligible requests."],["Service-level objective (SLO)","A target for an indicator over a stated period."],["Eligible event","An event with known status included by the measurement rule."]],
 ["A platform can be running while an operation is failing. Measure the user action and keep both numerator and denominator. Here ok, error and timeout are eligible; missing telemetry stays visible in a separate count.",
  "The rule allows comparison at or above target only when the minimum eligible count is met. A high percentage on too few known results cannot establish the objective. This is one fictional window, not a recommendation for a production service target."],
 [["Classify statuses before calculating.","Count four ok out of five eligible.","Check sample sufficiency and compare 4/5 against the inclusive 80% target."],"80.0% from a sufficient sample meets the fixture target exactly.","This tiny single window does not establish a longer SLO or give stable statistical confidence."],
 ["The percentage looks good but the verdict is insufficient.","Inspect unknown and eligible counts and repair the telemetry record or wait for the configured minimum before making a policy claim."],
 [["Mark each input as successful, eligible failure, or unknown.","Before you divide, the guided five statuses are all known and four are good.","The difference protects the denominator from disappearing errors."],
  ["Run the guided case and point to both the percentage and verdict.","The minimum is met and equality is accepted.","Measure and compare are separate decisions."],
  ["In a scratch copy replace one ok with missing without lowering the minimum.","Eligible falls and the verdict becomes insufficient.","A missing observation is neither a success nor a known failure in this policy."]],
 ["Explain why a window with three good events can have 75.0% but still be too incomplete to judge the objective.", "Check the count of known eligible events before comparing the target.","A displayed ratio and an evidence-quality verdict answer different questions."],
 ["A service measurement note with policy and observed counters.","Record both numerators and independent unknown count.","Check one equality boundary and one insufficient case."],
 ["slo","Read the discussion of choosing a user-centric SLI. Treat the exercise minimum and target as fictional local policy."]);

P(3,2,"read-request-trace","Follow one failing request","Correlate one request with its own events and distinguish missing telemetry from a known failure.",28,"core",
 ["Know that a log row is one recorded event; be able to compare IDs and timestamps."],
 [["Request ID","A reference that joins events from the same user operation."],["Span","One measured stage within a request."],["Correlation","Aligning evidence about the same event before drawing a conclusion."]],
 ["A failing request may appear at multiple layers. Filter by a single request ID before reading the timeline, then order the matching events. Another request’s successful cache or database entry cannot fill a gap in the failing request’s trace.",
  "The earliest observed error points to where the failure was first recorded, not necessarily its underlying cause. Missing telemetry merits a separate label; a response error cannot tell you what an absent dependency span would have said."],
 [["Choose A2 and ignore A1 even though its time overlaps.","Sort A2 by recorded timestamp.","Find read:timeout before the later finish:error."],"A2 has a first observed read failure and no missing expected stage.","Synthetic timestamps alone cannot establish causation, user identity, or infrastructure-wide health."],
 ["An apparently healthy dependency record belongs to a different request ID.","Filter complete request IDs and retain missing stages in the evidence. Do not merge traces from nearby times to fabricate completeness."],
 [["Circle the target ID and cross out rows from a different request.","Only three rows remain for A2.","The time window alone groups unrelated activity."],
  ["Run the example; locate the earliest observed failure.","Read has a timeout before finish reports an error.","A downstream observation is not necessarily the originating symptom."],
  ["In a copy remove A2’s read line and compare the missing list.","The stage is missing, not confirmed healthy or confirmed timed out.","Recording uncertainty makes handoffs safer."]],
 ["Separate a final error and an unobserved catalogue span for B7 even though B6 has a visible catalogue success.","Use the request ID before reading the timestamp.","Unknown evidence must not be filled with an unrelated request."],
 ["A three-line request timeline and uncertainty note.","Use only the chosen request ID.","Separate observed failure from the unobserved stage and from root cause."],
 ["monitoring","Read the sections about black-box versus white-box monitoring and why diagnostics complement user-facing signals."]);

P(4,1,"verify-rollback","Verify recovery after restoring a build","Gate a staged rollback using build, configuration and user-workflow evidence.",27,"core",
 ["Understand pinned artifacts and a fixed replay of user actions."],
 [["Rollback","Restoring a previously selected version or configuration under an approved plan."],["Verification replay","Repeating the same known user journey to see whether it works after a change."],["Compatibility","Whether a release can use the current configuration and data contract safely."]],
 ["Replacing a version is an action; recovery is an observation. Use the known-good identity and its compatible settings, then rerun a named request checklist. A command exit or a candidate artifact name does not prove application behavior.",
  "The fixture decides recovery only if the build is restored, configuration is compatible, the run has enough observations, and successes reach the stated bound. Report remaining replay failures even when the toy checks allow recovery."],
 [["Compare restored v4 to the expected v4.","Check that the configuration boolean is true.","Count two successes across three verification attempts and compare both requirements."],"The rollback is ready and verified under its toy gate; one replay still failed.","This cannot prove a real rollout recovered data or any production measurement improved."],
 ["Artifact restored and a few replay responses are green, but verified_recovery is false.","Check the readiness and compatible configuration inputs; if still unsure, keep recovery unverified and re-run the named cases after repair in the toy lab."],
 [["Write one action separately from one user-visible response.","Restoring v4 is the action; observing replay outcomes is evidence.","Different nouns prevent announcing recovery too early."],
  ["Run the guided fixture; record the residual error without changing the target.","It is 2 of 3 successes, not 3 of 3.","A residual failure is useful evidence, not a reason to remove it from the report."],
  ["In a copy simulate only one observed response. Keep the minimum at three.","The sample no longer verifies recovery even if the one result is okay.","A minimum rule guards against premature closure."]],
 ["The correct v8 artifact is restored and two replay requests pass but the compatibility input is false. Predict the readiness and recovery labels.", "Apply each gate condition separately instead of averaging facts.","A green replay cannot cancel an explicitly unmet prerequisite."],
 ["A concise rollback verification record.","List restored ID, readiness, replay counts and any residual failure.","State why the evidence does or does not satisfy the configured checks."],
 ["incident","Read the operational response guidance on coordination and recordkeeping. Map the restoration action and verified outcome into separate log entries."]);

P(4,2,"review-incident","Write a timeline an operator can use","Calculate response intervals and preserve uncertainty about unverified outcomes.",24,"core",
 ["Subtract minutes on one consistent clock; no incident system required."],
 [["Onset","The earliest stated moment a condition began in the fixture."],["Detection lag","Time from onset to the first observation that triggered investigation."],["Verified recovery","Evidence that the agreed user action works again, rather than an optimistic guess."]],
 ["Incident notes become useful when the facts are in order and responsibilities can be handed over. Distinguish the first possible onset, first detection, major action and verified result. One timestamp cannot stand in for all four events.",
  "A missing recovery timestamp means the exercise cannot calculate time to verification yet. Mark it pending and name the next check. It is more honest than recording a rollback timestamp as closure or filling in a duration from expectation."],
 [["Read onset 2, detection 6, action 8 and verification 11 on the same clock.","Subtract onset from detection: 6−2.","Calculate action-to-verification 11−8 without relabeling either as incident length."],"Detection lag is 4 minutes; action to verified recovery is 3 minutes.","This fabricated fixture’s verification timestamp represents a passing workflow observation already recorded; a timestamp by itself is not proof of recovery."],
 ["A review shows negative lag or reports a numerical recovery time with no verified observation.","Check chronological order and separate absent from zero. Leave a pending verification item instead of guessing."],
 [["Write the four events in order and label the condition verified at each.","Only the last event verifies the outcome.","A chronology is a record of facts, not retrospective guesses."],
  ["Run the guided timeline and check the two subtraction results.","4 and 3 minutes refer to different intervals.","A handoff that names the intervals is easier to interpret."],
  ["In a scratch copy put verification earlier than action and read the rejection reason.","Validation flags out-of-order timestamps.","Reporting a negative interval would hide a trace error."]],
 ["An incident has onset 5, detection 9, action 12, and no verification yet. Write which interval is knowable and the next piece of evidence.", "A nullable finish time is not a number to subtract.","Separate detection speed from verified restoration rather than claiming service has recovered."],
 ["An incident note with timeline and pending check.","Show observed vs absent timestamps explicitly.","Name an owner or next action without claiming unobserved recovery."],
 ["incident","Read the incident response roles and working record guidance. Translate the useful fields to this local practice, not its organizational staffing."]);

P(5,1,"calibrate-canary","Compare a staged change to its control","Use matched canary/control outcomes, sample minimums and a decision threshold.",30,"extension",
 ["Calculate a percentage and subtract rates in percentage points; know why two samples can differ in size."],
 [["Canary","A smaller, controlled slice that tries a change before increasing exposure."],["Control","A comparable part that stays on the known baseline during the trial."],["Percentage point","The numerical difference between two percentages."]],
 ["A small staged trial is useful only if its baseline is comparable and its stop condition is agreed before the results. Count user-visible failures per eligible attempt, not just totals, because the candidate might see fewer requests.",
  "Our toy rule pauses when a sample is too small, and allows continuation at most a ten-percentage-point increase when enough data is present. Equality is explicitly allowed for this lesson. In a real system the cost of failures and sample design should drive the rule."],
 [["Confirm both groups meet the minimum size of 20.","Compute control 1/20=5% and candidate 3/20=15%.","Subtract to get a ten-point increase; compare to the inclusive limit."],"Continue the staged toy trial at equality; do not label this a full production release.","Tiny synthetic groups do not establish safety, statistical significance or transfer to other traffic."],
 ["“Zero failures” makes the candidate look ready although there are too few observations.","Hold the decision at the minimum-size gate. Record counts by group, then wait for or collect comparable approved evidence."],
 [["Mark the numerator and denominator for each group before comparing.","Control is 1/20; candidate is 3/20.","Raw bad counts would obscure differences in exposure."],
  ["Run the guided case and explain why the output is continue instead of hold.","The difference is 10.0 points and equality is allowed.","Use the stated inequality, not what you assumed it meant."],
  ["In a copy replace the candidate failed count with four while keeping twenty observations.","The resulting difference exceeds the limit and the toy gate holds.","A useful check verifies both sides of the release boundary."]],
 ["Two groups report zero failures, but the candidate has only 10 observations. Decide whether the control policy has enough information.", "The minimum comes before the rate comparison.","Missing evidence should not let the lower-volume group appear proven."],
 ["A staged-release decision slip.","Show denominators, evidence gate and precise difference when calculable.","State when to wait, continue the trial, or hold without implying live deployment."],
 ["canary","Read the three necessary canary capabilities and the discussion of comparisons; treat lesson numbers as made-up."]);

P(5,2,"estimate-capacity","Scale the actual bottleneck first","Predict backlog direction when workers share a bounded dependency.",28,"extension",
 ["Multiply whole-number rates and distinguish arrivals from completed work."],
 [["Arrival rate","New work entering a queue per time unit."],["Bottleneck","The smallest effective capacity along the same work path."],["Backlog","Work that has arrived but not finished."]],
 ["When workers share storage or another finite resource, total throughput cannot exceed whichever stage is narrower. Adding workers beyond the dependency limit can leave throughput unchanged and add operating overhead.",
  "Use the units consistently. Estimate worker capacity, take the lower rate, then subtract arrivals. A positive net rate drains backlog up to zero; a negative net rate adds backlog. This deterministic calculation guides a follow-up measurement, not a claim about production workload."],
 [["Multiply 3 workers by 4 jobs per minute.","Take the smaller of 12 worker jobs and the dependency cap of 10.","Subtract 9 arrivals, then apply a net drain of one per minute for three minutes to a backlog of six."],"Effective capacity is 10 jobs/minute and three jobs remain after the window.","Assumes stable rates, identical job cost, one fixed shared limit, and no retries or scheduling delays."],
 ["Adding workers does not improve the modeled effective rate.","Locate the limiting stage first; change only one capacity in a scratch comparison and verify the expected result before proposing more complexity."],
 [["Write the two potential rate limits with units.","The worker and dependency limits remain separate before taking the minimum.","The estimate becomes wrong if a total capacity is added to an unrelated limit."],
  ["Run the guided example, and subtract arrivals from effective throughput.","Net drain is +1 job per minute, not +3 or +12.","Only work beyond new arrivals can reduce existing backlog."],
  ["In a copy increase worker count but leave the shared cap at 10.","Effective rate and backlog remain unchanged.","Testing a counterfactual distinguishes a known bottleneck from a guess."]],
 ["With five workers, a shared cap of 12, and 13 arrivals per minute, predict direction and backlog after four minutes.", "The sign of effective minus arrivals matters; a negative drain increases backlog.","A more powerful front stage cannot fix a narrower downstream stage under these assumptions."],
 ["A short capacity note with an explicit follow-up measure.","Compare both rates, sign the backlog change, name an assumption.","Do not claim production throughput from this synthetic fixture."],
 ["overload","Read why finite capacity and traffic growth produce overload. Use the toy model as a hypothesis to test, not as a production planning equation."]);

S(1,1,"decide-scope","Decide from actor, action and resource","Derive a small defensive permission matrix for a fictional library.",21,"foundation",
 ["Read a text label for an actor, an action and a resource; no network or account needed."],
 [["Authentication","Establishing who the actor is."],["Authorization","Deciding if that actor can do a specific operation to this resource."],["Default deny","No permission exists unless an explicit rule grants it."]],
 ["Knowing an identity does not grant every kind of access. On every protected decision, consider the exact action and resource as well as the identity. A role label by itself does not carry a reliable ownership statement.",
  "The fictional reader can read their own loan only. A curator can read a scoped team record but gains no write permission from that read. Use a positive and a negative case; a green single test does not show the full boundary."],
 [["Identify demo-p and operation read in both rows.","Compare each record owner with the trusted fixture identity.","Record which rule, not just which role name, yields each decision."],"Own loan is allowed; the other loan is denied.","There is no login, database, public target, or production authorization service in this lab."],
 ["Both records show allow because the program checked only the word ‘reader’.","Add the resource ownership condition to the toy policy and verify both outcomes; keep unknown identities denied."],
 [["Write reader and record owner beside both cases.","One row compares demo-p to itself; the other compares demo-p to demo-q.","A visible matrix makes object scope explicit."],
  ["Run the guided check and record both decisions.","One read is allowed and one denied.","This proves neither blanket access nor blanket denial."],
  ["In a scratch copy remove the actor ID and verify the decision stays denied.","The missing identity does not acquire permission.","Default deny should hold for incomplete policy inputs."]],
 ["A curator in North attempts to read and then write a North resource. Predict the two decisions from the disclosed role rule.", "An actor can meet scope requirements without being allowed the chosen operation.","The table distinguishes action from identity and ownership scope."],
 ["A two-role, two-action policy matrix.","Name the relevant identity and object attributes.","Show expected and observed allow and deny using only invented records."],
 ["auth","Read the deny-by-default and validate-permissions sections. Treat the stated role policy here as original toy requirements."]);

S(1,2,"trust-boundary","Use the trusted source for scope","Identify why an approved operation can still be refused at a boundary.",22,"foundation",
 ["Read a short mapping table; know that a system can get information from more than one source."],
 [["Trust boundary","A place where the source or authority of data changes."],["Reference","A value used to locate a record; not automatically proof of identity."],["Scope","Which objects and actions a particular approval applies to."]],
 ["A system must know which source supplies an authoritative identity or permission. The lab begins after authentication: a controlled directory supplies the fictional group. A requested group is not allowed to override it.",
  "The policy checks two independent facts: group matches the resource and the action is view-summary. It returns a small reason category without copying information about other groups. A missing or incomplete fixture identity gets no access."],
 [["Use staff-alpha as a key into the private simulation’s trusted directory.","Compare its studio group with the resource group.","Check view-summary against the policy rather than accepting any requested action."],"The fixture grants the explicitly listed group and action.","There are no real credentials here. In a real app use an established, verified identity integration, not this dictionary as authentication."],
 ["A decision is inappropriately allowed after comparing an untrusted group label.","Read group only from the designated trusted identity record. Re-test an approved matching case and an approved action outside the approved group."],
 [["Draw controlled identity map → decision ← requested resource and action.","One data source supplies authority and the other supplies a request.","A simple diagram shows where trust changes."],
  ["Run the guided fixture and identify which two conditions agree.","The group matches and the action is allowed.","Documenting both facts makes decisions explainable."],
  ["In a scratch copy use an unknown identity reference to check the stated default.","The result is deny with the unknown-identity reason.","Missing authority can’t count as permission."]],
 ["The action is permitted for the right group, but staff-orchid belongs to atrium and the resource is in reading-room. Explain the decision.", "The same action may be valid in another group without being valid here.","Authority follows the trusted record and requested resource, not the name of the operation alone."],
 ["A one-page trust-boundary diagram and outcome table.","Separate authority, input and recorded reason.","Do not claim the unit test verifies authentication."],
 ["auth","Read the guidance on validating permissions and considering relevant attributes. In this lab the trusted directory is a fixture replacing a real integration."]);

S(2,1,"enforce-draft","Protect a draft edit from unintended changes","Implement and verify one server-side edit decision with a stable denial state.",28,"core",
 ["Read a fictional record with owner, status and caption; distinguish input from saved state."],
 [["Invariant","A rule that must remain true after every allowed or denied operation."],["Authoritative record","The copy the service uses to judge and apply a change."],["Allowlist","An explicit list of operations or fields the policy permits."]],
 ["An edit rule is about the stored object, not whether a button appears. This toy update requires an owner, draft state and one named field. Independent input validation ensures a whitespace-only or oversized caption does not count as a legitimate update.",
  "A denied operation should not partially update the record. Compare the entire before/after object for a denied case to verify that owner, status and caption are preserved. Retain equal behavior for all authorized clients rather than relying on the frontend to enforce it."],
 [["Read the trusted actor and the old state.","Check owner, draft status and field allowlist.","Trim the allowed caption and return a separate updated record."],"The draft remains a draft under invented-author, with caption Meadow.","The script is one defensive unit function, not a web endpoint, full security assessment or safe template for unrelated policies."],
 ["A locked record returns deny but its caption has changed.","Move the update after authorization and field/value validation. Compare the full record in the denied fixture, not the decision flag alone."],
 [["Write the expected before/after caption and IDs for the guided fixture.","Only caption changes; owner and status stay the same.","The test includes the non-changing fields as an invariant."],
  ["Run the guided example and read every record field returned.","An allowed draft edit trims the caption but keeps the stable identity and state.","A green allow flag isn’t a substitute for checking behavior."],
  ["In a scratch copy try a whitespace-only caption while keeping the actor and state approved.","The decision becomes false and the old caption is preserved.","Authorized actor status does not bypass allowed input rules."]],
 ["Predict the result when the owner requests the allowed field change on a published item.", "Evaluate ownership and current record status separately.","An owner can retain read or governance rights without being allowed to change every state."],
 ["Two before/after test rows for a small edit operation.","Verify the allowed row’s exact mutation and the denied row’s unchanged state.","Document the scope of the policy."],
 ["auth","Read the sections on checking permissions for each action and writing focused authorization checks. The status and field rules are fictional."]);

S(2,2,"retain-audit-fields","Keep an audit trail without copying private inputs","Project an audit event to only its approved diagnostic fields.",25,"core",
 ["Read key/value records and distinguish an event message from the original form body."],
 [["Audit event","A narrowly scoped record of what was decided and when or where it was observed."],["Data minimization","Keeping only the information justified by the task."],["Correlation ID","A low-detail reference that can link related records without reproducing full input content."]],
 ["A diagnostic event should describe the outcome without retaining everything submitted to the service. Use an explicit field allowlist so a new form field does not automatically become available in logs, exports, or support tools.",
  "Separate the policy question ‘what should we collect?’ from implementation details such as transport and retention. This lab permits request reference, action, decision and reason category. It purposely does not treat an omitted field count as proof that the retained values are safe in real deployments."],
 [["List the four approved field names.","Copy only those entries from the fictional event.","Record how many other keys were intentionally not included."],"Four approved fields remain and two other fields are omitted.","Input values are fabricated and known-safe. Real logging needs reviewed value constraints, retention/access policy and operational handling."],
 ["A raw note or a newly added form field appears in the event output.","Project known-purpose fields from the fixture instead of copying all input. Re-run a synthetic added-field test to verify the log remains narrow."],
 [["Underline approved names and label other fields as out of scope.","The event’s reason category remains useful without the form or email.","Collect for the diagnostic purpose rather than by convenience."],
  ["Run the guided script and inspect the output object for key names; scan it for the fictional note text as well.","The approved request reference, action, decision, reason remain; no raw note text does.","Check both usefulness and prohibited content."],
  ["Add a fictional extra field to a scratch copy and rerun.","Only the omission count changes.","An allowlist should remain narrow when the source grows."]],
 ["Predict which fields survive and the omitted count when a new draft_text, added_label and actor_display are present.", "Count the input keys not in the four-name allowlist.","Unknown input fields should not quietly become log contents."],
 ["A before/after synthetic event with written field justifications.","Show the useful retained categories and absence of prohibited fields.","State what the example does not prove about real logging."],
 ["logs","Read the data-to-exclude and event-attribute sections. Adapt the principle to your own fixture without including real addresses, credentials or submitted text."]);

S(3,1,"diff-grants","Separate missing rights from extra rights","Turn a static permission table into a reviewable defensive change proposal.",25,"core",
 ["Describe two explicit job actions and distinguish a requested change from an approved change."],
 [["Least privilege","Granting only permissions required for the named purpose."],["Excess grant","A permission present in the fixture but not justified by the stated needs."],["Missing grant","A required permission absent from the current fixture."]],
 ["Permission reviews begin with a written statement of needed work. Treat the current grant list as an observation, not the desired policy. A role can have both an unneeded permission and a missing permission at the same time.",
  "Compare the sets in both directions. This lab never edits a permission: it creates a reviewable proposal. Assign responsibility and approval for any real decision, and test the authorized job still works after a change."],
 [["Build a set from the stated needed operations.","Compare actual grants against the needed set for excess.","Reverse the difference for missing and list the intersection for stable required access."],"write-audit is missing, export-catalogue is excess, and read-labels stays required.","This is a local static table comparison, not an account inspection or an authorization to make changes."],
 ["A report says permissions are safe because one needed operation exists.","Compute both differences. Keep the intersection visible and do not propose blanket removal."],
 [["Write why each needed permission is justified by the stated fictional job.","read-labels and write-audit have separate purposes.","A stated purpose makes the comparison reviewable."],
  ["Run the comparison and annotate the three output arrays.","Missing and excess point in opposite directions.","A one-sided diff could leave a stopped workflow or an unnecessary privilege."],
  ["In a scratch copy add write-audit to actual while leaving export-catalogue untouched.","Missing becomes empty; excess is still present.","One fixed dimension does not automatically resolve the other."]],
 ["Compare needed read-inventory/edit-own-note with observed read-inventory/delete-inventory. Write the review proposal without performing it.", "Ask what disappears if you subtract current grants from the written requirements.","The proposed subtraction and the proposed addition answer two independently testable concerns."],
 ["A scoped permissions review note for owner approval.","Name required, missing, excess and preserved actions.","Describe which post-change checks you would run on an approved sandbox."],
 ["auth","Read OWASP’s least-privilege guidance. Use it to justify the method, not to treat this synthetic current list as a real account."]);

S(3,2,"regress-policy","Verify a remediation without breaking the job","Check preserved allowed work alongside a removed permission.",27,"core",
 ["Create a written expected policy from a task brief before opening the sample current grants."],
 [["Positive test","A case that confirms a required action still works."],["Negative test","A case that confirms a prohibited action is refused."],["Regression evidence","Expected and actual results retained so the effect of a change can be assessed later."]],
 ["Removing an excessive permission is incomplete if a required action disappears too. Use a synthetic allowed-and-refused matrix anchored in the stated policy. Keep expected decisions separate from the observed current rule set.",
  "This harness compares an already proposed toy grant set to those outcomes; it does not exercise a live endpoint or simulate a break-in. A mismatch in either direction should pause the remediation claim until the test inputs and intended scope are reviewed."],
 [["Read the named allowed operations before looking at the proposed list.","Compare required read and write cases individually.","Verify grant-editor is absent because it is not needed."],"All three guided observations match the declared expected decisions.","This verifies a finite toy policy list, not missing real checks or hidden inheritance."],
 ["A learner records only the revoked grant and misses a required action regression.","Add a separate positive check for every required action in this fixture. Confirm the expected policy and review scope before declaring success."],
 [["Place A for allowed and D for denied beside all expected decisions.","The result requires positive as well as negative evidence.","This avoids using the observed output as its own specification."],
  ["Run the guide and inspect each matches field.","The three checks match, with two true observations and one false observation.","A desired deny can be a passing test without being successful access."],
  ["In a scratch copy remove write-note from the observed grants.","The required write case fails even though grant-editor is still denied.","Regression verification protects ordinary work as well as boundaries."]],
 ["Compare the report worker’s proposed set against the given allowed-summary/denied-publish requirements. Identify both extra and missing behavior.", "Do not stop after the first mismatching row.","A remediation that fixes only a denial can still break a required edit, and vice versa."],
 ["A three-case expected/observed remediation table.","Make both failure directions visible.","Name one role or environment not covered by the lab."],
 ["ssdf","Read how the framework asks teams to verify development practices and retain evidence. This toy test set is much narrower than framework adoption."]);

S(4,1,"gate-approval","Check a release approval as structured evidence","Apply owner, scope, revision and expiration rules to a local release decision.",29,"core",
 ["Read an ISO date such as 2026-03-07 and compare two dates in the same calendar."],
 [["Release gate","A condition that must be met before proceeding with a release decision."],["Approval scope","The specific action or output the approving party covered."],["Expires on","Here, the first date on which the approval is no longer valid."]],
 ["An approval is evidence of one decision, not a reusable general permission. Keep the named owner, allowed scope, exact revision and boundary date together so a stale or unrelated approval cannot be mistaken for the current one.",
  "Our fictional policy fails closed when required evidence is absent or invalid. Passing the checks makes a case eligible for authorized review; the simulator does not deploy or publish anything, and a passing example does not grant operational authority."],
 [["Match the revision and scope against the candidate.","Verify there is a named owner and an interpretable expiration.","Compare March 7 with the first invalid day March 8."],"The sample is eligible for review, not automatically released.","No outside systems, real approval records or live publication are involved. Date and scope logic are fixture policy only."],
 ["A related approval exists, but its revision or its boundary date does not match.","Hold the workflow and obtain evidence scoped to the correct revision and date. Avoid editing a synthetic test fixture to make an actual exception look approved."],
 [["Underline the approved scope, version and expiry before computing the result.","All three must refer to this one candidate.","A generic approval can’t replace scoped evidence."],
  ["Run the guided case and report its wording literally: eligible for review.","No real release was enabled.","Keeping the output label precise avoids overstating what the gate proves."],
  ["In a scratch copy change revision to a different ID while holding other inputs constant.","The toy gate returns hold and revision mismatch.","Changing one fact tests which rule governed the decision."]],
 ["Predict what happens on the exact expiry date even though owner, scope and revision match.", "The fixture defines expiry as the first disallowed day.","A documented boundary matters more than the informal phrase ‘it expires today’."],
 ["An approval decision record with scope, revision, owner and date.","Show one valid and one boundary/invalid case.","Record hold reasons without any real names, approvals or credentials."],
 ["ssdf","Read the framework’s verification and recorded decision guidance. The exact fictional expiry convention is defined only inside this lesson."]);

S(4,2,"check-audit-coverage","Detect an incomplete audit trail","Reconcile expected request references with visible decision events.",26,"core",
 ["Read a list of expected request references and short decision categories."],
 [["Decision event","A record containing a named action outcome, not a full replay of the input."],["Coverage","Whether the expected decisions are actually observed."],["Reconcile","Compare the expected list against what was recorded and explain the difference."]],
 ["Operators need to know whether the expected audit records arrived before concluding that every decision followed policy. Compare coverage by reference, not row count; one duplicated event or one unrelated record can hide the gap.",
  "This lab recognizes allow and deny as concrete recorded decisions. An unknown entry does not prove a gate granted or refused anything; it is counted and treated as incomplete. Real operations need independently defined source records, timestamps, retention and review scope."],
 [["Write the intended references P1 and P2.","Match only named decision categories to those references.","Check the missing list independently of the total event count."],"One allow, one deny, no missing references: the tiny synthetic coverage check is complete.","Completeness here only means expected local references are represented, not security correctness, integrity or absence of duplicate decisions."],
 ["The audit line count matches expectation but the missing_refs list is nonempty.","Compare references and category values. Investigate missing/unknown events in the toy fixture without substituting other results or filling in a guessed decision."],
 [["Annotate each row as valid recorded decision or unknown.","P1 and P2 have recognized outcomes.","A row exists separately from an interpretable result."],
  ["Run the guided case and identify the evidence behind the completeness flag.","Every expected reference occurs with a usable decision.","The reason is set coverage, not simply counting lines."],
  ["In a scratch copy add an unrelated row and remove one expected reference’s decision.","The total can stay constant while true coverage falls.","This catches false assurance from totals alone."]],
 ["Reconcile Q2, Q3 and Q4 against a valid Q2 result, unknown Q3 and unrelated valid Q5. List missing expected references without assigning outcomes to them.", "Decisions for Q5 do not substitute for absent expected IDs.","Visibility gaps can coexist with seemingly healthy aggregate counts."],
 ["A coverage review table and one scoped next check.","Show valid counters, unknown entries and named missing references.","Do not infer what the missing services decided."],
 ["logs","Read the event attributes and monitoring/testing guidance. The lab checks a small coverage condition; it is not a SIEM deployment or a logging audit for any real service."]);

S(5,1,"plan-retirement","Plan a scoped service-identity retirement","Verify dependencies and authorization before proposing removal of access.",28,"extension",
 ["Understand who owns the decision to change an identity, and why jobs can depend on it."],
 [["Service identity","An identity used by software for a named function rather than by a person."],["Dependent job","An approved workflow that still references the identity being reviewed."],["Retirement plan","A bounded change proposal with owner approval and verification, not the action itself."]],
 ["Removing unused capabilities can reduce ongoing exposure, but usage and ownership must be checked first. A control that blindly revokes a still-required identity can stop legitimate work and encourage hurried exceptions.",
  "The toy planner reads a stated list of job references and an explicit approval flag. If any dependency remains, it stops for review. If no dependency remains, it still asks for authorization. It never changes permissions; the output is a preparation record."],
 [["Find all references to old-demo-export in the list.","Check the separate owner_approved field.","Keep the decision language at ready for authorized review."],"No dependencies are listed and approval is true, so the proposal is ready for review only.","The toy list is not proof of inventory completeness or availability of a production owner."],
 ["A retirement memo says ready even though a named job still uses the old identity.","Pause and list the dependency. Ask the owner to review the handoff and verify job continuity before any approved retirement."],
 [["List which fictional identity each job explicitly uses.","The sample-summary job names current-demo-reader, not the old identity.","Reference mapping can be audited without accessing account credentials."],
  ["Run the guide and state what the output does not do.","It proposes authorization review; it doesn’t disable a job or identity.","Keeping planning separate from execution prevents surprise changes."],
  ["In a scratch copy switch owner_approved to false, leaving dependencies empty.","The proposal now awaits owner approval.","Lack of dependencies does not substitute for consent."]],
 ["Owner approval is present, but the sample-yearly job still references the old identity. Decide what to document and what not to do.", "An approval flag does not erase a concrete dependency.","A planned change protects authorized work by making dependencies and verification visible."],
 ["A local identity-retirement proposal with no live action.","Name dependencies, approval state and verification owner or next question.","Label the source as an invented inventory and avoid claims about real access."],
 ["controls","Read the purpose of the Access Control family in NIST SP 800-53; use it to place ownership and lifecycle thinking, not as a certification checklist."]);

S(5,2,"assemble-control-proof","Build one defensible control evidence bundle","Verify that positive and negative evidence belongs to the intended policy revision.",30,"extension",
 ["Write expected outcomes from a policy and distinguish them from observed test results."],
 [["Control","A defined safeguard with a stated purpose and verification method."],["Revision","A specific version of the policy being checked."],["Evidence gap","A required expected/observed check not demonstrated for that version."]],
 ["A project reviewer needs to know what safeguard you chose, why it matters, and under which revision a run supports it. An observed denial under an old policy does not establish that the new policy still denies the same action.",
  "This local exercise recognizes named checks only when expected and observed match on the desired revision. It reports verified toy evidence and missing evidence separately. A tight portfolio demonstration is a claim about a controlled sample, not a compliance statement or a broad security assurance claim."],
 [["List the two named checks required for policy-3.","Match each record to that revision and compare expected with observed.","Report supported and missing check names explicitly."],"Both required checks are supported for policy-3; the gap list is empty.","This is a synthetic comparison only; it is not proof about any service, deployment, environment or full control family."],
 ["A passed result appears in a bundle but its recorded policy version is older than the version being reviewed.","Keep the historical result, label its version, and rerun the required check on the intended toy policy. Don’t relabel an old observation."],
 [["Write the target version and required checks at the top of a fresh evidence note.","The two desired observations have meaningful names, not just an overall green label.","Clear names let another person verify the same behavior."],
  ["Run the guide and map each supported entry to the correct result and version.","Both conditions align on policy-3.","Test evidence needs both behavioral and version scope."],
  ["In a scratch copy move one passing observation to a different revision.","The missing list grows although the earlier record still exists.","An old test result can be retained without counting it as current proof."]],
 ["Policy-5 has a current allowed-summary result and an older denied-publish result. Determine which required claim remains unsupported.", "Match both expectation/observation and revision before counting a result.","Only correctly scoped evidence can support the current claim."],
 ["A compact control evidence artifact with two test records and one limitation.","Keep original policy revision with each observation.","Do not turn a synthetic positive/negative unit check into a certification or job claim."],
 ["nice","Read NIST’s distinction between tasks, work roles and job titles. Use the artifact to describe an observable defensive task, not a job credential."]);

content.platform=Object.freeze(platform);
content.security=Object.freeze(security);
})(window);
