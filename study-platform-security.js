/* Ordered original independent study; all linked reading is public primary material. */
(function(w){
"use strict";
const R={
 python:["CS50P: Lecture 0, Functions and Variables","https://cs50.harvard.edu/python/notes/0/"],
 http:["IETF RFC 9110: HTTP Semantics","https://www.rfc-editor.org/rfc/rfc9110.html"],
 git:["Pro Git: Recording Changes to the Repository","https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository"],
 test:["Python: unittest","https://docs.python.org/3/library/unittest.html"],
 slo:["Google SRE Workbook: Implementing SLOs","https://sre.google/workbook/implementing-slos/"],
 monitoring:["Google SRE: Monitoring Distributed Systems","https://sre.google/sre-book/monitoring-distributed-systems/"],
 incident:["Google SRE Workbook: Incident Response","https://sre.google/workbook/incident-response/"],
 canary:["Google SRE Workbook: Canarying Releases","https://sre.google/workbook/canarying-releases/"],
 auth:["OWASP: Authorization Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"],
 logging:["OWASP: Logging Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html"],
 design:["OWASP: Threat Modeling Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html"],
 ssdf:["NIST SP 800-218: Secure Software Development Framework","https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-218.pdf"],
 nice:["NIST NICE: Occupations, Jobs, and Work Roles","https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/occupations-jobs-and-work-roles"]
};
const platform=[],security=[];
function row(path,rows,gate,part,title,read,build,ref,sections,steps,artifact,checkpoint,entryProof){
 const [sourceTitle,url]=R[ref], gateId=path+"-g"+gate;
 rows.push({key:"study-"+String(rows.length+1).padStart(2,"0"),gateId,title,minutes:read+build,
  readMinutes:read,buildMinutes:build,source:{title:sourceTitle,url},sections,steps,artifact,checkpoint,entryProof,moduleId:gateId+"-m"+part});
}
const P=(...x)=>row("platform",platform,...x),S=(...x)=>row("security",security,...x);

P(1,1,"Open a terminal and calculate a local request rate",25,50,"python",
 ["Creating Code with Python","Functions","Improving Your First Python Program","Integers or int"],
 ["Make an empty fieldwork-platform folder in your file manager, open its terminal, and verify where you are with pwd (macOS/Linux) or Get-Location (PowerShell). Check python3 --version or py -3 --version before proceeding; do not assume Python is installed.",
  "In a plain text editor create rate.py. First save and run print('rate demo') from that folder using python3 rate.py or py -3 rate.py. Replace the greeting with two named values read via int(input(...)): total requests and failed requests.",
  "Compute success as total minus failed. Print the percentage for total=8 and failed=2. Now deliberately try total=0 with no guard and read the final error line. Add a first branch if total <= 0: print('insufficient'); put the division only in else. Also reject negative failed counts or failed > total as invalid.",
  "Re-run cases 8/2, 0/0 and 3/4 and copy outputs from your own terminal, not from the lecture. Omit any installing or path changes unless you actually performed them."],
 "rate.py and a three-case run note, plus the folder and Python command that worked.",
 "From a fresh terminal in that folder, a reviewer can run a changed case 5/1 showing 80%, then 0/0 showing insufficient rather than division failure, and 3/4 showing invalid.",
 "Show your own small script from a fresh shell, a clear terminal-command versus Python-code distinction, and a negative input case that changes the output without crashing.");

P(1,2,"Trace a request to the boundary that answered",18,38,"http",
 ["Section 3.3: Connections, Clients, and Servers","Section 15.3.1: 200 OK","Section 15.5.5: 404 Not Found","Section 15.6.4: 503 Service Unavailable"],
 ["Draw client → name lookup → connection → HTTP reply on paper. Use four fabricated cases only: unknown name, no listener, response 404, and response 503. There is no real host to contact.",
  "Start request_notes.py in your scratch folder. Define each case as a dictionary with name_ok, listening, and status. Write if not name_ok, elif not listening, and else branches returning the distinct boundary names. Print one line for each case.",
  "Deliberately put the 404 status on the no-listener fixture. Preserve the lower-layer failure and print a clear inconsistent-fixture warning rather than claiming that the status was observed. Add a normal 200 outcome after fixing the contradictory fixture.",
  "Give a reader one action per boundary: verify the written fixture name, verify the stated local listener, or inspect the existing application response. Don't generate requests outside your toy case."],
 "Request-layer diagram, script, and five local printed outcomes with one contradiction called out.",
 "A supplied case with failed name resolution and an unrelated 503 value must report a name-layer problem and unobserved HTTP status; a reachable responder returning 503 proves an HTTP response from some component, not that the origin application handled the request.",
 "Present a real or simulated own-work trace where no response and 404/503 are distinguished. If you only have the HTTP status, do not infer which origin component generated it. Label synthetic examples.");

P(2,1,"Keep one release change reviewable in Git",24,48,"git",
 ["Checking the Status of Your Files","Tracking New Files","Viewing Your Staged and Unstaged Changes","Committing Your Changes"],
 ["Create a new disposable folder, not in a school or employer repository. In its terminal verify git --version, and run git init only there. Write release.txt containing demo-1 and a second unrelated file named scratch.txt.",
  "Run git status --short, git add release.txt, then git diff --cached. Confirm scratch.txt is not staged. Commit only release.txt with git commit -m 'Record demo build'. If identity is not configured, set git config --local user.name 'Practice Reviewer' and git config --local user.email 'practice@example.test' in this disposable folder. No remote account is needed.",
  "Change release.txt to demo-2, inspect git diff, and stage it. Before committing, change the file again to demo-3. Predict what git diff --cached shows and what plain git diff shows. Diagnose why the staged snapshot and current editor contents may differ.",
  "Stage exactly the final change if that is your intent, commit with a descriptive revision note, and capture git log --oneline -2 and git status --short. Do not push anywhere."],
 "A local Git history and short release handoff with one staged/unstaged comparison.",
 "In a separate run, create a different pair of file changes; show an unstaged change is not in the committed snapshot, and name the revision that a release gate ought to check.",
 "Show actual local output from two commits, an unstaged vs staged diff, and the specific commit you would choose. A screenshot of an unrelated public repository is not evidence.");

P(2,2,"Make a repeatable release check from a blank test file",25,52,"test",
 ["Basic example","Command-Line Interface","Organizing test code: setUp and tearDown"],
 ["In your scratch folder write check_release.py defining intended_ready(mode, workers). Require a known mode and an integer worker count from 1 through 4. Begin with the incomplete rule that only checks mode.",
  "Create test_release.py that imports unittest and intended_ready. Add a TestCase class with test_good and test_bad_range methods using assertTrue and assertFalse. Run python3 -m unittest test_release from that folder or use py -3 -m unittest test_release. Confirm test_bad_range fails for mode='demo', workers=5 with the incomplete check.",
  "Repair the implementation with an explicit type and inclusive range. Add independent fixture workers=True; the boolean is not a worker count in this contract. Keep tests free from prior run state. Do not remove or weaken the failing assertion.",
  "Run twice from the same files; compare exact outcome counts. Then vary one prerequisite while holding the named artifact and other inputs constant."],
 "Two Python files, a brief red→green transcript, and a list of the accepted/denied examples.",
 "A new test for worker count exactly 4 must pass, and workers=True must fail readiness. Running the same tests twice must not produce different outcomes from residual state.",
 "Produce a local test run showing a genuine failed assertion, the code change, and the same suite green; include at least one independent boundary test.");

P(3,1,"Measure user success with an explicit denominator",29,49,"slo",
 ["What to Measure: Using SLIs","Choosing an Appropriate Time Window","Documenting the SLO and Error Budget Policy"],
 ["Write a one-sentence user action: ‘a checkout request got a completed receipt in our pretend dataset’. In sli.py, enter a list of event statuses from a fixed observation window; classify ok, error and timeout as eligible and unknown as incomplete data.",
  "Write counts for successes, eligible events, and unknowns before calculating the percentage. Use 6 ok, 1 error and 1 timeout to start. Print all counters plus a target of at least 75% and a minimum of eight eligible events.",
  "Replace one error with unknown. First show how a misleading simple rate improves by excluding it, then repair the decision with an explicit insufficient sample state. Use if branches that keep the unknown count visible.",
  "Write a short limitation: one window and a toy threshold do not imply monthly reliability. Compare an alternative input using the same rule instead of choosing a nicer denominator."],
 "sli.py, an indicator definition, both run outputs and a one-paragraph interpretation.",
 "Run a case with 7 known events and one unknown: the program must return insufficient rather than comparing its ratio to the target. Show one complete case whose ratio exactly equals the boundary.",
 "Explain a user-facing SLI with numerator, denominator, window and unknown handling; show a fresh quantitative boundary case you can reproduce.");

P(3,2,"Parse a small local trace without conflating requests",24,54,"monitoring",
 ["Black-Box Versus White-Box","The Four Golden Signals","Worrying About Your Tail (or, Instrumentation and Performance): read the explanation of latency distributions"],
 ["Create trace.csv with columns id,elapsed_ms,stage,status. Add rows A4,0,edge,ok; A9,0,edge,ok; A4,12,store,timeout; A9,10,store,ok; A4,15,complete,error. These are fictional input rows, not logs from a service.",
  "In trace.py use import csv and within with open('trace.csv', newline='', encoding='utf-8') as f use list(csv.DictReader(f)). Filter one request ID, convert elapsed_ms to int and sort it, then print the ordered stages and first observed timeout or error.",
  "Try the naive version that filters by time only and notice it includes A9’s successful store. Repair by matching the full ID first; reserve a missing_stage label rather than assuming an absent event succeeded.",
  "Delete A4’s store event in a copy and run again. Compare ‘first observed finish error, store stage missing’ to the original trace where the store timeout is actually observed."],
 "A local CSV fixture, parser and two short diagnostic notes; no real user or production logs.",
 "Give the program a different request whose rows are out of order and leave its store stage missing while another request has a healthy store row. The output must sort the target only and show the missing evidence.",
 "Show your own redacted synthetic trace parser with a known timeout, missing event, and another request that never contaminates the conclusion.");

P(4,1,"Draft, run and verify a local recovery gate",30,64,"incident",
 ["Incident Response: introduction and structured roles","Incident Management at Google: Incident Command System and Main Roles in Incident Response","Case Study 2: Service Fault—Cache Me If You Can (read the Context and Incident only)"],
 ["Draw an onset/detection/action/verification chart for a simulated failed release. Put a version ID, a readiness observation and a repeated user-action check beside the separate recovery decision.",
  "Open learner-labs/platform/build/README.md from the kit; choose the release-gate prototype as a local paper or code exercise. Run the starter tests, read the failing assertions and implement the decision function without changing the tests.",
  "Use the exact-boundary case to show nine of ten succeeds if all other checks pass. Then use an independent invalid-observation fixture to verify the same green group still holds when an additional telemetry value is unknown.",
  "Record the first verified user action, one residual failure, and who would decide before increasing scope. Leave unknown timing or outcome marked pending, never fill it with the moment the rollback command finished."],
 "A red→green prototype, fictional recovery record, and one open verification question.",
 "From a clean kit, the starter command succeeds after your implementation and the independent missing-observation test holds; your timeline separates restoration action from verified recovery.",
 "Provide an owned toy incident note and repeatable test with candidate, readiness and replay gates plus one still-missing observation; no production exercise is necessary.");

P(5,1,"Decide when a sample is too small to continue a staged trial",26,53,"canary",
 ["Requirements of a Canary Process","Our Example Setup","A Roll Forward Deployment Versus a Simple Canary Deployment"],
 ["Write a toy control/candidate table with at least two cohorts. Before measuring, specify the same operation, exactly defined failure categories, a minimum of 12 eligible events per group and a maximum allowed increase of 5 percentage points.",
  "Create canary_note.py that takes explicit counts and calculates failed/eligible for each group only after both size checks. Start with 1/20 versus 2/20 to hit exactly five points. Compare the integer expression 100 × (candidate_bad × control_n − control_bad × candidate_n) to 5 × candidate_n × control_n; round only the displayed percentage. Output continue staged trial or hold, not ‘production safe’.",
  "Try 0/8 candidate failures against 0/20 control. If your program permits rollout solely from the percentages, put a minimum-size branch ahead of that comparison and rerun. Add another transfer case 1/20 versus 3/20.",
  "Explain which observation would justify more staging work, and which system constraint a small simulated test cannot measure. Do not deploy anything."],
 "Toy decision table, local script, and rationale for each boundary.",
 "A fresh input with equal policy-boundary samples distinguishes continue, hold, and wait for evidence without editing the policy after viewing the data.",
 "Show a controlled canary memo or simulation with matched operation and explicit minimum/stop rules. Peer review only counts if it actually happened.");

S(1,1,"Start a local Python file and check what a value means",24,46,"python",
 ["Creating Code with Python","Functions","Improving Your First Python Program","Variables"],
 ["Create your own empty fieldwork-security folder and open its terminal. Check its path with pwd or Get-Location and check python3 --version or py -3 --version. Nothing in this unit needs a real account.",
  "Write normalize.py containing one print expression, run python3 normalize.py (Windows may use py -3 normalize.py), then use input('Review flag: ') to read fictional yes/no text.",
  "Start by printing the flag and its Python type. Explain why nonempty text 'no' is not the boolean False. Repair an initial if raw check by normalizing raw.strip().lower(), accepting exactly yes and no, and reporting unknown for other values.",
  "Run yes, no, space padded YES, and any other fictional word. Keep a before/after transcript of the 'falsey' mistake and the explicit decision."],
 "normalize.py and four own-run outputs; no account, password or token data.",
 "For a new input 'false' the script must say unknown rather than yes. A spaced/no input must normalize to no. Name which values are text and which rule your program applies.",
 "Show a small local script where an unrecognized or misleading string never grants a matching condition; describe the observed types and correct no/unknown behavior.");

S(1,2,"Build a permission matrix for a fictional archive",26,46,"auth",
 ["Enforce Least Privileges","Deny by Default","Validate the Permissions on Every Request","Create Unit and Integration Test Cases for Authorization Logic"],
 ["Invent two roles, reader and editor, and two records, one public summary and one private draft. In a table, keep actor identity, role, chosen action and object state in separate columns. Explicitly assume the identity result is supplied by a trusted demo fixture.",
  "Write allow_demo.py with a function returning a boolean. Readers and editors may view a public summary; only an editor who owns an unpublished draft may change its caption. Start with a final return False and no network or UI.",
  "First implement only the approved public read. Add editor logic and test an editor who is not the owner. If that case passes, add the ownership and draft requirements without weakening your own-draft positive test.",
  "Print decisions for a known valid case, another-owner edit, unknown identity, and own draft edit. Compare the outcomes to the table, not your expectation after looking at the code."],
 "A complete small policy matrix and a pure Python policy function with synthetic identities.",
 "Given a new verified editor who owns a published record, deny caption edits while a permitted public summary still works. Explain why ownership alone is insufficient.",
 "Show runnable local actor/action/object tests documenting at least one allowance, one cross-owner denial, and safe behavior for missing identity.");

S(2,1,"Keep a reviewed policy change distinct from its Git draft",24,49,"git",
 ["Checking the Status of Your Files","Tracking New Files","Viewing Your Staged and Unstaged Changes","Committing Your Changes"],
 ["Create a new disposable local repository containing policy.txt and scratch.txt with fabricated names only. Confirm git --version, run git init in that folder, then write the baseline rule in policy.txt. Use a fictional local commit identity if the tool requires one.",
  "Run git status --short, git add policy.txt, and git diff --cached. Make sure the unrelated file is untracked. Commit a baseline with git commit -m 'Record intended draft rule'.",
  "Edit policy.txt so a reviewer must be assigned to the draft. Stage that file, then add an extra line but do not stage it. Compare git diff and git diff --cached before deciding what belongs in the saved revision.",
  "Save the reviewed intended change using a second local commit. Record which file and revisions explain the rule without publishing or adding real workplace materials."],
 "An isolated Git history and a short statement of what belongs in each revision.",
 "A different revised rule can be shown in an unstaged diff while the committed policy remains inspectable; prove an unrelated fabricated file never entered either commit.",
 "Produce an own-work local diff with an explicit staged/committed distinction, and demonstrate how a test or review note refers to the policy revision.");

S(2,2,"Write defensive tests that can actually catch a false allow",24,57,"test",
 ["Basic example","Command-Line Interface","Organizing test code: TestCase and test fixtures"],
 ["Create policy.py and test_policy.py. Copy only the fictional rule from study 02 into a short local specification. Write an expected true decision for the owner’s draft edit, plus expected false decisions for another owner and for a published draft.",
  "Write a unittest.TestCase class with named test methods and assertTrue/assertFalse. First implement the incomplete rule that all editors may edit captions. Run python3 -m unittest test_policy from the folder and observe the false allowance as a failing test, on your own pure function only.",
  "Repair the local implementation by checking both object ownership and draft state. Run the original test command again. Add a missing-identity case and confirm no previously required action stopped working.",
  "Keep a transcript identifying the actual failed case, a expected-vs-observed outcome, and what the test does not cover. Never replace test records with real user data."],
 "Two tiny files plus red→green output and an observable policy invariant.",
 "A previously unseen editor who owns an already finalized record is denied, and a fresh owner-draft edit still succeeds. Running tests twice must give the same decisions.",
 "Show a local authorization test with a deliberately incomplete defensive implementation, then explain the verified repair using a second distinct denied case. No third-party system is used.");

S(3,1,"Keep diagnostic events useful without retaining draft content",25,55,"logging",
 ["Which events to log","Event attributes","Data to exclude","Verification"],
 ["Create audit_demo.py and two synthetic dictionaries with a request reference, action, outcome, toy public category, and fabricated free-text and contact fields. Write a one-line purpose that names the four metadata fields your reviewer needs.",
  "First copy the entire fictional input and print its keys to observe why directly logging forms keeps unrelated data. Replace that behavior with a dictionary projection using four named keys: request_ref, action, outcome, reason_code.",
  "Print the projected output with json.dumps. Add a new fictional extra field to the second event, run the projection again, and assert that the extra field and raw text are absent. Keep the approved outcome and reason present.",
  "Explain a limit: these values were already invented, and checking key names is not a production review of retention, role access, or sensitive value handling."],
 "A local projection script, a written field justification and two sample outputs.",
 "A reviewer can add an unknown synthetic field and see that output remains limited to approved keys, while the expected reason_code and decision still appear.",
 "Show an allowlisted synthetic audit record from your own toy code, compare it with an input containing extra data, and identify a practical limit without disclosing any real information.");

S(3,2,"Model data boundaries in an owned toy application",26,54,"design",
 ["Overview: the four questions","Addressing Each Question → System Modeling","Diagramming an application and identifying trust boundaries (within System Modeling)"],
 ["On paper draw only three components: fictional visitor, museum exhibit service and private draft table. Label the one approved purpose, approved responses, the data owner and what crosses each arrow.",
  "Use a non-adversarial mistake: a new response field accidentally includes a curator note. Mark the invariant ‘public responses contain only published caption and public ID’. Do not search for or imitate weaknesses in any existing app.",
  "In a local toy function define the public response using an explicit field list. Build one example with public fields and a fictional internal note. Verify public output includes the caption but omits the note; add a missing mandatory ID case that fails predictably.",
  "Write the limitation in the diagram: this verify step covers only the public output function, not authentication, storage, deployments or other routes. Point to a future authorized owner review, not an attack test."],
 "A three-component scope diagram and one requirement linked to two defensive toy test results.",
 "Given a second synthetic note field of a different name, show the same public invariant without adding a name-by-name blocklist. Give one separate area that must be reviewed by its owner.",
 "Bring a scope diagram and a precise defensive control with mocked expected/observed tests, clearly limited to an owned or fictional component.");

S(4,1,"Write a local release rule with an honest hold state",27,57,"ssdf",
 ["Section 2: The Secure Software Development Framework","Table 1: PO.4 Define and Use Criteria for Software Security Checks","Table 1: PW.8 Test Executable Code to Identify Vulnerabilities and Verify Compliance with Security Requirements (use defensive verification only)"],
 ["In a disposable file write an approved release policy requiring a named responsible team, current revision, matching purpose and an expiration date whose first invalid day is explicit. Use dates and names invented for the exercise.",
  "Create a Python function that compares an incoming record to that written rule and returns hold plus one reason, or eligible for review. Start with a correct record and one missing owner; verify the function never deploys or approves an actual release.",
  "Use a fresh approval record dated exactly at expiry. If your first implementation used only today > expires_on, observe the mistaken eligibility, change the comparison to apply the stated exclusive policy and rerun both the earlier valid and exact-boundary cases.",
  "Record the toy reviewer’s decision, scope, revision, and missing or expired item distinctly. If a field is unreadable, return to the owner rather than treating it as approval."],
 "An explicit synthetic release gate, a team-scoped decision record and a boundary-test transcript.",
 "On a new fixture whose approved scope matches but whose revision differs, return hold and name revision mismatch. On the exact expiry day still hold; earlier matching approval is only eligible for review.",
 "Provide an owned static release-check example with a reproducible hold, an inclusive/exclusive date assertion, and exact explanation of what is not being authorized.");

S(5,2,"Prepare a defensive verification artifact you can explain",18,61,"nice",
 ["Occupations, Jobs, and Work Roles: definitions of Occupation, Job, and Work Role","The Secure Software Development example and Figure 1 (relationship of occupations, jobs, and roles)"],
 ["Name one work task instead of a job title: ‘verify that the toy portal permits an owned draft edit without copying draft text into audit output’. Read the distinction between a role and a job, then write what this evidence does not demonstrate.",
  "Open learner-labs/security/build/README.md. Run its intentionally red starter tests, implement the pure permission rule and audit projection, and rerun without editing tests. Save only fictional data and the version of the rule used for each result.",
  "Draft a two-row evidence table for one allowed edit and one finalized-state refusal. Add an independent audit case with a newly named synthetic field; assert the narrow event still excludes it and retains its allowed reason or decision metadata as defined by your policy.",
  "For a peer handoff, provide the exact test command, expected and observed outputs, one trade-off, and one limitation. If nobody ran it, record self-verified rather than peer-reviewed."],
 "A local red→green prototype and one-page observed evidence note for the secure portal capstone.",
 "A learner or reviewer can run the exact starter command and reproduce a permission decision plus absence of an unrelated synthetic audit field, and can identify which policy revision was checked.",
 "Show one own-work defensive test and its rerun instructions, exact expected and observed results, declared scope, and a concrete limitation. A course certificate alone does not replace this.");

const target=w.FieldStudyUnits||(w.FieldStudyUnits={});
target.platform=Object.freeze(platform);
target.security=Object.freeze(security);
})(window);
