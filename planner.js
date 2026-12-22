/* Fieldwork V4 planner. Builds an honest queue from remaining work and configured study time. */
(function (root) {
 "use strict";
 const goals={
   explore:{title:"Explore the role",warm:"Try this path’s browser lab. Write down one decision you enjoyed making.",tab:"lab",reserve:15},
   portfolio:{title:"Build portfolio evidence",warm:"Choose a project brief and identify the smallest artifact you can show.",tab:"projects",reserve:15},
   interview:{title:"Practice for interviews",warm:"Draft a short answer about a technical decision and the tradeoff you accepted.",tab:"career",reserve:15}
 };
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const choose=(input,arr,fallback)=>arr.includes(input)?input:fallback;
 const e=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
 const href=(id,tab,key)=>"#/path/"+encodeURIComponent(id)+"/"+tab+(key?"?checkpoint="+encodeURIComponent(key):"");
 const stepMinutes=[45,60,75];
 const prettyMinutes=n=>n<60?n+" min":Math.floor(n/60)+" hr"+(n%60?" "+n%60+" min":"");
 function normalize(profile,tracks){
  const p=profile||{}, ids=tracks.map(t=>t.id);
  return {path:choose(p.path,ids,ids[0]||""),goal:own(goals,p.goal)?p.goal:"explore",minutes:choose(p.minutes,[15,30,60],30),days:choose(p.days,[2,3,5],3),planning:p.planning===true};
 }
 function buildPlan(tracks,state,profile){
  const p=normalize(profile,tracks), track=tracks.find(t=>t.id===p.path);
  if(!track)return null;
  const checked=state?.paths?.[track.id]?.checks||{};
  const checkpoints=track.levels.slice(0,3).flatMap((level,i)=>level.checkpoints.slice(0,2).map((c,j)=>{
   const id=i+"-"+j;
   return {id,title:c.title,proof:c.proof,stage:level.name,complete:checked[id]===true,minutes:stepMinutes[i]};
  }));
  const left=checkpoints.filter(c=>!c.complete), target=left[0], goal=goals[p.goal], sessions=[];
  // Two passes share one study block only if its length allows it.
  const queue=left.flatMap(c=>[
   {id:c.id,title:c.title,label:"Read and set up",detail:"Read the lesson and prepare a small test or input fixture.",remaining:15,href:href(p.path,"learn",c.id)},
   {id:c.id,title:c.title,label:"Try the exercise",detail:"Work on the example and record an observation or a blocker.",remaining:c.minutes-30,href:href(p.path,"learn",c.id)},
   {id:c.id,title:c.title,label:"Check and record proof",detail:c.proof,remaining:15,href:href(p.path,"learn",c.id)}
  ]);
  if(target)queue.splice(p.goal==="explore"?0:1,0,{title:goal.title,label:"Goal exercise",detail:goal.warm,remaining:goal.reserve,href:href(p.path,goal.tab)});
  else queue.push({title:goal.title,label:"Keep practicing",detail:goal.warm,remaining:goal.reserve,href:href(p.path,goal.tab)});
  for(let i=0;i<p.days&&queue.length;i++){
   let room=p.minutes;const work=[];
   while(room>0&&queue.length){
    const step=queue[0], take=Math.min(room,step.remaining);
    work.push({title:step.title,label:step.label,detail:step.detail,href:step.href,minutes:take,continues:step.remaining>take});
    room-=take;step.remaining-=take;
    if(step.remaining===0)queue.shift();
   }
   sessions.push({position:i+1,work,minutes:p.minutes-room});
  }
  return {profile:p,track,checkpoints,target,goal,sessions,completed:checkpoints.length-left.length,capacity:p.days*p.minutes,planned:sessions.reduce((a,s)=>a+s.minutes,0)};
 }
 const select=(id,label,options,selected)=>'<div class="plan-field"><label for="plan-'+id+'">'+e(label)+'</label><select id="plan-'+id+'" name="'+id+'">'+options.map(([value,name])=>'<option value="'+e(value)+'"'+(value===selected?" selected":"")+'>'+e(name)+'</option>').join("")+'</select></div>';
 const action=(label,url,kind="primary")=>'<a class="button '+kind+'" href="'+e(url)+'" data-plan-link>'+e(label)+'</a>';
 function mount(host,ctx){
  if(!host||!ctx||!Array.isArray(ctx.tracks)||!ctx.tracks.length)return false;
  let profile=ctx.profile||null, edit=false, notice="";
  function render(focus){
   const ids=ctx.tracks.map(t=>t.id);
   const meaningful=ctx.state?.last, interest=ctx.state?.prefs?.interest;
   const hasWork=ctx.state?.paths?.[meaningful]&&Object.values(ctx.state.paths[meaningful]).some(x=>Array.isArray(x)?x.length:x&&typeof x==="object"?Object.keys(x).length:typeof x==="string"?x.trim():x===true);
   const fallback=[hasWork?meaningful:"",interest,meaningful,ids[0]].find(x=>ids.includes(x));
   const model=buildPlan(ctx.tracks,ctx.state,profile||{path:fallback}), p=model.profile, t=model.track;
   const active=!!profile&&p.planning, form=!profile||edit;
   const header='<header class="planner-head"><div><p class="eyebrow">FIELD NOTES / STUDY PLAN</p><h1 id="planner-title">'+(active?"Your weekly sprint":"Make a weekly study plan")+'</h1><p class="planner-lede">'+(active?"Short blocks of work picked from your next unfinished checkpoints.":"Choose a path and a realistic time budget. Change or pause the plan whenever you like.")+'</p></div>'+(active?'<span class="planner-stamp" aria-label="Planned capacity">'+e(prettyMinutes(model.capacity))+' / WEEK</span>':'')+'</header>';
   const setup=form?'<form class="planner-form" aria-label="Study plan settings" novalidate>'+select("path","Engineering path",ctx.tracks.map(z=>[z.id,z.name]),p.path)+select("goal","First goal",Object.entries(goals).map(([k,z])=>[k,z.title]),p.goal)+select("minutes","Time per session",[[15,"15 minutes"],[30,"30 minutes"],[60,"60 minutes"]],p.minutes)+select("days","Sessions per week",[[2,"2 sessions"],[3,"3 sessions"],[5,"5 sessions"]],p.days)+'<div class="actions planner-actions"><button class="button primary" type="submit">'+(profile?"Save plan":"Create my plan")+'</button>'+(edit?'<button class="button ghost" data-plan-cancel type="button">Cancel</button>':!profile?action("Skip setup for now","#/atlas","ghost"):'')+'</div></form>':'';
   let content="";
   if(active&&!form){
    const target=model.target, percent=model.checkpoints.length?Math.round(model.completed/model.checkpoints.length*100):0;
    content='<div class="planner-overview"><div><p class="eyebrow">'+e(model.goal.title)+'</p><h3>'+e(t.name)+'</h3><p>'+e(model.completed)+' of '+e(model.checkpoints.length)+' checkpoints complete</p><progress value="'+percent+'" max="100" aria-label="Path checkpoint progress">'+percent+'%</progress></div><div class="planner-upnext">'+(target?'<p class="eyebrow">NEXT CHECKPOINT</p><h3>'+e(target.title)+'</h3><p>'+e(target.stage)+'</p>'+'<div class="actions">'+action("Open session desk","#/session?path="+encodeURIComponent(t.id))+action("Open next lesson",href(t.id,"learn",target.id),"secondary")+'</div>':'<p class="eyebrow">PATH COMPLETE</p><h3>All checkpoints completed</h3><p>Turn your proof into a project or practice explaining it.</p>'+action("Open project studio",href(t.id,"projects")))+'</div></div>'+
    '<div class="planner-schedule"><h3>Suggested work queue</h3><p class="planner-lede">'+e(prettyMinutes(model.planned))+' planned across '+model.sessions.length+' '+(model.sessions.length===1?"block":"blocks")+'. Time estimates are guides, not deadlines. If a step takes longer, carry it into the next block.</p><ol>'+model.sessions.map(s=>'<li><div class="planner-session"><div><span class="eyebrow">SESSION '+String(s.position).padStart(2,"0")+'</span><span class="planner-duration">'+s.minutes+' min</span></div><ul>'+s.work.map(w=>'<li><a href="'+e(w.href)+'" data-plan-link>'+e(w.title)+'</a><span class="planner-step-meta">'+e(w.label)+' · '+w.minutes+' min'+(w.continues?" · continue later":"")+'</span><p>'+e(w.detail)+'</p></li>').join("")+'</ul></div></li>').join("")+'</ol></div>'+
    '<details class="planner-map"><summary>View all '+model.checkpoints.length+' checkpoints</summary><ol>'+model.checkpoints.map(c=>'<li><a href="'+e(href(t.id,"learn",c.id))+'" data-plan-link>'+e(c.title)+'</a><span class="planner-step-meta">'+e(c.stage)+' · '+(c.complete?"Complete":"Not finished")+'</span></li>').join("")+'</ol></details>'+
    '<div class="actions planner-actions"><button class="button secondary" type="button" data-plan-edit>Edit plan</button><button class="button ghost" type="button" data-plan-pause>Pause plan</button></div>';
   }else if(profile&&!form){
    content='<div class="planner-paused"><div><p class="eyebrow">ON HOLD</p><h3>Your plan is paused</h3><p>Saved for '+e(t.name)+'. Your checkpoint progress stays intact.</p></div><div class="actions"><button type="button" class="button primary" data-plan-resume>Resume plan</button><button type="button" class="button secondary" data-plan-edit>Edit setup</button></div></div>';
   }
   host.innerHTML='<section class="field-planner" aria-labelledby="planner-title">'+header+setup+content+'<p role="status" aria-live="polite" class="planner-notice">'+e(notice)+'</p></section>';
   if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  async function save(next,message,focus){
   const busy=host.querySelector(".field-planner");busy?.setAttribute("aria-busy","true");
   try {
    const status=await ctx.saveProfile(next);
    if(status===false)throw new Error("Save was not accepted");
    profile=next;edit=false;notice=message;
   } catch (_) {notice="The plan could not be saved. Your previous plan is unchanged.";}
   render(focus);
  }
  host.onchange=null;
  host.onsubmit=event=>{
   if(!event.target.matches(".planner-form"))return;
   event.preventDefault();if(host.querySelector(".field-planner")?.getAttribute("aria-busy")==="true")return;
   const fields=new FormData(event.target);
   save(normalize({path:fields.get("path"),goal:fields.get("goal"),minutes:Number(fields.get("minutes")),days:Number(fields.get("days")),planning:!profile||normalize(profile,ctx.tracks).planning},ctx.tracks),"Study plan saved.","[data-plan-edit]");
  };
  host.onclick=event=>{
   const item=event.target.closest("button,a");
   if(!item||!host.contains(item))return;
   if(item.hasAttribute("data-plan-link")){
    if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&typeof ctx.navigate==="function"){event.preventDefault();ctx.navigate(item.getAttribute("href"));}
    return;
   }
   if(host.querySelector(".field-planner")?.getAttribute("aria-busy")==="true")return;
   if(item.hasAttribute("data-plan-edit")){edit=true;notice="";render("#plan-path");}
   else if(item.hasAttribute("data-plan-cancel")){edit=false;notice="";render("[data-plan-edit]");}
   else if(item.hasAttribute("data-plan-pause"))save({...normalize(profile,ctx.tracks),planning:false},"Study plan paused.","[data-plan-resume]");
   else if(item.hasAttribute("data-plan-resume"))save({...normalize(profile,ctx.tracks),planning:true},"Study plan resumed.","[data-plan-edit]");
  };
  render();
  return true;
 }
 root.FieldPlanner={mount,buildPlan,normalize};
})(typeof window==="object"?window:globalThis);
