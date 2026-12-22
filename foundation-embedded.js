/* True-zero Embedded foundations. Original offline C++ study beside selected free beginner lessons. */
(function(w){"use strict";const bank=w.FieldFoundations||(w.FieldFoundations={});bank.embedded=[
 {
  "key": "fnd-01",
  "gateId": "embedded-g1",
  "title": "Turn a text file into your first running program",
  "minutes": 105,
  "readMinutes": 35,
  "buildMinutes": 70,
  "range": [
   83,
   135
  ],
  "source": {
   "title": "LearnCpp 1.4: Variable assignment and initialization",
   "url": "https://www.learncpp.com/cpp-tutorial/variable-assignment-and-initialization/"
  },
  "sections": [
   "Variable initialization",
   "Initializing multiple variables",
   "Quiz time — Questions #1–3"
  ],
  "support": [
   {
    "title": "LearnCpp 1.5: Introduction to iostream — complete lesson and Quiz time #1–2",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-iostream-cout-cin-and-endl/"
   },
   {
    "title": "LearnCpp 0.7: Compiling your first program — use your actual compiler subsection",
    "url": "https://www.learncpp.com/cpp-tutorial/compiling-your-first-program/"
   }
  ],
  "steps": [
   "Session A, source work before the independent builds: With your tool already installed, complete LearnCpp 1.4 and 1.5. For 1.4 answer Quiz time #1–3 yourself; for 1.5 do #1–2 before opening the author’s answers, including the simple console program rather than reading past it. Record one initial mistaken prediction about initialization/extraction and a corrected observed output, or label it paper-only. 0.7 is the setup reference; use your own compiler subsection and do not charge installation to the estimates.",
   "Start with an empty z01.cpp. Use the iostream chapter’s first output example to reproduce its structure yourself: include iostream, define int main, initialize an integer count with {} and print a line using std::cout. Compile with C++17 using README, then run the generated program. Deliberately remove one semicolon from a copy; look at the first compiler diagnostic, restore it and rerun.",
   "Extend the original file to read one integer via std::cin. If extraction fails or the integer is outside 0–9 inclusive, print invalid and a newline; otherwise print sample <count> and newline. For this step test whole whitespace-delimited inputs, not arbitrary text suffixes; later typed parsing will validate whole fields.",
   "Write predictions for 3, 0, 9, -1, and lamp before checking. Run python3 check_foundations.py 1 z01.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Compare the output, make one fix if needed, then add and run a separate value not listed in the public cases.",
   "Turn away from the example and explain where count lives, why you initialize it even when you plan to read input, and why a valid zero differs from a failed read. Keep exact commands only if you ran them.",
   "Second build from blank in another session: create t01.cpp for a new fictional tray-count service. Read one integer 0–9. Compute a separate initialized variable holding twice the count; print pair <double> and a newline. Failed extraction or out-of-range input prints invalid. Don't copy the original printer: redraw file→input→variables→value→output first. Predict 3, 0 and 9, then run python3 check_foundations.py 1 t01.cpp --transfer (Windows: python). Test an extra invalid input yourself. Compare the observed output to the reading-source exercise and explain which behavior you changed."
  ],
  "artifact": "Original z01.cpp, one compiler and executable transcript, a failing input and a fresh test of your own. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "Write or reconstruct a new single-variable console program that prints one deliberately chosen count twice in two independent runs. Demonstrate one valid zero, one invalid token, and that a syntax error prevents the execute step. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "At entry, be able to point to an ordinary folder and the terminal inside it, or open the in-app terminal primer first. There is no presumed programming knowledge.",
  "moduleId": "embedded-g1-m1"
 },
 {
  "key": "fnd-02",
  "gateId": "embedded-g1",
  "title": "Use if and for to count harmless light labels",
  "minutes": 112,
  "readMinutes": 35,
  "buildMinutes": 77,
  "range": [
   90,
   145
  ],
  "source": {
   "title": "LearnCpp 8.10: For statements",
   "url": "https://www.learncpp.com/cpp-tutorial/for-statements/"
  },
  "sections": [
   "8.10 — For statements",
   "Quiz time — Questions #1–4"
  ],
  "support": [
   {
    "title": "LearnCpp 4.10: Introduction to if statements — complete lesson and Quiz time #1–2",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-if-statements/"
   }
  ],
  "steps": [
   "Session A: Complete the beginner if statements lesson 4.10 before reading the complete for statements lesson 8.10. In 4.10 attempt Quiz time #1–2; in 8.10 answer #1–3 and implement #4 before viewing its supplied answer. Stop before #5 as optional stretch; no need to finish an entire chapter. Write an iteration table, note the n=0 behavior, and run your loop if your toolchain is ready.",
   "Download and extract the learner kit, then open learner-labs/embedded/foundation. README.md includes GCC/Clang and Windows alternatives. Keep the assignment and tests in your own workspace; no network service or sensor is involved. Create an empty z02.cpp. Read the number of labels n; immediately reject input missing or outside 0–8. Initialize dark and bright to 0. Loop exactly n times, reading a fresh flag each time: 0 adds one to dark, 1 adds one to bright, and anything else or failed input prints invalid and exits without a partial summary. With no failure, print dark <number> bright <number> plus newline.",
   "Before running, trace 4 0 1 1 0 using an index, current flag and both counters. Repeat for zero inputs and two identical flags. Demonstrate the loop never runs for n=0, and use the common failure n=3 with just two flags to prove the third iteration detects missing input.",
   "Run python3 check_foundations.py 2 z02.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Draw n+1 iterations on paper once to see the off-by-one error, then verify your code does not do it. Create a new case with eight flags, count them by hand, and run it. Add exactly one malformed flag to a separate copy and check that the partial result is not printed.",
   "Explain which check is a single condition and which is repeated. Keep a plain case count and do not describe these fictional light observations as sensor measurements.",
   "Second build from a fresh file t02.cpp: read n in 0–8, then n already bounded small synthetic brightness counts 0–9. Count low <4 and clear ≥4; failed extraction, count or range error prints invalid without a partial summary. Success prints low <count> clear <count>. Test at the exact threshold 4 and a zero-item fixture. Run python3 check_foundations.py 2 t02.cpp --transfer (Windows: python) plus one n=8 test you design; explain how the input differs from binary flags."
  ],
  "artifact": "z02.cpp, three counter traces including n=0, and a simulated bad/short-input transcript. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "For an independently chosen six-flag fixture, predict both counts, run, and then replace exactly one early flag by an invalid value. Explain why the loop stops and no successful partial summary appears. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "Can compile and run a one-file program, initialize two variables, and distinguish an input error from a valid zero count.",
  "moduleId": "embedded-g1-m1"
 },
 {
  "key": "fnd-03",
  "gateId": "embedded-g1",
  "title": "Break one decision into a function with inputs",
  "minutes": 123,
  "readMinutes": 43,
  "buildMinutes": 80,
  "range": [
   100,
   158
  ],
  "source": {
   "title": "LearnCpp 2.4: Introduction to function parameters and arguments",
   "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-function-parameters-and-arguments/"
  },
  "sections": [
   "Function parameters and arguments",
   "How parameters and arguments work together",
   "Quiz time — Questions #4–5"
  ],
  "support": [
   {
    "title": "LearnCpp 2.2: Function return values — complete lesson",
    "url": "https://www.learncpp.com/cpp-tutorial/function-return-values-value-returning-functions/"
   },
   {
    "title": "LearnCpp 2.1: Introduction to functions — refresher only if needed",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-functions/"
   }
  ],
  "steps": [
   "Session A: Complete 2.2 on returning a value and 2.4 on parameters/arguments before writing your own solution. In 2.4 attempt its original #4 function and #5 full console exercise without looking at the answers, run both where applicable, and record how call arguments bind to private local parameters. If the function/caller distinction is unfamiliar, pause to read 2.1; that refresher is not assumed in the plan time.",
   "Download and extract the learner kit, then open learner-labs/embedded/foundation. README.md includes GCC/Clang and Windows alternatives. Keep the assignment and tests in your own workspace; no network service or sensor is involved. Create z03.cpp from blank. Read measured and target integers; reject extraction or values outside 0–9. Write an int gap(int measured, int target) that returns target−measured when below target, or zero when at/above it. Keep input, validation and printing in main. Print exactly gap <number> plus newline, or invalid on the rejected boundary.",
   "Call gap twice in a temporary local test section with the same arguments; it should return the same value and not modify the caller's variables. Remove temporary extra output from the checked form. On paper explain how a function return is different from printing.",
   "Run python3 check_foundations.py 3 z03.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Deliberately reverse arguments in your own scratch copy and use a non-symmetric test to detect the mistake. Fix the call sites rather than changing the meaning of the function, and rerun every public case.",
   "Invent a new accepted lower-end case and an independently rejected upper-end input. Record the values passed, result returned, and whether the caller displayed an error or normal result.",
   "Second build from blank: write t03.cpp, read two 0–9 synthetic values, and compute absolute distance with a pure function (subtract smaller from larger) and a separate near/far decision helper. Print distance <n> near when ≤2; otherwise distance <n> far. Validate both inputs before the call. Compare (2,5) and (5,2), exact distance 2, and a value outside bounds. Run python3 check_foundations.py 3 t03.cpp --transfer (Windows: python) and one original symmetric pair. Separate the helper’s returned number from the display label."
  ],
  "artifact": "z03.cpp with one pure calculation function, case table for below/equal/above, and a small note about returned versus displayed data. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "Apply the same function to two fresh measured/target pairs and confirm no input variable is changed. Give a separate malformed-input case and demonstrate it is rejected before the calculation. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "Can trace a branch and a bounded loop by hand, and can run one normal fixture and one intentional input failure without conflating it with no compiler.",
  "moduleId": "embedded-g1-m2"
 },
 {
  "key": "fnd-04",
  "gateId": "embedded-g1",
  "title": "Read a fixed array without stepping outside it",
  "minutes": 131,
  "readMinutes": 41,
  "buildMinutes": 90,
  "range": [
   108,
   175
  ],
  "source": {
   "title": "LearnCpp 17.2: std::array length and indexing",
   "url": "https://www.learncpp.com/cpp-tutorial/stdarray-length-and-indexing/"
  },
  "sections": [
   "17.2 — std::array length and indexing",
   "Quiz time — Question #1"
  ],
  "support": [
   {
    "title": "LearnCpp 17.1: Introduction to std::array — complete lesson before 17.2",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-stdarray/"
   },
   {
    "title": "LearnCpp 12.4: Lvalue references to const — read-only borrowing refresher",
    "url": "https://www.learncpp.com/cpp-tutorial/lvalue-references-to-const/"
   }
  ],
  "steps": [
   "Session A: Complete 17.1 and 17.2 on std::array, using the explicitly typed C++17 examples. Before later reading the author’s answer, implement the public 17.2 Quiz time #1 as a self-contained exercise and run it or honestly mark your paper trace. Draw invalid and valid indices for both declared capacity and occupied count. If references are new, read the first read-only binding example in 12.4 and explain what is borrowed.",
   "Download and extract the learner kit, then open learner-labs/embedded/foundation. README.md includes GCC/Clang and Windows alternatives. Keep the assignment and tests in your own workspace; no network service or sensor is involved. Create a blank z04.cpp. Read occupied count n in 0–4; reject other values before indexing. Then load exactly n inputs in 0–9. n=0 prints empty. For a nonempty valid input use a helper taking const std::array<int,4>& and n to find the earliest maximum index. Iterate only known occupied indices; keep the earliest hit by changing the index only on a greater value. Print peak <highest> first <0-based index>, or invalid for input failure.",
   "On a worksheet trace 4 4 8 5 8 and a case with one zero. Identify the final occupied index and the policy for tied maxima. Confirm the read-only helper borrows a currently existing array; it must not store a pointer or reference to use after the caller's object ends.",
   "Run python3 check_foundations.py 4 z04.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Add your own four-value fixture with equal highest values at the first and last positions. Try invalid n=5; it must fail before the attempted fifth input. Compare exact bounds with the happy path instead of checking only the maximum.",
   "Explain whether the external checker proved you used a const reference. The output test alone cannot; include a small code annotation showing how storage and read-only access actually work.",
   "Second build from blank t04.cpp: read n in 0–6 then n fictional labels 0–9 in file order. Use a fixed ten-element seen array, checking range before indexing; emit distinct <ids joined by |> in first-seen order, or distinct NA for an empty list. Any failed/range input prints invalid without partial output. Use a fixed scratch array or output only after validating the entire batch. Predict 6 7 2 7 0 2 9 and your own zero-label variant; run python3 check_foundations.py 4 t04.cpp --transfer (Windows: python). Explain why a duplicate does not increase occupied output and why an ID is not a pointer."
  ],
  "artifact": "z04.cpp, four-cell diagram, a tied candidate fixture and evidence of n=0 and n=5 behavior. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "Use an original exact-capacity input, include two equal maximum values and demonstrate the earlier zero-based position wins. Give a separate rejected count and a valid single zero. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "Can write and call a small pure helper and explain how a parameter can either receive a copy or borrow a value. No pointer arithmetic required.",
  "moduleId": "embedded-g1-m2"
 },
 {
  "key": "fnd-05",
  "gateId": "embedded-g2",
  "title": "Keep a reading inside a small, honest object",
  "minutes": 146,
  "readMinutes": 45,
  "buildMinutes": 101,
  "range": [
   116,
   190
  ],
  "source": {
   "title": "LearnCpp 14.3: Member functions",
   "url": "https://www.learncpp.com/cpp-tutorial/member-functions/"
  },
  "sections": [
   "14.3 — Member functions",
   "Quiz time — Question #1"
  ],
  "support": [
   {
    "title": "LearnCpp 14.2: Introduction to classes — complete lesson before 14.3",
    "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-classes/"
   },
   {
    "title": "LearnCpp 14.5: Public and private members and access specifiers — use the simple public/private examples",
    "url": "https://www.learncpp.com/cpp-tutorial/public-and-private-members-and-access-specifiers/"
   }
  ],
  "steps": [
   "Session A: Work through 14.2 and 14.3, using the C++17-compatible examples rather than newer-language extras. Do the original 14.3 Quiz time #1 separately, without copying the author’s answer. Then read the basic examples for public/private in 14.5. On one page distinguish a class type, an object instance, a method call, and a private field. If the first compile rejects member access, use the diagnostic to name what belongs inside the class, not a reason to make every member public.",
   "Download and extract the learner kit, then open learner-labs/embedded/foundation. README.md includes GCC/Clang and Windows alternatives. Keep the assignment and tests in your own workspace; no network service or sensor is involved. Create z05.cpp with class RoomReading, two private fields for known and retained level, an update method that verifies 0–9 and returns success/failure, a clear method and a readable status method. There is no actual lamp or sensor control; the fixture only commands how a local screen would describe an imaginary reading.",
   "Input begins with n in 0–8, then n simple commands: Q asks for the current status, R is followed by one integer for a new reading, X marks the reading unknown. Print one line per command: ready <value> when known, unknown if it is not, invalid for a rejected R. A rejected update preserves prior state so a following Q still describes the last valid reading. Public tests contain well-formed command letters and values, including deliberately out-of-range numeric readings.",
   "Write a paper trace for Q, R 0, R -1, Q, X and R 5. Highlight where the object’s private fields change and where they do not. Run python3 check_foundations.py 5 z05.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Add your own sequence where clearing twice is harmless and one rejected update is followed by Q.",
   "Keep input/printing separate from update rules so a future repeated fixture can test the object independently. Label clearing an indicator as a state-memory transition, not as a device being powered off.",
   "Second build: write t05.cpp from blank with a small SampleCounter class that owns count and sum. Its add action A n accepts integers -5…5, so zero increments count; out-of-range prints invalid and modifies neither field. Q reports current count and sum; X resets both and reports the empty state. Input starts with 0–8 action count followed by one command per action. After each accepted action print count <n> total <n>; invalid A prints only invalid. Compare a failed addition followed by Q with a genuine reset. Run python3 check_foundations.py 5 t05.cpp --transfer (Windows: python); design and record one original reset-and-recovery sequence."
  ],
  "artifact": "z05.cpp with an explicit class and replay output; include a handwritten before/after state table and one independent rejected update. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "Construct a sequence that records a valid zero, rejects an invalid replacement without changing the label, clears the object, and recovers. Demonstrate how you tested the retained class state without assuming what the compiler or user interface would do. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "Can keep a fixed-size set of values within bounds and pass it to a helper without mutation. Can follow an input branch and explain a validity flag.",
  "moduleId": "embedded-g2-m1"
 },
 {
  "key": "fnd-06",
  "gateId": "embedded-g3",
  "title": "Use small desktop tests to show what your code does",
  "minutes": 123,
  "readMinutes": 36,
  "buildMinutes": 87,
  "range": [
   99,
   163
  ],
  "source": {
   "title": "LearnCpp 9.1: Introduction to testing your code",
   "url": "https://www.learncpp.com/cpp-tutorial/introduction-to-testing-your-code/"
  },
  "sections": [
   "9.1 — Introduction to testing your code",
   "Quiz time — Question #1"
  ],
  "support": [
   {
    "title": "LearnCpp 3.6: Using an integrated debugger: Stepping — complete lesson",
    "url": "https://www.learncpp.com/cpp-tutorial/using-an-integrated-debugger-stepping/"
   },
   {
    "title": "LearnCpp 9.4: Detecting and handling errors — handling errors in functions",
    "url": "https://www.learncpp.com/cpp-tutorial/detecting-and-handling-errors/"
   }
  ],
  "steps": [
   "Session A: Complete LearnCpp 3.6 and 9.1, including the independent 9.1 Quiz time #1 before checking the author’s solution. Reproduce one STEP INTO/STEP OVER encounter in an installed debugger or use an annotated stderr trace to show what a call changed. From 9.4 read only Handling errors in functions to clarify the distinction between invalid input and an internal bug; this is not a recommendation to install another debugger.",
   "Download and extract the learner kit, then open learner-labs/embedded/foundation. README.md includes GCC/Clang and Windows alternatives. Keep the assignment and tests in your own workspace; no network service or sensor is involved. From an empty z06.cpp write a small reading verifier. Read count n in 0–6, then n integers. Add and count only -9…9 inclusive; any well-formed integer outside that range increments a separate rejection counter without changing sum. A failed token extraction prints invalid and no partial summary. Otherwise print accepted <count> rejected <count> sum <sum> plus newline; n=0 yields three zero counts/sum.",
   "Before running, write predictions for one normal mixed-sign case, exact low/high edge readings, one numeric value that is rejected and one malformed token. In a disposable copy deliberately change an inclusive bound to strict and observe which of these tests now detects the problem. Do not remove the failure case to make the output look green.",
   "Run python3 check_foundations.py 6 z06.cpp (Windows: python rather than python3). Use --cases to review the public examples without compiling. Use a trace or debugger to inspect the input and counters immediately before and after the mistaken condition. Repair exactly that condition, rerun all tests, then make one new failing or boundary case without using the public fixture list.",
   "Keep a tiny report with command/output, branch changed, and one untested case. State that this shows host logic on read-only fictional observations, not sampling precision, electrical safety or production behavior. Proceed to the 8 study activities only when you can repeat your own test or honestly record prior evidence.",
   "Second independent program t06.cpp: input starts with 0–8 events; R <integer> is a proposed harmless reading, M is missing, T is synthetic transport timeout. For R in -9…9 print sample <integer>; outside that interval print invalid and continue. M prints missing, T prints timed out; if R's numeric extraction fails, print invalid and stop, preserving the earlier emitted lines. Before running, predict a real 0, a missing event, a fault, and a rejected -10. Run python3 check_foundations.py 6 t06.cpp --transfer (Windows: python). Deliberately introduce a single logic error in your own copy, preserve the failing case, restore it and verify the full rerun. Show why code could pass numerical cases while still mishandling a fault."
  ],
  "artifact": "z06.cpp, pre/post failing and passing output, and an independent normal/boundary/error regression note. Keep your separate publisher-exercise working notes and an original from-blank transfer source with its observed and expected outcomes. Do not copy publisher explanations or count a read as implementation.",
  "checkpoint": "Show the deliberately introduced failure on one edge, restore the implementation, and run a new fixture that distinguishes a rejected value from a legitimate zero and a malformed token. Explain the observations without reading a canned answer. Repeat one boundary in the independently written transfer program and explain the result you actually saw.",
  "entryProof": "Can explain how one object records/clears an observation, and how a rejected input differs from prior valid history. Can separately record the last tested source version and command.",
  "moduleId": "embedded-g3-m1"
 }
];})(typeof window==="object"?window:globalThis);
