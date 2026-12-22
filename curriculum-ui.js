/* Fieldwork V10: an evidence-first curriculum, without changing any workbench records. */
(function(root){
"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=v=>Array.isArray(v)?v:v?[v]:[];
const modelViews={overview:"Role overview",learn:"Lessons",projects:"Project briefs",field:"Sources"};
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function hash(path,view="overview",id=""){
 return "#/curriculum?path="+encodeURIComponent(path)+(view!=="overview"?"&view="+encodeURIComponent(view):"")+
 (id&&view==="learn"?"&gate="+encodeURIComponent(id):id&&view==="projects"?"&project="+encodeURIComponent(id):"");
}
const work=(t,tab="learn",key="")=>"#/path/"+encodeURIComponent(t.id)+"/"+tab+(tab==="learn"&&/^[0-2]-[0-1]$/.test(key)?"?checkpoint="+key:"");
const lab=(path,gate="")=>"#/path/"+encodeURIComponent(path)+"/lab"+(gate?"?fromGate="+encodeURIComponent(gate):"");
const fromGate=(href,gate)=>href+(href.includes("?")?"&":"?")+"fromGate="+encodeURIComponent(gate);
const jump=(target,title)=>'<button type="button" class="button ghost curr-jump" data-curriculum-jump="'+esc(target)+'">'+esc(title)+'</button>';
const action=(href,title,kind="secondary")=>'<a class="button '+kind+'" href="'+esc(href)+'">'+esc(title)+'</a>';
const list=(vals,tag="ul")=>arr(vals).length?'<'+tag+'>'+arr(vals).map(x=>'<li>'+esc(x)+'</li>').join("")+'</'+tag+'>':"";
const paras=v=>arr(v).map(x=>'<p>'+esc(x)+'</p>').join("");
const labeled=(label,x)=>!x?"":'<div><dt>'+esc(label)+'</dt><dd>'+arr(x).map(esc).join("<br>")+'</dd></div>';
const detail=(label,body)=>body?'<details class="curr-detail"><summary>'+esc(label)+'</summary>'+body+'</details>':"";
function external(rec,label){
 if(!rec?.url)return "";
 try{const url=new URL(rec.url);if(url.protocol!=="https:"||url.username||url.password)return "";
  return '<a href="'+esc(url.href)+'" target="_blank" rel="noopener noreferrer">'+esc(label||rec.title||"Open primary source")+' ↗</a>';
 }catch(_){return "";}
}
const heading=(label,title,body="")=>'<header class="curr-section-head"><p class="eyebrow">'+esc(label)+'</p><h2 id="curriculum-focus" tabindex="-1">'+esc(title)+'</h2>'+paras(body)+'</header>';
function availability(g){
 const a=g?.availability;
 const text=typeof a==="object"?a.label||a.status:a;
 return text?'<span class="tag">'+esc(text)+'</span>':"";
}
function overview(t,g,state){
 const zero=root.FieldZeroData?.[t.id], learning=root.LEARNING?.[t.id], jobs=root.FieldCareerData?.[t.id]?.first;
 const gates=arr(g?.gates), first=gates[0], saved=state?.paths?.[t.id];
 const words=v=>typeof v==="string"&&!!v.trim();
 // Gate notes are appended in save order. Read that order; do not store a visit or modify the note list.
 const noted=(Array.isArray(saved?.gateNotes)?saved.gateNotes.slice().reverse():[])
  .find(note=>words(note?.observation)&&words(note?.method)&&gates.some(gate=>gate.id===note.gate));
 const resume=noted?gates.find(gate=>gate.id===noted.gate):null;
 // Check only this role’s record. Global preferences and other roles do not make it a returning role.
 const signal=saved&&root.FieldHomeState?.resolve?.([t],{paths:{[t.id]:saved},last:t.id});
 const returning=Boolean(resume||signal?.returning&&!["role-fit","reading-bookmark","quiz"].includes(signal.reason));
 const basics="#/career?mode=first&path="+encodeURIComponent(t.id)+"&step=2";
 const bookmarked=root.FieldProgram?.resume(state,t.id),lessons=bookmarked?root.FieldProgram.href(t.id,bookmarked.id):hash(t.id,"learn",resume?.id||first?.id);
 const course=root.FieldProgramPlan?.activities(t.id)||[], stage=course.findIndex(x=>x.key==='career-apply'),guideCount=arr(root.FieldProgram?.list(t.id)).length, intro=arr(root.FieldFoundations?.[t.id]).length,units=arr(root.FieldStudyUnits?.[t.id]).length;
 const hours=stage<0?null:Math.round(course.slice(0,stage+1).reduce((n,x)=>n+x.minutes,0)/60);
 const journey=intro&&units?'<section class="program-journey"><p class="eyebrow">YOUR LEARNING ROUTE</p><h3>Start small. Finish with work you can show.</h3><ol><li><b>Learn to code</b><span>'+intro+' introductory course units, with practice between lessons.</span></li><li><b>Learn the role</b><span>'+units+' study-and-build assignments and '+guideCount+' practical modules across '+gates.length+' skill blocks.</span></li><li><b>Build and demonstrate</b><span>Take a project from a failing test to a clear handoff. Rehearse an interview and compare real requirements.</span></li></ol><p>Plan for about '+hours+' active hours to the first project and application decision, not a prediction of job readiness. The longer program adds four multi-session sprints, independent builds and a second project.</p><a href="'+esc(root.FieldProgram.planHref(t.id))+'">Open my full study plan →</a></section>':"";
 const next=!returning?action(intro?root.FieldProgram.planHref(t.id,"primer-files"):basics,intro?"Start my learning program":"Start with the basics","primary")+action(lessons,"I know the basics: start lessons","secondary")
  :action(lessons,bookmarked?"Resume "+bookmarked.title:resume?"Resume "+resume.title:"Start the first lesson","primary")+action(basics,"Review the basics","ghost");
 return heading("ROLE / FIELD GUIDE","What you’ll do in this role",g?.workBrief||t.description)+
 '<div class="curr-actions actions">'+next+'</div>'+
 (journey||(root.FieldProgram?.list(t.id).length?'<p class="program-plan-entry"><a href="'+esc(root.FieldProgram.planHref(t.id))+'">See the full path and plan my week →</a></p>':""))+
 '<div class="curr-overview"><section class="curr-panel"><h3>Is the work a good fit?</h3>'+paras(g?.fit)+
 '<h4>Starting point</h4>'+paras(zero?.prereq||learning?.prerequisites)+(g.fitSignal?'<p><strong>Try a fit check:</strong> '+esc(g.fitSignal)+'</p>':'')+
 '<h4>What you can show</h4>'+list(g?.proof||learning?.outcomes)+(arr(g?.outcomes).length?detail('Curriculum outcomes',list(g.outcomes)):'')+(g.proofLevels?detail('Three ways to build evidence','<dl>'+labeled('Guided exercise',g.proofLevels.guided)+labeled('Independent work',g.proofLevels.independent)+labeled('Own or authorized real work',g.proofLevels.real)+'</dl>'):'')+detail('Entry points and trade-offs','<dl>'+labeled('Other role names',g.aliases)+labeled('Typical entry points',g.entry)+labeled('Trade-offs',g.tradeoffs)+'</dl>')+'</section>'+
 '<aside class="curr-context"><h3>What the work looks like</h3><dl>'+labeled("A day",g?.rhythm?.day)+labeled("A week",g?.rhythm?.week)+labeled("A month",g?.rhythm?.month)+'</dl>'+detail('Where this work shows up',arr(g.verticals).length?'<dl>'+arr(g.verticals).map(x=>labeled(x.label,x.example)).join('')+'</dl>':'')+
 (arr(jobs?.signals).length?detail("Useful hiring signals",list(jobs.signals)+"<p>Examples, not eligibility rules. Read the actual posting.</p>"):"")+'</aside></div>';
}
function challenge(path,gate,links){
 const x=root.FieldCurriculumPractice?.find(path,gate);
 if(!x)return "";
 return '<section class="curr-panel curr-exercise" aria-labelledby="curr-challenge-title"><h3 id="curr-challenge-title" tabindex="-1">Independent check: '+esc(x.title)+'</h3>'+(x.minutes?'<p class="curr-muted">About '+esc(x.minutes)+' min</p>':"")+'<p class="curr-muted">'+esc(x.skill)+(x.difficulty?" · "+esc(x.difficulty):"")+'</p>'+
 '<div class="curr-fixture">'+paras(x.fixture)+'</div>'+paras(x.prompt)+
 '<form data-curriculum-check data-path="'+esc(path)+'" data-gate="'+esc(gate)+'">'+arr(x.controls).map((c,i)=>'<div class="curr-field"><label for="curr-pick-'+i+'">'+esc(c.label)+'</label><select id="curr-pick-'+i+'" name="'+esc(c.id)+'" required><option value="">Choose an answer</option>'+arr(c.choices).map(z=>'<option value="'+esc(z.value)+'">'+esc(z.label)+'</option>').join("")+'</select></div>').join("")+
 detail("Show a hint",paras(x.hint))+'<button class="button primary" type="submit">Check my answer</button></form><div data-curriculum-feedback aria-live="polite"></div>'+
 '<p class="curr-check-alternative"><a href="'+esc(links.lab)+'">Skip to the practice lab</a> if you want to try the idea hands-on first.</p>'+detail('Exercise provenance',paras(x.reuse))+'</section>';
}
function workshopFor(step){
 const w=root.FieldWorkshops?.[step.id], rows=arr(w?.steps);
 if(!rows.length)return '<section class="curr-panel"><h3 id="curr-workshop-title" tabindex="-1">Guided exercise</h3>'+list(step.guided,"ol")+'</section>';
 const extra=w.depth==="pilot"&&w.deepDive?detail("Why this approach works",'<dl>'+labeled("Mechanism",w.deepDive.mechanism)+labeled("Decision",w.deepDive.decision)+labeled("Pitfall",w.deepDive.pitfall)+'</dl>'):"";
 return '<section class="curr-panel curr-workshop"><h3 id="curr-workshop-title" tabindex="-1">Guided workshop</h3><ol class="curr-workshop-steps">'+rows.map((x,i)=>'<li><p>'+esc(x.action)+'</p>'+detail("Expected observation and why",'<dl>'+labeled("Expect",x.expect)+labeled("Why",x.why)+'</dl>')+'</li>').join("")+'</ol>'+extra+'</section>';
}
function renderLearn(t,g,selected,state,moduleId){
 const all=arr(g.gates);
 const step=all.find(s=>s.id===selected)||all[0];
 if(!step)return heading("CURRICULUM","Open the existing lessons")+action(work(t),"Open original lesson navigator","primary");
 const mod=root.FieldProgram?.find(t.id,moduleId),validModule=mod&&mod.gateId===step.id;
 if(validModule&&root.FieldProgramUI)return '<p class="tool-return"><a href="'+esc(hash(t.id,"learn",step.id))+'">← '+esc(step.title)+' · lesson overview</a></p>'+root.FieldProgramUI.view({path:t.id,gate:step.id,moduleId:mod.id,state});
 const syllabus=root.FieldProgramUI?.view({path:t.id,gate:step.id,state,condensed:true})||"";
 const assigned=arr(root.FieldStudyUnits?.[t.id]).filter(x=>x.gateId===step.id);
 const zeroCourse=arr(root.FieldFoundations?.[t.id]);
 const entryCourse=zeroCourse.length&&step===all[0]?'<aside class="program-new-start"><strong>First time writing code?</strong> Begin the '+zeroCourse.length+'-unit starter course before this skill block. <a href="'+esc(root.FieldProgram.planHref(t.id,zeroCourse[0].key))+'">Open '+esc(zeroCourse[0].title)+' →</a></aside>':"";
 const studyPrelude=assigned.length?'<section class="program-prep"><p class="eyebrow">LEARN THE FOUNDATIONS · STUDY + IMPLEMENT</p><h3>Before the local labs</h3><p>Use the assigned material to learn the idea, then build a new example. Already know it? Each assignment lets you record the work that demonstrates it.</p><ol>'+assigned.map(x=>'<li><a href="'+esc(root.FieldProgram.planHref(t.id,x.key))+'">'+esc(x.title)+'</a><small>'+esc(x.readMinutes)+' min reading · '+esc(x.buildMinutes)+' min hands-on (est.)</small></li>').join('')+'</ol></section>':"";

 const i=all.indexOf(step), nxt=all[i+1], prior=all[i-1], source=external(step.source), trace=root.FieldGateTraces?.[step.id];
 const row=(s,j)=>'<li><a href="'+esc(hash(t.id,"learn",s.id))+'" '+(s===step?'aria-current="step" ':'')+'><span>'+(j+1)+'.</span><strong>'+esc(s.title)+'</strong></a></li>';
 const challengeInfo=root.FieldCurriculumPractice?.find(t.id,step.id), stableLab=lab(t.id,step.id);
 const links={lab:stableLab,projects:hash(t.id,"projects"),career:work(t,"career"),labNote:challengeInfo?.labNote||""};
 const dst={prior:prior?hash(t.id,"learn",prior.id):"",next:nxt?hash(t.id,"learn",nxt.id):links.projects};
 const extended=source||step.review?.status||step.revision?detail("Sources and editorial status",'<dl>'+labeled("Source",step.source?.type)+labeled("Revision",step.revision)+labeled("Editorial status",step.review?.status==="ai-reviewed"?"AI-reviewed for this edition; not independently human-reviewed":step.review?.status)+labeled("Reviewed on",step.review?.reviewedOn)+labeled("Change history",step.changelog)+'</dl>'+(step.example?'<p><strong>Connection to practice:</strong> '+esc(step.example)+'</p>':"")+(source?'<p>'+source+'</p>':"")):"";
 return '<article class="curr-gate">'+
 '<div class="curr-lesson-context"><p>Skill block '+(i+1)+' of '+all.length+'</p><details class="curr-gate-picker"><summary>Skill block list</summary><nav aria-label="Ordered skill blocks in this path"><ol class="curr-gate-picker-links">'+all.map(row).join("")+'</ol></nav></details></div>'+
 '<header class="curr-section-head"><h2 id="curriculum-focus" tabindex="-1">'+esc(step.title)+'</h2>'+paras(step.outcome)+'</header>'+
 (syllabus?entryCourse+studyPrelude+syllabus+'<p class="program-plan-entry"><a href="'+esc(root.FieldProgram.planHref(t.id))+'">Plan this path around my week →</a></p>':"")+
 '<p class="curr-lesson-stages">Use the overview below for a quick worked example, workshop and independent check. A full study module includes the local lab, a new case and a place to keep your evidence.</p>'+
 (arr(step.prerequisiteSkills).length||prior?detail("Before you start",list(step.prerequisiteSkills)+(prior?'<p>Recommended previous lesson: <a href="'+esc(dst.prior)+'">'+esc(prior.title)+'</a>.</p>':"")):"")+
 '<section class="curr-teach"><h3>The concept</h3>'+paras(step.theory)+(trace?'<div class="curr-example"><h4>Illustrative worked example</h4><dl>'+labeled("Input",trace.input)+labeled("Reasoning",trace.reasoning)+labeled("Result",trace.observed)+labeled("Limit",trace.limit)+'</dl></div>':"")+'<div class="curr-actions actions">'+jump("curr-workshop-title","Try the guided workshop")+'</div></section>'+
 workshopFor(step)+
 (challengeInfo?'<div class="curr-actions actions">'+jump("curr-challenge-title","Go to the independent check")+'</div>'+challenge(t.id,step.id,links):'<div class="curr-actions actions">'+action(links.lab,"Open the practice lab","primary")+'</div>')+
 '<section class="curr-panel curr-apply"><h3>Record evidence and apply the lesson</h3>'+paras(step.evidence)+(step.criteria?"<h4>Evidence criteria</h4>"+list(step.criteria):"")+
 '<ol class="curr-apply-links"><li><a href="'+esc(links.lab)+'">Try the practice lab</a><span>Exercise the idea with a different input.</span></li><li><a href="'+esc(links.projects)+'">Choose a project brief</a><span>Build and record evidence you can reproduce.</span></li><li><a href="'+esc(links.career)+'">Practise an interview answer</a><span>Explain your decision and the evidence behind it.</span></li></ol>'+
 detail("Additional exercises and evidence saving",'<p>These practice checks give feedback only. The earlier exercises and checkpoint proof form are still available.</p>'+action(fromGate(work(t,"learn",step.legacyCheckpoint||root.FieldPathTools?.companion?.(t,step.id)),step.id),"Open additional exercises and save proof","ghost"))+'</section>'+extended+(root.FieldGateNotes?.view(t.id,step.id,state)||"")+
 '<nav class="curr-actions actions curr-adjacent" aria-label="Previous and next lesson">'+(prior?action(dst.prior,"Previous: "+prior.title,"ghost"):action(hash(t.id),"Back to role overview","ghost"))+(nxt?action(dst.next,"Next: "+nxt.title,"secondary"):action(dst.next,"Next: choose a project brief","secondary"))+'</nav></article>';

}
function projects(t,id){
 const p=root.FieldCurriculumProjects?.[t.id], choices=p?[...arr(p.projects),p.independent,p.appliedWork].filter(Boolean):[];
 const project=choices.find(x=>x.id===id);
 if(!project)return heading("BUILD / PROJECTS","Choose a project with a clear finish line","Pick a brief, see what counts as finished, then open the project workspace to save your evidence. Nothing is selected for you.")+
 (choices.length?'<div class="curr-project-list">'+choices.map((x,i)=>'<article class="curr-panel"><p class="eyebrow">BRIEF 0'+(i+1)+'</p><h3>'+esc(x.title)+'</h3><p>'+esc(x.scenario)+'</p>'+action(hash(t.id,"projects",x.id),"Open brief")+'</article>').join("")+'</div>':action(work(t,"projects"),"Open project workspace","primary"));
 const guide=root.FieldCurriculumGuides?.[t.id], related=arr(project.gateIds).map(id=>guide?.gates?.find(x=>x.id===id)).filter(Boolean);
 const rubric=arr(project.rubric).map(x=>'<section><h4>'+esc(x.criterion)+'</h4><dl>'+labeled("Starting",x.starting)+labeled("Meeting",x.meeting)+labeled("Extending",x.extending)+'</dl></section>').join("");
 const materials=arr(project.materials).map(x=>'<li>'+(external(x)||esc(x.title))+' · '+esc(x.kind)+' · '+esc(x.license)+'</li>').join("");
 return heading("BUILD / PROJECT BRIEF",project.title,project.scenario)+
 '<div class="curr-actions actions">'+action(work(t,"projects"),"Open project workspace","primary")+action(hash(t.id,"projects"),"All project briefs","ghost")+'</div>'+
 '<div class="curr-panel"><h3>Start and finish</h3><dl>'+labeled("Inputs",project.inputs)+labeled("Keep it private",project.privacy)+'</dl>'+
 '<h4>Deliverables</h4>'+list(project.deliverables)+'<h4>Evidence to keep</h4>'+list(project.evidence)+'</div>'+
 '<div class="curr-panel"><h3>Acceptance checks</h3>'+arr(project.acceptance).map(x=>'<dl>'+labeled("Run",x.check)+labeled("Expected",x.expected)+labeled("Edge case",x.edge)+'</dl>').join("")+'</div>'+
 (related.length?detail("Curriculum gates used","<ul>"+related.map(x=>'<li><a href="'+esc(hash(t.id,"learn",x.id))+'">'+esc(x.title)+'</a></li>').join("")+"</ul>"):"")+detail("Review rubric",rubric)+(project.fixture?detail("Synthetic fixture seed · revision "+(project.revision||1),'<pre class="curr-seed">'+esc(JSON.stringify(project.fixture,null,2))+'</pre>'):"")+detail("Materials and licenses",materials?"<ul>"+materials+"</ul>":"")+'<nav class="curr-actions actions curr-adjacent" aria-label="Project next steps">'+action(hash(t.id,"projects"),"Back to project briefs","ghost")+action(work(t,"career"),"Practise explaining your project","secondary")+'</nav>';
}
function field(t){
 const bank=root.FieldCurriculumSources, entry=bank?.paths?.[t.id], c=entry?.case,r=entry?.role,reading=bank?.handoffReadings?.[t.id];
 if(!entry)return heading("REFERENCES","Read original sources","The original reading room includes this path’s primary references.")+action("#/resources","Open reading room","primary");
 return heading("REFERENCES / ORIGINAL SOURCES","See how the work shows up in practice","A documented case and a hiring reference. These examples don’t prove a universal result or a current opening.")+
 (reading?'<article class="curr-panel"><p class="eyebrow">STUDY GUIDE / PRIMARY READING</p><h3>'+external(reading)+'</h3><p>'+esc(reading.prompt)+'</p><small>'+esc(reading.kind)+' · Checked '+esc(bank.checkedOn)+' · Read at the publisher; external terms apply.</small></article>':"")+
 (c?'<article class="curr-panel"><p class="eyebrow">'+esc(({"company-case":"Company case","project-history":"Project history","documented-pattern":"Documented pattern"})[c.kind]||"Documented case")+'</p><h3>'+esc(c.title)+'</h3><p>'+esc(c.actor)+'</p><dl>'+labeled("The problem",c.problem)+labeled("Approach",c.approach)+labeled("Reported result or observation",c.reportedResult)+labeled("Limits",c.limits)+labeled("Try applying it",c.exercise)+'</dl>'+
 '<p>'+external(c,"Open original case")+'</p>'+detail("Source dates",'<dl>'+labeled("Published",c.publishedOn||"Publication date not verified")+labeled("Updated",c.updatedOn)+labeled("Checked",bank.checkedOn)+'</dl>')+'</article>':"")+
 (r?'<article class="curr-panel"><p class="eyebrow">'+esc(({"program-announcement":"Program announcement","historical-profile":"Historical profile","posting-reference":"Employer posting reference"})[r.kind]||"Hiring reference")+'</p><h3>'+esc(r.title)+'</h3><p>'+esc(r.employer)+'</p><dl>'+labeled("Status",r.status)+labeled("Location",r.location||"Not verified for this reference")+labeled("Eligibility described",r.eligibility||"Not verified for this reference")+labeled("Pay disclosure",r.pay||"Not verified; no amount is assumed")+labeled("Public skill signal",r.signal)+labeled("Limits",r.limits)+'</dl>'+
 '<p>'+external(r,"Open employer’s original reference")+'</p>'+detail("Source dates",'<dl>'+labeled("Published",r.publishedOn)+labeled("Updated",r.updatedOn)+labeled("Checked",bank.checkedOn)+'</dl>')+'</article>':"");
}
function view(ctx){
 const tracks=arr(ctx.tracks), t=tracks.find(p=>p.id===ctx.pathId)||tracks.find(p=>p.id===ctx.state?.last)||tracks[0];
 if(!t)return '<h1>Curriculum</h1><p>No paths are available.</p>';
 const route=has(modelViews,ctx.view)?ctx.view:"overview", g=root.FieldCurriculumGuides?.[t.id]||{};
 return '<section class="curriculum-shell" data-curriculum-view="'+esc(route)+'"><header class="curr-mast"><div><h1 id="curriculum-title">'+esc(t.name)+'</h1><p>'+esc(t.tagline||t.description)+'</p>'+availability(g)+'</div>'+
 '<div class="curr-path-picker"><label for="curriculum-path">Engineering path</label><select id="curriculum-path">'+tracks.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===t.id?"selected":"")+'>'+esc(x.name)+'</option>').join("")+'</select></div></header>'+
 '<nav class="curr-nav" aria-label="Path curriculum">'+Object.entries(modelViews).map(([k,v])=>'<a href="'+esc(hash(t.id,k))+'" '+(k===route?'aria-current="page"':'')+'>'+v+'</a>').join("")+'</nav>'+
 '<div class="curr-body">'+(route==="learn"?renderLearn(t,g,ctx.gateId,ctx.state,ctx.moduleId):route==="projects"?projects(t,ctx.projectId):route==="field"?field(t):overview(t,g,ctx.state))+'</div></section>';
}
function mount(host,ctx){
 if(!host)return ()=>{};
 host.innerHTML=view(ctx);
 const unmountProgram=root.FieldProgramUI?.mount(host,ctx);
 const unmountNotes=root.FieldGateNotes?.mount(host,{state:ctx.state,saveGateNote:ctx.saveGateNote,removeGateNote:ctx.removeGateNote});
 const onChange=ev=>{
  if(ev.target.closest?.("[data-curriculum-check]")){const box=host.querySelector("[data-curriculum-feedback]");if(box)box.textContent="";host.querySelector("[data-curriculum-check] button[type=submit]")?.classList?.replace("secondary","primary");return;}
  if(ev.target.id!=="curriculum-path"||!arr(ctx.tracks).some(t=>t.id===ev.target.value))return;
  ctx.navigate(hash(ev.target.value,has(modelViews,ctx.view)?ctx.view:"overview"),"curriculum-path");
 };
 const onSubmit=ev=>{
  const form=ev.target;
  if(!form.matches("[data-curriculum-check]"))return;
  ev.preventDefault();
  const result=root.FieldCurriculumPractice?.check(form.dataset.path,form.dataset.gate,Object.fromEntries(new FormData(form)));
  const box=host.querySelector("[data-curriculum-feedback]");
  if(!box||!result)return;
  const item=root.FieldCurriculumPractice?.find(form.dataset.path,form.dataset.gate), toLab=lab(form.dataset.path,form.dataset.gate);
 form.querySelector?.('button[type=submit]')?.classList?.replace('primary','secondary');
 box.innerHTML='<section id="curriculum-result" tabindex="-1" class="curr-result"><h4>'+(result.correct?"Matches the expected decision":"Not quite. Check the reasoning.")+'</h4>'+paras(result.worked)+(result.commonError?'<p><strong>Common error:</strong> '+esc(result.commonError)+'</p>':"")+list(result.rubric)+'<p>Feedback only. This doesn’t change checkpoint progress.</p><div class="curr-actions actions">'+action(toLab,"Open hands-on lab","primary")+'</div>'+(item?.labNote?paras(item.labNote):"")+'</section>';
  box.querySelector("#curriculum-result")?.focus();
 };
 const onClick=ev=>{const id=ev.target.closest?.("[data-curriculum-jump]")?.dataset?.curriculumJump;if(id!=="curr-workshop-title"&&id!=="curr-challenge-title")return;const el=host.querySelector("#"+id);el?.focus?.({preventScroll:true});el?.scrollIntoView?.({block:"start",behavior:"instant"});};
 host.addEventListener("change",onChange);host.addEventListener("submit",onSubmit);host.addEventListener("click",onClick);
 return ()=>{host.removeEventListener("change",onChange);host.removeEventListener("submit",onSubmit);host.removeEventListener("click",onClick);if(typeof unmountNotes==="function")unmountNotes();if(typeof unmountProgram==="function")unmountProgram();};
}
root.FieldCurriculumUI={view,mount,hash};
})(typeof window==="object"?window:globalThis);
