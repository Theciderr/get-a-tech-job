# Build a citation-aware routing function
This is a blank-starter project, not a completed model or UI. From the extracted kit root run `python3 -B learner-labs/ai/build/test_build.py`; use `py -3 -B` on Windows if necessary. The initial errors mean the function is deliberately unfinished. Edit only learner-labs/ai/build/starter.py to make the assertions pass.

Implement decide(candidate, reviewed_sources, threshold=70). A candidate must be a dict with queue billing or status, a nonblank source ID, and an integer score in 0..100 (bool is not an integer for this contract). Use this order: malformed → (review,shape); well-formed source not in reviewed_sources → (review,unsupported); validated source but score below threshold → (review,threshold); otherwise → (queue,supported). Exact threshold passes. The toy score is not calibrated. Strings in the return tuple are lowercase.

**Do the work:** Make malformed and unsupported cases pass, then the allowed route. Verify that changing only the threshold from 70 to 71 changes a 70 candidate from supported to review without changing its source. Add a test for an empty source or for a source being removed from the reviewed set, and explain why it belongs to that contract branch. Submit your function and real red/green output, plus one remaining risk; don't copy the reference as your task.

Optional after attempting: `python3 -B learner-labs/ai/build/test_build.py reference`. This runs the same tests against a separate comparison file. No model, network access, or personal data is involved.
