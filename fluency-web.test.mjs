import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
const window={FieldFluency:{existing:Object.freeze([])}};
const context=vm.createContext({window});
for(const name of ["program-backend-fde.js","fluency-web.js"]){
 vm.runInContext(readFileSync(new URL(name,import.meta.url),"utf8"),context,{filename:name});
}
test("Backend and FDE fluency have 8 mapped sprints and 48 task-focused sessions",()=>{
 const all=window.FieldFluency;
 assert.ok(all.existing);
 let sessions=0;
 for(const path of ["backend","fde"]){
  const rows=all[path], titles=new Set();
  assert.equal(rows.length,4);
  for(const [i,r] of rows.entries()){
   assert.equal(r.key,"flu-0"+(i+1));assert.equal(r.path,path);
   assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
   assert.ok(r.range[0] < r.minutes && r.range[1] > r.minutes);
   for(const n of [r.minutes,r.range[0],r.range[1]])assert.ok(Number.isInteger(n)&&n>=240);
   assert.equal(r.steps.length,6);sessions+=r.steps.length;
   for(let j=0;j<r.steps.length;j++){assert.match(r.steps[j],new RegExp("^Session "+(j+1)));assert.ok(r.steps[j].length>=150);}
   assert.match(r.steps[1],/independent feature: from blank/);
   assert.match(r.steps[3],/changed requirement/);
   assert.match(r.steps[4],/interview|acceptance/);
   assert.match(r.steps[5],/peer|solo|observation/);
   assert.ok(r.artifact.length>=70&&r.checkpoint.length>=70&&r.entryProof.length>=60);
   assert.ok(window.FieldProgramContent[path].some(m=>m.id===r.moduleId&&m.gateId===r.gateId));
   assert.ok(!titles.has(r.title));titles.add(r.title);
   assert.ok(r.sections.length>=3&&r.support.length>=2);
   for(const ref of [r.source,...r.support])assert.equal(new URL(ref.url).protocol,"https:");
  }
 }
 assert.equal(sessions,48);
 assert.match(all.backend[0].sections.join(" "),/prerequisites/i);
});

