/* Fieldwork — guided session desk. Saves private observations but never changes checkpoint status. */
(function(root){
 "use strict";
 const BUDGETS=[15,30,60], LIMIT=12;
 const lessonPath=(id,key)=>"#/path/"+encodeURIComponent(id)+"/learn?checkpoint="+encodeURIComponent(key);
 const deskPath=id=>"#/session?path="+encodeURIComponent(id);
 const escape=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const cap=(value,limit)=>String(value??"").slice(0,limit);
 const time=()=>new Date().toISOString();
 // Scope unsubmitted notes to the verified in-memory workspace; a restore or account change starts a new scope.
 const draftScopes=new WeakMap();
 
 function subject(track,key){
  const match=typeof key==="string"&&/^([0-2])-([0-1])$/.exec(key);
  if(!match)return null;
  const i=Number(match[1]), j=Number(match[2]), level=track.levels?.[i], c=level?.checkpoints?.[j];
  if(!c)return null;
  const material=root.LEARNING?.[track.id]?.lessons?.[i*2+j];
  return {id:key,title:c.title,stage:level.name,first:material?.steps?.[0]||c.task||"",check:material?.check||c.proof||""};
 }
 function nextCheckpoint(track,pathState){
  for(let i=0;i<3;i++){for(let j=0;j<2;j++){
   const key=i+"-"+j, point=subject(track,key);
   if(point&&pathState?.checks?.[key]!==true)return point;
  }}
  return null;
 }
 function readSession(pathState){
  const s=pathState?.sessions;
  return {active:s?.active||null,history:Array.isArray(s?.history)?s.history.slice(0,LIMIT):[]};
 }
 function startSession(current,track,checkpoint,budget,started=time()){
  if(current.active||!subject(track,checkpoint)||!BUDGETS.includes(budget)||!validStamp(started))return null;
  return {active:{checkpoint,started,budget,working:"",next:""},history:current.history.slice(0,LIMIT)};
 }
 function updateSession(current,observation,next,finish,ended=time()){
  if(!current.active)return null;
  const active={...current.active,working:cap(observation,450),next:cap(next,180)};
  if(!finish)return {active,history:current.history.slice(0,LIMIT)};
  if(!active.working.trim()||!validStamp(ended)||ended<active.started)return null;
  return {active:null,history:[{...active,ended},...current.history].slice(0,LIMIT)};
 }
 function validStamp(value){
  if(typeof value!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}Z$/.test(value))return false;
  const d=new Date(value);return Number.isFinite(+d)&&d.toISOString()===value;
 }
 function chosen(tracks,state,requested){
  const plan=state?.settings?.planner, ids=tracks.map(t=>t.id);
  const activePath=ids.filter(id=>readSession(state?.paths?.[id]).active).sort((a,b)=>readSession(state.paths[b]).active.started.localeCompare(readSession(state.paths[a]).active.started))[0];
  return [requested,activePath,plan?.path,state?.last,ids[0]].find(id=>ids.includes(id));
 }
 function prettyDate(d){
  if(!validStamp(d))return "Date unavailable";
  try{return new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(d));}catch(_){return new Date(d).toLocaleString();}
 }
 const link=(text,url,kind="secondary")=>'<a class="button '+kind+'" href="'+escape(url)+'" data-session-link>'+escape(text)+'</a>';
 function mount(host,ctx){
  if(!host||!ctx||!Array.isArray(ctx.tracks)||!ctx.tracks.length)return ()=>{};
  const tracks=ctx.tracks,state=ctx.state||{}, id=chosen(tracks,state,ctx.pathId), track=tracks.find(t=>t.id===id);
  if(!draftScopes.has(state))draftScopes.set(state,new Map());
  const drafts=draftScopes.get(state);
  let current=readSession(state.paths?.[id]), notice="", busy=false, disposed=false, issue=false;
  let budget=BUDGETS.includes(state.settings?.planner?.minutes)?state.settings.planner.minutes:30;
  function draft(a){
   const old=drafts.get(id);
   if(old?.started===a.started)return old;
   const fresh={started:a.started,working:a.working,next:a.next};drafts.set(id,fresh);return fresh;
  }
  function render(focus){
   if(disposed)return;
   const next=nextCheckpoint(track,state.paths?.[id]), a=current.active, currentPoint=a?subject(track,a.checkpoint):next;
   const d=a?draft(a):null;
   const intro='<header class="session-desk-head"><div><p class="eyebrow">FIELD DESK / GUIDED SESSION</p><h1 id="session-title">One focused session</h1><p>Work on your next unfinished checkpoint and leave yourself a useful note for next time.</p></div><div class="session-path"><label for="session-path">Engineering path</label><select id="session-path">'+tracks.map(t=>'<option value="'+escape(t.id)+'"'+(t.id===id?" selected":"")+'>'+escape(t.name)+'</option>').join("")+'</select></div></header>';
   const other=tracks.filter(t=>t.id!==id&&readSession(state.paths?.[t.id]).active);
   const otherMarkup=other.length?'<aside class="session-other"><h2>Sessions open on other paths</h2><div class="actions">'+other.map(t=>link("Resume "+t.short,deskPath(t.id))).join("")+'</div></aside>':"";
   let content;
   if(currentPoint){
    const body='<div class="session-brief"><div><p class="eyebrow">'+(a?"ACTIVE CHECKPOINT":"NEXT UNFINISHED CHECKPOINT")+'</p><h2>'+escape(currentPoint.title)+'</h2><p>'+escape(track.name)+' · '+escape(currentPoint.stage)+'</p></div><dl><div><dt>Start with</dt><dd>'+escape(currentPoint.first)+'</dd></div><div><dt>Check your work</dt><dd>'+escape(currentPoint.check)+'</dd></div></dl></div>';
    if(a){
     content=body+'<div class="session-active"><div class="session-signature"><p><strong>'+a.budget+' min target</strong> · started '+escape(prettyDate(a.started))+'</p><span class="badge">In progress</span></div><div class="actions">'+link("Open guided lesson",lessonPath(id,a.checkpoint))+'</div><form class="session-form"><label for="session-observation">What did you observe?</label><textarea id="session-observation" name="working" maxlength="450" aria-describedby="session-note-hint" placeholder="E.g. The second request returned 404 with the expected JSON media type.">'+escape(d.working)+'</textarea><p id="session-note-hint" class="session-muted">Save as you go. Finishing requires an observation and does not complete the checkpoint.</p><label for="session-next">What will you try next?</label><input id="session-next" name="next" maxlength="180" value="'+escape(d.next)+'" placeholder="One action you can start next time"><div class="actions"><button class="button secondary" type="submit" value="save">Save note</button><button class="button primary" type="submit" value="finish">Finish and log session</button></div></form></div>';
    }else{
     content=body+'<div class="session-start"><div><label for="session-budget">Study time target</label><select id="session-budget">'+BUDGETS.map(m=>'<option value="'+m+'"'+(m===budget?" selected":"")+'>'+m+' minutes</option>').join("")+'</select></div><button class="button primary" type="button" data-session-start>Start session</button><p class="session-muted">A time target, not a timer. You can come back later without losing a saved note.</p></div>';
    }
   }else if(a){
    content='<section class="session-brief"><h2>Open session with a missing checkpoint</h2><p>The checkpoint couldn’t be found. Your saved observation remains in private data; switching paths won’t remove it.</p></section>';
   }else{
    content='<section class="session-brief"><p class="eyebrow">TRACK COMPLETE</p><h2>All checkpoints finished</h2><p>Keep building evidence in the project studio, or switch paths for your next session.</p>'+link("Open project studio","#/path/"+encodeURIComponent(id)+"/projects")+'</section>';
   }
   const log='<section class="session-history"><p class="eyebrow">PRIVATE SESSION LOG</p><h2>Recent sessions</h2><p class="session-muted">Showing the latest 3. The app keeps up to 12 completed sessions per path; the oldest rolls off when you finish another. Notes do not appear in portfolio exports.</p>'+
    (current.history.length?'<ol>'+current.history.slice(0,3).map(x=>{const c=subject(track,x.checkpoint);return '<li><div><h3>'+escape(c?.title||"Earlier checkpoint")+'</h3><p class="session-muted">Logged '+escape(prettyDate(x.ended))+' · '+escape(x.budget)+' min target</p></div><p>'+escape(x.working)+'</p>'+(x.next?'<p class="session-muted"><strong>Next:</strong> '+escape(x.next)+'</p>':'')+'</li>';}).join("")+'</ol>':'<p class="session-empty">Your completed sessions will appear here.</p>')+'</section>';
   host.innerHTML='<section class="field-sessions" aria-labelledby="session-title">'+intro+otherMarkup+content+'<p role="'+(issue?"alert":"status")+'" aria-live="polite" class="session-notice">'+escape(notice)+'</p>'+log+'</section>';
   if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  async function save(output,message,focus){
   if(busy||!output||disposed)return;
   busy=true;issue=false;host.querySelector(".field-sessions")?.setAttribute("aria-busy","true");
   try {
    if(await ctx.saveSession(id,output)===false)throw Error("Save rejected");
    current=output;
    if(output.active)draft(output.active);
    else drafts.delete(id);
    notice=message;
   }catch(_){issue=true;notice="This change couldn’t be saved. Your earlier saved session is unchanged.";}
   busy=false;render(focus);
  }
  const onInput=event=>{
   const el=event.target,a=current.active;
   if(!a)return;
   if(el.id==="session-observation")draft(a).working=cap(el.value,450);
   if(el.id==="session-next")draft(a).next=cap(el.value,180);
  };
  const onChange=event=>{
   const el=event.target;
   if(el.id==="session-budget"&&BUDGETS.includes(Number(el.value)))budget=Number(el.value);
   if(el.id==="session-path"&&tracks.some(t=>t.id===el.value))ctx.navigate(deskPath(el.value));
  };
  const onSubmit=event=>{
   if(!event.target.matches(".session-form")||!current.active)return;
   event.preventDefault();
   const form=new FormData(event.target), d=draft(current.active), finish=event.submitter?.value==="finish";
   d.working=cap(form.get("working"),450);d.next=cap(form.get("next"),180);
   const output=updateSession(current,d.working,d.next,finish);
   if(!output){
    issue=true;notice=!d.working.trim()?"Write one concrete observation before finishing.":"Check that your device clock is correct, then try finishing again.";
    render("#session-observation");return;
   }
   save(output,finish?"Session logged. Your checkpoint status is unchanged.":"Private note saved.",finish?"[data-session-start]":"#session-observation");
  };
  const onClick=event=>{
   const button=event.target.closest("button,a");
   if(!button||!host.contains(button))return;
   if(button.hasAttribute("data-session-link")&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
    event.preventDefault();ctx.navigate(button.getAttribute("href"));return;
   }
   if(button.hasAttribute("data-session-start")&&!current.active){
    const point=nextCheckpoint(track,state.paths?.[id]);if(point)save(startSession(current,track,point.id,budget),"Session started. Your checkpoint is still unfinished.","#session-observation");
   }
  };
  host.addEventListener("input",onInput);host.addEventListener("change",onChange);host.addEventListener("submit",onSubmit);host.addEventListener("click",onClick);
  render();
  return ()=>{disposed=true;host.removeEventListener("input",onInput);host.removeEventListener("change",onChange);host.removeEventListener("submit",onSubmit);host.removeEventListener("click",onClick);};
 }
 root.FieldSessions={mount,subject,nextCheckpoint,readSession,startSession,updateSession,chosen};
})(typeof window==="object"?window:globalThis);
