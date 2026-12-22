/* Opt-in account sync. Unverified visitors never see prior account state. */
(function(w){
"use strict";
const schema=w.FieldState, versionKey='fieldwork-atlas-v1', hosted=w.FIELDWORK_HOSTED===true;
const endpoint='/api/state', cachePrefix='fieldwork-private-v2:';
let mode=hosted?'loading':'local', message=hosted?'Checking account…':'Saved only in this browser.';
let hooks, account=null, revision=0, cloud=null, candidate=null;
let baseline=null, dirty=false, inFlight=false, storageOK=true, lastCache=null, localRace=false, conflictRevision=null;
const clean=()=>({version:1,last:'backend',paths:{}});
const room=()=>cachePrefix+account;
const json=v=>JSON.stringify(v);
function stored(k){
  try{return w.localStorage.getItem(k);}catch{storageOK=false;return null;}
}
function write(k,v){
  try{w.localStorage.setItem(k,v);return true;}catch{storageOK=false;return false;}
}
function parsed(raw){
  try{return raw?schema.validate(JSON.parse(raw)):null;}catch{return null;}
}
function status(){return {mode,message,hasLegacy:!!candidate,hasCloud:(!!cloud || conflictRevision>0),revision,conflictRevision,hasAccount:!!account,dirty,storageOK};}
function publish(next,copy){
  mode=next;message=copy;
  w.dispatchEvent(new w.CustomEvent('fieldwork-sync',{detail:status()}));
  return status();
}
function initial(){return hosted?null:parsed(stored(versionKey));}
function checkedPayload(v){
  if(!v || typeof v.account!=='string' || !/^[a-f0-9]{64}$/.test(v.account) ||
    !Number.isSafeInteger(v.revision) || v.revision<0 || (v.revision===0&&v.state!==null))throw new Error('Invalid cloud response');
  return {...v,state:v.state===null?null:schema.validate(v.state)};
}
async function request(options){
  const control=new AbortController();
  let timer;
  try {
    const bounded=new Promise((resolve,reject)=>{
      timer=setTimeout(()=>{control.abort();reject(new Error('Cloud request timed out.'));},8000);
      (async()=>{
        const response=await w.fetch(endpoint,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:control.signal,...options});
        if(response.status===401){const err=new Error('Sign in to save progress to your account.');err.code=401;throw err;}
        if(!response.ok){
          const err=new Error('Cloud progress is unavailable. Your local copy is unchanged.');err.code=response.status;
          if(response.status===409){try{const v=await response.json();if(Number.isSafeInteger(v.revision)&&v.revision>=0)err.revision=v.revision;}catch{}}
          throw err;
        }
        return checkedPayload(await response.json());
      })().then(resolve,reject);
    });
    return await bounded;
  } finally {clearTimeout(timer);}

}
function cache(v,replace=false){
  if(!account)return false;
  const cur=stored(room());
  if(!replace && cur!==lastCache){localRace=true;return false;}
  const raw=json({revision,state:v,dirty});
  if(write(room(),raw)){lastCache=raw;return true;}
  return false;
}
function resetOnAccountChange(){
  if(!account)return;
  account=null;revision=0;cloud=null;candidate=null;baseline=null;dirty=false;lastCache=null;localRace=false;conflictRevision=null;
  hooks.applyState(clean());
}
function fail(err){
  if(err.code===401 || err.code===403){resetOnAccountChange();return publish('signed-out','Account no longer verified. Sign in or reload to continue.');}
  return publish('offline',account?'Cloud unavailable. Unsynced work remains in this browser; try again when online.':'Cloud unavailable. Changes stay in this session until your account is verified.');
}
async function start(adapter){
  hooks=adapter;
  if(!hosted)return publish('local',storageOK?'Saved only in this browser.':'Browser storage unavailable. Export a backup before closing.');
  if(inFlight||account)return status();
  inFlight=true;
  const before=hooks.getState();
  try {
    const remote=await request();
    account=remote.account;revision=remote.revision;cloud=remote.state;baseline=json(cloud);candidate=parsed(stored(versionKey));
    lastCache=stored(room());
    let local=null;
    try{local=lastCache?JSON.parse(lastCache):null;if(local)local.state=schema.validate(local.state);}catch{local=null;}
    if(hooks.getState()!==before || dirty){
      conflictRevision=revision;
      return publish('conflict','You edited progress before sign-in completed. Choose whether to save this session or load your account copy.');
    }
    if(local?.dirty===true && json(local.state)!==baseline){
      hooks.applyState(local.state); dirty=true;
      if(local.revision!==revision)conflictRevision=revision;
      return publish(local.revision===revision?'dirty':'conflict',local.revision===revision?'Unsaved progress from this browser. Save it to your account when ready.':'The account copy changed since this browser’s last save. Choose which copy to keep.');
    }
    if(cloud)hooks.applyState(cloud);
    dirty=false;
    return publish(cloud?'synced':'ready',cloud?'Restored progress from your account.':'Account verified. Save progress here when you’re ready.');
  }catch(e){return fail(e);}
  finally{inFlight=false;}
}
function save(v){
  try{v=schema.validate(v);}catch(e){return publish('error',e.message);}
  if(!hosted){const ok=write(versionKey,json(v));return publish('local',ok?'Saved only in this browser.':'Browser storage unavailable. Export a backup before closing.');}
  dirty=json(v)!==baseline;
  const kept=account&&mode!=="conflict"&&cache(v);
  if(localRace){if(conflictRevision===null)conflictRevision=revision;return publish('conflict','Another tab changed this browser’s draft. Your current edits remain in this tab. Export a backup or choose a copy under settings.');}
  if(mode==='conflict')return publish('conflict','Account and browser progress differ. Review the options before replacing either copy.');
  if(!account)return publish(mode==='loading'?'loading':'offline','Changes are in this session only. Export a backup before closing.');
  return publish(dirty?'dirty':'synced',dirty?(kept?'Browser draft updated. Save to your account when ready.':'Draft only in this tab. Export a backup before closing.'):'Browser and account copies match.');
}
async function push({overwrite=false}={}){
  if(!hosted||inFlight)return status();
  if(!account){await start(hooks);if(!account)return status();}
  if(mode==='conflict'&&!overwrite)return publish('conflict','Choose whether to keep the browser or account copy.');
  inFlight=true;
  try {
    const v=schema.validate(hooks.getState()), raw=json(v);
    const expect=overwrite&&conflictRevision!==null?conflictRevision:revision;
    const remote=await request({method:'PUT',headers:{'content-type':'application/json'},body:json({account,revision:expect,state:v})});
    if(remote.account!==account){resetOnAccountChange();return publish('signed-out','Account changed. Reload before editing.');}
    revision=remote.revision;cloud=remote.state;baseline=raw;
    const current=schema.validate(hooks.getState());dirty=json(current)!==raw;
    cache(current,overwrite);
    if(overwrite)localRace=false;
    conflictRevision=null;
    if(localRace)return publish('conflict','Account saved, but another tab holds a separate draft. Reload or export your work before replacing it.');
    return publish(dirty?'dirty':'synced',dirty?'Saving finished, but newer edits still need saving.':'Progress saved to your account.');
  } catch(e) {
    if(e.code===409){conflictRevision=e.revision??null;return publish('conflict','Account progress changed on another device or tab. Choose which copy to keep.');}
    return fail(e);
  }finally{inFlight=false;}
}
async function pull(){
  if(!hosted||inFlight)return status();
  if(!account)return start(hooks);
  inFlight=true;
  try{
    const was=json(hooks.getState());
    const remote=await request();
    if(remote.account!==account){resetOnAccountChange();return publish('signed-out','Account changed. Reload before editing.');}
    if(was!==json(hooks.getState())){cloud=remote.state;conflictRevision=remote.revision;return publish('conflict','You edited progress during restore. Your draft was kept. Review your options.');}
    revision=remote.revision;cloud=remote.state;baseline=json(cloud);dirty=false;localRace=false;conflictRevision=null;
    const v=cloud||clean();hooks.applyState(v);cache(v,true);
    return publish(cloud?'synced':'ready',cloud?'Restored progress from your account.':'Your account has no saved progress.');
  }catch(e){return fail(e);}
  finally{inFlight=false;}
}
async function retry(){
  if(!hosted||inFlight)return status();
  if(!account)return start(hooks);
  inFlight=true;
  try{
    const remote=await request();
    if(remote.account!==account){resetOnAccountChange();return publish('signed-out','Account changed. Reload before editing.');}
    const kept=hooks.getState();
    if((dirty||localRace) && remote.revision!==revision && json(kept)!==json(remote.state)){
      cloud=remote.state; conflictRevision=remote.revision;
      return publish('conflict','The account copy changed while you were offline. Choose which copy to keep.');
    }
    revision=remote.revision;cloud=remote.state;baseline=json(cloud);
    if(!dirty&&!localRace&&cloud)hooks.applyState(cloud);
    dirty=json(hooks.getState())!==baseline && (dirty||localRace);
    if(!localRace)conflictRevision=null;
    return publish(localRace?'conflict':dirty?'dirty':cloud?'synced':'ready',localRace?'Another tab changed the local draft. Choose which copy to keep.':dirty?'Connection restored. Your browser draft is ready to save.':cloud?'Connected and up to date.':'Account verified. Save when you’re ready.');
  }catch(e){return fail(e);}
  finally{inFlight=false;}
}
function remove(k){
  try{w.localStorage.removeItem(k);return true;}catch{storageOK=false;return false;}
}
async function erase(){
  if(!hosted||!account||inFlight||!hooks)return status();
  if(mode==='conflict')return publish('conflict','Refresh or resolve the revision conflict, then confirm erasure again.');
  inFlight=true;
  try{
    const before=json(hooks.getState());
    const remote=await request({method:'DELETE',headers:{'content-type':'application/json'},body:json({account,revision})});
    if(remote.account!==account){resetOnAccountChange();return publish('signed-out','Account changed. Reload before editing.');}
    if(remote.state!==null || remote.revision!==revision+1)throw new Error('Invalid erase response');
    revision=remote.revision;cloud=null;baseline=json(null);conflictRevision=null;
    const cacheChanged=stored(room())!==lastCache;
    const removed=!cacheChanged&&remove(room());
    if(removed)lastCache=null;
    if(json(hooks.getState())!==before){
      dirty=true;
      const kept=removed&&cache(schema.validate(hooks.getState()),false);
      return publish('dirty',kept?'Account progress erased. New edits made during erasure were saved only as a browser draft.':'Account progress erased. New edits are only in this tab. Export them before closing.');
    }
    dirty=false;localRace=cacheChanged;
    hooks.applyState(clean());
    return publish('erased', removed?'Account progress and this browser’s account draft were erased.':cacheChanged?'Account progress erased. A draft in another tab was left alone.':'Account progress erased, but browser storage refused to clear its draft. Clear this site’s local data from browser settings.');
  }catch(e){
    if(e.code===409){conflictRevision=e.revision??null;return publish('conflict','Account progress changed before erasure. Nothing was erased. Review changes and confirm again.');}
    return fail(e);
  }finally{inFlight=false;}
}
function clearDevice(){
  if(hosted||!hooks)return status();
  if(!remove(versionKey))return publish('error','Browser storage refused to erase progress. Clear this site’s local data from browser settings.');
  hooks.applyState(clean());
  return publish('erased','Progress on this device was erased.');
}
function importLegacy(){
  if(!hosted||!account||!candidate)return status();
  hooks.applyState(schema.validate(candidate));
  return save(hooks.getState());
}
w.FieldworkSync=Object.freeze({initial,start,save,status,push,pull,retry,erase,clearDevice,importLegacy});
})(window);
