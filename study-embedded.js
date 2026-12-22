/* Original beginner-to-intermediate assignments. No third-party exercises are copied. */
(function(w){"use strict";const x=w.FieldStudyUnits||(w.FieldStudyUnits={});x.embedded=[
 {
  "key": "study-01",
  "gateId": "embedded-g1",
  "title": "Make a C++17 program read, decide, and print",
  "minutes": 56,
  "readMinutes": 18,
  "buildMinutes": 38,
  "source": {
   "title": "Harvard CS50x 2026, Lecture 1: C",
   "url": "https://cs50.harvard.edu/x/notes/1/"
  },
  "sections": [
   "Source Code",
   "Conditionals",
   "Functions"
  ],
  "steps": [
   "Read only the first worked compiler example from Source Code, the first if/else in Conditionals, and the first function definition/return in Functions. Harvard’s examples are C and may use a teaching library; this assignment is plain C++17 with <iostream>. On paper label source, executable, input and output before building.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. Create an empty u01.cpp. Add #include <iostream> and one int main() function. Print a line, compile using the README, run the executable, then make a deliberate syntax typo and record the first compiler diagnostic before fixing it. A compile error is not a test of user input.",
   "Replace the throwaway print with two integer variables for observations. Read both from standard input, check that extraction succeeded, and require each input in 0–100 inclusive. Define a small int combine(int a, int b) that returns the sum only after main validates the inputs. Print exactly sum <number> plus a newline; for any invalid input print invalid plus newline and exit 0. The printed labels are part of your interface.",
   "Write expected outputs for 3 7, 0 0, 100 100, -1 7 and 3 word before running. Run python3 verify_study.py 1 u01.cpp (Windows: python instead of python3). Review the failed row, change the smallest relevant condition and rerun the complete cases; add your own accepted or rejected case.",
   "At the next session, hide your prior source. Explain where a value enters, where a branch accepts it, where a function computes a result, and where a line leaves. Recreate one of the pieces from memory, then compare against the runnable file."
  ],
  "artifact": "u01.cpp, exact compiler/run command, pass/fail transcript, and a three-line account of build error versus rejected input.",
  "checkpoint": "Without reusing a worked answer, change the task to accept two signed counts from -10 to 10. Predict and demonstrate that -10 10 is accepted, -11 0 is rejected, and the result is printed as agreed.",
  "entryProof": "Can open a terminal in a chosen folder, distinguish a file from a command, and run a command that prints a version. If not, complete the short foundations exercise first and mark that preparation as paper-only if you did not run code.",
  "moduleId": "embedded-g1-m1"
 },
 {
  "key": "study-02",
  "gateId": "embedded-g1",
  "title": "Read a bounded array and compute evidence from it",
  "minutes": 62,
  "readMinutes": 16,
  "buildMinutes": 46,
  "source": {
   "title": "Harvard CS50x 2026, Lecture 2: Arrays",
   "url": "https://cs50.harvard.edu/x/notes/2/"
  },
  "sections": [
   "Arrays"
  ],
  "steps": [
   "Read the initial array examples in Arrays. Point out an array’s capacity, the occupied count and the last valid index. Rewrite one sum as a paper trace with index/value/total columns. Fixed capacity means useful memory bounds here, not automatic validation of input.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. Create a new u02.cpp with a fixed six-element std::array<int,6>. Read n first. If it is unavailable or outside inclusive 0–6, print invalid exactly and exit 0 without loading values. Treat n=0 as empty. Read n integers; if a required integer is absent or outside -50…50, print invalid. Never index before validating the count, and do not use a vector to hide the fixed bound in this assignment.",
   "Write functions that compute the sum and maximum from occupied elements. Start maximum from the first admitted value rather than a guessed 0; keep the empty case in main. Produce one line count <n> sum <sum> max <max> or empty. Test a list of all-negative values so starting from zero cannot pass unnoticed.",
   "Predict 4 3 -4 0 7, 3 -9 -4 -7, zero, capacity overrun and a short input. Run python3 verify_study.py 2 u02.cpp (Windows: python instead of python3). Add a genuine exact-capacity case with six values and one invalid value between valid neighbors. Save both expected and observed results, including any corrected off-by-one loop.",
   "After a short break redraw the same loop for occupied count 1, then create a separate tiny fixture where the maximum occurs at the last occupied index. An array listing all six cells is not proof all six are meaningful."
  ],
  "artifact": "u02.cpp and a before/after transcript for an all-negative bug or a boundary your first test caught.",
  "checkpoint": "Demonstrate your new six-value fixture and a seven-value count. Show that six reads remain in range, seven is rejected before indexing, and the all-negative maximum comes from the input.",
  "entryProof": "Can compile one small console source, read integers with std::cin, branch on rejection, and make a function return a value; demonstrate with one case from Unit 1.",
  "moduleId": "embedded-g1-m2"
 },
 {
  "key": "study-03",
  "gateId": "embedded-g1",
  "title": "Make typed measurements reject unsafe text",
  "minutes": 63,
  "readMinutes": 17,
  "buildMinutes": 46,
  "source": {
   "title": "ISO C++ Working Group paper P0067R5: Elementary string conversions",
   "url": "https://www.open-std.org/jtc1/sc22/wg21/docs/papers/2016/p0067r5.html"
  },
  "sections": [
   "Introduction",
   "Existing approaches"
  ],
  "steps": [
   "Read the Introduction’s conversion interface and the small contrast at the beginning of Existing approaches; this is an official design paper, not a tutorial you need to digest end to end. Write in your own words what a parse pointer and error code tell you. The lab convention is a signed integer number of tenths of a degree, not a decimal float supplied by users.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. In a fresh u03.cpp, read one entire line with std::getline. With std::from_chars into an int, reject empty input, conversion error, a returned pointer before the end, or a parsed value outside inclusive -400 to 850. Print c10 <parsed integer> and newline on success, otherwise invalid and newline. Require a whole ASCII decimal field; do not read a numeric prefix or infer a missing number as zero.",
   "Test before editing code: calculate what integer 295 means, and decide whether -400, 850, -401, 29C and a huge digit string are parseable and within policy. Keep parse failure separate in your notes from successful parse with domain rejection, even though both share the CLI rejection label.",
   "Run python3 verify_study.py 3 u03.cpp (Windows: python instead of python3). Add two original cases that isolate checking every character from checking the temperature bound, such as a valid negative integer with a suffix and a well-formed signed integer 851. Fix one incorrect branch, then run the entire set again.",
   "As a follow-up, diagram which object owns the input string and which copy of the number persists after that string is replaced. Explain why retaining a view of an old line would not demonstrate an owned measurement."
  ],
  "artifact": "u03.cpp, normal/boundary/malformed test table, and a parsing-versus-unit diagram.",
  "checkpoint": "Present one input that parses fully but is out of range, one that starts with digits but cannot be accepted, and one true zero. Run all three, naming which check fires and why a full parse matters.",
  "entryProof": "Can set a value from user input and test conditions before using it; can explain an array bound and distinguish an occupied value from a spare cell.",
  "moduleId": "embedded-g1-m2"
 },
 {
  "key": "study-04",
  "gateId": "embedded-g2",
  "title": "Write a state machine with real boundaries",
  "minutes": 63,
  "readMinutes": 16,
  "buildMinutes": 47,
  "source": {
   "title": "Zephyr State Machine Framework",
   "url": "https://docs.zephyrproject.org/latest/services/smf/index.html"
  },
  "sections": [
   "Overview",
   "State Creation",
   "State Machine Creation"
  ],
  "steps": [
   "Read Overview, the first simple state-definition paragraph in State Creation, and the initial-state material in State Machine Creation. Do not install Zephyr. Draw Normal and High as plain boxes, and put the entering and leaving conditions on arrows. Explain why a state cannot be re-created from the latest measurement alone.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. Create an empty u04.cpp. Input starts with an n in 0–6 and n already validated signed c10 readings; the advertised cases provide complete valid inputs. Start normal. Implement a pure transition function taking previous latch and current c10: high at ≥300; normal at ≤280; otherwise carry the previous latch. After every input write normal or high on its own line. Add separate invalid-input handling in your own test if you choose an extended contract.",
   "Before running, predict 299,300,281,280 and another sequence where 290 is preceded once by normal and once by high. Explain the two different results for the same reading, then compile and compare.",
   "Run python3 verify_study.py 4 u04.cpp (Windows: python instead of python3). If the exact equality case fails, identify which inequality owns the correction. Then make an independent fixture that crosses the lower edge twice at different prior states and test from a clean process.",
   "At the end record one time the latch correctly did not change, and one changed state. Discuss how you would label stale data separately from high/normal, before reading the later freshness exercise."
  ],
  "artifact": "A transition table, u04.cpp and two independent event histories showing the same in-band input with different outcomes.",
  "checkpoint": "Using a new sequence with both exact thresholds and an in-band value that appears twice, predict the full output, run it and show which previous state changed the result.",
  "entryProof": "Can compile and test a beginner program with two named functions; can interpret c10 and articulate why inclusive endpoints matter.",
  "moduleId": "embedded-g2-m1"
 },
 {
  "key": "study-05",
  "gateId": "embedded-g2",
  "title": "Find a bug with a reproduction, not a guess",
  "minutes": 62,
  "readMinutes": 16,
  "buildMinutes": 46,
  "source": {
   "title": "Harvard CS50x 2026, Lecture 2: Arrays",
   "url": "https://cs50.harvard.edu/x/notes/2/"
  },
  "sections": [
   "Debugging"
  ],
  "steps": [
   "Read the first print-debugging example from Debugging and the description of stopping at a line to inspect state. The source may show a course-provided debugger; use ordinary local output or a debugger you already have. This assignment does not require an extension or cloud account.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. Copy u05_seed.cpp to u05.cpp, keeping the original. Its contract: read one integer; print high for ≥300, normal otherwise; print invalid for nonnumeric input. Predict 299, 300, and 301 before running. Compile with -Wall -Wextra -Wpedantic, and note whether warnings report a requirements mistake.",
   "Run python3 verify_study.py 5 u05.cpp (Windows: python instead of python3). The supplied seed is expected to disagree with one example. Reproduce it with one input, make a temporary trace to stderr showing c10 and the branch decision, or use an existing debugger to inspect the condition. Do not contaminate stdout with diagnostic text.",
   "Change only the responsible comparison in your copy; rerun the checker and your own additional value. Save the smallest diff, observed before/after summary, and which cases you deliberately did not change. Compiling without warnings is necessary when you rely on those checks, but cannot replace verifying an expected output.",
   "Next session, from an empty u05_transfer.cpp, implement a similar stated rule: score at least 12 passes, otherwise revise. Write and run your own tests at 11, 12 and 13; do not count the fixed seed as completing this fresh transfer task."
  ],
  "artifact": "Minimal diff in u05.cpp, observed 4/5 then 5/5 cases if you ran them, plus your original u05_transfer.cpp from the fresh task.",
  "checkpoint": "Show the initial failing boundary and corrected output, then defend why changing printed words rather than the boolean condition would not fix the underlying result. If paper-only, label which tests did not execute.",
  "entryProof": "Can inspect exact integer conditionals and reproduce one boundary failing in a console program. Know where stderr differs from stdout, or look that up in your terminal help before the trace.",
  "moduleId": "embedded-g2-m1"
 },
 {
  "key": "study-06",
  "gateId": "embedded-g2",
  "title": "Prove when a sample becomes old",
  "minutes": 67,
  "readMinutes": 18,
  "buildMinutes": 49,
  "source": {
   "title": "Zephyr Time Utilities",
   "url": "https://docs.zephyrproject.org/latest/kernel/timeutil.html"
  },
  "sections": [
   "Overview",
   "Representation Transformation"
  ],
  "steps": [
   "Read the Overview’s distinction between an uptime count and civil time, and the first worked representation distinction in Representation Transformation. Use only the concept of relative monotonic time in this exercise. No platform clock or real 2,500 ms delay is needed.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. Create a fresh u06.cpp that reads a last-sample token (either NA or an integer) and a now token. Parse only ASCII decimal 0–86,400,000 in the bounded replay, fully consumed; an invalid token means invalid. NA with valid now means missing. With a sample, a now earlier than last counts as invalid; do not subtract unsigned integers first.",
   "For a valid ordered pair compute age=now−last in ms. Print fresh <age> below 2500 and stale <age> from 2500 inclusive. Make a small compute function and a separate input adapter. Write exact predicted results for 400 400, 400 2899, 400 2900 and 400 399 on paper.",
   "Run python3 verify_study.py 6 u06.cpp (Windows: python instead of python3). Make your own second pair straddling the exact boundary using a different last input, then add a negative timestamp and show neither creates a bogus huge age. Add a note explaining why sleep-based tests would make this exercise slower and less reproducible without adding necessary evidence.",
   "Finish with a hand-drawn diagram connecting observed-at, evaluation time, duration and freshness. Keep the declared clock origin/scope on the page."
  ],
  "artifact": "u06.cpp, measured local test output only if executed, and a labelled timeline with the exact age boundary.",
  "checkpoint": "Predict and run two cases separated by 1 ms at a new last-sample time. Add a valid current zero-age case and an invalid older-now case; explain why age depends on ordering.",
  "entryProof": "Can use whole-field integer conversion and test an inclusive boundary; can explain the difference between a value and a flag.",
  "moduleId": "embedded-g2-m2"
 },
 {
  "key": "study-07",
  "gateId": "embedded-g3",
  "title": "Replay missing, failed and recovered observations",
  "minutes": 75,
  "readMinutes": 20,
  "buildMinutes": 55,
  "source": {
   "title": "Zephyr Test Framework",
   "url": "https://docs.zephyrproject.org/latest/develop/test/ztest.html"
  },
  "sections": [
   "Quick start - Unit testing"
  ],
  "steps": [
   "Read the opening unit-test discussion and one simple test case in Quick start - Unit testing. You will not run Zephyr. Divide tests into state logic using a fake input and future board tests that would need an actual device; do not quietly equate them.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. From an empty u07.cpp keep a small state: last event time, optional last good reading/time, and fault active. Input begins with a count, then records sample <ms> <c10>, timeout <ms>, or tick <ms>. Advertised inputs use 0–20 records, recognized names and valid c10 sample values; backward timestamps are intentionally possible. A backward timestamp prints rejected and changes nothing.",
   "On a valid sample update the owned last good reading and time, clear fault and print fresh. A timeout sets fault, not a measurement, and a tick changes no remembered sample. For timeout or tick: if no sample print missing; otherwise print stale if a fault is set or the last good sample age is ≥2500; otherwise print fresh. Show one output line for every record and preserve ordered ties.",
   "Test in two sessions: first build the cold and normal sequence, then add timeout and recovery. Predict these events independently: empty → true zero at t10 → timeout at t20 → new -10 at t30; exact output at t2529 and t2530. Run python3 verify_study.py 7 u07.cpp (Windows: python instead of python3). Add an out-of-order event of your own and confirm later valid records still work.",
   "Make a small table with event, prior state, next state and evidence for every failed path. If you did not compile it, label the table as a paper model and list unperformed steps."
  ],
  "artifact": "u07.cpp, reproducible success and timeout/recovery transcripts, and a state trace with a valid zero.",
  "checkpoint": "Give a new five-event fixture producing both missing and stale, then recovery. Run the code and point to the one event that legitimately made the measurement fresh again; show that an out-of-order row did not.",
  "entryProof": "Can compute age with a fake clock and explain why a valid integer zero differs from absence; can branch without changing unrelated state.",
  "moduleId": "embedded-g3-m1"
 },
 {
  "key": "study-08",
  "gateId": "embedded-g5",
  "title": "Build a tiny bounded telemetry report",
  "minutes": 89,
  "readMinutes": 22,
  "buildMinutes": 67,
  "source": {
   "title": "Zephyr sys_ringq Data Structure",
   "url": "https://docs.zephyrproject.org/latest/kernel/data_structures/ringq.html"
  },
  "sections": [
   "Overview",
   "Instantiation & Usage",
   "Concurrency"
  ],
  "steps": [
   "Read the short Overview and Instantiation & Usage discussion, then the Concurrency subsection; take only the fixed-capacity storage principle. You will implement a different recent-history policy with one sequential reader and must not claim the same behavior as an OS ring queue or prove thread safety.",
   "In learner-labs/embedded/study use README.md for setup. The optional stdlib checker compiles your chosen file on your own computer; no hardware. From an empty u08.cpp read 0–16 records, each with simulated read, process and publish times in 0–1000. Supplied cases give valid complete records. Form one function that classifies an admitted serial cost <=12 and one that updates an array of fixed capacity 3. Non-admitted records have no retained ID; append admitted input row IDs and evict oldest when full. Input row IDs start at 1.",
   "Print one line: kept <count> rejected <count> last <ids with | separators or NA> dropped <count>. Before implementation compute a normal case with four accepts and one miss, a no-admissions case, and a cost at 12 versus 13. Be explicit that timing entries come from known fixtures; don’t delay the real process or measure shell runtime.",
   "Run python3 verify_study.py 8 u08.cpp (Windows: python instead of python3). Trace one complete wrap by hand and compare chronological order with the backing array. Choose an original fixture with at least five admits, one miss and visible wrap; provide the predicted and observed ordered IDs. Check conservation kept = retained size + evictions for the same run.",
   "Second session: run the same fixture twice from clean processes. Record exactly one small change to a stage cost and rerun; compare admitted IDs and failure count while other inputs stay fixed. Write a README with environment/command, affected value, known limit, and next authorization/physical evidence needed if anyone later proposes board validation. Then open the full capstone or from-blank build challenge, keeping your own code separate from any reference."
  ],
  "artifact": "u08.cpp, one original edge fixture, repeated transcript, and a short reproducibility README separating trial costs from real timing.",
  "checkpoint": "On a different sequence made from scratch, demonstrate a wrap, one exact-budget admission and one over-budget discard. The observer must be able to rerun it and independently derive the ordered retained IDs and all counts.",
  "entryProof": "Can accept/reject readings independently of status and replay the same fake timestamps twice. Can use a fixed array and describe why its capacity is independent of the number of input records.",
  "moduleId": "embedded-g5-m2"
 }
];})(typeof window==="object"?window:globalThis);
