/* Fieldwork — retrieval practice from original, inspectable teaching fixtures. */
(function(root){
"use strict";
const itemIDs=["0","1","2"], hintsByWorkspace=new WeakMap();
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const pad=n=>String(n).padStart(2,"0");
const today=(d=new Date())=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
function civil(s){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return false;
 const ms=Date.parse(s+"T12:00:00Z");
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===s;
}
function shift(s,n){const d=new Date(s+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function schedule(record,{correct=false,hinted=false,day=today()}={}){
 if(!civil(day))throw new TypeError("Practice requires a valid civil date.");
 if(record&&(day<record.due||day<=record.last))return {record,recorded:false,reason:"early"};
 const outcome=!correct?"miss":hinted?"hint":"recall";
 const previous=Number.isInteger(record?.level)?Math.max(0,Math.min(2,record.level)):0;
 const level=outcome==="recall"?Math.min(previous+1,2):0;
 const offset=outcome==="recall"?(level===1?3:7):1;
 return {record:{attempts:Math.min(999,(record?.attempts||0)+1),last:day,due:shift(day,offset),level,outcome},recorded:true,reason:"scheduled"};
}
function bankItems(bank,path){
 const list=bank?.[path];return Array.isArray(list)?list.filter(i=>itemIDs.includes(i.id)&&Array.isArray(i.options)&&i.options.length===3&&Number.isInteger(i.answer)&&i.answer>=0&&i.answer<3):[];
}
function queue(tracks,state,{day=today(),pathId,checkpoint,bank=root.FieldPracticeBank}={}){
 const result={due:[],new:[],upcoming:[]};
 for(const track of tracks||[]){
  if(pathId&&track.id!==pathId)continue;
  for(const item of bankItems(bank,track.id)){
   if(checkpoint&&item.checkpoint!==checkpoint)continue;
   const record=state?.paths?.[track.id]?.practice?.[item.id]||null, entry={path:track.id,track,item,record};
   const key=!record?"new":record.due<=day?"due":"upcoming";result[key].push(entry);
  }
 }
 const cmp=(a,b)=>a.record.due.localeCompare(b.record.due);
 result.due.sort(cmp);result.upcoming.sort(cmp);
 return result;
}
const key=x=>x.path+":"+x.item.id;
const lesson=x=>"#/path/"+encodeURIComponent(x.path)+"/learn?checkpoint="+encodeURIComponent(x.item.checkpoint);
const pathHash=path=>"#/practice"+(path?"?path="+encodeURIComponent(path):"");
function dateLabel(value){
 if(!civil(value))return "";
 const date=new Date(value+"T12:00:00");return new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",year:"numeric"}).format(date);
}
function dayLabel(value,day){return value===day?"today":value===shift(day,1)?"tomorrow":dateLabel(value);}
function mount(host,ctx){
 const tracks=ctx?.tracks;
 if(!host||!Array.isArray(tracks)||!tracks.length)return ()=>{};
 const bank=root.FieldPracticeBank, day=()=>today(), initial=tracks.some(t=>t.id===ctx.pathId)?ctx.pathId:"";
 const state=ctx.state||{}, overlays={};
 let hints=hintsByWorkspace.get(state);if(!hints){hints=new Set();hintsByWorkspace.set(state,hints);}
 let filter=initial, mode="queue", entry=null, hinted=false, chosen=null, feedback=null, saving=false, status="", disposed=false, seen=new Set();
 function snapshot(){
  return {paths:{...state.paths,...Object.fromEntries(Object.entries(overlays).map(([p,practice])=>[p,{...state.paths?.[p],practice}]))}};
 }
 const current=options=>queue(tracks,snapshot(),{day:day(),pathId:filter,bank,...options});
 function first(group){
  for(const x of [...group.due,...group.new])if(!seen.has(key(x)))return x;
  return null;
 }
 const scoped=ctx.checkpoint?current({checkpoint:ctx.checkpoint}):null;
 if(scoped)entry=[...scoped.due,...scoped.new,...scoped.upcoming][0]||null;
 if(!entry)entry=first(current());
 if(scoped&&entry&&entry.item.checkpoint===ctx.checkpoint)mode=entry.record?.due>day()?"repeat":"queue";
 hinted=hints.has(hintKey(entry,mode));
 function hintKey(value,kind){return value?key(value)+"|"+(kind==="repeat"?"extra":"rated")+"|"+(value.record?.due||"new"):"";}
 function pick(value,kind){
  entry=value;mode=kind;hinted=hints.has(hintKey(entry,mode));chosen=null;feedback=null;status="";
 }
 function render(focus){
  if(disposed)return;
  const q=current(), d=day();
  const intro='<header class="practice-head"><div><p class="eyebrow">REVIEW / FIELD QUIZ</p><h1 id="practice-title">Practice what you remember</h1><p>Try a short exercise before looking at the answer. This is self-practice, not a proctored assessment. Reviews stay with your path; a refresh can reset an unsubmitted attempt. No notifications are sent.</p></div>'+
   '<div class="practice-filter"><label for="practice-path">Engineering path</label><select id="practice-path"><option value="">All paths</option>'+tracks.map(t=>'<option value="'+esc(t.id)+'"'+(t.id===filter?' selected':'')+'>'+esc(t.name)+'</option>').join("")+'</select></div></header>';
  const overview='<dl class="practice-counts"><div><dt>Due now</dt><dd>'+q.due.length+'</dd></div><div><dt>New exercises</dt><dd>'+q.new.length+'</dd></div><div><dt>Scheduled later</dt><dd>'+q.upcoming.length+'</dd></div></dl>';
  let content="";
  if(entry){
   const it=entry.item, record=entry.record, early=mode==="repeat"||(record&&record.due>d), chosenOption=chosen===null?null:it.options[chosen];
   content='<article class="practice-card"><div class="practice-card-head"><div><p class="eyebrow">'+esc(entry.track.short||entry.track.name)+' / '+esc(it.concept)+'</p><h2 id="practice-question" tabindex="-1">'+esc(it.title)+'</h2></div><span class="tag">'+(early?"Extra practice · not recorded":record?"Due review":"First attempt")+'</span></div>'+
    '<div class="practice-fixture"><p class="eyebrow">INSPECT THE FIXTURE</p><p>'+esc(it.fixture)+'</p></div>'+
    (!feedback?(root.FieldStarter?.before(entry.path,it.id)||""):"")+
    (early?'<p class="practice-muted">Practicing before the review date won’t update your record. Scheduled review: '+esc(dayLabel(record?.due,d)||"see your review queue")+'.</p>':'')+
    (!feedback?'<form class="practice-question"><fieldset><legend>'+esc(it.prompt)+'</legend>'+it.options.map((o,i)=>'<label class="practice-option"><input type="radio" name="practice-answer" value="'+i+'"'+(chosen===i?" checked":"")+' required><span>'+esc(o.text)+'</span></label>').join("")+'</fieldset>'+
      '<details class="practice-hint"'+(hinted?" open":"")+'><summary data-practice-hint>Show a hint</summary><p>'+esc(it.hint)+'</p><p class="practice-muted">Using a hint changes a recorded review to a next-day retry.</p></details><button class="button primary" type="submit">Check my prediction</button></form>':
      '<section class="practice-feedback" id="practice-result" tabindex="-1" aria-labelledby="practice-result-heading"><p class="eyebrow">WORKED ANSWER</p><h3 id="practice-result-heading">'+(chosen===it.answer?(hinted?"Correct with a hint":"Correct without a hint on this attempt"):"Not quite")+'</h3><p><strong>Your answer:</strong> '+esc(chosenOption?.text)+' — '+esc(chosenOption?.why)+'</p>'+
      '<p><strong>Correct answer:</strong> '+esc(it.options[it.answer].text)+' — '+esc(it.options[it.answer].why)+'</p><details open><summary>Worked trace</summary><p>'+esc(it.worked)+'</p></details><div class="practice-transfer"><p><strong>What this fixture leaves out:</strong> '+esc(it.limitation)+'</p><p><strong>Try applying it:</strong> '+esc(it.transfer)+'</p></div><p class="practice-schedule">'+(feedback.recorded?"Review "+esc(dayLabel(feedback.record.due,d))+".":feedback.reason==="save-failed"?"Answer shown, but this result couldn’t be saved.":"Extra practice only. Your existing review date was not changed.")+'</p>'+(root.FieldCounterfactual?.view(entry.path,it.id)||"")+
      '<div class="actions"><button class="button primary" data-practice-next type="button">Next exercise</button>'+(root.FieldStarter?.after(entry.path,it.id)?'':'<a class="button secondary" href="'+esc(lesson(entry))+'" data-practice-link>Open related lesson</a>')+'</div>'+(root.FieldStarter?.after(entry.path,it.id)||"")+'<p class="practice-links"><a href="#/path/'+esc(encodeURIComponent(entry.path))+'/lab" data-practice-link>Practice lab</a> · <a href="#/path/'+esc(encodeURIComponent(entry.path))+'/projects" data-practice-link>Project studio</a></p></section>')+'</article>';
  }else{
   const upcoming=q.upcoming[0];
   content='<section class="practice-card practice-empty"><h2 id="practice-question" tabindex="-1">'+(q.due.length+q.new.length?"You’ve reached the end of this round":"Nothing due or new on this path")+'</h2><p>Choose another path or return when a review is due. Extra practice does not push back a review date.</p>'+(upcoming?'<p>Next review: '+esc(dateLabel(upcoming.record?.due))+'.</p>':'')+'</section>';
  }
  const dueLater=q.upcoming.length?'<details class="practice-later"><summary>See scheduled exercises ('+q.upcoming.length+')</summary><ul>'+q.upcoming.map(x=>'<li><div><strong>'+esc(x.item.title)+'</strong><p>'+esc(x.track.short||x.track.name)+' · '+esc(dateLabel(x.record.due))+'</p></div><button type="button" class="button secondary" data-practice-early="'+esc(key(x))+'">Practice again</button></li>').join("")+'</ul></details>':'';
  host.innerHTML='<section class="field-practice" aria-labelledby="practice-title">'+intro+overview+content+dueLater+'<p class="practice-notice" role="status" aria-live="polite">'+esc(status)+'</p></section>';
  if(focus)host.querySelector(focus)?.focus({preventScroll:false});
 }
 const onInput=e=>{
  if(root.FieldCounterfactual?.input(e))return;
  if(e.target.matches('input[name="practice-answer"]'))chosen=Number(e.target.value);
 };
 const onChange=e=>{
  if(e.target.id!=="practice-path")return;
  const path=e.target.value;if(path&&!tracks.some(t=>t.id===path))return;
  if(typeof ctx.navigate==="function"){const desired=pathHash(path);if(root.location?.hash!==desired){ctx.navigate(desired);return;}}
  filter=path;seen.clear();pick(first(current()),"queue");render("#practice-question");
 };
 const onClick=e=>{
  const target=e.target.closest("a,button,summary");
  if(!target||!host.contains(target)||saving)return;
  if(target.hasAttribute("data-practice-hint")){if(!target.parentElement.open){hinted=true;hints.add(hintKey(entry,mode));}return;}
  if(target.hasAttribute("data-practice-link")&&typeof ctx.navigate==="function"&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){e.preventDefault();ctx.navigate(target.getAttribute("href"));return;}
  if(target.hasAttribute("data-practice-next")){pick(first(current()),"queue");render("#practice-question");return;}
  if(target.hasAttribute("data-practice-early")){
   const found=current().upcoming.find(x=>key(x)===target.dataset.practiceEarly);
   if(found){pick(found,"repeat");render("#practice-question");}
  }
 };
 const onSubmit=async e=>{
  if(!e.target.matches(".practice-question"))return;
  e.preventDefault();
  if(!entry||saving||feedback||chosen===null||!entry.item.options[chosen])return;
  try{hinted=hinted||e.target.querySelector(".practice-hint")?.open===true;}catch(_){}
  const old=overlays[entry.path]?.[entry.item.id]||state.paths?.[entry.path]?.practice?.[entry.item.id]||null;
  const output=mode==="repeat"&&old?{record:old,recorded:false,reason:"early"}:schedule(old,{correct:entry.item.answer===chosen,hinted,day:day()});
  saving=true;
  e.target.setAttribute("aria-busy","true");
  const submit=e.target.querySelector("button[type=submit]");if(submit)submit.disabled=true;
  if(output.recorded){
   const next={...(overlays[entry.path]||state.paths?.[entry.path]?.practice||{}),[entry.item.id]:output.record};
   try{if(await ctx.savePractice(entry.path,next)===false)throw Error("Save rejected");overlays[entry.path]=next;seen.add(key(entry));hints.delete(hintKey(entry,mode));feedback=output;}
   catch(_){feedback={record:old,recorded:false,reason:"save-failed"};seen.add(key(entry));}
  }else {feedback=output;seen.add(key(entry));}
  saving=false;status=output.recorded&&feedback.recorded?"Practice result saved.":"";render("#practice-result");
 };
 host.addEventListener("input",onInput);host.addEventListener("change",onChange);host.addEventListener("click",onClick);host.addEventListener("submit",onSubmit);
 render();
 return ()=>{disposed=true;host.removeEventListener("input",onInput);host.removeEventListener("change",onChange);host.removeEventListener("click",onClick);host.removeEventListener("submit",onSubmit);};
}
root.FieldPractice={mount,queue,schedule,today};
})(typeof window==="object"?window:globalThis);
