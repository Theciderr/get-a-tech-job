/* Original worked paper traces, separate from the independent assessment fixtures. */
(function(w){
"use strict";
const T=(input,reasoning,observed,limit)=>({input,reasoning,observed,limit});
const sum=a=>a.reduce((s,n)=>s+n,0);
const pct=(a,b)=>(a/b*100).toFixed(1)+"%";
const p=(xs,quantile)=>xs.slice().sort((a,b)=>a-b)[Math.ceil(quantile*xs.length)-1];
const oldList=[42,62,51,54,83],newList=[35,51,47,45,69];
const delivery=[["load",32],["scan",18],["handover",26]], handoff=sum(delivery.map(x=>x[1]));
const held=["returns","returns","catalogue","catalogue","delivery"];
const urgent=6, trueAlerts=4, falseAlerts=3;
const labels=["low","low","high","high","low","low"], predictions=["low","high","high","high","low","low"];
const hit=predictions.filter((a,i)=>a===labels[i]).length;
const routes=[{id:"R2",v:14},{id:"R3",v:19},{id:"R7",v:9}];
const running=routes.map((_v,i)=>sum(routes.slice(0,i+1).map(v=>v.v)));
const orderBefore=[2,5,0],orderAfter=[2,5,3];
const whole=[3,8,12],increment=[3,8,2,10];
const windowN=80, oldOk=76,newOk=79;
const costOld=11,costNew=8,shifts=6;
const sensor=[1.4,1.1,2.2,0.9];
const sampleDelay=sum(sensor);
const rows={
backend:[
T("A local event list has four bookings. A GET reaches the server; the request then remains pending before a 503 with no database write.",
  "Pending describes the request, not the dataset. Keep the previous confirmed list visible while fetching. A 503 is not a successful empty list.",
  "The interface moves from four saved rows → four rows with a loading indicator → four rows with a retry notice.",
  "This sketch does not measure latency or show what happens if the route is available but the data is stale."),
T("A local expense tool starts with one receipt and one receipt-line item. Add a second receipt and a line whose amount violates a positive-value rule.",
  "Insert both inside one transaction when they form one unit of work. If the line fails, roll back instead of retrying only half the operation.",
  "Receipts remain 1 and lines remain 1; the attempted receipt is not left without a valid line.",
  "This transaction does not establish duplicate handling; a separate unique key might still be needed."),
T("A local calendar fixture seeds the record at revision 8. One client saves the approved edit to revision 9; an older draft still submits revision 8.",
  "Add a reproducible release regression from the same fixture. Assert the successful revision bump and the deliberately stale second save, not just two HTTP codes.",
  "The record remains at revision 9 with the first edit. The stale draft sees a conflict message and its rejected content does not overwrite the database.",
  "This tests one stale-write scenario only. Separate tests are needed for concurrent writes, permissions and recovery."),
T("On the same five local fixtures, recorded request times were [42,62,51,54,83] ms before and [35,51,47,45,69] ms after indexing.",
  "Compare the median, found by sorting each equally sized list and taking its middle value. Keep results and rows read next to the timings.",
  "Median "+p(oldList,.5)+"→"+p(newList,.5)+" ms; the toy median fell "+(p(oldList,.5)-p(newList,.5))+" ms, while the same input set remained in scope.",
  "Five synthetic measurements cannot establish production tail latency; reversing the index change requires a separate trade-off check.")
],
fde:[
T("A volunteer desk wants its handoff to be easier. Today an operator copies a ticket number into a local pickup spreadsheet and then looks it up by shelf code.",
  "Choose the lookup loop as the measurable operator problem. Keep automatic scheduling out of the pilot so its success can be checked independently.",
  "Proposed acceptance: with a fabricated ticket and known shelf, the operator finds the shelf from one lookup and sees an explicit not-found message for an unknown ID.",
  "This is a written example acceptance, not a claim about what a real operator wants or how often the problem occurs."),
T("A toy partner sends {batch:'B4',quantity:'03',updated_day:'2026-01-08'}, while the receiving fixture expects a nonempty batch key, an integer and an ISO civil date.",
  "Validate the numeric string before conversion and retain the same study date; do not map a blank value to zero.",
  "The valid record maps to {batch:'B4',units:3,updated_day:'2026-01-08'}. The separate blank-quantity fixture is placed in review without a destination write.",
  "Leading zeroes are allowed by this fictional contract only. A real partner may treat the input as a string identifier."),
T("A toy destination is unavailable for North event 11 at time 0. It permits one retry two ticks later. North 11 is replayed after success; South 11 was already complete. A different input has no ID.",
  "Scope deduplication to the partner, distinguish invalid from temporary failure, and apply the delay once. Mark North 11 completed after success, then reuse its outcome on replay.",
  "North 11 is attempted at +0 and +2, changes state once and does not affect South 11. Replay adds no change; missing ID is rejected without retry.",
  "The delay and one-retry rule are chosen for this toy trace, not recommended defaults or evidence of a real service behavior."),
T("A fictional handover timer logs load 32 s, scan 18 s and handover 26 s. The next simulated operator cannot tell if scanning has already happened.",
  "Sum the times, then mark the missing decision. Document the visible Scan recorded marker and who owns the fallback instead of offering a vague reminder.",
  "The practice run totals "+handoff+" s. The revised handoff says to check the marker before rescanning, and to ask the desk owner if it is missing.",
  "This is one simulated observation, not evidence of adoption or an improved real processing time."),
T("Two owned demo tenants use the same field destination, but A requires a UTC timestamp and B accepts only a local day without time. A changes to a versioned source field.",
  "Separate the tenant mapping and run common fixtures before changing A's pinned version. Keep B's rule unchanged.",
  "A's fixture emits its full timestamp under the new mapping; B's emits a civil day using its original adapter. The rollback restores only A's pinned mapping.",
  "A local fixture cannot show how an actual customer deployment, retention obligation or version contract works.")
],
ai:[
T("Use a fictional training summary where returns is the majority label. The untouched held-out labels are returns, returns, catalogue, catalogue, delivery.",
  "Freeze the training majority label before scoring. Predict returns on every held-out record and compare against the reserved labels.",
  "The baseline gets "+held.filter(x=>x==="returns").length+" of "+held.length+" right ("+pct(held.filter(x=>x==="returns").length,held.length)+"). Catalogue and delivery are never predicted.",
  "This intentionally small fixture demonstrates method, not a reliable accuracy estimate; choose ambiguity rules before scoring."),
T("A toy text feature returns two sample outputs: {queue:'equipment',note:'items not in drawer'} and {queue:'account'}. The fixture requires a nonempty justification note alongside an allowed queue.",
  "Check for the required note before using the result. An otherwise valid queue does not make an incomplete response ready for processing.",
  "The equipment result is accepted; the account response goes to review because the required note is missing. No automatic action follows the incomplete output.",
  "A valid structure is not proof of semantic correctness. Evaluation still needs labeled examples."),
T("A toy evaluation has six truly urgent cases. The detector raises seven alerts: four on urgent cases and three false alarms.",
  "Recall asks how many urgent cases were found (four of six). Precision asks how many raised alerts were truly urgent (four of seven). Keep denominators separate.",
  "Recall = "+trueAlerts+"/"+urgent+" ("+pct(trueAlerts,urgent)+"); precision = "+trueAlerts+"/"+(trueAlerts+falseAlerts)+" ("+pct(trueAlerts,trueAlerts+falseAlerts)+"). Two urgent cases were missed.",
  "This toy result describes only a small held-out group. Compare another candidate on the same frozen cases before selecting it."),
T("The fictional badge guide says a lend-out label is printed at Desk D. An unrelated venue guide says evening guests leave through Door D; neither source states Desk D's opening hours.",
  "For location, verify that the exact passage answers the actual question. For opening hours, the unrelated Door D paragraph does not support the answer even though the retrieved terms overlap.",
  "The first response cites the Desk D passage; the evening-hours query abstains and asks for a current source.",
  "These checks do not prove retrieval coverage or document freshness; keep a reference revision next to any citation."),
T("A synthetic model predicts low, high, high, high, low, low on a reserved sequence whose fixed labels are low, low, high, high, low, low.",
  "Training and preprocessing finish before the reserved block is scored. Compare aligned input IDs and score the frozen predictions once.",
  "There are "+hit+" correct calls out of "+labels.length+"; the second case is the only mistake. Record the preprocessing revision next to the scoring result.",
  "The toy score does not tell whether the model still works when conditions move. Compare a later labeled block, without tuning on this one.")
],
data:[
T("Three fictional lane receipts for the same driver have ordered amounts 14, 19 and 9. A second driver's unregistered receipt has ID X.",
  "Keep one row per receipt with a left join, identify X as unmatched, and use receipt order to compute a running value within each driver.",
  "The known driver's running amounts are "+running.join(", ")+"; the unmatched receipt remains visible with no master record.",
  "A left join can still multiply rows if the master key is not unique. Check that assumption separately."),
T("A toy ingest sees the four arrivals X7 valid, X8 valid, X7 replay, X9 with no valid date.",
  "Separate arrival count from accepted keys. Stage and classify each arrival once before building the cleaned view.",
  "4 arrivals = 2 accepted unique + 1 duplicate + 1 rejected. Replaying the staged toy batch leaves two accepted results.",
  "This fixture assumes duplicate keys repeat identical content; identity conflicts need a documented rule."),
T("A daily dashboard is made from values 7, 12 and 4. A failed transform omits the second value because its category is null; the approved policy is to include null categories as Unknown.",
  "Reconcile the permitted source sum to the transformed total before looking at the display format.",
  "Expected "+sum([7,12,4])+" versus output "+sum([7,4])+" exposes a missing "+12+". Restoring Unknown makes the totals reconcile.",
  "Total agreement would not prove all rows are present: a separate uniqueness and grain check is still necessary."),
T("A local fact table stores approved counts for Monday, Tuesday, Wednesday: 2, 5, and missing. Approved Wednesday data contains three valid records.",
  "Backfill only the missing date and rerun the same scoped inputs. Do not reseed the other days or silently turn unknown into zero before repair.",
  "Only Wednesday is added. Accepted total changes from "+sum(orderBefore)+" across the two available dates to "+sum(orderAfter)+" across all three, and Monday/Tuesday stay unchanged.",
  "This fixture does not decide how to handle corrections for already-populated partitions."),
T("A toy full refresh reads 3, 8 and 12 rows across its sources. An equivalent incremental route reads 3, 8, 2 and 10 across its own steps.",
  "Add every read count and verify output equality before declaring a narrower method cheaper. Count is a proxy, not time.",
  "Both routes read "+sum(whole)+" rows (incremental "+sum(increment)+"). On this fixture there is no measured read-count advantage.",
  "Reads can reflect different I/O costs and no distributed overhead was measured.")
],
platform:[
T("An owned web fixture returns a valid HTML response on localhost. A request to the right port and wrong path returns HTTP 404, while a second local port has no listener.",
  "Follow the failure layer. The 404 proves the route reached a server; an unbound port fails before HTTP.",
  "Wrong path: application-level evidence exists. Closed local port: no HTTP response or route log for that attempt.",
  "The trace does not tell why a public service is unreachable and should not be used to probe one."),
T("A toy service can run from local artifact image-42. It needs MODE=practice for readiness. A second run accidentally omits MODE.",
  "Use the same immutable artifact both times and vary one declared input. Inspect readiness directly instead of treating process start as success.",
  "The declared-config run becomes ready; the otherwise identical run with missing MODE remains unready and reports a configuration error.",
  "Reproducibility here covers one input difference. Rule out other environmental changes in a full release."),
T("Compare two local windows of "+windowN+" toy actions. One completes "+oldOk+" and a second "+newOk+". The service process was up throughout.",
  "Use request success as an outcome rather than uptime. Compare like-for-like denominators and keep a failing request ID as a diagnostic sample.",
  "The windows show "+pct(oldOk,windowN)+" and "+pct(newOk,windowN)+" success despite the same observed uptime.",
  "Two toy windows cannot establish an SLO or identify the underlying cause without the request evidence."),
T("A controlled toy failure begins at minute 2. The first matching synthetic request fails at minute 5; a rollback is performed at minute 8 and the same request next succeeds at minute 11.",
  "Separate onset→detection, action, and verified recovery. A command returning success is not a user-facing closure signal.",
  "Detection lag is "+(5-2)+" minutes; first verified recovery is "+(11-2)+" minutes after onset and "+(11-8)+" after rollback.",
  "One practice drill is not a production response-time estimate and omits any telemetry delays beyond the test clock."),
T("Local deployment option A takes 11 minutes per dry run, B takes 8 minutes, and the team expects six sandbox rehearsals. Setup for B requires 30 extra minutes.",
  "Compare all work at the expected rehearsal count. If output and safety checks are equivalent, do not choose extra automation on per-run speed alone.",
  "B saves "+((costOld-costNew)*shifts)+" run minutes but adds 30 setup minutes; it costs "+(30-(costOld-costNew)*shifts)+" more minutes across these six toy rehearsals.",
  "This arithmetic ignores future maintenance and doesn't determine what environment policy or rollout risk is acceptable.")
],
security:[
T("In a local toy reading room, a contributor may read their own entry and submit a correction; an observer may read only entries marked public.",
  "Identify the actor first, then decide using role, target and action. Missing actor or unclear visibility receives no permission by default.",
  "An authenticated observer is still refused on a private entry. The contributor can submit their own correction without granting every reader edit access.",
  "The fixture defines only three decisions. A complete matrix needs named actions and ownership cases."),
T("In an owned demonstration ledger, Mo can update their draft but not one belonging to Lee. Start with Lee's draft title unchanged.",
  "Enforce the rule server-side for both actor and record; compare the synthetic record after the refused decision.",
  "Mo's own permitted update changes its title. The request targeting Lee's draft is denied and Lee's original title is retained.",
  "This verifies two specified authorization outcomes, not every endpoint, role or lifecycle state."),
T("A teaching-app download listing should show generated sample labels, not staff codes or private file paths. Its local formatter currently includes a fictional internal path in output.",
  "Define the allowed output fields. Remove the field at the source of the view, then verify the synthetic fixture contains only the safe fields.",
  "The toy export keeps the display label and public sample ID; the internal path field is absent. Add a regression check for the omission.",
  "A single redaction does not establish compliance or prove that other exports, logs or sharing routes are safe."),
T("A toy release checklist says approved publishing requires both configuration verification and a named approving owner. One sample record has verification but owner is blank.",
  "Treat an incomplete approval as incomplete, not a permission. A written exception needs scope, owner and an expiration before it can be considered.",
  "The sample release is blocked and the operator sees missing reviewer. A completed record proceeds only under the stated toy policy.",
  "No real release or policy bypass was attempted. This checklist does not replace organization-level authorization."),
T("For an owned toy file catalog, the read service requires list access for one public sample namespace, while a separate writing service updates a wholly different local namespace.",
  "Write expected allow/deny cases for each identity and keep writer privileges away from readers. Use fabricated resource names and never request broad access just to make tests pass.",
  "The read service lists its permitted sample group but cannot write; the writer does not gain read access to a different private group.",
  "Test permissions against the real policy owner's approval before changing any real identity or access controls.")
],
embedded:[
T("A benign sensor message fixture begins with amplitude metadata followed by exactly two sample bytes. This format will accept sample bytes from 0 to 70. Try [9,28,32] and [9,28].",
  "Check complete frame length before using values; amplitude metadata is not the sample count. Define who owns the validated result.",
  "The complete fixture returns the two values 28 and 32. The truncated fixture produces an incomplete-frame result with no attempt to read sample two.",
  "Only length and stated ranges are checked; framing on a real serial line may need additional validation."),
T("A room simulator records a good sample at time 12 s; policy marks data stale when the latest accepted reading reaches 4 s of age. An invalid sample appears at 14 s.",
  "Invalid samples do not reset the last-accepted timestamp. At 16 s the last good sample reaches the exact boundary.",
  "The display stays current at 15 s, becomes explicitly stale at 16 s, and returns to current on a valid 17 s sample.",
  "The policy uses simulated monotonic time; physical clock drift and noisy-environment settings are not measured."),
T("A toy interface emits an accepted value 11, then a retryable status, then a value 12. The display is allowed to retain a last-good sample with a status label.",
  "At the retryable event, preserve last-good data for context, mark it unavailable as a fresh sample, and do not convert an absent reading to a numeric value.",
  "The trace reads 11 current → 11 last-known, retry pending → 12 current.",
  "This checks application behavior under three mocked outputs, not a physical bus, firmware driver, or electrical cause."),
T("A benign sample cycle has simulated steps of 1.4, 1.1, 2.2 and 0.9 ms; the allowed cycle budget is 5.0 ms.",
  "Sum the sequential measured spans, then compare to the same units of the allowed budget. Flag late output rather than presenting it as on-time.",
  "Cycle time is "+sampleDelay.toFixed(1)+" ms, a "+(sampleDelay-5).toFixed(1)+" ms overrun; the toy monitor reports a late sample.",
  "The run assumes sequential, non-overlapping spans. It says nothing about physical scheduling jitter or other workloads."),
T("In a benign shelf occupancy simulator, the publisher emits available, unavailable, then occupied. The observer needs to distinguish missing telemetry from a free shelf.",
  "For the robotics-simulation depth, capture message times and receiver state rather than a visual-only demonstration. Use unavailable as a distinct state.",
  "The local log shows free → unknown → occupied, preserving meaning during the missing reading.",
  "Simulation demonstrates message interpretation only; it provides no evidence of sensor accuracy or reliable physical use.")
]};
const result={};
for(const [path,list] of Object.entries(rows))list.forEach((value,i)=>{result[path+"-g"+(i+1)]=Object.freeze(value);});
w.FieldGateTraces=Object.freeze(result);
})(window);
