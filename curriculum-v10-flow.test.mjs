/* Independent integrity and runtime integration checks for the V10 curriculum. */
import assert from 'node:assert/strict';
import {boot} from './career-v8.test.mjs';
const paths=['backend','fde','ai','data','platform','security','embedded'];
const key='fieldwork-atlas-v1';
const initial={version:1,last:'backend',paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'QA existing checkpoint artifact'}}}};
const route=(p,v='overview',tail='')=>'#/curriculum?path='+p+'&view='+v+tail;
const e=boot({initial,fragment:route('backend')});
const host=e.find('#startup-host'), html=()=>host.innerHTML, actions=()=>new Set([...html().matchAll(/href="([^"]+)"/g)].map(x=>x[1].replaceAll('&amp;','&')));
const {FieldCurriculumSources:source,FieldCurriculumGuides:guides,FieldCurriculumProjects:projectBank,FieldCurriculumPractice:practice,FieldGateTraces:traces,FieldWorkshops:workshops}=e.browser;
const realDomains=new Set(['shopify.engineering','blog.cloudflare.com','www.airbus.com','blog.palantir.com','netflixtechblog.com','airflow.apache.org','www.amazon.jobs','atoz.amazon','security.googleblog.com','www.nasa.gov','www.jpl.nasa.gov']);
const date=x=>x===null||(/^20\d\d-\d\d-\d\d$/.test(x)&&new Date(x).toISOString().slice(0,10)===x&&x<=source.checkedOn);
const controls=(p,g,values)=>({matches:s=>s==='[data-curriculum-check]',dataset:{path:p,gate:g},values});
assert.match(source.checkedOn,/^20\d\d-\d{2}-\d{2}$/);
assert.deepEqual(Object.keys(source.paths).sort(),paths.slice().sort());
const caseUrls=new Set(), roleTitles=new Set(), wrongAnswers=new Map(), best=new Map();
// Hand-derived fixture decisions in UI order. Their values are checked separately
// from the single-correct-combination property (no self-reported readiness check).
const expected={
 backend:[[1,0],[2,0],[1,2],[1,2]],
 fde:[[0,1],[1,2],[2,0],[1],[2,0]],
 ai:[[1,0],[2,0],[1,2],[1,0],[0,1]],
 data:[[1,2],[2,0],[0],[1,0],[1,2]],
 platform:[[0],[2,1],[1],[0],[1,0]],
 security:[[1,2],[1,1],[1,0],[2,1],[0]],
 embedded:[[1,1],[1,2],[0,1],[2,0],[1]]
};
let gates=0, projectCount=0, guidedCheckpoints=0, pilotDepth=0;
assert(traces&&workshops,"production script order must load the original traces and guided workshops");
for(const p of paths){
 const {case:c,role:r}=source.paths[p];
 assert(['company-case','documented-pattern','project-history'].includes(c.kind));
 assert(['historical-profile','program-announcement','posting-reference'].includes(r.kind));
 for(const rec of [c,r]) {
  const u=new URL(rec.url);assert.equal(u.protocol,'https:');assert(realDomains.has(u.hostname));
  assert(date(rec.publishedOn)&&date(rec.updatedOn));
  if(rec.publishedOn&&rec.updatedOn)assert(rec.publishedOn<=rec.updatedOn);
 }
 for(const prop of ['actor','problem','approach','reportedResult','limits','exercise'])assert(c[prop]?.length>(prop==='actor'?2:23), p+' '+prop);
 assert(r.title&&r.employer&&r.signal&&r.limits&&date(r.publishedOn)&&r.publishedOn);
 assert.match(r.status,/not a (?:vacancy|posting)|availability not assessed/i);
 for(const prop of ['location','eligibility','pay'])assert(r[prop]===null||typeof r[prop]==='string');
 caseUrls.add(c.url);roleTitles.add(r.title);
 await e.go(route(p,'field'));
 assert(actions().has(c.url)&&actions().has(r.url));
 assert.match(html(),/Source dates.*<dt>Checked<\/dt>/s);
 assert.match(html(),/noopener noreferrer/);
 assert(!html().includes('>null<')&&!html().includes('>undefined<'));
 assert.match(html(),/not.*current opening|don’t prove.*current opening/i);
 await e.go(route(p));
 assert(actions().has(route(p,'learn','&gate='+guides[p].gates[0].id)));
 assert.equal(guides[p].gates.length,expected[p].length,p+' fixture cross-check coverage');
 for(const [index,g] of guides[p].gates.entries()){
  gates++;
  await e.go(route(p,'learn','&gate='+g.id));
  assert.match(html(),/The concept|Worked teaching example/i);
  const trace=traces[g.id], session=workshops[g.id];
  assert(trace && session, 'missing trace or workshop for '+g.id);
  assert.match(html(),/Illustrative worked example/i);
  for(const key of ['input','reasoning','observed','limit'])assert(trace[key]?.length>26,g.id+' '+key);
  assert.match(html(),/Guided workshop/);
  assert(session.steps.length>=(guides[p].pilot?3:2));
  guidedCheckpoints+=session.steps.length;
  if(guides[p].pilot){
   pilotDepth++;
   for(const key of ['mechanism','decision','pitfall'])assert(session.deepDive?.[key]?.length>40);
   assert.match(html(),/Why this approach works/);
  }
  for(const x of session.steps)for(const key of ['action','expect','why'])assert(x[key]?.length>15);
  const disclosures=[...html().matchAll(/<details[^>]*><summary>Expected observation and why<\/summary>/g)];
  assert.equal(disclosures.length,session.steps.length,'every guidance step has a separate expected result and rationale');
  assert.match(html(),/Record evidence/);
  assert.match(html(),/data-curriculum-check/);
  assert(!html().includes('id="curriculum-result"'));
  assert(!html().includes('Matches the expected decision'));
  assert.equal(g.review.humanReviewed,false);
  assert(g.evidence.length>20&&g.criteria.length>20&&g.prerequisiteSkills.length>=1);
  const a=practice.find(p,g.id);
  assert(a.controls.length>0&&a.worked===undefined&&a.outcomes===undefined);
  let variants=[{}];
  for(const field of a.controls)variants=variants.flatMap(prev=>field.choices.map(ch=>({...prev,[field.id]:ch.value})));
  const scored=variants.map(v=>[v,practice.check(p,g.id,v)]);
  const correct=scored.filter(([,s])=>s.correct);
  assert.equal(correct.length,1,p+' '+g.id+' unique fixture decision');
  assert.deepEqual(Object.values(correct[0][0]),expected[p][index].map(k=>'c'+k),p+' '+g.id+' independently checked fixture decision');
  const wrong=scored.find(([,s])=>!s.correct);
  assert(wrong);
  assert.equal(practice.check(p,g.id,{}),null);
  assert.equal(practice.check(p,g.id,{...correct[0][0],keywords:'works tested correct'}),null);
  assert.equal(practice.check(p,g.id,Object.fromEntries(a.controls.map(x=>[x.id,'works tested correct']))),null,'must not grade strength/word matching');
  wrongAnswers.set(g.id,wrong[0]);best.set(g.id,correct[0][0]);
  if (g.legacyCheckpoint) {
   const link='#/path/'+p+'/learn?checkpoint='+g.legacyCheckpoint;
   assert(actions().has(link));await e.go(link);assert(e.html().includes('id="lesson-'+g.legacyCheckpoint+'" open'));
  }
 }
 const b=projectBank[p], projects=[...b.projects,b.independent,b.appliedWork].filter(Boolean);
 await e.go(route(p,'projects'));
 for(const brief of projects){
  projectCount++;
  const href=route(p,'projects','&project='+brief.id);assert(actions().has(href));
  await e.go(href);
  assert.match(html(),/Acceptance checks/);
  assert.match(html(),/Evidence to keep/);
  assert.match(html(),/Review rubric/);
  assert(actions().has('#/path/'+p+'/projects'));
  await e.go(route(p,'projects'));
 }
}
assert.equal(caseUrls.size,7);assert.equal(roleTitles.size,7);
assert.equal(gates,34);assert.equal(projectCount,28);assert.equal(pilotDepth,14);assert(guidedCheckpoints>=82);
const first=guides.backend.gates[0].id;
await e.go(route('backend','learn','&gate='+first));
const box=host.querySelector('[data-curriculum-feedback]');
await e.host(host,'submit',controls('backend',first,wrongAnswers.get(first)));
assert.match(box.innerHTML,/Not quite/);
assert.equal(e.document.activeElement?.id,'curriculum-result');
await e.host(host,'submit',controls('backend',first,best.get(first)));
assert.match(box.innerHTML,/Matches the expected decision/);
assert.match(box.innerHTML,/doesn’t change checkpoint progress/);
await e.host(host,'change',{id:'curriculum-path',value:'data'});
assert.equal(e.location.hash,route('data','learn'));
assert.equal(e.requests.length,0);assert.equal(e.writes.length,0);
assert.deepEqual(JSON.parse(e.storage[key]),initial);
const privateFixture='QA PRIVATE GATE NOTE MUST NOT ENTER MARKDOWN';
const privateEntry=e.browser.FieldGateNotes.entry('backend',first,{kind:'independent',observation:privateFixture,method:'Synthetic verification trace'},{now:()=> '2026-12-22T10:00:00.000Z',uid:()=> 'qa-portfolio-private'});
const withNote={...initial,paths:{backend:{...initial.paths.backend,gateNotes:[privateEntry]}}};
const exportRuntime=boot({initial:withNote,fragment:'#/portfolio'});
assert(!exportRuntime.html().includes(privateFixture));
await exportRuntime.click({export:'1'});
assert.equal(exportRuntime.downloads.length,1);
const markdown=await exportRuntime.downloads[0].blob.text();
assert.match(markdown,/Engineering portfolio/);
assert(!markdown.includes(privateFixture));
assert(!markdown.includes('Synthetic verification trace'));
assert.deepEqual(exportRuntime.stored(),JSON.parse(JSON.stringify(withNote)));
console.log('V10 QA passed: seven attributed cases and role references, '+gates+' gates with fixture-graded checks, '+guidedCheckpoints+' guided workshop steps, '+projectCount+' actual project briefs, no practice writes/network, and legacy checkpoints intact.');
