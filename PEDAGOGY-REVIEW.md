# V10 assessment and teaching review

**Scope:** The 34 gate assessments across all seven handoff paths, in the private V10 prototype. This is an independent AI content/teaching pass by a lesson author who did not author the assessment bank. It is not a human subject-matter sign-off or a usability study.

## Method and coverage

1. Exported the same fields the reader gets from the practice view: fixture, prompt, control labels and choices. Predicted the best answer text from the stated policy or numbers, then mapped it to the reversible UI choice ID. Omitted worked feedback from that export. An initial module-inspection command did print part of the earlier test file's numeric key, so this was a source-independent reasoning pass, not a fully blinded experiment.
2. Solved revised prompts again after the author replaced ten cases with closer lesson matches. Compared predictions against the production check function, not just the author's separate test. For each control, tried both distractors individually while retaining the other correct responses.
3. Rechecked lesson alignment and deterministic boundaries: units, counts, acceptance thresholds, no-op outcomes on rejection and repeatability. Kept fictional fixtures separate from claims about real engineering work.

**Result:** 34/34 authored gate items matched independently predicted choices; 61/61 control labels resolved uniquely. Replacing one correct choice with any individual distractor resulted in rejection in all 122 checks. No published item required accepting a second visible option under its printed conditions. These counts are assessment checks, not learner outcomes.

| Domain | Reviewed emphasis and close calls |
| --- | --- |
| Product & Backend · 4 items | 409 preserves the draft; 201 confirms persisted success. Revised persistence proves both composite room/slot uniqueness and rollback with a failed history insert. Revised release item now verifies editor success and viewer rejection from clean seed data rather than making a migration strategy the sole proxy for readiness. A faster cache is held because six errors per 100 exceed the two-per-100 cap. |
| Forward-Deployed · 5 items | Scope a USD paid-order pilot and ask for an elapsed-time threshold; 1,250 cents is 12.50 dollars. Two retries after the initial failure mean three attempts total. Handover needs a witnessed operator drill, not a polished demo. Revised enterprise item proves both isolated mappings still work after changing Birch only. Exact decimal formatting is a contract distinction: numeric equality to 12.5 is not the same as an emitted two-decimal string. |
| Applied AI & ML · 5 items | Majority baseline is 15/20 and finds 0/5 urgent. Unknown structured route must abstain to human review. Model A finds three of four urgent (75%) with exactly two false alarms, satisfying both inclusive limits. Published policy outranks a later draft in the given rule, and March remains a held-out forecasting period. Exercises measure the stated fixtures, not production performance. |
| Data · 5 items | Revised join/window case retains three item lines and reports 5 beside both O1 lines, so learners cannot equate a window with grouped-row replacement. Latest-version replay leaves two rows and total 15. Validation catches the duplicate join; day-level recovery replaces only Day 4. Revised scaling compares keyed equivalence, reproducibility and cost rather than rewarding infrastructure for its own sake. The join assumes the Orders source has a row for both named IDs. |
| Platform & Reliability · 5 items | A missing configuration is found before changing code; stage the build ID CI actually verified. Measured checkout success is 90% despite healthy pods. 99/100 meets a stated ≥99 gate while preserving the observed residual error. Revised selective scaling asks for a measured problem and maintenance owner before a new orchestrator. |
| Defensive Security · 5 items | Sign-in does not grant cross-account reading. Revised server-side owner/draft fixture rejects finalized and other-owner changes without modifying state. Narrow the report role without removing required access; block releases when the required policy cannot be read; export only approved aggregates, not raw responses. These are controls for owned fictional systems, not exploit instructions. |
| Embedded & Robotics · 5 items | Revised frame case rejects short input before indexing and copies a valid 100 reading out of a reused buffer. Hysteresis keeps different states at the same 27 reading, depending on history. A timeout can show 0 °C only as last-known stale, or show no current value: these two allowed behaviors deliberately appear within the same correct option. The revised 8 ms inclusive benchmark accepts 2+2+4 exactly and rejects 3+2+4; the firmware artifact asks for a board/emulator trace rather than a tool-name list. |

## Remaining limitations

- Some foils are deliberately easy, such as changing a visual setting in a reliability drill. They can support initial recognition but should not be used to infer advanced competence. A later variant should use plausible near-misses without making the answer ambiguous.
- Completion checks the decision in one bounded example; reviewed independent evidence is a separate milestone. In particular a self-run handover, simulation and browser exercise do not stand in for real operator or hardware verification.
- The independent key snapshot is test-only and is not in the runtime script list or HTML. This is local instructional feedback, not proctored assessment: a determined reader can inspect client-bundled implementation, and no tamper-proof grading is claimed.

Recheck after any item edit: npm is not required. Run node --test independent-curriculum-key.test.mjs from V10.


## Guided practice after review

All 34 gates now include a three-step workshop. Each step names an action, what to observe, and why that observation matters. The 14 pilot gates also explain a mechanism, the engineering decision it informs, and a concrete limitation. The 20 starter gates keep the same format with shorter theory. For example, the release lesson rehearses a stale-write conflict, and its workshop checks whitespace rejection in a separate supplies form, rather than giving away the scored editor/viewer decision. The AI evaluation workshop uses an eight-message fixture and compares alert burden, distinct from the ten-message scored case.

The structural workshop test checks all 34 expected stable IDs, 102 distinct triplets, depth markers and links to corresponding assessment records. It does not grade the learner or prove the content’s educational effect. Run node --test curriculum-workshops.test.mjs independent-curriculum-key.test.mjs from V10; both passed.
