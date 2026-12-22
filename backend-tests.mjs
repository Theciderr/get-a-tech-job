import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import './validation.js';
import worker from './worker.mjs';

const sql = new DatabaseSync(':memory:');
sql.exec(await readFile(new URL('./drizzle/0000_learner_state.sql',import.meta.url),'utf8'));
const env={DB:{prepare(query){const statement=sql.prepare(query);return {bind(...values){return {
  async first(){return statement.get(...values);},
  async run(){return {meta:{changes:Number(statement.run(...values).changes)}};}
};}};}}};
const origin='https://example.test';
const send=(method='GET',user,body,headers={},providedEnv=env,path='/api/state')=>{
  const h=new Headers(headers);
  if(user) h.set('oai-authenticated-user-id',user);
  if(method==='PUT'&&!h.has('origin'))h.set('origin',origin);
  if(body!==undefined&&!h.has('content-type'))h.set('content-type','application/json');
  return worker.fetch(new Request(origin+path,{method,headers:h,body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)}),providedEnv);
};
const expectStatus=async(request,status)=>{const r=await request;assert.equal(r.status,status);return r;};
const get=user=>expectStatus(send('GET',user),200).then(r=>r.json());
const put=(user,a,revision,state,headers)=>send('PUT', user, {account:a,revision,state},headers);
const snapshot=proof=>({version:1,last:'backend',prefs:{goal:'Practice API reliability',interest:'backend',shortlist:['backend']},paths:{backend:{checks:{'0-0':true},proofs:{'0-0':proof},notes:{'0-0':'What I measured.'},favoriteResources:{0:true}}}});
const a='test_user_a',b='test_user_b';
await expectStatus(send(),401);
await expectStatus(send('GET','demo,forged'),401);
await expectStatus(send('GET',a,undefined,{},{}),503);
assert.equal((await send('GET',a)).headers.get('cache-control'),'private, no-store');
await expectStatus(send('POST',a),405);
await expectStatus(send('GET',a,undefined,{},env,'/unknown'),404);
console.log('PASS: required dispatcher identity, no-store, missing DB, route/method rules');

const A=await get(a), B=await get(b);
assert.notEqual(A.account,B.account);
assert.equal(A.revision,0);
assert.equal(A.state,null);
assert.equal(JSON.stringify(A).includes(a),false);
await expectStatus(put(a,A.account,0,snapshot('A confidential note'),{origin:'https://other.test'}),403);
await expectStatus(put(a,A.account,0,snapshot('A confidential note'),{'sec-fetch-site':'cross-site'}),403);
await expectStatus(put(a,B.account,0,snapshot('A confidential note')),403);
await expectStatus(put(a,A.account,0,snapshot('A confidential note')),200);
assert.equal((await get(a)).state.paths.backend.proofs['0-0'],'A confidential note');
assert.equal((await get(b)).state,null);
const initialRace=await Promise.all([put(b,B.account,0,snapshot('Different account')),put(b,B.account,0,snapshot('Second first writer'))]);
assert.deepEqual(initialRace.map(r=>r.status).sort(),[200,409]);
assert.equal((await initialRace.find(r=>r.status===409).json()).revision,1);
assert.equal((await get(a)).state.paths.backend.proofs['0-0'],'A confidential note');
console.log('PASS: scoped identity, same-origin writes, save/restore, separate account rows');

const winner = await Promise.all([put(a,A.account,1,snapshot('edit 1')),put(a,A.account,1,snapshot('edit 2'))]);
assert.deepEqual(winner.map(r=>r.status).sort(),[200,409]);
assert.equal((await winner.find(r=>r.status===409).json()).revision,2);
await expectStatus(put(a,A.account,0,snapshot('cannot reset revision')),409);
assert.match((await get(a)).state.paths.backend.proofs['0-0'],/^edit [12]$/);
await expectStatus(put(a,A.account,2,snapshot('Third device updated after conflict review')),200);
await expectStatus(put(a,A.account,2,snapshot('Reviewed earlier revision')),409);
assert.equal((await get(a)).state.paths.backend.proofs['0-0'],'Third device updated after conflict review');
console.log('PASS: atomic same-revision update race, no lost update');

await expectStatus(send('PUT',a,'{'),400);
await expectStatus(send('PUT',a,'{}',{'content-type':'text/plain'}),415);
await expectStatus(send('PUT',a,'{}',{'content-length':2**22+''}),413);
await expectStatus(send('PUT',a,'{"x":"'+'a'.repeat(2**20)+'"}'),413);
await expectStatus(send('PUT',a,{account:A.account,revision:2,state:snapshot('x'),user_id:b}),422);
await expectStatus(put(a,A.account,3,JSON.parse('{"version":1,"last":"backend","paths":{"__proto__":{}}}')),422);
await expectStatus(put(a,A.account,3,{...snapshot('valid'),name:'unexpected'}),422);
const bad=snapshot('url');bad.paths.backend.evidence=[{id:'test',title:'sample',note:'sample',url:'javascript:alert(1)'}];
await expectStatus(put(a,A.account,3,bad),422);
assert.equal((await get(a)).revision,3);
console.log('PASS: malformed JSON, MIME and streamed size limits, state/URL validation, unchanged revision');

const erase=(user,account,rev,headers)=>send('DELETE',user,{account,revision:rev},{origin,...headers});
await expectStatus(erase(undefined,A.account,3),401);
await expectStatus(erase(a,A.account,3,{origin:'https://other.test'}),403);
await expectStatus(erase(a,B.account,3),403);
await expectStatus(erase(a,A.account,2),409);
const erased=await (await expectStatus(erase(a,A.account,3),200)).json();
assert.equal(erased.revision,4);
assert.equal(erased.state,null);
assert.deepEqual(await get(a),erased);
assert.ok((await get(b)).state.paths.backend.proofs['0-0']);
await expectStatus(put(a,A.account,3,snapshot('stale tab pre-erasure')),409);
assert.equal((await get(a)).state,null);
await expectStatus(put(a,A.account,4,snapshot('new work after erasure')),200);
assert.equal((await get(a)).state.paths.backend.proofs['0-0'],'new work after erasure');
assert.equal(sql.prepare('SELECT revision FROM learner_state WHERE user_id=?').get(A.account).revision,5);
console.log('PASS: self-service erase identity, same origin, affected account only, stale CAS, tombstone, and subsequent saves');
