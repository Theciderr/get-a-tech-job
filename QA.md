# Release verification: Fieldwork Engineering Studio v2

## Automated checks, run against the release source and generated output
- Six legacy regression groups: preserved path IDs, independent progress, projects, interview answers and job tracker flows.
- Fifteen v2 groups: old progress acceptance, strict schema and size limits, actual route/search/compare/shortlist workflows, guided lessons, file backup export/reject/preview/explicit restore, redaction boundaries of portfolio exports, typed local erasure, account identity separation, offline access rules and stale-revision handling. Browser stubs are used here; these are not screenshots or hosted DB tests.
- Seven deterministic simulations across 19 input settings. Includes edge cases and a reflection requirement before evidence submission.
- Five Worker API groups using real SQLite running the actual SQL behind a D1-compatible adapter: required identity, individual account scopes, malformed data rejection, atomic first-write/update races and stale-write protection after erase. Dedicated client erase tests verify preservation of concurrent unsaved work and other accounts.
- Generated distribution smoke: offline and hosted startup scripts parse, no separate asset dependencies, expected HTTP route behavior, cache/security headers, D1 migration present, 42 taught lessons and 30 distinct lesson-resource URLs.
- The generated Worker saved and restored a synthetic learner in a separate self-test of the shipped local SQLite demo adapter.

## Real browser acceptance
A managed Chrome browser opened the app’s actual standalone entry point. Verified:
- Browser keyboard Tab → skip link → Enter → main content.
- Atlas search narrowed seven paths to Embedded for “sensors”; clearing restored all seven. Two independently selected paths displayed side by side.
- Dashboard continuation expanded and focused the next deep-linked lesson.
- A working simulation ran, produced a model outcome, saved a synthetic personal reflection to the portfolio, and removed that test artifact without touching account records.
- The homepage delivery sample accepted the first event and ignored its repeat: two deliveries, one record.
- The Data & sync view surfaced backup/privacy controls and clearly labeled device-only mode.
- 320px and 390px CSS viewport fixtures showed no horizontal overflow on the homepage, atlas and curriculum; proof inputs remained visible, and the lab worked at the narrow size. The desktop viewport was approximately 1348px wide. These were real browser views in constrained frames, **not physical iPhone/Android tests**.
- An actual contrast/target-size issue found at review was corrected: the header data-control link had 14.3:1 measured text/background contrast and a 44px target. A final proportional-column adjustment addressed a midword wrap at 320px. CSS motion is gated on `prefers-reduced-motion` and no essential information is conveyed by motion.

## Limits of these checks
No learner’s actual account was modified for QA. Live private Sites identity, D1 provisioning and public-facing availability must be evaluated separately through the authorized hosting gateway; adapter and local-browser tests are not evidence of a successful live multi-user write. No penetration or load test was conducted. The declared primary readings were researched using source documentation/metadata; availability can change and not every guided assignment was executed end-to-end. The curricular role ladders illustrate scope, not universal titles, salaries or guaranteed job outcomes. No public sharing or remote application submission was tested or performed.

