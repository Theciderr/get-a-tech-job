# Teaching cross-check · V10 private pilot

Reviewed 22 December 2026. Scope: 34 guided/check pairs in `curriculum-guides.js` and `curriculum-practice.js`; teaching depth emphasized the 14 backend, FDE and applied-AI gates. This is a separate AI editorial review, not human validation, learner testing, or release certification. The reviewer could see assessment keys, so the editorial pass was not blinded. Samples are fictional. No source handoff text is reproduced here.

## Rubric used

- A worked example needs actual input, an intermediate decision, and a visible result with the reason. A link to a standards page is useful attribution, not itself a worked example.
- A guided task has a bounded setup and a check someone can repeat. Referenced tools or real reviewers must not be implied available; a paper or sandbox alternative should be explicit when possible.
- An independent check may reuse the **rule** but not the same fixture, computed result, identifier, or a preceding instruction that is equivalent to both answer choices. Transfer is harder than recognizing words; the check does not certify competency.
- Evidence needs observed results and criteria, not just a completed checkbox. No exercise should request private records, live external targets, or operationally unsafe scenarios.

## Initial issues and actionable fixes

| Gate / relative file | Finding | Suggested correction |
|---|---|---|
| All 14 pilot gates, `curriculum-guides.js` | The old “worked teaching example” strings typically point at a public reference without showing an actual trace. Many guided prompts are one sentence; useful as a prompt, not a guided explanation. | Retain each source title/link separately. Add a short original input → intermediate reasoning → result trace, then give a distinct bounded action and a checkable output. |
| `backend-g3`, `curriculum-guides.js` → `curriculum-practice.js` | Highest confirmed answer overlap: “seed an editor and viewer,” then prove edit persists/is refused on reload, gives both roles and both expected outcomes in the independent Lamp fixture. | Guided alternative: seed a job with version 4, let one valid update create v5, then retry an earlier v4 update and compare stored state. Keep role-based permissions as the independent assessment. |
| `fde-g3`, same files | Root correctly identified the reference sentence and compressed guided task. The assessment is a separate retry-cap calculation with t=0/1/3. | Example: a toy repair counter receives K7, destination is unavailable, a single retry two minutes later succeeds; replay K7 has no second business effect; a missing event label is rejected. Guide learners to make a distinct four-row operator table rather than showing the assessment timeline. |
| `ai-g3`, same files | Worked reference doesn’t actually teach metric denominators. An example identical to the assessment's four urgent cases and threshold would leak the result. | Example: six truly urgent cases, four found, three false alarms; recall 4/6 and precision 4/7 answer different questions. Do not reuse 4 urgent / 3 found, 75% or 2 allowed false alarms together in its worked trace. |
| `ai-g4`, same files | The reference is useful for release communication, not retrieval comparison. Current guided handbook generalizes to the check, but a new example using 30/45 days or published-vs-draft would expose the answer. | Example: an opening-hour question retrieves one directly answering passage and one tangential passage; show one grounded answer and one unsupported question that abstains. Let the independent fixture add document authority/version. |
| `fde-g4`, same files | Choice is entry-level recognition of a witnessed handover, not actual operator observation. The guide correctly labels solo review. | Use a worked revision from a fabricated obstacle, e.g. a volunteer cannot tell whether a finalized import can be retried. Carry over the observation/revision distinction; don’t label a staged practice result as customer validation. |

The other original guided/check pairs use separate names or decisions and are not verbatim keys. In some introductory checks the stated policy already narrows the choice substantially; that demonstrates policy interpretation, not broad skill. Current exercise feedback is useful with an explicit “feedback only” boundary and should not mark a gate complete. The project owner separately received concrete corrections for reproducible FDE same-key retries, late-arrival data seeds and a measurable platform drill threshold.

## Final supplemental passes

### Worked traces (first staged pass)

All 34 trace entries now document an input, reasoning, an observable result and a limitation. Checked derived totals and state transitions where they are computed: e.g. backend median 54 → 47 ms, FDE handoff 76 s, AI baseline 2/5 and matched comparison 7/10 → 9/10, equal data read count 23, platform 95.0% → 98.8%, and embedded cycle 5.6 ms vs a 5.0 ms budget. Each describes toy evidence without asserting a production estimate.

- **AI-g2** initially uses a well-formed JSON payload with a prohibited enum then routes to review, duplicating the assessment's best decision almost word-for-word. Use a missing required explanation or mistyped boolean in the trace; keep the assessment's unsupported enum separate.
- **FDE-g3** has a useful concrete replay/id-scope trace. It still needs a short separate transient failure replay with a distinct retry window and visible status. Do not reuse the assessment's t=0/1/3 or final timeout.
- **Backend-g3** now has a distinct worked change with a missing audit record. The known overlap is in the earlier guided exercise, not this worked trace; the workshop should replace rather than repeat the old line.
- **Security-g2** and **embedded-g3** are same-mechanism transfer on new facts, not exact shared results. Their checks are introductory: the learner must add the finalized-state restriction or distinguish a genuine zero from missing output respectively. Do not call these correctness checks evidence of broad work readiness.

### Guided workshops (pilot pass and retest)

The 14 pilot workshops currently extend each headline into three actions, expected observations, reasons, a deeper mechanism and a concrete pitfall. The joined interface keeps expected observations collapsed and presents a separate assessment afterward. This is a meaningful improvement over a source signpost or a single task sentence.

- **Resolved in staged modules:** backend-g3 workshop uses Notebook + whitespace rejection rather than the independent Lamp + viewer rejection; FDE-g3 trace now includes +2 retry and a rejected missing ID; AI-g2 trace teaches a missing justification rather than the forbidden enum. These differ from the exact checks.
- **AI-g2 workshop, fixed:** the initial billing/support pair and unknown-team decision were replaced by electric/plumbing, a missing reason, an incorrect boolean type, and a timeout. The independent assessment still adds invalid enum handling. The maintenance deep-dive now says “routing conclusion.”
- **FDE-g3 workshop, ID ambiguity fixed:** the first exercise now supplies (A, q17, order 8), its replay and (B, b21, order 8) as separate source, event and business dimensions. The third action can name a toy cap explicitly if learners have not yet defined one.
- **FDE-g4 workshop, fixed:** the observed handoff now reconciles a two-accepted, one-pending import against its run log. The independent case adds an escalation contact and remains distinct.
- **AI-g4 workshop, fixed:** the lab key guide and cafeteria poster give relevant/irrelevant evidence, independent of the assessment's versions and return periods.
- **AI-g3 workshop** uses different counts; optional, lower priority: make the workload cap one false alarm instead of two so learners don't reuse the assessment threshold.
- **Backend-g2 setup, fixed:** the seed now includes S2, and the isolated failure is the missing transfer-note reason after a valid move. **AI-g5 setup:** if no environment/model is supplied, say to trace a simple baseline by hand on a named synthetic series rather than saying “train” with unspecified algorithm/dependencies.
- **FDE-g5** still shares the two-tenant control intuition with the assessment, but exact fields and fixtures differ. A future stronger transfer variant can guide a retention/config change and test a mapping change.

### Starter workshops and verification pass

Read the 20 completed data/platform/security/embedded workshops against the exact assessment fixtures. The most direct context overlap was **security-g3**: both workshop and check name a report worker, regions A/B and required A read plus A write. The workshop removes an unnecessary write while the check removes an unnecessary read, but the practical decision was heavily pre-shaped. Fixed: the guided sample is now a fictional exhibit curator with caption-update and audit rights; it removes grant-editor rights. The A/B report-worker case remains independent. This is defensive policy review only.

Other starter observations:

- **Platform-g3** formerly asked for a second 20-request sample without specifying outcomes. Fixed: the paper fixture now includes 12 of 20 successes after the simulated interruption and the synthetic R16 timeout/503 record.
- **Data-g1/g4/g5** and **embedded-g1/g3/g4** transfer closely related mechanisms to new data, which suits a starter. The checks add at least one specific distinction (matched join only, unaffected day, numeric comparison, exact range/frame, valid zero, or equality at the timing boundary). Refrain from interpreting these as broader mastery.
- Diagnostics, authorization and release workshops stay scoped to mock data or owned sandboxes. Embedded fixtures use benign examples, fail-safe states and labeled simulation; no physical timing claim follows from a toy trace.
- Starter workshops have baseline mechanism, decision and pitfall depth, but complete workplace progression and peer/human validation remain outside demonstrated scope.

The independent crosswalk passed: **34 exact gates**, all with four worked trace fields, three numbered actions plus expected observation and reason per action, a mechanism/decision/pitfall block, and a separate synthetic decision with authored feedback. The practice, worked-trace, and independently keyed label tests returned **5/5 pass** on the staged files. The assessment evaluator rejects incomplete/invalid submissions; its review does not mark lessons complete. Browser rendering and successful real-device tool setup were not assessed in this editorial pass.

The final spot check found no known instance of preceding teaching text giving the independent form the exact case answer; general rules and transferable mechanisms intentionally match. This is limited to these checked authored fixtures, not a guarantee against every cue or an empirical learner result. Minor suggested setup/example improvements above do not block the independent assessment.
