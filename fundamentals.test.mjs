import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
const window={};
vm.runInNewContext(readFileSync(new URL("fundamentals.js",import.meta.url),"utf8"),{window},{filename:"fundamentals.js"});
const {view,mount,evaluate}=window.FieldBasics;

test("uses a controlled fixture and computes both sides of the inclusive boundary",()=>{
 assert.equal(evaluate("0").message,"Need more kits.");
 assert.equal(evaluate("2").ready,false);
 assert.equal(evaluate("3").ready,true);
 assert.equal(evaluate("4").message,"Enough kits.");
 for(const value of ["3.1","-1","3;other","",null])assert.equal(evaluate(value),null);
});
test("first-use copy is labeled, no-install, and separates a local setup checklist",()=>{
 const markup=view();
 for(const word of ["File","Input","Program","Output","terminal","Version control"])assert.ok(markup.includes(word),word);
 assert.match(markup,/label for="basics-kit-count"/);
 assert.match(markup,/id="basics-kit-count" data-basics-value/);
 assert.match(markup,/data-basics-output role="status" aria-live="polite"/);
 assert.match(markup,/<details><summary>Later:/);
 assert.match(markup,/developer\.mozilla\.org\/en-US\/docs\/Learn_web_development\/Getting_started\/Environment_setup\/Command_line/);
 assert.match(markup,/git-scm\.com\/docs\/gittutorial/);
 assert.match(markup,/check whether Git is available/);
 assert.doesNotMatch(markup,/<form|onclick=|<script/);
});
test("step mount is local, repeat-safe, updates result in place and marks changed input",()=>{
 const emitter=v=>({value:v,handlers:new Map(),addEventListener(kind,fn){
  const list=this.handlers.get(kind)||[];list.push(fn);this.handlers.set(kind,list);
 },signal(kind){for(const fn of this.handlers.get(kind)||[])fn();}});
 const select=emitter("2"), button=emitter(), output={textContent:"No run"};
 const lab={querySelector:q=>({"[data-basics-value]":select,"[data-basics-run]":button,"[data-basics-output]":output})[q]};
 const parent={querySelectorAll:q=>q==="[data-field-basics]"?[lab]:[]};
 mount(parent);mount(parent);
 assert.equal(button.handlers.get("click").length,1);
 assert.equal(output.textContent,"No run");
 button.signal("click");
 assert.match(output.textContent,/Input was 2.*No\. Need more kits\./);
 select.value="3";select.signal("change");
 assert.match(output.textContent,/Input changed/);
 button.signal("click");
 assert.match(output.textContent,/Input was 3.*Yes\. Enough kits\./);
});
