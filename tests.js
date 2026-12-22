/* Exercise the production JS with lightweight DOM/storage stubs. No browser or dependencies. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=__dirname,source=n=>fs.readFileSync(path.join(dir,n),'utf8');
const storage={}; let c,passed=0;
function test(title,f){f();console.log('PASS '+(++passed)+' — '+title);}
function start(hash='#/') {
 const root={innerHTML:'',handlers:{},addEventListener(k,v){this.handlers[k]=v}};
 const element={focus(){},scrollIntoView(){},textContent:''};
 const w={handlers:{},scrollTo(){},scrollY:0,addEventListener(k,v){this.handlers[k]=v},crypto:{randomUUID:()=>String(Math.random())}};
 const ctx=vm.createContext({window:w,document:{getElementById:()=>root,querySelector:()=>element},location:{hash},FormData:class{constructor(f){return Object.entries(f.values)}},URL,localStorage:{getItem:key=>storage[key],setItem:(key,value)=>storage[key]=value}});
 c={root,w,ctx};
 for(const f of ['data.js','app.js']) vm.runInContext(source(f),ctx,{filename:f});
}
const go=hash=>{c.ctx.location.hash=hash;c.w.handlers.hashchange()};
const click=dataset=>c.root.handlers.click({target:{closest:s=>s==='button'?{dataset,hasAttribute:()=>false}:null}});
const submit=(form,id,values)=>c.root.handlers.submit({target:{dataset:{form,id},values,querySelectorAll:()=>[]},preventDefault(){}});
const change=target=>c.root.handlers.change({target});
const state=()=>JSON.parse(storage['fieldwork-atlas-v1']);
const screen=()=>c.root.innerHTML;
const ids=['backend','fde','ai','data','platform','security','embedded'];
test('Entry-point assets, atlas, and path finder',()=>{
 const h=source('index.html');for(const f of ['styles.css','data.js','app.js']){assert(h.includes(f));assert(fs.statSync(path.join(dir,f)).size>0);}
 assert(h.indexOf('data.js')<h.indexOf('app.js'));
 start();assert.equal((screen().match(/class="track-card"/g)||[]).length,7);
 go('#/explore');assert.equal((screen().match(/class="track-card"/g)||[]).length,7);
});
test('Seven independent curricula, 42 checkpoints, 14 project briefs, resources and role material',()=>{
 const ts=c.w.TRACKS;
 assert.deepEqual(Array.from(ts,t=>t.id),ids);
 for(const t of ts) {
  assert.equal(t.levels.length,3);
  assert(t.levels.every(l=>l.checkpoints.length===2&&l.checkpoints.every(x=>x.title&&x.task&&x.proof)));
  assert.equal(t.projects.length,2);assert(t.projects.every(p=>p.name&&p.brief&&p.acceptance));
  assert(t.resources.length>=3&&t.resources.every(r=>r.title&&new URL(r.url).protocol==='https:'));
  assert(t.interview.length>=2&&t.apply&&t.fit.length>=2);
 }
});
test('All seven route workspaces, aptitude and role-fit state',()=>{
 for(const id of ids) {
  go('#/path/'+id+'/overview');assert(screen().includes('ILLUSTRATIVE FIELD SCENARIO'));
  click({quiz:'1'});assert.equal(state().paths[id].quiz,1);assert(screen().includes('class="feedback"'));
  change({dataset:{fit:'0'},checked:true});assert.equal(state().paths[id].fits['0'],true);
  go('#/path/'+id+'/learn');assert.equal((screen().match(/data-form="proof"/g)||[]).length,6);
  go('#/path/'+id+'/projects');assert.equal((screen().match(/data-project="/g)||[]).length,2);
  go('#/path/'+id+'/career');assert((screen().match(/data-form="interview"/g)||[]).length>=2);
 }
});
test('Proof saving, escaping, path switching, reload persistence and reopening',()=>{
 go('#/path/backend/learn');submit('proof','0-0',{proof:'Check <script> & note'});
 assert(screen().includes('1 of 6 checkpoints'));assert(screen().includes('Check &lt;script&gt; &amp; note'));
 change({id:'switch-path',value:'ai',dataset:{}});assert.equal(c.ctx.location.hash,'#/path/ai/learn');
 c.w.handlers.hashchange();assert(screen().includes('0 of 6 checkpoints'));
 start('#/path/backend/learn');assert(screen().includes('1 of 6 checkpoints'));assert(screen().includes('Check &lt;script&gt; &amp; note'));
 click({reopen:'0-0'});assert(screen().includes('0 of 6 checkpoints'));assert(screen().includes('Check &lt;script&gt; &amp; note'));
});
test('Project selection, custom brief, artifact logging and portfolio aggregation',()=>{
 go('#/path/backend/projects');click({project:'1'});assert.equal(state().paths.backend.project,'1');
 submit('custom','',{custom:'Small API. Pass contract tests.'});assert.equal(state().paths.backend.project,'custom');
 submit('evidence','',{title:'Proof title',note:'Measured response',url:'https://example.com/public-test'});assert(screen().includes('Proof title'));
 go('#/portfolio');assert(screen().includes('Proof title'));assert(screen().includes('Small API. Pass contract tests.'));
});
test('Interview answers and application add/update/remove, scoped to one path',()=>{
 go('#/path/backend/career');submit('interview','0',{answer:'Outcome and measurement.'});
 submit('application','',{company:'QA demo',role:'Demo placeholder',status:'Researching',url:''});assert(screen().includes('Demo placeholder'));
 assert.equal(state().paths.backend.interviews[0],'Outcome and measurement.');
 assert.equal(state().paths.ai.applications.length,0);
 const row=state().paths.backend.applications[0];
 change({dataset:{stage:row.id},value:'Interviewing'});assert.equal(state().paths.backend.applications[0].status,'Interviewing');
 click({remove:'application',id:row.id});assert.equal(state().paths.backend.applications.length,0);
});
console.log(passed+' check groups passed. Browser rendering is not exercised by this harness.');
