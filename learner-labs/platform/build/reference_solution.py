"""Optional reference. Open only after attempting the starter."""


def decide(candidate, ci_report, readiness, replay):
    if ci_report.get("artifact") != candidate or ci_report.get("passed") is not True:
        return "hold", "candidate-unverified"
    if readiness is not True:
        return "hold", "not-ready"
    if len(replay) < 10 or any(outcome not in {"ok", "error", "timeout"} for outcome in replay):
        return "hold", "replay-incomplete"
    if sum(outcome == "ok" for outcome in replay) * 100 < 90 * len(replay):
        return "hold", "replay-below-target"
    return "eligible-for-review", "criteria-met"
