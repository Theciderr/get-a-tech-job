/* Career landmarks are illustrative, not live jobs or hiring requirements. */
(() => {
"use strict";
const source=(title,url)=>({title,url});
const link=(label,tab,checkpoint)=>checkpoint?{label,tab,checkpoint}:{label,tab};
const role=(roleTitles,signals,proof,interview,apply,searchTerms,links)=>({roleTitles,signals,proof,interview,apply,searchTerms,links});
const growth=(focus,small,stretch,senior,verify)=>({focus,small,stretch,senior,verify});
window.FieldCareerData={
 backend:{
  first:role(
   ["Software Engineering Intern (Backend)","Junior Backend Engineer"],
   ["A small API a reviewer can run, with input validation and tests for failure as well as success.","A database schema you can explain, including one useful constraint.","A short change note explaining a tradeoff rather than listing technologies."],
   "Use the Inventory reservation API brief. Save a request diagram, an API test run, and a concurrency trace showing one winning claim.",
   "Explain where validation belongs, how a transaction protects the last item, and where you would look first when the endpoint slows down.",
   "This week, search the two titles and pick an open listing whose eligibility and location work for you. Match one requirement to a named test or API endpoint. Apply directly if it fits; save the listing and next step in Career Desk.",
   ["backend software engineer intern","junior backend developer SQL API"],
   [link("Inventory reservation API brief","projects"),link("Make one operation atomic","learn","1-1")]),
  grow:growth("Expand from an endpoint to a feature with clear operational ownership.",
   "Ship a scoped validation change with reviewer feedback; add one regression test and check the deployment.",
   "Own a feature from acceptance criteria and schema change to monitoring and a rollback note; ask a teammate to review the tradeoffs.",
   "Lead a backwards-compatible migration spanning services. Align teams on reliability and rollout, share ownership, and show what the migration changed.",
   "Use PRs, integration results, migration rehearsals and the post-release service signal. Compare like-for-like rather than claiming an unmeasured speedup."),
  sources:[source("UK Government capability framework: Software developer","https://understand-digital-data-roles-skills.service.gov.uk/role/software-developer/"),source("Monzo: Backend Engineering progression example","https://github.com/monzo/progression-framework/blob/master/frameworks/engineering/backend.md")]
 },
 fde:{
  first:role(
   ["Integration Engineering Intern","Associate Implementation Engineer"],
   ["A discovery brief that turns a vague user request into one acceptance test.","A connector handling a duplicate or malformed event with a short reproduction.","A handoff explaining assumptions, what to monitor, and how to recover."],
   "Build the Partner webhook connector with synthetic deliveries. Save the discovery brief and a test/log showing the original event and its retry produce one order.",
   "Turn an unclear request into acceptance criteria, then walk through a retry and tell a non-engineer what to check.",
   "This week, search integration and implementation roles; keep listings that involve writing and validating code rather than assuming every deployment title does. In one suitable application, point to your connector contract and handoff.",
   ["integration engineering internship API","associate implementation engineer webhook"],
   [link("Partner webhook connector brief","projects"),link("Handle duplicates and retries","learn","1-1")]),
  grow:growth("Move from a bounded connector change to a reliable customer rollout.",
   "Map one payload under supervision. Record sample input, output, rejection behavior and who approves the change.",
   "Own an integration through staging, a customer acceptance test, retry handling, rollback criteria and operator training.",
   "Lead a repeatable deployment across customer teams. Turn recurring edge cases into a reusable connector pattern instead of maintaining a separate patch per customer.",
   "Keep the signed-off acceptance test, a dated staging trace, and a handoff that another person can follow; use synthetic or approved shared data."),
  sources:[source("Palantir: How its forward-deployed engineering role differs","https://blog.palantir.com/dev-versus-delta-demystifying-engineering-roles-at-palantir-ad44c2a6e87"),source("Stripe documentation: Webhook delivery and duplicates","https://docs.stripe.com/webhooks")]
 },
 ai:{
  first:role(
   ["Machine Learning Engineering Intern","Junior Applied AI Engineer"],
   ["A baseline and a held-out evaluation using the same inputs and metric.","A failure analysis or slice report, not only a successful demo.","A small service or workflow that shows what happens when the model is uncertain."],
   "Build the Support triage assistant. Save a baseline table, worked error examples from fictional tickets, and one explicit human-review rule.",
   "Explain what was held out, why your metric fits the use case, where the workflow fails, and when to defer to a person.",
   "This week, shortlist open roles that mention evaluation, deployment or workflow ownership. If a listing fits your eligibility, attach an evidence link that opens to your evaluation and limitations, not just a demo.",
   ["machine learning engineering internship model evaluation","junior applied AI engineer evaluation deployment"],
   [link("Support triage assistant brief","projects"),link("Evaluate an assisted workflow","learn","1-1")]),
  grow:growth("Grow from running a defined evaluation to owning a monitored workflow.",
   "Add one agreed failure slice with reproducible cases and compare it against the current baseline.",
   "Own the evaluation and staged release for one model-backed feature. Document fallback, review time, and conditions that pause rollout.",
   "Set evidence and release policies across multiple AI features. Coordinate domain review, operations, and rollback, and help teammates make decisions under uncertain measurements.",
   "Track versioned evaluation inputs, slice-level results and fallback behavior. Label synthetic evidence and keep private data out of portfolio artifacts."),
  sources:[source("UK Government capability framework: Machine learning engineer","https://understand-digital-data-roles-skills.service.gov.uk/role/machine-learning-engineer/"),source("Google for Developers: Classification and evaluation metrics","https://developers.google.com/machine-learning/crash-course/classification")]
 },
 data:{
  first:role(
   ["Data Engineering Intern","Junior Data Engineer"],
   ["A declared row grain and keys in a small data model.","SQL checks for duplicate, missing or late records.","A pipeline you can rerun to the same expected output."],
   "Build the Retail events pipeline. Save an event schema, a rerun test for late updates, and a small data-quality report.",
   "Explain the difference between an order and an item-line grain, how you handle a backfill, and who sees a failed quality check.",
   "This week, search for SQL plus pipeline roles. Open one real posting that fits; extract one data-model requirement and one reliability requirement, and link evidence for each in an application you submit yourself.",
   ["data engineering intern SQL ETL","junior data engineer Python pipelines"],
   [link("Retail events pipeline brief","projects"),link("Build an incremental pipeline","learn","1-0")]),
  grow:growth("Expand from a single transform to a reliable data product people depend on.",
   "Own one checked transform with a stated grain, a reviewer, and a documented result.",
   "Own a published dataset with a freshness target, lineage, reconciliation checks and a tested backfill path.",
   "Coordinate a data-contract migration across producers and consumers. Agree on compatibility, historical data, quality ownership and cutover evidence.",
   "Use source-to-target checks, restart logs, measured freshness and an example of preventing a bad output from reaching a downstream consumer."),
  sources:[source("UK Government capability framework: Data engineer","https://understand-digital-data-roles-skills.service.gov.uk/role/data-engineer/"),source("dbt documentation: Configure incremental models","https://docs.getdbt.com/docs/build/incremental-models")]
 },
 platform:{
  first:role(
   ["Platform Engineering Intern","Junior DevOps Engineer"],
   ["A repeatable deployment others can run with documented dependencies.","A health signal that measures a user action rather than just a running process.","A rehearsed recovery or rollback with outcomes."],
   "Build the Reliability drill kit. Save a runbook, a small service-level measurement and a staged rollout or recovery trace from a sandbox.",
   "Explain how you separate service success from host metrics, decide what to look at first, and verify a rollback.",
   "This week, search junior DevOps and platform internship listings. For a role that fits, link a runbook and CI run. Note whether actual responsibilities include supervised releases or support escalation, not just tool names.",
   ["platform engineering internship CI deployment","junior devops engineer release monitoring"],
   [link("Reliability drill kit brief","projects"),link("Deploy and recover","learn","1-1")]),
  grow:growth("Move from safe deployments to improving how teams operate and recover.",
   "Take one bounded CI or alerting change through supervised review, release and verification.",
   "Own the delivery and observability of one service environment. Agree on alerts, test rollback, and contribute an incident follow-up.",
   "Lead a platform change adopted by multiple teams, with measurable rollout safety or recovery results and a migration path for teams that cannot switch immediately.",
   "Show deployment records, comparable user-facing signals, a recovery drill and adoption outcomes. Process uptime alone is not evidence of user success."),
  sources:[source("UK Government capability framework: DevOps engineer","https://understand-digital-data-roles-skills.service.gov.uk/role/development-operations-devops-engineer/"),source("Google SRE Workbook: Implementing SLOs","https://sre.google/workbook/implementing-slos/")]
 },
 security:{
  first:role(
   ["Application Security Intern","Junior Security Engineer (Defensive Engineering)"],
   ["A data-flow diagram with explicit trust boundaries and assets.","A permissions matrix with both allowed and denied cases.","Test evidence from a synthetic app and a clear note about what was not covered."],
   "Build the Secure sample document portal. Save the trust boundaries, a scoped permissions matrix, and repeatable authorization tests with fictional accounts.",
   "Explain who may read or change a record, how you verify the control in CI, and which residual risk requires review.",
   "This week, filter for defensive application security, secure delivery or security engineering roles. Check actual scope and eligibility. For a suitable role, link only your fictional portal’s controls, tests and assumptions.",
   ["application security internship secure development","junior security engineer defensive controls CI"],
   [link("Secure sample document portal brief","projects"),link("Verify controls in CI","learn","1-1")]),
  grow:growth("Expand from testing one control to keeping controls trustworthy across change.",
   "Add one defensive control test and obtain a reviewer’s sign-off on the policy it verifies.",
   "Own control evidence for an app: maintain permission rules, add negative tests, review exceptions with owners, and agree on follow-up.",
   "Coordinate a least-privilege policy across product teams. Agree on risk ownership, independent verification, exception handling and a humane migration plan.",
   "Show a permission matrix, expected and actual test results, review decisions and a record of how exceptions were resolved. Use approved or fictional environments only."),
  sources:[source("NIST SP 800-53: Security and Privacy Controls","https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final"),source("UK Government capability framework: Security architecture scope","https://understand-digital-data-roles-skills.service.gov.uk/role/security-architect/")]
 },
 embedded:{
  first:role(
   ["Embedded Software Intern","Junior Firmware Engineer"],
   ["A documented build and run on a simulator or a named development board.","A time-stamped sensor trace with fresh and stale states.","A repeatable test for one timing or recovery behavior."],
   "Build the Environmental monitor with a sensor simulator or dev board. Save an annotated trace, a stated timing budget and a stale-data recovery test.",
   "Walk through the controller states, explain how you decide a reading is stale, and distinguish a timing bound from a single observed run.",
   "This week, search firmware and embedded software listings. Record the requested language and whether hardware access is required. If eligible, apply with a short simulator trace or approved recorded board run, and state which it is.",
   ["embedded software internship C firmware sensors","junior firmware engineer simulator sensor"],
   [link("Environmental monitor brief","projects"),link("Validate timing constraints","learn","1-0")]),
  grow:growth("Grow from a single sensor interface to reliable subsystem ownership.",
   "Make a supervised change to one input or telemetry module and reproduce it with a named board configuration or simulator fixture.",
   "Own an environmental sensing subsystem from interface and timing budget to recovery behavior, telemetry, and documented verification.",
   "Lead a benign device subsystem release across firmware, hardware and test teams. Set interface and reliability criteria, review failure states, and coordinate qualification across device variants.",
   "Save timestamped traces with board or simulator context; tie measurements to the workload and document the conditions still unverified."),
  sources:[source("Zephyr documentation: Sensor interfaces","https://docs.zephyrproject.org/latest/hardware/peripherals/sensor/index.html"),source("Zephyr documentation: Kernel timing","https://docs.zephyrproject.org/latest/kernel/services/timing/clocks.html")]
 }
};
})();

