/* Fieldwork Technical Track V4: local-only rehearsals and human review criteria. */
(() => {
  "use strict";
  const paths = {
  "backend": {
    "name": "Claim a support ticket once",
    "brief": "A fictional support queue has one unassigned ticket, T-17. Two simulated agents claim it concurrently, and the winner may retry after a lost response. Keep the assignment correct using a local database.",
    "deliverable": "A runnable claim handler, seeded test database, and a short concurrency trace with request IDs, responses, and final owner.",
    "criteria": [
      "Start both claims against the same unassigned T-17. Exactly one returns success; the other returns a documented conflict and never changes the winning owner.",
      "Replay the winning request with its original request ID. The handler returns the same winning assignment without adding a second assignment record.",
      "Reset the seed, run the test again, and show exactly one final owner with one committed assignment record. A fresh checkout can reproduce both runs."
    ],
    "review": [
      "Which database invariant protects the ticket if you run two API instances?",
      "What would the losing agent see in a real UI, and how would you keep that response actionable?"
    ],
    "reference": {
      "title": "PostgreSQL: Transactions",
      "url": "https://www.postgresql.org/docs/current/tutorial-transactions.html"
    }
  },
  "fde": {
    "name": "Turn two partner files into one reliable import",
    "brief": "A fictional partner pilot delivers two CSV formats: A uses partner_id,currency,amount_minor; B uses id,total_cents,currency. Fixture A contains (T1,usd,1050) twice and a row T2 with 400 as its amount and no currency; fixture B contains (T3,875,USD). Use local synthetic fixtures only.",
    "deliverable": "A field mapping, both CSV fixtures, a local importer, and a short handoff covering dry run, rejected rows and replay.",
    "criteria": [
      "Map A and B to the same contract. The dry run identifies canonical T1=1050 USD and T3=875 USD, one repeat of T1, and rejected T2 with a missing-currency reason.",
      "Run the importer against a local sink twice. The final sink contains exactly T1 and T3 once each, and the input fixture files remain unchanged.",
      "From a clean directory, a reviewer can run the documented command, see the rejection report, and identify the stated stop/rollback rule without opening the implementation."
    ],
    "review": [
      "Which assumptions would you ask the partner to confirm before enabling writes?",
      "What should get corrected at the source, and what is safe to normalize in the connector?"
    ],
    "reference": {
      "title": "JSON Schema: Creating your first schema",
      "url": "https://json-schema.org/learn/getting-started-step-by-step"
    }
  },
  "ai": {
    "name": "Decide when a release-note classifier should defer",
    "brief": "Create synthetic release notes for three labels: bug fix, feature and maintenance. Build a keyword baseline and a small classifier. Keep 12 cases untouched for final evaluation: eight clear notes with labels and four mixed or underspecified notes marked for review.",
    "deliverable": "A labeled fixture, train/test ID listing, repeatable evaluation command, and a comparison card showing what goes to human review.",
    "criteria": [
      "The held-out set has eight clear notes and four review cases. No duplicated or paraphrased note group appears on both sides; prerecord the cutoff or referral rule.",
      "The same 12 IDs enter both predictors. For each approach, record answered and referred counts, correctness among answered clear labels with its denominator, and how many review cases were answered.",
      "Include one trace showing the candidate can refer an input instead of asserting a label; select either baseline or candidate with an explicit quality/coverage tradeoff. No minimum accuracy claim is required."
    ],
    "review": [
      "If more items are referred, what has improved and what extra work has shifted to a person?",
      "Which failure would make you choose the simpler baseline even if its headline metric was worse?"
    ],
    "reference": {
      "title": "scikit-learn: Common pitfalls",
      "url": "https://scikit-learn.org/stable/common_pitfalls.html"
    }
  },
  "data": {
    "name": "Repair yesterday without changing today",
    "brief": "A fictional shipment dataset reports daily unique shipment counts. Seed event IDs A1 and A2 for day 1 (deliver A1 twice), and B1 for day 2. After the first publish, A3 arrives late for day 1. Replay with event-time partitions in a local SQL engine.",
    "deliverable": "Seed and late-arrival fixtures, runnable partition job, sorted before/after output, and a one-paragraph repair runbook.",
    "criteria": [
      "First publish produces day 1 = 2 and day 2 = 1. Counts ignore the duplicate delivery, while the raw fixtures retain it for audit.",
      "Backfilling day 1 after A3 arrives yields day 1 = 3 and day 2 = 1. Show that the unchanged day 2 rows are identical in sorted output.",
      "Re-running the same repaired day 1 input prints the same sorted result and a clean duplicate-key check. The runbook specifies how to choose the day and verify success."
    ],
    "review": [
      "Which timestamp determines report membership, and which timestamp helps you decide when to repair it?",
      "What would change if a late event corrected an existing shipment rather than introducing a new one?"
    ],
    "reference": {
      "title": "DuckDB: SQL Introduction",
      "url": "https://duckdb.org/docs/2.0/sql/introduction"
    }
  },
  "platform": {
    "name": "Make the release gate reject a slow canary",
    "brief": "Use deterministic local fixtures. Compare 20 synthetic observations of v1 (all 100 ms) with v2-healthy (all 110 ms) and v2-slow (18 at 110 ms, two at 200 ms). Predeclare the gate: reject if candidate p95 exceeds 1.5× control p95.",
    "deliverable": "The three fixture sets, a reproducible gate command or test, result table, and a short rollback-and-confirm note.",
    "criteria": [
      "Use nearest-rank p95 on each sorted group of 20. The gate prints control 100 ms, healthy 110 ms, and slow 200 ms, with the same rule for both trials.",
      "Healthy candidate passes and slow candidate fails the predeclared threshold. The failed decision cannot advance the simulated active version.",
      "For the failed path, verify v1 is still active or was restored and its health check matches the known-good fixture. Label all measurements as simulated."
    ],
    "review": [
      "Why might a production operator need error rates and sample sizes alongside p95?",
      "What observation tells you the service actually recovered, not just that a rollout command succeeded?"
    ],
    "reference": {
      "title": "Prometheus: Instrumentation",
      "url": "https://prometheus.io/docs/practices/instrumentation/"
    }
  },
  "security": {
    "name": "Verify access to one shared draft",
    "brief": "Design authorization for a toy document app you own. An owner may read and edit their own draft; a specifically granted reader may read, not edit; unassigned actors must be denied. Use fictional actor and document IDs, no external systems or real credentials.",
    "deliverable": "A concise access matrix, table-driven verification tests, and a redacted sample audit entry showing one denial.",
    "criteria": [
      "Tests demonstrate five decisions on generated records: owner reads and edits, named reader reads and cannot edit, unrelated actor is denied reading.",
      "Remove the named reader grant and repeat the read through the same policy entry point. The request is denied without changing the owner’s access.",
      "A sample denial record includes time, synthetic actor ID, synthetic document ID, action, and outcome, but no document body or test token."
    ],
    "review": [
      "Which part of the decision depends on the record itself and not just the user’s role?",
      "What information is enough for an authorized reviewer to investigate a denial without storing draft contents?"
    ],
    "reference": {
      "title": "OWASP: Authorization Cheat Sheet",
      "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"
    }
  },
  "embedded": {
    "name": "Detect stale sensor data and recover predictably",
    "brief": "Build a small host-side monitor with a virtual monotonic clock. Start with a valid sample at t=0. Mark the output stale once its age reaches 300 ms; recover only after two consecutive valid samples. Use simulated readings, no equipment or actuators.",
    "deliverable": "A deterministic state machine, timestamp fixture, console trace, and a note on virtual versus hardware timing.",
    "criteria": [
      "Starting with a valid sample at t=0, report fresh at t=299 and stale at exactly t=300. During stale state, withhold the cached measurement as a fresh result.",
      "After stale state, feed valid at 310, invalid at 320, valid at 330, valid at 340 ms. The 320 event resets the recovery counter; state is stale after 330 and fresh only after 340.",
      "A clean host-side run reproduces all transitions with a trace of time, event, state, and output validity. Label virtual times and do not claim measured board latency."
    ],
    "review": [
      "How would using a wall clock instead of a monotonic clock affect the age calculation?",
      "Why might two valid samples be worth a delay before displaying fresh data again?"
    ],
    "reference": {
      "title": "Zephyr: State Machine Framework",
      "url": "https://docs.zephyrproject.org/latest/services/smf/index.html"
    }
  }
};
  for (const task of Object.values(paths)) {
    Object.freeze(task.criteria);
    Object.freeze(task.review);
    Object.freeze(task.reference);
    Object.freeze(task);
  }
  window.FieldChallenges = Object.freeze({ paths: Object.freeze(paths) });
})();
