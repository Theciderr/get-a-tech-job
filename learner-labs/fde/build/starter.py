"""Local workshop starter, deliberately incomplete. See README.md."""

def normalize(item):
    """Return canonical box/units for an allowed fixture, otherwise None."""
    raise NotImplementedError("TODO 1: validate and map source fields")

def process_batch(items):
    """Return ordered outcomes and permitted writes, without repeating event IDs."""
    raise NotImplementedError("TODO 2: separate rejects and accepted-event replays")

