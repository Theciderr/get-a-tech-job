import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const window={};
for(const file of ["program-platform-security.js","fluency-platform-security.js"]){
 const src=fs.readFileSync(new URL(file,import.meta.url),"utf8");
 vm.runInNewContext(src,{window},{filename:file});
}
const {platform:P,security:S}=JSON.parse(JSON.stringify(window.FieldFluency));
test("each track has five purposeful daily activities per sprint, a transfer, a real linked module and source",()=>{
 for(const [role,rows] of [["platform",P],["security",S]]){
  assert.deepEqual(rows.map(x=>x.key),["flu-01","flu-02","flu-03","flu-04"]);
  for(const r of rows){
   assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
   assert(r.range[0]<=r.minutes&&r.minutes<=r.range[1]);
   assert(r.minutes>=300&&r.minutes<=840);
   assert.equal(r.steps.length,5);
   assert(r.steps[3].startsWith("Day 4"));assert(r.steps[4].startsWith("Day 5"));
   assert(r.checkpoint!==r.entryProof&&r.artifact.length>=50);
   assert(window.FieldProgramContent[role].some(x=>x.id===r.moduleId&&x.gateId===r.gateId));
   assert(r.support.length>0&&[r.source,...r.support].every(x=>new URL(x.url).protocol==="https:"));
  }
 }
});
test("local rollout review requires the intended revision and full count",()=>{
 const approved=(want,need,obs)=>obs?.revision===want&&obs?.ready>=need;
 assert.equal(approved(12,3,{revision:12,ready:2}),false);
 assert.equal(approved(21,4,{revision:21,ready:3}),false);
 assert.equal(approved(20,4,{revision:21,ready:4}),false);
 assert.equal(approved(20,4,undefined),false);
 assert.equal(approved(20,4,{revision:20,ready:4}),true);
});
test("weighted event rollups, equal alert thresholds and unknown window",()=>{
 assert(P[1].steps[3].includes("exactly 12 bad"));assert(P[1].checkpoint.includes("latest 50"));
 const compare=(badLong,eligibleLong,badShort,target)=>eligibleLong<200?"insufficient":
  100*badLong>=3*(100-target)*eligibleLong&&100*badShort>=3*(100-target)*50?"page":"quiet";
 assert.equal(196/200,0.98);
 assert.notEqual((27/30+169/170)/2,0.98);
 assert.equal(compare(12,200,3,98),"page");
 assert.equal(compare(12,200,2,98),"quiet");
 assert.equal(compare(13,200,4,98),"page");
 assert.equal(compare(13,200,2,98),"quiet");
 assert.equal(compare(13,199,4,98),"insufficient");
});
test("comparison includes exact cohort threshold, changed decision and recovery outside gate",()=>{
 const evaluate=(ctl,cand,minimum,maxPPm,same=true)=>{
  if(!same||ctl.n<minimum||cand.n<minimum)return "hold";
  return (cand.e*ctl.n-ctl.e*cand.n)*1000000>maxPPm*cand.n*ctl.n?"revert":"continue";
 };
 assert.equal(evaluate({n:9000,e:90},{n:100,e:5},100,10000),"revert");
 assert.equal(evaluate({n:9000,e:90},{n:100,e:2},100,10000),"continue");
 assert.equal(evaluate({n:9000,e:90},{n:30,e:0},100,10000),"hold");
 assert.equal(evaluate({n:9000,e:90},{n:100,e:2},100,10000,false),"hold");
 assert.equal(evaluate({n:200,e:2},{n:200,e:3},200,5000),"continue");
 assert.equal(evaluate({n:200,e:2},{n:200,e:4},200,5000),"revert");
 assert.equal(evaluate({n:300,e:5},{n:210,e:6},200,5000),"revert");
});
test("queue floors and missing verification break sustained healthy evidence",()=>{
 function replay(start,rows){
  let q=start,healthy=0;
  return rows.map(([arrival,capacity,pass])=>{
   const completed=Math.min(q+arrival,capacity);q=q+arrival-completed;
   healthy=q<=2&&pass===true?healthy+1:0;
   return [q,completed,healthy>=2];
  });
 }
 assert.deepEqual(replay(0,[[9,6],[9,6],[3,6],[3,6],[2,6]]).map(x=>x.slice(0,2)),[[3,6],[6,6],[3,6],[0,6],[0,2]]);
 assert.deepEqual(replay(7,[[8,11,true],[8,11,true],[8,11,null],[8,11,true],[8,11,true]]).map(([q,,ok])=>[q,ok]),
  [[4,false],[1,false],[0,false],[0,false],[0,true]]);
});
test("defensive test cases separate expired assignment, resource and read",()=>{
 const decide=(action,item,assignment,today)=>action==="view"&&item.published||
   action==="approve"&&!item.published&&assignment?.active&&assignment.item===item.id&&today<assignment.expires&&item.classification==="community";
 const item={id:"A-31",classification:"community",published:false},a={active:true,item:"A-31",expires:"2030-02-05"};
 assert.equal(decide("approve",item,a,"2030-02-04"),true);
 assert.equal(decide("approve",item,a,"2030-02-05"),false);
 assert.equal(decide("approve",{...item,id:"A-32"},a,"2030-02-04"),false);
 assert.equal(decide("view",{...item,published:true},a,"2030-02-05"),true);
});
test("changed reservation preserves a half-open boundary and strict capacity",()=>{
 const overlap=(a,b)=>a.room===b.room&&a.start<b.end&&b.start<a.end;
 const old={room:"Studio",start:"2030-07-01",end:"2030-07-04"},attempt={room:"Studio",start:"2030-07-04",end:"2030-07-05"};
 const accept=(x,n)=>Number.isInteger(n)&&n>=1&&n<=6&&!overlap(old,x);
 assert.equal(accept(attempt,6),true);
 assert.equal(accept(attempt,7),false);
 assert.equal(accept(attempt,true),false);
 assert.equal(accept({...attempt,start:"2030-07-03"},6),false);
 assert.equal(accept({...attempt,room:"Fiber",start:"2030-07-03"},6),true);
});
test("audit evidence excludes unnecessary fields and failed writes",()=>{
 const stored=[];
 const project=(e,items)=>Object.assign({event_id:e.event_id,decision:e.decision,reason_code:e.reason_code},
  items.has(e.source)?{work_item:items.get(e.source)}:{});
 const write=(e,ok)=>{if(ok)stored.push(e);};
 const fields={event_id:"ex1",decision:"deny",reason_code:"wrong_assignment",source:"local-a",free_text:"WORKSHOP-DEMO"};
 const items=new Map([["local-a","W-82"]]);
 write(project(fields,items),true);
 write(project({...fields,event_id:"ex2",source:"unmapped"},items),true);
 write(project({...fields,event_id:"ex3"},items),false);
 assert.equal(stored.length,2);
 assert.deepEqual(stored,[{event_id:"ex1",decision:"deny",reason_code:"wrong_assignment",work_item:"W-82"},
  {event_id:"ex2",decision:"deny",reason_code:"wrong_assignment"}]);
});
test("release handoff cannot turn the wrong evidence, duplicate approvals or an expiry into approval",()=>{
 const gate=(revision,approvals,evidence,today)=>evidence?.revision===revision&&evidence.passed&&
  new Set(approvals.filter(a=>a.revision===revision&&a.expires>today).map(a=>a.reviewer)).size>=2;
 const d="2030-05-05",good=[{reviewer:"North",expires:"2030-05-06",revision:"R11"},{reviewer:"East",expires:"2030-05-06",revision:"R11"}];
 assert.equal(gate("R11",good,{revision:"R10",passed:true},d),false);
 assert.equal(gate("R11",good,{revision:"R11",passed:true},d),true);
 assert.equal(gate("R11",[good[0],good[0]],{revision:"R11",passed:true},d),false);
 assert.equal(gate("R11",[good[0],{...good[1],expires:d}],{revision:"R11",passed:true},d),false);
});
