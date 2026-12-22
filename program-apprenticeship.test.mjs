import assert from "node:assert/strict";
import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
globalThis.window={};require("./curriculum-projects.js");require("./program-apprenticeship.js");
const {FieldApprenticeship:A,FieldCurriculumProjects:P}=window;
const stages=["scope","build","test","revise","handoff"].map(s=>"apprentice-"+s);
assert.deepEqual(Object.keys(A).sort(),Object.keys(P).sort());
const titles=new Set(),allSteps=new Set();
for(const [path,rows] of Object.entries(A)){
 assert.equal(rows.length,5);assert.deepEqual(rows.map(x=>x.key),stages);
 const sum=rows.reduce((n,r)=>n+r.minutes,0);assert(sum>=540&&sum<=900);
 for(const r of rows){
  assert.equal(r.kind,"project");assert(Number.isInteger(r.minutes)&&r.minutes>=75&&r.minutes<=240);
  assert(r.title.length>12&&r.body.length>50&&r.artifact.length>45);
  assert(!titles.has(r.title));titles.add(r.title);
  assert(r.steps.length>=3);for(const s of r.steps){assert(s.length>55&&!allSteps.has(s));allSteps.add(s);}
  const u=new URL(r.href.replace("#/","https://app.example/"));
  assert.equal(u.pathname,"/curriculum");assert.equal(u.searchParams.get("view"),"projects");assert.equal(u.searchParams.get("path"),path);
  assert.equal(u.searchParams.get("project"),P[path].projects[1].id);
  assert.notEqual(u.searchParams.get("project"),P[path].projects[0].id);
 }
}
assert.equal(titles.size,35);assert.equal(allSteps.size,105);
console.log("PASS: seven exact independent second-brief routes, 35 unique progressive tasks and 105 original actions, bounded realistic planning estimates.");
