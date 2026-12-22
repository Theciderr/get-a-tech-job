/* Fieldwork V11 study player: source-backed local lessons and evidence the learner chooses to keep. */
(function(root){
"use strict";
const e=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=a=>Array.isArray(a)?a:[];
const section=(id,title,body)=>'<section class="program-part" aria-labelledby="'+id+'"><h3 id="'+id+'" tabindex="-1">'+e(title)+'</h3>'+body+'</section>';
const paras=xs=>(Array.isArray(xs)?xs:xs?[xs]:[]).map(x=>'<p>'+e(x)+'</p>').join("");
const items=(xs,tag="ul")=>arr(xs).length?'<'+tag+'>'+xs.map(x=>'<li>'+e(x)+'</li>').join("")+'</'+tag+'>':"";
const detail=(title,body)=>body?'<details class="program-detail"><summary>'+e(title)+'</summary>'+body+'</details>':"";
const term=(label,x)=>x?'<div><dt>'+e(label)+'</dt><dd>'+e(x)+'</dd></div>':"";
const pre=x=>x?'<pre class="program-code"><code>'+e(x)+'</code></pre>':"";
const href=(path,id)=>root.FieldProgram?.href(path,id)||"#/learn?path="+encodeURIComponent(path);
const action=(path,m,label,kind="secondary")=>m?'<a class="button '+kind+'" href="'+e(href(path,m.id))+'">'+e(label||m.title)+'</a>':"";
const jump=(id,title,kind="secondary")=>'<button class="button '+kind+'" type="button" data-program-jump="'+id+'">'+e(title)+'</button>';
const record=(state,path,id)=>[...arr(state?.paths?.[path]?.program?.work)].reverse().find(x=>x?.id===id)||null;
function resolve(path,gate,moduleId,state){
 const api=root.FieldProgram;
 if(!api||!path)return null;
 const g=typeof gate==="string"?gate:gate?.id, gateRows=arr(api.forGate(path,g));
 const module=moduleId?api.find(path,moduleId):null, active=module?.gateId===g?module:null;
 const plan=state?.paths?.[path]?.program, bookmark=api.find(path,plan?.resume)||null;
 const next=bookmark&&bookmark.gateId===g?bookmark:gateRows.find(x=>!record(state,path,x.id))||gateRows[0]||null;
 return {g,gateRows,active,next};
}
function syllabus(path,g,modules,active,next,state){
 if(!modules.length)return "";
 return '<aside class="program-syllabus" aria-label="Modules in this lesson"><div class="program-syllabus-title"><h3>Study modules</h3><span class="program-kicker">'+modules.length+' in this lesson</span></div>'+
 '<ol>'+modules.map(x=>{const saved=record(state,path,x.id),label=saved?"Observation saved":state?.paths?.[path]?.program?.resume===x.id?"Saved place":"About "+x.minutes+" min";
  return '<li><a href="'+e(href(path,x.id))+'" '+(x.id===active?.id?'aria-current="step"':'')+'><strong>'+e(x.title)+'</strong><small>'+e(label)+'</small></a></li>';}).join("")+'</ol>'+
 (!active&&next?'<div class="actions program-syllabus-actions">'+action(path,next,state?.paths?.[path]?.program?.resume===next.id?"Resume saved module":"Open a study module","primary")+'</div>':"")+'</aside>';
}
function commandLab(m){
 const x=m.lab||{};
 return section("program-lab","Run it locally",'<p>Download the companion kit and open the extracted folder. Run the example on your own computer, not here.</p>'+
 (x.file?'<p><strong>Example file:</strong> <code>'+e(x.file)+'</code></p>':"")+
 paras(x.setup)+(x.command?'<h4>Terminal command</h4>'+pre(x.command):"")+(x.code?'<h4>Source excerpt</h4><p class="program-save-copy">This shows how the example works. You don’t need to paste it into your terminal.</p>'+pre(x.code):"")+
 '<div class="program-case"><p><strong>Expected result</strong></p>'+pre(x.expected)+'</div>'+
 detail("If your result is different",'<dl>'+term("Failure to look for",x.failure)+term("What to change or check",x.fix)+'</dl>')+
 '<button class="button secondary" type="button" data-program-kit>Download the learner kit (.zip)</button>');
}
function labSource(r){
 if(!r?.url)return "";
 try{const u=new URL(r.url);if(u.protocol!=="https:"||u.username||u.password)return "";
 return '<a href="'+e(u.href)+'" target="_blank" rel="noopener noreferrer">'+e(r.title||"Open source")+' ↗</a>'+paras(r.how);}catch(_){return "";}
}
function transfer(m){
 const q=m.transfer||{};
 return section("program-independent","Try a different case",'<p>Write a prediction or outline what you would check before revealing an answer. This self-check doesn’t grade your work or save what you type.</p>'+
 '<div class="program-case">'+paras(q.task)+pre(q.input)+'</div>'+
 '<form class="program-attempt" data-program-attempt data-path="'+e(m.path||"")+'" data-id="'+e(m.id)+'">'+
 '<label for="program-prediction">Your prediction or test plan</label><textarea required maxlength="700" id="program-prediction" name="prediction"></textarea>'+
 detail("Need a hint?",paras(q.hint))+'<button class="button primary" type="submit">Reveal the check</button></form><div data-program-result aria-live="polite"></div>');
}
function evidence(m,path,saved){
 return section("program-evidence","Record evidence from your own work",'<p><strong>Artifact to keep:</strong> '+e(m.proof?.artifact)+'</p>'+
 items(m.proof?.criteria)+'<p class="program-save-copy">Write what you actually observed and how you verified it. Your notes stay private and don’t mark a lesson complete.</p>'+
 (saved?'<p class="program-save-copy">Most recent saved observation is shown below.</p>':"")+
 '<form class="program-note-form" data-program-note data-path="'+e(path)+'" data-id="'+e(m.id)+'"><label for="program-observation">Observation</label><textarea required maxlength="800" id="program-observation" name="observation">'+e(saved?.observation)+'</textarea>'+
 '<label for="program-method">How did you check?</label><textarea required maxlength="450" id="program-method" name="method">'+e(saved?.method)+'</textarea><button class="button secondary" type="submit">Save private observation</button></form><p class="program-status" role="status" data-program-note-status tabindex="-1"></p>');
}
function view({path,gate,moduleId,state,condensed=false}={}){
 const pathId=typeof path==="string"?path:path?.id, meta=resolve(pathId,gate,moduleId,state);
 if(!meta)return "";
 const {g,gateRows,active:m,next}=meta;
 const menu=syllabus(pathId,g,gateRows,condensed?null:m,next,state);
 if(!m||condensed)return menu;
 const old=record(state,pathId,m.id), api=root.FieldProgram, prior=api.next(pathId,m.id,-1), later=api.next(pathId,m.id,1), w=m.worked||{}, terms=arr(m.concepts);
 const prereq=items(m.prerequisites), source=labSource(m.resource);
 const nav='<nav class="program-nav" aria-label="Previous and next study module">'+
 (prior?action(pathId,prior,"Previous: "+prior.title,"ghost"):'<a class="button ghost" href="#/curriculum?path='+e(encodeURIComponent(pathId))+'&amp;view=learn&amp;gate='+e(encodeURIComponent(g))+'">Back to lesson</a>')+
 (later?action(pathId,later,"Next: "+later.title,"primary"):'<a class="button primary" href="#/curriculum?path='+e(encodeURIComponent(pathId))+'&amp;view=projects">Choose a project to apply it</a>')+'</nav>';
 return '<article class="program-player" data-program-player data-program-path="'+e(pathId)+'"><header class="program-header"><p class="eyebrow">STUDY MODULE · ABOUT '+e(m.minutes)+' MIN'+(m.level?' · '+e(m.level):"")+'</p>'+
 '<h2 id="program-title" tabindex="-1">'+e(m.title)+'</h2><p>'+e(m.outcome)+'</p><div class="actions">'+jump("program-worked","Read the worked example","primary")+
 '<button class="button secondary" type="button" data-program-bookmark data-path="'+e(pathId)+'" data-id="'+e(m.id)+'">Save my place</button></div><p class="program-status" role="status" data-program-bookmark-status tabindex="-1"></p></header>'+
 detail("Modules in this lesson",menu)+
 section("program-concept","Understand the idea",paras(m.theory)+detail("Before you start",prereq)+
 detail("Key terms",terms.length?'<dl>'+terms.map(x=>term(x.term,x.meaning)).join("")+'</dl>':""))+
 section("program-worked","Follow a worked example",'<div class="program-case"><p><strong>Input</strong></p>'+pre(w.input)+'</div>'+items(w.steps,"ol")+
 '<dl>'+term("Expected observation",w.expected)+term("Limit of this example",w.limit)+'</dl>')+
 commandLab(m)+
 section("program-guided","Try it with guidance",'<ol>'+arr(m.guided).map(x=>'<li>'+paras(x.do)+detail("Expected observation and why",'<dl>'+term("Expect",x.observe)+term("Why",x.why)+'</dl>')+'</li>').join("")+'</ol>')+
 transfer(m)+evidence(m,pathId,old)+
 detail("Read the primary source and editorial note",source+(m.review?'<p class="program-save-copy">'+e(m.review)+'</p>':""))+nav+'</article>';
}
function mount(host,ctx={}){
 if(!host)return ()=>{};
 let live=true;
 const waiting=new WeakSet();
 const status=(flag,message)=>{const el=host.querySelector(flag);if(el){el.textContent=message;el.focus?.({preventScroll:true});}};
 const lock=async(el,fn,msg,notice)=>{
  if(waiting.has(el))return;
  waiting.add(el);el.setAttribute("aria-busy","true");
  try{if(typeof fn!=="function"||await fn()===false)throw Error("Save was not accepted.");
   if(live)status(notice,msg);
  }catch(err){if(live)status(notice,err?.message||"Could not save this change.");}
  finally{waiting.delete(el);el.removeAttribute("aria-busy");}
 };
 const click=ev=>{
  const el=ev.target.closest?.("button");
  if(!el||!host.contains(el))return;
  if(el.hasAttribute("data-program-jump")){
   const id=el.dataset.programJump;
   if(["program-worked","program-lab","program-independent","program-evidence"].includes(id)){
    const heading=host.querySelector("#"+id);
    heading?.focus({preventScroll:true});heading?.scrollIntoView({block:"start"});
   }
  }
  if(el.hasAttribute("data-program-bookmark")){
   const path=el.dataset.path,id=el.dataset.id;
   if(root.FieldProgram?.find(path,id))lock(el,typeof ctx.saveBookmark==="function"?()=>ctx.saveBookmark({path,id}):null,"Place saved. This is a bookmark, not progress.","[data-program-bookmark-status]");
  }
 };
 const submit=ev=>{
  const f=ev.target;
  if(f.matches("[data-program-attempt]")){
   ev.preventDefault();const wrap=f.closest("[data-program-player]");
   const m=root.FieldProgram?.find(wrap?.dataset.programPath,f.dataset.id);
   const prediction=String(new FormData(f).get("prediction")||"").trim();
   const target=wrap?.querySelector("[data-program-result]");
   if(!m||!target||!prediction)return;
   target.innerHTML='<section class="program-feedback" id="program-revealed" tabindex="-1"><h4>Compare with this check</h4>'+paras(m.transfer?.check)+paras(m.transfer?.why)+'<p>This answer applies to the stated fixture. It doesn’t certify the skill.</p></section>';
   target.querySelector("#program-revealed")?.focus();
  }else if(f.matches("[data-program-note]")){
   ev.preventDefault();const path=f.dataset.path,id=f.dataset.id, fields=new FormData(f);
   const observation=String(fields.get("observation")||"").trim(),method=String(fields.get("method")||"").trim();
   if(!root.FieldProgram?.find(path,id)||!observation||!method||observation.length>800||method.length>450){
    status("[data-program-note-status]","Write a short observation and how you verified it.");return;
   }
   lock(f,typeof ctx.saveModule==="function"?()=>ctx.saveModule({path,id,observation,method}):null,"Private observation saved. Lesson completion is unchanged.","[data-program-note-status]");
  }
 };
 host.addEventListener("click",click);host.addEventListener("submit",submit);
 return ()=>{live=false;host.removeEventListener("click",click);host.removeEventListener("submit",submit);};
}
root.FieldProgramUI={view,mount};
})(typeof window==="object"?window:globalThis);
