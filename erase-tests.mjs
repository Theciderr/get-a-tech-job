import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const dir=import.meta.url;
const validation=await readFile(new URL('./validation.js',dir),'utf8');
const sync=await readFile(new URL('./sync.js',dir),'utf8');
const A='a'.repeat(64), B='b'.repeat(64), first='fieldwork-atlas-v1';
const state=x=>({version:1,paths:{backend:{notes:{'0-0':x}}},last:'backend'});
const sample=state('initial note');
const build=(hosted=true)=>{
  const storage=new Map([[first,JSON.stringify(state('old local'))],['fieldwork-private-v2:'+B,'{"different":true}']]);
  const v=vm.createContext({TextEncoder,URL,AbortController,setTimeout,clearTimeout});
  const copy=x=>vm.runInContext('JSON.parse('+JSON.stringify(JSON.stringify(x))+')',v);
  let snapshot=copy(sample), rev=1, remote=sample, waiting, notified;
  const window={ FIELDWORK_HOSTED:hosted,
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,x)=>storage.set(k,x),removeItem:k=>storage.delete(k)},
    fetch:async (endpoint,req)=>{
      assert.equal(endpoint,'/api/state');
      if(req.method==='DELETE'){
        const observed=JSON.parse(req.body);
        assert.equal(observed.account,A);
        if(waiting){notified?.();await waiting;}
        if(observed.revision!==rev)return {ok:false,status:409,json:async()=>copy({revision:rev})};
        rev++;remote=null;
      }
      return {ok:true,status:200,json:async()=>copy({account:A,revision:rev,state:remote})};
    },
    CustomEvent:class {},dispatchEvent(){},
  };
  v.window=window;
  vm.runInContext(validation,v);window.FieldState=v.FieldState;vm.runInContext(sync,v);
  return {bridge:window.FieldworkSync,storage,hook:{getState:()=>snapshot,applyState:x=>{snapshot=x;}}, copy,
    update:x=>{snapshot=copy(x);}, remoteEdit:()=>{remote=state('other browser');rev++;},
    hold:()=>{let release;waiting=new Promise(r=>{release=r;});return release;},
    entered:()=>new Promise(r=>{notified=r;})
  };
};
{
  const x=build(); await x.bridge.start(x.hook); x.bridge.save(x.copy(sample));
  const r=await x.bridge.erase();
  assert.equal(r.mode,'erased');assert.equal(r.hasCloud,false);assert.equal(r.revision,2);
  assert.equal(x.storage.has('fieldwork-private-v2:'+A),false);
  assert.equal(x.storage.has('fieldwork-private-v2:'+B),true);
  assert.equal(x.storage.has(first),true);
  assert.deepEqual(JSON.parse(JSON.stringify(x.hook.getState().paths)),{});
}
{
  const x=build(); await x.bridge.start(x.hook); x.remoteEdit();
  const r=await x.bridge.erase(); assert.equal(r.mode,'conflict');assert.equal(r.conflictRevision,2);
  assert.equal(x.hook.getState().paths.backend.notes['0-0'],'initial note');
}
{
  const x=build(); await x.bridge.start(x.hook); const release=x.hold(), entered=x.entered();
  const pending=x.bridge.erase();await entered;
  x.update(state('new during erase')); release();
  const r=await pending;assert.equal(r.mode,'dirty');assert.equal(r.hasCloud,false);
  assert.equal(x.hook.getState().paths.backend.notes['0-0'],'new during erase');
  assert.equal(JSON.parse(x.storage.get('fieldwork-private-v2:'+A)).state.paths.backend.notes['0-0'],'new during erase');
}
{
  const x=build(false);await x.bridge.start(x.hook);const r=x.bridge.clearDevice();
  assert.equal(r.mode,'erased');assert.equal(x.storage.has(first),false);
  assert.equal(x.storage.has('fieldwork-private-v2:'+B),true);
}
console.log('PASS: client erase, per-account cache scoping, stale conflict, in-flight edits, isolated offline erase.');
