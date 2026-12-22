/* Fieldwork Career Desk — planning templates, not a job feed. */
(function(root){
"use strict";
const e=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const list=x=>Array.isArray(x)?x:[];
const VALID=new Set(["overview","learn","lab","projects","career"]);
const CAP=[1,3,5];
// Work scope examples: the time-budget selector never gates a career horizon.
const ladder={
 backend:["Test a small endpoint change with a reviewer.","Own a feature from data migration to monitoring and rollback.","Agree a cross-service migration plan; mentor reviewers and measure the outcome."],
 fde:["Map a sample payload and test its rejection rules with a reviewer.","Own one customer integration through acceptance, deployment and handoff.","Align teams on a repeatable rollout; turn recurring exceptions into a reusable pattern."],
 ai:["Reproduce a baseline and explain one held-out failure with guidance.","Own evaluation, fallback, cost and monitoring for one model-backed feature.","Align product and platform teams on release criteria and a quality regression policy."],
 data:["Implement a tested transform at a clearly stated data grain.","Own an incremental dataset, quality checks, consumer contract and recovery plan.","Coordinate a cross-team data-model migration with lineage and reversible cutover."],
 platform:["Write a repeatable deployment check and rehearse a local rollback.","Own a service’s reliability signal, alert and tested recovery procedure.","Help multiple teams adopt release guardrails with measurable service outcomes."],
 security:["Verify one permission rule in a synthetic app and document the result.","Own a reviewable control and its exceptions, regression tests and remediation follow-up.","Align product teams on a protective policy, coach reviewers and track unresolved risks."],
 embedded:["Test a sensor state transition and log a timing trace with guidance.","Own timing, safe fallback and fault-recovery checks for one controller.","Coordinate interface contracts and safe system-level verification across firmware and hardware."]
};
function hash(mode,pathId,budget,stage){
 return "#/career?mode="+(mode==="grow"?"grow":"first")+
 (pathId?"&path="+encodeURIComponent(pathId):"")+
 (mode==="grow"?"&hours="+(CAP.includes(Number(budget))?Number(budget):3):[1,2,3,4,5].includes(Number(stage))?"&step="+Number(stage):"");
}
function context(ctx){
 const tracks=list(ctx.tracks), t=tracks.find(x=>x.id===ctx.pathId)||tracks.find(x=>x.id===ctx.state?.last)||tracks[0]||null;
 const mode=ctx.mode==="grow"?"grow":"first", b=Number(ctx.budget??ctx.hours);
 const stage=[1,2,3,4,5].includes(Number(ctx.stage))?Number(ctx.stage):1;
 return {tracks,t,mode,stage,budget:CAP.includes(b)?b:3,data:t?root.FieldCareerData?.[t.id]||null:null};
}
const pathLink=(id,tab,checkpoint)=>"#/path/"+encodeURIComponent(id)+"/"+(VALID.has(tab)?tab:"overview")+(tab==="learn"&&/^[0-2]-[0-1]$/.test(checkpoint||"")?"?checkpoint="+checkpoint:"");
const link=(h,label,c)=>'<a '+(c?'class="'+c+'" ':"")+'href="'+e(h)+'">'+e(label)+'</a>';
function itemSet(xs,format){return xs.length?xs.map(format).join(""):"";}
function sources(data){
 const rows=list(data).flatMap(x=>{
  try{const u=new URL(x.url);if(u.protocol!=="https:"||u.username||u.password)return [];return ['<li><a href="'+e(u.href)+'" rel="noopener noreferrer" target="_blank">'+e(x.title)+' <span aria-hidden="true">↗</span></a></li>'];}catch(_){return [];}
 });
 return rows.length?'<details class="career-references"><summary>Open source references</summary><ul>'+rows.join("")+'</ul></details>':"";
}
function starter(t,data){
 const d=data.first, roleTitles=list(d.roleTitles), signals=list(d.signals), terms=list(d.searchTerms);
 const extra=list(d.links).filter(x=>x.label&&VALID.has(x.tab)&&x.tab!=="career");
 const project=extra.find(x=>x.tab==="projects"), lesson=extra.find(x=>x.tab==="learn");
 const steps=[
  {verb:"Apply",time:"FIRST ACTION",detail:d.apply,href:pathLink(t.id,"career")+"?focus=applications",cta:"Open the career tracker"},
  {verb:"Show proof",time:"THIS WEEK",detail:d.proof,href:pathLink(t.id,project?.tab||lesson?.tab||"projects",lesson?.checkpoint),cta:project?"Open project studio":lesson?.label||"Open project studio"},
  {verb:"Rehearse an interview",time:"BEFORE A CALL",detail:d.interview,href:pathLink(t.id,"career")+"?focus=interview",cta:"Open interview notes"}
 ];
 return '<section class="career-first" aria-labelledby="career-plan-title"><header class="career-section-head"><p class="eyebrow">THREE STEPS / FIRST ROLE</p><h2 id="career-plan-title">Apply while you’re learning</h2><p>Use this as a starting plan, not as a list of eligibility requirements.</p></header>'+
 '<ol class="career-steps">'+steps.map((s,i)=>'<li><span class="career-step-no" aria-hidden="true">0'+(i+1)+'</span><div><p class="eyebrow">'+s.time+'</p><h3>'+s.verb+'</h3><p>'+e(s.detail)+'</p>'+(i===0?'<div class="career-targets"><h4>Example job titles</h4><ul>'+itemSet(roleTitles,x=>'<li>'+e(x)+'</li>')+'</ul>'+(terms.length?'<p><strong>Try searching for:</strong> '+terms.map(e).join(' · ')+'</p>':'')+'<p class="career-muted">Search examples, not live jobs or eligibility rules. Choose a location or remote filter on the job site, and verify each posting on the employer’s careers page.</p></div>':"")+link(s.href,s.cta,i===0?"button primary":"button secondary")+(i===0?(root.FieldApplicationBrief?.view(t.id)||""):i===1?'<p class="career-zero"><strong>Nothing to show yet?</strong> Start small with '+link(pathLink(t.id,"learn","0-0"),t.levels?.[0]?.checkpoints?.[0]?.title||"the first guided exercise")+'. Keep the result only after you have done it. You can look for internships in parallel.</p>':"")+'</div></li>').join("")+'</ol>'+
 '<div class="career-signal"><section><p class="eyebrow">COMPARE / REQUIREMENTS</p><h3>Useful signals, not requirements</h3><ul>'+itemSet(signals,x=>'<li>'+e(x)+'</li>')+'</ul></section></div>'+
 (extra.length?'<nav class="career-related" aria-label="Related workbench actions">'+itemSet(extra,x=>link(pathLink(t.id,x.tab,x.checkpoint),x.label,"button ghost"))+'</nav>':"")+'</section>';
}
function growPlan(t,data,hours){
 const d=data.grow;
 const compact="Write down the result or blocker. Stop here if you run out of time; don’t claim the experiment is complete.";
 const blocks=[
  {title:"Try the smallest useful change",time:hours===1?"45 min":hours===3?"60 min":"90 min",detail:d.small},
  ...(hours>=3?[{title:"Stretch the change",time:hours===3?"90 min":"120 min",detail:d.stretch}]:[]),
  ...(hours>=5?[{title:"Draft a reviewable proposal",time:"60 min",detail:"Outline one change that would move you toward the longer-term direction below. Name an owner, one trade-off, and how you would verify success. Do not schedule or ship the change in this block."}]:[]),
  {title:hours===1?"Capture one observation":"Check your results",time:hours===1?"15 min":"30 min",detail:hours===1?compact:d.verify}
 ];
 return '<section class="career-grow" aria-labelledby="career-plan-title"><header class="career-section-head"><p class="eyebrow">SKILL PRACTICE / WHILE WORKING</p><h2 id="career-plan-title">Use one work problem to go deeper</h2><p>'+e(d.focus)+'</p></header>'+
 '<ol class="career-steps career-grow-steps">'+blocks.map((x,i)=>'<li><span aria-hidden="true" class="career-step-no">0'+(i+1)+'</span><div><p class="eyebrow">SUGGESTED · '+e(x.time)+'</p><h3>'+e(x.title)+'</h3><p>'+e(x.detail)+'</p></div></li>').join("")+'</ol>'+
 '<p class="career-muted">Use a project you own or have permission to work on, or use a toy dataset. Time blocks are suggestions, not guarantees. Keep employer data and code out of public artifacts.</p>'+
 '<div class="actions career-related">'+link(pathLink(t.id,"projects"),"Open project studio","button primary")+link(pathLink(t.id,"learn"),"Open the curriculum","button secondary")+'</div>'+
 '<section class="career-scope" aria-labelledby="career-scope-title"><p class="eyebrow">LONGER TERM / INDEPENDENT OF HOURS</p><h3 id="career-scope-title">How ownership can grow</h3><dl>'+["Entry / intern · deliver with review","Mid-level · own a reliable change","Senior · guide work across teams"].map((stage,i)=>'<div><dt>'+e(stage)+'</dt><dd>'+e((ladder[t.id]||[])[i]||"")+'</dd></div>').join("")+'</dl><p>These are examples of responsibility, not job requirements or a promotion promise. Titles vary by employer.</p></section></section>';
}
function view(ctx){
 const {tracks,t,mode,budget,data,stage}=context(ctx);
 const zero=mode==="first"&&t&&typeof root.FieldZero?.view==="function"?root.FieldZero.view({tracks,t,data,stage}):null;
 if(zero)return zero+(data?sources(data.sources):"");
 if(!t)return '<section class="career-guide"><h1>Career guide</h1><p>No paths are available right now.</p></section>';
 return '<section class="career-guide" aria-labelledby="career-title"><header class="career-guide-head"><div><p class="eyebrow">FIELDWORK / CAREER GUIDE</p><h1 id="career-title">'+(mode==="first"?"Your first role.":"Grow on the job.")+'</h1><p>'+(mode==="first"?(zero?"Start with the basics. Build proof you can explain, then prepare and apply when you’re ready.":"Find a real opening, show what you can do, and apply this week."):"Keep learning around your work. Choose one experiment and a realistic weekly budget.")+'</p></div></header>'+
 '<div class="career-setup"><nav class="career-modes" aria-label="Career stage">'+
 '<a href="'+e(hash("first",t.id,null,zero?stage:null))+'" '+(mode==="first"?'aria-current="page" ':'')+'>Get your first role</a>'+
 '<a href="'+e(hash("grow",t.id,budget))+'" '+(mode==="grow"?'aria-current="page" ':'')+'>Grow while working</a></nav>'+
 '<div class="career-filters"><div><label for="career-path">Engineering path</label><select id="career-path" data-career-path>'+tracks.map(x=>'<option value="'+e(x.id)+'" '+(t.id===x.id?'selected':'')+'>'+e(x.name)+'</option>').join("")+'</select></div>'+
 (mode==="grow"?'<div><label for="career-budget">Hours this week</label><select id="career-budget" data-career-budget>'+CAP.map(x=>'<option value="'+x+'" '+(x===budget?'selected':'')+'>'+x+(x===1?' hour':' hours')+'</option>').join("")+'</select></div>':"")+'</div>'+(mode==="first"&&!zero&&data?.first?.searchTerms?.[0]?'<div class="career-search-now"><a class="career-job-source" href="https://www.linkedin.com/jobs/search/?keywords='+e(encodeURIComponent(data.first.searchTerms[0]))+'" target="_blank" rel="noopener noreferrer">Find internship openings on LinkedIn ↗</a><small>External search. Choose your location and verify the employer’s posting.</small></div>':"")+'</div>'+
 (zero||(data?.[mode]?(mode==="first"?starter(t,data):growPlan(t,data,budget)):'<section class="career-first"><h2>Open the workbench for this path</h2><p>Use the existing tracker, lesson activities and project studio.</p>'+link(pathLink(t.id,"career"),"Open career tracker","button primary")+'</section>'))+
 (data?sources(data.sources):"")+'</section>';
}
function onChange(ev,ctx){
 const el=ev.target,{tracks,t,mode,budget,stage}=context(ctx);
 if(!t)return false;
 let url="";
 if(el?.matches?.("[data-career-path]")&&tracks.some(x=>x.id===el.value))url=hash(mode,el.value,budget,root.FieldZero?.view?stage:null);
 else if(el?.matches?.("[data-career-budget]")&&mode==="grow"&&CAP.includes(Number(el.value)))url=hash(mode,t.id,Number(el.value));
 if(!url)return false;
 if(typeof ctx.navigate==="function")ctx.navigate(url);
 else if(root.location)root.location.hash=url;
 return true;
}
function mount(host,ctx){
 if(!host)return ()=>{};
 host.innerHTML=view(ctx);
 const route=e=>onChange(e,ctx);
 host.addEventListener("change",route);
 return ()=>host.removeEventListener("change",route);
}
root.FieldCareer={mount,view,onChange,hash};
})(typeof window==="object"?window:globalThis);
