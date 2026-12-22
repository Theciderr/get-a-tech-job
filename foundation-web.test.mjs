import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
const window={FieldFoundations:{untouched:[]}};
const context=vm.createContext({window});
for(const name of ["curriculum-guides.js","program-backend-fde.js","foundation-web.js"]){
 vm.runInContext(readFileSync(new URL(name,import.meta.url),"utf8"),context,{filename:name});
}
test("12 sequential true-zero blocks preserve prior paths and point to real publisher pages/program modules",()=>{
 assert.ok(window.FieldFoundations.untouched);
 for(const path of ["backend","fde"]){
  const rows=window.FieldFoundations[path];
  assert.equal(rows.length,6);
  const keys=new Set(), titles=new Set();
  for(const [index,u] of rows.entries()){
   assert.equal(u.path,path);
   assert.equal(u.key,"fnd-0"+(index+1));
   keys.add(u.key);titles.add(u.title);
   assert.equal(u.minutes,u.readMinutes+u.buildMinutes);
   assert.ok(u.range[0]<=u.minutes&&u.minutes<=u.range[1]);
   assert.ok(u.steps.length>=4&&u.steps.every(x=>x.length>=130));
   assert.ok(u.sections.length>=3);
   assert.ok(u.artifact.length>30&&u.checkpoint.length>40&&u.entryProof.length>40);
   assert.ok(window.FieldProgramContent[path].some(m=>m.id===u.moduleId&&m.gateId===u.gateId));
   for(const ref of [u.source,...u.support]){
    assert.ok(["www.theodinproject.com","cs50.harvard.edu"].includes(new URL(ref.url).hostname));
    assert.equal(new URL(ref.url).protocol,"https:");
   }
  }
  assert.equal(keys.size,6);assert.equal(titles.size,6);
 }
 assert.match(JSON.stringify(window.FieldFoundations.backend),/Etch-a-Sketch/);
 assert.match(JSON.stringify(window.FieldFoundations.fde),/Scourgify/);
 assert.match(JSON.stringify(window.FieldFoundations.fde),/Back to the Bank/);
});

