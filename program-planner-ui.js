/* V11 programme plan: honest time blocks and private observations, not a completion tracker. */
(function(root){
"use strict";
const e=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=x=>Array.isArray(x)?x:[];
const hours=[15,30,60,90], daysPerWeek=[2,3,5,6];
const labels={foundation:"Foundation",module:"Study module",study:"Learn + implement",reading:"Optional reading",project:"Project",interview:"Interview practice",application:"Application practice",extension:"Later growth"};
function href(path,task=""){return "#/plan?view=program&path="+encodeURIComponent(path)+(task?"&task="+encodeURIComponent(task):"");}
const safeHash=x=>typeof x==="string"&&/^#\/[A-Za-z0-9][^\s]*$/.test(x)?x:"";
const link=(url,title,kind="secondary")=>'<a class="button '+kind+'" href="'+e(url)+'">'+e(title)+'</a>';
const bullets=xs=>arr(xs).length?"<ul>"+xs.map(x=>'<li>'+e(x)+'</li>').join("")+"</ul>":"";
const para=x=>x?'<p>'+e(x)+'</p>':"";
const fold=(title,body,open=false)=>'<details class="program-plan-fold"'+(open?" open":"")+'><summary>'+e(title)+'</summary>'+body+'</details>';
const dateText=x=>{
 if(!x)return"";
 const d=new Date(x);
 return Number.isNaN(+d)?"":new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(d);
};
function read(ctx){
 const tracks=arr(ctx.tracks), from=typeof ctx.path==="string"?ctx.path:ctx.path?.id, state=ctx.state||{};
 const path=tracks.find(t=>t.id===from)||tracks.find(t=>t.id===state.last)||tracks[0];
 if(!path)return null;
 const pid=path.id, program=state.paths?.[pid]?.program||{}, p=root.FieldProgramPlan, activities=arr(p?.activities(pid));
 const minutes=hours.includes(program.minutes)?program.minutes:60, days=daysPerWeek.includes(program.days)?program.days:5;
 const depth=program.depth==="initial"?"initial":"full";
 const task=activities.find(x=>x.key===ctx.taskId)||null;
 return {tracks,path,pid,state,program,pace:{minutes,days,depth},task,activities,planner:p,secure:!!p};
}
function isModule(a){return (a?.kind==="module"||a?.kind==="extension")&&safeHash(a.href)&&/[?&]module=/.test(a.href);}
function actionHref(path,a){
 if(!a)return href(path);
 if(isModule(a))return safeHash(a.href);
 return href(path,a.key);
}
function optionalReference(r){
 try{const u=new URL(r?.url);if(u.protocol!=="https:"||u.username||u.password)return"";
 return '<p><a href="'+e(u.href)+'" target="_blank" rel="noopener noreferrer">'+e(r.title||"Read the primary source")+' ↗</a>. Opening a source does not record progress.</p>';
 }catch(_){return"";}
}
function pick(name,label,value,options,unit){
 return '<div><label for="program-pace-'+name+'">'+e(label)+'</label><select id="program-pace-'+name+'" name="'+name+'">'+options.map(x=>'<option value="'+x+'"'+(x===value?" selected":"")+'>'+x+' '+unit+'</option>').join("")+'</select></div>';
}
function durationRange(x){
 const range=x?.range??x?.durationRange;
 if(Array.isArray(range)&&range.length===2&&range.every(v=>Number.isFinite(v)))return "Expect roughly "+range[0]+"–"+range[1]+" minutes.";
 if(range&&Number.isFinite(range.min)&&Number.isFinite(range.max)&&range.min<=range.max)return "Expect roughly "+range.min+"–"+range.max+" minutes.";
 return typeof range==="string"?range:"";
}
function supportLinks(list){
 return arr(list).map(optionalReference).filter(Boolean).join("");
}
function stoppingPoint(m,t){
 const focus=m.program.focusTask, isPaused=focus?.id===t.key;
 return '<details class="program-plan-fold program-plan-stop"'+(isPaused?" open":"")+'><summary>Save where I stopped</summary>'+
 (isPaused?'<p><strong>Saved stopping point for this activity.</strong></p>':"")+
 '<p>Keep this activity as your next task without recording an observation or moving on.</p>'+
 '<form data-program-pause data-path="'+e(m.pid)+'" data-id="'+e(t.key)+'"><label for="program-stop-detail">What should you do when you return? (optional)</label><textarea id="program-stop-detail" name="detail" maxlength="350" rows="2">'+e(isPaused?focus.detail:"")+'</textarea><button type="submit" class="button secondary">Save stopping point</button></form>'+
 (isPaused?clearPause(m.pid):"")+'</details>';
}
function clearPause(path){return '<button type="button" class="button ghost" data-program-clear-pause data-path="'+e(path)+'">Return to recommended sequence</button>';}
function taskView(m){
 const t=m.task;
 if(!t)return "";
 const other=safeHash(t.href), isStudy=t.kind==="study", mod=isModule(t), foundation=/^fnd-[0-9]{2}$/.test(t.key), range=durationRange(t);
 const firstRun=t.key==="primer-files"?root.FieldBasics?.view()||"":"";
 const cursor=m.activities.findIndex(x=>x.key===t.key), next=m.activities.slice(cursor+1).find(x=>!x.separate&&x.kind!=="extension");
 return '<article class="program-plan-task"><header><p class="eyebrow">'+e(foundation?"Start here / foundations":labels[t.kind]||"Plan activity")+' · ABOUT '+e(t.minutes)+' MIN</p><h2 id="program-task-title" tabindex="-1">'+e(t.title)+'</h2>'+para(t.body)+'</header>'+
 firstRun+
 (t.key==="primer-terminal"||["build-prototype","build-handoff","career-story","career-fit"].includes(t.key)||isStudy?'<div class="program-plan-kit"><button type="button" class="button secondary" data-program-kit>Download the learner kit (.zip)</button>'+(isStudy?'<p class="program-plan-quiet">For local setup, open <code>learner-labs/START-HERE.md</code> in the extracted kit. If you’re not ready to install tools, make a prediction on paper, but do not report a local run.</p>':"")+'</div>':"")+
 (isStudy?'<p class="program-plan-quiet">Suggested: '+e(t.readMinutes)+' min reading · '+e(t.buildMinutes)+' min implementing and verifying. '+e(range||"Your actual time may differ.")+'</p>'+
  '<aside class="program-plan-artifact"><h3>What to read</h3>'+optionalReference(t.source)+bullets(t.sections)+(arr(t.support).length?'<h4>Companion reading or practice</h4>'+supportLinks(t.support):'')+'</aside>':"")+
 (arr(t.steps).length?'<h3>Try these steps</h3><ol>'+t.steps.map((x,i)=>'<li>'+e(firstRun&&i===0?"In the browser exercise above, predict the result for 2 and 3 kits before running each input.":x)+'</li>').join("")+'</ol>':"")+
 (t.artifact?'<aside class="program-plan-artifact"><h3>What to keep</h3>'+para(t.artifact)+'</aside>':"")+
 (!isStudy?optionalReference(t.source):"")+
 (other&&!firstRun&&other!==href(m.pid,t.key)?'<p>'+link(other,isStudy?"Open related Fieldwork module":mod?"Open the study module":t.kind==="project"?"Open the project brief":"Open the companion exercise")+'</p>':"")+
 (isStudy&&t.entryProof?fold("Already know this? Demonstrate it",'<p>'+e(t.entryProof)+'</p><p>Do the demonstration and record what you actually observe below. Opening this tip doesn’t record progress.</p>'):"")+
 stoppingPoint(m,t)+
 (mod?'<p class="program-plan-quiet">Save the module observation in its player, so the work stays with the right lesson.</p>':
 '<form data-program-plan-note data-path="'+e(m.pid)+'" data-id="'+e(t.key)+'"><h3>Record what you actually did</h3><p class="program-plan-quiet">A private observation, not a grade. It won’t publish to your portfolio.</p><label for="program-plan-observation">What did you observe?</label><textarea required maxlength="800" id="program-plan-observation" name="observation"></textarea><label for="program-plan-method">How did you verify it?</label><textarea required maxlength="450" id="program-plan-method" name="method"></textarea>'+(isStudy?'<label for="program-plan-basis">How did you do this work?</label><select id="program-plan-basis" name="basis"><option value="current">I did the study activity</option><option value="prior">I demonstrated prior knowledge</option></select>':'')+'<label for="program-plan-attempt">What should the plan recommend next?</label><select id="program-plan-attempt" name="attempt"><option value="revisit">Still working; keep this as my next task</option><option value="continue">I checked this activity; move on</option></select><p class="program-plan-quiet">Choose to move on only after you verified the activity’s result or demonstrated the prior-knowledge checkpoint.</p><button class="button primary" type="submit">Save private observation</button></form>')+
 '<p tabindex="-1" role="status" class="program-plan-status" data-program-task-status></p>'+
 '<nav class="actions" aria-label="Next study action">'+link(href(m.pid),"Back to my study plan","ghost")+(next?link(actionHref(m.pid,next),(firstRun?"Next foundation: ":"Browse next: ")+next.title,firstRun?"secondary":"ghost"):"")+'</nav></article>';
}
function allocation(b){
 const n=Number(b.minutes),start=Number(b.offset),end=Number(b.end),all=Number(b.total);
 if(Number.isInteger(start)&&Number.isInteger(end)&&Number.isInteger(all)&&start>=0&&end>start&&all>=end&&all>n){
  return (start?"Continue":"Start")+" · min "+(start+1)+"–"+end+" of "+all;
 }
 return b.minutes+" min";
}
function weeksView(m){
 const weeks=arr(m.planner?.weeks(m.pid,m.pace.minutes,m.pace.days,m.pace.depth));
 if(!weeks.length)return "";
 const by=new Map(m.activities.map(a=>[a.key,a]));
 const renderWeeks=(shown,initial)=>shown.map((w,i)=>fold("Week "+w.number+" · "+w.minutes+" min planned",'<ol class="program-plan-days">'+arr(w.days).map(d=>'<li><h3>Session '+e(d.number)+'</h3><p class="program-plan-quiet">'+e(d.minutes)+' min allocated</p><ul>'+arr(d.blocks).map(b=>{const a=by.get(b.key);return '<li><a href="'+e(a?actionHref(m.pid,a):safeHash(b.href)||href(m.pid))+'">'+e(b.title)+'</a><span>'+e((/^fnd-[0-9]{2}$/.test(b.key)?"Foundation · ":"")+allocation(b))+(m.planner?.isLogged(m.pid,m.state,b.key)?" · observation saved":"")+'</span></li>';}).join("")+'</ul></li>').join("")+'</ol>',initial&&i===0)).join("");
 return '<section class="program-plan-schedule"><p class="eyebrow">SUGGESTED SCHEDULE</p><h2>See how the work fits</h2>'+(m.activities.some(x=>/^fnd-[0-9]{2}$/.test(x.key))?'<p><strong>Start here: foundations.</strong> Then continue to your role’s technical study, guided projects and independent build.</p>':"")+
 '<p>This is a suggested allocation, not a calendar or a promise to finish. At a stopping point, record what worked, a command or test to reproduce it, and the next step. Carry unfinished work into the next block.</p>'+
 renderWeeks(weeks.slice(0,2),true)+(weeks.length>2?fold("See remaining "+(weeks.length-2)+" weeks",renderWeeks(weeks.slice(2),false)):"")+'</section>';
}
function logView(m){
 const indexed=new Map(m.activities.map(x=>[x.key,x])), list=[];
 for(const bucket of ["work","planNotes"])for(const r of arr(m.program[bucket]))if(r&&r.id&&r.at)list.push({...r,bucket});
 list.sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 return '<section class="program-plan-log" aria-labelledby="program-plan-log-title"><h2 id="program-plan-log-title" tabindex="-1">My study log</h2><p>These notes are private. A full backup keeps them; a portfolio export is separate.</p>'+
 '<p class="program-plan-links"><a href="#/settings">Data &amp; backup</a> <a href="#/portfolio">Portfolio</a></p>'+
 (list.length?'<ol>'+list.map(r=>'<li><h3>'+e(indexed.get(r.id)?.title||r.id)+'</h3><p class="program-plan-quiet">'+e(dateText(r.at)||"Saved observation")+(r.basis==="prior"?" · Prior-knowledge demonstration":"")+(r.attempt==="revisit"?" · Still working":r.attempt==="continue"?" · Chose to move on":"")+'</p><p>'+e(r.observation)+'</p><p><strong>Verification:</strong> '+e(r.method)+'</p><button type="button" class="button ghost" data-program-remove data-path="'+e(m.pid)+'" data-bucket="'+e(r.bucket)+'" data-id="'+e(r.id)+'" data-at="'+e(r.at)+'">Remove this observation</button></li>').join("")+'</ol>':'<p>No observations saved on this path yet.</p>')+
 '<p role="status" tabindex="-1" data-program-log-status class="program-plan-status"></p></section>';
}
function studyScope(m){
 const sprints=m.activities.filter(x=>/^flu-\d{2}$/.test(x.key));
 if(!sprints.length)return "";
 return '<section class="program-plan-scope"><h2>Extended practice sprints</h2><p>Shorter scope makes these optional. Sustained practice schedules them across multiple sessions so you can repeat the work on different inputs and compare results.</p>'+
 fold("Browse "+sprints.length+" extended sprints",'<ul>'+sprints.map(x=>'<li><a href="'+e(href(m.pid,x.key))+'">'+e(x.title)+'</a> · About '+e(x.minutes)+' min'+para(x.artifact)+'</li>').join("")+'</ul>')+'</section>';
}
function weekLog(program){
 const start=new Date(), end=new Date();
 start.setHours(0,0,0,0);start.setDate(start.getDate()-((start.getDay()+6)%7));
 end.setTime(+start);end.setDate(end.getDate()+7);
 return new Set([...arr(program.work),...arr(program.planNotes)].filter(r=>{
  const at=Date.parse(r?.at);
  return r?.id&&Number.isFinite(at)&&at>=+start&&at<+end&&at<=Date.now();
 }).map(r=>r.id)).size;
}
function planView(m){
 const active=m.planner?.next(m.pid,m.state), a=typeof active==="string"?m.activities.find(x=>x.key===active):active;
 const stopped=m.program.focusTask?.id===a?.key&&a?m.program.focusTask:null;
 const r=m.planner?.readiness(m.pid,m.state)||{}, entry=m.planner?.career(m.pid)||{};
 const later=m.activities.filter(x=>x.separate||x.kind==="extension");
 const weekly=weekLog(m.program);
 const first=m.activities.find(x=>x.key==="primer-files")||m.activities.find(x=>x.kind==="foundation"||/^fnd-/.test(x.key));
 const milestone=first&&!m.planner?.isLogged(m.pid,m.state,first.key)?'<div class="program-plan-first-milestone"><strong>First milestone to aim for</strong>'+para(first.key==="primer-files"?"Predict how two different inputs will behave, run both in the browser exercise, then compare what happened.":first.artifact||first.title)+'</div>':"";
 const observed=new Set([...arr(m.program.work),...arr(m.program.planNotes)].map(x=>x.id)).size;
 return '<div class="program-plan-dashboard"><section class="program-plan-next"><p class="eyebrow">TODAY’S NEXT ACTION</p>'+
 (a?'<h2>'+e(a.title)+'</h2>'+para(a.body)+(stopped?'<p class="program-plan-carry"><strong>Saved stopping point</strong>'+(stopped.detail?'<br>'+e(stopped.detail):"")+'</p>':"")+'<p class="program-plan-quiet">'+e(labels[a.kind]||"Activity")+' · About '+e(a.minutes)+' min. You can choose a different activity.</p>'+link(actionHref(m.pid,a),isModule(a)?"Open study module":a.kind==="study"?"Open learning assignment":a.kind==="foundation"?"Open beginner exercise":"Open instructions","primary")+(stopped?clearPause(m.pid):""):
 '<h2>Choose what to practise next</h2><p>You don’t have to fill another time block. Revisit a useful topic or build a project you can show.</p>'+link("#/build?path="+encodeURIComponent(m.pid),"Practice & build","primary"))+'<p tabindex="-1" role="status" class="program-plan-status" data-program-next-status></p>'+milestone+'</section>'+
 '<section class="program-plan-pace"><h2>Time you can set aside</h2><p>Change the weekly plan without changing any notes you’ve saved.</p><form data-program-pace data-path="'+e(m.pid)+'">'+
 pick("minutes","Time per session",m.pace.minutes,hours,"min")+pick("days","Sessions per week",m.pace.days,daysPerWeek,"days")+
 '<div class="program-plan-depth"><label for="program-pace-depth">How much of the path to schedule</label><select id="program-pace-depth" name="depth" aria-describedby="program-depth-help"><option value="full"'+(m.pace.depth==="full"?" selected":"")+'>Sustained practice program (recommended)</option><option value="initial"'+(m.pace.depth==="initial"?" selected":"")+'>Foundations + first work sample</option></select><p id="program-depth-help" class="program-plan-quiet">The shorter scope schedules the core and first sample. Sustained practice adds repeated sprints. You can browse all activities either way, and matching a real role’s requirements does not depend on finishing the plan.</p></div>'+
 '<button type="submit" class="button secondary">Save my pace and scope</button></form><p class="program-plan-status" role="status" tabindex="-1" data-program-pace-status></p></section></div>'+
 (arr(m.program.work).length||arr(m.program.planNotes).length?'<section class="program-milestone"><p class="eyebrow">PROOF YOU HAVE KEPT</p><h3>'+e(observed)+(observed===1?" activity":" activities")+' with a private observation</h3><p>These are notes you wrote about real attempts, including failed runs. They are not an assessment, a credential, or a hiring score.</p>'+(weekly?'<p><strong>'+e(weekly)+(weekly===1?" activity":" activities")+' with an observation this week</strong> (Monday to today, local time).</p>':"")+'</section>':"")+
 studyScope(m)+weeksView(m)+
 (m.activities.some(x=>x.kind==="reading")?fold("Go deeper with free courses and primary readings",'<p>Optional study. These readings are not included in the scheduled minutes. Opening a publisher link does not record progress.</p><ul>'+m.activities.filter(x=>x.kind==="reading").map(x=>'<li><a href="'+e(href(m.pid,x.key))+'">'+e(x.title)+'</a></li>').join("")+'</ul>'):"")+

 '<section class="program-plan-career"><h2>What you can take into a first-role conversation</h2>'+para(r.explanation)+
 (arr(r.evidence).length?'<ul class="program-plan-readiness">'+r.evidence.map(x=>'<li><strong>'+e(x.title)+'</strong><span>'+e(x.met?"Evidence recorded":"Not yet recorded")+'</span>'+para(x.how)+'</li>').join("")+'</ul>':"")+
 (arr(entry.entry).length?fold("First-role expectations",bullets(entry.entry)):"")+
 (m.activities.some(x=>x.key==="career-fit")?'<p>Have a tested project you can explain? '+link(href(m.pid,"career-fit"),"Compare one real internship with my work","secondary")+'</p>':"")+
 ((later.length||arr(entry.later).length||typeof entry.later==="string")?fold("Growth beyond the entry plan",bullets(Array.isArray(entry.later)?entry.later:[]) + (typeof entry.later==="string"?para(entry.later):"")+
 (later.length?'<ul>'+later.map(x=>'<li><a href="'+e(actionHref(m.pid,x))+'">'+e(x.title)+'</a></li>').join("")+'</ul>':"")):"")+'</section>'+
 fold("My study log",logView(m));
}
function view(ctx){
 const m=read(ctx);
 if(!m)return '<h1>Study plan</h1><p>Choose a path first.</p>';
 const memo=m.task?"Plan activity":"My study plan";
 return '<section class="program-plan" aria-labelledby="program-plan-title"><header class="program-plan-head"><div><p class="eyebrow">FIELDWORK / PROGRAM STUDY PLAN</p><h1 id="program-plan-title" tabindex="-1">'+memo+'</h1><p>'+e(m.path.name)+' · Choose a workable weekly pace and keep evidence you can explain.</p></div>'+
 '<div><label for="program-plan-path">Engineering path</label><select id="program-plan-path">'+m.tracks.map(t=>'<option value="'+e(t.id)+'" '+(t.id===m.pid?"selected":"")+'>'+e(t.name)+'</option>').join("")+'</select></div></header>'+
 (m.secure?(m.task?taskView(m):planView(m)):'<p>The program plan isn’t available in this copy.</p>')+'</section>';
}
function mount(host,ctx={}){
 if(!host)return ()=>{};
 let alive=true,confirm=null,locked=false;
 function paint(){host.innerHTML=view(ctx);root.FieldBasics?.mount(host);}
 paint();
 function status(s,msg){
  if(!alive)return;
  const el=host.querySelector(s);
  if(el){el.textContent=msg;el.focus?.({preventScroll:true});}
 }
 function rerender(s,msg,preserveLog=false,keep=""){
  if(!alive)return;
  const form=keep&&host.querySelector(keep);
  const pending=form?.elements?Array.from(form.elements).filter(x=>x.name).map(x=>[x.name,x.value]):[];
  paint();
  const current=keep&&host.querySelector(keep);
  for(const [name,value] of pending){const field=current?.elements?.namedItem(name);if(field)field.value=value;}
  if(preserveLog){const d=host.querySelector(".program-plan-log")?.closest("details");if(d)d.open=true;}
  status(s,msg);
 }
 async function call(fn,payload,success,fail,ok,after){
  if(locked)return;locked=true;
  try{if(typeof fn!=="function"||await fn(payload)===false)throw Error("Could not save this change.");if(alive)(after||status)(ok,success);}
  catch(err){if(alive)status(ok,err?.message||fail);}
  finally{locked=false;}
 }
 const change=ev=>{
  if(ev.target.id==="program-plan-path"&&arr(ctx.tracks).some(x=>x.id===ev.target.value))ctx.navigate?.(href(ev.target.value),"program-plan-path");
 };
 const submit=ev=>{
  const f=ev.target;
  if(!f.matches("[data-program-pace],[data-program-plan-note],[data-program-pause]"))return;
  ev.preventDefault();
  const model=read(ctx), path=f.dataset.path, fields=new FormData(f);
  if(!model||path!==model.pid)return;
  if(f.matches("[data-program-pace]")){
   const minutes=Number(fields.get("minutes")),days=Number(fields.get("days")),depth=fields.get("depth")??model.pace.depth;
   if(!hours.includes(minutes)||!daysPerWeek.includes(days)||!["initial","full"].includes(depth))return;
   call(ctx.savePace,{path,minutes,days,depth},"Pace and scope saved. Your observations are unchanged.","Could not save your pace.","[data-program-pace-status]",rerender);
  }else if(f.matches("[data-program-pause]")){
   const id=f.dataset.id,detail=String(fields.get("detail")||"").trim();
   if(model.task?.key!==id||detail.length>350)return;
   call(x=>ctx.onChange?.("pauseTask",x)??false,{path,id,detail},"Stopping point saved. This activity stays next.","Could not save your stopping point.","[data-program-task-status]",(s,m)=>rerender(s,m,false,"[data-program-plan-note]"));
  }else{
   const id=f.dataset.id, t=model.task, observation=String(fields.get("observation")||"").trim(),rawMethod=String(fields.get("method")||"").trim();
   const prior=t?.kind==="study"&&fields.get("basis")==="prior",method=rawMethod;
   if(!t||t.key!==id||!observation||!method||observation.length>800||method.length>450){
    status("[data-program-task-status]","Write a short observation and how you checked it.");return;
   }
   const attempt=fields.get("attempt")==="continue"?"continue":"revisit";
   call(ctx.savePlanNote,{path,id,observation,method,attempt,...(prior?{prior:true}:{})},attempt==="continue"?"Observation saved. Your plan will recommend the next unfinished activity.":"Observation saved. This activity stays next.","Could not save this note.","[data-program-task-status]",(s,m)=>rerender(s,m,false,"[data-program-pause]"));
  }
 };
 const click=ev=>{
  const reset=ev.target.closest?.("[data-program-clear-pause]");
  if(reset&&host.contains(reset)){
   const m=read(ctx),path=reset.dataset.path;
   if(!m||m.pid!==path||!m.program.focusTask)return;
   const target=m.task?"[data-program-task-status]":"[data-program-next-status]";
   call(x=>ctx.onChange?.("clearPause",x)??false,{path},"Following the recommended sequence. Your observations are unchanged.","Could not change the recommendation.",target,(s,message)=>rerender(s,message,false,m.task?"[data-program-plan-note]":""));return;
  }
  const b=ev.target.closest?.("[data-program-remove]");
  if(!b||locked||!host.contains(b))return;
  const model=read(ctx),x=b.dataset;
  if(!model||model.pid!==x.path||!["work","planNotes"].includes(x.bucket)||!arr(model.program[x.bucket]).some(v=>v.id===x.id&&v.at===x.at))return;
  if(confirm!==b){
   if(confirm)confirm.textContent="Remove this observation";
   confirm=b;b.textContent="Confirm removal";b.focus();
   const notice=host.querySelector("[data-program-log-status]");
   if(notice)notice.textContent="Activate Confirm removal to remove only this observation.";
   return;
  }
  confirm=null;b.textContent="Remove this observation";
  call(ctx.removeRecord,{path:x.path,bucket:x.bucket,id:x.id,at:x.at},"That observation was removed.","Could not remove this observation.","[data-program-log-status]",(s,m)=>rerender(s,m,true));
 };
 host.addEventListener("change",change);host.addEventListener("submit",submit);host.addEventListener("click",click);
 return ()=>{alive=false;host.removeEventListener("change",change);host.removeEventListener("submit",submit);host.removeEventListener("click",click);};
}
root.FieldProgramPlannerUI={view,mount,href};
})(typeof window==="object"?window:globalThis);
