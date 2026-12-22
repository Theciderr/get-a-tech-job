/* Independent second build. Estimates are planning allowances, not measured hours or credentials. */
(function(root){
"use strict";
const scopes=["scope","build","test","revise","handoff"];
const briefs={backend:"backend-reservation",fde:"fde-customer-sandbox",ai:"ai-citation-finder",data:"data-quality-monitor",platform:"platform-reliability-drill",security:"security-ci-defensive",embedded:"embedded-benign-indoor-map"};
const rows={
backend:[
["Scope an inventory reservation API",85,"A fictional repair team wants to prevent double holds without selling or checking out anything. Translate ‘hold it briefly’ into a testable policy.",
["Interview a consenting peer or state invented requester assumptions. Specify hold creation, expiry ownership, retry identity and what a client sees after expiry.","Compare conditional update versus an explicit reservation ledger. For both, trace two simultaneous requests for one synthetic unit and note how cleanup differs.","Write one invariant, at least four observable acceptance statements, and a non-goal prohibiting real checkout or live inventory. Choose a design based on failure clarity."],
"Decision note, state diagram, and hand-checkable acceptance table."],
["Implement one reservation slice independently",205,"Build from a blank local repository or your own starter, not the guided issue tracker or demo. Use invented inventory only.",
["Seed three fictional items and write a tiny request contract with an explicit conflict response. Pick a local framework or database you can explain.","Implement one request from validation to stored result and add a read endpoint or equivalent inspection command that reveals the right state.","Wire controlled clock and retry behavior. Demonstrate one hold from a clean seed, replay the same request, check exact units, and retain the commands."],
"Local runnable slice, contract and clean run with invariant evidence."],
["Test simultaneous, late, and repeated reservations",155,"Test the boundary conditions before revising the architecture. Make the starting state exactly reproducible.",
["Write tests for simultaneous claims, retries using the same key, and a second legitimate request. Capture the accepted/rejected count and final stock.","Test expiry immediately before, at and after the defined boundary, plus invalid quantity. State which outcomes are policy choices rather than universally correct.","Run each test on a fresh seed twice. Record any difference, the observed stored rows and the order of operations; do not assume a successful HTTP response proves committed inventory."],
"Reproducible boundary and concurrency suite with persisted-state observations."],
["Diagnose a slow or inconsistent reservation path",135,"Create your own local failure hypothesis and verify a scoped change rather than shipping a speculative rewrite.",
["Generate two bounded local fixture sizes and choose a predictable workload. Record response time or transaction count plus executed query plan for an unchanged behavior.","Seed a slow query or expiry cleanup backlog in your own fixture. Compare at least two plausible causes and use a trace to distinguish them.","Implement one justified amendment, rerun the same load and state tests, and record what did not improve. Keep the fixture free of real inventory or customers."],
"Before/after trace and timings, changed code diff, and correctness retest."],
["Hand off the reservation service",95,"Make your own work reviewable by someone who has not followed the build.",
["Write fresh-run instructions with six seeded rows and a check for the last available unit. Follow the README on a clean workspace yourself.","Ask a willing peer to try one documented path, or mark solo rehearsal. Write down one confusion point and fix or name its impact.","Keep a sanitized short demo, architecture choice and limitation. Rehearse explaining how test evidence differs from an availability promise."],
"Clean-run README, short trace or demo, handoff notes and evidence-backed interview story."]
],
fde:[
["Write two onboarding options for fictional teams",85,"Two invented organizations use different column names and missing-data conventions. Decide what should be configurable instead of rewriting each connector.",
["Describe each team’s operator, file type, success condition and source-data owner. Use fabricated CSV headers and agree what a failure message should name.","Compare a per-team mapper to a common canonical schema plus mapping table. Draw how one changed header travels through parse, validation and report.","Choose a plan and write explicit non-goals, two ownership assignments, and acceptance/evidence criteria covering both tenants."],
"Two-sided scope memo, field mapping and testable pilot sign-off list."],
["Build a clean local onboarding sandbox",200,"Use new synthetic data and your own implementation rather than copying the built-in webhook example.",
["Create two clearly distinct sample CSVs and a versioned canonical schema. Start with one field mapping and one required-field decision for each.","Implement config-driven normalization in a local script or app and keep each fictional tenant’s outputs separate. Record which config file tagged each run.","Add a setup command and a plain-language error summary. Run a fresh install twice on both tenants and show how resetting and reimporting are handled."],
"Runnable sandbox, independent configurations, example output and reset instructions."],
["Evaluate messy input and team isolation",155,"Use known expected rows and show how an operator can tell the difference between a rejected file and a partially imported one.",
["Construct six test files: good, unexpected header, missing required cell, duplicate identity, quoted comma, and one valid file for the other fictional tenant.","Write expected accepted/rejected counts with a reason for each. Run import and repeat the same source, then observe whether the result duplicates.","Verify that switching configurations never lets one fictional team’s output appear in the other’s result. Record what you checked with an output diff, not just a green message."],
"Acceptance matrix, sample rejects, repeated-run and isolation observations."],
["Handle a fictional contract change",140,"A synthetic partner renames their date field and changes a date format. Investigate before promising compatibility.",
["Seed old headers plus two ambiguous date rows; reproduce which inputs currently stop and which silently change meaning.","Choose compatibility alias, explicit version migration or temporary reject. Document how operators tell old and new modes apart and one fallback.","Implement one change; run both versions on identical expected logical events and compare outputs. Note any version you did not test and how a rollout could be paused."],
"Migration note, compatibility matrix and before/after acceptance trace."],
["Rehearse a customer onboarding handoff",100,"Prove someone can operate the sandbox from what you wrote without requiring an external customer or account.",
["Create a five-step fictitious onboarding guide with a sample row, configuration ownership, and a safe reset.","Use a willing peer or mark the exercise as solo. Ask them to identify the cause of one fabricated validation error and find the recovery step.","Record the ambiguous wording and improvement. Prepare an interview story about trading customization against repeatability, anchored to an actual test."],
"Short onboarding guide, operator rehearsal and synthetic evidence-backed narrative."]
],
ai:[
["Scope a citation-first answer workflow",90,"Design a document search feature that refuses claims not grounded in a current source.",
["Write six fictional documents with revision dates, two unrelated passages and one contradictory superseded passage. Define one user audience and what they must be able to verify.","Compare exact keyword retrieval to Boolean/tag filters or a simple local ranking. For each, trace one answerable query and one impossible query and define abstention behavior.","Freeze a small development/evaluation split, unit of evidence, evaluation denominator and an explicit limitation about real model performance."],
"Versioned corpus, decision note, fixture manifest and acceptance criteria."],
["Build a local citation-first finder",210,"Implement your own finder against original synthetic text; no service credentials, external model or sensitive files are needed.",
["Create a corpus index with a stable revision and passage ID. Write an ingest script that rejects duplicate IDs or missing revision metadata.","Implement query filtering and a deterministic ranking; return only matching passage text plus IDs or an explicit abstention, not an invented narrative.","Demonstrate one fully supported and one unsupported query from a clean run; open the reported passage and compare it to the actual claim."],
"Reproducible local finder, stable citation identifiers and two contrasting traces."],
["Measure support, coverage, and stale evidence",160,"Use a fixed miniature labeled suite and separate result quality from how often the tool answers.",
["Author at least twelve reserved queries: answerable, unsupported, ambiguous, superseded, and conflicting. Record expected evidence separately before looking at outcomes.","For each result, record whether the relevant current citation was found, what was abstained, and whether a stated answer lacked support. Define the denominator of every rate.","Check one exact-threshold or equal-ranking case and two repeats after a clean rebuild. Present counts rather than overstating confidence from a tiny corpus."],
"Small frozen evaluation file, measured table, disaggregated failure cases and limits."],
["Diagnose drift after a source revision",140,"Change a single synthetic corpus fact and observe whether old evidence survives a refresh.",
["Create a new revision withdrawing or correcting one fact. Compare the original result, rebuilt index and stale index to isolate whether retrieval or data versioning caused the difference.","Change one system boundary: citation version check, index freshness guard, or explicit conflict fallback. Write why that safeguard was chosen.","Rerun the same reserved queries plus one new version case. Report regression counts and any decrease in answer coverage; keep claims about the toy scope explicit."],
"Revision diff, reproducible before/after metrics and decision to ship, hold or revise the toy."],
["Hand off an evidence-focused demo",95,"Make the evaluation reproducible without treating a few scripted examples as production readiness.",
["Write a clean-start guide containing the corpus hash or version, expected script command, two sample query results and a list of unknowns.","Ask a willing reviewer to trace one citation or perform your own documented solo review, then record a disagreement without adding it to the frozen evaluation set retroactively.","Prepare a short interview story with a failed design choice, a measured outcome, and the next study you would run before real use."],
"Clean lab instructions, privacy-safe demo and transparent evaluation memo."]
],
data:[
["Choose a quality contract for snapshot data",85,"A fictional analyst wants to know whether a report can be trusted. Agree what is late, missing, or newly incompatible before charting it.",
["Write two original CSV snapshots with explicit event time, ingestion time and schema version. Say which fields drive the user-visible report.","Compare full snapshot comparison with narrower retained history; trace changed field type and late-arriving row examples under both.","Define permitted changes, missing-window behavior and disposition for uncertain input. Agree an action and owner per alert using an invented analyst persona."],
"Data contract, snapshot examples and acceptance table with definition of completeness."],
["Build a local snapshot quality monitor",200,"Use your own fixtures and logic rather than simply running the existing SQLite gate scripts.",
["Implement a file loader that validates required columns and types, then records source date ranges before transforming rows.","Compare two snapshots for missing rows or date windows and schema changes; preserve counts and one chosen record reconciliation.","Produce an analyst-facing report showing test, observed value, expected value, impact and next action. Run against a clean fixture and save output."],
"Runnable comparison tool with stable commands and readable analyst report."],
["Test drift, incompleteness, and late input",155,"Prove that a new date is not mistaken for an intact dataset.",
["Make reserved variants: headers reordered, missing middle date, unchanged totals with swapped records, late correction, and invalid type. Define exact outcomes before running.","Test duplicate IDs and an empty input explicitly. Compare expected dataset-level counts to known record-level details; show which alert would fire.","Run each twice with deterministic input order and compare result stability. Save an example where freshness passes but completeness fails."],
"Reserved fixture suite, alert matrix, and proof of different freshness/completeness results."],
["Reconcile a missed correction",135,"Simulate a report that remained fresh while one earlier record changed.",
["Freeze the current output and seed exactly one late correction. Run your monitor and if it misses the change, trace window choice, key reconciliation and source history.","Design a bounded repair and one alternative full refresh. Explain the input reads, scope safety and how to prove unaffected rows stay unchanged.","Apply one repair, rerun the same fixture twice, and report rows inspected, known differences and final reconciliation; don't turn read counts into latency claims."],
"Before/after report with a reproducible correction and bounded recovery note."],
["Hand off the monitor to a report owner",95,"Give another operator a path from a specific alert to a safe action.",
["Write exact clean-run instructions and two synthetic example alerts, naming an accountable next step with no employer-owned source references.","Rehearse triage with a consenting peer or solo; distinguish genuinely repeated results from intended outputs and record one ambiguity.","Prepare a two-minute explanation of how the monitor catches a case that a freshness badge misses, and say what it still cannot prove."],
"Analyst runbook, demonstration log and observed limitation."]
],
platform:[
["Define what reliable means for a local service",90,"A small fictional service sometimes answers successfully but too slowly. State a user-visible objective and clear measurement rules before building a dashboard.",
["Write a local user action and eligible request definition. Decide how success, timeout, unknown and cancellations apply to latency and availability.","Compare precomputed local request logs against live local instrumentation under the same fixture. Specify how the decision changes when records are missing.","Write a recovery threshold, point of comparison, role assignments and a stop condition for the practice drill. Do not use any production environment."],
"Service brief, SLI policy, incident roles and bounded local test plan."],
["Build a local service drill and dashboard",205,"Use an owned process or fixture generator only; the goal is a clear decision under realistic but bounded local inputs.",
["Implement one local endpoint or event generator, one safe switch for latency/failure and structured outcome logs with correlation IDs.","Compute a numerator, denominator and unknown count from those logs. Display baseline and current intervals next to a short explanation of what each shows.","Create a repeatable clean command. Generate one normal and one slow scenario and save the exact outputs without measuring a live service."],
"Runnable drill fixture and dashboard or text report, with observed baseline and degraded trace."],
["Exercise objective boundaries and false alarms",160,"Validate that a small sample, missing evidence, or a successful restart is not reported as verified recovery.",
["Create equal-to-threshold, slightly-over, timeout, missing-record and small-sample fixtures. Write physical expected counts before running.","Use one trace ID to demonstrate what reached each stage. Check that missing stage records remain ‘unknown’ rather than asserting an invented cause.","Test a rollback with an incompatible synthetic config and one compatible recovery. Record whether the learner-facing report distinguishes deploy completed from verified service behavior."],
"Known-outcome fixture matrix, measured checks, and one clearly explained false alarm."],
["Diagnose one injected local regression",140,"Trace a seeded latency bottleneck or stale configuration within your simulation and measure a narrow fix.",
["Generate two bounded workloads with fixed inputs and observe eligible counts, comparable response timing and fixture load. Record the exact workload and number of trials.","Inject one reversible delay or stale-config condition in your own app. Compare two plausible causes and capture evidence selecting one.","Roll back or change exactly one variable, retest the same workloads, and state limits: toy environment and small samples are not production capacity evidence."],
"Correlated before/after trace, reversible fix, clean rerun and limitations."],
["Make the recovery drill operable",100,"Document what to do when an alert fires without relying on your presence.",
["Write an operator guide with detect, inspect, act, and verify, including a point to stop if evidence is missing.","Run a scripted tabletop with a consenting peer or mark it solo. Record which instruction introduced an incorrect assumption and fix it.","Prepare an interview explanation of recovering service vs restoring a known version, citing your actual metric or verification check."],
"Operator runbook, rehearsal timeline and observable recovery evidence."]
],
security:[
["Scope a defensive release policy for a toy repo",95,"Choose protective release rules for a repository you own. The work is about authorized checks, not finding ways around policies.",
["Write a synthetic repo inventory: release job, test job, owner roles and non-sensitive inputs. Classify what each job must read and write.","Compare a common restricted policy with a task-specific grant model. Map one intended allowed action and one intended denial for each, including ownership.","Choose strictly limited verification scope, reviewer/expiry policy, and an acceptance matrix. Keep all tests on your own toy repo, fake role names, and no real tokens."],
"Defensive policy brief, authorized scope and allow/deny acceptance matrix."],
["Implement an owned-repo release guard",205,"Write your own mock CI verification pack. Keep dependencies, identities and resources synthetic and local.",
["Create a versioned manifest of intended permissions, authorized dependencies and approval records. Define structured checks which return decision, reason and policy version.","Implement a local validator or mock pipeline step that checks the desired permissions against the recorded job and holds release when a required check is missing.","Add a receipt-like verification artifact with no raw private input. Demonstrate one valid and one held synthetic release from a clean workspace."],
"Local defensive validator, policy manifest, tests and sanitized verification reports."],
["Verify least privilege with counterexamples",155,"Check both legitimate blocked work and unneeded allowed access using only synthetic fixtures.",
["Prepare a no-approval case, exposed-but-unneeded permission in a toy manifest, insufficient permission for a valid step, stale approval, and missing verification record.","Write expected hold/eligible outcomes and reasons, then run each test without altering a real repository or checking anyone else’s account.","Verify diagnostics omit synthetic secret-like fields and include policy revision. Retest the legitimate path after narrowing permissions; record which control is outside scope."],
"Defensive regression matrix with allowed and denied obligations, test transcript and redaction check."],
["Review a synthetic policy-change regression",135,"Exercise change review after a fabricated change to scope or approvals.",
["Modify one synthetic release config to request a broader grant or show an old approval version. Compare current and intended manifests and isolate the cause.","Revise the owned toy validator or the manifest through review. Show both the valid workflow and the held scenario, then verify the remediation without relying on developer privileges.","Record who should own the real-world decision, which requirement is still untested and a time-bound review step. Do not claim universal assurance."],
"Scoped remediation record, clean run and residual-risk handoff."],
["Hand off defensible evidence without secrets",100,"Help a reviewer decide what was tested and what needs further work.",
["Write exact instructions for a clean local run and one denial case; identify revision, fixture, and expected reason without including credentials or employee data.","Ask a consenting peer to review the test output or mark solo review. Record one ambiguous control, intended behavior and honest remediated outcome.","Rehearse explaining why successful toy tests are limited evidence, and give one specific future control check a reviewer could authorize."],
"Reviewable evidence pack, synthetic trace, policy scope and limitations."]
],
embedded:[
["Scope safe behavior for a desktop delivery simulation",95,"Use a toy indoor map and simulated sensors only. Define a benign routine and safe stop before choosing a control loop.",
["Sketch a small indoor grid, a person-free route fixture and one occupied cell. Specify time units, sample rate and when occupancy data becomes stale.","Compare a blocker-first state machine and a fixed tick loop. Trace normal movement, an occupied segment, and a stale sample for both.","Write never-move-when-blocked/stale invariants and a recovery rule with operator oversight. No real robot, physical motion or deployment is required."],
"State sketch, time assumptions and safe-state acceptance matrix for a desktop simulation."],
["Create a runnable desktop route simulation",205,"Use fictional grid inputs and trace states. Keep movement, actuation and delivery entirely simulated.",
["Implement or assemble a local event loop over timestamped synthetic readings. Separate input parsing, route state, and the simulated movement outcome.","Start with three movement states and an explicit stop reason. Log sample age and transition cause at every step rather than only drawing the final path.","Build deterministic fixture playback and a clean-run command. Demonstrate one unobstructed route and one blocked route using the same transition rules."],
"Runnable desktop sim, clean fixture playback and readable transition trace."],
["Test stale, missing, and noisy inputs",155,"Treat a safe stop as an observable outcome, not a screenshot of the final grid.",
["Write fixtures for equality at the age limit, one step beyond it, missing timestamp, blocked path, contradictory same-tick samples and a cleared path.","Predict each transition and count prohibited simulated moves. Run all fixtures and confirm no movement during blocked or stale states.","Add one repeat run with out-of-order events and explain what the baseline cannot distinguish. Keep recording time, state and reason, not just overall success."],
"Boundary table and replay log with safe-state observations."],
["Diagnose a seeded simulated timing fault",135,"Introduce an event delay in the desktop fixture, without modifying real equipment or controls.",
["Change one sensor/clock simulation input and reproduce the stale-state failure. Compare delayed delivery, incorrect units and stale timestamp reuse as possible causes.","Add one bounded revision such as explicit unit normalization or latest-sample age validation. Document how it affects valid normal updates.","Rerun the old and new traces and report transition counts, false stops and any recovery assumptions. State that toy validation cannot certify physical safety."],
"Deterministic fault trace, single verified change and clear physical-safety limitations."],
["Hand off the simulator and debug procedure",100,"A new learner should be able to explain why a stop happened and reproduce it from the fixture.",
["Write clean-run instructions, a benign route map and expected output for one safe-stop case. Rerun from a fresh folder without private dependencies.","Use a consenting peer or mark solo rehearsal. Ask the reviewer to use timestamps to tell stale from blocked, and note where they got stuck.","Prepare an interview explanation connecting a logged transition to one design trade-off; don't claim the desktop evidence proves physical control or deployment readiness."],
"Reproducible simulator package, runbook and one observed learning story."]
]
};
const out={};
for(const [path,data] of Object.entries(rows)){
 const href="#/curriculum?path="+path+"&view=projects&project="+briefs[path];
 out[path]=Object.freeze(data.map(([title,minutes,body,steps,artifact],i)=>Object.freeze({key:"apprentice-"+scopes[i],kind:"project",title,minutes,body,steps:Object.freeze(steps),artifact,href})));
}
root.FieldApprenticeship=Object.freeze(out);
})(typeof window==="object"?window:globalThis);
