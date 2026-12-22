/* Canonical task hubs. Read-only views: no learner content is copied or changed here. */
(function(root){
"use strict";
const html=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const list=v=>Array.isArray(v)?v:[];
const own=(v,key)=>v&&typeof v==="object"&&Object.hasOwn(v,key)?v[key]:undefined;
const text=v=>typeof v==="string"&&!!v.trim();
const isStage=v=>typeof v==="string"&&/^[0-2]-[01]$/.test(v);
const u=encodeURIComponent;
const action=(href,label,kind="secondary")=>'<a class="button '+kind+'" href="'+html(href)+'">'+html(label)+'</a>';
const card=(title,body,href,label)=>'<li class="task-hub-card"><h3>'+html(title)+'</h3><p>'+html(body)+'</p>'+action(href,label)+'</li>';
const item=(title,body,href,label)=>({title,body,href,label});
const stageList=t=>list(t.levels).flatMap((l,i)=>list(l?.checkpoints).map((p,j)=>({key:i+"-"+j,title:p.title}))).filter(x=>isStage(x.key));
const gateList=t=>list(own(root.FieldCurriculumGuides,t.id)?.gates).filter(x=>typeof x.id==="string"&&x.id.startsWith(t.id+"-g")&&/^[a-z0-9-]+$/.test(x.id));
const sessionLink=t=>"#/session?path="+u(t.id);
const curriculumLink=(t,view,gate)=>"#/curriculum?path="+u(t.id)+"&view="+u(view)+(gate?"&gate="+u(gate):"");
const learnerLink=(t,key)=>"#/path/"+u(t.id)+"/learn"+(key?"?checkpoint="+u(key):"");
const practiceLink=(t,key)=>"#/practice?path="+u(t.id)+(isStage(key)?"&checkpoint="+u(key):"");
const subPath=(t,section)=>"#/path/"+u(t.id)+"/"+section;
const careerLink=(t,mode)=>"#/career?mode="+mode+"&path="+u(t.id);
const trackOk=t=>t&&typeof t.id==="string"&&/^[a-z][a-z0-9-]*$/.test(t.id)&&text(t.name);

function pickTrack(ctx){
 const tracks=list(ctx?.tracks).filter(trackOk), explicit=typeof ctx?.track==="string"?ctx.track:ctx?.track?.id;
 return tracks.find(t=>t.id===explicit)||tracks.find(t=>t.id===ctx?.state?.last)||tracks[0]||null;
}
function buildNext(t,state){
 const q=root.FieldPractice?.queue?.([t],state,{pathId:t.id});
 const due=q?.due?.[0]?.item, fresh=q?.new?.[0]?.item, upcoming=q?.upcoming?.[0]?.item;
 if(due&&isStage(due.checkpoint))return item(due.title,"Make another prediction before reading the explanation.",practiceLink(t,due.checkpoint),"Try the due problem");
 if(fresh&&isStage(fresh.checkpoint))return item(fresh.title,"Make a prediction, check the worked result, then compare your reasoning.",practiceLink(t,fresh.checkpoint),"Try a practice problem");
 if(upcoming&&isStage(upcoming.checkpoint))return item(upcoming.title,"Try it again for extra practice. An early attempt won’t move your scheduled review.",practiceLink(t,upcoming.checkpoint),"Repeat a practice problem");
 return item("Test one engineering decision","Choose a short problem and check your reasoning against a worked explanation.",practiceLink(t),"Open practice problems");
}
function observedGate(t,b){
 const gates=gateList(t);
 const notes=list(b.gateNotes).filter(n=>n&&text(n.observation)&&text(n.method)&&gates.some(g=>g.id===n.gate));
 const note=notes.slice().sort((a,b)=>(typeof b.at==="string"?b.at:"").localeCompare(typeof a.at==="string"?a.at:""))[0];
 const gate=note&&gates.find(s=>s.id===note.gate);
 return gate?item(gate.title,"Reopen the gate attached to your most recent private observation. A note is not a completed checkpoint.",curriculumLink(t,"learn",gate.id),"Reopen noted gate"):null;
}
function resume(t,state){
 const b=own(state.paths,t.id)||{}, stages=stageList(t);
 const local={...state,paths:{[t.id]:b},last:t.id};
 const r=root.FieldHomeState?.resolve?.([t],local);
 if(r?.pathId===t.id&&r.reason==="active-session"){
  return item("Resume your practice session","This path has an open session. Return to the step you were working on.",sessionLink(t),"Resume session");
 }
 const plan=state.paths?.[t.id]?.program,stop=plan?.focusTask,paused=stop&&root.FieldProgramPlan?.activities(t.id).find(x=>x.key===stop.id);
 if(paused)return item(paused.title,"Continue the study activity you paused; the stopping note stays private.",root.FieldProgram.planHref(t.id,paused.key),"Resume study activity");
 if(plan?.landing==="plan"&&root.FieldProgramPlan){const n=root.FieldProgramPlan.next(t.id,state);return item(n?.title||"Your study plan","Continue your study sequence; a stored observation is not a grade.",root.FieldProgram.planHref(t.id),"Open study plan");}
 const module=root.FieldProgram?.resume(state,t.id);if(module)return item(module.title,"Reopen your saved study module. Evidence and portfolio exports stay separate.",root.FieldProgram.href(t.id,module.id),"Resume study module");
 const gate=observedGate(t,b);if(gate)return gate;
 const draft=stages.find(x=>own(b.checks,x.key)!==true&&(text(own(b.notes,x.key))||text(own(b.proofs,x.key))));
 if(draft)return item(draft.title,"An unfinished lesson has a private working note or proof draft on this path.",learnerLink(t,draft.key),"Reopen unfinished lesson");
 if(["project","portfolio-evidence","application","interview","rehearsal","session-history"].includes(r?.reason)){
  const saved=root.FieldReturning?.slot?.({tracks:[t],state:local},r);
  const routes=new Set([subPath(t,"projects"),subPath(t,"career"),subPath(t,"review"),sessionLink(t)]);
  if(saved&&routes.has(saved.href)){
   return item(saved.title,saved.body,saved.href,saved.label);
  }
 }
 if(["0","1"].includes(b.project)||(b.project==="custom"&&text(b.custom)))return item("Return to your project","Your chosen brief is still saved on this path.",subPath(t,"projects"),"Open project studio");
 if(list(b.applications).some(a=>text(a?.role)&&text(a?.company)))return item("Return to your applications","Open your private tracker to check the next action you recorded.",subPath(t,"career")+"?focus=applications","Open application tracker");
 if(r?.pathId===t.id&&r.reason==="interview")return item("Return to your interview notes","Review the private answer you saved for this path.",subPath(t,"career")+"?focus=interview","Open interview notes");
 if(r?.pathId===t.id&&r.reason==="rehearsal")return item("Return to your review draft","Continue your private evidence review without changing your portfolio.",subPath(t,"review"),"Open review bench");
 if(r?.pathId===t.id&&r.reason==="session-history")return item("Review your logged practice","Your completed practice note is in your session log.",sessionLink(t),"Open session log");
 if(r?.pathId===t.id&&r.reason==="portfolio-evidence")return item("Review your saved evidence","Inspect the private portfolio before deciding what to export.", "#/portfolio","Open private portfolio");
 if(stages.some(x=>own(b.checks,x.key)===true)){
  const next=stages.find(x=>own(b.checks,x.key)!==true);
  if(next)return item(next.title,"Continue from the next unfinished checkpoint in your lesson notebook.",learnerLink(t,next.key),"Continue learning");
 }
 const first=gateList(t)[0];
 return item("Start a first piece of work","Open a lesson on this path. Try the exercise, then save an observation if you have something concrete to record.",first?curriculumLink(t,"learn",first.id):learnerLink(t),"Open first lesson");
}
function header(title,subtitle,t){
 return '<header class="task-hub-header"><p class="eyebrow">FIELDWORK / '+html(t?.short||t?.name||"LEARNING")+'</p>'+
 '<h1 id="task-hub-title" tabindex="-1">'+html(title)+'</h1><p>'+html(subtitle)+'</p></header>';
}
function lead(label,x){
 return '<section class="task-hub-lead"><p class="eyebrow">'+html(label)+'</p><h2>'+html(x.title)+'</h2><p>'+html(x.body)+'</p>'+
 action(x.href,x.label,"primary")+'</section>';
}
function build(t,state){
 const path=u(t.id);
 return header("Practice & build","Try a small engineering problem, run a model in the browser, or turn a brief into something you can show.",t)+
 lead("ONE SMALL STEP",buildNext(t,state))+
 '<section class="task-hub-group"><h2>Practice in a different way</h2><ul class="task-hub-grid">'+
 card("Browser lab","Change one input in a synthetic simulation and compare what happens.","#/path/"+path+"/lab","Open browser lab")+
 card("Project briefs","Choose a build with a fixture, acceptance checks, and evidence to keep.",curriculumLink(t,"projects"),"Browse project briefs")+
 card("Interview rehearsal","Use the prompts and private notes to explain an engineering decision.","#/path/"+path+"/career?focus=interview","Rehearse an interview")+'</ul></section>';
}
function work(t,state){
 const next=resume(t,state), rows=[
  ["Private portfolio","Review evidence from all paths and choose what to export. Nothing is published.","#/portfolio","Open private portfolio"],
  ["Application tracker","Track real roles you find yourself. This doesn’t send an application.",subPath(t,"career")+"?focus=applications","Open application tracker"],
  ["Practice session","Keep one private observation from a focused work session on this path.",sessionLink(t),"Open practice sessions"]
 ].filter(([, ,href])=>href!==next.href&&(next.href!==subPath(t,"career")||!href.startsWith(subPath(t,"career")+"?")));
 return header("My work","Pick up where you left off. Your practice notes, applications, and shareable evidence stay separate.",t)+
 lead("YOUR NEXT ACTION",next)+
 '<section class="task-hub-group"><h2>Keep working</h2><ul class="task-hub-grid">'+rows.map(v=>card(...v)).join("")+'</ul></section>'+
 '<section class="task-hub-foot"><div><h2>Career direction</h2><p>Choose the stage that fits you. These are plans, not live job listings.</p><div class="actions">'+action(careerLink(t,"first"),"Plan for a first role")+action(careerLink(t,"grow"),"Grow while working")+'</div></div>'+
 '<div><h2>Study tools</h2><p>Make a weekly plan, find readings, or manage storage and sync.</p><div class="task-hub-links"><a href="'+(root.FieldProgram?.planHref(t.id)||'#/plan')+'">Weekly study plan</a><a href="#/resources">Reading room</a><a href="#/settings">Data &amp; sync</a></div></div></section>';
}
function render(kind,ctx={}){
 if(kind!=="build"&&kind!=="work")return "";
 const t=pickTrack(ctx), state=ctx?.state&&typeof ctx.state==="object"?ctx.state:{};
 const inner=t?(kind==="build"?build(t,state):work(t,state)):
  header(kind==="build"?"Practice & build":"My work","Choose an engineering path to continue.")+action("#/atlas","Explore paths","primary");
 return '<section class="task-hub" aria-labelledby="task-hub-title">'+inner+"</section>";
}
root.FieldTaskHubs=Object.freeze({render});
})(typeof window==="object"?window:globalThis);
