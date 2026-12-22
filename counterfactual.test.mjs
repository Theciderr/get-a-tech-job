import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const window={};
const ctx=vm.createContext({window});
for(const f of ["practice-bank.js","counterfactual.js"]){
 vm.runInContext(readFileSync(new URL(f,import.meta.url),"utf8"),ctx,{filename:f});
}
const {view,evaluate,input}=window.FieldCounterfactual, bank=window.FieldPracticeBank;
const anchors={
 backend:["1","Two people claim the final lab kit","1",/1 committed · 1 rejected · 0 kits left/],
 fde:["1","Retry a partner event after a lost acknowledgment","1",/2 orders · 1 duplicate delivery ignored/],
 ai:["0","A larger model wins on training data","81",/Small leads · 86% vs 81%/],
 data:["0","What does one row count?","line",/3 item lines/],
 platform:["0","The fleet looks healthy but checkout is failing","30",/97\.0% successful · target missed/],
 security:["1","Split permissions for a reports worker","A",/2 of 2 required allowed · Region B report write denied/],
 embedded:["0","Is the greenhouse reading still current?","110",/Stale · last known 22 °C/]
};
test("exactly one actual bank case per path mounts its matching baseline and labeled first-run UI",()=>{
 assert.equal(Object.keys(bank).length,Object.keys(anchors).length);
 for(const [path,[id,title,baseline,expected]] of Object.entries(anchors)){
  const actual=bank[path].filter(e=>view(path,e.id));
  assert.equal(actual.length,1,path);
  assert.equal(actual[0].id,id);
  assert.equal(actual[0].title,title);
  const markup=view(path,id), key="what-if-"+path+"-"+id;
  assert.match(markup,new RegExp('aria-labelledby="'+key+'-title"'));
  assert.match(markup,new RegExp('label for="'+key+'-value"'));
  assert.match(markup,new RegExp('select id="'+key+'-value" data-counterfactual-value aria-describedby="'+key+'-help"'));
  assert.ok(markup.includes('value="'+baseline+'" selected'));
  for(const label of ["Before · fixed baseline","After · selected input","No change yet.","Assumption:","Limitation:","baseline / reset"]){
   assert.ok(markup.includes(label),path+" missing "+label);
  }
  assert.match(markup,/role="status" aria-live="polite" aria-atomic="true"/);
  assert.match(markup,expected);
  assert.match(evaluate(path,id,baseline).result,expected);
  assert.equal(evaluate(path,id,""),null);
  assert.equal(evaluate(path,id,'"><script>alert(1)</script>'),null);
 }
 assert.equal(view("constructor","0"),"");
 assert.equal(view('"><site>',"0"),"");
});
test("paired outcomes respect model invariants and exact boundary arithmetic",()=>{
 const run=(path,value)=>evaluate(path,anchors[path][0],value);
 assert.equal(run("backend","0").result,"0 committed · 2 rejected · 0 kits left");
 assert.equal(run("backend","2").result,"2 committed · 0 rejected · 0 kits left");
 assert.equal(run("fde","0").result,"2 orders · 0 duplicate deliveries ignored");
 assert.equal(run("fde","4").result,"2 orders · 4 duplicate deliveries ignored");
 assert.match(run("fde","4").calculation,/6 − 4 = 2/);
 assert.equal(run("ai","86").result,"Tie on this sample · 86% vs 86%");
 assert.match(run("ai","87").calculation,/-1 percentage point \(Small minus Large\)/);
 assert.equal(run("ai","90").result,"Large leads · 86% vs 90%");
 assert.equal(run("data","order").result,"2 orders");
 assert.equal(run("data","product").result,"2 distinct products");
 assert.match(run("data","product").calculation,/p1, p2/);
 assert.equal(run("platform","9").result,"99.1% successful · target met");
 assert.equal(run("platform","10").result,"99.0% successful · target met");
 assert.equal(run("platform","11").result,"98.9% successful · target missed");
 assert.equal(run("security","none").result,"1 of 2 required allowed · Region B report write denied");
 assert.equal(run("security","AB").result,"2 of 2 required allowed · Region B report write allowed (unneeded)");
 assert.equal(run("embedded","105").result,"Fresh · show 22 °C");
 assert.match(run("embedded","105").calculation,/3\.0 > 3\.0 is false/);
 assert.equal(run("embedded","106").result,"Stale · last known 22 °C");
 assert.match(run("embedded","106").calculation,/3\.1 > 3\.0 is true/);
});
test("delegated input updates only its local DOM output, keeps focus, and can reset",()=>{
 const before={textContent:"97.0% successful · target missed"};
 const result={textContent:before.textContent}, calculation={textContent:"Initial work"}, status={textContent:"No change yet."};
 const nodes={
  "[data-counterfactual-result]":result,
  "[data-counterfactual-calculation]":calculation,
  "[data-counterfactual-state]":status
 };
 const section={dataset:{counterfactual:"platform",counterfactualCase:"0"},querySelector:key=>nodes[key]};
 const select={
  value:"10",
  matches:selector=>selector==="select[data-counterfactual-value]",
  closest:selector=>selector===".field-counterfactual"?section:null
 };
 assert.equal(input({target:select}),true);
 assert.equal(before.textContent,"97.0% successful · target missed");
 assert.equal(result.textContent,"99.0% successful · target met");
 assert.match(calculation.textContent,/1,000 − 10/);
 assert.equal(status.textContent,"Comparison updated.");
 select.value="bogus";
 assert.equal(input({target:select}),false);
 assert.equal(result.textContent,"99.0% successful · target met");
 select.value="30";
 assert.equal(input({target:select}),true);
 assert.equal(result.textContent,before.textContent);
 assert.equal(status.textContent,"Back to the baseline.");
 assert.equal(input({target:{matches:()=>false}}),false);
 assert.equal(input({target:{matches:()=>true,closest:()=>null}}),false);
});
