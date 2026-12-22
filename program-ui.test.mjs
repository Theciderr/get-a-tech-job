import assert from "node:assert/strict";
import fs from "fs";
import vm from "vm";
const js=fs.readFileSync(new URL("./program-ui.js",import.meta.url),"utf8");
const g1="backend-g1", g2="backend-g2";
const fixture=(gate,idx)=>({id:gate+"-m"+idx,gateId:gate,title:gate+" module "+idx,minutes:15,level:"foundation",outcome:"Explain a failure in your own words",prerequisites:["Open a terminal"],concepts:[{term:"Retry",meaning:"Attempt again"}],theory:["The state after a write is distinct from your local form draft.","Record observations separately from interpretation."],worked:{input:"One staged call",steps:["Note the observed status"],expected:"Expected 201",limit:"Toy service only"},lab:{file:"learner-labs/backend/lab.py",setup:"Extract the learner kit first.",command:"python3 learner-labs/backend/lab.py demo guided",code:"<data>",expected:"state: saved",failure:"bad input",fix:"Validate before sending."},guided:[{do:"Write one request",observe:"Review response",why:"Evidence"}],transfer:{task:"Predict the effect",input:"Synthetic input",hint:"Distinguish success and observation",check:"SOLUTION SHOULD STAY HIDDEN",why:"WHY SHOULD STAY HIDDEN"},proof:{artifact:"Mini trace",criteria:["Explain result"]},resource:{title:"Primary docs",url:"https://example.org/path",how:"Read the example"},review:"AI-authored; human review pending"});
const rows=[fixture(g1,1),fixture(g1,2),fixture(g2,1)];
const find=(path,id)=>path==="backend"?rows.find(x=>x.id===id)||null:null;
const program={
 find,
 forGate:(path,g)=>path==="backend"?rows.filter(x=>x.gateId===g):[],
 href:(path,id)=>"#/curriculum?path="+path+"&view=learn&gate="+find(path,id).gateId+"&module="+id,
 next:(path,id,d)=>rows[rows.indexOf(find(path,id))+d]||null
};
class FakeFormData{constructor(f){this.v=f.values;}get(k){return this.v[k];}}
const win={FieldProgram:program};const context={window:win,URL,FormData:FakeFormData};vm.runInNewContext(js,context);const ui=win.FieldProgramUI;
const m=rows[0], state={paths:{backend:{program:{resume:m.id,work:[{id:m.id,observation:"A saved <observation>",method:"I reran the local fixture."}]}}}};
const options={path:"backend",gate:g1,state};
assert.match(ui.view(options),/Resume saved module/);
assert.doesNotMatch(ui.view(options),/program-player/);
assert.doesNotMatch(ui.view({...options,moduleId:rows[2].id}),/program-player/);
const html=ui.view({...options,moduleId:m.id});
assert.match(html,/program-title/);assert.match(html,/data-program-jump="program-worked"/);assert.match(html,/Read the worked example/);assert.match(html,/Terminal command/);assert.match(html,/Source excerpt/);assert.match(html,/Expected observation and why/);assert.match(html,/python3 learner-labs\/backend/);assert.match(html,/&lt;data&gt;/);
assert.match(html,/data-program-kit/);assert.match(html,/A saved &lt;observation&gt;/);assert.match(html,/https:\/\/example.org\/path/);
assert.doesNotMatch(html,/SHOULD STAY HIDDEN/);
assert.match(ui.view({...options,moduleId:rows[1].id}),/gate=backend-g2&amp;module=backend-g2-m1/);

const handlers={}, signals=[], calls=[];
const uiFeedback={innerHTML:"",querySelector:()=>({focus:()=>signals.push("feedback focused")})};
const statuses={};
const wrap={dataset:{programPath:"backend"},querySelector:()=>uiFeedback};
const noteForm={matches:s=>s==="[data-program-note]",dataset:{path:"backend",id:m.id},values:{observation:"First run 201",method:"Matched the terminal trace"},setAttribute(){},removeAttribute(){}};
const predForm={matches:s=>s==="[data-program-attempt]",dataset:{id:m.id},values:{prediction:"Expected the row once"},closest:()=>wrap};
const bookmark={dataset:{path:"backend",id:m.id},hasAttribute:s=>s==="data-program-bookmark",setAttribute(){},removeAttribute(){}};
const host={contains:()=>true,addEventListener:(z,f)=>handlers[z]=f,removeEventListener:z=>delete handlers[z],querySelector:k=>statuses[k]||(statuses[k]={focus(){}})};
const dispose=ui.mount(host,{saveBookmark:x=>{calls.push(["bookmark",x.id]);return true;},saveModule:x=>{calls.push(["module",x.observation,x.method]);return true;}});
handlers.submit({target:predForm,preventDefault(){}});
assert.match(uiFeedback.innerHTML,/SOLUTION SHOULD STAY HIDDEN/);assert.deepEqual(calls,[]);
handlers.click({target:{closest:()=>bookmark}});
handlers.submit({target:noteForm,preventDefault(){}});
await Promise.resolve();await Promise.resolve();
assert.deepEqual(calls,[["bookmark",m.id],["module","First run 201","Matched the terminal trace"]]);
assert.match(statuses["[data-program-note-status]"].textContent,/Lesson completion is unchanged/);
dispose();assert.equal(Object.keys(handlers).length,0);
console.log("PASS: syllabus vs player, same-gate scope, cross-gate next link, escaped code/notes, real kit hook, solution absent until prediction, separate explicit bookmark/evidence.");
