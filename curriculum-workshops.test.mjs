import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
const window={}, ctx=vm.createContext({window});
for(const file of ["curriculum-guides.js","curriculum-workshops.js","curriculum-practice.js"]){
 vm.runInContext(readFileSync(new URL(file,import.meta.url),"utf8"),ctx,{filename:file});
}
test("all 34 gates have 3 role-specific observable guided steps; all 14 pilot gates carry deeper tradeoffs",()=>{
 const all=Object.values(window.FieldCurriculumGuides).flatMap(x=>x.gates.map(g=>[x,g]));
 const ws=window.FieldWorkshops;assert.equal(all.length,34);assert.equal(Object.keys(ws).length,34);
 let p=0,s=0,count=0;const distinct=new Set();
 for(const [guide,gate] of all){
  const w=ws[gate.id];assert.ok(w,gate.id);assert.equal(w.depth,guide.pilot?'pilot':'starter');guide.pilot?p++:s++;
  assert.ok(w.steps.length>=3,gate.id);
  for(const st of w.steps)for(const k of ['action','expect','why']){assert.ok(st[k].length>34,gate.id+' '+k);assert.equal(distinct.has(st[k]),false);distinct.add(st[k]);}
  count+=w.steps.length;
  for(const k of ['mechanism','decision','pitfall'])assert.ok(w.deepDive[k].length>35,gate.id+' '+k);
  if(guide.pilot)for(const k of ['mechanism','decision','pitfall'])assert.ok(w.deepDive[k].length>100,gate.id+' '+k);
  assert.equal(window.FieldCurriculumPractice.find(guide.id,gate.id)!=null,true);
 }
 assert.equal(p,14);assert.equal(s,20);assert.equal(count,102);
 assert.match(ws['backend-g2'].steps[2].expect,/now on S2/);
 assert.match(ws['fde-g3'].steps[0].action,/q17.*b21/);
 assert.match(ws['ai-g2'].steps[1].action,/missing its reason/);
});

