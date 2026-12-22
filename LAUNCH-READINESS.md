# Release decision: private learner pilot, not public launch

## What changed between the two iterations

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
