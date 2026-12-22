/* Independent authored reasoning key, test-only. Never load it in a learner build. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
const window={};
const ctx=vm.createContext({window});
for(const file of ["curriculum-guides.js","curriculum-practice.js"]){
 vm.runInContext(readFileSync(new URL(file,import.meta.url),"utf8"),ctx,{filename:file});
}
/* Predictions by stable control ID, expressed as the intended learner-visible choices. */
const predictions={
 "backend-g1":{conflict:"Keep the draft and explain the duplicate",saved:"Confirm the save and clear the form"},
 "backend-g2":{constraint:"Unique pair (room_id, slot_id)",failure:"Roll back both writes; tell the caller the booking was not saved"},
 "backend-g3":{suite:"Run on a fresh seed with editor and viewer cases",failure:"Reload: title is unchanged and a refusal is documented"},
 "backend-g4":{release:"Hold the default release",focus:"Which same-workload requests account for the higher error rate"},
 "fde-g1":{criterion:"A supplied USD paid order creates one matching USD order",question:"What elapsed time and measurement window count as quick?"},
 "fde-g2":{amount:"12.50",missing:"Reject and record a clear reason"},
 "fde-g3":{count:"Three",stop:"Stop automatically, record the failure and notify the synthetic owner"},
 "fde-g4":{artifact:"The operator’s witnessed staging drill and a runbook with owner and contact"},
 "fde-g5":{upgrade:"Birch maps to 3 while Alder still maps to 2 in its own untouched configuration",invalid:"Reject and record a scoped reason; leave Alder alone"},
 "ai-g1":{accuracy:"75%",urgent:"0 of 5"},
 "ai-g2":{action:"Send for human review without auto-routing",test:"Unknown route reaches review and produces no routing side effect"},
 "ai-g3":{model:"Model A",recall:"75%"},
 "ai-g4":{answer:"Give 30 days with the v2 passage",missing:"Abstain and route to review"},
 "ai-g5":{split:"Train Jan–Feb, evaluate March without same-day totals",artifact:"Dataset cutoff and feature list, versions, and evaluation results"},
 "data-g1":{rows:"Three rows",window:"5 on each"},
 "data-g2":{rows:"Two",sum:"15"},
 "data-g3":{check:"Require unique order IDs and reconcile input/output sums"},
 "data-g4":{scope:"Replace Day 4 after validation; leave Day 5 unchanged",proof:"Two Day 4 reruns give the same keys and totals; Day 5 is unchanged"},
 "data-g5":{output:"5, 6, 4",evidence:"Exact keyed results versus full refresh, repeat run, and comparable cost or runtime"},
 "platform-g1":{first:"Inspect the required setting and verify the folder exists"},
 "platform-g2":{build:"Build 41",evidence:"Exact build ID and matching CI result"},
 "platform-g3":{signal:"90% checkout success, with a 15-minute window"},
 "platform-g4":{claim:"The rollback reached the staging gate, with one residual error"},
 "platform-g5":{decision:"Reuse the versioned workflow and observe the next release",trigger:"A concrete reliability or coordination problem, measurable success rule and named maintenance owner"},
 "security-g1":{member:"Deny under the stated scope",staff:"Allow the specifically granted action"},
 "security-g2":{rule:"The authenticated requester owns the draft and the note is not finalized",evidence:"Test a successful edit and ensure finalized and other-owner requests leave existing rows unchanged"},
 "security-g3":{change:"Remove the unnecessary B read only",check:"Confirm required A read and write are allowed and B read is denied"},
 "security-g4":{gate:"Block publishing and explain the unavailable policy",record:"Fixture identifiers, expected and actual decisions, and check revision"},
 "security-g5":{proof:"An export and review showing category totals only, with synthetic text excluded"},
 "embedded-g1":{short:"Reject before indexing the missing status",valid:"Copy reading 100 into owned state"},
 "embedded-g2":{first27:"On",last27:"Off"},
 "embedded-g3":{timeout:"Show 0°C stale or show no current reading",recovery:"Show -1°C as current"},
 "embedded-g4":{normal:"Reaches 8 ms and meets this trace’s limit",delayed:"Takes 9 ms; record a miss and don’t present the prior value as newly sampled"},
 "embedded-g5":{artifact:"A documented board or emulator trace with sample timings, missed-read boundary and recovery test"}
};
const api=window.FieldCurriculumPractice;
const all=Object.values(window.FieldCurriculumGuides).flatMap(t=>t.gates.map(g=>[t.id,g.id]));
test("independent label predictions form one complete assessment set",()=>{
 assert.equal(all.length,34);
 assert.equal(Object.keys(predictions).length,34);
 for(const [path,id] of all){
  const task=api.find(path,id), expected=predictions[id];
  assert.ok(task&&expected,id);
  assert.equal(task.controls.length,Object.keys(expected).length);
  const answers={};
  for(const field of task.controls){
   const matching=field.choices.filter(choice=>choice.label===expected[field.id]);
   assert.equal(matching.length,1,id+" "+field.id+" exact independent predicted text");
   answers[field.id]=matching[0].value;
  }
  const checked=api.check(path,id,answers);
  assert.equal(checked.correct,true,id+" independent prediction disagrees with engine");
  for(const field of task.controls){
   for(const choice of field.choices.filter(c=>c.value!==answers[field.id])){
    assert.equal(api.check(path,id,{...answers,[field.id]:choice.value}).correct,false,id+" alternate option accepted");
   }
  }
 }
});

