/* Debugging/fixture integrity only. Runs 20 shipping authored snippets and ten checked local fixture commands. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=fileURLToPath(new URL('./',import.meta.url));
const ctx=vm.createContext({window:{}});
vm.runInContext(readFileSync(new URL('./program-ai-data.js',import.meta.url),'utf8'),ctx);
const content=ctx.window.FieldProgramContent;
assert.deepEqual(Object.keys(content),['ai','data']);
const expected={
 ai:[
 {train_n:8,baseline:'status',train_mode_count:5,held_labels:['fees','fees','status','fees'],held_score:{correct:1,n:4,tp:1,fp:3,fn:0}},
 {routes:['status','review: missing rationale','review: low confidence','review: no structured output','review: invalid score']},
 {baseline:{correct:5,n:8,tp:0,fp:0,fn:3},candidate:{correct:6,n:8,tp:2,fp:1,fn:1},candidate_alerts:3,urgent_cases:3},
 {known:{state:'supported',citation:'desk-r2#locker',answer:'Locker B'},unsupported:{state:'review',citation:null}},
 {train_mean:20.4,held:[23,24,21],lag_predictions:[20,23,24],train_mean_mae:2.267,lag_mae:2.333,version:'demand-fixture-v1'}
 ],
 data:[
 {rows:[[11,'Blue',11],[12,'Blue',18],[14,null,6],[15,'Blue',22]],retained_order_count:4},
 {first:{new:2,duplicate:1,invalid:1,conflict:1},repeat:{new:0,duplicate:3,invalid:1,conflict:1},accepted:[['a',4],['b',9]]},
 {curated:[['tools',19],['travel',4],['unknown',8]],valid_source_sum:31,curated_sum:31,rejected:1},
 {max_date_before:'2026-01-03',after:[['2026-01-01',7],['2026-01-02',11],['2026-01-03',12]],rows:3},
 {full:{day1:12,day2:17,day3:21},incremental:{day1:12,day2:17,day3:21},reads:{full_reads:6,incremental_steady_reads:2,initial_history_reads:4},late_expected_day2:20,naive_day2:17}
 ]
};
const python=process.platform==='win32'?'py':'python3';
const pythonRun=args=>{
 const r=spawnSync(python,args,{cwd:root,encoding:'utf8',env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
 assert.equal(r.status,0,r.error?.message||r.stderr);return r.stdout;
};
for(const path of ['ai','data']){
 const xs=content[path];
 assert.equal(xs.length,10);
 for(let i=0;i<xs.length;i++){
  const n=Math.floor(i/2)+1,m=xs[i],id=path+'-g'+n;
  assert.equal(m.gateId,id);assert.equal(m.id,id+'-m'+(i%2+1));
  assert(m.minutes>=20&&m.minutes<=40);
  assert(['foundation','core','extension'].includes(m.level));
  assert(m.prerequisites.length>=3&&m.concepts.length>=2&&m.theory.length>=2);
  assert(m.theory.every(x=>x.length>100)&&m.guided.length>=3,m.id);
  assert(m.guided.every(x=>x.do&&x.observe&&x.why));
  for(const k of ['input','steps','expected','limit']) assert(m.worked[k],m.id+' '+k);
  for(const k of ['task','input','hint','check','why']) assert(m.transfer[k],m.id+' '+k);
  assert(m.proof.artifact&&m.proof.criteria.length>=3);
  assert.equal(new URL(m.resource.url).protocol,'https:');
  assert.match(m.review,/human review pending/);
  assert.equal(m.lab.file,'learner-labs/'+path+'/gates.py');
  assert.equal(m.lab.command,'python3 '+m.lab.file+' '+n);
  assert.match(pythonRun(['-c',m.lab.code]),/\{.*\}/,m.id);
  if(i%2===0) assert.deepEqual(JSON.parse(pythonRun([m.lab.file,String(n)])),expected[path][n-1]);
 }
}
console.log('PASS: ten exact local Python/SQLite JSON fixture contracts; 20 executable shipping code snippets; 20 ordered lessons with mechanism, worked/guided/transfer and proof sections. No network or real data.');

for(const [path,modules] of Object.entries(content)) for(const m of modules){
 const t=m.experiment,s=readFileSync(new URL(t.file,import.meta.url),'utf8');
 const at=s.indexOf(t.beforeLine);
 assert(at>=0&&s.indexOf(t.beforeLine,at+1)<0,m.id+' must identify a single edit location');
 assert.deepEqual(JSON.parse(pythonRun([t.file,String(t.gate),String(t.part)])),JSON.parse(JSON.stringify(t.beforeTrial)),m.id+' original');
 const edited=s.slice(0,at)+t.afterLine+s.slice(at+t.beforeLine.length);
 const context="import sys\nsys.path.insert(0,"+JSON.stringify("learner-labs/"+path)+")\nsys.argv=['experiment.py','"+t.gate+"','"+t.part+"']\n";
 assert.deepEqual(JSON.parse(pythonRun(['-c',context+edited])),JSON.parse(JSON.stringify(t.afterTrial)),m.id+' changed');
 assert.notEqual(JSON.stringify(t.beforeTrial),JSON.stringify(t.afterTrial),m.id+' meaningful change');
}
console.log('PASS: all 20 independent edit-and-run module trials produced distinct verified before/after outputs; single edit locations confirmed.');
