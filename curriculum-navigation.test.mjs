import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
class TestFormData{constructor(form){this.form=form;}*[Symbol.iterator](){yield* Object.entries(this.form.values);}}
const window={}, ctx=vm.createContext({window,URL,FormData:TestFormData});
for(const name of ["data","home-state","curriculum-guides","curriculum-practice","curriculum-workshops","curriculum-projects","curriculum-traces","curriculum-ui"]){
 vm.runInContext(readFileSync(new URL(name+".js", import.meta.url),"utf8"),ctx,{filename:name});
}
const {FieldCurriculumUI:ui,TRACKS:tracks,FieldCurriculumGuides:guides}=window;
const state={last:"backend",paths:{}};
const render=(pathId,view,gateId,projectId,workState=state)=>ui.view({tracks,state:workState,pathId,view,gateId,projectId});
function links(html){return Array.from(html.matchAll(/href="([^"]+)"/g),m=>m[1].replaceAll("&amp;","&"));}
test("all 34 lessons have one navigational list plus same-path lab, project and career routes",()=>{
 for(const t of tracks){
  const gates=guides[t.id].gates;
  for(const [i,g] of gates.entries()){
   const html=render(t.id,"learn",g.id), href=links(html);
   assert.ok(html.includes( "Skill block "+(i+1)+" of "+gates.length),g.id);
   assert.equal((html.match(/aria-label="Ordered skill blocks in this path"/g)||[]).length,1,g.id);
   assert.equal((html.match(/aria-current="step"/g)||[]).length,1,g.id);
   assert.match(html,/aria-current="page">Lessons/);
   assert.match(html,/data-curriculum-jump="curr-workshop-title"/);
   assert.match(html,/data-curriculum-jump="curr-challenge-title"/);
   assert.ok(html.indexOf("Illustrative worked example")<html.indexOf("Guided workshop"));
   assert.ok(html.indexOf("Guided workshop")<html.indexOf("Independent check:"));
   assert.equal((html.match(/class="button primary"/g)||[]).length,1,g.id);
   assert.ok(href.includes("#/path/"+t.id+"/lab?fromGate="+g.id),g.id);
   assert.ok(href.includes(ui.hash(t.id,"projects")),g.id);
   assert.ok(href.includes("#/path/"+t.id+"/career"),g.id);
   assert.ok(href.some(r=>r.startsWith("#/path/"+t.id+"/learn?")&&r.endsWith("fromGate="+g.id)),g.id);
   assert.doesNotMatch(html,/Open original lesson workbench|Browse project briefs/);
   if(i>0)assert.ok(href.includes(ui.hash(t.id,"learn",gates[i-1].id)));
   if(i<gates.length-1)assert.ok(href.includes(ui.hash(t.id,"learn",gates[i+1].id)));
  }
  const first=render(t.id,"overview");
  assert.equal((first.match(/class="button primary"/g)||[]).length,1,t.id);
  assert.ok(links(first).includes("#/career?mode=first&path="+t.id+"&step=2"));
 }
});
test("jump, answer feedback and path change preserve one next action and do not write state",()=>{
 const listeners={}, navigation=[];
 const focus={id:"",scroll:""};
 const target=id=>({focus(){focus.id=id;},scrollIntoView(){focus.scroll=id;}});
 const submitter={role:"primary",classList:{replace:(a,b)=>{if(submitter.role===a)submitter.role=b;}}};
 const feedback={innerHTML:"",_text:"",set textContent(v){this._text=v;this.innerHTML="";},querySelector:()=>target("curriculum-result")};
 const host={innerHTML:"",addEventListener:(k,fn)=>listeners[k]=fn,removeEventListener:k=>delete listeners[k],querySelector:q=>q==="[data-curriculum-feedback]"?feedback:q.includes("button")?submitter:target(q.slice(1))};
 const unmount=ui.mount(host,{tracks,state,pathId:"backend",view:"learn",gateId:"backend-g2",navigate:(...x)=>navigation.push(x)});
 const click=id=>listeners.click({target:{closest:()=>({dataset:{curriculumJump:id}})}});
 click("curr-workshop-title");assert.equal(focus.id,"curr-workshop-title");assert.equal(focus.scroll,"curr-workshop-title");
 click("curr-challenge-title");assert.equal(focus.id,"curr-challenge-title");
 const form={matches:q=>q==="[data-curriculum-check]",dataset:{path:"backend",gate:"backend-g2"},values:{constraint:"c2",failure:"c0"},querySelector:()=>submitter};
 listeners.submit({target:form,preventDefault(){}});
 assert.match(feedback.innerHTML,/Matches the expected decision/);
 assert.ok(links(feedback.innerHTML).includes("#/path/backend/lab?fromGate=backend-g2"));
 assert.equal(submitter.role,"secondary");assert.equal(focus.id,"curriculum-result");
 listeners.change({target:{closest:()=>true}});
 assert.equal(submitter.role,"primary");assert.equal(feedback.innerHTML,"");
 listeners.change({target:{id:"curriculum-path",value:"fde",closest:()=>false}});
 assert.deepEqual(navigation,[[ui.hash("fde","learn"),"curriculum-path"]]);
 assert.deepEqual(state,{last:"backend",paths:{}});
 unmount();assert.equal(Object.keys(listeners).length,0);
});
test("project brief has a single project-workspace action with direct career continuation",()=>{
 const p=window.FieldCurriculumProjects.backend.projects[0];
 const html=render("backend","projects","",p.id), href=links(html);
 assert.equal((html.match(/class="button primary"/g)||[]).length,1);
 assert.ok(href.includes("#/path/backend/projects"));
 assert.ok(href.includes("#/path/backend/career"));
 assert.ok(href.includes(ui.hash("backend","projects")));
});


function primary(html){
 const m=html.match(/<a class="button primary" href="([^"]+)">([^<]+)<\/a>/);
 return m ? [m[1].replaceAll("&amp;","&"),m[2]] : [];
}
test("role overview recommends basics for fresh or empty work and resumes only same-role notes",()=>{
 const first=ui.hash("backend","learn","backend-g1"), basics="#/career?mode=first&path=backend&step=2";
 for(const w of [state,{last:"backend",paths:{backend:{checks:{},proofs:{},gateNotes:[]}}},{last:"ai",paths:{ai:{proofs:{"0-0":"Other-role work"}}}},{last:"backend",paths:{backend:{fits:{0:true},quiz:0}}}]){
  const page=render("backend","overview","","",w);
  assert.deepEqual(primary(page),[basics,"Start with the basics"]);
  assert.match(page,/I know the basics: start lessons/);
  assert.ok(links(page).includes(first));
 }
 const app={last:"backend",paths:{backend:{checks:{"0-0":true}}}};
 assert.deepEqual(primary(render("backend","overview","","",app)),[first,"Start the first lesson"]);
 const notes=[{gate:"backend-g1",observation:"First result",method:"One test"}, {gate:"backend-g3",observation:"Latest result",method:"Repeated test"},{gate:"ai-g3",observation:"Invalid cross-role note",method:"Attempt"}];
 const w={last:"ai",paths:{backend:{gateNotes:notes}}};
 Object.freeze(notes);Object.freeze(w.paths.backend);Object.freeze(w);
 assert.deepEqual(primary(render("backend","overview","","",w)),[ui.hash("backend","learn","backend-g3"),"Resume Review and release"]);
 assert.equal(notes[0].gate,"backend-g1");
});
