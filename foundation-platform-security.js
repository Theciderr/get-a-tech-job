/* True-zero preparation: selected public publisher courses plus original private practice. */
(function(w){
"use strict";
const r=(title,url)=>({title,url});
const shell=r("Software Carpentry, The Unix Shell: Navigating Files and Directories","https://swcarpentry.github.io/shell-novice/02-filedir.html");
const files=r("Software Carpentry, The Unix Shell: Working With Files and Directories","https://swcarpentry.github.io/shell-novice/03-create.html");
const git=r("Software Carpentry, Version Control with Git: Tracking Changes","https://swcarpentry.github.io/git-novice/04-changes.html");
const gitCreate=r("Software Carpentry, Version Control with Git: Creating a Repository","https://swcarpentry.github.io/git-novice/03-create.html");
const command=r("MDN Learn Web Development: Command line crash course","https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line");
const pro=r("Pro Git: Recording Changes to the Repository","https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository");
const py=(n,t)=>r("Harvard CS50P Week "+n+": "+t,"https://cs50.harvard.edu/python/weeks/"+n+"/");
const note=n=>r("Harvard CS50P Lecture "+n+" notes","https://cs50.harvard.edu/python/notes/"+n+"/");
const problem=(n,k,t)=>r("Harvard CS50P publisher problem: "+t,"https://cs50.harvard.edu/python/psets/"+n+"/"+k+"/");
const unitTest=r("Python standard library: unittest basic examples","https://docs.python.org/3/library/unittest.html#basic-example");
const fileIO=py(6,"File I/O"), condition=py(1,"Conditionals"), loop=py(2,"Loops"), tests=py(5,"Unit Tests");
const odin=r("The Odin Project: How Does the Web Work?","https://www.theodinproject.com/lessons/foundations-how-does-the-web-work");
const http=r("MDN Learn: Overview of HTTP","https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview");
const defense=r("OWASP Developer Guide: Enforce Access Controls","https://devguide.owasp.org/en/04-design/02-web-app-checklist/07-access-controls/");
const blue=r("OWASP Authorization Cheat Sheet: defensive verification","https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html");
const readonly="You can do the selected publisher exercises in a local scratch folder. Hosted submission, accounts, paid credentials and publisher solutions are not part of Fieldwork. Read the publisher's academic-honesty guidance; keep its assignment separate from the original artifact.";
const env="Use a new scratch folder, outside existing projects. Check python3 --version (Windows can use py -3 --version). Run your own .py files from the folder where you saved them, substituting that prefix on Windows. No cloud terminal is needed.";
const chapters=["Navigating Files and Directories: standard paths, pwd, ls and cd","Working With Files and Directories: creating a directory and a plain text file; safe copying/renaming in the scratch folder"];
const platform=[], security=[];
function row(out,path,i,gate,part,title,readMinutes,buildMinutes,range,source,support,sections,steps,artifact,checkpoint,entryProof){
 const gateId=path+"-g"+gate;
 out.push({key:"fnd-0"+i,gateId,moduleId:gateId+"-m"+part,title,source,support,sections,range,
  readMinutes,buildMinutes,minutes:readMinutes+buildMinutes,steps,artifact,checkpoint,entryProof});
}
const P=(...x)=>row(platform,"platform",...x), S=(...x)=>row(security,"security",...x);

P(1,1,1,"Use your own terminal and find the file you saved",45,75,[95,155],shell,[files,command],chapters,[
 "Read the Carpentries navigation lesson and work through its path practice. The publisher examples use a Unix shell; on Windows use PowerShell with Get-Location, Get-ChildItem, Set-Location and New-Item instead of replacing your OS.",
 "Make an empty fieldwork-scratch folder. Create two subfolders, inputs and outputs, then type three fictional request statuses into inputs/batch.txt from a text editor. From the terminal, return to the scratch root and verify the folder and file name.",
 "Find inputs/batch.txt using a relative path and display it with cat (PowerShell: Get-Content). Copy it to outputs/batch-copy.txt; list both and verify that each has the same three lines. Keep all work inside your scratch folder.",
 "Open a fresh terminal in outputs and deliberately try to read inputs/batch.txt. The relative path fails there; check your current folder before changing any file. Repair by returning to the scratch root or spelling the path relative to outputs."
],"A small folder tree plus the actual commands, wrong-folder error, and safe repair.","Starting from a fresh terminal, find and read inputs/batch.txt without typing a private machine path, and prove outputs/batch-copy.txt is a separate file.","Show your own isolated folder tree and a real command transcript that diagnoses the difference between a wrong directory and a missing file.");

P(2,2,1,"Practice local Git before touching a real release",55,85,[110,185],git,[gitCreate,pro],[
 "Creating a Repository: Setting up a local practice repository",
 "Tracking Changes: initial status, first file, first commit, and viewing changes",
 "Pro Git: Viewing Your Staged and Unstaged Changes"
],[
 "Follow the selected Tracking Changes exercise locally, not on an employer project. Check git --version. In a new scratch folder run git init, then make a service.txt with the line demo-build-1 and a separate discussion.txt that you do not want to commit.",
 "Run git status --short, git add service.txt, and git diff --cached. Record which file is staged, then commit with git commit -m 'Record first demo build'. If your scratch repo needs an author, set only local Git config to an invented name and practice@example.test.",
 "Change the build to demo-build-2 and stage service.txt. Change it again to demo-build-3 without staging. Compare git diff and git diff --cached, then commit the already-staged snapshot with git commit -m 'Record second demo build' (no -a). Run git show HEAD:service.txt to verify the saved version is demo-build-2, and git diff to verify demo-build-3 is still only an unstaged edit. Leave discussion.txt untracked.",
 "Deliberately run git status from the unrelated input/output scratch folder you made earlier. If not a repository, compare pwd/Get-Location and find the correct one; do not fix the error by initializing Git in unrelated locations."
],"Two deliberate local snapshots and a transcript separating draft, staged, and committed bytes.","Commit a reviewed new release value and prove a separate scratch file remains untracked using git status and git show; recover once from the wrong folder.","Show a local Git diff and commit from a sandbox and explain the difference between status, staged work, committed work and publication.");

P(3,1,2,"Write a real Python function and branch on a boundary",96,120,[170,280],py(0,"Functions, Variables"),[note(0),condition,note(1),problem(0,"indoor","Indoor Voice"),problem(1,"deep","Deep Thought")],[
 "Complete CS50P Lecture 0 or its full notes: Creating Code with Python, Variables, Def, and Return Values",
 "CS50P Lecture 1: if Statements; elif, else; Boolean expressions",
 "Publisher practice: Indoor Voice as basic input/output, then Deep Thought for explicit branches"
],[
 env,
 "Work through the lecture's small examples. Read the publisher practice statements and attempt a minimal solution locally. "+readonly,
 "Original build: write service_label.py from blank. Define a function that receives an integer response time in milliseconds, returns 'invalid' below zero, 'fast' below 250, and 'slow' at or above 250. Keep input() and print() in the caller, not the function.",
 "Initially try <=250 for the fast label, run 249, 250 and 251, and capture the boundary mismatch. Repair using <250. Also try an integer below zero. Say which branch ran and why."
],"Your independent service_label.py plus one failed and corrected boundary run.","A new terminal calling the program with 249, 250 and -1 yields fast, slow and invalid respectively; passing those values to the function returns labels without requiring interactive input.","Write a pure function and a thin command-line caller from blank, and reproduce one exact-boundary disagreement and verified repair.");

P(4,3,2,"Read a CSV in a loop and retain unknown readings",90,132,[175,280],loop,[note(2),fileIO,note(6),problem(2,"camel","camelCase"),problem(6,"scourgify","Scourgify")],[
 "CS50P Lecture 2 or its full notes: for, lists, dictionaries and iterating through collections",
 "CS50P Lecture 6 notes: with, CSV and DictReader",
 "Publisher practice: camelCase for a loop; Scourgify for separating file input and output"
],[
 "Work through the loop examples and the CSV chapter. Attempt the named publisher practice separately from the independent script. "+readonly,
 "From blank make checkouts.csv with header request_id,status and five rows with fictional IDs, including ok, timeout, error and a blank status. Write count.py using csv.DictReader. Check reader.fieldnames is exactly the intended header before interpreting any rows, and count every status explicitly.",
 "Print ok, error, timeout and unknown counts and the input total. Deliberately rename status to state and verify a clear header error rather than an empty all-green report. Restore the correct header, and distinguish a missing value in one valid row from a malformed file.",
 "Add a new row containing an unfamiliar status. Count it as unknown rather than dropping it or calling it ok, and show that total still equals the four categories."
],"A small local CSV, parser, and clean/malformed/unknown run examples.","Under a correct header, event input total equals the sum of categories including unknown; a renamed header triggers explicit file rejection and emits no normal result.","Build a short local DictReader tool from blank, demonstrate validation before processing, and reconcile blank and unknown values without silently changing successful outcomes.");

P(5,2,2,"Write tests that catch a failure you intentionally introduce",104,141,[195,320],tests,[note(5),note(3),unitTest,problem(3,"fuel","Fuel Gauge (prerequisite)"),problem(5,"test_fuel","Refueling")],[
 "Complete CS50P Lecture 5 or its unit-test notes: assert, testing a function, and organizing separate test examples",
 "CS50P Lecture 3 notes: Exceptions and try/except; implement publisher Fuel Gauge before reading the Refueling specification",
 "Python unittest Basic example; run a named test module from the current folder"
],[
 "Follow the lecture’s simple tests. In a separate scratch directory, read the Exceptions selection and implement Fuel Gauge first. Then read Refueling’s test cases and exercise the precursor locally; the publisher pytest workflow is optional. The original Fieldwork build uses standard unittest.",
 "Create verdict.py with a function should_flag(successes,total). Require integer counts in range, return None if total is zero, and flag if successes is strictly below 90% of total. Create test_verdict.py with a unittest.TestCase and at least three declared results.",
 "Start with a deliberately wrong implementation that flags 9/10. Run python3 -m unittest test_verdict from the correct directory; notice the exact assertion. Repair using the integer comparison successes * 100 < total * 90 rather than rounding a display percentage.",
 "Add a new case with 17/19 successes and a case with zero observations. Re-run without deleting or editing the expected cases after seeing your own output."
],"Implementation and test files, named failing assertion, corrected passing test and one new case.","An independently chosen exactly-90% fixture must not flag; a slightly lower one must flag; missing data must not be declared a pass. Explain which output was first wrong and why.","Produce original test output from a deliberate negative case and the same suite green after a targeted fix. Show the exact comparator you used.");

P(6,1,2,"Explain HTTP and readiness using a safe local model",65,95,[120,210],odin,[http,r("Kubernetes Concepts: Liveness, Readiness, and Startup Probes","https://kubernetes.io/docs/concepts/workloads/pods/probes/")],[
 "How Does the Web Work? read Introduction and follow the Assignment’s client/server reading",
 "MDN Overview of HTTP: Components of HTTP-based systems, Basic aspects of HTTP, and HTTP Messages",
 "Kubernetes Concepts: Type of probe, readiness only (no cluster creation)"
],[
 "Draw a browser, name lookup, connection, proxy and own toy responder. Write the information each arrow supplies and explain why an HTTP 503 might be generated by a responding intermediary rather than the origin.",
 "Make model.csv containing name-result, listener-result, response-code and source. Use five fictitious rows: unresolved name; closed connection; responder 404; intermediary 503; responder 200. Create read_model.py from blank, interpret by the earliest failed boundary and mark the 503 origin unknown.",
 "Add a local setting started=true and ready=false case. Print those facts separately; don’t identify a successful process start as readiness. Deliberately attach a response code to an unreached connection and reject the inconsistent row.",
 "Produce a short exercise transcript for all five valid cases plus your repaired contradictory sixth, and explain what real request evidence would need to be collected by an authorized owner."
],"A request-path diagram and local trace reader separating no reply, HTTP reply, and readiness.","A new toy case returning 503 from a proxy and a second case with no listener must get different labels; neither asserts a failing origin without evidence.","Show a self-authored local example or paper trace that separates process from readiness and labels an intermediary response without drawing unsupported origin conclusions.");

S(1,1,1,"Create a private scratch folder and trace where files go",45,75,[95,155],shell,[files,command],chapters,[
 "Complete the path and directory practice using a local scratch folder you own. The publisher uses a Unix shell; PowerShell learners can use Get-Location, Get-ChildItem, Set-Location and New-Item without switching operating systems.",
 "Create a toy folder with public and private subfolders. Save public/caption.txt with an invented museum caption and private/draft.txt with invented internal notes. Check both with a relative path in the scratch terminal; file names here model purpose, not implemented access control.",
 "Copy only public/caption.txt to a new output folder inside the scratch workspace. List output and verify there is one expected file, not all files from the source. Don’t use a wildcard when the policy needs one named output.",
 "From a fresh terminal try an old or wrong file path, identify the wrong directory versus wrong name, and repair without creating duplicate files in unrelated folders."
],"A fictional folder boundary and four actual navigation/read/copy observations.","Given a second set of synthetic files, deliver only the reviewed caption into a local output folder; a log or directory listing must show the unrelated draft was not selected.","Demonstrate the same limited-file workflow from an own-work terminal and explain why naming a folder private does not itself enforce access control.");

S(2,2,1,"Review a precise local policy diff",55,85,[110,185],git,[gitCreate,pro],[
 "Creating a Repository",
 "Tracking Changes: git status, staging and committing, and inspecting history",
 "Pro Git: Checking the Status of Your Files and Viewing Your Staged and Unstaged Changes"
],[
 "Follow the local version-control exercise in a brand-new practice folder. Check the path before git init. Create policy.txt with one approved fictional rule and draft.txt with an unrelated idea; keep the draft untracked.",
 "Stage only policy.txt and review git diff --cached before committing it. Use a fictional local author if needed, not a remote account or your employer’s repository.",
 "Add an authorized policy wording change to policy.txt, inspect plain git diff and stage only the approved sentence. Accidentally stage draft.txt on purpose; then in this scratch repo unstage just that file with git restore --staged draft.txt. Verify its content remains on disk and is not in the cached diff.",
 "Commit the reviewed change and identify both versions in git log --oneline -2. For each, write one thing the policy permits and one thing it omits."
],"A private two-commit example with an inspected diff and one repaired staging mistake.","From a clean local start, make an intended policy edit and prove an unrelated invented note remains untracked after the commit; distinguish history from current working copy.","Show a local staged diff and named reviewed policy revision, and prove an unrelated original file was not included.");

S(3,1,1,"Write a small policy function and test what it returns",96,120,[175,285],py(0,"Functions, Variables"),[note(0),condition,note(1),problem(0,"indoor","Indoor Voice"),problem(1,"deep","Deep Thought")],[
 "Complete CS50P Lecture 0 or its full reading: Functions, Variables, Def, and Return Values",
 "CS50P Lecture 1: if Statements, elif/else, Boolean expressions",
 "Separate publisher problems: Indoor Voice and Deep Thought"
],[
 env,
 "Follow the publisher’s introductory exercises first. "+readonly,
 "From a blank decision.py define a function accepts_summary(role,state). It should return true only for role editor or reader when the content is explicitly public; all other decisions are false. Put any interactive input in a separate caller; the rule should be directly testable.",
 "Start with the incomplete policy role == 'editor' or state == 'public', test a public item for an unknown role and a private item for editor, and capture the two unexpected outcomes. Repair the logic to require both an allowed role and public state, then retest both expected denials and a real allow on invented data."
],"An independently authored pure decision function and before/after truth table.",
 "A new invented role with a public item must deny; the standard reader with a public item must allow; editor/private must deny. Explain why AND rather than OR matches the stated rule.",
 "Recreate a function with two conditions from blank, show actual command-line outputs, and explain a previously failed false-allow case in your own toy code.");

S(4,3,1,"Read fictional audit events and minimize what leaves the parser",90,132,[175,280],loop,[note(2),fileIO,note(6),problem(2,"camel","camelCase"),problem(6,"scourgify","Scourgify")],[
 "CS50P Lecture 2 or full notes: for loops, lists, dictionaries and traversal",
 "CS50P File I/O notes: open, with, CSV and DictReader",
 "Named publisher practice: camelCase for basic iteration and Scourgify for converting file shape"
],[
 "Work through the loop and CSV examples with fictional input. Keep any submitted publisher problem separate from this original lab. "+readonly,
 "Write invented original audit.csv with exactly event_id,outcome,case_reason,draft_caption columns; no personal details. Create safe_rows.py from blank. Before creating or truncating any output, validate DictReader.fieldnames and read all rows into a staging list. Reject extra or missing fields. For case_reason, None from a short row means it is malformed; an explicit empty string is allowed in this toy policy. Build output dictionaries with exactly the first three keys, not unrestricted copies.",
 "Start with an intentionally overbroad print of a fictional row and notice the caption appears. Replace it with a deliberate field projection. Try a wrong header and then a short row under a correct header; both stop before creating or overwriting a report, with separate file-schema and row reasons. Restore an explicitly empty case_reason cell with its comma and confirm that this valid row is accepted.",
 "Run a valid row with a different invented caption, then a scratch copy with an unexpected added column. Describe what is left out and why. Never read any account exports or actual logs for this exercise."
],"A local CSV parser with fictional input, rejected header case, and minimized output.",
 "A misspelled header and a short row leave previous output untouched. An explicitly empty case_reason cell is accepted, and a new synthetic draft caption still never appears in the output.",
 "Show an original local parser with exact header validation before output, demonstrated rejection, and a retained minimal diagnostic record drawn only from fictional data.");

S(5,2,2,"Make positive and negative tests for an owned defensive rule",104,144,[195,325],tests,[note(5),note(3),unitTest,problem(3,"fuel","Fuel Gauge (prerequisite)"),problem(5,"test_fuel","Refueling")],[
 "Complete CS50P Lecture 5 or full notes: assert and testing your own function",
 "CS50P Lecture 3 notes: Exceptions and try/except; complete publisher Fuel Gauge before Refueling’s boundary tests",
 "Python unittest: TestCase methods, expected results, and running a named suite"
],[
 "Use the lecture to see why a passing test must be able to fail for an actual wrong result. Complete the separate Fuel Gauge precursor from the Exceptions notes before attempting Refueling’s testing exercise. Fieldwork itself uses standard unittest and needs neither hosted grading nor pytest.",
 "Write decision_tests.py from blank against the synthetic policy in your own scratch copy. Create an expected allow for an editor’s own draft, and expected denials for a different owner and a finalized draft. Use unittest.TestCase, one test per expected outcome.",
 "Make one deliberate omission in your own toy rule: leave state out but still check ownership. Run python3 -m unittest decision_tests and observe the failed finalized-case assertion. Restore the state check and rerun the same tests, confirming the valid draft still works.",
 "Add a new case where role has unexpected text and no valid permission. Tag your proof as test-only, not a real user security audit."
],"A defensive local test file, red→green transcript and one new negative check.",
 "A separate caller can run the exact test command and confirm both a named allowed case and a denied case that catches the deliberately omitted condition.",
 "Provide an own-work assertion with observed failed and corrected outputs, and explain what a passing allow and a passing deny each mean.");

S(6,2,1,"Map a trust boundary and defend one ordinary output",72,99,[130,220],odin,[http,defense,blue],[
 "The Odin Project Foundations: How Does the Web Work? read Introduction and the web request assignment links",
 "MDN Overview of HTTP: client/server, intermediaries and HTTP messages",
 "OWASP Developer Guide: Enforce Access Controls — deny by default and verify intended behavior; do not follow offensive material"
],[
 "Draw visitor → local toy service → draft store and draw a separate arrow for a trusted identity fixture. Put a labelled boundary before the stored content. State that a URL parameter is a request, not authority. Work only from fictional inputs; do not send requests anywhere.",
 "Write a local function that returns only a public summary given an allowed actor and published item, otherwise a simple refusal status and no draft body. Separate the permission decision from rendering. Make an approved and a denied unit test.",
 "Begin with an incomplete response projection that includes a fictional staff note after an approved public read. Observe the undesired field in your own test output, repair by constructing an explicit allowed response object, and rerun the approved and refused cases.",
 "Explain the limit to a reviewer: these tests assumed a trusted identity fixture, did not authenticate a real account, and did not prove all routes, logging or data retention."
],"A scoped boundary diagram and one positive/negative defensive test with redacted original output.",
 "A newly added fictional internal field stays absent in approved responses, and a denied response never includes the owned toy draft body. Name which data crossed the boundary and who approved it.",
 "Show a controlled own-code or wholly fictional boundary, one invariant checked, and a run that proves both useful authorized output and the absence of unintended content.");

const foundations=w.FieldFoundations||(w.FieldFoundations={});
foundations.platform=Object.freeze(platform);
foundations.security=Object.freeze(security);
})(window);
