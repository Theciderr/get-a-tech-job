/* V9 first-role release gates. Actual production modules with the V8 deterministic DOM/storage harness. */
import assert from 'node:assert/strict';
import {boot} from './career-v8.test.mjs';
const paths=['backend','fde','ai','data','platform','security','embedded'];
const route=(path,n)=>'#/career?mode=first&path='+path+'&step='+n;
const pane=(e)=>e.html().split('<main id="main"')[1]?.split('</main>')[0]||'';
const init={version:1,last:'backend',paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'QA private artifact'}}}};
const e=boot({initial:init,fragment:'#/career'});
const decode=s=>s.replaceAll('&amp;','&');
const stages=['Orient','Foundations','Build proof','Rehearse','Apply'];
const exercises=new Set();
for(const id of paths){
 const d=e.browser.FieldZeroData[id];
 assert(d.fixture.length>40&&d.steps.length>=3&&d.vocabulary.length>=3&&d.practice.length>20&&d.proof.length>20);
 assert(d.check.question.endsWith('?')&&d.check.answer.length>25);
 exercises.add(d.fixture);
 for(let step=1;step<=5;step++){
  await e.go(route(id,step));const h=pane(e);
  for(const id of ["career-title","career-path"])assert.equal(h.split('id="'+id+'"').length-1,1,"single labeled "+id);
  const n=h.match(/<nav class="zero-route"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert(n,'stage navigation present: '+id+' '+step);
  const items=[...n.matchAll(/<a href="([^"]+)" ([^>]*)>[\s\S]*?<strong>([^<]+)<\/strong>/g)];
  assert.deepEqual(items.map(x=>decode(x[1])),stages.map((_,i)=>route(id,i+1)));
  assert.deepEqual(items.map(x=>x[3]),stages);
  assert.equal(items.filter(x=>x[2].includes('aria-current="step"')).length,1);
  assert.match(items[step-1][2],/aria-current="step"/);
  assert(h.includes('data-zero-stage="'+step+'"'));
  assert(!h.includes('QA private artifact'));
  if(step<5)assert(!/Open application tracker|linkedin\.com\/jobs|data-application-brief/.test(h),'premature apply on '+id+':'+step);
  if(step===1)assert.match(h,/Try the first exercise/);
  if(step===2){
   assert.match(h,/<details[^>]*>\s*<summary[^>]*>Check your answer<\/summary>/i);
   assert.match(h,/Check yourself|predict/i);
   assert.match(h,/Expected result/);
   assert.match(h,/data-basics-run/);
   assert.match(h,/data-basics-output role="status"/);
   const deep='#/path/'+id+'/learn?checkpoint='+d.next.checkpoint;
   const first='#/curriculum?path='+id+'&view=learn&gate='+id+'-g1';assert(decode(h).includes(first),'foundations should hand off to the ordered role curriculum');await e.go(first);assert(e.find('#startup-host').innerHTML.includes('curriculum-focus'));
   await e.go(deep);assert(pane(e).includes('id="lesson-'+d.next.checkpoint+'" open'));
  }
  if(step===3)assert(h.includes('#/path/'+id+'/projects'));
  if(step===4)assert(h.includes('#/path/'+id+'/career?focus=interview'));
  if(step===5)assert(h.includes('#/path/'+id+'/career?focus=applications'));
 }
}
assert.equal(exercises.size,7);
await e.go(route('ai',3));
await e.change('career-path','data',{careerPath:''});
assert.equal(e.location.hash,route('data',3));
await e.go(route('ai',99));assert.match(pane(e),/data-zero-stage="1"/);
await e.go(route('ai',0));assert.match(pane(e),/data-zero-stage="1"/);
assert.equal(e.writes.length,0);assert.equal(e.requests.length,0);assert.deepEqual(e.stored(),init);
console.log('PASS V9 — 35 first-role routes, seven original prediction-and-reveal exercises, exact workbench actions, stage-preserving path change, route fallback, unchanged progress, no network.');

