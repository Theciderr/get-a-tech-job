/* Original multi-session Embedded fluency sprints using verified official readings and local deterministic fixture contracts. */
(function(w){"use strict";const bank=w.FieldFluency||(w.FieldFluency={});bank.embedded=[
 {
  "key": "flu-01",
  "gateId": "embedded-g1",
  "title": "Deliver a first parser with observable failure boundaries",
  "minutes": 340,
  "readMinutes": 75,
  "buildMinutes": 265,
  "range": [
   290,
   430
  ],
  "source": {
   "title": "LearnCpp: Chapter 2 summary and quiz",
   "url": "https://www.learncpp.com/cpp-tutorial/chapter-2-summary-and-quiz/"
  },
  "sections": [
   "2.x — Chapter 2 summary and quiz",
   "Quiz time — Questions #1 and #2"
  ],
  "support": [
   {
    "title": "LearnCpp 9.1: Introduction to testing your code — complete selected lesson",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-testing-your-code/"
   },
   {
    "title": "LearnCpp 9.4: Detecting and handling errors — Handling errors in functions",
    "url": "https://www.learncpp.com/cpp-tutorial/detecting-and-handling-errors/"
   },
   {
    "title": "C++ Core Guidelines: avoid bounds errors",
    "url": "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#slcon3-avoid-bounds-errors"
   }
  ],
  "steps": [
   "Session 1 (75 min, reading and source practice): Complete the Chapter 2 summary and solve the two official exercises before consulting the published solutions. Complete LearnCpp 9.1, including its Quiz time question, and relate test inputs to your expected outputs; use Handling errors in functions from 9.4 as a short supporting section. Keep your own practice notes, not copied solutions, and note where ownership of a parsed value begins.",
   "Session 2 (60 min, contract and first path): Work only in learner-labs/embedded/fluency and your own scratch copy. Read its README contract. Use a local C++17 compiler or Python 3 stdlib as stated; no board, customer data, real sensor, network or paid account. A Git/local snapshot is optional; record version and exact commands without publishing. From blank implement a separate decode executable with a small row splitter and a pure classifier. Write which side owns each success/error. Read decoder-normal.csv. Sketch its five intended decisions before you run or reread expected outputs. Verify valid zero, timeout with NA and the exact lower and upper temperature limits.",
   "Session 3 (65 min, explicit failures): Before adding all rejects, run decoder-invalid.csv and save the red output. Implement shape, sequence, source label, kind and value rejection in that order. Add a valid row after a bad row to check that diagnostics continue without mutating the input. Run python3 verify_sprints.py 1 -- ./decode, or its documented Windows equivalent. Inspect the unknown label and digit-with-suffix rows without exposing real metadata.",
   "Session 4 (55 min, independently reasoned change request): Add a separate sensor-north experiment only in a scratch branch/version: write a decision note explaining whether the extension should be a configured set or a new schema version. Author a CSV fixture with both a valid new label and an older malformed payload, predict its output and test. Keep the old two-sensor contract verifiable and restore it before running the public checker.",
   "Session 5 (45 min, robustness and clean reproduction): Add one new failure test that is different from every supplied case (for example overlong or duplicate-like textual identifiers without inferring identity). Confirm why the decoder is not an event-deduplication system. Run from a freshly compiled binary with only the documented flags; preserve before/after diagnostics and identify the most useful remaining limitation.",
   "Session 6 (40 min, peer-style handoff): Write a one-page operator handover with reproducible valid and invalid runs, contract order, CLI exit semantics, and what the tool doesn't verify. Prepare a two-minute interview explanation: give a result you actually observed, the rule that produced it, your trade-off between strict admission and recovery, and one change you would not release without new evidence."
  ],
  "artifact": "Your decoder source, both primary outcome transcripts, an original changed-contract fixture/diff, and a short sanitized runbook. Record your compiler and explicitly label synthetic evidence.",
  "checkpoint": "From an unseen three-row local fixture, identify one syntactic versus one domain reject in the correct order, run the executable, and walk a reviewer through the exact line and state that confirmed your prediction.",
  "entryProof": "Can build one C++17 console program from blank, use a function to separate validation from outcomes, explain array bounds and run the partial-row rejection test without relying on copied code.",
  "moduleId": "embedded-g1-m2",
  "acceptance": [
   "Both supplied decode fixtures parse from a clean process and match the advertised transcript.",
   "At least one original rejected and one resumed valid row are shown; a malformed row does not fabricate an observation.",
   "A change experiment tests the new and old label policies side by side, with an explicit release decision.",
   "A repeatable command and a truthful limit are documented; no physical or production verification claimed."
  ]
 },
 {
  "key": "flu-02",
  "gateId": "embedded-g2",
  "title": "Rehearse time-based recovery with two clock policies",
  "minutes": 380,
  "readMinutes": 80,
  "buildMinutes": 300,
  "range": [
   315,
   480
  ],
  "source": {
   "title": "Zephyr Project: Kernel Timing",
   "url": "https://docs.zephyrproject.org/latest/kernel/services/timing/clocks.html"
  },
  "sections": [
   "Time Units",
   "Conversion",
   "Uptime",
   "Timeouts"
  ],
  "support": [
   {
    "title": "Zephyr: Time Utilities — Overview and Representation Transformation",
    "url": "https://docs.zephyrproject.org/latest/kernel/timeutil.html"
   },
   {
    "title": "Zephyr native simulator — Important limitations and unsupported features; How to use it / Debugging",
    "url": "https://docs.zephyrproject.org/latest/boards/native/native_sim/doc/index.html"
   },
   {
    "title": "Zephyr Test Framework — Quick start - Unit testing",
    "url": "https://docs.zephyrproject.org/latest/develop/test/ztest.html"
   }
  ],
  "steps": [
   "Session 1 (80 min, source and paper model): Study the complete selected sections for time units, conversion, uptime and timeouts. Read the native_sim limits and the whole selected Debugging block, then use the Zephyr unit-test examples to label logic proof versus device-level measurements. No Zephyr toolchain required. Write three explicitly fake clock traces and calculate 999/1000/2499/2500 ms cases before looking at public transcripts.",
   "Session 2 (55 min, interfaces): Work only in learner-labs/embedded/fluency and your own scratch copy. Read its README contract. Use a local C++17 compiler or Python 3 stdlib as stated; no board, customer data, real sensor, network or paid account. A Git/local snapshot is optional; record version and exact commands without publishing. Write your own freshness executable with a plain, replaceable time input and a small state object. Parse a text event into data before applying it. Sketch separate fields for current event clock, last admitted sample, fault active and diagnostic quality. Define behavior for an invalid event and for duplicate timestamps in the same process.",
   "Session 3 (70 min, baseline/recovery checks): Use age-ordered.txt with 2500. Run your logic through initial missing, exact-edge expiry, timeout withholding the current display, and restoration by valid zero. Print the expected columns in README, not a fabricated success line. Capture output before fixing one observed mismatch and rerun the same input. No real sleep or wall clock in the tests.",
   "Session 4 (65 min, policy change request): The fictional display operator asks for strict expiry at 1000 ms. Run the same fixture and same executable with only that argument changed; compare exact row IDs and justify why t1099 vs t1100 diverge. Use the test command python3 verify_sprints.py 2 -- ./freshness; keep both transcripts and articulate what remains unchanged.",
   "Session 5 (55 min, original regression): Use age-errors.txt to cover reversed arrival order and invalid values without moving the clock. Add a separate original sequence with a later negative temperature, an intervening fault and a same-time valid recovery. Predict it, run it, and record the exact assertion, including why no subtraction of a backwards time was attempted.",
   "Session 6 (55 min, operational handoff): Draft a short change note explaining the configurable boundary, a reproducible rollback to 2500, and one result that would require physical instrumentation before making a timing claim. Re-explain one unexpected line in an interview as input → rule → visible outcome → unverified assumption."
  ],
  "artifact": "A clock-injected simulator, three passing transcripts, an independently written chronology/fault fixture, and a rollback note comparing the 1000 ms and 2500 ms policies.",
  "checkpoint": "Given unseen timestamps including a fault, equality boundary and recovery, predict both policy outputs and then demonstrate that the only intended differences come from the configured threshold or explicit fault handling.",
  "entryProof": "Can distinguish last valid sample, current time and simulated budget; can compute exact age and explain why a valid zero does not mean a failed read.",
  "moduleId": "embedded-g2-m2",
  "acceptance": [
   "All three advertised fixtures/argument pairs match and are replayed without slowing the clock artificially.",
   "An invalid event does not change the underlying clock or last good sample.",
   "The independent transition test observes missing, stale, fresh and recovery with explicit recorded evidence.",
   "Neither report nor interview claim converts this synthetic clock into device timing evidence."
  ]
 },
 {
  "key": "flu-03",
  "gateId": "embedded-g4",
  "title": "Bound history, count misses and compare one design change",
  "minutes": 370,
  "readMinutes": 80,
  "buildMinutes": 290,
  "range": [
   306,
   472
  ],
  "source": {
   "title": "LearnCpp: Chapter 17 summary and quiz",
   "url": "https://www.learncpp.com/cpp-tutorial/chapter-17-summary-and-quiz/"
  },
  "sections": [
   "17.x — Chapter 17 summary and quiz",
   "Quiz time — Questions #1 and #2"
  ],
  "support": [
   {
    "title": "LearnCpp 17.1: Introduction to std::array — complete selected lesson",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-stdarray/"
   },
   {
    "title": "LearnCpp 17.2: std::array length and indexing — complete selected lesson",
    "url": "https://www.learncpp.com/cpp-tutorial/stdarray-length-and-indexing/"
   },
   {
    "title": "Zephyr sys_ringq — Overview, Concurrency and Instantiation & Usage",
    "url": "https://docs.zephyrproject.org/latest/kernel/data_structures/ringq.html"
   }
  ],
  "steps": [
   "Session 1 (80 min, complete selected source study): Review 17.1 and 17.2 with a small local array, then complete the chapter summary and Quiz time #1–2 before comparing reasoning with the original answers. Read the complete Ringq Overview, Concurrency and Instantiation & Usage sections for context; distinguish queue behavior from this single-process diagnostic history. No RTOS library needed.",
   "Session 2 (55 min, contract and build): Work only in learner-labs/embedded/fluency and your own scratch copy. Read its README contract. Use a local C++17 compiler or Python 3 stdlib as stated; no board, customer data, real sensor, network or paid account. A Git/local snapshot is optional; record version and exact commands without publishing. Create a history executable accepting a fixture, configured retention and declared budget. Choose eight fixed cells with an active capacity <=8; diagram physical cells, oldest index, and occupied count. Write a service budget oracle separately from history writes. Check all numeric inputs before doing the synthetic cost math.",
   "Session 3 (65 min, measure original behaviors): Run history.csv with 3/12 after deriving admitted, missed, retained and evicted IDs on paper. Implement and check the chronology, then test multiple wraps and disambiguate full backing storage from active capacity. Use python3 verify_sprints.py 3 -- ./history to test four fixture/argument pairs against public outcomes.",
   "Session 4 (65 min, two scope changes): Compare zero retention at unchanged budget with capacity one at budget nine. Do not conflate a memory decision with a timing admission decision. Preserve base outputs, compare external counters and explain why accepted = retained + evicted should still hold under one valid run. Use an original case that fills then wraps twice; observe array order separately from displayed order.",
   "Session 5 (55 min, redesign): Implement a second small pure history representation for comparison (e.g. shift a fixed occupied slice instead of maintaining a ring) on the same input and capacity. Check result equivalence and count assignments under a stated input; do not label operations as measured speed. Add one malformed-cost fixture and ensure rejected does not increment missed or evicted.",
   "Session 6 (50 min, portfolio handoff): Prepare a sanitized table comparing the two designs, the exact script/fixtures, a rollback to the baseline version and one remaining concurrency limitation. Explain in an interview when extra logic complexity is justified by measured workload and what evidence would disprove your choice."
  ],
  "artifact": "Two transparent history implementations with matching verification traces, one original malformed/wrap sequence, a labelled cost/accounting comparison and an explanatory README.",
  "checkpoint": "Without consulting the public output, replay an original case where capacity drops to zero, one event misses its budget and an invalid cost appears. Derive the exact counters and independently check one invariant for both designs.",
  "entryProof": "Can verify a timing boundary, distinguish record counters from physical measurements, and use a bounded array plus modulo indexing without out-of-range access.",
  "moduleId": "embedded-g4-m2",
  "acceptance": [
   "Four public runs include normal, capacity 0, capacity 1 and malformed inputs.",
   "Both implementations agree on the same fixture and declared capacity; the comparison makes no general speed claim.",
   "Invalid rows never increase miss/eviction counters, and a zero-capacity run’s admitted items equal evictions.",
   "One original fixture proves wrap order and conservation; state which data was not retained."
  ]
 },
 {
  "key": "flu-04",
  "gateId": "embedded-g5",
  "title": "Ship a versioned status display and practice a handoff",
  "minutes": 380,
  "readMinutes": 75,
  "buildMinutes": 305,
  "range": [
   325,
   500
  ],
  "source": {
   "title": "ROS 2 design: Deadline, Liveliness and Lifespan",
   "url": "https://design.ros2.org/articles/qos_deadline_liveliness_lifespan.html"
  },
  "sections": [
   "Existing ROS QoS Settings",
   "New QoS Settings — Deadline, Liveliness, Lifespan",
   "DDS QoS Relation"
  ],
  "support": [
   {
    "title": "Python standard library: CSV file reading and writing — Module Contents (reader) and Examples",
    "url": "https://docs.python.org/3/library/csv.html"
   },
   {
    "title": "Zephyr Test Framework — Quick start - Integration testing; Quick start - Unit testing",
    "url": "https://docs.zephyrproject.org/latest/develop/test/ztest.html"
   },
   {
    "title": "ROS 2 official project source: About Topics — optional overview, no running robots",
    "url": "https://github.com/ros2/ros2_documentation/blob/rolling/source/ROS-Framework/interfaces/About-Topics.rst"
   }
  ],
  "steps": [
   "Session 1 (75 min, selected source study): Read all named settings sections of the official ROS design article and compare deadline, lifespan and missing publisher status in ordinary words. Complete the selected reader/examples in Python’s CSV chapter, or use plain C++ and read them only to understand structure. Read the start of both Zephyr test levels to explain what a host fixture does versus a device integration test. No ROS installation, communication or motion is required.",
   "Session 2 (55 min, first consumer): Work only in learner-labs/embedded/fluency and your own scratch copy. Read its README contract. Use a local C++17 compiler or Python 3 stdlib as stated; no board, customer data, real sensor, network or paid account. A Git/local snapshot is optional; record version and exact commands without publishing. Design a read-only display that accepts only version 1 initially. Input record has sequence, c10 and quality; public rendering may show a current number only for fresh. Preserve the previous simulator output in a separate file. Write the display program and a baseline v1 acceptance case before discussing v2.",
   "Session 3 (75 min, exact compatibility change): The fictional room-dashboard team needs a source label so east and west at sequence 1 are distinct. Add version 2 detection and mapping without silently assuming a missing source. Validate an entire fixture before outputting public-status records. Test equal sequence numbers from different sources, old v1 default legacy label, valid zero and both unknown formats and invalid state claims.",
   "Session 4 (60 min, acceptance and red case): Run python3 verify_sprints.py 4 -- python3 display.py or the documented local binary equivalent. Capture the malformed second row test that should produce no partial display, then intentionally remove the whole-file guard in a disposable copy to reproduce the failure and restore it. Confirm the final checker tests both supported formats and separately rejects a future one, not automatic upgrade.",
   "Session 5 (60 min, independent redesign): Draft a third *proposed* version with a distinct sample sequence/observation age decision. Build or mock the new adapter in a separate scratch source and make an original twelve-line synthetic capture; explicitly refuse unverified freshness and preserve legacy reader behavior when you roll back. Compare outputs and describe what a true broker/driver/network validation would require; do not claim to have run ROS.",
   "Session 6 (55 min, handoff and interview): Write a short compatibility and rollback runbook, exact fixture commands, one redacted sample status screen or transcript, failure behavior and what provably did not reach display. Prepare an interview replay: summarize the protocol, defend why some data is withheld, show one verified compatibility procedure, and explain your remaining production test gate."
  ],
  "artifact": "A version-aware display source, exact old/new/invalid fixtures and transcripts, an original redesign test, a draft project one-pager and a two-minute evidence-based explanation.",
  "checkpoint": "Given a new mixed two-source file and a corrupted late record, demonstrate complete rejection rather than partial display output; add a valid legacy fixture showing the old protocol still works after moving to v2.",
  "entryProof": "Can demonstrate status-before-value behavior, model a last-good reading without hiding failures, run structured replays offline and state a limit for clock/publisher freshness.",
  "moduleId": "embedded-g5-m1",
  "acceptance": [
   "All four public copy-free fixture cases match the CLI contract and exit status.",
   "Fresh zero displays as a number; stale/missing diagnostic data is withheld.",
   "Unsupported version and inconsistent row produce an explicit failure with no partial output.",
   "A separate redesign fixture and reversible source version make the migration decision inspectable.",
   "Artifacts label the exercise as local simulation, not ROS/platform conformance or production evidence."
  ]
 }
];})(typeof window==="object"?window:globalThis);
