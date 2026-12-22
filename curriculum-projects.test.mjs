/* Read-only checks of project briefs against the shipped capstones and verified guide identifiers. */
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const reads=['data.js','curriculum-guides.js','curriculum-projects.js'];
const ctx=vm.createContext({window:{},URL});
for(const x of reads)vm.runInContext(await readFile(new URL(x,import.meta.url),'utf8'),ctx);
const {TRACKS,FieldCurriculumGuides,FieldCurriculumProjects:all}=ctx.window;
const ids=TRACKS.map(t=>t.id);
assert.equal(ids.length,7);
assert.deepEqual(Array.from(Object.keys(all)),Array.from(ids));
const seen=new Set();
let total=0,capstones=0,alternatives=0,applied=0,edges=0,rubrics=0;
for(const track of TRACKS){
 const x=all[track.id],gates=new Set(FieldCurriculumGuides[track.id].gates.map(g=>g.id));
 assert.equal(x.version,'v1');
 assert.equal(x.projects.length,2);
 const set=[...x.projects,x.independent,x.appliedWork];
 assert.equal(set.length,4);
 for(const [i,p] of set.entries()){
  total++;
  assert(!seen.has(p.id));seen.add(p.id);
  assert.match(p.id,new RegExp('^'+track.id+'-[a-z0-9-]+$'));
  assert.equal(p.revision,1);
  if(i<2){assert.equal(p.title,track.projects[i].name);assert.equal(p.legacyIndex,i);capstones++;}
  else {assert.equal(p.legacyIndex,null);if(i===2)alternatives++;else applied++;}
  assert(new Set(p.gateIds).size>=2);
  assert(p.gateIds.every(id=>gates.has(id)),track.id+' missing guide IDs');
  assert(typeof p.scenario==='string'&&p.scenario.length>65&&p.inputs.length>40&&p.privacy.length>40);
  assert(p.deliverables.length>=3&&p.evidence.length>=3);
  assert(p.fixture&&typeof p.fixture==='object'&&Object.keys(p.fixture).length>=1);
  assert(p.materials.length>=2&&p.materials.every(m=>m.title&&m.kind&&m.license));
  assert(p.acceptance.length>=(i===3?1:2));
  for(const chk of p.acceptance){assert(chk.check.length>20&&chk.expected.length>20&&chk.edge.length>20);edges++;}
  assert(p.rubric.length>=2);
  for(const r of p.rubric){assert(r.criterion&&r.starting.length>15&&r.meeting.length>15&&r.extending.length>15);assert(new Set([r.starting,r.meeting,r.extending]).size===3);rubrics++;}
 }
}
assert.equal(total,28);assert.equal(capstones,14);assert.equal(alternatives,7);assert.equal(applied,7);
assert.equal('state' in ctx.window,false);assert.equal('localStorage' in ctx.window,false);
console.log(`PASS: ${total} stable briefs; exact ${capstones} legacy capstones + ${alternatives} independent + ${applied} applied choices; gate resolution, original fixture seeds, ${edges} edge-linked acceptance checks and ${rubrics} distinct analytic criteria. No UI, storage or account APIs executed.`);

const retail=all.data.projects[0].fixture.batches;
function totalFor(eventDate,receivedBy){
 const unique=new Map();
 for(const batch of retail.filter(b=>b.arrived<=receivedBy))for(const row of batch.events){
  const [id,date,value]=row;if(date===eventDate&&typeof value==='number'&&!unique.has(id))unique.set(id,value);
 }
 return [...unique.values()].reduce((a,b)=>a+b,0);
}
assert.equal(totalFor('2026-01-04','2026-01-05'),15);
assert.equal(totalFor('2026-01-04','2026-01-06'),22);
assert.equal(totalFor('2026-01-05','2026-01-06'),0);
const drill=all.platform.projects[1].fixture,d=drill.drillRule;
const judge=series=>series.filter(v=>typeof v==='number').length<d.minimumValidSamples?'insufficient':
 series.filter(v=>v>d.slowAboveMs).length>=d.minimumSlowSamplesToAlert?'alert':'normal';
assert.equal(judge(drill.baselineMs),'normal');assert.equal(judge(drill.degradedMs),'alert');
assert.equal(judge(drill.recoveredMs),'normal');assert.equal(judge(drill.missingMs),'insufficient');
console.log('PASS: actual retail delayed-arrival totals and reliability fixture cases agree with written acceptance criteria.');
