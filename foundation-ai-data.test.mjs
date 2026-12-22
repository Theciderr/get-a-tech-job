/* Shape and ordering only; the learner's future programs are deliberately not prebuilt here. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const cx=vm.createContext({window:{FieldFoundations:{other:[{key:'fnd-01'}]}}});
for(const name of ['program-ai-data.js','foundation-ai-data.js'])
 vm.runInContext(await readFile(new URL(name,import.meta.url),'utf8'),cx);
assert.equal(cx.window.FieldFoundations.other[0].key,'fnd-01');
for(const path of ['ai','data']){
 const rows=cx.window.FieldFoundations[path], mappings=new Map(cx.window.FieldProgramContent[path].map(m=>[m.id,m.gateId]));
 assert.equal(rows.length,6);
 rows.forEach((r,i)=>{
  assert.equal(r.key,'fnd-0'+(i+1));
  assert.equal(r.gateId,mappings.get(r.moduleId));
  assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
  assert(r.range[0]<r.minutes&&r.range[1]>r.minutes);
  assert(r.sections.length>=3&&r.steps.length>=4&&r.support.length>=3);
  for(const ref of [r.source,...r.support]){
   const u=new URL(ref.url);
   assert.equal(u.protocol,'https:');
   assert(['cs50.harvard.edu','github.com'].includes(u.hostname)&&!u.username&&!u.password);
  }
  assert(r.steps.some(x=>/Original Fieldwork build/.test(x)));
  assert(r.entryProof.length>=65&&r.artifact.length>=65&&r.checkpoint.length>=65);
 });
}
console.log('PASS: 12 original true-zero blocks, correct module links, no overwrite of sibling paths, bounded ranges, primary source schemes, and independent local evidence.');
