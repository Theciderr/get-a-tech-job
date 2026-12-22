/* Technical Track V2: worked explanations and labs, in v1 checkpoint order. */
window.LEARNING = {
  "backend": {
    "prerequisites": [
      "Comfort with functions, conditionals and JSON in one language",
      "Use a terminal, make a Git commit and navigate a database console"
    ],
    "outcomes": [
      "Implement and test an API over a relational model",
      "Demonstrate concurrent-write safety, measure one query and rehearse one release"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Product engineering learner",
        "scope": "Build one small feature locally and explain what happens from click to saved row."
      },
      {
        "stage": "Enter",
        "role": "Junior Backend or Full-Stack Engineer",
        "scope": "Implement an endpoint or product slice, with validation, integration tests and a reviewable change."
      },
      {
        "stage": "Grow",
        "role": "Backend or Product Engineer",
        "scope": "Own latency, correctness and monitoring for a service or product area; coordinate deployments and migrations."
      }
    ],
    "lessons": [
      {
        "concept": "An HTTP request separates method, path and headers from its body. A 404 means the requested resource isn't present; a 400 means the server rejected the request itself.",
        "steps": [
          "Run a toy server at localhost and return JSON for GET /issues/1; add a documented 404 response for unknown IDs.",
          "Run curl -i http://localhost:8000/issues/1 and repeat with /issues/9; save both results in http.txt.",
          "Draw Browser → route → handler → repository → response and mark the location of each decision."
        ],
        "check": "http.txt shows 200 and 404 with JSON media type; diagram identifies where an absent row becomes a 404.",
        "resource": {
          "title": "MDN: Overview of HTTP",
          "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview",
          "why": "Read the client/server model and anatomy of HTTP messages; use it to annotate the request diagram."
        }
      },
      {
        "concept": "A JOIN can change row grain: joining projects to issues yields one row per issue. LEFT JOIN preserves a project that has no issues.",
        "steps": [
          "Create projects(id,name) and issues(id,project_id,title,status) with a foreign key. Seed project 1 with two issues and project 2 with no issues.",
          "Write one filter, one inner JOIN, one LEFT JOIN grouped count using COUNT(issues.id), and one status breakdown.",
          "Record expected project counts [2,0], then compare psql output with the expected rows."
        ],
        "check": "All four queries run on a fresh seed; outer join returns the zero-issue project and totals agree with the fixtures.",
        "resource": {
          "title": "PostgreSQL: SQL tutorial",
          "url": "https://www.postgresql.org/docs/current/tutorial-sql.html",
          "why": "Read joins and aggregate functions; produce queries with known totals."
        }
      },
      {
        "concept": "Test API behavior at the boundary: validate data on write and check visible pagination on read. A passing handler unit test alone doesn't prove the router, validation and storage work together.",
        "steps": [
          "Create /issues with POST accepting a nonempty title and GET accepting limit 1–50, ordered by id.",
          "Run pytest with fixtures using a clean test store; cover valid create (201), blank title (422), and GET limit=1 over two seeded issues.",
          "Return one response format consistently; record setup and pytest -q in README."
        ],
        "check": "Three integration tests pass; invalid input persists no row; limit=1 returns the first seeded issue.",
        "resource": {
          "title": "FastAPI: Testing",
          "url": "https://fastapi.tiangolo.com/tutorial/testing/",
          "why": "Read the TestClient example and HTTP status assertions; adapt it to cases for your contract."
        }
      },
      {
        "concept": "Check-then-write from two sessions can race. A unique constraint or conditional update makes the database decide atomically.",
        "steps": [
          "Use a local table with one item and stock=1. In each of two connections run UPDATE items SET stock=stock-1 WHERE id=1 AND stock>0 RETURNING stock.",
          "Hold the first transaction briefly; start the second, then commit both. Record returned rows and final stock.",
          "Reset stock to 1 and repeat with first transaction rolled back. Compare outcomes."
        ],
        "check": "With two commits exactly one update returns a row and stock ends at 0; if the first rolls back, the other update can succeed.",
        "resource": {
          "title": "PostgreSQL: Transactions",
          "url": "https://www.postgresql.org/docs/current/tutorial-transactions.html",
          "why": "Read BEGIN/COMMIT and rollback; explain why transaction boundaries matter."
        }
      },
      {
        "concept": "An index trades writes and storage for efficient lookups. Planner cost isn't milliseconds. Measure before and after with the same data and request.",
        "steps": [
          "Seed a local issues table with generate_series and 50,000 deterministic rows; ANALYZE after seeding.",
          "Run EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM issues WHERE project_id=17 with a selective project ID. Save plan and row count.",
          "Create an index on project_id, run the same query several times, and note scan choice, buffers and median timing. Don't report a speedup if it doesn't improve."
        ],
        "check": "Both plans and unchanged result count are saved; conclusion is based on measured evidence rather than the existence of an index.",
        "resource": {
          "title": "PostgreSQL: Using EXPLAIN",
          "url": "https://www.postgresql.org/docs/current/using-explain.html",
          "why": "Read EXPLAIN ANALYZE, estimated cost versus actual timing, and scan examples; capture plans."
        }
      },
      {
        "concept": "Build an immutable image from source and configure each run at runtime. Rolling back an app image does not necessarily roll back its schema.",
        "steps": [
          "Add GET /healthz and a Dockerfile to your sample API; build docker build -t issue-demo:v1 .",
          "Run locally with docker run --rm -p 127.0.0.1:8000:8000 issue-demo:v1; verify /healthz and run the test suite before tagging.",
          "Change a harmless visible version string, build :v2, then stop it and restart :v1 to verify rollback. Document one incompatible migration risk."
        ],
        "check": "README shows both image tags, health check outputs and rollback sequence; no credentials are baked into images.",
        "resource": {
          "title": "Docker: Dockerfile overview",
          "url": "https://docs.docker.com/build/concepts/dockerfile",
          "why": "Read the Dockerfile example and build instructions; record commands and health checks."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer compares selectivity, measured read latency/buffers, and write costs; names a measurement that would change the decision.",
      "Strong answer names the invariant, chooses a unique constraint or conditional write and transaction, then explains what the losing caller experiences and how to test it."
    ],
    "fieldNote": "In a real review, lead with the invariant and the failure mode you tested. A small endpoint with defensible evidence beats a long framework list."
  },
  "fde": {
    "prerequisites": [
      "Know HTTP requests and JSON payloads",
      "Use a terminal and one scripting language; read a simple trace or application log"
    ],
    "outcomes": [
      "Translate a stakeholder need into an executable integration contract",
      "Ship a mock partner integration with failure handling, staged rollout and handoff"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Integration engineering learner",
        "scope": "Translate a mock request to sample inputs, expected outputs and questions."
      },
      {
        "stage": "Enter",
        "role": "Junior Integration or Solutions Engineer",
        "scope": "Implement and test the interface, document customer setup, and escalate unknown requirements."
      },
      {
        "stage": "Grow",
        "role": "Forward-Deployed Engineer",
        "scope": "Own discovery through rollout and support; manage migration, adoption and product feedback."
      }
    ],
    "lessons": [
      {
        "concept": "An acceptance criterion is observable. Replace “quickly sync orders” with “valid order appears once and has the specified currency.”",
        "steps": [
          "Create discovery.md for a fictional shop: trigger, data owner, budget, supported currencies and example outcome.",
          "Create three fixtures: valid order, missing currency and duplicate ID. Write one Given/When/Then criterion per fixture.",
          "List two unresolved questions separately from assumed behavior; write an explicit stop rule for uncertain field mapping."
        ],
        "check": "Another person can predict outcomes for three fixtures from discovery.md without asking you.",
        "resource": {
          "title": "OpenAPI Specification",
          "url": "https://spec.openapis.org/oas/latest.html",
          "why": "Read Paths and Responses; use their structure to make the stakeholder checklist testable."
        }
      },
      {
        "concept": "A contract is more than a sample happy response. It includes required fields, error responses and version choices callers can depend on.",
        "steps": [
          "Write openapi.yaml for POST /v1/partner/events with event_id, type and payload; define 202, 400 and 422 response bodies.",
          "Describe one additive compatible change and one breaking field rename; keep the breaking change out of the v1 contract.",
          "Save runnable curl examples for valid and malformed payloads against your localhost mock."
        ],
        "check": "Contract documents both outcomes with examples; local responses agree on status and response shape.",
        "resource": {
          "title": "OpenAPI Specification",
          "url": "https://spec.openapis.org/oas/latest.html",
          "why": "Read Request Body, Response and Schema Objects; produce a minimal API definition."
        }
      },
      {
        "concept": "Validation checks whether an input matches a contract. Normalization maps accepted variants to one canonical representation.",
        "steps": [
          "Create fixtures with currency usd/USD, an unsupported currency and an event with a missing id.",
          "Define an input JSON Schema and normalize accepted inputs to uppercase currency and amount_minor integer after validation.",
          "Add tests that cover canonical outputs, rejected inputs and an explicit failure reason; write rejected rows to a local fixture log."
        ],
        "check": "Valid variants produce the same canonical shape; invalid records are retained with a reason and never enter the accepted dataset.",
        "resource": {
          "title": "JSON Schema: Getting Started",
          "url": "https://json-schema.org/learn/getting-started-step-by-step",
          "why": "Read properties and required; build a validation and normalization fixture set."
        }
      },
      {
        "concept": "At-least-once delivery allows retries and repeated events. A stable event ID and durable inbox let you separate receipt from effect.",
        "steps": [
          "Send event E1 twice to localhost. Persist E1 in a unique inbox row; apply its business effect once in the same transaction or enqueue it with an outbox.",
          "Simulate the first consumer attempt failing, then retry up to a documented cap. Log attempt and terminal result with E1.",
          "Add three tests: same ID twice, recoverable failure and repeated failure moved to a failed-events queue."
        ],
        "check": "E1 produces one effect even when received twice; a recoverable failure succeeds; an exhausted event remains replayable in a local log.",
        "resource": {
          "title": "Stripe: Webhooks",
          "url": "https://docs.stripe.com/webhooks",
          "why": "Read handle duplicate events and retry behavior; imitate the guarantees locally without calling Stripe."
        }
      },
      {
        "concept": "A migration plan changes the default only after validation. Stage and compare first; keep an explicit back-out path.",
        "steps": [
          "Run your mock import for three synthetic rows. Export a before snapshot and count accepted/rejected records in a shadow area.",
          "Define proceed criteria: exact row counts plus one mapping spot-check. Deliberately fail the spot-check in a second run.",
          "Revert by restoring the snapshot or switching back to the prior mock output; verify the original state."
        ],
        "check": "Runbook records who approves, proceed/stop criteria and matching pre/post rollback counts.",
        "resource": {
          "title": "Kubernetes: Deployments",
          "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
          "why": "Read rolling updates and rollback; apply the concept to a staged customer pilot, with or without Kubernetes."
        }
      },
      {
        "concept": "A correlation ID links independent logs; spans also record which operation took time and where it failed.",
        "steps": [
          "For one synthetic event, log the same correlation ID at receipt, normalization and persistence.",
          "Create spans or a trace table for the three steps. Trigger a missing field and record a safe rejection reason without dumping the payload.",
          "Write a sample escalation note with correlation ID, failed step, relevant symptom and safe replay procedure."
        ],
        "check": "One event's trace identifies the failing step; note can be understood without private data or an invented customer result.",
        "resource": {
          "title": "OpenTelemetry: Python example",
          "url": "https://opentelemetry.io/docs/languages/python/getting-started/",
          "why": "Read setup and manual instrumentation; add trace context to a mock flow."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer distinguishes stakeholder goals and constraints, proposed options, tradeoff owner, and acceptance criteria; avoids silently promising incompatible work.",
      "Strong answer traces receipt to side effect, checks duplicate ID behavior, picks durable deduplication and tests retries plus out-of-order arrivals."
    ],
    "fieldNote": "Make technical uncertainty visible to the customer. A tested fixture and a clearly worded decision avoid a surprising rollout."
  },
  "ai": {
    "prerequisites": [
      "Python functions, lists and basic tables",
      "Understand a train/test split and can read a confusion matrix or learn it in the first lab"
    ],
    "outcomes": [
      "Compare a baseline and model on a fixed evaluation set",
      "Serve a model with reliability protections and quantify quality/coverage tradeoffs"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Applied AI learner",
        "scope": "Build a small baseline on licensed public or synthetic inputs."
      },
      {
        "stage": "Enter",
        "role": "Junior Applied AI or ML Engineer",
        "scope": "Instrument and test an ML feature, keep a reproducible evaluation set and explain the failure modes."
      },
      {
        "stage": "Grow",
        "role": "Applied AI Engineer",
        "scope": "Own quality, latency, cost, human review and monitored release decisions."
      }
    ],
    "lessons": [
      {
        "concept": "A random split is not safe if near-duplicate tickets cross it. Fit preprocessing only on training data; start with a simple baseline.",
        "steps": [
          "Create 60 synthetic support incidents, grouped so duplicated incidents share an ID. Save a seeded group split to train_ids.txt and test_ids.txt.",
          "Fit a majority-class or keyword baseline only on training fixtures. Build a text pipeline that fits vocabulary on training rows only.",
          "Evaluate both with macro F1 and a confusion matrix on the same test IDs; record label counts and seed."
        ],
        "check": "No group appears in both splits; both methods are evaluated on exactly the same held-out labels; results reproduce from the saved split.",
        "resource": {
          "title": "scikit-learn: Common pitfalls",
          "url": "https://scikit-learn.org/stable/common_pitfalls.html",
          "why": "Read inconsistent preprocessing and data leakage; use a pipeline and freeze the test split."
        }
      },
      {
        "concept": "A confusion matrix counts pairs of actual and predicted labels. Slice metrics reveal which input groups are easy or hard; report how many examples are in each slice.",
        "steps": [
          "Review 20 held-out predictions and group errors by one useful cause such as mixed intent or missing detail.",
          "For each cause give one synthetic example, expected label, observed prediction and suggested improvement.",
          "Separate uncertain labels from model mistakes; avoid adjusting the model using evaluation labels and then reporting the same set as untouched."
        ],
        "check": "The table accounts for all 20 examples and shows slice counts. One follow-up hypothesis is testable without asserting causation.",
        "resource": {
          "title": "scikit-learn: Metrics and scoring",
          "url": "https://scikit-learn.org/stable/modules/model_evaluation.html",
          "why": "Read confusion matrix and classification metrics; produce an audited slice report."
        }
      },
      {
        "concept": "A model inference call can fail independently of the API. Set a bounded timeout and return a typed review outcome rather than crashing or fabricating a classification.",
        "steps": [
          "Expose POST /triage with nonempty text and output {label,confidence,status}; stub deterministic predictions during tests.",
          "Simulate timeout or missing model with the stub. Return status='needs_review' or a documented service unavailable response without original text in logs.",
          "Use TestClient to test happy path, missing input and failed inference."
        ],
        "check": "Three tests pass; the failed model never returns a confident label and no user message is printed in logs.",
        "resource": {
          "title": "FastAPI: Testing",
          "url": "https://fastapi.tiangolo.com/tutorial/testing/",
          "why": "Read TestClient and status assertions; test the model through the API boundary."
        }
      },
      {
        "concept": "A baseline separates genuine improvement from a smart-sounding demo. Fair comparison uses the same examples, metric rules and measured costs.",
        "steps": [
          "Make evaluate.py accept a fixed test file and a predictor name. Log split version, macro F1, evaluation count and median response time.",
          "Compare your keyword baseline and model on the frozen split. Use a small latency run and label it a local measurement, not a production prediction.",
          "Record three changes in outcomes and which errors may matter to workflow users."
        ],
        "check": "Both result files contain identical case IDs; quality and latency tables report units, N and baseline.",
        "resource": {
          "title": "scikit-learn: Getting Started",
          "url": "https://scikit-learn.org/stable/getting_started.html",
          "why": "Read evaluation and cross-validation examples; turn the comparison into a repeatable script."
        }
      },
      {
        "concept": "Increasing the confidence cutoff can raise accuracy among accepted predictions while lowering coverage. Store both to avoid hiding transferred work.",
        "steps": [
          "Add a separate synthetic set with mixed-intent or out-of-scope cases. Label which should be referred to a human.",
          "At cutoffs 0.4, 0.6 and 0.8, compute coverage, precision on accepted cases and rate of out-of-scope cases accepted.",
          "Choose a cutoff for a written goal; if too few cases are accepted, report uncertainty rather than asserting success."
        ],
        "check": "All rows use the same test set and show three distinct cutoff settings, counts, coverage and precision; the recommendation names tradeoffs.",
        "resource": {
          "title": "scikit-learn: Metrics and scoring",
          "url": "https://scikit-learn.org/stable/modules/model_evaluation.html",
          "why": "Read precision and recall; add a coverage column when scoring abstention."
        }
      },
      {
        "concept": "Offline accuracy is not a release safeguard. Decide what becomes an automatic alert, what needs human review, and when to fall back.",
        "steps": [
          "Run your API on fixed synthetic batches; collect request count, needs_review count and latency by result type.",
          "Write an illustrative threshold such as stop rollout if >10% of requests lack inference over a 100-request cohort; label it a prototype decision.",
          "Inject a simulated model outage and show the alert metric and fallback path change."
        ],
        "check": "Checklist includes metric, denominator, cohort and action; outage increases fallback rate without inventing labels.",
        "resource": {
          "title": "Prometheus: Instrumentation",
          "url": "https://prometheus.io/docs/practices/instrumentation/",
          "why": "Read counters and histograms; select signals for quality, latency and fallback rates."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer names group or temporal leakage, fits transforms only on training data, and distinguishes tuning/validation from final test evaluation.",
      "Strong answer selects based on evidence availability and maintenance constraints, then proposes a baseline, fixed evaluation and quality/cost comparison."
    ],
    "fieldNote": "Keep the dataset, scoring script and failure examples near the demo. A good system exposes uncertainty instead of hiding it in an average."
  },
  "data": {
    "prerequisites": [
      "Basic SELECT, GROUP BY and JOIN; a terminal and a local SQL engine",
      "One scripting language or SQL for fixtures; no paid warehouse required"
    ],
    "outcomes": [
      "Develop a pipeline that can be backfilled without duplicate effects",
      "Document schema, explicit data quality tests, freshness and repair guidance"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Data engineering learner",
        "scope": "Turn small files into a reproducible dataset and define its grain."
      },
      {
        "stage": "Enter",
        "role": "Junior Data or Analytics Engineer",
        "scope": "Own a curated transformation, tests and a documented daily workflow."
      },
      {
        "stage": "Grow",
        "role": "Data Engineer",
        "scope": "Design contracts, replay plans, monitoring and repair for multiple downstream consumers."
      }
    ],
    "lessons": [
      {
        "concept": "Grain answers what one row means. Raw ingestion can keep every delivered row; a curated fact can instead keep one row per order.",
        "steps": [
          "Create orders.csv with event_id, order_id, amount_minor, currency and event_time; include two events for one order.",
          "Load it locally with read_csv_auto and inspect inferred types. Decide which fields need explicit types and write schema.md.",
          "Count raw rows and distinct order IDs; store expected totals alongside the file."
        ],
        "check": "Schema identifies raw event vs curated order grain; both counts are reproducible and differ on the supplied fixture.",
        "resource": {
          "title": "DuckDB: SQL Introduction",
          "url": "https://duckdb.org/docs/2.0/sql/introduction",
          "why": "Read DuckDB SELECT, joins and CSV inputs; write a data-grain note plus raw table import."
        }
      },
      {
        "concept": "A data test reports violating rows, not a happy-case sample. Foreign key and uniqueness failures need distinct explanations.",
        "steps": [
          "Create a fact_orders table and a dim_customer table. Use a fixture with one duplicated primary key and one missing customer.",
          "Write SQL checks for null keys, duplicate order IDs and orphaned customer IDs, each returning failing records.",
          "Run checks on the bad fixture and after cleaning it; save both outputs."
        ],
        "check": "Bad run identifies expected fixture errors; clean run reports zero rows for each test.",
        "resource": {
          "title": "dbt: Data tests",
          "url": "https://docs.getdbt.com/docs/build/data-tests",
          "why": "Read generic not_null, unique and relationships checks; create equivalent SQL even if you skip installing dbt."
        }
      },
      {
        "concept": "Incremental ingest processes changed partitions. Replacing a partition atomically or upserting on stable keys makes replay safe.",
        "steps": [
          "Seed two event-day partitions with at least one duplicate delivery. Deduplicate by stable event ID before publishing the partition.",
          "In a transaction, delete then reinsert just the selected day from clean staged data. Run the same day twice and compare key sets and totals.",
          "Add a late record to the first day and rerun only that day; leave the second partition unchanged."
        ],
        "check": "First and second runs produce identical outcomes for the same input; late-event backfill changes only its target day.",
        "resource": {
          "title": "PostgreSQL: Transactions",
          "url": "https://www.postgresql.org/docs/current/tutorial-transactions.html",
          "why": "Read atomic transactions; use one to replace a partition without exposing a partial result."
        }
      },
      {
        "concept": "DAG edges describe dependencies. A retry should re-execute one task without duplicating already committed side effects.",
        "steps": [
          "Sketch extract → validate → publish. Implement a small Airflow DAG if installed, or three local scripts orchestrated by a runner with documented exit codes.",
          "Make validate fail on a fixture to block publish. Rerun with the corrected fixture; keep publish idempotent via the previous checkpoint.",
          "Record per-stage start, exit status and input partition in a log."
        ],
        "check": "The known bad run leaves the output untouched; clean rerun completes all three stages once.",
        "resource": {
          "title": "Apache Airflow: First Workflow",
          "url": "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/fundamentals.html",
          "why": "Read DAG, task and dependency sections; build equivalent stages in a local DAG."
        }
      },
      {
        "concept": "An additive nullable field can be backward-compatible. A renamed field or changed type can break consumers; handle both explicitly.",
        "steps": [
          "Prepare v1 and v2 CSVs where v2 adds an optional column. Verify old consumers can still select the same first fields by name.",
          "Add a v3 fixture with invalid type for amount; divert it to a local quarantine file with reason, source and partition.",
          "Run regression checks on ordinary rows and verify the curated table schema remains unchanged."
        ],
        "check": "Valid v1/v2 data appears in the same curated schema; malformed v3 rows are quarantined and counted.",
        "resource": {
          "title": "dbt: Data tests",
          "url": "https://docs.getdbt.com/docs/build/data-tests",
          "why": "Read defining and using tests; create a compatible consumer fixture plus a quarantine output."
        }
      },
      {
        "concept": "Row count checks won't tell you whether a successful job published yesterday's data. Freshness uses last good data time relative to expected delivery.",
        "steps": [
          "Record last_success, latest_event_time, accepted_rows and rejected_rows in metrics.csv after each import.",
          "Prepare one run with stale business data but a current job time; compare freshness using latest_event_time rather than last_success.",
          "Write repair.md with threshold, query to inspect affected day and safe replay command."
        ],
        "check": "Stale success is flagged; repair instructions specify partition and verify results after replay.",
        "resource": {
          "title": "Prometheus: Instrumentation",
          "url": "https://prometheus.io/docs/practices/instrumentation/",
          "why": "Read batch-job instrumentation; define a bounded freshness metric and runbook entry."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer defines event-time partitions, idempotent keys, how much to reprocess and the cost of reprocessing; tests a late event.",
      "Strong answer distinguishes when the event occurred from when it got processed and explains why counts can differ by reporting window."
    ],
    "fieldNote": "Write the row grain and backfill rules first. You can onboard another engineer faster with a reproducible repair than with a slide deck."
  },
  "platform": {
    "prerequisites": [
      "Use a shell and Git; understand how a small web service starts",
      "Use Docker or Podman locally; Kubernetes labs may run on a local test cluster or be simulated"
    ],
    "outcomes": [
      "Publish an observable and reversible local release",
      "Measure service health, rehearse incident response and verify mitigation"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Infrastructure learner",
        "scope": "Run a toy service with a known build, configuration and health check."
      },
      {
        "stage": "Enter",
        "role": "Junior Platform, DevOps or SRE",
        "scope": "Own a build/release workflow and establish actionable observability for one service."
      },
      {
        "stage": "Grow",
        "role": "Platform or Site Reliability Engineer",
        "scope": "Define reliability goals, reduce developer friction and improve cross-service release and incident handling."
      }
    ],
    "lessons": [
      {
        "concept": "An image is a recipe’s result; a container is a running instance. Liveness says the service is alive, while readiness says it can handle a request now.",
        "steps": [
          "Add GET /healthz with the current version to a toy API and choose a localhost port.",
          "Build docker build -t atlas-svc:v1 . then run docker run --rm -p 127.0.0.1:8001:8000 atlas-svc:v1.",
          "Check curl -i http://localhost:8001/healthz; repeat after stopping the local container. Record expected states."
        ],
        "check": "A fresh build starts with the documented command, reports version v1 locally when running, and cannot be reached after stopping.",
        "resource": {
          "title": "Docker: Dockerfile overview",
          "url": "https://docs.docker.com/build/concepts/dockerfile",
          "why": "Read Dockerfile instructions and the sample build; produce health-check evidence."
        }
      },
      {
        "concept": "CI verifies a change in a clean environment. A passing machine-local install is not evidence that a new checkout builds.",
        "steps": [
          "Write one CI workflow with checkout, dependency install using the lockfile, tests and build. Use no publish or deploy step.",
          "Run the same checks locally. If available, run CI only in your own test repository; otherwise clearly label local output as simulation.",
          "Introduce one failing fixture and show that the test command exits nonzero; remove it and rerun."
        ],
        "check": "Build notes distinguish local and hosted results; a captured failing run blocks later steps, and a corrected one passes.",
        "resource": {
          "title": "GitHub Actions: Quickstart",
          "url": "https://docs.github.com/en/actions/get-started/quickstart",
          "why": "Read the workflow YAML and jobs/steps examples; make a repeatable CI verification package."
        }
      },
      {
        "concept": "A counter is monotonic; latency needs a distribution rather than just an average. Define the SLI as a ratio over an explicit request set.",
        "steps": [
          "Instrument a toy service with total requests, 5xx counts and latency buckets. Keep labels low-cardinality, such as route template and status class.",
          "Drive 20 local requests, including two synthetic 5xx responses, and inspect /metrics.",
          "Record an illustrative availability goal and state its denominator; compare the healthy and faulted runs."
        ],
        "check": "After the faulted fixture run, success ratio is 18/20 and histogram count totals 20. SLI and timeframe are explicit.",
        "resource": {
          "title": "Prometheus: Instrumentation",
          "url": "https://prometheus.io/docs/practices/instrumentation/",
          "why": "Read request/error counts and histogram instrumentation; expose useful service signals."
        }
      },
      {
        "concept": "A release model should let you see which version serves traffic and redirect quickly to a known-good one.",
        "steps": [
          "On a local cluster, deploy the sample image v1 then v2; run kubectl rollout status deployment/atlas-svc and check version/health.",
          "Introduce an intentionally unhealthy v2 in the local test only, then run kubectl rollout undo deployment/atlas-svc and verify readiness.",
          "No cluster? Run two tagged containers in a simulator with a scripted version switch and capture rollback behavior. Label what you did."
        ],
        "check": "The last version and health are verified from a request, not only a process exit code; rollback reproduces the known-good behavior.",
        "resource": {
          "title": "Kubernetes: Deployments",
          "url": "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/",
          "why": "Read rollout status and rolling back a deployment; capture both results."
        }
      },
      {
        "concept": "A canary compares a small version cohort to the control. Decide the stop rule before evaluating the trial, rather than choosing measures after a result.",
        "steps": [
          "Run v1 and v2 separately on localhost. Call each with the same 100 synthetic requests and capture error fraction and p95 latency.",
          "Use an illustrative stop rule: reject if v2 has >2 extra failures or its local p95 exceeds 1.5× v1. Record sample size and conditions.",
          "Deliberately add a local delay to v2; repeat the measurement and return to v1 when your rule fails."
        ],
        "check": "Evidence includes a healthy simulated comparison and a slowed one, the configured values and the accept/reject decision.",
        "resource": {
          "title": "Prometheus: Instrumentation",
          "url": "https://prometheus.io/docs/practices/instrumentation/",
          "why": "Read latency histogram and errors guidance; turn observed results into a release gate."
        }
      },
      {
        "concept": "A postmortem describes decisions, signals and contributing factors. It is not a place to assign blame or invent a precise cause.",
        "steps": [
          "Create an outage by stopping your local sample dependency. Capture the first signal, affected routes and recovery as a timestamped timeline.",
          "Write a brief impact summary and identify what made detection or rollback slower. Turn one observation into a runbook improvement.",
          "Replay the drill with the improvement and compare detection or recovery using the same fixture."
        ],
        "check": "The review includes timeline, impact, decision, one owned action and a verified before/after practice run.",
        "resource": {
          "title": "Google SRE: Postmortem culture",
          "url": "https://sre.google/sre-book/postmortem-culture/",
          "why": "Read what belongs in a blameless postmortem; write a timeline and one prioritized fix."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer states a user-visible SLI, window and threshold; explains what urgent impact deserves a page rather than a ticket.",
      "Strong answer compares control vs. new release, checks latency and traffic signals, rolls back, verifies recovery and documents the triggering evidence."
    ],
    "fieldNote": "Keep an explicit rollback test near the deploy script. The point of a release system is being able to recover, not just reaching green once."
  },
  "security": {
    "prerequisites": [
      "Basic web application flow and HTTP responses",
      "Your own throwaway application or generated fixtures only; use synthetic actors and records"
    ],
    "outcomes": [
      "Explain access boundaries and defend controls with direct tests",
      "Map verification, least privilege, logging and residual risk to reviewed evidence"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Defensive security learner",
        "scope": "Draw trust boundaries for a local toy application and define intended access."
      },
      {
        "stage": "Enter",
        "role": "Junior AppSec or Product Security Engineer",
        "scope": "Review authorized changes, add defensive verification and write clear remediation findings."
      },
      {
        "stage": "Grow",
        "role": "Security Engineer",
        "scope": "Own control verification, guardrail adoption and risk communication across a product surface."
      }
    ],
    "lessons": [
      {
        "concept": "A trust boundary is where authority or data trust changes. A threat model links an asset, a boundary and a possible business impact to a specific defensive control.",
        "steps": [
          "Draw Browser → document API → local storage with Owner, Teammate and Viewer as fictional actors.",
          "List three assets (records, access metadata, audit records), map trust boundaries and write one concern per boundary.",
          "Assign each concern a defensive control, test and owner. Keep unsupported assumptions in an explicit open-questions list."
        ],
        "check": "Each concern links to one boundary, one control and a way to verify it in the toy app.",
        "resource": {
          "title": "OWASP: Threat modeling",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html",
          "why": "Read system modeling and trust-boundary guidance; annotate a context diagram and control table."
        }
      },
      {
        "concept": "Authentication identifies an actor; authorization decides if that actor may perform an operation on this specific record.",
        "steps": [
          "Create a policy table for owner, teammate and viewer for read/edit/delete on synthetic documents.",
          "Implement one server-side policy predicate; set unknown roles or documents to deny by default.",
          "Write table-driven unit tests for intended allow/deny outcomes and a cross-owner denial in your own generated app."
        ],
        "check": "All allowed and denied cases match the policy table; an unassigned actor can neither read nor modify the other owner's synthetic document.",
        "resource": {
          "title": "OWASP: Authorization Cheat Sheet",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
          "why": "Read deny by default and validate permissions per request; use the principles to build an access matrix."
        }
      },
      {
        "concept": "A CI workflow performs actions as an identity. Give each job only the privileges it needs; read-only test jobs do not require publish rights.",
        "steps": [
          "Create a sample validation-only workflow with permissions: contents: read; do not attach real credentials.",
          "Review its dependencies against your list of approved actions and lockfiles. Record why each permission is needed.",
          "Run local tests or CI in your own scratch repository. Check that outputs contain neither synthetic secret markers nor a publish step."
        ],
        "check": "Permission table matches the actual YAML; test output is redacted and review notes identify where elevated permissions would be requested if scope changed.",
        "resource": {
          "title": "GitHub Actions: Secure use",
          "url": "https://docs.github.com/en/actions/reference/security/secure-use",
          "why": "Read minimizing token permissions, pinning approved actions and avoiding routine secret exposure; apply it to your throwaway workflow."
        }
      },
      {
        "concept": "A checklist is not verification unless evidence demonstrates the control. Use narrowly scoped tests for expected application behavior.",
        "steps": [
          "Pick three controls relevant to your sample app and write owner, test, expected result and evidence location for each.",
          "Use a table-driven CI suite that validates safe default behavior on cooperative positive and deny fixtures in your own app.",
          "Tag results Pass, Incomplete or Not Applicable with a reason; do not claim full ASVS compliance."
        ],
        "check": "Every chosen control has an evidence path and result; any missing check remains marked Incomplete.",
        "resource": {
          "title": "OWASP: ASVS",
          "url": "https://asvs.owasp.org/",
          "why": "Read the verification standard overview and choose three applicable access or validation controls; link each to a test."
        }
      },
      {
        "concept": "Audit metadata answers who did what and whether policy allowed it. Full record bodies, secrets and raw tokens usually don't belong in the log.",
        "steps": [
          "Create synthetic allow and deny events with time, opaque actor ID, action, fake record ID, outcome and request ID.",
          "Write a redaction test that confirms marker fields such as FAKE_SECRET and document_content are never emitted.",
          "Filter the synthetic log to one request and produce a short triage entry; specify access and retention guidance."
        ],
        "check": "Logs contain the required decision fields, no sensitive fixture markers, and a traceable example event.",
        "resource": {
          "title": "OWASP: Logging Cheat Sheet",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html",
          "why": "Read event selection and data to exclude; design an audit event that carries context without personal or secret data."
        }
      },
      {
        "concept": "A secured implementation can still retain risk. Record which controls exist and where assumptions or open risks remain.",
        "steps": [
          "Review your original three model concerns after implementing controls. Link tests and decide mitigated, outstanding or accepted for the toy case.",
          "For each outstanding item write impact, proposed action and verification owner. Avoid claiming observable behavior without test results.",
          "Add a revisit trigger such as a new share feature or a data sensitivity change."
        ],
        "check": "All initial concerns appear in the risk register; unresolved entries are distinguishable from mitigated ones and have specific next actions.",
        "resource": {
          "title": "OWASP: Threat modeling",
          "url": "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html",
          "why": "Read prioritization and review guidance; use it to produce a scoped residual-risk handoff."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer names the resource, request-level authorization and tenant boundary; proves good and denied cases with synthetic fixtures and tests.",
      "Strong answer states impacted assets and assumptions, compares likely impact and evidence, then prioritizes practical controls with follow-up owners."
    ],
    "fieldNote": "Stay within an authorized workspace. Demonstrate technical value through control design, evidence and useful remediation, not attack reproduction."
  },
  "embedded": {
    "prerequisites": [
      "Basic C or C++ and command-line builds",
      "Use a desktop simulator or local compiler; a physical board is optional"
    ],
    "outcomes": [
      "Validate sensor/control behavior with reproducible fixtures and timing evidence",
      "Show safe fault handling and a documented resource budget"
    ],
    "ladder": [
      {
        "stage": "Explore",
        "role": "Embedded systems learner",
        "scope": "Write a simulated sensor loop with observable state transitions."
      },
      {
        "stage": "Enter",
        "role": "Junior Firmware or Robotics Software Engineer",
        "scope": "Own a small module with measurements, regression tests and safe failure behavior."
      },
      {
        "stage": "Grow",
        "role": "Embedded or Robotics Engineer",
        "scope": "Manage timing, integration, diagnostic coverage and safe behavior across hardware or simulator boundaries."
      }
    ],
    "lessons": [
      {
        "concept": "Separate a driver or fixture reader from application logic. The same downstream code can consume real readings or deterministic synthetic samples.",
        "steps": [
          "Create readings.csv with timestamp_ms and temperature_x100. Seed normal, out-of-range and missing samples.",
          "Write sensor.cpp with validate(sample) independent of CSV loading; compile locally with g++ -std=c++17 -Wall -Wextra sensor.cpp -o sensor.",
          "Run the executable and print time, status and last valid value or unavailable; save fixtures and output."
        ],
        "check": "All three fixture types return explicit outcomes; bad input never silently becomes a healthy value.",
        "resource": {
          "title": "Zephyr: Application Development",
          "url": "https://docs.zephyrproject.org/latest/develop/application/",
          "why": "Read the application structure and build overview; use it to organize code, fixtures and a reproducible run."
        }
      },
      {
        "concept": "An explicit state machine separates persistent state from input events. A fault transition should name the safe output and what is needed to recover.",
        "steps": [
          "Create enum states BOOT, SAMPLE, PAUSE, FAULT and define next(state,event) as a pure function.",
          "Write a transition table for startup, pause/resume, invalid samples and reset; default unspecified events to unchanged state.",
          "Run at least six table-driven assertions; ensure FAULT always reports safe/no actuation in the simulator."
        ],
        "check": "Transition tests match the table, including pause, fault, reset and an unknown event.",
        "resource": {
          "title": "Zephyr: State Machine Framework",
          "url": "https://docs.zephyrproject.org/latest/services/smf/index.html",
          "why": "Read state transitions and entry/exit behavior; compare the framework model with a host-side enum implementation."
        }
      },
      {
        "concept": "Sleeping after work adds task duration to every period. Fixed deadlines advance on the clock timeline even when a reading is delayed.",
        "steps": [
          "Implement a 100 ms periodic sampler using a deterministic simulated clock. Advance deadlines by 100 instead of adding sleep after work.",
          "Inject one reading that is late by 35 ms. Record expected deadline, actual timestamp and jitter=actual-expected.",
          "Repeat with a late multi-period input and document whether you skip backlog or catch up. Don't confuse synthetic timings with board accuracy."
        ],
        "check": "Trace exposes nominal 100 ms deadlines, the expected jitter and an explicit overrun policy.",
        "resource": {
          "title": "Zephyr: Kernel Timing",
          "url": "https://docs.zephyrproject.org/latest/kernel/services/timing/clocks.html",
          "why": "Read ticks, timeout ordering and time units; measure a similar schedule first with a synthetic clock."
        }
      },
      {
        "concept": "Producer and consumer must agree on fields, units and how to handle old or invalid measurements. A growing queue can hide a stale signal.",
        "steps": [
          "Write a JSON Lines telemetry contract with seq, timestamp_ms, temp_x100 and status; create valid, duplicate and invalid-unit fixtures.",
          "Make a sender script emit fixtures and pipe to a local consumer that checks sequence and units before using a value.",
          "Record the rejected count and the latest valid sequence. If using a local ROS demo, map fields to a message but keep the same fixtures."
        ],
        "check": "Consumer accepts valid monotonically sequenced rows and flags all predetermined duplicate or malformed rows.",
        "resource": {
          "title": "ROS 2: Publishing messages using YAML",
          "url": "https://github.com/ros2/ros2_documentation/blob/rolling/source/Developer-Tools/Introspection-and-analysis/Publishing-Messages-Using-YAML-Files.rst",
          "why": "Read the example message publishing structure; use a comparable schema and deterministic telemetry replay in the local simulator."
        }
      },
      {
        "concept": "Transient faults may clear; persistent faults need a safe state. A bounded retry counter avoids treating a disconnected sensor as indefinitely healthy.",
        "steps": [
          "Set a toy rule: three invalid samples trigger FAULT; return to SAMPLE only after two valid samples or an authorized simulator reset.",
          "Add fixtures: one invalid followed by valid, three invalid, disconnect/reconnect, and persistent disconnect.",
          "Verify the console reports stale/no-value during failure and healthy only when the documented conditions are satisfied."
        ],
        "check": "The four traces match the state table and recovery rule; no stale measurement is reported as fresh.",
        "resource": {
          "title": "Zephyr: State Machine Framework",
          "url": "https://docs.zephyrproject.org/latest/services/smf/index.html",
          "why": "Read state actions and transitions; apply a bounded recovery policy in your simulated sensor state machine."
        }
      },
      {
        "concept": "Blocking work can delay fault detection and periodic sampling. Measure the runtime or simulate timing, then label the environment and its limitations.",
        "steps": [
          "Use a host clock or board clock to capture cycle timings over 100 fixture samples, and record median and maximum in microseconds.",
          "Choose illustrative budgets for sample latency and queue length; inject one oversize queue or slow read and capture the safe behavior.",
          "Write a reproducible build/run command and state what changes if measured on target hardware instead of a host."
        ],
        "check": "Report includes source of clock, units, sample size, budget comparison and a demonstrated safe stop/invalid output.",
        "resource": {
          "title": "Arduino: Blink Without Delay",
          "url": "https://github.com/arduino/arduino-examples/blob/main/examples/02.Digital/BlinkWithoutDelay/BlinkWithoutDelay.ino",
          "why": "Read the non-blocking Blink example and compare it to scheduled sampling; justify failure signals and units."
        }
      }
    ],
    "interviewRubrics": [
      "Strong answer picks a monotonic timebase, fixed deadlines and explicit overrun policy; explains how to measure jitter under load.",
      "Strong answer separates driver, cabling/simulated input and state logic, collects reproducible traces, and proves safe fallback before reopening the normal path."
    ],
    "fieldNote": "Use simulated fixtures until you can explain the behavior independently of hardware. Label estimates and host measurements honestly."
  }
};
