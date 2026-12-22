/* Fieldwork Atlas: browse, compare, onboarding and the local learner dashboard. */
(() => {
"use strict";
const meta={
 backend:{icon:"BE",interest:"Ship useful software",setting:"software",skills:["HTTP","SQL","REST APIs","transactions","testing","CI"],prereq:"Basic programming, Git and a willingness to learn SQL.",outcome:"Ship a tested API and explain its data and failure handling."},
 fde:{icon:"FD",interest:"Solve customer integration problems",setting:"software",skills:["webhooks","authentication","integrations","idempotency","rollout","debugging"],prereq:"HTTP and JSON basics; practice asking clarifying questions.",outcome:"Deliver a reliable integration and hand off an operator runbook."},
 ai:{icon:"AI",interest:"Evaluate models against real needs",setting:"data",skills:["Python","machine learning","metrics","evaluation","retrieval","RAG","inference"],prereq:"Python, data handling and introductory statistics.",outcome:"Deploy a small model-backed system with evaluation and known failure cases."},
 data:{icon:"DE",interest:"Make data trustworthy and reusable",setting:"data",skills:["SQL","data models","ETL","ELT","lineage","orchestration","backfill"],prereq:"SQL queries and basic scripting; Git is helpful.",outcome:"Build a replayable pipeline with validation and traceable outputs."},
 platform:{icon:"SR",interest:"Keep production services dependable",setting:"production",skills:["Linux","containers","Kubernetes","observability","CI/CD","SLO","cloud"],prereq:"Shell basics, Git and a basic understanding of services and networking.",outcome:"Deploy, monitor and recover a service with measurable reliability goals."},
 security:{icon:"SE",interest:"Design systems with defensible controls",setting:"production",skills:["least privilege","IAM","access control","threat modeling","audit logs","secure design"],prereq:"HTTP and identity basics; start with access-control fundamentals.",outcome:"Implement and test scoped permissions; document the controls and safeguards."},
 embedded:{icon:"ER",interest:"Make software work with real hardware",setting:"hardware",skills:["C","C++","microcontrollers","sensors","simulation","ROS","timing"],prereq:"Basic C or C++ and the willingness to use a simulator or sensor.",outcome:"Demonstrate a sensor-driven application with a clear stale-data state."}
};
const settings=[["all","All paths"],["software","Product & integrations"],["data","Data & models"],["production","Reliability & secure systems"],["hardware","Hardware & devices"],["saved","Bookmarked"]];
const ui={query:"",filter:"all",compare:[]};
const array=x=>Array.isArray(x)?x:[];
const trackInfo=t=>meta[t.id]||{icon:"EN",interest:t.tagline,setting:"software",skills:[],prereq:"Start with the first foundation checkpoint.",outcome:t.tagline};
const obj=o=>o&&typeof o==="object"&&!Array.isArray(o);
function prefs(ctx){const s=ctx.state;if(!obj(s.prefs))s.prefs={};if(!Array.isArray(s.prefs.shortlist))s.prefs.shortlist=[];return s.prefs;}
function lookup(ctx,id){return ctx.tracks.find(t=>t.id===id);}
function isSaved(ctx,t){return prefs(ctx).shortlist.includes(t.id);}
function words(query){return String(query??"").toLowerCase().trim().split(/\s+/).filter(Boolean);}
function relevant(ctx,t,query,filter){
 const m=trackInfo(t);
 if(filter==="saved"&&!isSaved(ctx,t))return false;
 if(filter!=="all"&&filter!=="saved"&&m.setting!==filter)return false;
 const text=[t.id,t.name,t.short,t.tagline,t.description,...array(t.roles),...m.skills,...array(t.skills),...array(t.levels).flatMap(l=>l.checkpoints.map(c=>c.title))].join(" ").toLowerCase();
 return words(query).every(w=>text.includes(w));
}
function alias(ctx,t,tab){return (!tab||tab==="overview")&&window.FieldCurriculumGuides?.[t.id]?"#/curriculum?path="+encodeURIComponent(t.id):ctx.path(t,tab);}
function label(ctx,t){return ctx.idx(t);}
function stat(ctx,t){return (Math.min(ctx.done(t),ctx.tot(t))||0)+" / "+ctx.tot(t);}
function stage(ctx,t){let b=ctx.book(t.id);return t.levels.flatMap((l,i)=>l.checkpoints.map((c,j)=>({id:i+"-"+j,level:l.name,title:c.title,task:c.task}))).find(cp=>!b.checks?.[cp.id]);}
function nextPath(ctx){
 const sprint=ctx.state.settings?.planner; const planned=sprint?.planning?lookup(ctx,sprint.path):null;
 const pinned=lookup(ctx,prefs(ctx).interest), active=lookup(ctx,ctx.state.last);
 const touched=ctx.tracks.filter(t=>{const b=ctx.book(t.id);return Boolean(ctx.done(t)||b.project||b.evidence?.length||b.applications?.length||b.quiz!==null&&b.quiz!==undefined||Object.values(b.fits||{}).some(Boolean)||Object.keys(b.interviews||{}).length);});
 return {t:planned||(active&&touched.includes(active)?active:null)||pinned||touched[0]||null,touched};
}
function intro(ctx,k,title,copy){return '<div class="section-head"><div><div class="eyebrow">'+ctx.esc(k)+'</div><h1>'+ctx.esc(title)+'</h1><p class="lede">'+ctx.esc(copy)+'</p></div></div>';}
const attr=(ctx,s)=>ctx.esc(s);
function mark(ctx,t){
 const value=isSaved(ctx,t);
 return '<button type="button" class="button ghost" data-atlas-save="'+attr(ctx,t.id)+'" aria-pressed="'+value+'" aria-label="'+attr(ctx,(value?"Remove bookmark: ":"Bookmark: ")+t.name)+'">'+(value?"Bookmarked":"Bookmark")+'</button>';
}
function compareButton(ctx,t){
 const on=ui.compare.includes(t.id);
 return '<button type="button" class="button ghost" data-atlas-compare="'+attr(ctx,t.id)+'" aria-pressed="'+on+'" aria-label="'+attr(ctx,(on?"Remove from comparison: ":"Add to comparison: ")+t.name)+'">'+(on?"Added to compare":"Compare")+'</button>';
}
const plainRole={backend:"Build the code that accepts a request, saves an order, and shows the result.",fde:"Connect a customer’s existing tools so they can exchange information reliably.",ai:"Build a feature that uses a model, and test when its answers can be trusted.",data:"Turn messy files and events into tables people can use and check.",platform:"Keep a service running, spot trouble, and help the team recover.",security:"Decide who may read or change information, then check those rules work.",embedded:"Write software that reads a sensor, handles a fault, and controls a device."};
function directoryCard(ctx,t){
 const m=trackInfo(t);
 return '<article class="atlas-track" data-path-id="'+t.id+'"><a href="'+attr(ctx,alias(ctx,t))+'" class="track-card"><div class="track-top"><span class="track-id">PATH / '+label(ctx,t)+'</span><span class="track-icon" aria-hidden="true">'+(ctx.pict?ctx.pict(t,36):m.icon)+'</span></div><h3 class="track-title">'+ctx.esc(t.name)+'</h3><p class="track-summary">'+ctx.esc(plainRole[t.id]||t.tagline)+'</p><div class="tags">'+m.skills.slice(0,3).map(x=>'<span class="tag">'+ctx.esc(x)+'</span>').join("")+'</div><div class="track-foot"><span>'+(window.FieldCurriculumGuides?.[t.id]?window.FieldCurriculumGuides[t.id].gates.length+' learning stages · View path':stat(ctx,t)+' checkpoints')+'</span><b aria-hidden="true">↗</b></div></a><div class="atlas-track-actions">'+mark(ctx,t)+compareButton(ctx,t)+'</div></article>';
}
function find(ctx){
 return ctx.tracks.filter(t=>relevant(ctx,t,ui.query,ui.filter));
}
function grid(ctx,results){
 return results.length?results.map(t=>directoryCard(ctx,t)).join(""):'<div class="panel"><h3>No paths match</h3><p>Clear a filter or try searching by a role or skill, such as SQL, sensors or integrations.</p><button type="button" class="button secondary" data-atlas-clear>Clear search and filter</button></div>';
}
function count(ctx,results){return results.length+" of "+ctx.tracks.length+" paths";}
function compareLink(ctx){
 const n=ui.compare.length;
 return n>=2?ctx.action("#/compare","Compare selected paths ("+n+")","primary"):'<p class="atlas-results">'+(n===1?"1 selected. Add one more path to compare.":"Select two or three paths to compare.")+'</p>';
}
let sampleDeliveries=0;
function sampleStatus(){
 return sampleDeliveries===0?"Ready. Deliver the webhook to create the partner order.":sampleDeliveries===1?"Order created. If the acknowledgment is lost, the partner may send the same event again.":"Duplicate ignored: this event ID already created an order.";
}
function sample(ctx){
 const fde=lookup(ctx,"fde");
 return '<section class="atlas-live" aria-labelledby="atlas-live-title"><div class="specimen-caption"><span class="eyebrow">BENCH TEST / 01</span><span class="specimen-light">Interactive</span></div><div class="sample-plate" aria-hidden="true">'+(window.FieldVisuals?.plate?.()||'')+'</div><h2 id="atlas-live-title">One event, two deliveries.</h2><p>Deliver this order, then replay it. Does the system create it twice?</p><dl class="atlas-live-metrics"><div><dt>Event ID</dt><dd><code>evt-order-001</code></dd></div><div><dt>Deliveries</dt><dd id="atlas-live-deliveries">'+sampleDeliveries+'</dd></div><div><dt>Orders created</dt><dd id="atlas-live-orders">'+(sampleDeliveries>0?1:0)+'</dd></div></dl><p id="atlas-live-log" class="atlas-live-log" aria-live="polite" aria-atomic="true">'+sampleStatus()+'</p><div class="atlas-live-actions actions"><button type="button" class="button primary" data-atlas-deliver>'+ (sampleDeliveries?"Replay same event":"Deliver event")+'</button><button type="button" class="button ghost" data-atlas-reset'+(sampleDeliveries?'':' disabled')+'>Reset</button></div>'+(fde?'<a class="atlas-live-link" href="'+attr(ctx,alias(ctx,fde,"lab"))+'">Open full practice lab <span aria-hidden="true">↗</span></a>':'')+'</section>';
}
function home(ctx){
 if(window.FieldHomeState&&window.FieldWelcome&&window.FieldReturning){
  if(window.FIELDWORK_HOSTED&&window.FieldworkSync?.status?.().mode==="loading")return '<section id="home-restore" class="home-restore" aria-live="polite"><div class="eyebrow">FIELDWORK / ENGINEERING CAREERS</div><h1>Opening your workspace…</h1><p>Checking whether you have saved progress.</p>'+ctx.action("#/start","Preview the beginner introduction","secondary")+'</section>';
  const returning=window.FieldHomeState.resolve(ctx.tracks,ctx.state);
  return returning.returning?window.FieldReturning.home(ctx,returning):window.FieldWelcome.home(ctx);
 }
 const next=nextPath(ctx);
 const cp=next.t&&stage(ctx,next.t);
 const start=next.t?ctx.action(cp?alias(ctx,next.t,"learn")+"?checkpoint="+cp.id:alias(ctx,next.t,"projects"),cp?"Continue learning":"Open project studio"):ctx.action("#/explore","Find a starting path");
 const today=window.FieldToday?.choose(ctx);
 const hasPlan=Boolean(ctx.state.settings?.planner?.planning),activeSession=window.FieldRhythm?.summary(ctx.tracks,ctx.state).active[0];
 return '<section class="hero"><div class="hero-copy"><div class="eyebrow">THE FIELD MANUAL &nbsp;/&nbsp; PRACTICE SERIES</div><h1>Engineering<br><em>in practice.</em></h1><p class="lede">Find the engineering work you like doing. Run an experiment, test a decision, and keep the evidence you can show.</p><div class="actions">'+(today?ctx.action(today.href,today.label):activeSession?ctx.action("#/session?path="+activeSession.path,"Resume practice session"):next.t?start:ctx.action("#/plan","Build a study plan"))+ctx.action("#/atlas","Browse all paths","secondary")+'</div><p class="start-leadin">'+(hasPlan?'<a class="start-path" href="#/plan">View your study plan →</a>':'<a class="start-path" href="#/plan">Plan your week →</a> &nbsp; <a class="start-path" href="#/explore">Find a path →</a>')+'</p></div>'+sample(ctx)+'</section><ol class="manual-cadence" aria-label="How Fieldwork works"><li><span>01</span> Pick a path</li><li><span>02</span> Run a field test</li><li><span>03</span> Record the evidence</li></ol><section class="manual-directory" aria-labelledby="atlas-landing-label"><div class="section-head"><div><div class="eyebrow">INDEX / 01–07</div><h2 id="atlas-landing-label">The path catalogue</h2></div><p>Switch paths at any time. Each one keeps its own progress.</p></div><div class="manual-index">'+ctx.tracks.map(t=>ctx.card(t)).join("")+'</div></section>';
}
function browse(ctx){
 const results=find(ctx);
 return intro(ctx,"EXPLORE / SEVEN ENGINEERING PATHS","Choose your path","Start with the kind of work you want to try. Open a path to see its first lesson, what you’ll build, and what beginners need.")+
 '<p class="atlas-path-hint"><a href="#/explore">Not sure? Choose by interest →</a></p><div class="atlas-controls"><div><label for="atlas-search">Search paths, roles or skills</label><input type="search" id="atlas-search" data-atlas-search value="'+attr(ctx,ui.query)+'" maxlength="120" autocomplete="off" placeholder="Try SQL, APIs or robotics" aria-describedby="atlas-count"></div><div><label for="atlas-filter">Filter paths</label><select id="atlas-filter" data-atlas-filter>'+settings.map(([k,v])=>'<option value="'+k+'"'+(ui.filter===k?' selected':'')+'>'+v+'</option>').join("")+'</select></div></div><div class="section-head"><p class="atlas-results" id="atlas-count" role="status" aria-live="polite">'+count(ctx,results)+'</p><div id="atlas-compare-link">'+compareLink(ctx)+'</div></div><p id="atlas-compare-feedback" class="atlas-results" hidden></p><div id="atlas-results" class="track-grid">'+grid(ctx,results)+'</div>';
}
function compare(ctx){
 const selected=ui.compare.map(id=>lookup(ctx,id)).filter(Boolean);
 const choose='<div class="actions">'+ctx.action("#/atlas","Back to path atlas","secondary")+'</div>';
 if(selected.length<2)return intro(ctx,"02 / SIDE BY SIDE","Compare paths","Choose two or three paths from the directory.")+choose+'<div class="panel"><h2>Add at least two paths</h2><p>Use the Compare button on any path card.</p></div>';
 return intro(ctx,"02 / SIDE BY SIDE","Compare paths","Start with the work that you would most enjoy repeating, not just the title.")+choose+
 '<div class="atlas-comparison">'+selected.map(t=>{const m=trackInfo(t);const c=t.levels[0]?.checkpoints[0];return '<section class="panel"><div class="eyebrow">PATH / '+label(ctx,t)+'</div><h2>'+ctx.esc(t.name)+'</h2><p>'+ctx.esc(t.description)+'</p><dl><dt><strong>Role fit</strong></dt><dd>'+ctx.esc(t.fit?.[0]||m.interest)+'</dd><dt><strong>Useful prerequisites</strong></dt><dd>'+ctx.esc(t.prerequisites?.join?.(", ")||m.prereq)+'</dd><dt><strong>First assignment</strong></dt><dd>'+ctx.esc(c?.title)+'</dd><dt><strong>Project options</strong></dt><dd><ul>'+t.projects.map(p=>'<li>'+ctx.esc(p.name)+'</li>').join("")+'</ul></dd><dt><strong>What you can show</strong></dt><dd>'+ctx.esc(m.outcome)+'</dd></dl><div class="actions">'+ctx.action(alias(ctx,t),"Explore path")+'<button type="button" class="button ghost" data-atlas-compare="'+attr(ctx,t.id)+'" aria-label="'+attr(ctx,"Remove "+t.name+" from comparison")+'">Remove</button></div></section>';}).join("")+'</div>';
}
function onboarding(ctx){
 const p=prefs(ctx);
 return intro(ctx,"FIELD TEST / START HERE","What would you like to build?","Pick a problem that appeals to you. You can start anywhere or change your mind without losing work.")+
 '<div class="actions">'+ctx.action("#/atlas","Skip to all paths","secondary")+(lookup(ctx,p.interest)?ctx.action(alias(ctx,lookup(ctx,p.interest)),"Continue exploring","secondary"):"")+'</div><div class="track-grid">'+ctx.tracks.map(t=>{const m=trackInfo(t),active=p.interest===t.id;return '<article class="panel"><div class="eyebrow">PATH / '+label(ctx,t)+'</div><h2>'+ctx.esc(m.interest)+'</h2><p>'+ctx.esc(t.tagline)+'</p><button type="button" class="button '+(active?'secondary':'primary')+'" data-atlas-interest="'+attr(ctx,t.id)+'" aria-pressed="'+active+'">'+(active?'Explore this match':'Start with this path')+'</button></article>';}).join("")+'</div>';
}
function dashboard(ctx){
 const p=prefs(ctx),n=nextPath(ctx),t=n.t,cp=t&&stage(ctx,t);
 const shortlist=ctx.tracks.filter(x=>isSaved(ctx,x));
 const profile=ctx.state.settings?.planner,planned=profile&&lookup(ctx,profile.path),invite='<aside class="sprint-invite"><div><div class="eyebrow">STUDY PLAN / YOUR PACE</div><h2>'+(planned?(profile.planning?'Your practice schedule':'A paused plan'):'Set a pace you can keep')+'</h2><p>'+(planned?ctx.esc(planned.short)+' · '+profile.days+' sessions × '+profile.minutes+' minutes.':'Choose a path and a weekly time budget. Your schedule links directly to unfinished work.')+'</p></div>'+ctx.action("#/plan",profile?"Open study plan":"Build a study plan","secondary")+'</aside>';
 const today=window.FieldToday?.view(ctx);
 const planLike=invite+'<section class="panel atlas-goal"><div class="eyebrow">DESK NOTE / YOUR GOAL</div><h2>This week</h2><label for="atlas-weekly-goal">One piece of work to finish</label><input id="atlas-weekly-goal" maxlength="180" value="'+attr(ctx,typeof p.goal==="string"?p.goal:"")+'" placeholder="E.g. Finish the first SQL checkpoint"><div class="actions"><button type="button" class="button secondary" data-atlas-goal>Save goal</button></div></section>';
 return intro(ctx,"DESK / IN PROGRESS","Learning desk",today?"Your next action, chosen from the work you have actually started.":"Your next assignment, your weekly intention, and a record of the work you can already show.")+
 (today?today+'<details class="desk-support"><summary>Weekly plan and personal goal</summary>'+planLike+'</details>':invite)+
 (window.FieldRhythm?window.FieldRhythm.render(ctx,{quiet:!!today}):"")+
 (today?'':'<div class="desk-pair"><section class="panel desk-lead"><div class="eyebrow">UP NEXT / ASSIGNMENT</div>'+(t&&cp?'<h2>'+ctx.esc(cp.title)+'</h2><p><strong>'+ctx.esc(t.name)+'</strong> · '+ctx.esc(cp.level)+'</p><p>'+ctx.esc(cp.task)+'</p>'+ctx.action(alias(ctx,t,"learn")+"?checkpoint="+cp.id,"Continue learning"):t?'<h2>'+ctx.esc(t.name)+' checkpoints complete</h2><p>Choose a project and assemble your evidence, or try another path.</p>'+ctx.action(alias(ctx,t,"projects"),"Open project studio"):'<h2>Choose a first path</h2><p>No saved learning activity yet. Try one short role exercise or look through the directory.</p>'+ctx.action("#/explore","Find a starting path"))+'</section>'+'<section class="panel atlas-goal"><div class="eyebrow">DESK NOTE / YOUR GOAL</div><h2>This week</h2><label for="atlas-weekly-goal">One piece of work to finish</label><input id="atlas-weekly-goal" maxlength="180" value="'+attr(ctx,typeof p.goal==="string"?p.goal:"")+'" placeholder="E.g. Finish the first SQL checkpoint"><div class="actions"><button type="button" class="button secondary" data-atlas-goal>Save goal</button></div></section>'+'</div>')+
 '<section class="panel desk-ledger"><div class="eyebrow">PROGRESS LEDGER</div><h2>Checkpoints completed</h2>'+ctx.tracks.map(x=>{const d=Math.min(ctx.done(x),ctx.tot(x)),max=ctx.tot(x);return '<div class="atlas-progress-row"><a href="'+attr(ctx,alias(ctx,x,"learn"))+'"><span class="desk-icon" aria-hidden="true">'+(ctx.pict?ctx.pict(x,24):'')+'</span>'+ctx.esc(x.name)+'</a><span>'+stat(ctx,x)+'</span><div class="progress" role="progressbar" aria-label="'+attr(ctx,x.name+" checkpoints complete")+'" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+d+'"><span style="width:'+Math.round(100*d/(max||1))+'%"></span></div></div>';}).join("")+'</section>'+
 '<section class="panel"><div class="eyebrow">SHORTLIST</div><h2>Bookmarked paths</h2>'+(shortlist.length?'<ul>'+shortlist.map(x=>'<li><a href="'+attr(ctx,alias(ctx,x))+'">'+ctx.esc(x.name)+'</a> '+mark(ctx,x)+'</li>').join("")+'</ul>':'<p>Nothing bookmarked yet. Save paths from the atlas to return to them here.</p>')+ctx.action("#/atlas","Open path atlas","secondary")+'</section>';
}
function workspace(ctx,mode){return mode==="compare"?compare(ctx):mode==="onboarding"||mode==="explore"?onboarding(ctx):browse(ctx);}
function mutate(ctx,msg,selector){ctx.updated(msg,selector);}
function onClick(event,ctx){
 const b=event.target.closest?.("button");
 if(!b)return false;const d=b.dataset;
 if(d.atlasDeliver!==undefined||d.atlasReset!==undefined){
  const reset=d.atlasReset!==undefined, deliver=document.querySelector("[data-atlas-deliver]"), resetButton=document.querySelector("[data-atlas-reset]");
  if(reset&&sampleDeliveries===0)return true;
  sampleDeliveries=reset?0:Math.min(sampleDeliveries+1,Number.MAX_SAFE_INTEGER);
  const log=document.getElementById("atlas-live-log"), deliveries=document.getElementById("atlas-live-deliveries"), orders=document.getElementById("atlas-live-orders");
  if(deliveries)deliveries.textContent=sampleDeliveries;
  if(orders)orders.textContent=sampleDeliveries>0?1:0;
  if(log)log.textContent=(reset?"Sample reset. ":sampleDeliveries+" "+(sampleDeliveries===1?"delivery. ":"deliveries. "))+sampleStatus();
  if(deliver)deliver.textContent=sampleDeliveries?"Replay same event":"Deliver event";
  if(resetButton)resetButton.disabled=!sampleDeliveries;
  if(reset)deliver?.focus();
  return true;
 }
 if(d.atlasSave!==undefined){
  const t=lookup(ctx,d.atlasSave);
  if(t){const p=prefs(ctx),on=isSaved(ctx,t);p.shortlist=on?p.shortlist.filter(i=>i!==t.id):[...p.shortlist,t.id];mutate(ctx,on?"Bookmark removed.":"Path bookmarked.",on&&ui.filter==="saved"?"#atlas-filter":'[data-atlas-save="'+t.id+'"]');}
  return true;
 }
 if(d.atlasCompare!==undefined){
  const t=lookup(ctx,d.atlasCompare);if(!t)return true;
  if(ui.compare.includes(t.id))ui.compare=ui.compare.filter(i=>i!==t.id);
  else if(ui.compare.length<3)ui.compare=[...ui.compare,t.id];
  else {const msg="Comparison is limited to three paths. Remove one before adding another.", feedback=document.getElementById("atlas-compare-feedback");if(feedback){feedback.textContent=msg;feedback.hidden=false;}ctx.notice(msg);return true;}
  const comparing=location.hash==="#/compare";
  mutate(ctx,ui.compare.length+" paths selected for comparison.",comparing?"#main":'[data-atlas-compare="'+t.id+'"]');return true;
 }
 if(d.atlasInterest!==undefined){
  const t=lookup(ctx,d.atlasInterest);if(t){location.hash=alias(ctx,t);}
  return true;
 }
 if(d.atlasClear!==undefined){ui.query="";ui.filter="all";mutate(ctx,"Search and filter cleared.","#atlas-search");return true;}
 if(d.atlasGoal!==undefined){const el=document.getElementById("atlas-weekly-goal");if(el){prefs(ctx).goal=el.value.trim().slice(0,180);mutate(ctx,prefs(ctx).goal?"Weekly goal saved.":"Weekly goal cleared.","#atlas-weekly-goal");}return true;}
 return false;
}
function onChange(event,ctx){
 const el=event.target;
 if(el.dataset.atlasSearch!==undefined&&event.type==="input")ui.query=el.value.slice(0,120);
 else if(el.dataset.atlasFilter!==undefined&&event.type==="change")ui.filter=settings.some(([key])=>key===el.value)?el.value:"all";
 else return false;
 const rs=find(ctx),result=document.getElementById("atlas-results"),status=document.getElementById("atlas-count");
 if(result)result.innerHTML=grid(ctx,rs);
 if(status)status.textContent=count(ctx,rs);
 return true;
}
window.FieldAtlas={home,discover:workspace,dashboard,onClick,onChange};
})();

