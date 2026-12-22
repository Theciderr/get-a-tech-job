import {readFileSync} from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
const window={};
const ctx=vm.createContext({window});
const src=name=>readFileSync(new URL(name,import.meta.url),"utf8");
for(const f of ["data.js","curriculum-guides.js","home-state.js","home-return.js","task-hubs.js"]){
 vm.runInContext(src(f),ctx,{filename:f});
}
const {render}=window.FieldTaskHubs, tracks=window.TRACKS, track=id=>tracks.find(t=>t.id===id);
const input=(id,state={})=>({tracks,track:track(id),state});
function freeze(x){
 if(x&&typeof x==="object"&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(freeze);}
 return x;
}
const href=(out,route)=>assert.ok(out.includes('href="'+route.replaceAll("&","&amp;")+'"'),route);
const primary=out=>[...out.matchAll(/class="button primary"/g)].length;
test("build guides every active path to actual practice, lab, project briefs, and interview rehearsal",()=>{
 window.FieldPractice={queue:paths=>({
  due:[],new:[{item:{title:"Sample case for "+paths[0].short,checkpoint:"0-0"}}],upcoming:[]
 })};
 for(const t of tracks){
  const out=render("build",input(t.id,{last:"backend"}));
  assert.equal(primary(out),1,t.id);
  assert.match(out,/<h1 id="task-hub-title" tabindex="-1">Practice &amp; build<\/h1>/);
  href(out,"#/practice?path="+t.id+"&checkpoint=0-0");
  href(out,"#/path/"+t.id+"/lab");
  href(out,"#/curriculum?path="+t.id+"&view=projects");
  href(out,"#/path/"+t.id+"/career?focus=interview");
  assert.match(out,/Try a practice problem/);
 }
 window.FieldPractice={queue:()=>({due:[{item:{title:"Due case",checkpoint:"1-1"}}],new:[{item:{title:"Unused",checkpoint:"0-0"}}],upcoming:[]})};
 let out=render("build",input("fde"));
 assert.match(out,/Try the due problem/);href(out,"#/practice?path=fde&checkpoint=1-1");
 window.FieldPractice={queue:()=>({due:[],new:[],upcoming:[{item:{title:"Upcoming",checkpoint:"0-1"}}]})};
 out=render("build",input("ai"));
 assert.match(out,/early attempt won’t move your scheduled review/);href(out,"#/practice?path=ai&checkpoint=0-1");
});
test("work resumes only records on the explicit active path, without exposing note or application text",()=>{
 const fresh=freeze({last:"fde",paths:{fde:{gateNotes:[{gate:"fde-g3",observation:"PRIVATE TEXT",method:"private",at:"2026-12-22T09:00:00.000Z"}]}},
  prefs:{bookmarks:["fde"]},settings:{planner:{path:"fde",goal:"portfolio",minutes:15,days:2,planning:true}}});
 const empty=render("work",input("ai",fresh));
 assert.equal(primary(empty),1);
 assert.match(empty,/Start a first piece of work/);
 assert.doesNotMatch(empty,/path=fde|PRIVATE TEXT|Reopen noted gate/);
 href(empty,"#/curriculum?path=ai&view=learn&gate=ai-g1");
 href(empty,"#/path/ai/career?focus=applications");
 href(empty,"#/session?path=ai");href(empty,"#/portfolio");
 href(empty,"#/career?mode=first&path=ai");href(empty,"#/career?mode=grow&path=ai");
 assert.match(empty,/Study tools/);assert.doesNotMatch(empty,/Tools elsewhere|original workbench/);href(empty,"#/plan");
 const notes=freeze({paths:{fde:{gateNotes:[
   {gate:"fde-g3",observation:"DON'T DISPLAY THIS",method:"private",at:"2026-12-22T09:00:00.000Z"},
   {gate:"fde-g1",observation:"OLDER SECRET",method:"secret",at:"2026-12-20T09:00:00.000Z"},
   {gate:"security-g1",observation:"WRONG PATH",method:"private",at:"2026-12-23T09:00:00.000Z"}
 ]}}});
 const actual=render("work",input("fde",notes));
 href(actual,"#/curriculum?path=fde&view=learn&gate=fde-g3");
 assert.match(actual,/Reopen noted gate/);assert.doesNotMatch(actual,/PRIVATE TEXT|DON'T DISPLAY THIS|OLDER SECRET|WRONG PATH/);
});
test("resume uses genuine unfinished legacy work, skips bookmarks, and deduplicates an open session CTA",()=>{
 const b={checks:{"0-0":true},notes:{"0-0":"done","0-1":"keep this private"},project:""};
 let work=render("work",input("backend",freeze({last:"backend",paths:{backend:b}})));
 href(work,"#/path/backend/learn?checkpoint=0-1");
 assert.match(work,/Reopen unfinished lesson/);assert.doesNotMatch(work,/keep this private/);
 const withSession=freeze({paths:{backend:{...b,sessions:{active:{checkpoint:"1-0",started:"2026-12-22T09:00:00.000Z",budget:15}}}}});
 work=render("work",input("backend",withSession));
 assert.match(work,/Resume your practice session/);
 assert.equal((work.match(/href="#\/session\?path=backend"/g)||[]).length,1);
 assert.equal(primary(work),1);
 const bookmarked=render("work",input("backend",freeze({last:"backend",prefs:{bookmarks:["backend"]}})));
 assert.match(bookmarked,/Start a first piece of work/);
 assert.doesNotMatch(bookmarked,/Resume|Reopen/);
 const stop=render("work",input("backend",freeze({paths:{backend:{applications:[{role:"Hidden applicant role",company:"Private employer"}]}}})));
 assert.doesNotMatch(stop,/Hidden applicant role|Private employer/);
 assert.equal(primary(stop),1);
});
test("invalid path and kind are bounded, and CSS has mobile stacking and visible 44px controls",()=>{
 assert.equal(render("unknown",{tracks}),"");
 const invalid=render("work",{track:{id:'"><svg>',name:"fake"},tracks:[]});
 assert.doesNotMatch(invalid,/fake|<svg>/);href(invalid,"#/atlas");
 assert.match(src("task-hubs.css"),/min-height:44px/);
 assert.match(src("task-hubs.css"),/max-width:510px.*grid-template-columns:minmax\(0,1fr\)/);
 assert.match(src("task-hubs.css"),/focus-visible/);
});
