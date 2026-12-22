# Build a small idempotent ingest boundary
This build starts deliberately incomplete. From the extracted kit root run `python3 -B learner-labs/data/build/test_build.py`; on Windows use `py -3 -B` if needed. The initial errors show the missing behavior. Write your own ingest() implementation in learner-labs/data/build/starter.py.

Inputs are an already-validated dict facts mapping stable IDs to amounts, and iterable (key, amount) pairs. Return (new_facts, counts) without mutating the supplied facts. Counts must have new, duplicate, invalid and conflict, initially zero. A nonblank string key and a nonnegative integer amount are required; bool is invalid. First valid appearance creates a fact. Same ID and same amount is a duplicate no-op. Same ID and different amount is a conflict no-op, not a correction. Invalid input never changes facts. Preserve exact key strings: trimming here is only for validating that there is text.

**Do the work:** Start with valid creates, then repeat the batch and prove final facts agree. Deliberately change only a repeated amount 4→5; count it as conflict, keep the accepted 4, and explain why an authorized correction should be a different operation. Add your own fixture (for example duplicate event after a new event in the same batch) without weakening existing tests. Keep the changed input, failing/red and passing/green outputs, your code and one deployment limitation.

Compare after attempting: `python3 -B learner-labs/data/build/test_build.py reference`. These are trusted local teaching fixtures, no production imports or database persistence.
