# Build a draft policy gate and narrow audit record

**Capstone prototype:** use this for the first prototype of your Secure sample document portal. Verify these functions with invented records, then connect the behavior to your own local sample. This is defensive verification only: no service, credentials, external targets, probing, or exploit reproduction.

## Do the work

Open the extracted kit root with Python 3.9+. If Windows uses the Python launcher, replace python3 with py -3.

1. Run:

       python3 -B learner-labs/security/build/test_build.py

   The conservative stubs deliberately give **5 failures and 5 passes**. Some denials pass before the feature exists; that is why you need positive as well as negative tests.
2. Edit only starter.py in this build folder. Implement the two small functions:
   - allows(actor, action, record) expects an already-established fictional identity; it does not authenticate anyone. Require a nonblank text ID and role viewer or editor. Either may view-summary on a public record. Only an editor who owns a draft may edit-caption. Deny everything else. Do not change the record.
   - audit_row(request_ref, action, approved, context) returns just request_ref, action and decision. The request reference is issued by the toy app. Retain only view-summary or edit-caption as the action; use unsupported otherwise. Report allow only for the boolean True, deny for anything else. Ignore arbitrary form context.
3. Rerun the same command until **10 tests, OK**. Keep a permitted edit, a refused finalized edit, and evidence that the audit output omits the synthetic draft body. The allowed decision isn't enough without the correct data boundary.
4. Optionally compare after trying:

       python3 -B learner-labs/security/build/test_build.py --reference

## Proof to keep

Save fictional inputs, expected and observed decisions, and the small approved audit record. Name a real-world question this example cannot answer, such as how a verified identity is established or how audit entries are retained. Do not use logs belonging to actual users. This exercise is original for the pilot.
