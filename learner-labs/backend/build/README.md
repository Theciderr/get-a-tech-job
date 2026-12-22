# Build a request status transition

**Goal:** Implement a small service boundary for a fictional library request, and prove that a conflict doesn't change saved state. This is not a database or a production API.

1. In this folder, run python3 -B -m unittest -v. On Windows, py -3 -B -m unittest -v is equivalent. The new starter is deliberately red: TODO functions raise NotImplementedError. That is the starting point, not a broken download.
2. Read test_contract.py. State starts with id, state and integer version. A request may move queued → ready or ready → closed; other known transitions return 409. A version mismatch returns 409. An unknown target or noninteger version returns 422 (true/false do not count as integer input). Validate input shape before checking version and allowed state. A successful 200 returns the same ID, new state and version plus one. Do not mutate the input dictionary in any case.
3. Implement transition and view_message in starter.py. For each return code show the short text in the public tests: saved state; reload/no change; invalid input.
4. Rerun tests after each change. Add one new case of your own, such as a ready item advancing to closed, and record the observed result.

Evidence: your changes, public test output, one additional test, and a short explanation of why a stale version must not overwrite the saved item. A local dictionary is useful for this exercise; enforcing the same invariant in an actual service needs an atomic store operation.

Optional comparison after attempting the starter: reference.py is a complete worked model for this toy contract. On macOS/Linux run WORKBOOK_TARGET=reference python3 -B -m unittest -v. In PowerShell set $env:WORKBOOK_TARGET='reference', run py -3 -B -m unittest -v, then remove that environment variable before resuming the starter.

