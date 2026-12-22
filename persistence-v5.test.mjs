import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import vm from 'node:vm';
import './validation.js';
import worker from './worker.mjs';

const { validate } = globalThis.FieldState;
const planner = {path:'ai',goal:'portfolio',minutes:30,days:3,planning:true};
const old = {version:1,paths:{backend:{proofs:{'0-0':'An earlier proof'},checks:{'0-0':true}}},last:'backend',prefs:{goal:'Earlier goal',shortlist:['backend']}};
const rehearsal = {observation:'Measured the wait',decision:'Keep the lower-risk approach',next:'Verify under concurrency',checks:[true,false,true]};
const snapshot = {...old,paths:{backend:{...old.paths.backend,rehearsal}},settings:{planner}};
const proof = {id:'rehearsal-backend',title:'Practice reflection',note:'Learned from the run',url:''};
assert.deepEqual(validate({...snapshot,paths:{backend:{...snapshot.paths.backend,evidence:[proof]}}}).paths.backend.evidence,[proof]);
const prior=structuredClone(snapshot);
const active={checkpoint:'1-0',started:'2025-02-28T23:59:00.000Z',budget:30,working:'',next:''};
const completed={...active,working:'Verified actual output',ended:'2025-03-01T00:00:00.000Z'};
snapshot.paths.backend.sessions={active,history:[completed]};
const plain=x=>JSON.parse(JSON.stringify(x));
assert.deepEqual(validate(prior),prior);
assert.deepEqual(validate({...prior,version:2}),{...prior,version:2});
for(const p of [{active:null,history:[]},{active,history:[{...completed,ended:completed.started}]}]){
  const v={...snapshot,paths:{backend:{...snapshot.paths.backend,sessions:p}}};
  assert.deepEqual(validate(v),v);
}
const withSessions=sessions=>({...snapshot,paths:{backend:{...snapshot.paths.backend,sessions}}});
for(const patch of [
  {checkpoint:'3-0'},{checkpoint:'1-2'},{checkpoint:10},{started:'2025-02-29T23:59:00.000Z'},
  {started:'2025-02-28T23:59:00Z'},{started:'2025-02-28T23:59:00.000+00:00'},
  {started:'2025-02-28T24:00:00.000Z'},{budget:'30'},{budget:45},{working:'x'.repeat(451)},
  {next:'x'.repeat(181)},{next:undefined},{ended:completed.ended},{other:true}
]) assert.throws(()=>validate(withSessions({active:{...active,...patch},history:[completed]})),/invalid paths/);
for(const patch of [{ended:'2025-02-28T23:58:59.000Z'},{working:'  '},{ended:undefined},{extra:'x'}])
  assert.throws(()=>validate(withSessions({active:null,history:[{...completed,...patch}]})),/invalid paths/);
for(const bad of [null,{}, {active}, {history:[]}, {active,history:[null]}, {active,history:Array(13).fill(completed)}, {active,history:[],extra:[]}]){
  assert.throws(()=>validate(withSessions(bad)),/invalid paths/);
}
assert.equal(validate(withSessions({active,history:Array(12).fill(completed)})).paths.backend.sessions.history.length,12);
const exported={format:'fieldwork-progress',version:1,exportedAt:'2026-12-22T12:00:00.000Z',state:validate(snapshot)};
assert.deepEqual(validate(plain(exported).state),snapshot);
assert.equal(validate(snapshot).paths.backend.evidence,undefined);
console.log('PASS: pre-V5 and mixed backup round trips; journal dates/order/limits; private notes do not publish evidence');

{
  const storage = new Map();
  const v=vm.createContext({URL,TextEncoder,AbortController,setTimeout,clearTimeout});
  const w={localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,x)=>storage.set(k,x),removeItem:k=>storage.delete(k)},CustomEvent:class {},dispatchEvent(){}};
  v.window=w;
  vm.runInContext(await readFile(new URL('./validation.js',import.meta.url),'utf8'),v);
  w.FieldState=v.FieldState;
  vm.runInContext(await readFile(new URL('./sync.js',import.meta.url),'utf8'),v);
  const copy=x=>vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(x))+')',v);
  const plain=x=>JSON.parse(JSON.stringify(x));
  const sync=w.FieldworkSync;
  let current=copy(snapshot);
  await sync.start({getState:()=>current,applyState:x=>{current=x;}});
  sync.save(current);
  assert.deepEqual(plain(sync.initial()),snapshot);
  assert.equal(sync.save(copy({...snapshot,paths:{backend:{sessions:{active:{...active,budget:45},history:[]}}}})).mode,'error');
  assert.deepEqual(plain(sync.initial()),snapshot);
  sync.clearDevice();
  assert.equal(sync.initial(),null);
  assert.equal(current.settings,undefined);
  assert.equal(current.last,'backend');
}
console.log('PASS: browser-only snapshot saves valid sessions, rejects invalid sessions, and clears prior state');

{
  const db = new DatabaseSync(':memory:');
  db.exec(await readFile(new URL('./drizzle/0000_learner_state.sql',import.meta.url),'utf8'));
  const env={DB:{prepare(q){const s=db.prepare(q);return {bind(...args){return {
    async first(){return s.get(...args);},async run(){return {meta:{changes:Number(s.run(...args).changes)}};}
  };}};}}};
  const origin='https://fieldwork.example.test';
  async function send(user,method='GET',data,status=200){
    const headers={origin,'content-type':'application/json'};
    if(user) headers['oai-authenticated-user-id']=user;
    const response=await worker.fetch(new Request(origin+'/api/state',{method,headers,body:data===undefined?undefined:JSON.stringify(data)}),env);
    assert.equal(response.status,status);
    return response.json();
  }
  const a=await send('planner-a'),b=await send('planner-b');
  await send(undefined,'PUT',{account:a.account,revision:0,state:snapshot},401);
  await send('planner-b','PUT',{account:a.account,revision:0,state:snapshot},403);
  await send('planner-a','PUT',{account:a.account,revision:0,state:{...snapshot,paths:{backend:{sessions:{active:null,history:[{...completed,working:''}]}}}}},422);
  const saved=await send('planner-a','PUT',{account:a.account,revision:a.revision,state:snapshot});
  assert.equal(saved.revision,1);
  assert.deepEqual((await send('planner-a')).state,snapshot);
  assert.deepEqual(await send('planner-b'),b);
  await send('planner-a','DELETE',{account:a.account,revision:0},409);
  assert.deepEqual((await send('planner-a')).state,snapshot);
  const tombstone=await send('planner-a','DELETE',{account:a.account,revision:1});
  assert.equal(tombstone.state,null);
  assert.equal(tombstone.revision,2);
  await send('planner-a','PUT',{account:a.account,revision:1,state:snapshot},409);
  assert.deepEqual(await send('planner-a'),tombstone);
  assert.deepEqual((await send('planner-a','PUT',{account:a.account,revision:2,state:old})).state,old);
}
console.log('PASS: SQLite Worker round trip, user isolation, validation, guarded erase, and obsolete save rejection');
