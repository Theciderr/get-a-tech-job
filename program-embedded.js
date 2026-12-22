/* Original ten-module Embedded curriculum; actual code samples come from its shipped safe offline simulator. */
(function(w){"use strict";const p=w.FieldProgramContent||(w.FieldProgramContent={});p.embedded=[
 {
  "id": "embedded-g1-m1",
  "gateId": "embedded-g1",
  "path": "embedded",
  "title": "Compile and replay a device that isn't plugged in",
  "outcome": "Separate source, executable, fixture and observation by compiling a harmless temperature display and explaining one line of its transcript.",
  "minutes": 20,
  "level": "foundation",
  "prerequisites": [
   "Open an ordinary terminal. Know what a file and a folder are; review Fieldwork Basics if not. No prior device programming required."
  ],
  "concepts": [
   {
    "term": "Source file",
    "meaning": "Readable instructions such as main.cpp. It is not what the operating system runs."
   },
   {
    "term": "Header",
    "meaning": "Public declarations shared by compiled sources. In this lab the word also names the first row of a CSV, a separate thing."
   },
   {
    "term": "Fixture",
    "meaning": "A small repeatable input with a known intended behavior."
   },
   {
    "term": "Exit code",
    "meaning": "A command's machine-readable outcome; read it alongside its output."
   }
  ],
  "theory": [
   "Native firmware adds product-specific compilation, startup and device drivers; it is easy to confuse those prerequisites with the behavior you actually need to learn. This program is deliberately a host-side C++17 executable. main.cpp opens a text fixture and directs one record at a time to monitor.cpp. C++ headers describe those interfaces. Compiling and linking both source files produces one program; the input fixture is read only during execution.",
   "A transcript reports observations without silently fixing data. Each row is numbered by input order after the CSV header. at_ms is an authored replay clock in milliseconds, not wall time; a sample with c10=295 means 29.5 °C. A missing temperature is printed as NA, never 0. The process exit code distinguishes a clean replay from rejected input and startup failure. Preserve those categories when showing work to someone else."
  ],
  "worked": {
   "input": "The normal fixture starts with a tick at time 0; its second row is 100,sample,295,2,3,2.",
   "steps": [
    "The tick advances fake time but does not supply a sensor value.",
    "The next record carries 295 tenths of a degree. Its serial cost is 2+3+2=7 simulated milliseconds.",
    "Starting from normal latch state, 29.5 °C is below the high threshold; the log records a fresh normal sample."
   ],
   "expected": "Row 1 is missing and unavailable; row 2 reads accepted,fresh,295,0,7,normal. The normal replay exits 0.",
   "limit": "This executable runs on a host computer. It neither measures sensor accuracy nor runs on an embedded target."
  },
  "lab": {
   "file": "learner-labs/embedded/main.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "c++ -std=c++17 -O2 -Wall -Wextra -Wpedantic main.cpp monitor.cpp -o monitor\n./monitor fixtures/normal.csv",
   "code": "std::ifstream input(argv[1]);\n    if (!input) {\n        std::cerr << \"could not open fixture\\n\";\n        return 2;\n    }\n\n    std::string line;\n    if (!std::getline(input, line)) {\n        std::cerr << \"fixture must start with a CSV header\\n\";\n        return 2;\n    }\n    remove_cr(line);\n    if (line != room::header) {\n        std::cerr << \"fixture header does not match the documented columns\\n\";\n        return 2;\n    }",
   "expected": "1,0,tick,tick,missing,NA,NA,0,unavailable\n2,100,sample,accepted,fresh,295,0,7,normal",
   "failure": "Compiling only main.cpp can leave monitor methods undefined at link time. A wrong file path fails at runtime with exit 2.",
   "fix": "Compile main.cpp and monitor.cpp into the same program. From the lab directory verify the fixture path; do not edit a valid fixture to fix a missing-file message."
  },
  "guided": [
   {
    "do": "Before compiling, locate main.cpp, monitor.cpp, monitor.hpp and fixtures/normal.csv. Label which is executable and which is not.",
    "observe": "Only the result of the compiler/linker is what you will run; fixing a CSV data issue would not require recompiling.",
    "why": "This isolates build setup from test data."
   },
   {
    "do": "Compile the program and run the normal fixture. Mark the first line as a transcript header rather than an observation.",
    "observe": "The transcript has six event rows, one header and one summary, and the command succeeds.",
    "why": "This connects one input row to one runtime decision."
   },
   {
    "do": "Run with a made-up filename without changing the program. Compare its exit and which output stream carries the message.",
    "observe": "The program exits 2 with a file-open message instead of a silent or fabricated reading.",
    "why": "A real diagnostic begins by classifying the failed boundary."
   }
  ],
  "transfer": {
   "task": "Create a new one-row fixture with the original header and one tick only. Predict its result and summary before running.",
   "input": "0,tick,NA,0,0,0",
   "hint": "Does elapsed time alone create a valid sample? Count physical rows after the header, not saved readings.",
   "check": "Row 1 is missing/unavailable; accepted=0, ticks=1, recent_sample_rows=NA, exit 0.",
   "why": "A tick is a clock observation, not a temperature observation."
  },
  "proof": {
   "artifact": "A first-run transcript and a missing-file diagnostic labeled separately.",
   "criteria": [
    "Name the source files, executable and fixture.",
    "Decode 295 c10 as 29.5 °C and distinguish NA from zero.",
    "Report one property the simulation does not verify."
   ]
  },
  "resource": {
   "title": "GCC manual: options controlling output",
   "url": "https://gcc.gnu.org/onlinedocs/gcc/Overall-Options.html",
   "how": "Read the parts on compiling versus linking and choosing an output filename; connect these stages to the executable command, not to the monitor’s runtime fields."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g1-m2",
  "gateId": "embedded-g1",
  "path": "embedded",
  "title": "Validate a frame before you keep its value",
  "outcome": "Build a decode checklist and verify signed temperature bounds, missing fields and values that only begin with digits.",
  "minutes": 24,
  "level": "foundation",
  "prerequisites": [
   "Run the normal fixture once and identify the input header and output header separately.",
   "Know that array indexing starts at zero; no manual pointer work needed."
  ],
  "concepts": [
   {
    "term": "Representation",
    "meaning": "How an idea is encoded; c10=850 represents 85.0 °C."
   },
   {
    "term": "Bounds",
    "meaning": "Allowed range or valid indices, checked before an access or conversion."
   },
   {
    "term": "Ownership",
    "meaning": "Who keeps data alive. A view borrows input; a copied number remains valid when the source line is replaced."
   },
   {
    "term": "Whole-field parse",
    "meaning": "The entire character sequence must satisfy the integer grammar, not just a leading number."
   }
  ],
  "theory": [
   "Each input record has six comma-delimited fields. The small parser fills a fixed array of string views, so each access has a known field count. It decodes a row to Event with numeric values copied into local state. A view into the current reused input string cannot be kept as a long-lived measurement; copying the integer removes that lifetime dependence. This exercise does not implement quoting, escaped cells or arbitrary CSV.",
   "Validate shape first, full numeric conversion second and the domain contract next. A partially numeric value such as 850C could look plausible if conversion accepts a prefix. Even a well-formed integer can be outside -400 to 850, or have the wrong meaning for a timeout. Rejecting a malformed row is separate from a valid device failure and must not move the last accepted reading or the replay clock."
  ],
  "worked": {
   "input": "The codec fixture feeds -400, 850, -401, 850C, a row with an extra field, tick with 0 instead of NA, and a valid 0.",
   "steps": [
    "Accept -400 and 850 because the interval includes both endpoints.",
    "Reject -401 after conversion, reject 850C as an incomplete integer, reject an extra field at the shape boundary, and reject 0 on a tick because that field is absent by contract.",
    "Accept the final 0 on a sample. Decode failures do not replace the last observation."
   ],
   "expected": "Accepted values are -400, 850 and 0. Four rows are rejected and the completed replay exits 1.",
   "limit": "The range is an instructional plausibility rule. No calibration or actual sensor limits are established."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/codec.csv",
   "code": "if (event.kind == Kind::sample) {\n        int value{};\n        if (!integer(fields[2], value) || value < min_c10 || value > max_c10) {\n            return {std::nullopt, \"temperature-format-or-range\"};\n        }\n        event.temp = value;\n    } else if (fields[2] != \"NA\") {\n        return {std::nullopt, \"non-sample-must-use-NA\"};\n    }",
   "expected": "accepted=3 ticks=0 timeouts=0 deadline_misses=0 rejected=4 history_drops=0 recent_sample_rows=1|2|7",
   "failure": "Treating 850C as 850, silently inferring a missing field, or using 0 to represent a timeout.",
   "fix": "Require full input consumption; compare the amount of fields and distinguish the absent sample from a valid zero reading."
  },
  "guided": [
   {
    "do": "Run codec.csv and mark each row as accepted, wrong shape, wrong representation or wrong domain.",
    "observe": "Wrong field count, digit suffix and value-range rejection remain distinct in the output.",
    "why": "Specific failure labels let operator and test author know what boundary failed."
   },
   {
    "do": "Make one disposable copy that removes the trailing C from the 850C row; keep its timestamp in order.",
    "observe": "One input changes from rejected to accepted; the other malformed rows still reject.",
    "why": "A one-change experiment avoids confusing a fix with unrelated fixture edits."
   },
   {
    "do": "Trace the previous and next c10 values, including the valid zero. Explain why no data pointer survives the input line.",
    "observe": "Each valid numeric value is copied; a rejected row preserves the prior last-known value.",
    "why": "The long-lived monitor owns its copy of the value rather than borrowing from the parser."
   }
  ],
  "transfer": {
   "task": "For three rows derived from the lab, decide which boundary handles each; test on a copy.",
   "input": "4,sample,85x,1,1,1\n5,sample,851,1,1,1\n6,sample,850,1,1,1",
   "hint": "First ask whether the digits occupy the whole field; then compare to the stated inclusive interval.",
   "check": "Reject 85x for representation, reject 851 for domain range, admit 850 if chronological. The monitor reports the same broad temperature diagnostic for the first two cases.",
   "why": "The admission outcome may match even when the root causes differ."
  },
  "proof": {
   "artifact": "A six-column contract and a fixture rejection table.",
   "criteria": [
    "Separate shape, conversion and policy checks.",
    "Include exact accepted bounds and one rejected neighboring value.",
    "Identify whether the program keeps a borrowed pointer or an owned reading."
   ]
  },
  "resource": {
   "title": "C++ Core Guidelines: avoid bounds errors",
   "url": "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines#slcon3-avoid-bounds-errors",
   "how": "Use the array-bounds recommendation to explain why the six-field check precedes reading a field; note that the resource does not define this lab’s temperature range."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g2-m1",
  "gateId": "embedded-g2",
  "path": "embedded",
  "title": "Design a state transition that remembers the past",
  "outcome": "Predict and verify a temperature indicator with separate turn-on and turn-off edges, including equality on both thresholds.",
  "minutes": 22,
  "level": "core",
  "prerequisites": [
   "Decode one valid and one malformed record from the previous module.",
   "Be able to sketch a branch and compare two integers."
  ],
  "concepts": [
   {
    "term": "State",
    "meaning": "The retained condition that influences subsequent behavior."
   },
   {
    "term": "Hysteresis",
    "meaning": "Different switching thresholds for turning a state on and off."
   },
   {
    "term": "Transition",
    "meaning": "A move from one state to another under a particular input and rule."
   },
   {
    "term": "Latch",
    "meaning": "In this program, the remembered high/normal boolean used between edges."
   }
  ],
  "theory": [
   "The display is a two-state machine for accepted samples. Enter high at or above 30.0 °C, exit high at or below 28.0 °C, and keep the prior latch in the band between them. The same input can create two different visible results because the previous state is one of the inputs. Do not treat an acceptance event and a state transition as identical; many valid values change no state.",
   "A single threshold can make a noisy stream alternate rapidly around the edge. Two thresholds trade some responsiveness for steadier behavior. That is a design choice with a stated band, not a guarantee against fast changes or an instruction to control hardware. Keep the above/below tests inclusive exactly where specified and test equality; changing < to ≤ changes the requirement, not just the implementation style."
  ],
  "worked": {
   "input": "From boundaries.csv: valid readings at t0..3 are 299, 300, 281, 280, with the latch initially normal.",
   "steps": [
    "299 is inside the band, so normal stays normal.",
    "300 reaches the inclusive high edge and sets the latch.",
    "281 is inside the band and holds high; 280 reaches the inclusive normal edge."
   ],
   "expected": "The first four results are normal → high → high → normal.",
   "limit": "This is a display policy on chosen synthetic values, not an environmental, equipment, or health threshold."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/boundaries.csv",
   "code": "last_ = Observation{event.at, *event.temp};\n    if (last_->c10 >= high_on_c10) high_ = true;\n    else if (last_->c10 <= high_off_c10) high_ = false;\n    had_fault_ = false;\n    ++accepted_;",
   "expected": "rows 1–4: fresh/normal, fresh/high, fresh/high, fresh/normal",
   "failure": "Using a condition like value > 300 would miss the boundary. Setting normal on every value below 300 would erase the band.",
   "fix": "Use the separately defined enter and exit thresholds, and compare the two in-band rows that have different past states."
  },
  "guided": [
   {
    "do": "Draw Normal and High boxes. Add equality cases and a hold arrow to each box.",
    "observe": "The transition table lists both previous-state columns and shows what happens when neither boundary is hit.",
    "why": "One reading by itself is insufficient in the hold band."
   },
   {
    "do": "Predict the first four fixture labels before running them. Mark every row that changes state.",
    "observe": "Only the 300 and 280 rows change the latch in the first four rows.",
    "why": "This distinguishes an accepted sample from a transition."
   },
   {
    "do": "In a copy, replace the third reading with 280. Predict row 3 and row 4, then compare only those changes.",
    "observe": "Row 3 now clears the high latch. Row 4 stays normal rather than causing a second transition.",
    "why": "A one-value test shows that the boundary, not time elapsed in the file, caused the switch."
   }
  ],
  "transfer": {
   "task": "Trace five timely valid samples from a normal start. For each, name both the prior and resulting states.",
   "input": "c10: 285, 301, 289, 280, 295",
   "hint": "Apply the boundary comparisons only; otherwise carry forward the latch.",
   "check": "normal, high, high, normal, normal.",
   "why": "The same in-band concept occurs twice with different prior state and therefore different meaning."
  },
  "proof": {
   "artifact": "A state table plus a marked replay transcript.",
   "criteria": [
    "Both exact edges are included.",
    "Shows at least one in-band pair with different previous states.",
    "Avoids claiming the temperature thresholds protect a person or equipment."
   ]
  },
  "resource": {
   "title": "Zephyr: State Machine Framework",
   "url": "https://docs.zephyrproject.org/latest/services/smf/index.html",
   "how": "Read the state creation/execution concepts. Relate them to the two boxes in this host exercise; this code is not using Zephyr or its runtime."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g2-m2",
  "gateId": "embedded-g2",
  "path": "embedded",
  "title": "Mark a last-known value as stale on time",
  "outcome": "Test the boundary between available history and current evidence using a fake monotonic clock.",
  "minutes": 24,
  "level": "core",
  "prerequisites": [
   "Trace one state transition without looking at the result first.",
   "Understand subtraction and the difference between a timestamp and a duration."
  ],
  "concepts": [
   {
    "term": "Last accepted time",
    "meaning": "The clock value when the most recent usable sample was accepted."
   },
   {
    "term": "Age",
    "meaning": "Current replay time minus last accepted time."
   },
   {
    "term": "Freshness",
    "meaning": "Whether the value may still be presented as current under this policy."
   },
   {
    "term": "Monotonic clock",
    "meaning": "A clock that does not move backward within the scope of this replay."
   }
  ],
  "theory": [
   "A temperature number can be stored and still be unsafe to describe as current. Track the last accepted input separately from the time of each attempt. Aging happens on ticks even when no sample arrives. Without a sample the display is missing; with a sample it is fresh only when the age is strictly less than 2,500 ms and no fault has happened since that sample; otherwise it is stale.",
   "Use an injected, monotonically ordered timestamp to reproduce both sides of a time boundary without waiting in real time. A failed read is not a valid observation and does not reset the last accepted time. A stale diagnostic can retain the last numerical value together with its stale label. The outward indicator is unavailable, so users cannot mistake historic data for a new reading."
  ],
  "worked": {
   "input": "In boundaries.csv, the last successful sample is value 301 at t=6 ms. Ticks arrive at 2505 and 2506.",
   "steps": [
    "Subtract the recorded acceptance time, not the last line processed.",
    "At 2505, age is 2499 and passes the strict <2500 test.",
    "At 2506, age is 2500; the threshold is reached so the same number is stale and the indicator unavailable."
   ],
   "expected": "Row 8 is fresh with age 2499; row 9 is stale with age 2500. Both diagnostic rows keep c10=301.",
   "limit": "Synthetic integer clocks make equality deterministic. They do not model device drift, scheduling, or timer rollover."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/boundaries.csv",
   "code": "const auto age = last_ ? event.at - last_->at : 0;\n    const bool fresh = last_ && !had_fault_ && age < stale_after_ms;\n    const auto quality = !last_ ? \"missing\" : fresh ? \"fresh\" : \"stale\";\n    const auto indicator = fresh ? (high_ ? \"high\" : \"normal\") : \"unavailable\";",
   "expected": "8,2505,tick,tick,fresh,301,2499,0,high\n9,2506,tick,tick,stale,301,2500,0,unavailable",
   "failure": "Using ≤ instead of < leaves a reading fresh at the expiry boundary; using the last tick time makes elapsed age wrong.",
   "fix": "Compare time to last accepted sample; verify the exact boundary and the value immediately before it."
  },
  "guided": [
   {
    "do": "Find the last accepted sample preceding the final two ticks and annotate its timestamp.",
    "observe": "Both ages must use t=6 rather than the previous tick’s time.",
    "why": "Accepted event time is the only freshness origin."
   },
   {
    "do": "Calculate both ages, predict the two quality/indicator columns, and run the fixture.",
    "observe": "One tick is current; the boundary tick is stale even though the diagnostic value is unchanged.",
    "why": "Tests need both the stored number and its semantic label."
   },
   {
    "do": "Copy the fixture and add a timely accepted value after the stale tick; compare the next displayed state.",
    "observe": "The new accepted row starts a new age of zero.",
    "why": "Adding recovery guards against failing safely but permanently refusing valid data."
   }
  ],
  "transfer": {
   "task": "Start an independent replay with an accepted 290 at t=400. Predict t=2899 and t=2900. Then rerun as a separate trial with a timeout at t=900.",
   "input": "sample t400; ticks 2899 and 2900. Variant: add timeout t900 before both ticks.",
   "hint": "Subtract 400. Then apply the explicit-fault rule independently of the age rule.",
   "check": "Without a fault: first fresh, then stale. With the timeout: both are stale; diagnostics can retain 290 but the indicator is unavailable.",
   "why": "Age and unsuccessful reads are two independent reasons not to present current data."
  },
  "proof": {
   "artifact": "A four-row truth table comparing accepted time, clock time, fault and output.",
   "criteria": [
    "Shows 2,499 and 2,500 ms observations.",
    "Identifies why a tick or failed read cannot reset age.",
    "Shows a new accepted sample clears the condition."
   ]
  },
  "resource": {
   "title": "Zephyr: time utilities and uptime",
   "url": "https://docs.zephyrproject.org/latest/kernel/timeutil.html",
   "how": "Read the distinction between Zephyr uptime ticks and other time scales; explain why this replay uses relative time instead of a civil timestamp."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g3-m1",
  "gateId": "embedded-g3",
  "path": "embedded",
  "title": "Separate device status from a numeric zero",
  "outcome": "Build an I/O decision table and verify that a transport timeout cannot overwrite a valid earlier reading.",
  "minutes": 22,
  "level": "core",
  "prerequisites": [
   "Understand fresh versus stale.",
   "Know that 0 can be a valid temperature and NA denotes no number."
  ],
  "concepts": [
   {
    "term": "Transport status",
    "meaning": "Whether the read arrived, not what temperature it represented."
   },
   {
    "term": "Timeout",
    "meaning": "The allowed wait ended without a valid reading."
   },
   {
    "term": "Optional value",
    "meaning": "An explicit absence of a measurement rather than a borrowed sentinel value."
   },
   {
    "term": "Recovery",
    "meaning": "A new verified valid result replacing the failed/degraded display state."
   }
  ],
  "theory": [
   "A simulated I/O layer communicates status and value separately. An accepted sample is a known value, including zero and negative temperatures. A timeout represents no new measurement and leaves the last known value available only for diagnostics. If the UI treats a numeric default of 0 as a measurement, a timeout can masquerade as a dramatic temperature change.",
   "Keep a specific failure diagnostic and a separate display state. The simulator sets a fault condition, preserves the old reading, and refuses to present a normal/high indicator until a new admissible sample arrives. It does not spin blocking on a sensor or perform a real retry; recovery is made visible with the next accepted record supplied by the fixture."
  ],
  "worked": {
   "input": "recovery.csv accepts 300 at t=100, times out at t=500, has a late attempt at t=600 and later accepts 290 at t=700.",
   "steps": [
    "At t500 the prior value is only history; the fault prohibits a current indicator.",
    "At t600 the proposed new value is still not usable because the synthetic timing budget was missed.",
    "At t700 an admissible new sample replaces the old value and clears the fault."
   ],
   "expected": "Rows 3 and 4 are stale with last-known 300; row 5 is fresh with 290.",
   "limit": "A software replay can check how failures are interpreted, not their origin in a bus, driver, sensor, or wiring."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/recovery.csv",
   "code": "if (event.kind == Kind::timeout) {\n        ++timed_out_;\n        had_fault_ = true;\n        emit(row, event, \"sensor-timeout\", 0, out);\n        return;\n    }",
   "expected": "3,500,timeout,sensor-timeout,stale,300,400,0,unavailable\n5,700,sample,accepted,fresh,290,0,12,high",
   "failure": "A starting timeout or timeout after a true 0 reading is displayed as a new 0 instead of missing/stale.",
   "fix": "Keep status independent from the data field, then confirm a known valid new sample actually clears the condition."
  },
  "guided": [
   {
    "do": "Before running, label the t100 and t500 lines as measurement or signal about transport.",
    "observe": "t100 has a measurement; t500 communicates no attempted sample value.",
    "why": "How a value was acquired is part of its validity."
   },
   {
    "do": "Run recovery.csv. Read quality, last_c10 and indicator together for the timeout and recovery.",
    "observe": "Old 300 remains logged at timeout, but the indicator goes unavailable; later 290 is fresh.",
    "why": "An operator must see both that information exists and that it is not current."
   },
   {
    "do": "Make a tiny new fixture with first 0, then a timeout, then an admissible negative reading. Predict the diagnostics and compare.",
    "observe": "A valid 0 is fresh at first, stays explicitly historical at timeout, then a fresh negative value replaces it.",
    "why": "A genuine zero need not collide with an absent sample when representations are separate."
   }
  ],
  "transfer": {
   "task": "Trace: a first timeout at t=0, a valid 0 at t=10, a timeout at t=20, a valid -10 at t=30. Label quality and last_c10 at every step.",
   "input": "timeout 0; sample(0) 10; timeout 20; sample(-10) 30. All sample costs fit.",
   "hint": "Use missing before any accepted sample. A timeout changes usability but not last accepted value.",
   "check": "missing/NA, fresh/0, stale/0, fresh/-10. No timeout contributes an admitted sample.",
   "why": "Starting missing, recovering and re-failing are three distinct tests."
  },
  "proof": {
   "artifact": "A three-case device fault diagnostic with a valid zero.",
   "criteria": [
    "Distinguishes no prior sample from stale history.",
    "Shows zero is valid on samples and prohibited in the absent value field.",
    "Labels this as a synthetic I/O interpretation, not a driver test."
   ]
  },
  "resource": {
   "title": "Zephyr: unit and integration testing",
   "url": "https://docs.zephyrproject.org/latest/develop/test/ztest.html",
   "how": "Read how Zephyr separates unit from integration tests. Classify this supplied I/O fixture as logic evidence, not the integration test for a board’s sensor stack."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g3-m2",
  "gateId": "embedded-g3",
  "path": "embedded",
  "title": "Reject out-of-order time without rolling state back",
  "outcome": "Verify chronology and error handling independently of accepted sample history, including equal timestamps.",
  "minutes": 24,
  "level": "core",
  "prerequisites": [
   "Have run a passing and a mixed replay.",
   "Understand that this bounded replay cannot establish a physical timebase or rollover handling."
  ],
  "concepts": [
   {
    "term": "Invariants",
    "meaning": "Properties preserved on every valid transition."
   },
   {
    "term": "Chronology reject",
    "meaning": "A well-formed event timestamp moves backwards relative to the last accepted event clock."
   },
   {
    "term": "Audit row",
    "meaning": "A structured line preserving the decision even when no valid reading changed."
   },
   {
    "term": "Idempotence",
    "meaning": "Repeating the same stateful workflow from the same initial state gives the same controlled result; this lab does not deduplicate arbitrary events."
   }
  ],
  "theory": [
   "Validate the record before applying chronology. A malformed row must not mutate the clock or measurement. Next check the ordered event time: a timestamp moving backwards would make unsigned age calculation meaningless if allowed. Equal event timestamps are permitted because the file order resolves ties; the program assumes sequential replay rather than a concurrent scheduler.",
   "The maximum accepted replay time is bounded and parsing validates decimal values without overflow. The sample’s old value remains available after a malformed row, and rejected input is marked unchanged rather than presented as a newly validated measurement. Stable behavior across two replays is an observation about this input, not a guarantee of ordering in a real network."
  ],
  "worked": {
   "input": "Rows 8–12 of recovery.csv: valid sample 280 at 3300; tick 3299; invalid 999 temperature at 3400; malformed 3500 sample; valid tick 3500.",
   "steps": [
    "Admit the first new reading at t3300.",
    "Reject the earlier tick before any subtraction; reject the two ill-formed rows before changing clock or sample state.",
    "For the final valid tick compute 3500−3300=200. Report one unchanged line per rejection."
   ],
   "expected": "Three record rejects. The final row is fresh c10=280 age=200, and the replay exits 1 after producing the complete transcript.",
   "limit": "Clocks in different nodes need a synchronization and ordering policy. Passing this replay does not establish one."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/recovery.csv",
   "code": "if (now_ && event.at < *now_) {\n        reject(row, \"clock-regression\", out);\n        return;\n    }\n    now_ = event.at;",
   "expected": "9,NA,invalid,clock-regression,unchanged,280,NA,NA,unchanged\n12,3500,tick,tick,fresh,280,200,0,normal",
   "failure": "Sorting the file before inspecting rejects hides the upstream chronology error. A parse failure with a large timestamp should not move internal time.",
   "fix": "Keep fixture order. Examine the diagnostic and verify the final valid row uses the last admitted sample."
  },
  "guided": [
   {
    "do": "Before running, underline the timestamps that move backwards versus lines that merely fail parsing.",
    "observe": "Only the tick at 3299 is a chronology reject; the other two fail earlier validation.",
    "why": "Separate failure mechanisms predict different fixes."
   },
   {
    "do": "Replay the same file twice from a fresh process without editing it.",
    "observe": "Both transcripts match byte for byte on the same host, and both exit 1.",
    "why": "A controlled fixture only shows repeatable scripted behavior."
   },
   {
    "do": "Add two well-formed ticks sharing a timestamp, then add one earlier tick. Explain which clock checks accept.",
    "observe": "Equal timestamps remain valid in file order; time going backwards is rejected.",
    "why": "An explicit chronology policy makes boundary behavior inspectable."
   }
  ],
  "transfer": {
   "task": "Construct four events after a valid sample at t=10: tick at t=10, tick at t=9, malformed sample at t=100, valid tick at t=11. Then label the diagnostics and age.",
   "input": "sample 285 @10; tick @10; tick @9; malformed 999 @100; tick @11",
   "hint": "Only structurally valid chronological events may advance the event clock; a tick does not replace the sample.",
   "check": "Accept t10 tie, reject t9 chronology, reject t100 bad temperature, accept t11 with age 1 and last temp 285.",
   "why": "Parsing before chronology prevents a rejected future row from preventing legitimate later events."
  },
  "proof": {
   "artifact": "A deterministic replay record with one scan of ordering, one scan of sample ownership.",
   "criteria": [
    "Includes one tied time and a backward attempt.",
    "Shows no state mutation from malformed data.",
    "Distinguishes fixture repeatability from real transport or distributed timing."
   ]
  },
  "resource": {
   "title": "Zephyr: time utilities and uptime",
   "url": "https://docs.zephyrproject.org/latest/kernel/timeutil.html",
   "how": "Read the discussion of time-scale representations and take only the principle that counters have a declared scale and origin; this class does not do conversions across devices."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g4-m1",
  "gateId": "embedded-g4",
  "path": "embedded",
  "title": "Explain a missed synthetic timing budget",
  "outcome": "Compute a serial path budget, test exactly-at and one-over cases, and write an honest timing statement.",
  "minutes": 25,
  "level": "core",
  "prerequisites": [
   "Know the distinction between clock timestamps, freshness age, and declared stage durations.",
   "Can add the three stage costs and compare integers."
  ],
  "concepts": [
   {
    "term": "Budget",
    "meaning": "The maximum permissible simulated time for this fixture’s admitted path."
   },
   {
    "term": "Serial cost",
    "meaning": "Sum of stages assumed non-overlapping; not a maximum if there is concurrency, queuing or blocking omitted."
   },
   {
    "term": "Deadline miss",
    "meaning": "A measured or modeled path exceeds its specified limit; this lab models it."
   },
   {
    "term": "Instrumentation",
    "meaning": "How timings would be observed in a real system; no real instrumentation is claimed here."
   }
  ],
  "theory": [
   "The fixture declares three serialized stage costs: read, process, publish. The monitor adds these assumed values and admits a sample at a sum of 12 ms or less. An over-budget attempt still updates the event clock and produces its own diagnostic, but never makes the value fresh or updates the history. This deliberately separates episode timing from fixed-age expiry.",
   "Bounds apply before addition. Each cost is at most 1,000, so the sum is at most 3,000 and fits the chosen type. Applying a wall-clock stopwatch to the CLI would measure host I/O and scheduling instead, not the stated trace, not firmware execution, and not worst-case hardware latency. A real measurement would need a board, appropriate review on instruments and a defined stimulus and workload."
  ],
  "worked": {
   "input": "boundary rows use 4+4+4 and 5+5+3, both with structurally valid inputs.",
   "steps": [
    "4+4+4 is 12; equality is admitted.",
    "5+5+3 is 13; it misses and leaves the previous reading in the log only.",
    "Inspect the first successful later sample and confirm it restores fresh status."
   ],
   "expected": "Rows 1–4 admit exactly at 12; row 5 reports deadline-miss at 13 with the earlier c10=280 retained; row 7 successfully recovers.",
   "limit": "These are logical costs supplied by the fixture, not wall-time measurements or evidence of deadline compliance on hardware."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/boundaries.csv",
   "code": "const unsigned cost = event.read + event.process + event.publish;\n    if (cost > budget_ms) {\n        ++missed_;\n        had_fault_ = true;\n        emit(row, event, \"deadline-miss\", cost, out);\n        return;\n    }",
   "expected": "5,4,sample,deadline-miss,stale,280,1,13,unavailable\n7,6,sample,accepted,fresh,301,0,12,high",
   "failure": "Checking only the read cost, treating equality as failure, or saying host runtime proves hardware latency.",
   "fix": "Use the stated serial sum, inclusive bound, and compare last-good record and fresh indicator on the failure path."
  },
  "guided": [
   {
    "do": "Add three costs manually for an exact-budget row and the over-budget row.",
    "observe": "12 meets the budget; 13 exceeds it by 1.",
    "why": "Verify arithmetic and the decision threshold separately."
   },
   {
    "do": "Run that fixture and note both the time-budget diagnostic and the last-known temperature column.",
    "observe": "The late value is not accepted and the prior 280 remains history.",
    "why": "A reported miss must not be emitted as a fresh result."
   },
   {
    "do": "In a fixture copy reduce row 5 publish cost from 3 to 2. Hold all other inputs fixed and compare output.",
    "observe": "Row 5 becomes admissible (5+5+2=12) and can change subsequent visible history.",
    "why": "A valid comparison changes one measured/model input, not the whole workload."
   }
  ],
  "transfer": {
   "task": "Predict two valid samples under the same serial model and state whether either authorizes a current display after a previous good reading.",
   "input": "Case A durations 2, 6, 4; case B durations 2, 6, 5. Replay A then B.",
   "hint": "Add every stage once. Admission and a subsequent failed attempt are distinct facts.",
   "check": "A=12 admissible; B=13 misses and causes the A sample to be retained only as stale history.",
   "why": "Timing policy is a decision, not a temperature recalculation or hardware guarantee."
  },
  "proof": {
   "artifact": "A paired timing-budget note with pre/post inputs and status.",
   "criteria": [
    "Includes the exact boundary and an over-budget row.",
    "Reports what happened to prior data after the miss.",
    "Calls every cost synthetic and names one missing physical measurement."
   ]
  },
  "resource": {
   "title": "Zephyr: native simulator and its limitations",
   "url": "https://docs.zephyrproject.org/latest/boards/native/native_sim/doc/index.html",
   "how": "Read the native simulator’s important limitations. Use them to distinguish logical policy checks from physical timing, without setting up Zephyr for this exercise."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g4-m2",
  "gateId": "embedded-g4",
  "path": "embedded",
  "title": "Keep a bounded history without hiding losses",
  "outcome": "Check a drop-oldest ring trace and distinguish history eviction from rejected attempts, timeout, and real loss.",
  "minutes": 27,
  "level": "core",
  "prerequisites": [
   "Read the accepted/rejected/timeout/timing labels in the prior transcript.",
   "Know remainder arithmetic: (3+1) mod 3 = 1."
  ],
  "concepts": [
   {
    "term": "Ring",
    "meaning": "A fixed-size sequence in which the storage index wraps to its beginning."
   },
   {
    "term": "Oldest position",
    "meaning": "The insertion/eviction reference when storage is full."
   },
   {
    "term": "Eviction counter",
    "meaning": "Count of accepted records no longer kept in short history."
   },
   {
    "term": "Conservation check",
    "meaning": "Accepted records = retained entries + history evictions, for this single-scope run."
   }
  ],
  "theory": [
   "The transcript records every decision, but diagnostics sometimes need a small recent window. This model keeps exactly three accepted sample row numbers and overwrites the oldest when a fourth arrives. The distinction is important: full history retention, recent-memory eviction, transport loss, and malformed inputs are not the same count. Ticks or timing failures must not masquerade as accepted samples in the ring.",
   "Track a current oldest index and the number of entries. When there is room, append at (oldest+used) modulo capacity. Once full, replace oldest then advance the index. In a freely running real system, a buffer might be used by different threads and need synchronization; this example has a single writer/reader inside one sequential process and deliberately does not model concurrent queues, retransmission or durability."
  ],
  "worked": {
   "input": "In normal.csv accepted sample row IDs are 2, 3, 4 and 5, then a tick.",
   "steps": [
    "With three accepted IDs history is full: [2,3,4].",
    "Row 5 replaces the oldest element; the ordered newest history is [3,4,5].",
    "The final tick produces a transcript line but does not append to accepted sample history."
   ],
   "expected": "History drops=1, retained IDs 3|4|5, accepted=4. All six input actions still have decisions in the transcript.",
   "limit": "The counter is not actual sample loss, persistence, or capacity proof for a physical board."
  },
  "lab": {
   "file": "learner-labs/embedded/monitor.cpp",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/normal.csv",
   "code": "void Monitor::remember(std::size_t row) {\n    if (used_ < retained) {\n        history_[(oldest_ + used_) % retained] = row;\n        ++used_;\n        return;\n    }\n    history_[oldest_] = row;\n    oldest_ = (oldest_ + 1) % retained;\n    ++dropped_;\n}",
   "expected": "summary accepted=4 ticks=2 timeouts=0 deadline_misses=0 rejected=0 history_drops=1 recent_sample_rows=3|4|5",
   "failure": "Sorting raw backing-array values or adding timeout rows to the history can look plausible while reporting the wrong sequence.",
   "fix": "Start at the recorded oldest position, validate order, and verify accepted = retained + dropped."
  },
  "guided": [
   {
    "do": "Draw three cells and trace each admitted sample, including which array element is overwritten.",
    "observe": "The physical array order can differ from chronological order once the index wraps.",
    "why": "A ring preserves logical order by traversal, not fixed address."
   },
   {
    "do": "Compare history for normal.csv and recovery.csv without subtracting every fault from the sample stream.",
    "observe": "Normal evicts one accepted ID; recovery has three admitted IDs and evicts zero despite timeouts and rejects.",
    "why": "Failure counts and history eviction count different things."
   },
   {
    "do": "Add another accepted sample after the final normal tick, keep all states valid, and recompute the retained IDs.",
    "observe": "A second evicted ID and a new ordered sample ID appear; the tick was not an admitted sample.",
    "why": "As the index wraps, conservation and chronological order remain useful independent checks."
   }
  ],
  "transfer": {
   "task": "Trace these fictional input records with capacity 3: accept, tick, accept, timeout, accept, accept. State accepted IDs, retained IDs and eviction count.",
   "input": "Rows 1 through 6 in the written order; no other faults.",
   "hint": "Write actual input row numbers first; then keep the last three admitted IDs.",
   "check": "Accepted IDs 1, 3, 5, 6. Retain 3, 5, 6; evict 1 record. Timeout count=1, tick count=1.",
   "why": "Logical memory policy counts only fully admitted sample events."
  },
  "proof": {
   "artifact": "A ring diagram and an accounting table.",
   "criteria": [
    "Shows wraparound while keeping logical order.",
    "Separates accepted, timeout, reject and eviction counters.",
    "Explains why recent history is not a reliable storage mechanism."
   ]
  },
  "resource": {
   "title": "Zephyr: fixed-size ring queue",
   "url": "https://docs.zephyrproject.org/latest/kernel/data_structures/ringq.html",
   "how": "Read the abstract queue description and compare its fixed size to this separate recent-history ring. Verify what policy this lab chose instead of assuming the API uses the same overwrite semantics."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g5-m1",
  "gateId": "embedded-g5",
  "path": "embedded",
  "title": "Make a second process consume status honestly",
  "outcome": "Validate the contract between the simulated monitor and a read-only Python display that never renders stale values as current.",
  "minutes": 25,
  "level": "extension",
  "prerequisites": [
   "Understand freshness and last-known versus current values.",
   "Have Python 3 for this optional adapter; no ROS stack, device simulator or network setup required."
  ],
  "concepts": [
   {
    "term": "Producer",
    "meaning": "The component that writes observations: monitor in this lab."
   },
   {
    "term": "Consumer",
    "meaning": "The independent display interpreting the annotated record."
   },
   {
    "term": "Schema",
    "meaning": "A shared contract for field names, types and meaning."
   },
   {
    "term": "Compatibility",
    "meaning": "How old/new producers and consumers can exchange information without reinterpreting data silently."
   }
  ],
  "theory": [
   "The host monitor’s CSV is a simple local message protocol. The producer can retain a diagnostic last-known value on a stale row. Consumers should use semantic status before looking at the number; otherwise they invent accuracy even with a mechanically correct parse. The adapter accepts a fresh normal/high reading, outputs unknown with no number for stale or missing, and labels a rejected input record ignored.",
   "Change a contract on purpose only when both sides understand the field and the testing story. The adapter expects an exact header and a terminating summary, and rejects contradictory rows rather than attempting to infer what the producer meant. This JSON-free example is a file reader, not a ROS node, network subscriber or robust telemetry authenticator. Real pub/sub safety depends on message age, delivery behavior and an explicit stale-data policy."
  ],
  "worked": {
   "input": "The recovery transcript has stale last-known 300 after timeout, fresh 290 later, and a malformed input outcome marked unchanged.",
   "steps": [
    "Pass the transcript to subscriber.py unmodified and compare display rows.",
    "Fresh output includes the valid reading; stale history is hidden from the outward value; rejected input is ignored, not turned into a new status.",
    "Make a copy with a stale row falsely declaring indicator normal. The adapter refuses the transcript and emits no partial display."
   ],
   "expected": "Timeout row 3 -> 3,unknown,NA; recovery row 5 -> 5,high,290; row 9 input reject -> 9,ignored,NA. Contradiction exits 2.",
   "limit": "The adapter validates only its local field/transition contract. It does not simulate an actual message broker, device IPC, strict networking or actuator control."
  },
  "lab": {
   "file": "learner-labs/embedded/subscriber.py",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/recovery.csv > monitor-output.csv\npython3 subscriber.py monitor-output.csv",
   "code": "def interpret(fields):\n    sequence, timestamp, event, outcome, quality, c10, age, cost, indicator = fields\n    if not sequence.isdecimal() or int(sequence) <= 0:\n        raise ValueError(\"bad record sequence\")\n    if quality == \"unchanged\" and event == \"invalid\" and indicator == \"unchanged\":\n        return sequence, \"ignored\", \"NA\"\n    if quality in {\"missing\", \"stale\"} and indicator == \"unavailable\":\n        return sequence, \"unknown\", \"NA\"\n    if quality == \"fresh\" and indicator in {\"normal\", \"high\"}:\n        value = int(c10)\n        if not -400 <= value <= 850:\n            raise ValueError(\"reading outside display range\")\n        return sequence, indicator, str(value)\n    raise ValueError(\"inconsistent monitor state\")",
   "expected": "3,unknown,NA\n5,high,290\n9,ignored,NA",
   "failure": "Using old temperature from a stale row in a display, or forcing through a contradictory state/indicator pair.",
   "fix": "Inspect the four columns together. Use the adapter’s expected header and preserve UTF-8 for the file; PowerShell instructions are in README."
  },
  "guided": [
   {
    "do": "Decide whether display value should come from c10 for typical fresh, stale, missing and invalid rows, before executing either program.",
    "observe": "Only fresh rows may expose a current value.",
    "why": "Diagnostic data and authority to display it are different."
   },
   {
    "do": "Run a monitor and adapter on recovery.csv. Pair rows 3, 5 and 9 by sequence number.",
    "observe": "You can explain unknown, current and ignored output with the source record that caused it.",
    "why": "Two components now agree on the same explicit contract rather than one implicit assumption."
   },
   {
    "do": "Make a copy of the transcript; edit one stale row’s indicator to normal. Do not touch the originals.",
    "observe": "The adapter rejects the invalid transcript instead of silently publishing the other rows.",
    "why": "A negative contract test checks interoperability under disagreement as well as success."
   }
  ],
  "transfer": {
   "task": "Design a three-row mini-case for a consumer who reads quality and indicator first; state intended display for each and a corrupt-case handling rule.",
   "input": "fresh + normal + value 0; stale + unavailable + old value 0; stale + high + old value 0",
   "hint": "Zero is a valid number only in the fresh case; contradictory rows are data errors, not value decisions.",
   "check": "Show normal 0; show unknown with no number; reject the transcript on the inconsistent third form.",
   "why": "The consumer must not replace an explicit producer contract with a guess."
  },
  "proof": {
   "artifact": "A producer/consumer field map and two tiny transcript evidence snippets.",
   "criteria": [
    "Shows one valid zero and one stale row without a visible number.",
    "Includes a contradiction and an observed failure result.",
    "States that a file replay is not ROS throughput or concurrency testing."
   ]
  },
  "resource": {
   "title": "ROS 2 design: deadline, liveliness and lifespan",
   "url": "https://design.ros2.org/articles/qos_deadline_liveliness_lifespan.html",
   "how": "Read the high-level definitions of deadline and lifespan. Compare those terms to this toy policy without equating this CSV design with ROS delivery or runtime guarantees."
  },
  "review": "AI-authored; human review pending"
 },
 {
  "id": "embedded-g5-m2",
  "gateId": "embedded-g5",
  "path": "embedded",
  "title": "Deliver an auditable embedded simulation project",
  "outcome": "Produce a reproducible report with a versioned fixture, intended fixes, independent acceptance cases and clearly scoped evidence.",
  "minutes": 30,
  "level": "extension",
  "prerequisites": [
   "Run the monitor and its Python regression harness on normal and recovery fixtures.",
   "Understand the temperature-state, freshness, timing-budget and history rules."
  ],
  "concepts": [
   {
    "term": "Acceptance case",
    "meaning": "A specific test input, outcome rule, expected observation and scope."
   },
   {
    "term": "Golden trace",
    "meaning": "A fixed manually reasoned transcript used for comparison; update only when requirements change."
   },
   {
    "term": "Capability limit",
    "meaning": "A statement about what a measurement or script cannot establish."
   },
   {
    "term": "Release evidence",
    "meaning": "An artifact another reviewer could rerun, not an unsupported capability claim."
   }
  ],
  "theory": [
   "For a small project, choose one behavior worth demonstrating: preserve the difference between stale and current after a sensor failure, or bound the diagnostic ring. Write the exact record to inspect and the acceptance rule before editing. Start from project.csv, keep the original as the baseline, and derive one separate changed-case file rather than rewriting the golden test to suit a surprising result.",
   "Package only your original notes, synthetic inputs, code changes and commands. A reviewer should be able to compile the program, run your cases, see known failures and understand their limits. Label compiler and operating system, report timing as synthetic accounting, and describe exactly what you left untested. Specialized embedded work may later move to a board; a robotics project may later add a safe simulated message component, but neither is proven by the initial host fixture."
  ],
  "worked": {
   "input": "project.csv contains valid and late samples, one timeout, a time regression, and freshness boundaries after an accepted reading.",
   "steps": [
    "Predict which sample IDs survive and which non-sample rows are not eligible for history.",
    "Run once, record failure dispositions, then rerun from a clean process; compare with your forecast first, not program implementation internals.",
    "Choose one proposed change, run it on a new fixture and write evidence that it fixed or isolated the case without making later events appear accepted."
   ],
   "expected": "Baseline: five accepted samples, one timeout, one deadline miss, one rejected row, two history evictions and retained sample row IDs 6|9|11. Exit 1 is expected for the rejected input.",
   "limit": "A test suite proves only the specified host inputs and these software boundaries. No claim of board timing, sensor accuracy, concurrency, safety certification, or a passed interview."
  },
  "lab": {
   "file": "learner-labs/embedded/test_monitor.py",
   "setup": "Extract the learner kit; change into learner-labs/embedded. Use an installed C++17 compiler; on Windows use the PowerShell/Visual Studio alternatives in README.md. Never install packages just to read the lesson.",
   "command": "./monitor fixtures/project.csv\npython3 test_monitor.py",
   "code": "normal = run(binary, BASE / \"fixtures/normal.csv\")\n        assert_csv(normal, 0, NORMAL)\n        recovered = run(binary, BASE / \"fixtures/recovery.csv\")\n        assert_csv(recovered, 1, RECOVERY)\n        again = run(binary, BASE / \"fixtures/recovery.csv\")\n        assert again.stdout == recovered.stdout",
   "expected": "summary accepted=5 ticks=3 timeouts=1 deadline_misses=1 rejected=1 history_drops=2 recent_sample_rows=6|9|11\nPASS 5 fixture replays",
   "failure": "Accidentally compare logs after changing several inputs, or call a trusted test ‘passed’ despite confusing a controlled exit 1 with a compile error.",
   "fix": "Keep original and variant; explain every expected failure and rerun the test suite against the unchanged baseline contract."
  },
  "guided": [
   {
    "do": "Write an acceptance note for a normal sample, a timeout, an exact deadline and a malformed or out-of-order record before running.",
    "observe": "Each case names a declared input, expected row or counter, and what must not mutate.",
    "why": "Good acceptance rules can be checked by a different person without reading your intent."
   },
   {
    "do": "Compile and run the five-fixture test harness, then execute the separate project fixture and compare your predicted summary.",
    "observe": "The project can have a deliberate exit 1 while the mandatory checks pass; the summary accounts for accepted history.",
    "why": "Scope and exit meaning are part of reproducible engineering evidence."
   },
   {
    "do": "Modify only one case in a new project fixture and add a brief note containing command, prior prediction, observed result and limits. If you ran it alone, say so.",
    "observe": "A reviewer can reproduce the variant and compare it to the baseline, with no invented peer or device verification.",
    "why": "A credible engineering artifact states how evidence was produced and what it cannot justify."
   }
  ],
  "transfer": {
   "task": "Make timing for only row 9 of project.csv 6+4+5 ms. Predict the summary differences and whether row 10's regressing tick is still rejected.",
   "input": "Original row 9 is t3800,temp284,cost 3+4+5. Row 10 is tick t3799. Other inputs unchanged.",
   "hint": "Over-budget samples still advance event clock and do not enter recent accepted history.",
   "check": "Accepted=4, deadline misses=2, rejected=1, history drops=1, retained=3|6|11. Row 10 still moves backward from t3800 and rejects.",
   "why": "Testing one variant checks a real edge between admission, chronology and retention policies."
  },
  "proof": {
   "artifact": "A rerunnable artifact: README, original/variant inputs, exact commands, transcript differences, and evidence limitation.",
   "criteria": [
    "Passes the normal, timeout, timing, invalid/reordered and freshness checks.",
    "Describes the variant change and how it changes the counters.",
    "Does not claim hardware, employer, safety compliance or hiring outcome."
   ]
  },
  "resource": {
   "title": "Zephyr: unit and integration testing",
   "url": "https://docs.zephyrproject.org/latest/develop/test/ztest.html",
   "how": "Compare your local unit/integration evidence levels to Zephyr’s test-framework distinctions. Name what additional observation an authorized physical board test would need."
  },
  "review": "AI-authored; human review pending"
 }
];})(typeof window==="object"?window:globalThis);
