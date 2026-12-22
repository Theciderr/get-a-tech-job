# V10 curriculum subject review

Scope: independent AI technical/editorial review of the 34 gate records in `curriculum-guides.js` against the verified handoff order relayed by the Windows/source reviewer. I read each gate's title, prerequisite, theory, guided activity, evidence and acceptance criterion. This is not human SME review, accreditation, a hiring promise, proof of resource availability, or independent access to the original project wiki. The separate project suite checks real shipped data mappings; neither review executes learners' future code.

## Gate order and observable evidence

| Path | Gates checked in source order | Observable outcomes retained |
| --- | --- | --- |
| Product & Backend | Request and UI; Persistence; Review and release; Operate and improve | Refused write preserves data; atomic persistence; seeded regression; comparable timing and reversal. |
| Forward-Deployed | Discovery; Integration; Failure and rollout; Adoption and handover; Enterprise depth | Scoped acceptance criterion; versioned clean/rejected fixtures; bounded recovery; observed handover; isolated configurations. |
| Applied AI & ML | Backend and baseline; Model feature; Evaluation; Production and retrieval; Classical ML and MLOps | Frozen baseline/split; validation and review; equal test inputs and denominators; citation/abstention; repeatable split and preprocessing. |
| Data | Query; Ingest; Transform and test; Operate; Scale when relevant | Stable grain; reconciled arrivals/rerun; invalid input surfaced; isolated backfill; comparable trade-off. |
| Platform | Local operation; Reproducible releases; Observe the system; Recover and measure; Scale selectively | Layer-specific outcomes; reproducible release; request-level evidence; restore proof; versioned environment comparison. |
| Security | Boundaries and identity; Defensive design; Review and remediate; Operational security; Specialize | Explicit role matrix; denied operation unchanged; owned defensive improvement; scoped exceptions; sandbox authorization tests. |
| Embedded | C/C++ foundations; Signals and state; I/O and debugging; Reliability; Choose firmware or robotics depth | Bounded parser; stale/healthy traces; characterized I/O outcomes; named workload/timing limits; reproducible safe demo. |

Order/count: 4 Backend + 5 each across six other paths = 34. Found no requests in the reviewed source to target external systems, reproduce attacks, weaken cryptography, or develop weapons. Security gates use owned defensive rules and synthetic inputs; embedded paths use benign sensors, local simulation and private hobby hardware. Deeper gates reasonably depend on earlier artifacts. A learner new to terms such as transaction, grain, IAM or monotonic timestamp should use the preceding gate or starter material, not read the prerequisite as a claim of mastery.

## Specific editorial findings

These were relayed to the guides' owner; see the built content and its changelog to confirm which edits landed.

- **AI g1, scoring correctness:** The initial draft said to score only the seven examples remaining after reserving three. Derive the majority class using those seven, freeze it, and measure it once on the three reserved examples. Predeclare how ambiguous cases count; show an honest denominator.
- **FDE g3, identity semantics:** An event ID identifies a logical event in the source, not necessarily a unique business action. A source namespace, a delivery attempt and a business resource ID may differ. Test the business invariant separately from deduplicating a repeated event.
- **FDE g4, solo reproducibility:** A consenting peer gives useful feedback, not a prerequisite for access. Provide a cold self-rerun or documented simulation fallback, and clearly distinguish this from observing another person.
- **Data g1, deterministic ordering and missing keys:** Specify a left join on the stated grain for unmatched rows. Include a same-day fixture and a stable secondary order key so the running total can be exactly reproduced; note whether the time window uses ROWS.
- **Platform g2, immutable artifact evidence:** A mutable tag is a label, not proof of identical builds. Record the image ID/digest or local artifact version and keep the repeated behavior check; explain which parts are actually verified.
- **Embedded g1/g2, exact failure transitions:** Define what length describes and the required total frame size. State a precise staleness threshold, what happens at equality, and whether noisy/invalid readings refresh the last valid timestamp. Include a known input for every expected outcome.
- **AI g5, permitted data:** Accept synthetic inputs or versioned, non-sensitive public data whose license/terms permit the work. Record source/permission together with data split and baselines.
- **Security g1, explicit default:** The role matrix has six reviewable cases; a separate note on missing identity, unmapped roles and conservative deny-by-default would help beginners distinguish untested choices from approved actions.

All titles/order matched. The main correctness concern was the initial AI scoring wording; other items are source semantics or improvements to reproducibility. These checks do not establish live link freshness, human approval, production safety, training completion, or hiring readiness.

## Projects

`node curriculum-projects.test.mjs` checked 14 exact legacy capstone names/indices, seven independent alternatives and seven applied work briefs against all shipped gate identifiers. All 28 provide a synthetic fixture seed, 49 edge-linked acceptance checks overall, 56 criterion-specific starting/meeting/extending rubrics, and evidence/ownership-transfer prompts. The rehearsals are synthetic and self-assessed; no accounts, external targets, live data or rubric certification are implied.
