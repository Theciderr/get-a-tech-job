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
for (const patch of [
  {extra:true},{observation:'x'.repeat(501)},{decision:'x'.repeat(451)},{next:'x'.repeat(181)},
  {observation:3},{decision:null},{next:[]},{checks:[true,true]},{checks:[true,false,true,false]},{checks:[true,0,false]},
  {next:undefined}
]) {
  assert.throws(()=>validate({...snapshot,paths:{backend:{...snapshot.paths.backend,rehearsal:{...rehearsal,...patch}}}}),/invalid paths/);
}
assert.equal(validate(snapshot).paths.backend.evidence,undefined);
console.log('PASS: private rehearsal round-trips with exact limits, and promoted evidence validates independently');
assert.deepEqual(validate(old),old);
assert.deepEqual(validate({...old,version:2}),{...old,version:2});
assert.deepEqual(validate({...old,settings:{}}),{...old,settings:{}});
assert.deepEqual(validate(JSON.parse(JSON.stringify(snapshot))),snapshot);
for (const id of ['backend','fde','ai','data','platform','security','embedded']) {
  assert.equal(validate({...snapshot,settings:{planner:{...planner,path:id}}}).settings.planner.path,id);
}
for (const patch of [
 {path:'sales'},{goal:'unknown'},{minutes:45},{minutes:'30'},{days:4},{days:'3'},
 {planning:1},{planning:'false'},{newField:true},{path:null}
]) {
  assert.throws(()=>validate({...snapshot,settings:{planner:{...planner,...patch}}}),/planner settings/);
}
for(const bad of [null,[],{planner:null},{planner:{}},{planner:{...planner,planning:undefined}},{planner,unknown:true},JSON.parse('{"__proto__":{"planner":{}}}')]){
  assert.throws(()=>validate({...snapshot,settings:bad}),/planner settings/);
}
assert.throws(()=>validate({...snapshot,profileId:'x'}),/unknown/);
console.log('PASS: old/mixed backup round trips; strict optional planner enums, types, keys and structure');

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
  assert.equal(sync.save(copy({...snapshot,settings:{planner:{...planner,days:6}}})).mode,'error');
  assert.deepEqual(plain(sync.initial()),snapshot);
  sync.clearDevice();
  assert.equal(sync.initial(),null);
  assert.equal(current.settings,undefined);
  assert.equal(current.last,'backend');
}
console.log('PASS: browser-only snapshot saves valid planner, rejects invalid planner, and clears prior state');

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
  await send('planner-a','PUT',{account:a.account,revision:0,state:{...snapshot,settings:{planner:{...planner,goal:'invalid'}}}},422);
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
