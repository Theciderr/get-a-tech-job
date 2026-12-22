import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const w={FieldFluency:{retain:['unchanged']}};
const ctx=vm.createContext({window:w});
for(const f of ['program-ai-data.js','fluency-ai-data.js']) vm.runInContext(readFileSync(new URL(f,import.meta.url),'utf8'),ctx);
assert.equal(w.FieldFluency.retain[0],'unchanged');
for(const p of ['ai','data']){
 const rows=w.FieldFluency[p], modules=new Map(w.FieldProgramContent[p].map(m=>[m.id,m.gateId]));
 assert.equal(rows.length,4);
 rows.forEach((r,i)=>{
   assert.equal(r.key,'flu-0'+(i+1)); assert.equal(r.gateId,modules.get(r.moduleId));
   assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
   assert(r.range[0]>=300&&r.range[0]<r.minutes&&r.minutes<r.range[1]&&r.range[1]<=840);
   assert(r.sections.length>=3&&r.steps.length===5&&r.support.length);
   assert(r.entryProof.includes(r.moduleId)&&r.checkpoint.length>100);
   assert(r.steps[3].includes('Session 4')&&/peer/i.test(r.steps[4])&&/interview/i.test(r.steps[4]));
   for(const x of [r.source,...r.support]){
      const u=new URL(x.url); assert.equal(u.origin,'https://github.com'); assert(u.pathname.startsWith('/DataTalksClub/'));
   }
 });
 console.log(p,rows.reduce((t,r)=>t+r.minutes,0),'nominal active minutes, not observed learner time');
}
console.log('PASS: eight sprint contracts, current publisher URL structure, ordered modules, delayed transfer/review and protected sibling records.');
