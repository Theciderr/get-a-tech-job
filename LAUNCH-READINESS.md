# V11 private training pilot

For exact release-specific tests, gates and limits, see V11-QA.md and PROGRAM-COVERAGE.md. The sustained and first-work-sample schedules do not make employment, time-to-hire, accreditation or operator-validation claims. External prerequisites and selected publisher coursework are part of the assigned scope; no publisher grades are imported. An authorized private pilot can test the content and working software. A public launch still needs a genuine novice study, accessibility and content review by humans, real production identity recovery and backup drills, and service/load monitoring.

# Release decision: private learner pilot, not public launch

## V10 curriculum release delta

Seven separate role maps follow the curriculum contract. Three pilot paths and four starters supply 34 gate-specific worked traces, guided workshops, independent synthetic checks and path-appropriate project briefs. See CURRICULUM-AUDIT.md for the met/partial/unmet evidence, TEACHING-CROSSCHECK.md and V10-QA.md for independent and browser checks. This is private curriculum evaluation, not observed learner outcomes, professional certification, public release or human sign-off.

## V9 release delta

First-role onboarding now begins by choosing a path and learning foundational vocabulary and inputs, not opening a job search. The role guide, micro-exercises, practical proof, rehearsal and discretionary application are separate. The studio includes desktop/mobile flows; its frameworks and examples do not establish qualification. Use a consensual design and learner study before reporting usability, hiring or progression outcomes.

## V8 release delta

Private-pilot candidate. Job-first and while-working plans serve all seven paths without storing a learner’s inferred career stage. The scratchpad uses no AI inference, network or personal account write. Frameworks and title examples are reference material, not verified regional opportunities or an assessment of eligibility. Validate usefulness with consenting learners before claiming improvements in interviews, employment or promotion. Auth/sync/privacy and hydration limits from V7 remain unchanged.

## V7 release delta

Beginner Home: one unsaved shop-order sample before selecting a career, with optional guided continuation and no progress writes from the demonstration. A private Site may require its authorized owner to sign in before entering; the standalone app and review board don't. Returning Home reads existing workspace state and does not add new database columns, snapshot fields, tracking, or preferences. The learning path, evidence rules, account isolation and V6 review schedule are unchanged. Passing functional and browser checks is not a measured increase in learner activation. See `V7-QA.md` for viewport evidence and `BETA-PILOT.md` for the consent-based next test.

## V6 release delta

**Private-pilot GO candidates:** answer-first original case bank, specific feedback, deterministic paired experiments, review dates and exact lesson links. See `PLATFORM-BENCHMARK.md` for the evidence behind the choice and `V6-QA.md` for actual checks. The 1/3/7-day intervals are simple product defaults, not a validated psychometric instrument. The cases do not execute submitted code, run an actual model or grade an engineering portfolio. No notifications are sent.

A V5 workspace is read unchanged. V6 optionally adds up to three bounded practice entries per path, without changing the Worker, SQL schema or trusted identity boundary. A rollback must retain a validator capable of round-tripping those optional fields. Use a current private backup before migration; never discard practice history as a silent downgrade.

**Not release gates this update can satisfy:** independently measured learning gains or retention, job outcomes, licensed assessment, paid/public operational readiness, real multi-user load, and assistive-technology/device certification.

## What changed between V4 and V5

| Observed friction | V4 response | V5 response and validation |
|---|---|---|
| Learning desk: free-text weekly goal did not lead to an activity | Time-boxed plan linked to actual incomplete checkpoints | Start a practice session; return from the curriculum; reload a saved note and finish the log without marking a checkpoint complete. |
| No private staging area for explaining a result | Seven practical briefs with decision/result rubric, private draft and explicit copy into portfolio | Session notes remain private; recent session logs, proof-bearing checkpoints and portfolio artifacts are reported separately. No estimated "hours learned" or proficiency score. |
| A newcomer had to infer the workflow | Optional interactive tour plus help and unsent feedback drafts | Guide links to plan, session and review; global quick find reaches an exact lesson without retracing nested menus. |
| V4 planner heading and default path disappointed returning learners | Reproduced by browser QA / observed in implementation | Page now has an H1, honors meaningful prior path and shows a skip link. |
| No practical way to invite feedback privately | Voluntary feedback file | Disposable beta board and a consent-based manual pilot script. No analytics, email, or automatic posting. |

## Tested release scope

- Seven paths, 42 guided lessons with 126 authored steps, seven practice labs, 14 capstone briefs, seven new evidence rehearsals and primary-source reading references.
- Full offline page (actual remote source reading needs connectivity) and signed-in Worker/D1 implementation. Account saves, restore/replace, and account erase remain user-initiated. All new state fields are optional. Browser startup makes no font, library or analytics request.
- Keep `V4-QA.md`, `V5-QA.md` and `RELEASE-METRICS.md` with the source for the exact browser evidence, limitations and built artifact sizes. Run `python3 build.py && node verify.mjs` for the automated scope. Checks use only synthetic fixtures.
- Full JSON backups contain private session observations and review fields; they are not encrypted. Portfolio Markdown contains project selections, checkpoint proofs and deliberately added artifacts, not session logs, personal follow-ups, job records or interview answers. The public Internet is not a sharing destination in the app.
- During a pilot upgrade, earlier V1–V4 backup snapshots remain readable. A legacy app may reject snapshots with new optional fields. For rollbacks preserve the V5 validator and snapshot round-trip behavior rather than restoring an old writer. Do not strip users’ new data to downgrade.
- Schema: existing user-scoped revisioned snapshot and same SQL migration. One learner state limit: 512 KiB; maximum twelve finished session logs per path. Default review board is disposable; use the standalone app for real backup/download tests.

## Go/no-go before opening to a broader audience

| Gate | Next acceptance check | Status of this release |
|---|---|---|
| Pilot UX | Watch at least five consenting learners (different goals/devices) find a path, return to a session and explain a portfolio export. Record exact point of friction, not impressions alone. | Ready to invite manually; no outside participant contacted or counted. |
| Accessibility | Screen-reader tests on real desktop and phone; dynamic type at 200%, select/picker and dialog navigation, contrast on real displays. | Keyboard, simulated widths and reduced-motion regressions checked; no certification or physical-device claim. |
| Account boundary | Two consenting real private accounts; verify no cross-visibility, stale-tab conflicts, approved erase and restore using synthetic study notes. | Synthetic SQLite-backed identity/CAS covered; real multi-user accounts not exercised here. |
| Reliability | Agree on users/concurrency, run load and failure recovery targets on a staging environment; prove backup restore and alerting under operator supervision. | No assertion of production load capacity, uptime, monitoring or off-site disaster recovery. |
| Governance | Finalize privacy/retention/contact channel, permission process for collaborators, and support responsibilities. | Pilot is private; no billing, ads, trackers or automatic feedback submission. |
| Learning quality | A subject expert and representative learners execute sample lessons end-to-end; inventory broken references regularly. | Lessons and primary-source citations are curated, not accredited or employer-validated. |
