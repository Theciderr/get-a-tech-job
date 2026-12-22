/* V11 fluency: original features plus selected first-party course work, not course credit.
 * Review follow-up: keep source-scoped event identity separate from the business invariant;
 * use rendered publisher pages; operator observation is never automatically verified.
 */
(function(w) {
"use strict";
const fs="https://fullstackopen.com/en/";
const src=(title,url)=>({title,url});
const hel=(title,slug)=>src("University of Helsinki · Full Stack Open · "+title,fs+slug);
const requirements=hel("General info: Prerequisites","part0/general_info/#prerequisites");
const unit=(path,n,gate,part,title,readMinutes,buildMinutes,range,source,support,sections,steps,artifact,checkpoint,entryProof)=>{
 const gateId=path+"-g"+gate;
 return {path,key:"flu-0"+n,gateId,moduleId:gateId+"-m"+part,title,readMinutes,buildMinutes,minutes:readMinutes+buildMinutes,range,source,support,sections,steps,artifact,checkpoint,entryProof};
};
const b=(...x)=>unit("backend",...x), f=(...x)=>unit("fde",...x);
const backend=[
b(1,1,1,"Separate React state, derived values and user events",70,320,[280,530],
 hel("Part 1: Introduction to React","part1/introduction_to_react/"),
 [requirements,hel("Part 1: Component state, event handlers","part1/component_state_event_handlers/")],
 ["General info · Prerequisites: programming, web programming, databases and Git","Part 1 · Component; Exercises 1.1–1.2: Course Information","Part 1 · Event handling; An event handler is a function"],
 [
  "Session 1, publisher practice: use the already practiced CLI, Git, JS and HTML; do the assigned SQL warmup first if you cannot explain a key or join. Read the prerequisites and selected Part 1 React sections and implement Exercises 1.1–1.2 locally from blank. React dependencies are free but require initial installation on your machine. Record actual components; no course account or submission needed for your own verification.",
  "Session 2, independent feature: from blank start a separate local React workbench for a fictional archive queue. Seed tickets A/queued/2 pages, B/review/6 and C/done/4. Render three named records, one action button and totals for all, then derive count by status from the record array instead of maintaining separate counters.",
  "Session 3, regression and diagnosis: change B from review to done, then change B back. Predict each status count before clicking. Force a mutation or counter mismatch in an isolated draft; reproduce old total/new list disagreement, identify the source of truth and restore a pure update plus derived counts.",
  "Session 4, changed requirement: filters are added, with a new hold state for unfinished work. A hidden item retains its true state, and visible counts must distinguish filtered from overall totals. Implement a zero-result view and a labeled selector; add a new fixture that moves a record out of its filter.",
  "Session 5, acceptance and interview: from a clean local run, observe all three initial totals, reversible status transitions, zero filtered results and keyboard operation. Explain aloud why storing both underlying records and totals can fail, and what would change if a server owned the truth.",
  "Session 6, feedback: ask a consenting peer to perform the filter-and-undo sequence, or record a cold solo run. Find the first unclear label or state; revise it, rerun the same sequence and save the next commit with before/after observation."
 ],
 "Own React archive board with seed, status/empty checks, one regression, before-and-after UX note and clean run instructions.",
 "From a fresh fixture, filter away an edited row, switch back, check preserved state and derived counts; show a real test or repeatable recorded trace rather than screenshots alone.",
 "Show a self-authored component with event-driven immutable updates, derived values, empty state and an observed correction; explain local state limits."
),
b(2,1,2,"Build a form around asynchronous server truth",82,353,[330,595],
 hel("Part 2: Forms","part2/forms/"),
 [hel("Part 2: Getting data from server","part2/getting_data_from_server/"),hel("Part 1: Component state, event handlers","part1/component_state_event_handlers/")],
 ["Part 2 · Saving the notes in the component state","Controlled component; Exercises 2.6–2.8: The Phonebook","Getting data from server · Effect-hooks"],
 [
  "Session 1, publisher practice: complete selected Phonebook 2.6–2.8 in your own local project. Read controlled input and Effect-hooks sections; distinguish the data-loading lesson from the graded Phonebook scope. Do not use another learner’s completed solution or any public submit option.",
  "Session 2, independent feature: from blank build a fictional desk-request form with one selected category and a short note. Seed 2 previously saved rows. Create a deterministic mock response service in the project: GET initially returns those rows; submit either accepts a valid row after a controlled delay or rejects a blank note. Keep input DOM state different from the saved list.",
  "Session 3, regression: force a refused write after a loading state and prove the old list and text draft survive. Test a double click at the submit boundary and choose a clear loading and disabled-control policy; verify a fresh mock read shows precisely the accepted rows.",
  "Session 4, changed requirement: category control can change while fetching. Add deterministic early/late replies for A and B, ignore an older response when B is selected, and test the ordering explicitly. Keep this a local simulation; add a direct server route later only if prior concepts warrant it.",
  "Session 5, acceptance and interview: publish no real site. Re-run fixtures cleanly for pending, empty, saved, rejection and delayed-reply ordering. Explain the difference between optimistic draft state and authoritative data and why the newest requested category must win.",
  "Session 6, revise: have a consenting peer or a solo rest-and-return run enter a bad note and retry. Update one error action or focus location based on observation and re-run both delayed-response and refusal regressions."
 ],
 "A local async form, deterministic response fixture, four-state and ordering traces, and before/after repair note.",
 "Use a new category pair; force the earlier fetch to return last and the rejected write to arrive while a draft exists. Prove the visible list belongs to the latest category and no rejected write is present.",
 "Show an original form with draft preservation, reproducible rejected/slow response traces and clear separation of request pending, empty and saved states."
),
b(3,2,2,"Build a local service with durable relational rules",92,418,[400,680],
 hel("Part 3: Node.js and Express","part3/node_js_and_express/"),
 [hel("Part 3: Validation and ESLint","part3/validation_and_es_lint/"),src("SQLite documentation: Transaction control","https://www.sqlite.org/lang_transaction.html"),src("SQLite documentation: Foreign Key Support","https://www.sqlite.org/foreignkeys.html")],
 ["Part 3 · Simple web server and About HTTP request types","Exercises 3.1–3.4: Phonebook backend","Validation and ESLint · selected validation concepts only; omit deploying the database backend to production"],
 [
  "Session 1, publisher practice: build 3.1–3.4 locally in a separate scratch Node/Express project. Install Node.js and use npm to install Express in that scratch project; the initial tool and dependency downloads need internet unless already available locally. The database-hosting/deployment portion is not scheduled. The original SQLite adapter in Session 2 is separate and can run locally with Python's standard library; it does not count as completing the publisher exercises. Read status/body and validation behavior closely enough to explain success, absence and refusal.",
  "Session 2, independent feature: from blank build a loopback-only service for a fictional repair desk. Use the provided track stack or your own local SQLite-based adapter: Job and JobHistory with three initial jobs, one later note. Document GET /jobs and a single status edit, including allowed transitions and missing keys. Seed all data locally.",
  "Session 3, regression: introduce a toy write with a valid job transition and an empty required history reason. Observe that a split commit keeps a changed job, then repair it with one transaction. Check a valid move changes both tables, a bad job ID changes neither, and no accepted history is silently overwritten.",
  "Session 4, changed requirement: two workers loaded job version 1; after one saves, the other must get a conflict without discarding its draft. Add a conditional UPDATE and a simulated two-step race. Read the row and history after the second request; never claim actual concurrency unless you tested it.",
  "Session 5, acceptance and interview: from a new database, run existing, missing, invalid transition, valid and stale edit cases. Ask yourself why an app-level check alone cannot enforce an invariant under overlapping writes and what transaction guarantees stop at a service boundary.",
  "Session 6, revision: hand the route contract and run command to a consenting peer or perform a cold solo run. Repair the first mismatch between documented and actual response or setup; rerun the failure checks and record the revised commit."
 ],
 "Runnable original local repair service, seed, explicit contract and evidence for transactional rollback plus stale conflict.",
 "On a new seed independently predict status, job row and history count for four contrasting requests; demonstrate the stale request cannot overwrite the last saved state.",
 "Show a real local handler with persistence, schema constraints, a demonstrated atomic failure path and reproducible setup and response evidence."
),
b(4,4,1,"Make a release safe to test, observe and reverse",95,490,[440,760],
 hel("Part 4: Structure of backend application, introduction to testing","part4/structure_of_backend_application_introduction_to_testing/"),
 [hel("Part 4: Testing the backend","part4/testing_the_backend/"),src("Google SRE Workbook: Incident Response","https://sre.google/workbook/incident-response/")],
 ["Part 4 · Project structure and Testing Node applications","Exercises 4.3–4.6: helper functions and unit tests","Testing the backend · Test environment; use its API-test pattern, not a hosted database requirement"],
 [
  "Session 1, publisher practice: perform the selected helper-test sequence 4.3–4.6 locally, adding to a scratch Node test file rather than constructing the whole Blog List service. Read the Test environment/API test examples to discuss clean fixtures. Any unavailable, migrated or hosted assignment is extra, not a prerequisite here.",
  "Session 2, independent feature: from blank choose an owned or fictional end-to-end task from the authoritative path (e.g. claim a community toolkit, not a course phonebook). Start a clean repo with one protected edit, a seed document and two tests. Test one successful and one failed operation with real persistent state or explicitly labeled fixture behavior.",
  "Session 3, failure exercise: keep a known good local release A. Introduce a controlled settings mismatch in B on a separate sandbox copy; record the first failure, trace a sanitized request ID to the layer cause, then restore A and repeat the same smoke tests. Compare reversal with data restoration; do not delete the only release artifact.",
  "Session 4, changed requirement: a peer asks to keep old and new UI readers usable during rollout. Rehearse one additive field migration on fixture data; verify old/new reads and a post-backfill edit. State what still blocks removing the old contract. Compare run counts/elapsed time only if actually measured.",
  "Session 5, acceptance and interview: execute the full suite from a clean directory and record the real runtime/platform. Explain what earns confidence in rollback, why an exit code is less than end-user recovery, and which performance claim the present trace does not support.",
  "Session 6, evidence revision: ask a consenting peer to use only the README to recover the local test copy (or do a cold solo rerun). Fix one setup omission or confusing recovery step, rerun, and make a concise artifact note on your own contribution, verified failure and remaining limit."
 ],
 "Self-authored reproducible feature, local release artifacts and clean tests, tagged smoke run, controlled outage/rollback evidence and revised README.",
 "Given a clean seed and an intentionally bad local configuration, use the recorded artifact and runbook to restore a known user flow; demonstrate both a clean regression result and what remained outside scope.",
 "Show tested local deployment commands, version proof, one repeatable controlled recovery and observable user results, not a course enrollment badge."
)
];

const fde=[
f(1,1,2,"Turn a partner’s problem into a tested contract",72,343,[305,545],
 src("OpenAPI Specification: Request Body Object","https://spec.openapis.org/oas/latest.html#request-body-object"),
 [src("FastAPI: Request Body","https://fastapi.tiangolo.com/tutorial/body/"),src("FastAPI: Testing","https://fastapi.tiangolo.com/tutorial/testing/"),src("Palantir: Dev versus Delta","https://blog.palantir.com/dev-versus-delta-demystifying-engineering-roles-at-palantir-ad44c2a6e87")],
 ["OpenAPI · Request Body Object, Fixed Fields and Request Body Examples","FastAPI · Import Pydantic's BaseModel; Create your data model; Testing · Using TestClient","Role example · What does the day-to-day of your role look like? · Delta"],
 [
  "Session 1, publisher practice: read the named source fragments and independently write a tiny local FastAPI test-client example with a JSON body, a valid test and a missing-field test. Use a local Python virtual environment with FastAPI and httpx installed; add pytest only if you choose it as the test runner. The first dependency install normally needs internet. Plain Python standard-library contract checks are an acceptable fallback for the original independent feature, not completion of the publisher exercise. Do not copy the published Item example as your portfolio artifact.",
  "Session 2, independent feature: from blank design a fictional community equipment intake. Start with operator note ‘Get checked equipment onto tomorrow’s list’; sample vendor fields asset_ref='K-7', inspected=true, destination='North'. Define required keys, permissions, actor, an accepted record, a refusal and no promise about unagreed timing.",
  "Session 3, failure and repair: create success, missing asset_ref, unknown destination and well-formed but not-inspected payloads. Test that only the valid approved case makes a destination write. Introduce a faulty default for inspected and show its red regression before correcting it.",
  "Session 4, changed requirement: a second approved source sends prior_inspection='done' instead of inspected boolean. Build a versioned source mapper behind the canonical contract, and prove existing fixtures still give identical outputs. Reject unexplained values rather than quietly mapping them to yes.",
  "Session 5, acceptance and interview: run both shapes, one bad row for each and a distinct scope-control case. Explain why a schema passing is not confirmation that a business action is approved; show exactly what must happen before a record is written.",
  "Session 6, feedback: ask a consenting peer to use the acceptance brief and choose how to correct a rejected row, or do a cold solo rerun. Revise one field explanation or ownership decision that was unclear and show the same scenario after the revision."
 ],
 "Original discovery brief, versioned request examples, runnable local contract checks and revised operator instructions.",
 "Give a fresh reviewer a valid and invalid fixture per source; they can identify exact outcome and durable side effect without needing an account or real customer data.",
 "Show a written acceptance brief, source map, two real runnable rejection tests and a clearly bounded pilot scope you can explain."
),
f(2,3,1,"Build a replay-safe adapter and exercise cutoff behavior",73,392,[350,595],
 src("Stripe Docs: Receive Stripe events in your webhook endpoint","https://docs.stripe.com/webhooks"),
 [src("OpenAPI Specification: Request Body Object","https://spec.openapis.org/oas/latest.html#request-body-object"),src("SQLite: Transaction control","https://www.sqlite.org/lang_transaction.html"),src("Python: sqlite3 placeholders and transactions","https://docs.python.org/3/library/sqlite3.html")],
 ["Stripe · Automatic retries, Event ordering, Handle duplicate events","SQLite · 1. Transaction Control Syntax; 2. Transactions","Python sqlite3 · How to use placeholders to bind values in SQL queries; How to use the connection context manager"],
 [
  "Session 1, publisher practice: read Stripe’s delivery guidance but do not create an account, endpoint or payment event. Model the documented duplicate-delivery phenomenon with invented events and compare two handwritten replay traces. Complete a local SQL exercise controlling a successful commit and failed constraint from the SQLite sections.",
  "Session 2, independent feature: from blank build a local supplier-delivery tracker for fictional community gardens. Start with tenant Garden A, partner North, event E9, shipment G7 and quantity 4; include a Garden B event string collision. Separate provider event ID, transport attempt and shipment business key in storage.",
  "Session 3, failure and regression: simulate a successful write whose acknowledgment disappears, then replay. Trigger a failing secondary status write, prove rollback at that boundary and independently verify no duplicate delivered quantity. Run one malformed event and record why retrying is not endorsed.",
  "Session 4, changed requirement: partner can send out-of-order corrections and one source will reuse event text across tenants. Add event version rules for the latest accepted shipment and a bounded temporary retry schedule with a manual escalation on exhaustion. Prove old correction cannot silently overwrite current state.",
  "Session 5, acceptance and interview: run same-scope replay, distinct-source collision, missing required field, transient timeout and older correction. Show one narrow outcome table and explain why at-least-once delivery plus a local idempotent write does not prove exactly-once end-to-end messaging.",
  "Session 6, revision: have a consenting peer review the synthetic replay/repair instructions, or cold-run after a break. Repair the first ambiguous step that could cause wrong scope or indiscriminate retry; rerun all versions and keep one red/green trace."
 ],
 "Original local adapter, event/business key model, repeatable timeout and replay fixtures, cutoff trace and revised recovery checklist.",
 "Starting from a fresh sandbox and shuffled deliveries, prove the scoped record totals, stored latest version, no second business write and the handover after the retry budget.",
 "Show a working local duplicate guard, declared business invariant, controlled rollback and tested retry bound; explain the difference between transport and business identity."
),
f(3,4,1,"Instrument an integration and run an operator drill",87,408,[370,650],
 src("Google SRE Workbook: Incident Response","https://sre.google/workbook/incident-response/"),
 [src("OpenTelemetry Python: Instrumentation","https://opentelemetry.io/docs/languages/python/instrumentation/"),src("Google SRE: Monitoring Distributed Systems","https://sre.google/sre-book/monitoring-distributed-systems/")],
 ["OpenTelemetry · Traces: Acquire Tracer, Creating spans, Creating nested spans","Google SRE · The Four Golden Signals","Incident Response · Main Roles in Incident Response; Keep your audience informed; Drills"],
 [
  "Session 1, publisher practice: reproduce the nested-span idea locally with stdout or capture structured parent/child span records in Python without a collector. Read the operations roles and Drills sections, then write a toy sample timeline where responding to an incident and updating stakeholders are separate responsibilities.",
  "Session 2, independent feature: from blank make a local report for a fictional clinic equipment inventory batch (devices only, no patients/person data). Seed four deliveries K1–K4: two accepted, one pending verification and one invalid shape. Log only event ID, stage, status, simple cause category and synthetic or observed timestamps; report business rows separately from attempts.",
  "Session 3, failure/diagnosis: simulate an adapter timeout with a missing completion log for K3. Trace span hierarchy and compare observed import count against expected arrival count. Record what is unknown instead of silently recategorizing pending as invalid or success; show where an operator can safely take over.",
  "Session 4, changed requirement: the team asks for per-source health and a bounded ‘pacing paused’ recovery mode. Add a source grouping and test a restored case without leaking raw content. Test that accepted rows are not retried merely because another source is unavailable.",
  "Session 5, operator acceptance and interview: compare two known scenario timelines with named denominators, one failed user-visible outcome and one successful recovery. Explain what data could be captured without logging credentials or raw input, and why one trace does not prove every case shares the same cause.",
  "Session 6, feedback: give the runbook and fixture to a consenting peer or conduct a cold solo drill. Use one actual observation to improve the handoff (e.g. pending-versus-invalid wording), repeat the same task and record exactly which evidence category applies."
 ],
 "Original instrumented local batch, scoped operator report, incident and recovery trace and an explicitly labeled revised handoff.",
 "Another reader can locate unresolved rows, name what should not be retried and reproduce the restored path with synthetic IDs and clear counts.",
 "Show a runnable status report, one correlated controlled failure, measured or labeled simulated timings and a revised recovery instruction based on an observed trial."
),
f(4,5,2,"Stage and reverse a two-customer integration revision",92,443,[400,700],
 src("OpenAPI Specification: Request Body Object","https://spec.openapis.org/oas/latest.html#request-body-object"),
 [src("Google SRE Workbook: Incident Response","https://sre.google/workbook/incident-response/"),src("FastAPI: Testing","https://fastapi.tiangolo.com/tutorial/testing/"),src("Stripe Docs: Receive Stripe events in your webhook endpoint","https://docs.stripe.com/webhooks")],
 ["OpenAPI · Request Body Object and Request Body Examples","FastAPI Testing · Using TestClient","Stripe · API versioning and Event ordering","Google SRE Workbook · Prepare Beforehand and Drills"],
 [
  "Session 1, publisher practice: read API versioning and OpenAPI request examples, then sketch two complete example contracts and test a valid/invalid fixture with local TestClient (FastAPI and httpx; pytest only if you choose it as your runner). If those dependencies are unavailable, run clearly labeled Python standard-library contract checks instead and record that the publisher exercise was not completed. From the SRE drills take a rollback ownership and communication checklist. No customer account or deployment required.",
  "Session 2, independent feature: from blank choose an owned/local or explicitly simulated problem different from the previous adapter, e.g. weekly donation inventory. Configure tenant Orchard v1 with count and tenant Bakery v2 with units_received, both mapping to canonical units. Start with one approved row and one rejected price-typed quantity. Write fixture, approvals, permitted destinations and rollback conditions before making the change.",
  "Session 3, regression: run both tenants with their own source version and scoped outcomes. Supply one deliberately mismatched mapping fixture and test that scoped reads still exclude the other tenant. Detect the mapping mismatch with assertions, then correct the mock configuration. Exercise one stale-version request and record what records are and are not written.",
  "Session 4, changed requirement: Orchard asks to upgrade while Bakery must be unchanged. Expand Orchard support only after validation at a fixed canary count; simulate a v2-only rejection, pin prior map and demonstrate reversal on the identical event. Test business-state and event dedupe on the restored route before approving anything wider.",
  "Session 5, acceptance and interview: explain to a peer or yourself which source/account may receive each artifact, whether the pilot met its criteria, and what would actually constitute operator sign-off. Explain how rollout planning changes with data-residency requirements you did not test.",
  "Session 6, revised artifact: gather observed results from a consenting peer or explicitly label your own controlled reenactment. Improve the smallest risky part of the versioned handoff (config owner, evidence retention or what triggers reversal), rerun and save a readable case note with test identifiers and no confidential data."
 ],
 "Own local capstone connector, scoped version contracts, canary/reversal report, reviewed handoff and interview case based on what actually ran.",
 "An independently reproduced failed upgrade preserves the other tenant, reverses on the named criterion, and recovers the same business behavior with no duplicate accepted rows.",
 "Show a separate-tenant version upgrade/recovery drill, exact scoped evidence and a truthful distinction between simulation, peer observation and actual operator validation."
)
];
w.FieldFluency={...(w.FieldFluency||{}),backend,fde};
})(window);

