/* Fieldwork's voluntary learner guide. No state, analytics, or network requests. */
(() => {
"use strict";
const mounts = new WeakMap();
const catalogue = {
 backend:{name:"Product & Backend",skill:"HTTP · SQL",lesson:"Map a browser request",task:"Trace a browser request through its route and handler to the database. Explain when two HTTP responses should be returned.",proof:"Request-flow diagram and a status-code table.",note:"I mapped client → route → handler → database. My diagram and status table explain success and a rejected request."},
 fde:{name:"Forward-Deployed",skill:"Webhooks · Integrations",lesson:"Write a discovery brief",task:"Create a requirements recap, sample inputs and explicit acceptance criteria.",proof:"Brief with open questions, example data and testable outcomes.",note:"I drafted one integration brief with a sample order payload, an unresolved ownership question, and two testable acceptance criteria."},
 data:{name:"Data Engineering",skill:"SQL · Pipelines",lesson:"Model events",task:"Ingest synthetic CSVs, document field types and define one row’s grain.",proof:"Sample schema, source notes and data-grain definition.",note:"I saved a sample schema with field types and documented that one row represents one synthetic event, not one customer."}
};
const categories=["Problem or bug","Hard to understand","Content correction","Accessibility","Feature idea","Other"];
const pages=["Discover","Workspace","Path overview","Curriculum","Practice lab","Plan","Session desk","Decision practice","Review bench","Reading room","Portfolio","Career desk","Data & sync","Learner guide","Other"];
const esc = value => String(value??"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const option=(list, label)=>'<option value="">'+label+'</option>'+list.map(x=>'<option>'+esc(x)+'</option>').join("");
const link=(href,label,kind="secondary")=>'<a class="button '+kind+'" href="'+href+'" data-pilot-route>'+esc(label)+'</a>';
const arrow='<svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none"><path d="M4 10h11M11 6l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const tasks=[
 ["Try a decision case","Make a prediction and then check a worked example. A practice result is not checkpoint proof.","#/practice","Open decision practice"],
 ["Find an engineering path","Search by work, skills or roles, and compare two or three tracks before starting.","#/atlas","Discover paths"],
 ["Make a learning plan","Choose the work that fits the time you have; use the plan to decide what to do next.","#/plan","Open Plan"],
 ["Run a learning session","Open the Session desk when you are ready to do the work. Keep the task small enough to finish and record what you did.","#/session","Open Session desk"],
 ["Review an older checkpoint","Return to a path’s Review bench and try to explain the work from memory before consulting your notes.","#/path/backend/review","Try the Backend Review bench"],
 ["Work on a checkpoint","Open your workspace, continue to a checkpoint, and save proof of what you tried.","#/dashboard","Open workspace"],
 ["Practise before committing","Try a lab and inspect what changed before you save an observation.","#/path/fde/lab","Open the webhook lab"],
 ["Show evidence or prepare to apply","Export evidence from Portfolio; private applications and interview notes belong in each path’s Career desk.","#/portfolio","Open portfolio"],
 ["Keep an independent backup","Check the save mode in Data & sync, and export a backup before changing device or browser.","#/settings","Open Data & sync"]
];
function shell(){
 return '<div class="pilot-shell"><header class="pilot-mast"><div class="eyebrow">FIELDWORK / LEARNER GUIDE</div><h1>Make the first piece of work.</h1><p>Try the loop from choosing a path to saving real evidence, or jump straight to the help you need.</p><div class="pilot-mast-links"><a href="#pilot-help" data-pilot-jump>Help by task '+arrow+'</a><a href="#pilot-feedback" data-pilot-jump>Leave feedback '+arrow+'</a></div></header><section class="pilot-walk" aria-label="Interactive product tour" id="pilot-tour"><div data-pilot-step></div></section><section class="pilot-help" id="pilot-help" tabindex="-1" aria-labelledby="pilot-help-title"><div class="eyebrow">THE REFERENCE DESK</div><h2 id="pilot-help-title">Help by task</h2><div class="pilot-tasks">'+tasks.map(([name,description,path,label],i)=>'<article class="pilot-task"><span class="pilot-task-number" aria-hidden="true">0'+(i+1)+'</span><div><h3>'+esc(name)+'</h3><p>'+esc(description)+'</p></div><a href="'+path+'" data-pilot-route>'+esc(label)+arrow+'</a></article>').join("")+'</div></section><section class="pilot-private" aria-labelledby="pilot-private-title"><div class="eyebrow">YOUR DATA</div><h2 id="pilot-private-title">Know where your work is saved.</h2><p>Standalone builds save work in this browser profile. Hosted account storage and sync, when available, are shown in Data &amp; sync. A private browser session or cleared browser data can erase device-only work.</p><dl class="pilot-data-types"><div><dt>Workspace backup</dt><dd>Keep this file private. It can include progress, drafts, notes and tracked applications. Import can replace current work; review the import prompt first.</dd></div><div><dt>Portfolio export</dt><dd>Made for sharing. It includes selected projects and evidence but leaves out private applications and interview notes. Read it before sharing: any links and text you wrote into evidence can still identify you.</dd></div><div><dt>Feedback draft</dt><dd>Not sent or saved by the guide. Copy or download it only if you choose to share it yourself.</dd></div></dl>'+link("#/settings","Check storage and backups")+'</section><section class="pilot-feedback" id="pilot-feedback" tabindex="-1" aria-labelledby="pilot-feedback-title"><div class="eyebrow">PILOT FEEDBACK / PRIVATE DRAFT</div><h2 id="pilot-feedback-title">What got in your way?</h2><p>Write what you tried and what happened. Nothing is submitted or saved by this page. Copy or download the draft if you want to share it yourself.</p><form data-pilot-feedback><div class="pilot-fields"><div><label for="pilot-category">Category</label><select id="pilot-category" name="category" required>'+option(categories,"Choose a category")+'</select></div><div><label for="pilot-page">Page</label><select id="pilot-page" name="page" required>'+option(pages,"Choose a page")+'</select></div></div><label for="pilot-comment">What happened?</label><textarea id="pilot-comment" name="comments" aria-describedby="pilot-comment-hint" required maxlength="1500" rows="4" placeholder="I expected… Instead…"></textarea><p class="pilot-hint" id="pilot-comment-hint">Don’t include contact details, credentials, or private links.</p><div class="actions pilot-actions"><button class="button primary" type="submit" name="action" value="copy">Copy draft</button><button class="button secondary" type="submit" name="action" value="download">Download draft (.txt)</button></div><p class="pilot-feedback-status" role="status" aria-live="polite" data-pilot-feedback-status></p><div data-pilot-copy-fallback hidden><label for="pilot-copy-text">Select and copy this draft</label><textarea id="pilot-copy-text" rows="5" readonly></textarea></div></form></section></div>';
}
function walk(s){
 const t=catalogue[s.path];
 const names=["Discover","Study","Save proof"];
 const counter=s.skipped?"Tour skipped":s.complete?"Tour finished":"Step "+(s.step+1)+" of "+names.length;
 const progress='<ol class="pilot-steps" aria-label="Tour progress">'+names.map((x,i)=>'<li'+(i===s.step&&!s.complete&&!s.skipped?' aria-current="step"':'')+'><b aria-hidden="true">0'+(i+1)+'</b> '+x+'</li>').join("")+'</ol>';
 let title, body, cta;
 if(s.complete||s.skipped){
  title=s.complete?"Now try it in your own workspace.":"Start whenever you’re ready.";
  body='<p>'+(s.complete?'The example didn’t record progress. Try the actual curriculum or keep exploring.':'Keep this guide nearby and return to the example at any time.')+'</p>';
  cta='<div class="actions">'+link(s.complete?'#/path/'+s.path+'/learn':'#/atlas',s.complete?"Open the curriculum":"Discover paths","primary")+'<button class="button ghost" type="button" data-pilot-action="restart">Restart tour</button></div>';
 }else if(s.step===0){
  title="Pick the work, not just the title.";
  body='<p>The Discover atlas lets you search skills and compare paths. Choose one of these example paths to see the kind of assignment it leads to.</p><fieldset class="pilot-paths"><legend>Pick an example path</legend>'+Object.keys(catalogue).map(id=>'<label class="pilot-path"><input type="radio" name="pilot-path" value="'+id+'"'+(id===s.path?' checked':'')+'><span><strong>'+esc(catalogue[id].name)+'</strong><small>'+esc(catalogue[id].skill)+'</small></span></label>').join("")+'</fieldset>';
  cta='<div class="actions">'+link("#/atlas","Open Discover","ghost")+'<button class="button primary" type="button" data-pilot-action="next">Next: see a lesson</button></div>';
 }else if(s.step===1){
  title="Read an assignment before you start.";
  body='<p>The curriculum describes the work to do and what counts as proof. Open the assignment below, just as you would in your path.</p><details class="pilot-lesson"><summary>'+esc(t.lesson)+'</summary><div><p>'+esc(t.task)+'</p><p><strong>Evidence to produce:</strong> '+esc(t.proof)+'</p></div></details>';
  cta='<div class="actions"><button class="button secondary" type="button" data-pilot-action="back">Back</button><button class="button primary" type="button" data-pilot-action="next">Next: record proof</button></div>';
 }else{
  title="Save work you can explain.";
  body='<p>Write down what changed and how you checked it. A proof note finishes an actual checkpoint, but the sample below won’t change your progress.</p><div class="pilot-proof"><label for="pilot-example-proof">Example proof for '+esc(t.lesson.toLowerCase())+'</label><textarea id="pilot-example-proof" rows="3" maxlength="360" placeholder="Describe a result and the evidence that supports it">'+esc(s.note)+'</textarea><button class="button ghost" type="button" data-pilot-action="example">Insert a sample note</button></div>';
  cta='<div class="actions"><button class="button secondary" type="button" data-pilot-action="back">Back</button><button class="button primary" type="button" data-pilot-action="finish">Finish tour</button></div>';
 }
 return '<div class="pilot-walk-head"><span class="eyebrow">INTERACTIVE TOUR / '+esc(counter)+'</span>'+(!s.complete&&!s.skipped?'<button type="button" class="button ghost" data-pilot-action="skip">Skip tour</button>':'')+'</div>'+progress+'<div class="pilot-walk-body"><h2 id="pilot-current-title" tabindex="-1">'+esc(title)+'</h2>'+body+cta+'</div>';
}
function draft(category,page,comments){
 return ["Fieldwork learner feedback","Category: "+category,"Page: "+page,"","What happened:",comments,""].join("\n");
}
function mount(host, options={}){
 if(!host||typeof host.querySelector!=="function")return ()=>{};
 mounts.get(host)?.abort();const controller=new AbortController();mounts.set(host,controller);
 const listen=(e,fn)=>host.addEventListener(e,fn,{signal:controller.signal});
 const s={step:0,path:"backend",note:"",complete:false,skipped:false};
 host.innerHTML=shell();
 const place=host.querySelector("[data-pilot-step]");
 const draw=(focus=false)=>{place.innerHTML=walk(s);if(focus)host.querySelector("#pilot-current-title")?.focus();};
 draw();
 listen("click",e=>{
  const button=e.target.closest?.("[data-pilot-action]");
  if(button){
   const action=button.dataset.pilotAction;
   if(action==="example"){s.note=catalogue[s.path].note;const input=host.querySelector("#pilot-example-proof");input.value=s.note;input.focus();return;}
   if(action==="skip")s.skipped=true;
   else if(action==="restart"){s.step=0;s.complete=false;s.skipped=false;s.note="";}
   else if(action==="finish")s.complete=true;
   else if(action==="back")s.step=Math.max(0,s.step-1);
   else if(action==="next")s.step=Math.min(2,s.step+1);
   draw(true);return;
  }
  const jump=e.target.closest?.("[data-pilot-jump]");
  if(jump){e.preventDefault();const id=jump.getAttribute("href");const target=host.querySelector(id);target?.focus();target?.scrollIntoView({block:"start"});return;}
  const route=e.target.closest?.("[data-pilot-route]");
  if(route&&typeof options.navigate==="function"&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();options.navigate(route.getAttribute("href"));}
 });
 listen("change",e=>{if(e.target.name==="pilot-path"&&Object.hasOwn(catalogue,e.target.value)){if(s.path!==e.target.value)s.note="";s.path=e.target.value;}});
 listen("input",e=>{
  if(e.target.id==="pilot-example-proof")s.note=e.target.value;
  if(e.target.id==="pilot-comment")e.target.setCustomValidity("");
 });
 listen("submit",async e=>{
  const form=e.target.closest?.("form[data-pilot-feedback]");
  if(!form)return;
  e.preventDefault();
  const {category,page,comments}=form.elements;
  const status=form.querySelector("[data-pilot-feedback-status]");
  const fallback=form.querySelector("[data-pilot-copy-fallback]");
  fallback.hidden=true;
  const text=comments.value.trim().slice(0,1500);
  if(!categories.includes(category.value)||!pages.includes(page.value)||!text){
   if(!text){comments.setCustomValidity("Write a short note before exporting a draft.");comments.reportValidity();}
   else status.textContent="Choose a category and page before exporting the draft.";
   return;
  }
  const body=draft(category.value,page.value,text);
  if(!["copy","download"].includes(e.submitter?.value))return;
  if(e.submitter.value==="download"){
   try{const url=URL.createObjectURL(new Blob([body],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.download="fieldwork-feedback.txt";a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent="Draft download started. Nothing has been sent.";}
   catch{status.textContent="Download unavailable. Use Copy draft instead.";}
   return;
  }
  try{if(!navigator.clipboard?.writeText)throw Error("Clipboard unavailable");await navigator.clipboard.writeText(body);status.textContent="Draft copied. Nothing has been sent.";}
  catch{const field=fallback.querySelector("textarea");fallback.hidden=false;field.value=body;field.focus();field.select();status.textContent="Clipboard access was blocked. Copy the selected text manually.";}
 });
 return ()=>{controller.abort();mounts.delete(host);};
}
window.FieldPilot = {mount};
})();

