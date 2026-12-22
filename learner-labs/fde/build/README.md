# Build a dry-run connector

**Goal:** Write a typed mapping and a replay-safe batch report for fictional library donation boxes. The program must not contact any service or write to a destination.

1. From this folder run python3 -B -m unittest -v (Windows: py -3 -B -m unittest -v). Newly downloaded starter.py is deliberately red: its two TODO functions raise NotImplementedError.
2. Implement normalize in starter.py. Each input has box and books, and a batch item also has event_id. A valid box is nonblank text, trimmed for output; books is a whole integer 1–30, not a string or boolean. Return {box_id, units} or None for an invalid mapping.
3. Implement process_batch. Check original row order, reject a blank/missing event identity or any invalid mapping, then check for duplicates against accepted IDs in this batch only. Invalid rows do not consume an event ID. For duplicates return a duplicate outcome without changing the earlier result. Use trimmed event IDs. Successful planned writes include event_id, box_id, units. Returned keys are outcomes and writes; there is one outcome per delivery, not per box.
4. Rerun the four public tests. Add one fixture of your own with a rejected row and a retry of a different valid row. Record the expected and actual outcome sequence and planned writes.

Evidence: mapping, changed file, test output and one nonrepeating event trace. Call this a local dry run. Production adds transactional dedupe, business invariants and consented rollout; this fixture proves none of those beyond the stated batch.

Optional comparison after implementing your approach: reference.py provides a completed model for the same test contract. On macOS/Linux run WORKBOOK_TARGET=reference python3 -B -m unittest -v. In PowerShell set $env:WORKBOOK_TARGET='reference', run py -3 -B -m unittest -v, then remove that environment variable before retrying the starter.

