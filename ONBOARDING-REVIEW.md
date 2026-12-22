# Fieldwork V7: onboarding and return review

## The first useful minute

Test with an empty workspace, no sign-in, no tutorial history, and no prior explanation. The learner should be able to say what Fieldwork does, recognize the recommended starting action, open one real practice case, commit a prediction, and explain why the worked answer follows from the given evidence. Choosing a path and making a study plan are useful after that first experience, not prerequisites. The live sample can teach first but does not count as a graded attempt or proof.

For the test, target a one-action sample response from the V7 welcome and a short continuation into the full case: open it, select one answer, then check it. Do not count scrolling or focus moves as task completion. Let the participant skip an action or choose their own path without losing access to the app. A bookmark, practice result, review date, proof and project are distinct: one does not silently award another.

## Round 1 / V6 source review

| Observed in V6 | Why it could block a beginner | V7 candidate to test |
| --- | --- | --- |
| In the V6 source fallback, Home leads with **Build a study plan** while **Plan your week** sends to the same route. In the final V6 isolated review board, QA observed **Try a decision case** leading straight into the FDE case (open → choose → check). | Only the plan-first fallback delays value. The shipping review board already offered a direct case; the remaining opportunity is to lower the reading and context cost of that first action. | Keep the direct route into the full case available, and put a one-choice sample in the fresh welcome with **Explore all paths** nearby. Keep planning reachable without making it a prerequisite. |
| The copy promises “run an experiment” and “test a decision,” while the adjacent card introduces “event,” “replay” and “acknowledgment.” | A true beginner may not know which button starts the app or whether an order is real. | Optional demonstration says it sends a sample event, clearly has no real side effects, and is visibly secondary to the first graded practice. |
| A generic index lists seven paths; only search or exploration supplies a direct path to most role comparisons. | A title can be opaque; asking “which role?” presumes the answer. | Keep the directory, but frame choosing by work: what you might build, what you’ll try and what you can eventually show. |
| Return is based on known progress, due review and plan/session state, but roots use different wording (“Resume practice session,” “Continue learning,” “Plan your week”). | A returning learner should know which saved activity the primary action will reopen. | Use a specific verb with a task name or explicit due state. Label optional navigation as secondary; don’t invent work, due results, or time saved. |

These are source observations, an isolated staging observation by QA, and beginner-risk hypotheses, not observations of user behavior. The previously checked Windows **UI/UX Pro Max** guidance was applied as a review baseline: visible focus, 44 px touch targets, one action priority, readable contrast, and no horizontal overflow. General principles also align with familiar onboarding patterns; this review does not claim that Fieldwork matches another product.

## Round 2 / V7 critique, revision and verification

**Return behavior.** The return-state helper distinguishes an active session, a saved practice result, a plan, and a preference such as a bookmark. Fresh and rendered-but-empty path records still take the cold-start route, and the helper writes no state. The independent `node home-state.test.mjs` passed for all seven paths, paused plans, zero-valued quiz choices and frozen state. In Chrome, a returning learner’s active AI session remained available after visiting `#/start`. A preference or paused plan is not an active session.

**First staged build.** The sample used the same receipt number in two messages and immediately explained either answer, but “One order, two deliveries” spoiled the choice. The question asked what a storefront should show rather than what the shop should record. The headline and lede both said “Try” without spelling out why a learner would return. The first two 320 px iterations also placed the choice buttons below the first viewport: initially y=724–768, then y=803–847.

**Revised build.** The final headline is “Try engineering. Find your path.” The lede names the product outcome: explore seven tech careers, learn step by step, and build projects you can show. The prompt says “Two messages arrive.” and asks “How many orders should the shop record?” Two short rows supply the evidence without giving away the count. A neutral correction explains the repeated receipt. The optional **Try the shop puzzle** jump takes learners to the question; those who prefer to explore can skip the sample entirely. The path catalogue has plain-language descriptions for all seven careers.

**Verified in the real Chrome preview.** At 320×667 CSS px, the final answer controls sit at y=592–636; they end at y=606 at 390×780 and y=443 at 1440×900. Relevant choice controls were 44 px tall with no horizontal overflow at the checked widths. The optional jump focused the question, either answer focused its explanation, and reset returned focus to the first choice. The worked answer is hidden until a choice. The independent source behavior check also verified all seven path links, the authored FDE continuation, and no sample progress write.

These checks establish that a first illustrative answer and explanation are reachable sooner in the inspected layouts. The sample is not graded or saved; it does not replace the authored FDE case, and we have not shown that the full case is easier or faster. Viewport checks are not physical-device, larger-text, or comprehensive accessibility tests. Learner comprehension, confidence, attention, retention and learning outcomes remain unmeasured.

## Observe without tracking

Ask an opt-in participant to narrate what they expect to happen next. Record only the build, viewport category, task (start/choose/check/return), outcome (unassisted/assisted/stopped), and optional non-identifying paraphrase of the first obstacle. Measure actions or rough time only with permission; do not gather account identifiers, IPs, recordings, private links, typed proof, or raw logs. This prototype has no research telemetry. For each round, report the denominator alongside outcomes (e.g. five invited, three opted in, two completed without hints) only if measured. Fix the first repeated friction point and repeat the same tasks; a brief pilot cannot show retention or learning efficacy.
