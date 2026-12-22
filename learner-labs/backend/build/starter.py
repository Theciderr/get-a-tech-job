"""Local workshop starter, deliberately incomplete. See README.md."""
STATES = {"queued":"ready","ready":"closed"}

def transition(record, desired, expected_version):
    """Return (status, next_record) per README. Don't mutate input."""
    raise NotImplementedError("TODO 1: validate target, version and allowed transition")

def view_message(status, record):
    """Return a short user message per README."""
    raise NotImplementedError("TODO 2: explain success, conflict and invalid input")

