import assert from "node:assert/strict";
import vm from "node:vm";
import fs from "node:fs";
const source=fs.readFileSync(new URL("./navigation.js",import.meta.url),"utf8");
const app=fs.readFileSync(new URL("./app.js",import.meta.url),"utf8");
const routes=[["#/atlas","atlas"],["#/learn","learn"],["#/curriculum?path=fde&view=learn","learn"],["#/curriculum?path=fde&view=projects","build"],["#/path/data/projects","build"],["#/path/ai/lab","build"],["#/practice","build"],["#/build","build"],["#/career?mode=grow","work"],["#/dashboard","work"],["#/portfolio","work"],["#/settings","settings"]];
for(const [hash,expected] of routes){
 const sandbox={window:{},location:{hash},URLSearchParams};vm.runInNewContext(source,sandbox);const n=sandbox.window.FieldNav,html=n.header("home",{pathId:"fde"});
 const primary=html.match(/<nav class="folio-primary".*?<\/nav>/)?.[0]||"";
 assert.equal((primary.match(/<a href=/g)||[]).length,4);
 assert(primary.includes("Explore paths")&&primary.includes("Practice &amp; build")&&primary.includes("My work"));
 if(expected!=="settings"){assert.match(primary,new RegExp('#/'+expected+(expected==="atlas"?'':'\\?path=fde')+'" aria-current='));assert.equal((primary.match(/aria-current=/g)||[]).length,1);}
 else{assert(!primary.includes("aria-current"));assert.match(html,/#\/settings\?path=fde" aria-current="page"/);}
 assert.equal((html.match(/id="field-menu-toggle"/g)||[]).length,1);
 assert.equal((html.match(/data-find-open/g)||[]).length,1);
}
assert.match(app,/else if\(page==="learn"\)\{const body=section\("LEARN \/ CHOOSE A PATH"/);
assert.match(app,/FieldNav\.canonicalRoute\(location/);
assert.match(app,/window\.FieldTaskHubs\?\.render\?\.\(page,\{tracks,track,state\}\)/);
assert.doesNotMatch(app,/if\(page==="learn"\)\{[^\n]+persist\(/);
console.log("PASS: four primary tasks, Tools and Find; scoped Utility links; single contextual active state; intentional fresh chooser and no persistence on Learn.");

const box={window:{},URLSearchParams};vm.runInNewContext(source,box);
const {canonicalRoute,resumeGate}=box.window.FieldNav;
const target="#/curriculum?path=data&view=learn";
let sync=0,loc={hash:"#/learn?path=data"};
assert.equal(canonicalRoute(loc,{replaceState(){throw Error("opaque iframe");}},target,()=>sync++),false);
assert.equal(loc.hash,target);assert.equal(sync,0);
loc={hash:"#/learn?path=data"};
assert.equal(canonicalRoute(loc,{replaceState(){}},target,()=>sync++),false);
assert.equal(loc.hash,target);assert.equal(sync,0);
loc={hash:"#/learn?path=data"};
assert.equal(canonicalRoute(loc,{replaceState(_s,_t,url){loc.hash=url;}},target,()=>sync++),true);
assert.equal(sync,1);
assert.equal(resumeGate([{id:"data-g1"},{id:"data-g4"}],[{gate:"data-g1",at:"2026-12-15T12:00:00Z"},{gate:"data-g4",at:"2026-12-16T12:00:00Z"},{gate:"ai-g2",at:"2026-12-17T12:00:00Z"}]),"data-g4");
assert.equal(resumeGate([{id:"data-g1"}],[]),"");
console.log("PASS: canonical route in real, thrown and virtual-history modes; latest valid saved gate only.");
