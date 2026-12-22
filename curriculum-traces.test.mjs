import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const ctx=vm.createContext({window:{},URL});
for(const name of ['curriculum-guides.js','curriculum-practice.js','curriculum-traces.js'])
 vm.runInContext(await readFile(new URL(name,import.meta.url),'utf8'),ctx);
const {FieldCurriculumGuides,FieldGateTraces,FieldCurriculumPractice}=ctx.window;
const ids=Object.values(FieldCurriculumGuides).flatMap(g=>g.gates.map(item=>item.id));
assert.equal(ids.length,34);
assert.deepEqual(Object.keys(FieldGateTraces).sort(),ids.slice().sort());
for(const id of ids){
 const row=FieldGateTraces[id];
 assert.deepEqual(Object.keys(row),['input','reasoning','observed','limit']);
 for(const x of Object.values(row))assert(typeof x==='string'&&x.length>=40&&x.length<=550,id);
 assert(Object.isFrozen(row),id);
}
assert.equal(typeof FieldCurriculumPractice.check,'function');
const obs=(id,s)=>assert(FieldGateTraces[id].observed.includes(s),id+' '+s);
obs('backend-g4','54→47 ms');obs('backend-g4','7 ms');
obs('fde-g3','+0 and +2');obs('fde-g4','76 s');
obs('ai-g1','2 of 5');obs('ai-g1','40.0%');
obs('ai-g3','4/6 (66.7%)');obs('ai-g3','4/7 (57.1%)');
obs('ai-g5','5 correct calls out of 6');
obs('data-g1','14, 33, 42');obs('data-g3','23 versus output 11');obs('data-g4','from 7');obs('data-g4','to 10');obs('data-g5','23 rows');
obs('platform-g3','95.0%');obs('platform-g3','98.8%');obs('platform-g4','3 minutes');obs('platform-g4','9 minutes');obs('platform-g5','18 run minutes');obs('platform-g5','12 more minutes');
obs('embedded-g2','stale at 16 s');obs('embedded-g4','5.6 ms');obs('embedded-g4','0.6 ms overrun');
console.log('PASS: 34 exact gate mappings, bounded and frozen original trace sections, and checked numeric observations for all quantitative traces.');
