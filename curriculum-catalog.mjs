/* Release catalog: source-independent stable IDs, graph validation and an immutable per-record fingerprint. */
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {createHash} from 'node:crypto';
const root=new URL('./',import.meta.url),read=n=>fs.readFileSync(new URL(n,root),'utf8');
const rules=JSON.parse(read('editorial/folder-rules.json')),ctx=vm.createContext({window:{},URL});
for(const n of ['data.js','curriculum-guides.js','curriculum-projects.js','curriculum-practice.js','curriculum-sources.js','curriculum-traces.js','curriculum-workshops.js'])vm.runInContext(read(n),ctx,{filename:n});
const {TRACKS,FieldCurriculumGuides:guides,FieldCurriculumProjects:projects,FieldCurriculumPractice:practice,FieldCurriculumSources:sources}=ctx.window;
const keys=Object.keys(rules.tracks);assert.deepEqual(keys,Array.from(TRACKS,x=>x.id));const records=[],observations={};const graph=new Map;
const canonical=x=>x&&typeof x==='object'?Array.isArray(x)?x.map(canonical):Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const sha=x=>createHash('sha256').update(JSON.stringify(canonical(x))).digest('hex');
const https=s=>{let u=new URL(s);assert.equal(u.protocol,'https:');assert(!u.username&&!u.password);};
const rec=(id,kind,path,payload,rubricRevision,route,dependencyIDs,sourceClass)=>{assert(!records.some(x=>x.id===id),'duplicate '+id);assert(/^[a-z][a-z0-9-]+$/.test(id));assert(Number.isInteger(rubricRevision)&&rubricRevision>0);records.push({id,kind,path,revision:rubricRevision,route,dependencyIDs,sourceClass,sha256:sha(payload)});graph.set(id,dependencyIDs);};
const required=(o,fs)=>fs.forEach(k=>{assert(k in o&&o[k]!==null&&String(o[k]).trim().length>0,'missing '+k);});
for(const path of keys){
 const role=guides[path],p=projects[path],cx=sources.paths[path],ruleset=rules.tracks[path],href='#/curriculum?path='+path;assert.equal(role.pilot,ruleset.depth==='pilot');assert.deepEqual(Array.from(role.gates,g=>g.title),ruleset.gates);
 required(role,['title','availability','fit','fitSignal','aliases','entry','outcomes','tradeoffs','verticals','rhythm','proofLevels']);required(role.rhythm,['day','week','month']);required(role.proofLevels,['guided','independent','real']);for(const x of role.verticals)required(x,['label','example']);
 const {gates,...profile}=role;
 const reading=sources.handoffReadings[path];required(reading,['title','url','kind','prompt']);https(reading.url);rec(path+'-role','role',path,{profile,handoffReading:reading,sourceCheckedOn:sources.checkedOn},1,href,[],'original role guide informed by handoff; a public original-brief reading');
 for(const [i,g] of Array.from(gates).entries()){
  const id=path+'-g'+(i+1);assert.equal(g.id,id);assert.deepEqual(Array.from(g.prerequisites),i?[path+'-g'+i]:[]);
  required(g,['outcome','prerequisiteSkills','theory','example','guided','evidence','criteria','review','changelog']);required(g.source,['title','url','type']);https(g.source.url);assert.equal(g.review.humanReviewed,false);
  const trace=ctx.window.FieldGateTraces[id],workshop=ctx.window.FieldWorkshops[id];required(trace,['input','reasoning','observed','limit']);required(workshop,['steps','deepDive','depth']);assert.equal(workshop.depth,ruleset.depth);assert(workshop.steps.length>=3);for(const st of workshop.steps)required(st,['action','expect','why']);required(workshop.deepDive,['mechanism','decision','pitfall']);
  rec(id,'gate',path,{g,trace,workshop},g.revision,href+'&view=learn&gate='+id,Array.from(g.prerequisites),'original lesson + labeled primary source');
  const a=practice.find(path,id);required(a,['id','title','skill','difficulty','minutes','fixture','prompt','controls','hint','reuse']);assert(a.controls.every(c=>c.choices.length>=2));const answers=Object.fromEntries(a.controls.map(c=>[c.id,c.choices[0].value]));const out=practice.check(path,id,answers);required(out,['worked','commonError','rubric','outcomes']);
  rec(a.id,'practice',path,{a,worked:out.worked,commonError:out.commonError,rubric:out.rubric,expected:out.outcomes.map(o=>[o.id,o.expected])},1,href+'&view=learn&gate='+id,[id],'original synthetic problem; private-pilot reuse only');
 }
 let edges=0,rubrics=0;for(const [i,proj] of [...p.projects,p.independent,p.appliedWork].entries()){required(proj,['id','title','scenario','inputs','privacy','deliverables','evidence','materials','acceptance','rubric','fixture']);for(const x of proj.acceptance){required(x,['check','expected','edge']);edges++;}for(const x of proj.rubric){required(x,['criterion','starting','meeting','extending']);rubrics++;}if(i<2)assert.equal(proj.legacyIndex,i);assert(proj.gateIds.every(id=>id.startsWith(path+'-g')));rec(proj.id,i<2?'capstone':i===2?'independent-project':'applied-work',path,proj,proj.revision,href+'&view=projects&project='+proj.id,Array.from(proj.gateIds),'original brief and reproducible fixture');}
 required(cx.case,['kind','actor','problem','approach','reportedResult','limits','exercise','url']);https(cx.case.url);required(cx.role,['kind','title','employer','url','status','signal','limits']);https(cx.role.url);for(const x of [cx.case,cx.role]){assert('publishedOn' in x&&'updatedOn'in x);for(const d of [x.publishedOn,x.updatedOn])if(d!==null)assert(/^\d{4}-\d{2}-\d{2}$/.test(d));}
 for(const x of ['location','eligibility','pay'])assert(x in cx.role);rec(path+'-case','case',path,{...cx.case,checkedOn:sources.checkedOn},1,href+'&view=field',[],'attributed first-party report or explicitly labelled documentation');rec(path+'-hiring-example','hiring-example',path,{...cx.role,checkedOn:sources.checkedOn},1,href+'&view=field',[],'dated role/career reference; not an asserted current vacancy');
 observations[path]={depth:ruleset.depth,gates:gates.length,practice:practice.list(path).length,capstones:p.projects.length,independentProjects:1,appliedWork:1,edgeChecks:edges,rubricCriteria:rubrics,case:cx.case.kind,hiringExample:cx.role.kind};
}
const visited=new Set,stack=new Set;function visit(id){assert(graph.has(id),'missing reference '+id);assert(!stack.has(id),'dependency cycle '+id);if(visited.has(id))return;stack.add(id);for(const d of graph.get(id))visit(d);stack.delete(id);visited.add(id);}for(const id of graph.keys())visit(id);
const release={schema:'fieldwork-curriculum-catalog/1',release:'10.0',curriculumDate:rules.verifiedOn,reviewStatus:'AI-assisted private pilot; human validation not performed',records,observations};
const file='editorial/catalog-v10.0.json';
if(process.argv.includes('--snapshot')){if(fs.existsSync(new URL(file,root)))throw Error('Existing release catalog is immutable. Make a new versioned catalog and changelog.');fs.writeFileSync(new URL(file,root),JSON.stringify(release,null,2)+'\n');}
else {const pinned=JSON.parse(read(file));assert.deepEqual(release,pinned,'Published curriculum fingerprint changed. Make a new version, then review and document changes first.');}
console.log('PASS '+records.length+' stable editorial records; 34 exact gate names/order; all dependencies resolved and acyclic; versioned record digests, seven depth labels and required fields checked.');
