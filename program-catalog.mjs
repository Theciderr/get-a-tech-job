/* V11 private-pilot curriculum ledger and cross-role structural gate.
 * --check-only: validate authored source without touching a pin.
 * --write: write the initial candidate exactly once.
 * --write --freeze: explicitly seal the candidate after editorial sign-off.
 * No flags: verify exact source and editorial digests against the existing pin.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import path from "node:path";
import {fileURLToPath} from "node:url";
import vm from "node:vm";

const root=fileURLToPath(new URL("./",import.meta.url));
const pin=path.join(root,"editorial","program-v11.0.json");
const bytes=file=>fs.readFileSync(path.join(root,file));
const text=file=>bytes(file).toString("utf8");
const json=file=>JSON.parse(text(file));
const plain=value=>JSON.parse(JSON.stringify(value));
const digest=value=>createHash("sha256").update(value).digest("hex");
const canon=value=>value&&typeof value==="object"?
  Array.isArray(value)?value.map(canon):Object.fromEntries(Object.keys(value).sort().map(key=>[key,canon(value[key])])):value;
const stable=value=>digest(JSON.stringify(canon(value)));
const datePattern=/^\d{4}-\d{2}-\d{2}$/;
const rules=json("editorial/folder-rules.json");
const v10=json("editorial/catalog-v10.0.json");
assert.equal(v10.release,"10.0","do not overwrite the V10 historical ledger");
assert.match(rules.verifiedOn,datePattern);
const sources=[
 "data.js","curriculum-guides.js","curriculum-projects.js","program-backend-fde.js","program-ai-data.js",
 "program-platform-security.js","program-embedded.js","study-backend-fde.js","study-ai-data.js","study-platform-security.js",
 "study-embedded.js","foundation-web.js","foundation-ai-data.js","foundation-platform-security.js","foundation-embedded.js","fluency-web.js","fluency-ai-data.js","fluency-platform-security.js","fluency-embedded.js","program-career.js","program-apprenticeship.js","program-core.js","program-plan.js"
];
const window={}, sandbox=vm.createContext({window,URL});
for(const file of sources)vm.runInContext(text(file),sandbox,{filename:file});
const {
 TRACKS:tracks,FieldCurriculumGuides:guides,FieldCurriculumProjects:projects,
 FieldProgramContent:modules,FieldStudyUnits:study,FieldFoundations:foundations,FieldFluency:fluency,FieldApprenticeship:apprentice,
 FieldProgramCareer:career,FieldProgram:core,FieldProgramPlan:plan
}=window;
const keys=["backend","fde","ai","data","platform","security","embedded"];
for(const [label,obj] of Object.entries({rules:rules.tracks,guides,projects,modules,study,foundations,fluency,apprentice,career})) {
 assert.deepEqual(Object.keys(obj).sort(),keys.slice().sort(),label+" path coverage");
}
assert.deepEqual(Array.from(tracks,x=>x.id),keys,"global path order");
const v10Graph=new Set(v10.records.map(x=>x.id));
const allowedPublishers=new Set([
 "airflow.apache.org","asvs.owasp.org","blog.palantir.com","cheatsheetseries.owasp.org","cs50.harvard.edu",
 "csrc.nist.gov","design.ros2.org","developer.mozilla.org","devguide.owasp.org","docs.github.com","docs.python.org","docs.stripe.com",
 "docs.zephyrproject.org","fastapi.tiangolo.com","fullstackopen.com","gcc.gnu.org","git-scm.com","github.com","isocpp.github.io",
 "kubernetes.io","nvlpubs.nist.gov","opentelemetry.io","raw.githubusercontent.com","scikit-learn.org",
 "spec.openapis.org","sre.google","www.nist.gov","www.open-std.org","www.postgresql.org","www.rfc-editor.org",
 "www.sqlite.org","www.theodinproject.com","swcarpentry.github.io","www.learncpp.com"
]);
const ext=new Set([".py",".cpp",".cc",".c",".hpp",".h",".csv",".json",".md",".txt",".sql",".js",".mjs",".toml"]);
const privateName=/^(?:\.env(?:\.|$)|credentials?(?:\.|$)|id_rsa(?:\.|$)|id_ed25519(?:\.|$))/i;
function walk(dir){
 const rows=[];
 for(const item of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){
  if(item.name==="__pycache__"||item.name.startsWith(".")){
   assert(!privateName.test(item.name),"secret-like file in authored learner tree: "+dir+"/"+item.name);
   continue;
  }
  const rel=dir+"/"+item.name;
  assert(!item.isSymbolicLink(),"learner tree cannot follow a link: "+rel);
  assert(!privateName.test(item.name),"secret-like file in authored learner tree: "+rel);
  if(item.isDirectory())rows.push(...walk(rel));
  else if(item.isFile()&&ext.has(path.extname(item.name).toLowerCase()))rows.push(rel);
 }
 return rows;
}
const labFiles=walk("learner-labs").sort(), labSet=new Set(labFiles);
const sourceFiles=[...sources,"program-catalog.mjs","make-program-kit.py","editorial/folder-rules.json","editorial/catalog-v10.0.json",...labFiles].sort();
assert(labFiles.length>=40,"learner kit missing original lab sources");
const records=[], graph=new Map(), referenceURLs=new Set(), planNotes={}, counts={
 modelModules:0,studyUnits:0,foundationPlacements:0,fluencySprints:0,secondProjectStages:0,careerProfiles:0,plans:0,scheduleModes:0
};
const word=(s,label,min=1)=>{
 assert(typeof s==="string"&&s.trim().length>=min,label+" is missing/short");
 assert(!s.includes("\0"),label+" includes a null byte");
};
const words=(xs,label,min=1)=>{
 assert(Array.isArray(xs)&&xs.length>=min,label+" needs at least "+min+" items");
 for(const x of xs)word(x,label);
};
const number=(x,label,min,max)=>{
 assert(Number.isInteger(x)&&x>=min&&x<=max,label+" expected integer "+min+"–"+max);
};
const unique=(xs,label)=>assert.equal(new Set(xs).size,xs.length,label+" has duplicate entries");
function source(s,label,extra){
 assert(s&&typeof s==="object",label+" source is missing");
 word(s.title,label+" title",3);
 if(extra)word(s[extra],label+" "+extra,8);
 const u=new URL(s.url);
 assert.equal(u.protocol,"https:",label+" source must be HTTPS");
 assert(!u.username&&!u.password&&!u.port,label+" source must not contain credentials or a local port");
 assert(allowedPublishers.has(u.hostname),label+" unreviewed source host: "+u.hostname);
 assert(!Array.from(u.searchParams.keys()).some(x=>/(?:^|[-_])(token|secret|password|access)(?:$|[-_])/i.test(x)),label+" source includes private parameter");
 if(u.hostname==="raw.githubusercontent.com"||u.hostname==="github.com"){
  const curated=/^\/DataTalksClub\/(?:machine-learning-zoomcamp|data-engineering-zoomcamp)(?:\/|$)/.test(u.pathname)
     || (u.hostname==="github.com"&&u.pathname==="/ros2/ros2_documentation/blob/rolling/source/ROS-Framework/interfaces/About-Topics.rst");
  assert(curated,label+" GitHub source is not one of the reviewed original course repositories");
 }
 referenceURLs.add(u.href);
}
function url(href,label){
 word(href,label+" route",3);
 assert(/^#\/(curriculum|path|plan|career)(?:[/?]|$)/.test(href)&&!href.includes("\n"),label+" is not an internal study route");
 const parsed=new URL("https://fieldwork.invalid"+href.slice(1));
 assert.equal(parsed.origin,"https://fieldwork.invalid",label+" crosses the app routing boundary");
 return parsed;
}
function record(id,kind,p,href,payload,deps,sourceBoundary){
 assert(/^[a-z][a-z0-9-]+$/.test(id)&&!graph.has(id),id+" is not a unique stable identifier");
 unique(deps,id+" dependency list");
 url(href,id);
 graph.set(id,deps);
 records.push({id,kind,path:p,revision:1,route:href,dependencies:deps,sourceBoundary,sha256:stable(payload)});
}

for(const p of keys){
 const gates=plain(guides[p].gates), authored=plain(modules[p]), directed=plain(study[p]), ground=plain(foundations[p]), sustained=plain(fluency[p]), second=plain(apprentice[p]);
 assert.deepEqual(gates.map(x=>x.title),rules.tracks[p].gates,p+" exact historical gate order");
 const ids=gates.flatMap(g=>[g.id+"-m1",g.id+"-m2"]);
 assert.deepEqual(authored.map(m=>m.id),ids,p+" module ID sequence");
 assert.deepEqual(plain(core.list(p)).map(m=>m.id),ids,p+" runtime module ID sequence");
 unique(authored.map(m=>m.title),p+" module titles");
 authored.forEach((m,i)=>{
  const title=m.id;
  assert.equal(m.gateId,gates[Math.floor(i/2)].id,title+" gate mapping");
  assert.equal(core.find(p,m.id)?.id,m.id,title+" lookup");
  assert.equal(core.next(p,m.id)?.id||null,ids[i+1]||null,title+" next");
  assert.equal(core.next(p,m.id,-1)?.id||null,ids[i-1]||null,title+" previous");
  assert.equal(core.forGate(p,m.gateId).length,2,title+" modules in a gate");
  for(const key of ["title","outcome"])word(m[key],title+" "+key,10);
  number(m.minutes,title+" active minutes",10,180);
  assert(["foundation","core","extension"].includes(m.level),title+" instructional level");
  assert.equal(m.review,"AI-authored; human review pending",title+" editor claim");
  words(m.prerequisites,title+" prerequisites");
  assert(m.concepts.length>=2,title+" beginner vocabulary");
  unique(m.concepts.map(c=>c.term),title+" vocabulary");
  for(const c of m.concepts){word(c.term,title+" term");word(c.meaning,title+" term meaning",8);}
  words(m.theory,title+" theory",2);
  for(const t of m.theory)word(t,title+" theory paragraph",45);
  word(m.worked.input,title+" worked input",8);words(m.worked.steps,title+" worked steps",2);
  word(m.worked.expected,title+" worked expected output",8);word(m.worked.limit,title+" worked limitation",12);
  assert(m.guided.length>=3,title+" guided workshop length");
  for(const step of m.guided)for(const field of ["do","observe","why"])word(step[field],title+" guided "+field,8);
  for(const key of ["file","setup","command","code","expected","failure","fix"])word(m.lab[key],title+" lab "+key,8);
  assert(labSet.has(m.lab.file)&&m.lab.file.startsWith("learner-labs/"+p+"/"),title+" lab must be a tracked original file on this path");
  for(const field of ["task","input","hint","check","why"])word(m.transfer[field],title+" independent "+field,8);
  assert.notEqual(m.transfer.input.trim(),m.worked.input.trim(),title+" repeats worked input verbatim");
  assert(![m.worked.input,m.worked.expected,m.lab.code,m.lab.expected,m.transfer.input,m.transfer.hint].some(s=>s.includes(m.transfer.check)),
   title+" reveals the entire independent check first");
  word(m.proof.artifact,title+" proof output",14);words(m.proof.criteria,title+" proof criteria",2);
  source(m.resource,title,"how");
  const href=core.href(p,m.id), route=url(href,title);
  assert.equal(route.pathname,"/curriculum");assert.equal(route.searchParams.get("path"),p);
  assert.equal(route.searchParams.get("view"),"learn");assert.equal(route.searchParams.get("gate"),m.gateId);
  assert.equal(route.searchParams.get("module"),m.id);
  const save=plain(core.save(p,{},"evidence",{id:m.id,observation:"One synthetic result observed.",method:"Repeated the exact fixture in a local test."},"2026-12-22T00:00:00.000Z"));
  assert.equal(save.work[0].rev,1,title+" pinned evidence revision");
  assert.equal(save.work[0].criterion,m.proof.criteria.join(" · ").slice(0,1200),title+" snapshot of rubric text");
  record(m.id,"module",p,href,m,[m.gateId,...(i?[ids[i-1]]:[])],"original module and toy code; read the linked primary source separately");
 });
 counts.modelModules+=authored.length;
 assert.deepEqual(directed.map(x=>x.key),Array.from({length:8},(_,i)=>"study-"+String(i+1).padStart(2,"0")),p+" study key order");
 unique(directed.map(x=>x.title),p+" study titles");
 directed.forEach((x,i)=>{
  const id=p+"-"+x.key;
  const m=authored.find(m=>m.id===x.moduleId);
  assert(m&&m.gateId===x.gateId,id+" lesson link must belong to its named gate");
  word(x.title,id+" title",10);
  number(x.readMinutes,id+" active reading",5,120);number(x.buildMinutes,id+" active build",10,240);
  number(x.minutes,id+" active total",15,360);assert.equal(x.minutes,x.readMinutes+x.buildMinutes,id+" active arithmetic");
  words(x.sections,id+" exact reading sections",1);unique(x.sections,id+" reading sections");words(x.steps,id+" original worked assignment",3);
  for(const f of ["artifact","checkpoint","entryProof"])word(x[f],id+" "+f,20);
  assert.notEqual(x.checkpoint,x.entryProof,id+" prior evidence and independent task should be separately specified");
  source(x.source,id);
  const note=core.save(p,{},"planNote",{id:x.key,prior:true,observation:"Specific prior result observed.",method:"Retested on a separate approved synthetic sample."},"2026-12-22T00:00:00.000Z");
  assert.equal(note.planNotes[0].rev,1);
  assert.equal(note.planNotes[0].basis,"prior");
  assert.equal(note.planNotes[0].criterion,x.entryProof.slice(0,1200));
  record(id,"directed-study",p,core.href(p,x.moduleId),x,[x.moduleId,...(i?[p+"-"+directed[i-1].key]:[])],
   "original task; selected public reading at publisher, no course completion or enrollment implied");
 });
 counts.studyUnits+=directed.length;
 assert.deepEqual(ground.map(x=>x.key),Array.from({length:6},(_,i)=>"fnd-"+String(i+1).padStart(2,"0")),p+" foundation placements order");
 unique(ground.map(x=>x.title),p+" foundation titles");
 for(const [i,x] of ground.entries()){
  const id=p+"-"+x.key, m=authored.find(m=>m.id===x.moduleId);
  assert(m&&m.gateId===x.gateId,id+" foundation link must belong to its named gate");
  if(x.path!==undefined)assert.equal(x.path,p,id+" role ownership");
  word(x.title,id+" title",10);
  number(x.readMinutes,id+" active reading",10,180);number(x.buildMinutes,id+" active build",25,300);
  assert.equal(x.minutes,x.readMinutes+x.buildMinutes,id+" active arithmetic");
  assert(Array.isArray(x.range)&&x.range.length===2&&x.range.every(Number.isInteger),id+" active range");
  assert(x.range[0]<=x.minutes&&x.minutes<=x.range[1]&&x.range[0]<x.range[1],id+" suggested active estimate must fit declared range");
  words(x.sections,id+" selected sections",1);unique(x.sections,id+" sections");
  words(x.steps,id+" initial setup, task, failure and transfer",3);
  for(const f of ["artifact","checkpoint","entryProof"])word(x[f],id+" "+f,20);
  source(x.source,id);
  assert(Array.isArray(x.support),id+" optional complementary curriculum links");
  for(const r of x.support)source(r,id+" supplemental");
  const note=core.save(p,{},"planNote",{id:x.key,prior:true,observation:"Demonstrated the same foundation task.",method:"Used an original practice folder and isolated fixtures."},"2026-12-22T00:00:00.000Z");
  assert.equal(note.planNotes[0].rev,1);
  assert.equal(note.planNotes[0].basis,"prior");
  assert.equal(note.planNotes[0].criterion,x.entryProof.slice(0,1200));
  record(id,"foundation-placement",p,core.href(p,x.moduleId),x,[x.moduleId,...(i?[p+"-"+ground[i-1].key]:[])],
   "original from-blank local task paired with selected public publisher coursework; publisher curricula can be shared across roles");
 }
 counts.foundationPlacements+=ground.length;
 const fluencyKeys=Array.from({length:4},(_,i)=>"flu-0"+(i+1));
 assert.deepEqual(sustained.map(x=>x.key),fluencyKeys,p+" exact sustained sprint order");
 unique(sustained.map(x=>x.title),p+" sustained sprint titles");
 for(const [i,x] of sustained.entries()){
  const id=p+"-"+x.key,m=authored.find(m=>m.id===x.moduleId);
  assert(m&&m.gateId===x.gateId,id+" sprint prerequisite must reference a real module in the indicated gate");
  if(x.path!==undefined)assert.equal(x.path,p,id+" role ownership");
  word(x.title,id+" title",16);
  number(x.minutes,id+" proposed active minutes",300,840);
  number(x.readMinutes,id+" active reading minutes",30,240);
  number(x.buildMinutes,id+" active building/review minutes",230,780);
  assert.equal(x.minutes,x.readMinutes+x.buildMinutes,id+" active arithmetic");
  assert(Array.isArray(x.range)&&x.range.length===2&&x.range.every(Number.isInteger),id+" active-minute range");
  assert(x.range[0]<=x.minutes&&x.minutes<=x.range[1]&&x.range[0]<x.range[1],id+" active estimate must fit declared range");
  words(x.sections,id+" selected first-party sections",2);unique(x.sections,id+" selected sections");
  words(x.steps,id+" multi-session assignment",4);assert(x.steps.length<=7,id+" use 4–7 named build/critique sessions");
  unique(x.steps,id+" multi-session tasks");
  for(const f of ["artifact","checkpoint","entryProof"])word(x[f],id+" "+f,30);
  assert.notEqual(x.checkpoint,x.entryProof,id+" independent transfer and prior evidence should describe different routes");
  source(x.source,id);
  assert(Array.isArray(x.support)&&x.support.length>0,id+" complementary first-party instruction");
  unique([x.source,...x.support].map(r=>r.url),id+" reading URLs");
  for(const r of x.support)source(r,id+" supplemental");
  const note=core.save(p,{},"planNote",{id:x.key,prior:true,observation:"Demonstrated original practice on a new input.",method:"Re-ran the owned local fixture and kept observations."},"2026-12-22T00:00:00.000Z");
  assert.equal(note.planNotes[0].rev,1,id+" evidence revision");
  assert.equal(note.planNotes[0].basis,"prior",id+" prior evidence on sustained work");
  assert.equal(note.planNotes[0].criterion,x.entryProof.slice(0,1200),id+" taught rubric");
  record(id,"fluency-sprint",p,core.href(p,x.moduleId),x,[x.moduleId,...(i?[p+"-"+sustained[i-1].key]:[])],
    "original sustained practice, independently changed input and learner review; first-party reading remains with publisher");
 }
 counts.fluencySprints+=sustained.length;


 const order=["scope","build","test","revise","handoff"].map(n=>"apprentice-"+n);
 assert.deepEqual(second.map(x=>x.key),order,p+" second project design sequence");
 unique(second.map(x=>x.title),p+" second project titles");
 const brief=projects[p].projects[1], first=projects[p].projects[0];
 assert(brief?.id&&first?.id&&brief.id!==first.id,p+" independent brief must be distinct");
 for(const [i,s] of second.entries()){
  const id=p+"-"+s.key;
  assert.equal(s.kind,"project");number(s.minutes,id+" active estimate",45,260);
  word(s.title,id+" title",10);word(s.body,id+" task scope",40);word(s.artifact,id+" observable milestone",30);words(s.steps,id+" project actions",3);
  const route=url(s.href,id);
  assert.equal(route.pathname,"/curriculum");assert.equal(route.searchParams.get("path"),p);
  assert.equal(route.searchParams.get("view"),"projects");assert.equal(route.searchParams.get("project"),brief.id);
  record(id,"second-project-stage",p,s.href,s,[brief.id,...(i?[p+"-"+second[i-1].key]:[])],"original author scaffold for independently owned or local synthetic projects");
 }
 counts.secondProjectStages+=second.length;

 const milestones=plain(career[p]), careerId=p+"-program-career";
 for(const field of ["later","story","focus"])word(milestones[field],careerId+" "+field,18);
 words(milestones.entry,careerId+" entry targets",3);words(milestones.proof,careerId+" capstone milestones",4);
 assert.equal(milestones.proof.length,4,careerId+" mapping to 4 project phases");
 assert(milestones.resources.length>=2,careerId+" source breadth");
 for(const r of milestones.resources)source(r,careerId,"focus");
 record(careerId,"career-signals",p,"#/career?mode=first&path="+p,milestones,[],"authored evidence milestones, not employer requirements or job guarantees");
 counts.careerProfiles++;

 const activities=plain(plan.activities(p,"full")), allKeys=activities.map(a=>a.key);
 assert.deepEqual(plain(plan.activities(p,"initial")),activities,p+" initial planning must not hide manual access to full content");
 unique(allKeys,p+" program activity keys");
 assert.deepEqual(activities.filter(a=>a.kind==="study").map(a=>a.key),[...ground,...directed,...sustained].map(a=>a.key),p+" scheduled foundations, technical study, and sustained fluency must preserve author order");
 assert.deepEqual(activities.filter(a=>a.kind==="module"||a.kind==="extension").map(a=>a.key),ids,p+" scheduled module sequence");
 const scheduleByKey=new Map(activities.map(x=>[x.key,x]));
 for(const a of activities){
  number(a.minutes,p+" "+a.key+" estimate",5,840);
  word(a.title,p+" "+a.key+" title",8);word(a.body,p+" "+a.key+" description",15);
  word(a.artifact,p+" "+a.key+" evidence",15);words(a.steps,p+" "+a.key+" activities",2);
  url(a.href,p+" "+a.key);
  if(a.source)source(a.source,p+" "+a.key);
 }
 assert.equal(allKeys[0],"primer-files",p+" first no-install primer");
 assert.deepEqual(allKeys.filter(k=>k.startsWith("primer-")),["primer-files","primer-terminal","primer-git"],p+" novice primer order");
 assert([...ground.map(x=>x.key),"primer-terminal","primer-git"].every(k=>allKeys.indexOf(k)<allKeys.indexOf("study-01")),p+" all foundations before directed technical work");
 assert(allKeys.indexOf("build-scope")<allKeys.indexOf("build-prototype")&&allKeys.indexOf("build-prototype")<allKeys.indexOf("build-test")&&allKeys.indexOf("build-test")<allKeys.indexOf("build-handoff"),p+" first project progression");
 const position=k=>allKeys.indexOf(k);
 for(const k of ["career-story","career-fit","career-apply","career-revisit"])assert(scheduleByKey.has(k),p+" missing career "+k);
 assert(position("build-handoff")<position("career-story")&&position("career-story")<position("career-fit")&&
  position("career-fit")<position("career-apply"),p+" first-role decisions use tested first-project evidence and rehearsal");
 const laterKeys=activities.filter(x=>x.kind==="extension").map(x=>x.key);
 assert(laterKeys.every(k=>position("career-apply")<position(k)&&position(k)<position(fluencyKeys[0])),p+" full later lessons precede sustained practice");
 assert(sustained.every(x=>position(x.moduleId)<position(x.key)&&position(x.key)>position("career-apply")),
  p+" sustained work begins after earlier practice and the first honest application decision");
 assert(order.every(k=>position(k)>position(fluencyKeys.at(-1))&&position(k)<position("career-revisit")),
  p+" independent second project and fresh application follow fluency without delaying the first application decision");

 const modeCounts={},isDepth=a=>a.kind==="extension"||/^flu-|^apprentice-|^career-revisit$/.test(a.key);
 for(const depth of ["full","initial"]){
  const scheduled=activities.filter(a=>a.kind!=="reading"&&(depth==="full"||!isDepth(a)));
  const scheduledMinutes=scheduled.reduce((n,a)=>n+a.minutes,0);
  const scheduleKeys=scheduled.map(a=>a.key);
  if(depth==="initial")assert.equal(scheduleKeys.at(-1),"career-apply",p+" initial scope ends at first application decision");
  else assert.equal(scheduleKeys.at(-1),"career-revisit",p+" full scope includes later application review");
  for(const [minutes,days] of [[15,2],[30,3],[60,5],[90,6]]){
   const weeks=plain(plan.weeks(p,minutes,days,depth)), blocks=weeks.flatMap(w=>w.days.flatMap(d=>d.blocks));
   const folded=new Map();
   for(const w of weeks){
    assert(w.days.length<=days&&w.days.every(d=>d.minutes<=minutes),p+" bounded "+depth+" sessions");
    assert.equal(w.minutes,w.days.reduce((n,d)=>n+d.minutes,0));
   }
   for(const b of blocks){
    const a=scheduleByKey.get(b.key), old=folded.get(b.key)||0;
    assert(a&&b.offset===old&&b.end===old+b.minutes&&b.end<=a.minutes&&b.total===a.minutes&&b.href===a.href,
     p+" "+b.key+" invalid "+depth+" session split");
    folded.set(b.key,b.end);
   }
   assert.deepEqual([...folded],scheduled.map(x=>[x.key,x.minutes]),p+" all "+depth+" active estimates preserved and ordered by pace");
   assert.equal(weeks.reduce((n,w)=>n+w.minutes,0),scheduledMinutes);
  }
  modeCounts[depth]={scheduledActivities:scheduled.length,estimatedActiveMinutes:scheduledMinutes};
  counts.scheduleModes++;
 }
 assert(modeCounts.full.estimatedActiveMinutes-modeCounts.initial.estimatedActiveMinutes>=sustained.reduce((n,a)=>n+a.minutes,0),
  p+" full scope counts all sustained work in addition to, not replacing, initial work");
 const initialDone=activities.filter(a=>a.kind!=="reading"&&!isDepth(a)).map(a=>({id:a.key,observation:"Did a local check.",method:"Ran a synthetic example."}));
 const state=depth=>({paths:{[p]:{program:{depth,planNotes:initialDone}}}});
 assert.equal(plan.next(p,state("initial")),null,p+" initial next cannot surface full-only work");
 assert.equal(plan.next(p,state("full"))?.key,laterKeys[0]||fluencyKeys[0],p+" full next resumes immediately at the first remaining task");
 record(p+"-program-plan","authored-plan",p,core.planHref(p),{activities,modes:modeCounts},
  [...ids,...ground.map(x=>p+"-"+x.key),...directed.map(x=>p+"-"+x.key),...sustained.map(x=>p+"-"+x.key),...second.map(x=>p+"-"+x.key),careerId,first.id],
  "generated schedules separate initial application practice from sustained fluency and are active-study estimates, not completion or employment guarantees");
 planNotes[p]={...modeCounts.full,modes:modeCounts,optionalActivities:activities.length-modeCounts.full.scheduledActivities};
 counts.plans++;
}
assert.deepEqual(counts,{modelModules:68,studyUnits:56,foundationPlacements:42,fluencySprints:28,secondProjectStages:35,careerProfiles:7,plans:7,scheduleModes:14});
const visited=new Set(), visiting=new Set();
function visit(id){
 if(v10Graph.has(id)||visited.has(id))return;
 assert(graph.has(id),"missing V11/V10 dependency "+id);
 assert(!visiting.has(id),"editorial dependency cycle at "+id);
 visiting.add(id);
 for(const next of graph.get(id))visit(next);
 visiting.delete(id);visited.add(id);
}
for(const id of graph.keys())visit(id);

const sourceHashes=sourceFiles.map(file=>{const data=bytes(file);return {file,byteLength:data.length,sha256:digest(data)};});
const release={
 schema:"fieldwork-program-catalog/2",release:"11.0",verifiedSourceBaseline:rules.verifiedOn,
 sourceScope:"Authored program source and original text/code learner kit. External material is linked, not bundled; raw handoff is not bundled.",
 editorialScope:"AI-authored private pilot; human review and measured learner outcomes pending. Link validation here is structural, not live HTTP reachability.",
 counts,planNotes,sourceHashes,records,referenceURLs:Array.from(referenceURLs).sort()
};
const argv=process.argv.slice(2), flags=new Set(argv);
assert.equal(flags.size,argv.length,"duplicated flag");
assert(argv.every(x=>["--check-only","--write","--freeze"].includes(x)),"unknown flag");
assert(!flags.has("--freeze")||flags.has("--write"),"--freeze needs --write");
assert(!flags.has("--check-only")||flags.size===1,"--check-only cannot write");
if(flags.has("--write")){
 const prior=fs.existsSync(pin)?JSON.parse(fs.readFileSync(pin,"utf8")):null;
 if(prior?.pinState==="frozen")throw Error("V11.0 is frozen. Make a new release manifest and describe the changes; this file cannot be repinned.");
 if(prior&&!flags.has("--freeze"))throw Error("Candidate already exists. Verify changes first. Only --write --freeze with editorial sign-off can update it.");
 const pinState=flags.has("--freeze")?"frozen":"candidate";
 if(prior){
  assert.equal(prior.release,"11.0");assert.equal(prior.pinState,"candidate");
  const temp=pin+".pending";
  fs.writeFileSync(temp,JSON.stringify({...release,pinState},null,2)+"\n",{flag:"wx"});
  fs.renameSync(temp,pin);
 } else fs.writeFileSync(pin,JSON.stringify({...release,pinState},null,2)+"\n",{flag:"wx"});
 console.log("Wrote "+pinState+" editorial/program-v11.0.json.");
}else if(!flags.has("--check-only")){
 const pinned=JSON.parse(fs.readFileSync(pin,"utf8"));
 const {pinState,...expected}=pinned;
 assert(["candidate","frozen"].includes(pinState),"unrecognized pin state");
 assert.deepEqual(release,expected,"Published program content or source bytes changed; review differences before making a new revision.");
 console.log("Verified "+pinState+" editorial/program-v11.0.json without writes.");
}
console.log("PASS: "+counts.modelModules+" modules, "+counts.studyUnits+" directed study units, "+counts.foundationPlacements+" foundation placements, "+counts.fluencySprints+" sustained sprints, "+counts.secondProjectStages+" second-build stages; "+counts.careerProfiles+" career paths and "+counts.plans+" plans / "+counts.scheduleModes+" scope schedules; "+sourceHashes.length+" guarded source files.");
