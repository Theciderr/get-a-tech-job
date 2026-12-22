"""Build a defensive policy and audit projection for invented draft records."""


def allows(actor, action, record):
    """Complete the policy. Until you do, all requested actions deny."""
    return False


def audit_row(request_ref, action, approved, context):
    """Complete the safe output projection without copying the form body."""
    return {}
