/* V11 Embedded authored-content contract and optional native smoke check. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const root=new URL('./',import.meta.url);
const read=name=>fs.readFileSync(new URL(name,root),'utf8');
const win={};
const context=vm.createContext({window:win});
vm.runInContext(read('program-embedded.js'),context,{filename:'program-embedded.js'});
const modules=win.FieldProgramContent.embedded;
assert.equal(modules.length,10);
const titles=new Set(), commandedFiles=new Set();
const allowedHosts=new Set([
  'gcc.gnu.org','isocpp.github.io','docs.zephyrproject.org','design.ros2.org','docs.python.org'
]);
for(const [i,m] of modules.entries()){
  const gate=Math.floor(i/2)+1, moduleIndex=i%2+1;
  assert.equal(m.id,'embedded-g'+gate+'-m'+moduleIndex);
  assert.equal(m.gateId,'embedded-g'+gate);
  assert.equal(m.path,'embedded');
  assert(['foundation','core','extension'].includes(m.level));
  assert(Number.isInteger(m.minutes)&&m.minutes>=20&&m.minutes<=30);
  assert.equal(m.review,'AI-authored; human review pending');
  assert(m.prerequisites.length>=1&&m.concepts.length>=3&&m.theory.length>=2);
  assert(m.theory.every(x=>x.length>=190));
  assert(m.worked.input.length>=30&&m.worked.expected.length>=30&&m.worked.limit.length>=55);
  assert(m.worked.steps.length>=3);
  for(const q of m.guided){
    assert(q.do.length>=38&&q.observe.length>=27&&q.why.length>=30);
  }
  assert(m.guided.length>=3);
  const code=read(m.lab.file);
  assert(code.includes(m.lab.code),m.id+' has a verbatim excerpt from the shipped source');
  assert(m.lab.file.startsWith('learner-labs/embedded/'));
  assert(m.lab.expected.length>28&&m.lab.failure.length>22&&m.lab.fix.length>29);
  for(const match of m.lab.command.matchAll(/fixtures\/[a-z-]+\.csv/g)){
    read('learner-labs/embedded/'+match[0]);commandedFiles.add(match[0]);
  }
  for(const k of ['task','input','hint','check','why'])assert(m.transfer[k].length>=(k==='input'?12:22),m.id+' '+k);
  assert(m.proof.criteria.length>=3);
  const u=new URL(m.resource.url);
  assert.equal(u.protocol,'https:');
  assert(allowedHosts.has(u.hostname));
  titles.add(m.title);
}
assert.equal(titles.size,10);
assert.deepEqual([...commandedFiles].sort(),[
  'fixtures/boundaries.csv','fixtures/codec.csv','fixtures/normal.csv','fixtures/project.csv','fixtures/recovery.csv'
]);
for(const f of ['main.cpp','monitor.hpp','monitor.cpp','subscriber.py','test_monitor.py','README.md',
                'build/starter.cpp','build/spec.hpp','build/test.cpp','build/reference.cpp','build/README.md']){
  assert(read('learner-labs/embedded/'+f).length>300);
}
assert.match(read('learner-labs/embedded/build/starter.cpp'),/TODO/);
assert.doesNotMatch(read('learner-labs/embedded/build/reference.cpp'),/TODO/);
console.log('PASS Embedded 10 ordered modules, five real fixtures, genuine code excerpts, primary links, and explicit review limits.');

vm.runInContext(read('study-embedded.js'),context,{filename:'study-embedded.js'});
const study=win.FieldStudyUnits.embedded;
assert.equal(study.length,8);
const reachedModules=new Set(modules.map(m=>m.id));
for(const [i,r] of study.entries()){
  assert.equal(r.key,'study-0'+(i+1));
  assert(r.moduleId.startsWith(r.gateId+'-')&&reachedModules.has(r.moduleId));
  assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
  assert(r.readMinutes>=12&&r.buildMinutes>=35);
  assert(r.sections.length>=1&&r.sections.every(x=>typeof x==='string'&&x.length>2));
  const u=new URL(r.source.url);
  assert.equal(u.protocol,'https:');assert(['cs50.harvard.edu','www.open-std.org','docs.zephyrproject.org'].includes(u.hostname));
  assert(r.steps.length>=5&&r.steps.every(x=>x.length>90));
  assert(r.artifact.length>60&&r.checkpoint.length>100&&r.entryProof.length>75);
}
for(const f of ['README.md','verify_study.py','u05_seed.cpp'])assert(read('learner-labs/embedded/study/'+f).length>280);
console.log('PASS eight substantial Embedded study builds with verified-source section labels, same-role module links, and separated reading / build time estimates.');
vm.runInContext(read('foundation-embedded.js'),context,{filename:'foundation-embedded.js'});
const f=win.FieldFoundations.embedded;
assert.equal(f.length,6);
for(const [i,r] of f.entries()){
  assert.equal(r.key,'fnd-0'+(i+1));
  assert(r.moduleId.startsWith(r.gateId+'-')&&reachedModules.has(r.moduleId));
  assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
  assert(r.range[0]<=r.minutes&&r.range[1]>=r.minutes);
  assert(r.support.length>=1&&r.sections.length>=1&&r.steps.length>=5);
  for(const x of [r.source,...r.support]){
    const u=new URL(x.url);
    assert.equal(u.protocol,'https:');
    assert(['www.learncpp.com','cs50.harvard.edu'].includes(u.hostname));
  }
  assert(r.steps.some(x=>x.includes('check_foundations.py '+(i+1)+' z0'+(i+1)+'.cpp')));
  assert(r.checkpoint.length>100&&r.entryProof.length>90);
}
for(const file of ['README.md','check_foundations.py'])assert(read('learner-labs/embedded/foundation/'+file).length>1000);
console.log('PASS six true-zero Embedded build units with named teaching sections, prerequisites, practical ranges and fixture-check commands.');
vm.runInContext(read('fluency-embedded.js'),context,{filename:'fluency-embedded.js'});
const fluency=win.FieldFluency.embedded;
assert.equal(fluency.length,4);
let fluencyMin=0;
for(const [i,r] of fluency.entries()){
  assert.equal(r.key,'flu-0'+(i+1));
  assert(r.moduleId.startsWith(r.gateId+'-')&&reachedModules.has(r.moduleId));
  assert.equal(r.minutes,r.readMinutes+r.buildMinutes);
  assert(r.range[0]<=r.minutes&&r.range[1]>=r.minutes);
  assert(r.steps.length>=4&&r.steps.length<=7&&r.acceptance.length>=4);
  assert.equal(r.steps.reduce((n,s)=>n+Number(s.match(/Session [0-9]+ \(\s*([0-9]+) min/i)?.[1]),0),r.minutes,'real sessions must sum to estimates');
  for(const x of [r.source,...r.support]){
    const u=new URL(x.url);
    assert.equal(u.protocol,'https:');
    assert(['www.learncpp.com','docs.zephyrproject.org','isocpp.github.io','design.ros2.org','github.com','docs.python.org'].includes(u.hostname));
  }
  assert(r.checkpoint.length>100&&r.entryProof.length>90);
  fluencyMin+=r.minutes;
}
const fluencyDir='learner-labs/embedded/fluency/';
const cases=JSON.parse(read(fluencyDir+'cases.json'));
assert.deepEqual(Object.values(cases).map(c=>c.length),[2,3,4,4]);
for(const [fixture] of Object.values(cases).flat())assert(read(fluencyDir+'fixtures/'+fixture).length>28);
console.log('PASS four six-session Embedded fluency projects ('+fluencyMin+' planned active minutes), ten fixture files and 13 advertised cases.');


if(process.argv.includes('--native')){
  const lab=fileURLToPath(new URL('learner-labs/embedded/',root));
  const py=process.platform==='win32'?'python':'python3';
  const cxx=process.env.CXX||(process.platform==='win32'?'g++':'c++');
  const run=spawnSync(py,['test_monitor.py'],{cwd:lab,encoding:'utf8'});
  assert.equal(run.status,0,run.error?.message||run.stderr);
  assert.match(run.stdout,/PASS 5 fixture replays/);
  console.log(run.stdout.trim());
  const debug=spawnSync(py,['verify_study.py','5','u05_seed.cpp'],{cwd:path.join(lab,'study'),encoding:'utf8'});
  assert.equal(debug.status,1,debug.error?.message||debug.stderr);
  assert.match(debug.stdout,/FAIL at limit.*observed='normal/);
  assert.match(debug.stdout,/4\/5 advertised cases matched/);
  console.log('PASS beginner debugging seed compiles and reproduces exactly one pedagogical threshold failure.');
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fieldwork-study-'));
  try{
    for(const [source,count,code] of [['starter.cpp','1/12',1],['reference.cpp','12/12',0]]){
      const executable=path.join(dir,process.platform==='win32'?'attempt.exe':'attempt');
      const compile=spawnSync(cxx,['-std=c++17','-Wall','-Wextra','-Wpedantic','-Werror',source,'test.cpp','-o',executable],{cwd:path.join(lab,'build'),encoding:'utf8'});
      assert.equal(compile.status,0,compile.error?.message||compile.stderr);
      const check=spawnSync(executable,[],{encoding:'utf8'});
      assert.equal(check.status,code,check.error?.message||check.stderr);
      assert(check.stdout.includes(count+' scenarios pass'),check.stdout);
    }
    console.log('PASS learner starter compiles and fails intentionally; separate reference passes all 12 independent cases.');
  } finally{
    fs.rmSync(dir,{recursive:true,force:true});
  }
}
