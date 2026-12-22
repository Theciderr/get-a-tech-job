/* True-zero primary-publisher foundations. Original Fieldwork builds do not reproduce course assignments. */
(function(w){
"use strict";
const py="https://cs50.harvard.edu/python/";
const sql="https://cs50.harvard.edu/sql/";
const ml="https://github.com/DataTalksClub/machine-learning-zoomcamp/blob/main/01-intro/";
const note=(n)=>({title:"Harvard CS50P — Lecture "+n+" notes",url:py+"notes/"+n+"/"});
const wk=(n,title)=>({title:"Harvard CS50P — Week "+n+": "+title,url:py+"weeks/"+n+"/"});
const p=(n,slug,title)=>({title:"Publisher practice: "+title,url:py+"psets/"+n+"/"+slug+"/"});
const sq=(n,slug,title)=>({title:"Publisher practice: "+title,url:sql+"psets/"+n+"/"+slug+"/"});
const r=(title,url)=>({title,url});
const fields=w.FieldFoundations||(w.FieldFoundations={});
const ai=[],data=[];
function add(out,path,count,gate,part,title,readMinutes,buildMinutes,range,source,support,sections,steps,artifact,checkpoint,entryProof){
 const key="fnd-"+String(count).padStart(2,"0"),gateId=path+"-g"+gate;
 return out.push({key,gateId,title,minutes:readMinutes+buildMinutes,readMinutes,buildMinutes,range,source,support,sections,steps,artifact,checkpoint,entryProof,moduleId:gateId+"-m"+part});
}
const A=(...args)=>add(ai,"ai",...args),D=(...args)=>add(data,"data",...args);
const start="Use a new local folder. A free Python 3 install and an ordinary text editor suffice; check python3 --version (Windows: py -3 --version). Save files ending .py and open a terminal in that folder. No cloud editor, submission, account or paid certificate is required for the Fieldwork task.";
const tryPublisher=(names)=>"Publisher practice (separate): attempt "+names+" in your own scratch files with the publisher’s specifications. Use their printed examples as local checks; optional hosted grading or submission is outside Fieldwork. Respect their academic honesty terms; keep publisher assignments out of your public portfolio.";
const c0=wk(0,"Functions, Variables"),c1=wk(1,"Conditionals"),c2=wk(2,"Loops"),c3=wk(3,"Exceptions"),c5=wk(5,"Unit Tests"),c6=wk(6,"File I/O");
A(1,1,1,"Start Python and return a real result",105,110,[175,280],c0,[note(0),p(0,"indoor","Indoor Voice"),p(0,"playback","Playback Speed")],
["Complete Lecture 0 or work through its full notes","Creating Code with Python","Functions","Variables","Def"],
[start+" With the lecture, type and run a one-line print in a blank file. If the terminal can't find the file, list your folder before changing the code.",
tryPublisher("Indoor Voice and Playback Speed"),
"Original Fieldwork build: create label_text.py from blank. Design a function that receives one invented support-queue label, trims its outer spaces, turns it to lowercase, and returns both its normalized form and its character count. The function should return rather than print; print the result from a short caller.",
"Run it twice with fictional inputs. Deliberately make the caller print the function object instead of calling it: record the unexpected result, determine where parentheses belong, and fix it. Your own new input must reproduce the corrected behavior."],
"Own label utility, original normal/empty result and genuine first-unexpected-output/fix transcript.",
"From a new terminal, input '  RUSH ' produces normalized 'rush' and count 4; whitespace-only returns empty string with count 0.",
"Prior evidence: recreate a two-value Python function from blank, run it via a terminal, and explain the difference between the function object and its returned result.");
A(2,1,2,"Program explicit branches before building AI",100,120,[175,290],c1,[note(1),p(1,"deep","Deep Thought"),p(1,"bank","Home Federal Savings Bank")],
["Complete Lecture 1 or its full notes","if Statements","Control Flow, elif, else","Boolean expressions"],
["Write a three-row decision table while following the lecture. More than one branch can be a valid Python statement, but your table should name the one intended outcome for each input.",
tryPublisher("Deep Thought and Home Federal Savings Bank"),
"Original Fieldwork build: create toy_triage.py without copying either publisher problem. Accept an invented urgency score 0–10 and a separate does-have-evidence flag. Invalid score or missing evidence goes to review; otherwise scores 8–10 go to priority and 0–7 to standard. Define whether a boolean in place of a number is invalid.",
"Add cases for 7, 8, 10, 11 and absent evidence. First use a deliberately too-strict threshold, observe the score-8 failure, and repair it without loosening validation. Make another fixture where missing evidence must win over the high score."],
"Decision table, local Python script and failed-lower-bound versus corrected output.",
"Exactly 8 with evidence routes priority; exactly 7 with evidence routes standard; 10 without evidence and 11 both require review.",
"Show prior original conditional code with a rule table, an equality case and a deliberately failed then repaired check.");
A(3,1,1,"Use loops to turn many toy labels into evidence",100,125,[185,315],c2,[note(2),p(2,"camel","camelCase"),p(2,"coke","Coke Machine")],
["Complete Lecture 2 or its full notes","while","for","Lists","Dictionaries"],
["Trace a for loop on paper with a list of three fabricated statements. Label the data before counting; your code must not redefine the categories in response to a surprising tally.",
tryPublisher("camelCase and Coke Machine"),
"Original Fieldwork build: from a blank file write count_queues(labels) to count routine, urgent and invalid in one pass. Unknown labels should increment invalid, not disappear. Start a second output with the original list length so totals can be reconciled.",
"Use fixtures with repeated urgent, no labels, and an unexpected empty entry. Deliberately reset a tally inside the loop to see a repeated-case test fail; repair and repeat using a newly invented order."],
"Independent loop implementation, branched counter trace and observed repeated-element test failure/fix.",
"For ['urgent','routine','urgent',''], expected urgent2 routine1 invalid1, and all counts sum to four; an empty list returns zeros.",
"Make a clean collection loop, prove counts across repeated and invalid items, and explain where initialization and update belong.");
A(4,2,1,"Catch only the failure you expect",90,115,[165,270],c3,[note(3),p(3,"fuel","Fuel Gauge"),p(3,"grocery","Grocery List")],
["Complete Lecture 3 or its full notes","Runtime Errors","try and except","else"],
["From lecture examples trace where an exception is raised versus where you compare a value. Practice reading the last traceback line and writing down the function and input that led there.",
tryPublisher("Fuel Gauge and Grocery List"),
"Original Fieldwork build: implement read_score(text) in a blank file. Accept an integer in 0–100 only; return a stable review reason on conversion failure or on a range failure. Do not catch all exceptions and do not retry real requests.",
"Test numeric zero, whitespace around a valid number, 'zzz', '-1' and '101'. First leave one malformed input uncaught and save its actual ValueError trace. After fixing it, add a new malformed fixture and verify it does not become a legitimate zero."],
"Original parse function, one traceback and a corrected local transcript with distinct reasons.",
"A bad text input is review: not integer; -1 is review: range; 0 is valid. Correct handling is maintained after the malformed case.",
"Show a prior parser where only a known predictable exception becomes an explicit error and correct zero remains distinct from invalid.");
A(5,3,1,"Write tests that fail for the right reason",90,165,[195,350],c5,[note(5),p(2,"twttr","Just setting up my twttr (first, unless already done)"),p(1,"bank","Home Federal Savings Bank (reopen your Week 1 code)"),p(5,"test_twttr","Testing my twttr"),p(5,"test_bank","Back to the Bank")],
["Complete Lecture 5 or its full notes","assert","pytest examples as reading","Testing Strings","Testing for Exceptions"],
["Follow the whole unit; for Fieldwork implement tests with standard-library unittest or assert, not pytest installation. Use a tiny local function with clear inputs and outputs rather than training a model.",
"Publisher practice: first complete Just setting up my twttr locally (allow another 25–40 minutes unless already done); then attempt Testing my twttr. Reopen your own Home Federal Savings Bank from foundation 2 before Back to the Bank. CS50’s commands assume pytest; if not available, read those commands and rehearse the checks as plain Python assertions. This local adaptation does not count as a publisher submission.",
"Original Fieldwork build: from blank, write count_urgent(labels) that returns the number of urgent labels, refusing non-list or unsupported entries. Write tests for a known pair, empty input, repeated urgent and an unsupported label. Tests must not share a global mutable counter.",
"Deliberately drop the final loop item in your own code and run tests; capture which case fails and the honest observed count. Repair without changing the expectation, run twice, and add one brand-new fixture."],
"Original function with reproducible test command, real failing assertion and repaired suite.",
"Four synthetic labels with two urgent return 2; the edge invalid entry has a tested error; deliberately dropped last element fails an appropriate test.",
"Show a previous self-authored small test module with one controlled first failure, consistent reruns and a tested empty/invalid boundary.");
A(6,1,1,"Take the first real ML course unit and build a toy baseline",75,100,[145,245],
r("DataTalks.Club ML Zoomcamp — Module 1: Introduction to Machine Learning",ml+"README.md"),
[r("Publisher unit 1.1: Introduction to Machine Learning",ml+"01-what-is-ml.md"),r("Publisher unit 1.3: Supervised Machine Learning",ml+"03-supervised-ml.md"),r("Publisher unit 1.5: Model selection",ml+"05-model-selection.md")],
["1.1 Introduction to Machine Learning and 1.2 ML vs Rule-Based Systems (complete selected units)","1.3 Supervised Machine Learning (complete selected unit)","1.5 The Modelling Step (Model Selection Process), complete selected unit","Publisher practice scope: distinguish features and targets; compare rule-based and ML behavior; define train/validation/test boundaries"],
["Follow the four selected publisher units end to end using notes or the publisher's linked lecture for each. The environment setup unit is not required for this local adaptation. Write your own card naming feature, label, prediction and user decision for an imaginary help queue.",
"Publisher practice (separate): use 1.1/1.3 to explain which problem is classification versus regression. From 1.2/1.5 compare one hand-written rule with a train/held-out evaluation on your own paper example before touching your checker.",
"Original Fieldwork build: start from a blank local Python file and author twelve made-up requests and labels. Separate eight training from four held cases before choosing a majority label. Record all held predictions and actual labels; do not change the rule based on held examples.",
"Write an assertion for the number of evaluated examples. Intentionally send one held label into training and show which membership check must fail; repair, run again and explain why this baseline is not a trained production model."],
"Own mini dataset, explicit no-overlap split test, prediction table, first failure and short limits note.",
"An invented held class mix differs from training. The training method guesses one frozen label, reports correct/4, and refuses a split with duplicate IDs across train and held.",
"Show independently runnable prior supervised baseline work with features/targets, two disjoint sets and an intentionally failing leakage-boundary test.");
D(1,1,1,"Start Python with a repeatable row calculation",105,110,[170,280],c0,[note(0),p(0,"faces","Making Faces"),p(0,"einstein","Einstein")],
["Complete Lecture 0 or work through its full notes","Functions","Variables","Calculating","Def"],
[start+" Type one print expression into an empty script and run it using the actual filename. Change the literal and verify your terminal output corresponds to the saved copy.",
tryPublisher("Making Faces and Einstein"),
"Original Fieldwork build: use a new quantity.py. Write a function accepting an integer number of trays and units per tray, returning labeled tray count and total units; start with named variables and an ordinary function call. Use fictional inventory only.",
"Run two input variants including zero trays. Deliberately convert a number to text too early and observe string repetition or wrong type instead of expected arithmetic. Fix the conversion boundary and write an independent numeric fixture."],
"Own local script and a measured wrong-type output followed by correct arithmetic and reset.",
"Three trays of seven returns total 21; zero trays returns total zero and is not treated as missing.",
"Show a separately authored runnable Python function with named intermediate values, actual terminal output and a demonstrated correction of string-versus-numeric behavior.");
D(2,2,1,"Validate a row without guessing at missing values",100,120,[175,290],c1,[note(1),p(1,"deep","Deep Thought"),p(1,"extensions","File Extensions")],
["Complete Lecture 1 or its full notes","if Statements","Control Flow, elif, else","Boolean conditions"],
["Follow the lecture and draw a small decision table before writing code. Include an overlapping case, such as a missing ID with plausible units, to decide which reason should be chosen.",
tryPublisher("Deep Thought and File Extensions"),
"Original Fieldwork build: in a new valid_row.py make a function taking a fictional item ID and integer units. A trimmed nonblank ID is required, amounts 0–20 inclusive are allowed, and missing or out-of-range data must return distinct decisions instead of converting unknown fields to zero.",
"Try empty ID, zero, 20 and 21. Deliberately write a branch that treats zero as missing, capture its failed positive test, repair without weakening the empty-ID test, and rerun with another invented item."],
"Independent row validator, branch table and a before/after error transcript.",
"Valid ID with zero passes; blank or absent ID is rejected; 20 passes and 21 is invalid. An unknown value never silently becomes zero.",
"Demonstrate separate conditions for missing data, valid zero and inclusive upper boundary, with one controlled failing test and transparent recovery.");
D(3,2,2,"Loop through a batch, separate arrivals from accepted counts",100,125,[185,315],c2,[note(2),p(2,"camel","camelCase"),p(2,"nutrition","Nutrition Facts")],
["Complete Lecture 2 or its full notes","while","for","Lists","Dictionaries"],
["Trace iteration from the publisher on a four-item list. Keep one variable meaning per tally and choose where the loop initializes collection state.",
tryPublisher("camelCase and Nutrition Facts"),
"Original Fieldwork build: from blank write batch_summary.py with a list of invented (key, units) pairs. Iterate once, update a dictionary of accepted keys only on valid first appearance, and distinguish duplicates, rejects and accepted. Scope this to same-value duplicates; do not silently overwrite a different amount.",
"Use an ordered fixture with duplicate key followed by a valid record and an invalid record. Deliberately reset the seen keys in the loop so the duplicate is counted twice; capture the bad counts, correct and repeat with reordered fixtures."],
"Original loop program, manual decision trace and actual failing/passing count transcript.",
"Four arrivals with two valid first occurrences, one duplicate and one invalid produce 2+1+1=4, and final accepted facts have two keys.",
"Provide prior batch-loop evidence that advances distinct counters and tests duplicate/reject/empty cases from a fresh start.");
D(4,2,1,"Handle malformed fields and prove the fix with a test",110,175,[220,380],c3,[note(3),wk(5,"Unit Tests"),note(5),p(3,"grocery","Grocery List"),p(3,"fuel","Fuel Gauge (before Refueling)"),p(5,"test_fuel","Refueling")],
["Complete Lecture 3 or its notes","From Lecture 5: assert; Basic testing and exceptions","Publisher practice covers one exception task and one test task"],
["Follow Week 3 as a full beginner exception unit and use Week 5’s assert and exception demonstrations to learn how to check your own result. For Fieldwork use Python's standard unittest or plain assertions, regardless of publisher-runner dependencies.",
"Publisher practice: attempt Grocery List and Fuel Gauge locally; allow 30–45 minutes for Fuel Gauge before you open Refueling, which asks you to split and test that program. If you do not have pytest, read the publisher test procedure and rehearse the boundary cases with plain Python assertions instead. Hosted checking is optional, and the local adaptation is not a publisher submission.",
"Original Fieldwork build: in a blank integer_cell.py implement parse_units(text). Accept integers 0–20 inclusive, distinguish malformed text from out-of-range, and do not catch unrelated failures. Write assertions for zero, 20, blank, negative, and nonnumeric text before you finalize the function.",
"Leave one malformed case uncaught first and save its actual trace and named test. Fix this specific exception and rerun every assertion. Add a new scenario with 21 ensuring the type fix does not waive policy."],
"Original parsing and test files, real red/fix/green transcript and note identifying parse error versus eligibility policy.",
"Malformed cells yield a named parse reason; out-of-range cells yield range reason; legitimate zero stays a value. Tests run from a new local terminal and detect a deliberate range or parsing mistake.",
"Show previously authored parser and independent unit cases with a traceable corrected first failure and boundaries for numeric zero and invalid input.");
D(5,2,1,"Read and write files without losing schema or provenance",95,135,[180,310],c6,[note(6),p(6,"lines","Lines of Code"),p(6,"scourgify","Scourgify")],
["Complete Lecture 6 or its full notes","Reading Files","Writing Files","CSV","DictReader"],
["Follow the full File I/O unit. For each file action explain what path it operates on, which encoding is used, and whether it creates or overwrites a file. Do not use any personal CSV.",
tryPublisher("Lines of Code and Scourgify"),
"Original Fieldwork build: author a four-row fictional parts file with fields code and units, one quoted comma inside code, one blank value and one valid zero. From blank implement a DictReader converter that validates the exact header before creating outputs, and writes a clean CSV plus counts of accepted and rejected rows.",
"Run against the clean header and produce a changed copy with the wrong header. Confirm the old output is not truncated and no new accepted output is written for the wrong header. Introduce one textual number, compare its diagnostics to a file-schema error, and keep both actual outcomes."],
"Own input and output sources, schema-first parser, changed-header no-write and row-rejection traces.",
"Quoted code remains one field, zero remains valid, wrong headers refuse before output, and accepted/rejected counts reconcile with the fictional file.",
"Show a prior from-blank local file converter with explicit schema validation, before/after output paths, and cases for quotes, zero and unreadable rows.");
D(6,1,2,"Take Querying and begin Relating with your own database",145,170,[255,415],
r("Harvard CS50 SQL — Week 0: Querying",sql+"weeks/0/"),
[r("Harvard CS50 SQL — Querying notes",sql+"notes/0/"),r("Harvard CS50 SQL — Week 1: Relating",sql+"weeks/1/"),r("Harvard CS50 SQL — Relating notes",sql+"notes/1/"),sq(0,"players","Players"),sq(1,"moneyball","Moneyball")],
["Complete Week 0 Querying or its full notes","Week 1 Relating: Relationships, Keys, and Joins sections","Publisher practice: Players and Moneyball (complete a locally scoped query for each)"],
["Follow Querying end to end and read the selected Relating sections next. Use a local SQLite shell or Python's built-in sqlite3 from a blank .py; all original Fieldwork data stays in memory, without a cloud database.",
tryPublisher("at least two labeled queries from Players and two from Moneyball, preserving their academic honesty requirements; this is selected practice, not a full submitted problem set"),
"Original Fieldwork build: make two tables for fictional lockers and borrow events. One unknown locker event must remain in the row-level report. Write direct SELECT with WHERE and ORDER BY, then LEFT JOIN and GROUP BY queries. Check table row counts and the grain of each result.",
"Write exact expected IDs and totals for a new three-event fixture, including the unknown locker. First choose INNER JOIN deliberately and observe one missing row, then repair with left join without filtering away the retained NULL. Test that adding a duplicate lookup key is rejected or diagnosed."],
"Own local SQLite setup script, four named queries, row-grain notes, failing/repair transcript and expected totals.",
"Two known lockers and one unknown event preserve all three facts under a left join; grouped and detailed query meanings differ, and an accidental inner join is caught by row count.",
"Show prior executable SQLite SQL with filtering, deterministic order, explicit primary key and missing joined match; explain and reproduce the grain change.");
fields.ai=ai;fields.data=data;
})(window);
