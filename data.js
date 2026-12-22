/* Technical Track prototype: independently explorable sample curricula. */
window.TRACKS = [
  {
    "id": "backend",
    "name": "Product & Backend Engineering",
    "short": "Product & Backend",
    "tagline": "Build and own product features from request to database to production.",
    "description": "Explore Backend Engineer, Product Engineer and Full-Stack Engineer roles.",
    "fit": [
      "Do you enjoy turning a fuzzy product need into a small, testable change?",
      "Would you trace a slow endpoint to a database query before guessing at a fix?"
    ],
    "scenario": "Illustrative case: a team needs a waitlist for its app. Design the request flow, model the state and decide how to report duplicate entries.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Map a browser request",
            "task": "Draw client, route, handler, validation and database boundaries; explain two HTTP responses.",
            "proof": "Request-flow diagram and status-code table."
          },
          {
            "title": "Query a relational model",
            "task": "Build a small PostgreSQL schema and submit four JOIN or aggregation queries.",
            "proof": "SQL script and expected result rows."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Ship a CRUD feature",
            "task": "Implement validation, pagination and three integration tests; document the API.",
            "proof": "API contract and passing test output."
          },
          {
            "title": "Make one operation atomic",
            "task": "Use a database constraint and transaction; test under concurrent writes.",
            "proof": "Concurrency test with a unique winning write."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Find the bottleneck",
            "task": "Capture a query plan then compare the same metric before and after an index on seeded data.",
            "proof": "Query plans plus measured timings."
          },
          {
            "title": "Prepare the release",
            "task": "Package the app, add CI and health checks, and document migration and rollback.",
            "proof": "CI output and a reproducible rollback checklist."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Team issue tracker",
        "brief": "A minimal board, searchable issues and two access roles.",
        "acceptance": "Reproducible seed, CRUD tests, API contract and demo."
      },
      {
        "name": "Inventory reservation API",
        "brief": "Reserve or release fictional stock safely for two concurrent customers.",
        "acceptance": "One winner for the last unit; expiry and repeated requests are tested."
      }
    ],
    "resources": [
      {
        "title": "MDN Learn Web Development",
        "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development"
      },
      {
        "title": "PostgreSQL Tutorial",
        "url": "https://www.postgresql.org/docs/current/tutorial.html"
      },
      {
        "title": "FastAPI Tutorial",
        "url": "https://fastapi.tiangolo.com/tutorial/"
      }
    ],
    "interview": [
      "When would you add an index versus redesign a query?",
      "How do you handle conflicting writes or duplicate requests?"
    ],
    "apply": "Locate two junior backend or product roles and map two stated requirements to actual artifacts.",
    "referenceCase": {
      "title": "GitHub: Upgrading GitHub.com to MySQL 8.0",
      "url": "https://github.blog/engineering/upgrading-github-com-to-mysql-8-0/",
      "brief": "GitHub Engineering documents an upgrade of its production MySQL databases.",
      "question": "What compatibility test and rollback criteria would you require before the first rollout?"
    }
  },
  {
    "id": "fde",
    "name": "Forward-Deployed Engineering",
    "short": "Forward-Deployed",
    "tagline": "Deliver customer-facing integrations and make deployments repeatable.",
    "description": "Explore Forward-Deployed Engineer, technical Solutions Engineer and Integration Engineer roles.",
    "fit": [
      "Do you like turning customer conversations into acceptance criteria?",
      "Would you troubleshoot an integration and write the handoff docs?"
    ],
    "scenario": "Illustrative case: a mock customer’s CRM has a different data model than your product. Propose a field mapping, stage a trial import, and agree on how to reject bad records.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Write a discovery brief",
            "task": "Create a requirements recap, sample inputs and explicit acceptance criteria.",
            "proof": "Brief with open questions, example data and testable outcomes."
          },
          {
            "title": "Contract an integration",
            "task": "Document inputs, error shapes and versions in OpenAPI; show sample requests.",
            "proof": "API schema and request/response fixtures."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Normalize incoming events",
            "task": "Transform synthetic payloads, validate required fields and write contract tests.",
            "proof": "Contract suite and rejected-record fixture."
          },
          {
            "title": "Handle duplicates and retries",
            "task": "Persist a deduplication key, set retry caps and record rejection reasons.",
            "proof": "Tests for duplicate events and eventual retries."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Run a controlled rollout",
            "task": "Define staged acceptance, migration checks and rollback conditions.",
            "proof": "Rollout checklist and reproducible rollback exercise."
          },
          {
            "title": "Debug an integration failure",
            "task": "Trace a simulated error end to end and turn the result into a customer runbook.",
            "proof": "Trace, resolution summary and support runbook."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Partner webhook connector",
        "brief": "Connect a simulated partner to a fictional inventory app with retries and a replay log.",
        "acceptance": "The contract suite passes, duplicates are harmless, failed records are reviewable."
      },
      {
        "name": "Customer onboarding sandbox",
        "brief": "Configure two simulated customers and produce repeatable onboarding from a CSV.",
        "acceptance": "Sandbox fixtures isolate customer data; the setup checklist works from scratch."
      }
    ],
    "resources": [
      {
        "title": "OpenAPI Specification",
        "url": "https://spec.openapis.org/oas/latest.html"
      },
      {
        "title": "Stripe Webhooks",
        "url": "https://docs.stripe.com/webhooks"
      },
      {
        "title": "OpenTelemetry Getting Started",
        "url": "https://opentelemetry.io/docs/getting-started/"
      }
    ],
    "interview": [
      "What do you do when stakeholder requirements conflict?",
      "How would you debug a webhook intermittently arriving twice?"
    ],
    "apply": "Find integration or solutions roles that mention customer deployments; use one discovery artifact and one tested integration as evidence.",
    "referenceCase": {
      "title": "Stripe: Webhook delivery",
      "url": "https://docs.stripe.com/webhooks",
      "brief": "Stripe documents webhook retries, duplicate detection, and event ordering considerations for integrations.",
      "question": "Why should a handler not assume that events arrive once or in order?"
    }
  },
  {
    "id": "ai",
    "name": "Applied AI & ML Engineering",
    "short": "Applied AI & ML",
    "tagline": "Build AI features, measure their behavior, and ship reliable fallbacks.",
    "description": "Explore Applied AI Engineer, Machine Learning Engineer and AI Product Engineer roles.",
    "fit": [
      "Do you enjoy finding where a model wins or fails rather than just running a demo?",
      "Would you build a simpler baseline before choosing a larger model?"
    ],
    "scenario": "Illustrative case: a support team needs a queue triage assistant. Compare a rules baseline and model on a held-out set, then design safe abstention.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Define the baseline",
            "task": "Build a simple classifier or heuristic and report the split, metric and class imbalance.",
            "proof": "Baseline report with a held-out split and a metric."
          },
          {
            "title": "Inspect errors",
            "task": "Review 20 held-out cases; name failure slices and one plausible cause per slice.",
            "proof": "Labeled error-slice and failure-mode table."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Wrap a model in a service",
            "task": "Add a schema, timeouts, structured logging, and a test for unavailable inference.",
            "proof": "Endpoint contract and failure-path test."
          },
          {
            "title": "Evaluate an assisted workflow",
            "task": "Compare assisted output to baseline using a fixed labeled set and a clear rubric.",
            "proof": "Held-out comparison with quality and latency."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Stress-test edge cases",
            "task": "Add ambiguous and out-of-scope examples; quantify abstention and per-slice behavior.",
            "proof": "Slice-wise error and abstention report."
          },
          {
            "title": "Plan a monitored release",
            "task": "Define latency, cost and quality budgets; document fallback and rollback triggers.",
            "proof": "Release decision matrix with explicit thresholds."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Support triage assistant",
        "brief": "Route synthetic support requests to queues and defer uncertain predictions.",
        "acceptance": "Held-out error table, baseline comparison and human-review path."
      },
      {
        "name": "Citation-first document finder",
        "brief": "Retrieve public documents and answer only when displayed evidence supports it.",
        "acceptance": "Gold test set, citation check, abstention behavior and measured latency."
      }
    ],
    "resources": [
      {
        "title": "Scikit-learn Getting Started",
        "url": "https://scikit-learn.org/stable/getting_started.html"
      },
      {
        "title": "PyTorch Learn the Basics",
        "url": "https://docs.pytorch.org/tutorials/beginner/basics/intro.html"
      },
      {
        "title": "FastAPI Tutorial",
        "url": "https://fastapi.tiangolo.com/tutorial/"
      }
    ],
    "interview": [
      "How do you avoid train/test leakage?",
      "How would you choose between retrieval, fine-tuning and a rules baseline?"
    ],
    "apply": "Select one applied AI role and package a model quality artifact with an example of service reliability.",
    "referenceCase": {
      "title": "Spotify: Separate stacks for personalization and experimentation",
      "url": "https://engineering.atspotify.com/2026/1/why-we-use-separate-tech-stacks-for-personalization-and-experimentation",
      "brief": "Spotify describes using its ML stack to build personalization and a separate experimentation stack to evaluate it.",
      "question": "What would you compare a new personalization system against?"
    }
  },
  {
    "id": "data",
    "name": "Data Engineering",
    "short": "Data Engineering",
    "tagline": "Turn raw events into trustworthy, documented, replayable datasets.",
    "description": "Explore Data Engineer, Analytics Engineer and Data Platform Engineer roles.",
    "fit": [
      "Do you enjoy understanding why two reports disagree?",
      "Would you make a backfill repeatable before adding more transformations?"
    ],
    "scenario": "Illustrative case: daily orders arrive as files, some late and some duplicated. Publish a clean dataset with a policy for freshness and corrections.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Model events",
            "task": "Ingest synthetic CSVs, document field types and define one row’s grain.",
            "proof": "Sample schema, source notes and data-grain definition."
          },
          {
            "title": "Validate SQL transforms",
            "task": "Create a fact table and tests for key uniqueness and referential integrity.",
            "proof": "SQL transform and query-based validation tests."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Build an incremental pipeline",
            "task": "Re-run the same partition without duplicates and demonstrate a backfill.",
            "proof": "Rerun and backfill logs with matching row counts."
          },
          {
            "title": "Orchestrate dependencies",
            "task": "Create a small workflow with retry policy, fixtures and clear failure logging.",
            "proof": "Dependency graph and retry behavior captured in a test."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Handle a schema change",
            "task": "Quarantine invalid rows and test compatibility for existing consumers.",
            "proof": "Passing schema-change test and malformed-row fixture."
          },
          {
            "title": "Publish quality signals",
            "task": "Track freshness, row counts and rejected records; write a repair runbook.",
            "proof": "Quality table and actionable failure runbook."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Retail events pipeline",
        "brief": "Warehouse synthetic retail events and deliver documented daily metrics.",
        "acceptance": "Backfill test, duplicate handling, lineage and freshness check."
      },
      {
        "name": "Public-data quality monitor",
        "brief": "Import a public dataset and surface delayed or malformed input.",
        "acceptance": "Reproducible snapshots, checks and an actionable quality report."
      }
    ],
    "resources": [
      {
        "title": "PostgreSQL Tutorial",
        "url": "https://www.postgresql.org/docs/current/tutorial.html"
      },
      {
        "title": "DuckDB SQL Introduction",
        "url": "https://duckdb.org/docs/current/sql/introduction"
      },
      {
        "title": "Apache Airflow Tutorial",
        "url": "https://airflow.apache.org/docs/apache-airflow/stable/tutorial/fundamentals.html"
      }
    ],
    "interview": [
      "How do you handle late events in an incremental job?",
      "What is the difference between event time and processing time?"
    ],
    "apply": "Compare junior data and analytics roles by SQL, orchestration and quality requirements; select a proven quality artifact for each application.",
    "referenceCase": {
      "title": "Airbnb: Apache Airflow",
      "url": "https://airbnb.tech/opensource/airflow/",
      "brief": "Airbnb’s open-source project page describes using Airflow to express workflows as dependency graphs.",
      "question": "How would you make an Airflow task safe to retry without double-counting rows?"
    }
  },
  {
    "id": "platform",
    "name": "Platform, Infrastructure & Reliability",
    "short": "Platform & Reliability",
    "tagline": "Make deployments repeatable and production failures diagnosable.",
    "description": "Explore Platform Engineer, DevOps Engineer and Site Reliability Engineer roles.",
    "fit": [
      "Do you enjoy improving the release process for other engineers?",
      "Would you measure a service’s reliability before choosing which alerts to add?"
    ],
    "scenario": "Illustrative case: a new release raises error rates only for part of its traffic. Find the signal, roll back safely and write a runbook. Netflix’s Kayenta case shows a documented approach to measuring canaries.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Package the service",
            "task": "Write a container definition and health endpoint for a toy service.",
            "proof": "A clean checkout builds and starts with one documented command."
          },
          {
            "title": "Set up continuous integration",
            "task": "Run lint, tests and build on every change.",
            "proof": "CI captures both a passing change and a deliberate test failure."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Instrument service health",
            "task": "Export request count, latency and error metrics; write one SLI and SLO.",
            "proof": "Dashboard distinguishes normal traffic and a simulated local failure."
          },
          {
            "title": "Deploy and recover",
            "task": "Deploy two versions to a local environment and practice a rollback.",
            "proof": "Timestamped verification records version and health before and after rollback."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Run a staged release",
            "task": "Compare a synthetic canary to a control; define rollback thresholds before rollout.",
            "proof": "Staged release passes a good build and rejects a deliberately slow one."
          },
          {
            "title": "Write an incident review",
            "task": "Run a local failure drill and capture decisions, impact and improvements.",
            "proof": "Blameless review links a runbook and a verified preventative change."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "One-command service platform",
        "brief": "A local release pipeline, health checks and rollback for a sample service.",
        "acceptance": "A clean build and deployment works; a faulty release is reversible and measured."
      },
      {
        "name": "Reliability drill kit",
        "brief": "A toy service, dashboard, alert and safe simulator for slow requests.",
        "acceptance": "A documented drill demonstrates alert, triage, recovery and updated runbook."
      }
    ],
    "resources": [
      {
        "title": "Kubernetes Basics",
        "url": "https://kubernetes.io/docs/tutorials/kubernetes-basics/"
      },
      {
        "title": "Prometheus First Steps",
        "url": "https://prometheus.io/docs/introduction/first_steps/"
      },
      {
        "title": "GitHub Actions Quickstart",
        "url": "https://docs.github.com/en/actions/get-started/quickstart"
      }
    ],
    "interview": [
      "What is a useful SLO for a user-facing API, and what should page someone?",
      "A release passes CI but causes high latency. How do you detect and roll it back?"
    ],
    "apply": "Choose a junior platform or DevOps role and pair a tested deployment with an observable incident drill.",
    "referenceCase": {
      "title": "Netflix: Automated canary analysis with Kayenta",
      "url": "https://netflixtechblog.com/automated-canary-analysis-at-netflix-with-kayenta-3260bc7acc69",
      "brief": "Netflix Engineering describes using automated analysis to compare a canary deployment and a baseline.",
      "question": "Which signals would tell a risky build apart from normal variation?"
    }
  },
  {
    "id": "security",
    "name": "Security Engineering",
    "short": "Security Engineering",
    "tagline": "Design and verify protective controls for systems you own or are authorized to review.",
    "description": "Explore Application Security Engineer, Product Security Engineer and Cloud Security Engineer roles.",
    "fit": [
      "Do you ask what each actor is allowed to do before choosing controls?",
      "Would you rather verify fixes and document residual risks than just count findings?"
    ],
    "scenario": "Illustrative case: design a private document portal. Define who may read a document, what should be logged and how permissions are verified. Use your own sample app and synthetic data.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Draw trust boundaries",
            "task": "Map assets, actors and data flows for a sample document portal.",
            "proof": "One-page model pairs three risks with prioritized controls."
          },
          {
            "title": "Specify access rules",
            "task": "Create a role-to-permission matrix and least-privilege defaults.",
            "proof": "Unit tests confirm allowed access and reject wrong-role operations."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Harden change delivery",
            "task": "Limit CI permissions, use approved dependencies and document secret handling.",
            "proof": "Checklist links configuration and shows a pipeline requiring no live credentials."
          },
          {
            "title": "Verify controls in CI",
            "task": "Select relevant ASVS controls and automate checks of your own sample app.",
            "proof": "Evidence table links requirement, test and expected outcome."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Plan audit and response",
            "task": "Design structured audit logs and rehearse triage with synthetic events.",
            "proof": "Decision log shows detection, escalation and data minimization."
          },
          {
            "title": "Review residual risk",
            "task": "Document tradeoffs and assign verification and follow-up owners for your sample app.",
            "proof": "Report separates mitigated, accepted and outstanding risks."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Secure sample document portal",
        "brief": "Use established frameworks for permissions and validation, and keep redacted audit records.",
        "acceptance": "Role-matrix verification passes; threat model and reproducible tests are included."
      },
      {
        "name": "Defensive CI verification pack",
        "brief": "Review the pipeline of your own sample repository and strengthen its settings.",
        "acceptance": "Evidence ties least privilege, dependency hygiene and release controls to tests."
      }
    ],
    "resources": [
      {
        "title": "OWASP Threat Modeling Cheat Sheet",
        "url": "https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html"
      },
      {
        "title": "OWASP Application Security Verification Standard",
        "url": "https://asvs.owasp.org/"
      },
      {
        "title": "GitHub Actions Secure Use Reference",
        "url": "https://docs.github.com/en/actions/reference/security/secure-use"
      }
    ],
    "interview": [
      "How would you enforce and test tenant boundaries?",
      "How do you prioritize mitigation given impact, likelihood and business constraints?"
    ],
    "apply": "Find a defensive product security or AppSec role; select a verified control and a threat model as evidence.",
    "referenceCase": {
      "title": "GitHub: Phased 2FA rollout",
      "url": "https://github.blog/news-insights/product-news/raising-the-bar-for-software-security-github-2fa-begins-march-13/",
      "brief": "GitHub describes gradually rolling out a two-factor authentication requirement for code contributors.",
      "question": "How would you verify adoption while handling legitimate account recovery?"
    }
  },
  {
    "id": "embedded",
    "name": "Embedded Systems & Robotics",
    "short": "Embedded & Robotics",
    "tagline": "Make software behave predictably on sensors, controllers and safe simulated robots.",
    "description": "Explore Firmware Engineer, Embedded Software Engineer and Robotics Software Engineer roles.",
    "fit": [
      "Do you enjoy diagnosing why software and hardware disagree?",
      "Would you record timing and fault measurements before tuning a controller?"
    ],
    "scenario": "Illustrative case: an environmental monitor occasionally loses its sensor. Keep sampling safe, surface the fault and prove recovery. A simulator is acceptable; no hardware purchase is required.",
    "levels": [
      {
        "name": "Foundations",
        "checkpoints": [
          {
            "title": "Read a sensor stream",
            "task": "Read timestamped synthetic sensor signals in C or C++; report values over a console.",
            "proof": "Tests cover a normal sample, an outlier and missing input."
          },
          {
            "title": "Design a finite-state controller",
            "task": "Model start, sample, pause and fault states without busy-waiting.",
            "proof": "Transition table identifies valid inputs and safe output state."
          }
        ]
      },
      {
        "name": "Applied",
        "checkpoints": [
          {
            "title": "Validate timing constraints",
            "task": "Use a simulator or microcontroller to schedule periodic sampling and log jitter.",
            "proof": "Trace shows expected cadence and what happens on a late read."
          },
          {
            "title": "Publish and consume telemetry",
            "task": "Split telemetry producer and consumer; document units and message format.",
            "proof": "Consumer rejects invalid data and records dropped or out-of-order messages."
          }
        ]
      },
      {
        "name": "Advanced",
        "checkpoints": [
          {
            "title": "Add fault recovery",
            "task": "Simulate disconnect and intermittent readings; implement bounded safe recovery.",
            "proof": "Test matrix covers startup, failure, reconnection and persistent failure."
          },
          {
            "title": "Measure performance and safety",
            "task": "Record memory and timing budgets; document safe stop conditions.",
            "proof": "Reproducible run includes measured timing and a tradeoff you can explain."
          }
        ]
      }
    ],
    "projects": [
      {
        "name": "Environmental monitor",
        "brief": "Firmware or software-in-the-loop simulator with periodic sampling, alert and diagnostics.",
        "acceptance": "Safe fallback on dropout, serial logs and automated transition tests."
      },
      {
        "name": "Simulated indoor delivery robot",
        "brief": "Model benign waypoint movement and a stop-on-obstacle state in a simulator.",
        "acceptance": "Simulation logs demonstrate a normal route, invalid telemetry and safe stop."
      }
    ],
    "resources": [
      {
        "title": "Arduino Documentation",
        "url": "https://docs.arduino.cc/"
      },
      {
        "title": "Zephyr Application Development",
        "url": "https://docs.zephyrproject.org/latest/develop/application/"
      },
      {
        "title": "ROS 2 First Steps (official source)",
        "url": "https://github.com/ros2/ros2_documentation/blob/rolling/source/First-Steps.rst"
      }
    ],
    "interview": [
      "How do you eliminate a busy loop yet preserve predictable sampling?",
      "How do you debug a sporadic sensor failure and prove the system stays safe when it happens?"
    ],
    "apply": "Choose a junior firmware or robotics role; attach a simulator demo and measured timing or fault report.",
    "referenceCase": {
      "title": "Arduino: Remote indoor air quality monitoring",
      "url": "https://blog.arduino.cc/2022/05/26/remote-indoor-air-quality-monitoring-with-the-arduino-nicla-sense-me-and-nano-33-iot/",
      "brief": "Arduino documents a project that measures indoor air quality with environmental sensors and sends readings for remote monitoring.",
      "question": "What should the system show if a sensor produces stale data or goes offline?"
    }
  }
];
