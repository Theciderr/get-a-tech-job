/* True-zero preparation from selected free publisher blocks; not complete courses. */
(function(w){
"use strict";
const od=(slug,title)=>({title:"The Odin Project: "+title,url:"https://www.theodinproject.com/lessons/foundations-"+slug});
const notes=n=>({title:"Harvard CS50P: Lecture "+n+" notes",url:"https://cs50.harvard.edu/python/notes/"+n+"/"});
const problem=(week,slug,title)=>({title:"CS50P Problem Set "+week+": "+title,url:"https://cs50.harvard.edu/python/psets/"+week+"/"+slug+"/"});
function unit(path,i,title,source,support,sections,readMinutes,buildMinutes,range,steps,artifact,checkpoint,entryProof,gateId,part=1){
 return {path,key:"fnd-0"+i,title,source,support,sections,readMinutes,buildMinutes,minutes:readMinutes+buildMinutes,range,steps,artifact,checkpoint,entryProof,gateId,moduleId:gateId+"-m"+part};
}
const b=(...a)=>unit("backend",...a),f=(...a)=>unit("fde",...a);
const backend=[
b(1,"Set up a safe editing and terminal workspace",od("how-this-course-will-work","How This Course Will Work"),
[od("installations","Installations"),od("command-line-basics","Command Line Basics")],
["Foundations · Introduction · How This Course Will Work","Prerequisites · Installations: Supported operating systems and Choosing your setup","Prerequisites · Command Line Basics: Assignment"],
20,55,[45,120],[
 "Read the selected introduction and installation options. Identify your existing browser, editor and terminal. Windows learners who only need these local exercises can stay in PowerShell instead of installing a different OS. If you want Odin’s supported full-course Linux setup, choose it separately and do not repartition or replace your OS for this exercise.",
 "Create a new practice folder and an empty note. In the terminal navigate into the folder, print your working directory (pwd or Get-Location), list only its contents, then open the note in your editor and save a two-line description. Observe which file the terminal sees.",
 "Rename the note inside the practice folder, reopen it and verify the contents are unchanged. Try listing the old filename to observe a not-found error. Diagnose working directory versus filename before changing anything.",
 "Create a sibling scratch folder next to the first one, and save a differently named note inside it. From a fresh terminal navigate to each known folder and verify its distinct file. Save the actual commands; no other track, site, account, VM or remote publication is required."
],"A small scratch working folder and an observed command transcript with resulting files.","Find the intended working folder from a fresh terminal, identify the renamed note, and distinguish the former filename error from a failed editor save.","Show an actual edit/save and terminal navigation in a scratch folder with this machine’s commands; demonstrate where the file lives.","backend-g1"),
b(2,"Track changes locally with Git",od("git-basics","Git Basics"),[],
["Git Basics · Assignment · Before you start!","Create the repository","Use the Git workflow","Modify a file or two"],
22,68,[60,135],[
 "Read the selected Git Basics assignment. The upstream example creates a GitHub repository; here work in a fresh local scratch project with git init. Run git status first and verify the working directory before staging.",
 "Create a tiny project README and a separate untracked draft. Stage only README and inspect the cached diff; commit the approved change with a meaningful local message. If a local identity is needed, set it only for this toy repo, not globally or on another account.",
 "Change a reviewed line. Compare unstaged and staged diffs, deliberately stage the draft, then unstage just the draft while keeping its file. Commit only the reviewed addition and check git show.",
 "Use a different small folder or a second isolated local implementation to repeat the workflow independently. Record the error caused by checking outside the repository and identify the correct directory."
],"Two commit records, one staged diff, and recorded recovery from an accidental staging action.","Commit one intended change and prove the unrelated draft remains present but untracked; recover a wrong-directory error without making external changes.","Show an original local repository with inspected diff, precise staging, one commit and an untracked-file example.","backend-g1"),
b(3,"Create the Recipes site with semantic HTML",od("recipes","Project: Recipes"),
[od("introduction-to-html-and-css","Introduction to HTML and CSS"),od("html-boilerplate","HTML Boilerplate")],
["HTML Foundations · Introduction to HTML and CSS","HTML Boilerplate","Project: Recipes · Iteration 1: initial structure","Iteration 2: recipe page","Iteration 3: recipe page content","Iteration 4: add more recipes"],
30,115,[95,210],[
 "Read the selected HTML foundations and Recipes iterations. Start with an empty index file and no copied solutions. Build a valid document with language, title, one clear h1 and a list of relative links.",
 "Write your own original recipe or public-domain text with permission. Add two small recipe pages (one can be short), each with ingredient list, ordered steps and a return link. Skip images if rights are uncertain; if adding an authorized image, include useful alternative text.",
 "Open the site from disk and navigate with keyboard only. Intentionally change one link path to reproduce ‘file not found’, restore it and confirm both directions. Save two local commits: base page and added recipe pages.",
 "Apply the same document structure to an original feature notes page (e.g. two sample workflows) rather than submitting a second recipe clone. Check heading hierarchy and relative navigation in a fresh directory copy."
],"Locally viewable linked recipe pages, local history and one independently linked workflow note.","Demonstrate two pages and return paths without host setup; show that a broken link was understood and repaired.","Present an original, semantic three-page local site whose nav works using keyboard and relative URLs.","backend-g1"),
b(4,"Create a readable CSS landing page and adapt its layout",od("landing-page","Project: Landing Page"),
[od("intro-to-css","Intro to CSS"),od("introduction-to-flexbox","Introduction to Flexbox")],
["CSS Foundations · Intro to CSS: Adding CSS to HTML and Selectors","Flexbox · Introduction to Flexbox","Project: Landing Page · Assignment"],
35,165,[130,300],[
 "Read selected CSS and Flexbox fundamentals, then attempt the Landing Page assignment locally. Use your own copy and assets you made or are allowed to use. Build the specified major page groups in HTML before adding appearance; inspect one element with browser DevTools.",
 "Style a separate CSS file with type, box spacing and a flex row. Resize to a narrow viewport, then intentionally introduce a wide fixed-value element, identify the overflow and repair it with wrapping or a flexible measure. Do not treat matching an example exactly as the only check.",
 "Test interactive links at keyboard focus and an enlarged text setting. Save one wide and one narrow view or a note of what you actually observed. Keep text content original; do not upload course reference assets to your own portfolio unless you have permission.",
 "Transfer the structure to a compact app introduction for a fictional local feature. Add a real input/action and ensure it is usable before styling. Compare ordinary and narrow layouts and explain one decision."
],"Local Landing Page, independent small feature introduction, and a layout diagnosis note.","Show the original page groups and a narrow layout without horizontal overflow and with working navigation; reproduce one visible fix deliberately.","Show an independently authored semantic page plus external CSS, a Flexbox arrangement that adapts at narrow width, and a concrete accessibility check.","backend-g1"),
b(5,"Write and test JavaScript rules with Rock Paper Scissors",od("rock-paper-scissors","Project: Rock Paper Scissors"),
[od("fundamentals-part-1","Variables and Operators"),od("data-types-and-conditionals","Data Types and Conditionals"),od("function-basics","Function Basics")],
["JavaScript Basics · Variables and Operators","Data Types and Conditionals","Function Basics · Functions","Project: Rock Paper Scissors · Assignment: Step 2, Step 4, Step 5, Step 6"],
38,137,[120,260],[
 "Read only relevant beginner sections. Make a local HTML file and a separate script from blank, then confirm a harmless console message. Practice a variable, string comparison and function return before implementing the assignment. Use no copied completed project.",
 "Follow the official console-game assignment, beginning with a pure round function whose input choices are explicit. Verify one win, one loss and one tie deterministically, then separately add player input and computer randomness. Record scores across several rounds.",
 "Deliberately reverse a single game rule and find the failed assertion by reusing the same choices, not rerunning random play until it looks correct. Fix it, add a case-insensitive input or invalid choice branch as your own extension and document how it changes the contract.",
 "From blank, build an unrelated deterministic decision function for your later backend workflow, e.g. classify a queued item with a dated threshold. Create tests on both sides and a true boundary; do not reuse the game mechanics as the answer."
],"Local console game and a separate original rule script with deterministic assertions.","Demonstrate win/loss/tie and a fixed failed-and-restored result, then explain the independent function branch on a different bounded example.","Show an original JavaScript script with a function, branching, a small loop, and repeated deterministic test inputs.","backend-g1",2),
b(6,"Build and debug DOM interactions with Etch-a-Sketch",od("etch-a-sketch","Project: Etch-a-Sketch"),
[od("dom-manipulation-and-events","DOM Manipulation and Events")],
["DOM Manipulation and Events · Document Object Model","DOM methods · Query selectors, Element creation, Append elements","Project: Etch-a-Sketch · Assignment"],
35,175,[135,290],[
 "Read the selected DOM lessons. From empty local files, attempt Odin’s grid project. Start with a small grid generated by JavaScript and a class for marked cells. Use a real button to request or apply a new size, following the publisher’s allowed bound rather than generating unbounded nodes.",
 "Run the official assignment’s central interaction: moving across cells marks them. Add an original parallel keyboard control, such as a focusable grid cell that is marked by a key, avoiding hover as the only means of exercising your own proof.",
 "Set two different legal sizes, test an invalid size and reset. Count generated cells and verify no old nodes remain. Deliberately break one append/selector step locally, trace what changes in DevTools and repair it.",
 "Bridge to the Backend journey: from blank make an original local request form with one label, a status message and a fixture response. Show success and rejection without losing the typed draft. The DOM result is not persistence evidence; continue into the local handler to prove storage."
],"Working local grid assignment, reset/size test evidence and a separate request UI.","At two sizes, verify exact node counts and clean reset; demonstrate keyboard action and a distinct local request failure that retains input.","Show an original DOM project that creates/removes nodes, handles and tests events, keeps keyboard interaction possible, and explains state vs saved data.","backend-g1",2)
];

const fde=[
f(1,"Run a Python file and normalize a string",notes(0),[
 problem(0,"indoor","Indoor Voice"),problem(0,"faces","Making Faces")],
["Lecture 0 · Creating Code with Python","Functions","Variables","Def","Problem Set 0 · Indoor Voice and Making Faces"],
25,95,[75,165],[
 "Use an existing local terminal, text editor and Python 3; confirm python3 --version or py -3 --version. Read the selected notes, then start a blank file that accepts one line and passes it through a short named function. Predict the differences between printing and returning.",
 "Attempt the two linked publisher problems separately from blank, following their public specifications. Use only the named problems; skip course account, submission and grading instructions. Write a few local input/output expectations before running and keep your own source.",
 "For your original transfer task, choose a fictional inbound label from a tool, e.g. '  Awaiting parts  '. Normalize only casing and whitespace and return a safe classification. Compare an extra-space case and a blank submission without inventing a valid label.",
 "Rerun your scratch program with a fresh blank input, then print an explanatory status instead of treating a missing input as a known label. Write the run command, one corrected mistake and the exact latest output."
],"Two independent public exercise attempts and a separate synthetic normalization script with observed outputs.","Show input, function, returned value and distinct blank-input outcome on a new fictional label.","Run a Python file without a notebook, define and call a function, and demonstrate intentional behavior for ordinary and empty input.","fde-g1"),
f(2,"Express routing rules with conditions",notes(1),[
 problem(1,"bank","Home Federal Savings Bank"),problem(1,"extensions","File Extensions")],
["Lecture 1 · Conditionals","if Statements","Control Flow, elif, and else","Problem Set 1 · Home Federal Savings Bank and File Extensions"],
25,100,[80,180],[
 "Read the conditional sections and draw a small branch table before coding. Attempt the two selected official problems locally from blank and check against the linked descriptions, not copied peer solutions. Do not use hosted submission for verification.",
 "For a second role-specific script, create your own synthetic message types such as 'request', 'change' and unknown. Make a unique branch for each supported type and an explicit reject route; don’t choose a default that does real work.",
 "Design three boundary inputs independent of the course examples: unfamiliar casing, blank text and a near-match that should be refused rather than accidentally matching a prefix. Use only the normalization you actually specify.",
 "Add a command-line run of every branch and compare actual outcome with the table. Force one first-branch mistake, identify how ordering makes a later branch unreachable, then repair and retest."
],"Table of decisions, executed publisher cases, and original routing script with red/green fixture transcript.","Demonstrate mutually exclusive routing on a new synthetic workflow and prove invalid input never reaches an accepted category.","Show an original condition table and a runnable function with distinct outcomes for two supported types and one refused type.","fde-g1"),
f(3,"Loop over inputs without losing their meaning",notes(2),[
 problem(2,"camel","camelCase"),problem(2,"coke","Coke Machine")],
["Lecture 2 · While Loops","For Loops","Dictionaries","Problem Set 2 · camelCase and Coke Machine"],
32,125,[100,215],[
 "Read the named loop and dictionary sections. Attempt each selected public exercise locally from a blank file. Sketch how iteration progresses and what stops a loop before executing it.",
 "Create your own fictional four-row event list with two known labels, one repeated accepted event and one unknown type. Use a loop to emit one outcome per input and a dictionary to make separate counts. Do not treat repeated deliveries and repeated business effects as the same quantity.",
 "Run an empty fixture and one containing only an unknown type. Confirm the program stops, returns defensible counts and does not invent a successful delivery. When testing a broken loop, keep the loop bounded or interrupt the local run rather than letting it run indefinitely.",
 "On an independently chosen list (e.g. synthetic equipment updates), report how many inputs were seen and why at least one was not usable. Compare the sum of your outcome counts with the input length after each edit."
],"Public exercise attempts plus original list/dictionary analyzer and a reconciled count transcript.","Show a loop processing a new list with an invalid and a repeat, and explain why the two counts differ under your contract.","Demonstrate a bounded loop, a dictionary total, and repeat plus empty input cases on a fresh synthetic fixture.","fde-g2"),
f(4,"Handle invalid inputs without masking bugs",notes(3),[
 problem(3,"fuel","Fuel Gauge"),problem(3,"grocery","Grocery List")],
["Lecture 3 · Runtime Errors","try","else","Creating a Function to Get an Integer","Problem Set 3 · Fuel Gauge and Grocery List"],
32,130,[105,225],[
 "Read the exception examples and attempt the selected official activities on your local input, adapting test invocation but not copying answers. Note the difference between a caught error and the unrelated assumptions you still need to test.",
 "From blank create a narrow converter for a fictional small batch field (pieces or minutes). Design it to return a validated integer or a rejected reason under your contract; use a small try scope for conversion rather than a blanket exception around the main workflow.",
 "Run '0', blank, a fraction, a large number, and malformed letters. Declare whether zero is valid for your chosen field and check the output separately from whether it parsed. Record one failure and its repair.",
 "Choose a second synthetic field and make a missing column and a bad value fail differently. Return enough context for an operator to correct the row but avoid writing an entire input payload to logs."
],"Two selected problem attempts and original converter code plus actual valid/invalid traces.","Show a parse error and a successfully parsed but out-of-range result, with zero behavior justified by the rule.","Provide an independent input adapter using a narrow exception handler and observable rejection for both malformed and out-of-policy values.","fde-g2"),
f(5,"Pin behavior with reproducible tests",notes(5),[
 problem(5,"test_bank","Back to the Bank"),problem(1,"bank","Home Federal Savings Bank (earlier dependency)")],
["Lecture 5 · Unit Tests","assert","Problem Set 5 · Back to the Bank","Problem Set 1 · Home Federal Savings Bank (reuse your own earlier function)"],
26,114,[85,185],[
 "Read the unit test and assert sections. Use your own earlier Home Federal Savings Bank program as the dependency for the linked Back to the Bank exercise. If you follow the publisher's pytest commands you may need that free local package; for this path demonstrate equivalent local behavior with standard library tests if you prefer. This is not a graded submit.",
 "Create a separate test file for your own converter, with a legitimate boundary and one rejected input. An assertion should name the actual result rather than merely showing that code executed. Run tests from a clean subfolder or using deterministic fixtures.",
 "Deliberately change one rule and verify that the recorded relevant test fails, then restore it and rerun. Add an independent assertion that the rejected row did not appear in an accepted list.",
 "Write a short acceptance note for your own fictional operator. Distinguish a scripted contract check from a person agreeing on the workflow; testing a local fixture does not prove adoption."
],"Your public test exercise attempt, actual red→green transcript, and original converter regression tests.","Break and repair the correct rule, then demonstrate that one refusal produces no accepted artifact with a fresh fixture.","Show one prior deterministic test that can be made to fail on a specific behavior, plus a separate unchecked case you plan to test.","fde-g3"),
f(6,"Build an independently checked local CSV import",notes(6),[
 problem(6,"lines","Lines of Code"),problem(6,"scourgify","Scourgify")],
["Lecture 6 · File I/O","open","with","CSV","Problem Set 6 · Lines of Code and Scourgify"],
30,150,[110,250],[
 "Read the File I/O and CSV portions. Attempt the two linked public problems in separate local files from scratch, using fictional inputs or the provided public examples only. Do not submit externally or copy someone’s finished work; verify actual local outputs.",
 "For your role transfer, select an original import (room bookings, club supplies or a fictional equipment list). Create a CSV with known fields, one record with quoted punctuation and one bad or missing value. Starting from an empty file, open with UTF-8 and the CSV library rather than splitting manually.",
 "Write a separate output file in your scratch directory, not back over the original. Count accepted and rejected inputs with row numbers, rerun with an unchanged source, and verify output IDs and counts match. Change one header and diagnose the schema failure before accepting output.",
 "Save a two-minute handoff: exact run command, field map, safe retry note, an operator recovery step, and one limit (e.g. no automatic external delivery). Keep your CSV reader for FDE study-02, where you will receive a new partner contract, adapt its mapping, and verify a handoff someone can follow."
],"Two source-problem attempts plus one original from-blank import, fixed fixture pair, reproducible output and handoff note.","Run a new synthetic CSV containing quotes, invalid rows and a repeated ID; show a reliable count and explicitly report whether you handle or merely flag duplicates.","Demonstrate a local parser and writer with new fixture data, visible failure, repeat behavior and a documented operator correction path.","fde-g3")
];
w.FieldFoundations={...(w.FieldFoundations||{}),backend,fde};
})(window);

