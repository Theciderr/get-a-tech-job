import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import vm from "node:vm";

const cwd=fileURLToPath(new URL(".",import.meta.url)), window={};
const read=n=>readFileSync(new URL(n,import.meta.url),"utf8");
vm.runInNewContext(read("program-platform-security.js"),{window},{filename:"program-platform-security.js"});
const paths=window.FieldProgramContent;
function python(args){
 let result=spawnSync("python3",args,{cwd,encoding:"utf8"});
 if(result.error?.code==="ENOENT"&&process.platform==="win32")result=spawnSync("py",["-3",...args],{cwd,encoding:"utf8"});
 assert.equal(result.status,0,result.error?.message||result.stderr||"Python execution failed");
 return result.stdout.trim();
}
test("twenty role-specific modules cover ten ordered stable curriculum gates",()=>{
 for(const [path,modules] of Object.entries(paths)){
  assert.equal(modules.length,10,path);
  const ids=new Set();
  for(const [i,m] of modules.entries()){
   const gate=path+"-g"+(Math.floor(i/2)+1);
   assert.equal(m.gateId,gate);
   assert.equal(m.id,gate+"-m"+(i%2+1));
   assert.ok(!ids.has(m.id));ids.add(m.id);
   assert.ok(m.outcome.length>35&&m.title.length>8&&m.minutes>=15);
   assert.ok(["foundation","core","extension"].includes(m.level));
   assert.ok(m.prerequisites.length>=1&&m.concepts.length>=2&&m.concepts.every(x=>x.term&&x.meaning));
   assert.ok(m.theory.length>=2&&m.theory.every(x=>x.length>=100));
   assert.ok(m.worked.steps.length>=3&&m.guided.length>=3&&m.guided.every(x=>x.do&&x.observe&&x.why));
   assert.ok(m.worked.limit.length>30&&m.lab.failure.length>15&&m.lab.fix.length>25);
   assert.match(m.lab.setup,/no service, credential, installer, network traffic or external account/);
   assert.match(m.lab.file,new RegExp("^learner-labs/"+path+"/lab\\.py$"));
   assert.ok(m.lab.code.startsWith("def ")&&read(m.lab.file).includes(m.lab.code));
   assert.notDeepEqual(JSON.parse(m.worked.input),JSON.parse(m.transfer.input));
   assert.ok(m.transfer.hint&&m.transfer.why&&m.proof.criteria.length>=2);
   assert.equal(m.review,"AI-authored; human review pending");
   assert.match(m.resource.url,/^https:\/\/(sre\.google|kubernetes\.io|docs\.python\.org|www\.rfc-editor\.org|cheatsheetseries\.owasp\.org|www\.nist\.gov|csrc\.nist\.gov)\//);
  }
 }
});
test("40 direct Python invocations match the shown guided and transfer outputs",()=>{
 for(const modules of Object.values(paths)){
  for(const m of modules){
   const [,file,slug]=m.lab.command.match(/^python3 -B (\S+) (\S+) guided$/)||[];
   assert.equal(file,m.lab.file,m.id);
   assert.ok(slug,m.id);
   assert.deepEqual(JSON.parse(python(["-B",file,slug,"guided"])),JSON.parse(m.lab.expected),m.id+" guided");
   assert.deepEqual(JSON.parse(python(["-B",file,slug,"independent"])),JSON.parse(m.transfer.check.split("Compare:\n")[1]),m.id+" transfer");
  }
 }
});
test("synthetic reliability and defensive defaults reject incomplete evidence and missing authority",()=>{
 const statements=[
  'from runpy import run_path',
  'p=run_path("learner-labs/platform/lab.py")',
  's=run_path("learner-labs/security/lab.py")',
  'assert p["layers"]({"name_found":False,"listener_reached":False,"http_status":503}) == {"stage":"name","http_status":None}',
  'assert p["readiness"]({"config":{"mode":"demo","workers":True}})["ready"] is False',
  'assert p["readiness"]({"config":{"mode":"demo","workers":8}})["ready"] is True',
  'assert p["sli"]({"events":["missing"],"minimum":1,"target_pct":80})["verdict"] == "insufficient"',
  'assert p["sli"]({"events":["ok","ok","ok","ok","error"],"minimum":5,"target_pct":80})["verdict"] == "met"',
  'assert p["restore"]({"known_good":"v","restored_release":"v","config_compatible":True,"verification":["ok","ok",None],"sample_required":3,"good_required":2})["verified_recovery"] is False',
  'assert p["timeline"]({"start":1,"detected":4,"action":6,"verified":5})["valid"] is False',
  'assert p["canary"]({"old_total":2,"old_bad":3,"new_total":2,"new_bad":0,"minimum":2,"maximum_increase_pp":2})["reason"] == "invalid count"',
  'assert p["canary"]({"old_total":20,"old_bad":1,"new_total":20,"new_bad":3,"minimum":20,"maximum_increase_pp":10})["decision"] == "continue staged trial"',
  'assert not s["allowed"]({"role":"reader"},"read",{})',
  'assert not s["allowed"]({"role":"curator","id":"example"},"read",{})',
  'assert s["boundary"]({"trusted_directory":{"known":{}},"identity_ref":"known","resource_group":None,"operation":"view-summary"})["decision"] == "deny"',
  'old={"owner":"demo","status":"draft","caption":"old"}',
  'r=s["draft_change"]({"actor":"demo","record":old,"change":{"field":"owner","value":"other"}})',
  'assert r["allowed"] is False and r["record"] == old',
  'assert s["verify_change"]({"after":[],"expected":{}})["all_expected"] is False',
  'assert s["approval"]({"scope":"demo","revision":"r","today":"2026-01-01","record":{"owner":"team","scope":"demo","revision":"r","expires_on":"2026-01-01"}})["reason"] == "approval expired"',
  'assert s["audit_stream"]({"expected_refs":["R"],"events":[["S","allow"],["R","unknown"]]})["missing_refs"] == ["R"]',
  'assert s["identity_lifecycle"]({"retired":"old","jobs":[],"owner_approved":"yes"})["decision"] == "await owner approval"'
 ];
 python(["-B","-c",statements.join("\n")]);
});

test("each path has eight ordered public study units with exact module links and observable work",()=>{
 vm.runInNewContext(read("study-platform-security.js"),{window},{filename:"study-platform-security.js"});
 const study=window.FieldStudyUnits;
 for(const [path,units] of Object.entries(study)){
  assert.equal(units.length,8,path);
  let lastGate=0;
  for(const [i,u] of units.entries()){
   assert.equal(u.key,"study-"+String(i+1).padStart(2,"0"));
   const gate=Number(u.gateId.slice(-1));
   assert.ok(gate>=lastGate&&gate<=5);
   lastGate=gate;
   assert.ok(paths[path].some(m=>m.id===u.moduleId&&m.gateId===u.gateId));
   assert.equal(u.minutes,u.readMinutes+u.buildMinutes);
   assert.ok(u.minutes>=40&&u.minutes<=110&&u.readMinutes>0&&u.readMinutes<u.buildMinutes);
   assert.ok(u.steps.length>=3&&u.steps.every(step=>step.length>=40));
   assert.ok(u.artifact.length>25&&u.checkpoint.length>50&&u.entryProof.length>50);
   assert.match(u.source.url,/^https:\/\//);
   assert.ok(u.sections.length>=2,u.title);
  }
 }
});

test("both build prototypes are intentionally red and the optional references pass all tests",()=>{
 for(const [path,count,fails] of [["platform",8,7],["security",10,5]]){
  const file="learner-labs/"+path+"/build/test_build.py";
  let initial=spawnSync("python3",["-B",file],{cwd,encoding:"utf8"});
  if(initial.error?.code==="ENOENT"&&process.platform==="win32")initial=spawnSync("py",["-3","-B",file],{cwd,encoding:"utf8"});
  assert.equal(initial.status,1,initial.error?.message||initial.stderr);
  assert.match(initial.stderr,new RegExp("Ran "+count+" tests"));
  assert.match(initial.stderr,new RegExp("FAILED \\(failures="+fails+"\\)"));
  python(["-B",file,"--reference"]);
 }
});
