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
const beforePractice=structuredClone(snapshot);
const miss={attempts:1,last:'2026-12-31',due:'2027-01-01',level:0,outcome:'miss'};
const hint={attempts:19,last:'2028-02-28',due:'2028-02-29',level:0,outcome:'hint'};
const recall={attempts:999,last:'2028-02-29',due:'2028-03-01',level:2,outcome:'recall'};
const withPractice=practice=>({...snapshot,paths:{...snapshot.paths,backend:{...snapshot.paths.backend,practice}}});
assert.deepEqual(validate(beforePractice),beforePractice);
assert.deepEqual(validate(withPractice({})).paths.backend.practice,{});
snapshot.paths.backend.practice={0:miss,1:hint,2:recall};
snapshot.paths.ai={practice:{0:{...recall,attempts:2,level:1}}};
assert.deepEqual(validate(snapshot),snapshot);
for(const patch of [
  {attempts:0},{attempts:1000},{attempts:1.5},{attempts:'1'}, {outcome:'self-rated'},
  {level:1},{level:2},{last:'2026-12-31T00:00:00.000Z'},{last:'2026-2-01'},{last:'0000-01-01'},
  {last:'2026-02-29'},{last:'2026-02-30'},{last:'2026-04-31'},{due:'2026-12-30'},
  {due:'2026-12-31'}, {due:'2026-13-01'},{due:'2027-01-01 '},{due:undefined},{extra:true}
]) assert.throws(()=>validate(withPractice({0:{...miss,...patch}})),/invalid paths/);
for(const patch of [{level:0},{level:3},{level:'2'},{outcome:'hint'},{outcome:'miss'}])
  assert.throws(()=>validate(withPractice({2:{...recall,...patch}})),/invalid paths/);
for(const k of ['3','-1','01','__proto__','constructor','prototype','other']){
  const bad=JSON.parse('{'+JSON.stringify(k)+':'+JSON.stringify(miss)+'}');
  assert.throws(()=>validate(withPractice(bad)),/invalid paths/);
}
for(const bad of [null,[],{0:null},{0:1},{0:{...miss,constructor:{}}}]){
  assert.throws(()=>validate(withPractice(bad)),/invalid paths/);
}
const backup={format:'fieldwork-progress',version:1,exportedAt:'2026-12-22T12:00:00.000Z',state:validate(snapshot)};
const restored=validate(plain(backup).state);
assert.deepEqual(restored,snapshot);
assert.notEqual(restored.paths.backend.practice[0].attempts,restored.paths.ai.practice[0].attempts);
assert.equal(restored.paths.backend.evidence,undefined);
console.log('PASS: mixed V1–V6 backup round trips, all three retained prompts per track, leap/calendar edges, invalid shape/outcome/prototype keys');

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
  assert.equal(sync.save(copy({...snapshot,paths:{backend:{practice:{0:{...miss,attempts:1000}}}}})).mode,'error');
  assert.deepEqual(plain(sync.initial()),snapshot);
  sync.clearDevice();
  assert.equal(sync.initial(),null);
  assert.equal(current.settings,undefined);
  assert.equal(current.last,'backend');
}
console.log('PASS: browser-only snapshot saves valid practice history, rejects invalid history, and clears prior state');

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
  await send('planner-a','PUT',{account:a.account,revision:0,state:{...snapshot,paths:{backend:{practice:{0:{...miss,due:miss.last}}}}}},422);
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
