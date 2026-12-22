# Fieldwork V4 product QA

## Acceptance criteria
A learner can choose or skip startup help, set a time-boxed study plan, jump to authored lessons, pause/edit/reopen without rewriting progress, complete a distinct review on any of the seven paths, and explicitly copy suitable evidence without exporting private follow-up. Feedback export is local and deliberate. Keyboard and responsive navigation must preserve access to the same flows. Test fixtures are synthetic; no real account state or live deployment was changed.

## Reproducible automated verification
Run `node v4-flow.test.mjs`. The independent integration suite mounts production JS against DOM and local-storage doubles. It covers 189 path/goal/budget combinations; planner creation, re-open, pause/resume, edit and checkpoint preservation; seven distinct review routes and deliverables; draft/partial gating, stable portfolio row, revision/privacy and Markdown export; tour skip/restart/complete and feedback file without requests or state change. Five groups passed. Independent content, validator/sync and release suites are separate.

## Chromium staging verification
- On desktop, Learning desk exposed Build a study plan. Applied AI + interview + two 15-minute sessions produced 30 minutes across two blocks. Pausing and resuming kept the plan and moved focus to the correct control. The next lesson focused the actual first chapter, “Define the baseline.”
- The tour could be skipped, restarted, completed, and reached real curriculum. A synthetic feedback draft downloaded and the UI said nothing was sent. No feedback was transmitted.
- AI review could hold a private draft until explicit promotion. The actual portfolio included only observed result and decision, not private follow-up. The synthetic portfolio record was then removed from staging.
- Study plan had no horizontal overflow at 320/390 CSS px (305/375 client area after scrollbars); menu and primary action were 44px tall. Mobile navigation supported Escape and focus return, and the 390px review retained three criteria and a 44px save action. Tablet widths 770/820/900 had no overflow; the primary and utility link groups had 17/17/81px of measured separation.
- Browser console errors sampled all came from injected browser tooling. No app runtime error was observed in these exercised flows.

## Follow-ups
- On V4 the plan’s primary heading was an H2 with no H1 on that route. Semantic fix deferred to V5.
- Opportunity for first-run polish: offer the learner’s current/last selected path by default in a new plan and link the planner and review bench from guide help. These do not prevent the tested flows.
- Phone-size results are Chrome viewport checks, not physical device or full accessibility certification. Account sync exercised by automated release checks; no live user account state was modified.
