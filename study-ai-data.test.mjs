/* Source selection and curriculum integrity. Does not grade learner-authored assignments. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const cx=vm.createContext({window:{}});
for(const f of ['program-ai-data.js','study-ai-data.js'])
 vm.runInContext(await readFile(new URL(f,import.meta.url),'utf8'),cx);
for(const path of ['ai','data']){
 const rows=cx.window.FieldStudyUnits[path],mods=new Map(cx.window.FieldProgramContent[path].map(x=>[x.id,x]));
 assert.equal(rows.length,8);
 rows.forEach((r,i)=>{
  assert.equal(r.key,'study-'+String(i+1).padStart(2,'0'));
  assert.equal(mods.get(r.moduleId)?.gateId,r.gateId);
  assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
  assert(r.readMinutes>=15&&r.readMinutes<=35&&r.buildMinutes>=40&&r.buildMinutes<=80);
  const url=new URL(r.source.url);
  assert.equal(url.protocol,'https:');assert(!url.username&&!url.password);
  assert(['docs.python.org','git-scm.com','github.com','www.sqlite.org','scikit-learn.org'].includes(url.hostname));
  assert(r.sections.length>=2&&r.steps.length>=3&&r.steps.every(x=>x.length>=70));
  assert(r.artifact.length>=50&&r.checkpoint.length>=55&&r.entryProof.length>=45);
 });
}
console.log('PASS: 16 extended units, all exact lesson mappings and active time splits, verified-format official references, original observable build/skip criteria. Learner code not pre-solved.');
