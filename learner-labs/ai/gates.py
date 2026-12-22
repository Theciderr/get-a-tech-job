"""Deterministic, local Applied AI fixtures. Python 3.9+, standard library only."""
from collections import Counter
from math import isfinite
import json
import sys

def classification(expected, predicted, label):
    good = sum(e == p for e, p in zip(expected, predicted))
    found = sum(e == p == label for e, p in zip(expected, predicted))
    return {"correct": good, "n": len(expected), "tp": found,
            "fp": predicted.count(label) - found, "fn": expected.count(label) - found}

def gate1():
    train = ["status"] * 5 + ["fees"] * 3
    held = ["fees", "fees", "status", "fees"]
    label, top = Counter(train).most_common(1)[0]
    return {"train_n": len(train), "baseline": label, "train_mode_count": top,
            "held_labels": held, "held_score": classification(held, [label] * len(held), "status")}

def guarded_queue(value):
    options = {"status", "fees"}
    if not isinstance(value, dict):
        return "review: no structured output"
    if type(value.get("queue")) is not str or value["queue"] not in options:
        return "review: unknown queue"
    if type(value.get("reason")) is not str or not value["reason"].strip():
        return "review: missing rationale"
    score = value.get("score")
    if type(score) not in (float, int) or not isfinite(score) or not 0 <= score <= 1:
        return "review: invalid score"
    return value["queue"] if score >= .75 else "review: low confidence"

def gate2():
    fixture = [{"queue": "status", "reason": "Parcel status", "score": .9},
               {"queue": "fees", "reason": "", "score": .92},
               {"queue": "fees", "reason": "Maybe a fee", "score": .55},
               None, {"queue": "fees", "reason": "Fee", "score": True}]
    return {"routes": [guarded_queue(x) for x in fixture]}

def gate3():
    labels = ["urgent", "routine", "urgent", "routine", "urgent", "routine", "routine", "routine"]
    baseline = ["routine"] * 8
    candidate = ["urgent", "urgent", "routine", "routine", "urgent", "routine", "routine", "routine"]
    return {"baseline": classification(labels, baseline, "urgent"),
            "candidate": classification(labels, candidate, "urgent"),
            "candidate_alerts": candidate.count("urgent"), "urgent_cases": labels.count("urgent")}

def gate4():
    cards = [
        {"id": "desk-r2#locker", "subject": "loan return", "location": "Locker B", "current": True},
        {"id": "desk-r1#locker", "subject": "loan return", "location": "Locker A", "current": False},
        {"id": "poster-r3#b", "subject": "evening classes", "location": "Room B", "current": True},
    ]
    def route(subject):
        evidence = [x for x in cards if x["current"] and x["subject"] == subject]
        if len(evidence) != 1:
            return {"state": "review", "citation": None}
        return {"state": "supported", "citation": evidence[0]["id"], "answer": evidence[0]["location"]}
    return {"known": route("loan return"), "unsupported": route("evening locker hours")}

def gate5():
    # In this demo yesterday's observed demand is available at each day's prediction cutoff.
    series = [20, 22, 21, 19, 20, 23, 24, 21]
    split = 5
    train, held = series[:split], series[split:]
    from_train = sum(train) / len(train)
    lags = series[split - 1:-1]
    mae = lambda guess: round(sum(abs(t - p) for t, p in zip(held, guess)) / len(held), 3)
    return {"train_mean": from_train, "held": held, "lag_predictions": lags,
            "train_mean_mae": mae([from_train] * len(held)), "lag_mae": mae(lags),
            "version": "demand-fixture-v1"}

GATES = {i: f for i, f in enumerate([gate1, gate2, gate3, gate4, gate5], 1)}
if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ("1","2","3","4","5"):
        raise SystemExit("Usage: python3 learner-labs/ai/gates.py [1–5]")
    print(json.dumps(GATES[int(sys.argv[1])](), indent=2))
