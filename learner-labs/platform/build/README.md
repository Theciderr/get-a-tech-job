# Build a tiny release gate

**Capstone prototype:** use this for the first prototype of your One-command service platform. Start with the decision function, then document how known build identity, readiness and replay connect to your local toy service. No deployment, credentials, network or operator system is required.

## Do the work

Open the extracted kit root in a terminal. Use Python 3.9+. On Windows, replace python3 with py -3 if that is your installed launcher.

1. Run the starter tests:

       python3 -B learner-labs/platform/build/test_build.py

   Expect **7 failed tests, 1 passed** on the unmodified starter. Red means the policy isn't implemented, not that your Python setup is broken.
2. Edit only starter.py in this build folder. Implement decide(candidate, ci_report, readiness, replay) as a pure function returning a pair (decision, reason). Leave the tests unchanged.
3. Apply these rules in order:
   - Exact candidate ID and a true CI result are required. Otherwise return ("hold", "candidate-unverified").
   - Readiness must explicitly be true, not a process label. Otherwise return ("hold", "not-ready").
   - Replay needs at least 10 observations. Every item must be ok, error or timeout. Return ("hold", "replay-incomplete") for a missing/unrecognized observation or too few entries.
   - At least 90% must be ok, inclusive. Otherwise return ("hold", "replay-below-target").
   - If all conditions pass, return ("eligible-for-review", "criteria-met"). This does not deploy anything.
4. Run the same starter command again. Expect **8 tests, OK**. Record a green case and a correctly held case separately. Exactly 90% matters; an unknown 11th observation still holds.
5. After attempting it, optionally compare with this command:

       python3 -B learner-labs/platform/build/test_build.py --reference

## Proof to keep

Record the artifact, decision, reason and a short replay sample. For the capstone, connect this pure decision to an experiment in an owned local toy service: inject an unverified candidate or simulate a missing outcome. State what was modeled; these unit tests don't measure production reliability. This exercise is original for the pilot.
