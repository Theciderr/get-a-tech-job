"""Optional comparison; try starter.py and the tests first."""

def decide(candidate, reviewed_sources, threshold=70):
    if not isinstance(candidate, dict):
        return ("review", "shape")
    queue, source, score = (candidate.get(k) for k in ("queue","source","score"))
    if queue not in ("billing","status") or not isinstance(source,str) or not source.strip():
        return ("review", "shape")
    if type(score) is not int or not 0 <= score <= 100:
        return ("review", "shape")
    if source not in reviewed_sources:
        return ("review", "unsupported")
    if score < threshold:
        return ("review", "threshold")
    return (queue, "supported")
