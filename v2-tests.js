/* V2 functional QA. Runs production scripts in Node using explicit DOM and transport stubs. */
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const dir=__dirname;
const read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const plain=value=>JSON.parse(JSON.stringify(value));
const dataCode=read('data.js');
const key='fieldwork-atlas-v1';
const idList=['backend','fde','ai','data','platform','security','embedded'];
const allowedIds=new Set(idList);
const cleanStats={version:1,last:'backend',paths:{}};
const legacyFixture={version:1,last:'backend',paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'Earlier progress stays'}}}};
function target(){
 const handlers=new Map();
 return {addEventListener(k,f){if(!handlers.has(k))handlers.set(k,[]);handlers.get(k).push(f);},
 async fire(k,e={}){for(const f of handlers.get(k)||[]) await f(e);},
 dispatchEvent(e){this.fire(e.type,e);return true;}};
}
function fakeEl(){return {...target(),focus(){},scrollIntoView(){},textContent:'',value:'',files:[],click(){},dataset:{}};}
function makeEnv({store={},hosted=false,transport,hash='#/',confirm=true,formErrors=[]}={}){
 const requests=[],notices=[],downloads=[],objects=new Map(),elements=new Map();
 class FakeEvent{constructor(type,options){this.type=type;Object.assign(this,options);}}
 class ObjectURL extends URL {
  static createObjectURL(blob){const u='blob:fieldwork-tests/'+(objects.size+1);objects.set(u,blob);return u;}
  static revokeObjectURL(){}
 }
 const root={...target(),innerHTML:''};
 const window={...target(),scrollY:0,scrollTo(){},crypto:{randomUUID:()=>String(Math.random())},FIELDWORK_HOSTED:hosted,confirm:()=>confirm,navigator:{onLine:true}};
 const document={...target(),getElementById:id=>id==='app'?root:(elements.get('#'+id)||null),
 querySelector(selector){if(!elements.has(selector))elements.set(selector,fakeEl());return elements.get(selector);},
 createElement(type){if(type==='a')return{click(){downloads.push({name:this.download,blob:objects.get(this.href)});}};return fakeEl();}};
 const localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v;},removeItem:k=>{delete store[k];}};
 const fetch=async(resource,options={})=>{requests.push({resource,options});if(!transport)throw new Error('Offline stub; no real network');const response=await transport(resource,options);const value=await response.json();const raw=JSON.stringify(value);return {status:response.status,ok:response.ok,json:async()=>vm.runInContext('JSON.parse('+JSON.stringify(raw)+')',cx)};};
 class FakeFormData{constructor(form){return Object.entries(form.values||{});}}
 const location={hash,protocol:'https:',origin:'https://example.test',href:'https://example.test/'+hash};
 const cx=vm.createContext({window,document,localStorage,URL:ObjectURL,Blob,FormData:FakeFormData,fetch,Response,Headers,Request,TextEncoder,TextDecoder,AbortController,URLSearchParams,Event:FakeEvent,CustomEvent:FakeEvent,location,navigator:window.navigator,confirm:()=>confirm,console,setTimeout:(f,ms)=>setTimeout(f,ms).unref(),clearTimeout});
 Object.assign(window,{localStorage,location,fetch,document,URL:ObjectURL,Blob,Event:FakeEvent,CustomEvent:FakeEvent});
 const run=(code,filename)=>vm.runInContext(code,cx,{filename});
 const goto=async hash=>{location.hash=hash;await window.fire('hashchange');};
 const html=()=>root.innerHTML;
 const click=async(dataset,selector='button')=>{const item={...fakeEl(),dataset,hasAttribute(a){return a.startsWith('data-')&&a.slice(5) in dataset;},closest(){return null;}};
 const node={...item,closest:s=>s===selector?item:null};await root.fire('click',{target:node,preventDefault(){}});};
 const change=async selector=>root.fire('change',{target:selector,type:'change',preventDefault(){}});
 const input=async selector=>root.fire('input',{target:selector,type:'input',preventDefault(){}});
 const submit=(form,id,values)=>root.fire('submit',{target:{dataset:{form,id},values,matches:()=>false,querySelectorAll:()=>[],elements:{url:{setCustomValidity:s=>formErrors.push(s),reportValidity(){},addEventListener(){}}}},preventDefault(){}});
 return {run,cx,window,root,document,store,location,html,requests,notices,downloads,goto,click,change,input,submit};
}
function testRunner(){
 let passed=0;
 const test=async(title,f)=>{await f();console.log('PASS '+(++passed)+' — '+title);};
 const complete=()=>console.log(passed+' V2 check groups passed. Real browser rendering is not part of this harness.');
 return {test,complete};
}

(async()=>{
const {test,complete}=testRunner();
const validationCode=read('validation.js');
const loadValidator=e=>{e.run(validationCode,'validation.js');};
const check=(e,value)=>plain(e.run('FieldState.validate(JSON.parse('+JSON.stringify(JSON.stringify(value))+'))'));
const checkRaw=(e,raw)=>plain(e.run('FieldState.validate(JSON.parse('+JSON.stringify(raw)+'))'));
await test('Backup schema accepts V1 data without losing earlier path proof',()=>{
 const e=makeEnv();loadValidator(e);
 assert.deepEqual(check(e,legacyFixture),legacyFixture);
 assert.deepEqual(check(e,cleanStats),cleanStats);
});
await test('Backup schema rejects malformed shape, unsupported versions, unknown fields, and bad activity links',()=>{
 const e=makeEnv();loadValidator(e);
 const bad=[
 null,[],{}, {version:45,paths:{},last:'ai'}, {version:2,paths:{},last:'not-a-path'},
 {version:2,last:'backend',paths:{security:{evidence:[{id:'example',title:'Test evidence',note:'No permitted link',url:'data:text/plain,not-a-web-link'}]}}},
 {version:2,last:'security',paths:{security:{unrecognized:'must not be ignored'}}},
 {version:2,last:'security',paths:{},prefs:{bookmarks:['security','security']}},
 {version:2,last:'security',paths:{},prefs:{studyMinutes:0}},
 {version:2,last:'security',paths:{security:{applications:[{id:'q1',company:'QA sample',role:'Sample',url:'',status:'not-a-status'}]}}}
 ];
 for(const value of bad)assert.throws(()=>check(e,value));
 assert.throws(()=>checkRaw(e,'{"version":2,"last":"security","paths":{"__proto__":{}}}'));
 assert.throws(()=>checkRaw(e,'{"version":2,"last":"security","paths":'));
});
await test('Backup size validation rejects oversized valid-shaped record before storage',()=>{
 const e=makeEnv();loadValidator(e);
 const value={version:2,last:'backend',paths:Object.fromEntries(idList.map(id=>[id,{evidence:Array.from({length:80},(_,i)=>({id:'e'+i,title:'Fixture',note:'x'.repeat(1100),url:''}))}]))};
 assert.throws(()=>check(e,value),/larger than 512 KB/);
});
await test('V2 proof, bookmarks, lesson notes and career stages survive validation + serialization',()=>{
 const e=makeEnv();loadValidator(e);
 const draft={version:2,last:'backend',paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'Reproducible proof'},notes:{'0-1':'Further reading'},favoriteResources:{'0':true}},data:{applications:[{id:'q1',company:'QA sample',role:'Sample',status:'Researching',url:'https://example.com/'}]}},prefs:{shortlist:['backend','data'],interest:'ai',goal:'Build persisted evidence'}};
 assert.deepEqual(checkRaw(e,JSON.stringify(check(e,draft))),draft);
});

const syncCode=read('sync.js');
const remoteAccount='1'.repeat(64);
const remoteOther='2'.repeat(64);
const res=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json'}});
const isolatedDraft={version:1,last:'data',paths:{data:{notes:{'0-0':'Current account data note'}}}};
const secondDraft={version:1,last:'security',paths:{security:{proofs:{'0-1':'Another tab saved this'}}}};
function syncMock({store={},hosted=true,transport}={}){
 const e=makeEnv({store,hosted,transport});loadValidator(e);
 e.run('window.FieldState=FieldState');
 e.run(syncCode,'sync.js');
 const sync=e.window.FieldworkSync;
 let current=e.run('JSON.parse('+JSON.stringify(JSON.stringify(cleanStats))+')');
 const hooks={getState:()=>current,applyState:v=>{current=v;}};
 const set=v=>{current=e.run('JSON.parse('+JSON.stringify(JSON.stringify(v))+')');return sync.save(current);};
 return {e,sync,hooks,set,current:()=>plain(current)};
}
await test('Standalone mode only saves browser progress and does not call the API',async()=>{
 const run=syncMock({hosted:false,store:{[key]:JSON.stringify(legacyFixture)}});
 assert.deepEqual(plain(run.sync.initial()),legacyFixture);
 assert.equal((await run.sync.start(run.hooks)).mode,'local');
 const save=run.set(isolatedDraft);
 assert.equal(save.mode,'local');
 assert.deepEqual(JSON.parse(run.e.store[key]),isolatedDraft);
 assert.equal(run.e.requests.length,0);
});
await test('First host visit keeps local V1 data separate until import, and never writes without an explicit save',async()=>{
 const writes=[];
 const run=syncMock({store:{[key]:JSON.stringify(legacyFixture)},transport:(resource,opt)=>{
  assert.equal(resource,'/api/state');assert.equal(opt.credentials,'same-origin');
  if(opt.method==='PUT'){const body=JSON.parse(opt.body);writes.push(body);return res({account:remoteAccount,revision:1,state:body.state});}
  return res({account:remoteAccount,revision:0,state:null});
 }});
 assert.equal(run.sync.initial(),null);
 const started=await run.sync.start(run.hooks);assert.equal(started.mode,'ready');assert.equal(started.hasLegacy,true);
 assert.deepEqual(run.current(),cleanStats);assert.equal(writes.length,0);
 assert.equal(run.sync.importLegacy().mode,'dirty');
 assert.deepEqual(run.current(),legacyFixture);assert.equal(writes.length,0);
 assert.equal((await run.sync.push()).mode,'synced');
 assert.deepEqual(writes,[{account:remoteAccount,revision:0,state:legacyFixture}]);
 assert.deepEqual(JSON.parse(run.e.store[key]),legacyFixture);
});
await test('Signed-out host neither exposes previous account cache nor sends a write',async()=>{
 const run=syncMock({store:{[key]:JSON.stringify(legacyFixture),['fieldwork-private-v2:'+remoteAccount]:JSON.stringify({revision:3,state:isolatedDraft,dirty:true})},transport:()=>res({error:'sign_in_required'},401)});
 assert.equal(run.sync.initial(),null);
 assert.equal((await run.sync.start(run.hooks)).mode,'signed-out');
 assert.deepEqual(run.current(),cleanStats);
 assert.equal(run.sync.status().hasLegacy,false);
 assert(run.e.requests.every(call=>call.options.method!=='PUT'));
});
await test('Stale cloud save preserves the unsynced browser edit, then explicit pull restores the cloud copy',async()=>{
 let remote={account:remoteAccount,revision:1,state:isolatedDraft};
 let puts=0;
 const run=syncMock({transport:(p,o)=>{
  if(o.method!=='PUT')return res(remote);
  puts++;const body=JSON.parse(o.body);assert.equal(body.revision,1);
  return res({error:'revision_conflict',revision:remote.revision},409);
 }});
 assert.equal((await run.sync.start(run.hooks)).mode,'synced');
 assert.deepEqual(run.current(),isolatedDraft);
 assert.equal(run.set(legacyFixture).mode,'dirty');
 remote={account:remoteAccount,revision:2,state:secondDraft};
 assert.equal((await run.sync.push()).mode,'conflict');
 assert.deepEqual(run.current(),legacyFixture);
 assert.equal((await run.sync.push()).mode,'conflict');assert.equal(puts,1);
 assert.equal((await run.sync.pull()).mode,'synced');
 assert.deepEqual(run.current(),secondDraft);
});
await test('Offline save keeps browser draft and reload requires identity before showing account draft',async()=>{
 let online=true;
 const run=syncMock({transport:()=>{if(online)return res({account:remoteAccount,revision:1,state:isolatedDraft});throw new Error('offline');}});
 await run.sync.start(run.hooks);
 assert.equal(run.set(legacyFixture).mode,'dirty');online=false;
 assert.equal((await run.sync.push()).mode,'offline');
 assert.deepEqual(run.current(),legacyFixture);
 const saved=JSON.parse(run.e.store['fieldwork-private-v2:'+remoteAccount]);assert.equal(saved.dirty,true);assert.deepEqual(saved.state,legacyFixture);
 const next=syncMock({store:run.e.store,transport:()=>res({account:remoteAccount,revision:1,state:isolatedDraft})});
 assert.equal(next.sync.initial(),null);
 assert.equal((await next.sync.start(next.hooks)).mode,'dirty');
 assert.deepEqual(next.current(),legacyFixture);
});
await test('Server refusal on account switch clears the old account’s workspace',async()=>{
 let currentRemote={account:remoteAccount,revision:1,state:isolatedDraft};
 let puts=0;
 const run=syncMock({transport:(p,o)=>{if(o.method==='PUT'){puts++;return res({error:'account_changed'},403);}return res(currentRemote);}});
 await run.sync.start(run.hooks);run.set(legacyFixture);
 currentRemote={account:remoteOther,revision:1,state:secondDraft};
 assert.equal((await run.sync.push()).mode,'signed-out');
 assert.equal(puts,1);assert.deepEqual(run.current(),cleanStats);
});



await test('Confirmed conflict overwrite uses the observed revision; a newer intervening save is never overwritten',async()=>{
 let remote={account:remoteAccount,revision:1,state:isolatedDraft};let received=[];
 const run=syncMock({transport:(p,o)=>{
  if(o.method!=='PUT')return res(remote);
  const body=JSON.parse(o.body);received.push(body.revision);
  if(body.revision!==remote.revision)return res({error:'revision_conflict',revision:remote.revision},409);
  remote={account:remoteAccount,revision:remote.revision+1,state:body.state};return res(remote);
 }});
 await run.sync.start(run.hooks);run.set(legacyFixture);
 remote={account:remoteAccount,revision:2,state:secondDraft};
 assert.equal((await run.sync.push()).conflictRevision,2);
 remote={account:remoteAccount,revision:3,state:isolatedDraft};
 assert.equal((await run.sync.push({overwrite:true})).conflictRevision,3);
 assert.equal(remote.revision,3);assert.deepEqual(remote.state,isolatedDraft);
 assert.deepEqual(received,[1,2]);assert.deepEqual(run.current(),legacyFixture);
 assert.equal((await run.sync.push({overwrite:true})).mode,'synced');
 assert.equal(remote.revision,4);assert.deepEqual(remote.state,legacyFixture);
});

const opsCode=read('operations.js');
const atlasCode=read('atlas.js');
function bootUI(options={}) {
 const e=makeEnv(options);
 for(const selector of ['#atlas-results','#atlas-count','#atlas-weekly-goal','#notice','#main','#sync-controls','#data-decision button'])e.document.querySelector(selector);
 loadValidator(e);e.run('window.FieldState=FieldState');
 e.run(syncCode,'sync.js');
 e.run(dataCode,'data.js');
 e.run(atlasCode,'atlas.js'); for(const name of ['learning.js','course.js','labs.js']) e.run(read(name),name);
 e.run(opsCode,'operations.js');e.run(read('app.js'),'app.js');
 return e;
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const openBackup=async(e,payload)=>{
 const raw=typeof payload==='string'?payload:JSON.stringify(payload);
 await e.change({id:'backup-file',dataset:{},files:[{size:Buffer.byteLength(raw),text:async()=>raw}]});await tick();
};
const hit=async(e,id)=>{await e.click({ops:id},'[data-ops]');await tick();};
await test('V2 atlas searches, empty states, clear, comparison, and shortlist survives reload',async()=>{
 const store={[key]:JSON.stringify(legacyFixture)};
 let e=bootUI({store,hash:'#/atlas'});
 assert(e.html().includes('Search paths, roles or skills'));
 await e.input({dataset:{atlasSearch:''},value:'sensors',id:'atlas-search',type:'search'});
 assert.match(e.document.querySelector('#atlas-results').innerHTML,/Embedded Systems/);
 await e.input({dataset:{atlasSearch:''},value:'qxz-nomatchingpath',id:'atlas-search',type:'search'});
 assert.match(e.document.querySelector('#atlas-results').innerHTML,/No paths match/);
 await e.click({atlasClear:'1'});
 assert(!e.html().includes('No paths match'));
 await e.click({atlasSave:'backend'});
 await e.click({atlasCompare:'backend'});
 await e.click({atlasCompare:'embedded'});
 await e.goto('#/compare');
 assert.match(e.html(),/Product &amp; Backend Engineering/);assert.match(e.html(),/Embedded Systems &amp; Robotics/);
 assert.deepEqual(JSON.parse(store[key]).prefs.shortlist,['backend']);
 e=bootUI({store,hash:'#/dashboard'});
 assert.match(e.html(),/Bookmarked paths/);
 assert.match(e.html(),/Product &amp; Backend Engineering/);
});
await test('Using V2 data page exports a JSON envelope, rejects malformed input, previews then explicitly replaces on restore',async()=>{
 const store={[key]:JSON.stringify(legacyFixture)};
 const e=bootUI({store,hash:'#/settings'});
 assert(e.html().includes('Download full backup (.json)'));
 await hit(e,'export');
 assert.equal(e.downloads.length,1);
 const exported=JSON.parse(await e.downloads[0].blob.text());
 assert.equal(exported.format,'fieldwork-progress');assert.equal(exported.version,1);
 assert.equal(exported.state.paths.backend.proofs['0-0'],'Earlier progress stays');
 const before=store[key];
 await openBackup(e,'{"incomplete":');
 assert.match(e.html(),/not a valid JSON file/);assert.equal(store[key],before);
 const incoming={format:'fieldwork-progress',version:1,exportedAt:'2026-01-01T00:00:00.000Z',state:isolatedDraft};
 await openBackup(e,incoming);assert.match(e.html(),/Backup ready to review/);assert.equal(store[key],before);
 await hit(e,'ask-import');assert.match(e.html(),/Replace this workspace/);assert.equal(store[key],before);
 await hit(e,'cancel');assert.equal(store[key],before);
 await hit(e,'ask-import');await hit(e,'apply');
 assert.match(e.html(),/The backup is now your workspace/);
 const restored=JSON.parse(store[key]);assert.equal(restored.paths.data.notes['0-0'],'Current account data note');assert(!restored.paths.backend?.proofs?.['0-0']);
});


await test('Seven guided workspaces have all 42 taught lessons; private notes never enter portfolio exports',async()=>{
 const store={};const e=bootUI({store,hash:'#/path/backend/learn'});
 let total=0;
 for(const id of idList){
  await e.goto('#/path/'+id+'/learn');
  const howMany=(e.html().match(/class="guided-lesson"/g)||[]).length;
  assert.equal(howMany,6);total+=howMany;assert.match(e.html(),/Your proof or result/);
  await e.goto('#/path/'+id+'/lab');assert.match(e.html(),/simulation/i);
 }
 assert.equal(total,42);
 await e.goto('#/path/backend/learn?checkpoint=0-1');
 assert.match(e.html(),/id="lesson-0-1" open/);
 await e.submit('note','0-1',{note:'Private QA working note'});
 await e.submit('proof','0-1',{proof:'Public QA proof from the lab'});
 await e.click({resource:'1',track:'backend'});
 await e.goto('#/path/data/learn');assert(!e.html().includes('Private QA working note'));
 assert.equal(JSON.parse(store[key]).paths.backend.notes['0-1'],'Private QA working note');
 assert.equal(JSON.parse(store[key]).paths.backend.favoriteResources['1'],true);
 await e.goto('#/portfolio');
 assert.match(e.html(),/Public QA proof from the lab/);assert(!e.html().includes('Private QA working note'));
 await e.click({export:'1'});
 const markdown=await e.downloads[0].blob.text();
 assert.match(markdown,/Public QA proof from the lab/);assert(!markdown.includes('Private QA working note'));
});


await test('Device erase requires exact typed confirmation and leaves unrelated storage untouched',async()=>{
 const accountKey='fieldwork-private-v2:'+remoteAccount;
 const store={[key]:JSON.stringify(legacyFixture),[accountKey]:'unrelated account draft',unrelated:'untouched'};
 const e=bootUI({store,hash:'#/settings'});
 assert.match(e.html(),/Clear this browser/);
 await hit(e,'ask-clear');assert.match(e.html(),/erase-confirm/);
 e.document.querySelector('#erase-confirm').value='erase';
 await hit(e,'apply');assert.equal(store[key],JSON.stringify(legacyFixture));
 assert.match(e.document.querySelector('#notice').textContent,/Type ERASE exactly/);
 e.document.querySelector('#erase-confirm').value='ERASE';
 await hit(e,'apply');assert.equal(store[key],undefined);
 assert.equal(store[accountKey],'unrelated account draft');assert.equal(store.unrelated,'untouched');
});

complete();
})().catch(error=>{console.error(error);process.exitCode=1;});
