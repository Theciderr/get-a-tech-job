/* Seven original first exercises. All fixtures are fictional; a browser or paper is enough. */
(() => {
"use strict";
const word=(word,meaning)=>({word,meaning});
const zero=(prereq,vocabulary,fixture,steps,expected,practice,proof,question,answer,label,checkpoint)=>({prereq,vocabulary,fixture,steps,expected,practice,proof,check:{question,answer},next:{label,checkpoint}});
window.FieldZeroData={
 backend:zero(
  "Start with four boxes on paper, or type them in any browser note. Later, learn basic programming, Git and SQL before building an API.",
  [word("Request","A message asking software to do something."),word("Validation","Checking that the input follows the rules."),word("Database","The place the app stores data it needs later.")],
  "A club signup has one rule: a name is required. Casey submits a name; the next form is empty. Accepted signups are saved.",
  ["Draw Browser → Signup handler → Database. Add a return arrow to Browser.","Trace Casey from Browser through the handler. It finds a name, so put one tick in Database.","Trace the empty form. Stop at the handler and send ‘Enter a name’ back; do not tick Database."],
  "One signup is saved. Both submissions get a response, but only one reaches storage.",
  "Add a third empty submission. Predict the saved count, then trace its two arrows.",
  "Save or photograph the diagram and note ‘3 requests, 2 rejected, 1 saved.’ This is first evidence for the Team issue tracker’s input flow.",
  "If a user sees an error on the second submission, did the app necessarily store a row?",
  "No. The handler can reject it and reply before attempting a write.",
  "Map a browser request","0-0"),
 fde:zero(
  "Use paper or a browser note; no partner account or deployment required. Next learn simple JSON fields and how one app can acknowledge another.",
  [word("Integration","A connection that lets two tools exchange information."),word("Event ID","A label for something that happened, reused when the same message is retried."),word("Handoff","Instructions another person can follow without you.")],
  "A shop sends a warehouse three messages: E1 says pack order A; E1 again says pack order A; E2 says pack order B. Each unique event should be packed once.",
  ["Make a Seen IDs list and a Pack list. Both start empty.","For each message in order, look for its event ID in Seen IDs.","If the ID is new, add it to Seen IDs and put its order on Pack. Otherwise mark the message as a retry."],
  "Seen IDs contains E1 and E2. Pack contains A and B once each. One message is a retry.",
  "Try the message order E1, E2, E1 instead. Explain whether the number of packed orders changes.",
  "Save the two lists and one acceptance check: ‘Three deliveries produce exactly two pack requests.’ This can seed the Partner webhook connector brief.",
  "What makes the repeated E1 recognizable when it arrives after E2?",
  "The same event ID is still present in the Seen IDs list; arrival order does not identify it.",
  "Write a discovery brief","0-0"),
 ai:zero(
  "Use paper or a browser note for a four-row comparison. Learn basic Python and descriptive statistics later; do not start by training a model.",
  [word("Baseline","A simple solution you measure before proposing a more complex one."),word("Label","The expected answer used to check a prediction."),word("Holdout","Examples kept out of training so they can test behavior on new input.")],
  "An assistant routes four fictional tickets. Labels: Billing, Access, Billing, Access. A baseline predicts Billing for everything. An example assistant predicts Billing, Access, Billing, Billing.",
  ["Write the four labels, then place the baseline and assistant predictions next to each one.","For each solution, put a tick where prediction equals label. Count ticks separately.","Mark where the assistant still gets the answer wrong and ask what happened to that ticket."],
  "Baseline has 2/4 correct; assistant has 3/4. It still sends one Access ticket to Billing.",
  "Add a fifth ticket whose label is Access and whose assistant prediction is Billing. Compare both totals and write the failure in words.",
  "Keep the label-and-prediction table and a note about this missed Access case. It is a miniature evaluation for the Support triage assistant.",
  "Can these four examples prove the assistant is better for all future tickets?",
  "No. They are a tiny synthetic sample; check more representative cases and their failure types before making a broad claim.",
  "Define the baseline","0-0"),
 data:zero(
  "Make a three-row table on paper or in a browser note. Later learn SQL filtering, grouping and joins before automating a pipeline.",
  [word("Row","One record in a table."),word("Grain","What a single row represents."),word("Key","One field or combination that uniquely identifies the record at that grain.")],
  "Shop rows are (order A, line 1, pen), (order A, line 2, pad), (order B, line 1, pen). Each row is one order line, not one order.",
  ["Copy the three rows and label their columns order, line and item.","Count rows for the number of order lines.","Cross out repeated order letters on a separate list to count unique orders."],
  "There are three order lines and two orders. Order A repeats, but (order, line) is unique.",
  "Add (order B, line 2, pad). Predict both counts, then check the two counting rules.",
  "Save the marked table and write ‘one row = one order line.’ This is the start of the Retail events pipeline’s data model.",
  "Can the line number on its own uniquely identify a row?",
  "No. Line 1 occurs in both orders. In this fixture the order and line together identify a row.",
  "Model events","0-0"),
 platform:zero(
  "Use tallies on paper or in a browser note. Learn the shell, Git, containers and logs later; no cloud account is needed for this exercise.",
  [word("Health signal","A measurement of whether the service is doing the job users need."),word("Success rate","Successful attempts divided by total attempts in the same window."),word("Rollback","Returning to an earlier known version after a problematic change.")],
  "A fictional booking page receives 10 requests after a release. Eight succeed, two fail. The server is running. A practice rule says roll back if more than one of ten requests fails.",
  ["Draw ten marks and label eight successful and two failed.","Count failures, then compare the number with the rule rather than asking only whether the server is on.","Write the first recovery action and the result you would recheck after recovery."],
  "Two failures exceed the allowed one. Roll back in this exercise and check request success again.",
  "Change the log to nine successes and one failure. Apply the same rule exactly.",
  "Save the before/after decision table. It is one page of a runbook for the Reliability drill kit.",
  "Does server uptime alone establish that the requests worked?",
  "No. A running process can still return failed responses. This rule uses outcomes from the requests.",
  "Package the service","0-0"),
 security:zero(
  "Draw two tiny tables in a browser note or on paper. Learn basic identity and web requests next. This is a fictional policy exercise only.",
  [word("Permission","An allowed action for an identity on a particular resource."),word("Least privilege","Giving only the access needed to do the assigned work."),word("Evidence","A recorded check that shows a policy behaves the way it says.")],
  "In a fictional document portal, a reader may view public notices but cannot edit them or view draft notices. A reviewer may view both but may edit neither.",
  ["Make rows for Reader and Reviewer. Give each columns for View public, View draft and Edit.","Fill each cell Allow or Deny using only the stated policy.","Read out one allowed case and one denied case and explain what a correct portal should do."],
  "Reader = Allow, Deny, Deny. Reviewer = Allow, Allow, Deny. Neither role edits a notice.",
  "Imagine a new Publisher role that may edit public notices only. Add separate public-edit and draft-edit columns and write one case that must stay denied.",
  "Save the permission matrix with one allow/deny test pair. It is the beginning of the Secure sample document portal’s control evidence.",
  "If the reviewer needs to read drafts, does that also imply permission to edit them?",
  "No. Read and edit are separate actions; the role receives only the access stated.",
  "Draw trust boundaries","0-0"),
 embedded:zero(
  "Use a timeline on paper or in a browser note today. Learn basic C and time-stamped sensor readings before opening a simulator or connecting a board.",
  [word("Sensor","A device that measures a physical value."),word("Timestamp","A recorded time attached to a measurement."),word("Stale","An old value that should not be shown as a current measurement.")],
  "A simulated plant monitor reports 22 °C at second 2. Its screen refreshes at seconds 4 and 7; no newer sample arrives. Mark a measurement stale once it is more than 3 seconds old.",
  ["Draw a timeline at seconds 2, 4 and 7. Put the reading of 22 °C on second 2.","Subtract sample time from each refresh time: 4−2 and 7−2.","Compare each age with ‘more than 3’ and label the displayed value current or last known (stale)."],
  "At second 4 the reading is two seconds old and current. At second 7 it is five seconds old and stale; do not replace it with zero.",
  "Add a refresh at second 5 and another at second 6. Find the first of these two that should say stale.",
  "Save the labeled timeline and edge-case calculation. They can become a simulator test for the Environmental monitor.",
  "At exactly three seconds old, is the measurement stale under this rule?",
  "No. The rule is strictly greater than three seconds. An age of four seconds qualifies.",
  "Read a sensor stream","0-0")
};
})();

