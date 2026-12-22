import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {dirname} from "node:path";
const window={FieldProgramContent:{unrelated:Object.freeze([])}};const ctx=vm.createContext({window});
for(const name of ["curriculum-guides.js","program-backend-fde.js"]){
 vm.runInContext(readFileSync(new URL(name,import.meta.url),"utf8"),ctx,{filename:name});
}
const here=dirname(fileURLToPath(import.meta.url));
const python=process.env.PYTHON||"python3";
test("Backend and FDE program covers all 9 authoritative gates with 18 ordered substantial modules",()=>{
 assert.ok(window.FieldProgramContent.unrelated);
 for(const path of ["backend","fde"]){
  const gates=window.FieldCurriculumGuides[path].gates, mods=window.FieldProgramContent[path];
  assert.equal(mods.length,2*gates.length);
  for(let i=0;i<mods.length;i++){
   const m=mods[i],gate=gates[Math.floor(i/2)];assert.equal(m.gateId,gate.id);assert.equal(m.id,gate.id+"-m"+(i%2+1));
   assert.ok(m.title.length>=18&&m.outcome.length>=35);
   assert.ok(m.minutes>=12&&Number.isInteger(m.minutes));
   assert.ok(["foundation","core","extension"].includes(m.level));
   assert.equal(m.review,"AI-authored; human review pending");
   assert.ok(m.prerequisites.length&&m.concepts.length>=2);
   assert.ok(m.theory.length>=2&&m.theory.every(s=>s.length>=55));
   assert.ok(m.guided.length>=3&&m.guided.every(s=>s.do&&s.observe&&s.why));
   for(const f of ["task","input","hint","check","why"])assert.ok(m.transfer[f].length>=20,m.id+" "+f);
   assert.ok(m.proof.artifact&&m.proof.criteria.length>=2);
   assert.equal(new URL(m.resource.url).protocol,"https:");
   assert.ok(m.lab.file.startsWith("learner-labs/"+path+"/"));
   readFileSync(new URL(m.lab.file,import.meta.url));
  }
 }
});
test("all 18 learner lab commands and every copyable snippet execute",()=>{
 for(const path of ["backend","fde"]){
  for(const m of window.FieldProgramContent[path]){
   const args=m.lab.command.split(" ").slice(1);
   const run=spawnSync(python,args,{encoding:"utf8",cwd:here});
   assert.equal(run.status,0,m.id+" "+run.stderr);
   assert.notEqual(JSON.parse(run.stdout),null,m.id);
   const cwd=dirname(fileURLToPath(new URL(m.lab.file,import.meta.url)));
   const snippet=spawnSync(python,["-B","-c",m.lab.code],{encoding:"utf8",cwd});
   assert.equal(snippet.status,0,m.id+" snippet "+snippet.stderr);
  }
 }
});

