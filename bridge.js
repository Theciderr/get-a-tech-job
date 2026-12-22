/* Deliberate prerequisite sequence before a first project. */
(() => {
"use strict";
const rows={
backend:[
 ["Variables and branches","Write validNames=0. Inspect ‘Ana’, ‘’, ‘Jo’ in order; add one only for a nonempty name.","Your count ends at 2: the middle item leaves it unchanged."],
 ["Requests and responses","On paper, sketch POST /signup. Give a named request 201 and an empty-name request 422 under your stated contract.","Both requests have a response, but only 201 represents a saved signup."],
 ["Tables and unique keys","Make a signup table keyed by email and try to add the same fixture email twice.","One row remains; record which insert your rule rejected."],"MDN: Learn web development","https://developer.mozilla.org/en-US/docs/Learn_web_development"],
fde:[
 ["Structured input","Write a sample message with fields id and order. Make a copy missing id, and label both Valid or Reject.","Only the complete message is valid under the two-required-fields rule."],
 ["A contract with an example","Write one acceptance case saying what the receiver returns for a valid delivery and what it returns for a missing field.","Another person can predict both replies without asking you what ‘works’ means."],
 ["Retries and handoff","Trace IDs X, Y, X; log new IDs only, then explain to a partner which log line proves the retry was harmless.","Two new IDs and one ignored retry appear in the trace."],"OpenAPI Specification","https://spec.openapis.org/oas/latest.html"],
ai:[
 ["Lists and counting","Compare labels A, B, A, B with predictions A, A, A, B. Mark matches and divide their count by four.","Three matches give 75% on this fixture."],
 ["A baseline and a fair comparison","Score ‘always A’ on the same four labels. Keep a separate pair of examples untouched for a later check.","The baseline is 2/4; your comparison uses identical examples, not different denominators."],
 ["Failure cases and fallback","Mark the missed B in the candidate’s results. Define when uncertain cases go to review instead of automatic action.","Your note names one actual error, a human-review action, and what you still need to test."],"scikit-learn: Getting started","https://scikit-learn.org/stable/getting_started.html"],
data:[
 ["Rows and keys","Draw lines (A,1), (A,2), (B,1). Name the grain, then circle the two-column key.","Three rows describe two orders; no two rows share the combined key."],
 ["Filters and aggregation","For those rows, write or trace SELECT order_id, COUNT(*) FROM lines GROUP BY order_id.","Expected output is A=2, B=1, one output row per order."],
 ["Incremental changes","Start with quantities A=4, B=3. Merge a change for A=6 by key twice.","Totals are 9 after each merge; the second run does not add a row."],"PostgreSQL Tutorial","https://www.postgresql.org/docs/current/tutorial.html"],
platform:[
 ["Commands and reproducibility","In a practice folder run pwd (or Get-Location), then write the path and the exact command you used in a run note.","A second run in the same folder produces the same path; no server is required."],
 ["Measure user success","On paper tally 18 successes out of 20 attempts. Compare against a sample 95% target.","90% falls below 95%, even if the server is up."],
 ["Recovery checks","Write a miniature runbook: return from B to known A, then retest five requests. Apply it to a fictional trace with 5/5 successful after recovery.","Your runbook names a rollback action and a post-rollback check, not just ‘fixed’."],"Prometheus: First steps","https://prometheus.io/docs/introduction/first_steps/"],
security:[
 ["Map the boundary","Draw Browser → Public endpoint → Private store. Label title public and staff notes private.","Only title appears on the public response arrow."],
 ["Define permissions","Draw Owner and Visitor rows crossed with Read and Edit. In your fictional app, owner alone may read and edit; visitor gets neither.","The matrix has two allows and two denies."],
 ["Check the control","Write one synthetic case for owner read and one for visitor edit. State the expected response and unchanged data on denial.","The first allows, the second denies and the document remains unchanged."],"OWASP: Threat Modeling Cheat Sheet","https://cheatsheetseries.owasp.org/cheatsheets/Threat_Modeling_Cheat_Sheet.html"],
embedded:[
 ["C-style state and conditionals","Trace int level=3; if (level>3) level=0; then trace it again with level=4. Use paper or a simulator.","The first result is 3; the second is 0."],
 ["Read a timed measurement","A plant sensor reports 24 at t=2 s. At t=6 s mark it stale if age exceeds 3 s.","Age is 4 s, so display last known 24 as stale, not zero."],
 ["Test a safe recovery","Add a new reading of 23 at t=7 s and redraw the display at t=7 s.","Display returns to current with 23; the old stale reading is not used."],"Arduino official documentation","https://docs.arduino.cc/"]
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function view(pathId){
 const list=Object.hasOwn(rows,pathId)?rows[pathId]:null;
 if(!list)return "";
 return '<details class="basics-bridge"><summary>Learn the basics before the project</summary><p>Try these in order. A written trace counts for a first pass; come back to code the pieces you understand.</p><ol>'+list.slice(0,3).map(([title,exercise,check])=>'<li><h3>'+esc(title)+'</h3><p>'+esc(exercise)+'</p><p><strong>Check:</strong> '+esc(check)+'</p></li>').join("")+'</ol><p><a href="'+esc(list[4])+'" target="_blank" rel="noopener noreferrer">'+esc(list[3])+'</a></p></details>';
}
window.FieldBridge={view};
})();

