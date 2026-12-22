# Fieldwork V11 independent teaching review

Scope: Applied AI, Data Engineering, Platform/Reliability, and defensive Security. Reviewed course payloads and learner kit from the learner's entry point, not a claim of independent human sign-off or production skill certification. No content files edited by the reviewer.

## Reproduced checks

| Paths | Modules | Executed check | Result |
|---|---:|---|---|
| Applied AI and Data | 20 | 20 published supported Python lab commands and 20 original per-module Python assertions | All passed. Actual standard-library algorithms, not printed answer strings. The two modules at each gate currently share a runnable base fixture; the alternate transfers are primarily short reasoning tasks. |
| Platform and Security | 20 | All 20 published guided commands plus the corresponding 20 independent variant commands | All passed. Parsed JSON matched the lesson's displayed expected output for both versions and the alternate output differed in every exercise. |
| Across all four | 40 | Read alternate inputs, requested decisions, failure/fix language and resource association | Covered. Separate numerical variants, new policy observations and honest scope limits predominate; the concrete exceptions below were raised with original authors. |

The staged Platform/Security data initially had a syntax fault discovered during this review; the author corrected it, and the subsequent tests used the repaired source.

## Deep samples and observations

- **AI g1, baseline and error slices.** Train-only mode was `status` (five of eight), with one out of four holdout matches. The changed alpha/beta transfer yields one of three, not its training majority fraction. Module 2 flips the positive class on the same small fixture: fees FN=3, recall=0, and precision undefined. This is good movement from headline accuracy to class-specific behavior, but module 2 should say “same fixture, new question” or use new labeled rows. Neither the calculation nor model score is evidence of live model utility.
- **Data g2, validated ingestion and replay.** Guided fixture makes two new accepts and isolates duplicate, invalid and conflict paths; repeating it adds no rows and preserves accepted keys. Alternate input x=2 followed by x=2/x=3/z=-1/y=5 implies duplicate/conflict/invalid/new and retains x=2. The later replay case asks a separate partial-commit question. Good practical distinction: diagnostic counters may change even when committed output stays the same. New learner can reproduce via base gate, but an explicit independent CLI mode or a “paper check” label would reduce ambiguity.
- **Platform g3, SLI/trace.** With one unknown event, 3/4 eligible outcomes gives 75% but evidence is insufficient under the predetermined minimum of five; the display does not call this compliance. The sibling trace only attributes events to the matching request and explicitly reports a missing stage instead of overclaiming root cause. Across other gates, readiness failure, unpinned builds, rollback verification without compatible config and underpowered canaries were exercised by actual alternate inputs.
- **Security g4, approval and audit completeness.** Closed local policy fixture treats a date equal to expiry as expired; it holds rather than approving. Audit-stream alternate sees an unknown token, missing expected records and an unrelated valid token; it cannot treat that token as coverage of the expected span. Content remains narrowly defensive and synthetic; no real identities, accounts, third-party tests or credential collection. Passing one toy fixture is not a certification, authentication proof or legal/compliance conclusion.

## Improvements raised

1. **AI/Data runnable scope.** Call the current alternate tasks self-checks unless the kit ships a parameterized independent run. Reusing a base fixture across two complementary modules is fine when marked. For a first improvement, prioritize AI baseline and Data rejection/replay: one independent CLI mode per selected gate, separate synthetic input and result.
2. **AI g3, transfer wording.** If the task asks students to recalculate after correcting a known missed case, the supplied confusion matrix is sufficient. If asking them to choose or edit a specific case, supply a row identity and label. The alternate intended math (TP3 FP1 FN0; recall 3/3 and accuracy 7/8) is consistent.
3. **Data g5, cost-count wording.** The stated 69 uses one separate 45-row initial build plus three later 8-row refreshes. “Three runs” by itself can look like one initial build plus two refreshes; say three steady refreshes after initialization and clarify what each measured comparison includes. Do not present row reads as elapsed time.
4. **Platform verification and Security approval limits.** Clarify that a valid timeline’s `verified_recovery` field only confirms the expected verification record in this toy fixture, not that a service has recovered. Explicitly name the expiry convention (“valid before, not on, the expiration date”) where expected.
5. **Very first local run.** `learner-labs/START-HERE.md` gives an actual extract-folder/terminal workflow, a deterministic editable CSV exercise and a test command. Preserve a prominent link from the first module. For novices, label the upper box as the terminal command to run and the second as the source excerpt or Python assertion; don’t suggest pasting both into PowerShell. Provide a paper branch that doesn’t claim the commands were run.

## Provenance and limits

Reading links showed upstream material (Python/SQLite, scikit-learn, Airflow documentation, IETF, Kubernetes, Google SRE, OWASP and NIST). Source links are reading connections, not reprinted course text, interview claims, job availability, proof of completing a course or verified human review. Learner evidence should state what was synthetic, how it was checked, and what was not verified. This pass did not verify public role availability or operating-system installations. Visual browser QA is separate.
