/* Cross-workspace search. Only indexed public curriculum is read; queries stay in the dialog. */
(function(host){
"use strict";
const firstRole="#/career?mode=first&path=backend", growth="#/career?mode=grow&path=ai&hours=3";
const pages=[
 ["Beginner introduction","#/start","Try a no-code order puzzle before choosing an engineering path","start home welcome shop first sample beginner puzzle"],
 ["Get your first role",firstRole,"Career guide · Start from zero: try an exercise, build proof, rehearse, then apply","career guide zero beginner foundations learn build proof first entry role internship junior job search apply application graduate resume"],
 ["Grow while working",growth,"Career guide · Improve one skill with a three-hour example plan","career guide growth grow in your role working upskill development scope competency skill work problem"],
 ["Decision practice","#/practice","Predict, check the worked trace, and revisit due cases","quiz practise recall review drills scenarios decision cases today spaced retrieval wrong hint"],
 ["Study plan","#/plan","Planner · Choose milestones and a study cadence","weekly sprint schedule roadmap learning goals"],
 ["Session desk","#/session","Run today’s focused practice session","today timer start session workbench practice timebox"],
 ["Explore paths","#/atlas","Browse and compare the seven engineering paths","atlas compare career path picker"],
 ["Learn","#/learn","Open the role curriculum or choose a path","course curriculum lesson gates understanding study"],
 ["Practice & build","#/build","Find a practice problem, browser lab, or project","activities drills projects labs"],
 ["My work","#/work","Find your portfolio, career tasks, and study plan","workspace portfolio evidence applications"],
 ["Progress dashboard","#/dashboard","Review your own checkpoints and progress","dashboard progress resume checkpoints"],
 ["Portfolio","#/portfolio","Collect and export evidence of your work","artifact proof resume markdown export"],
 ["Learner guide","#/guide","Learn how Fieldwork works","help instructions orientation onboarding"],
 ["Reading room","#/resources","Open curated readings and field examples","resources articles bookmarks reference docs library"],
 ["Data & sync","#/settings","Manage storage, sync and backups","settings account privacy import export backup"]
];
const labTitles={
 backend:"Last unit of stock",fde:"A partner retries an event",ai:"Tune a confidence threshold",
 data:"Late and duplicate records",platform:"Spend an error budget",security:"Review a service role",
 embedded:"Report stale sensor data"
};
const skills={
 backend:"full stack fullstack API HTTP REST SQL CRUD transactions concurrency PostgreSQL performance packaging release",
 fde:"solutions customer integration API webhook adapter retries acceptance idempotency discovery handover",
 ai:"artificial intelligence machine learning model evaluation RAG retrieval threshold precision recall guardrails",
 data:"ETL ELT SQL batch streaming events partition lineage data quality backfill warehouse",
 platform:"SRE DevOps deployment CI CD observability SLI SLO latency containers rollback incident",
 security:"AppSec permissions authorization audit IAM defensive least privilege privacy review",
 embedded:"firmware microcontroller telemetry robotics state machine timing sampling device sensor"
};
const dashes=/[\u2010-\u2015]/g;
const norm=value=>String(value??"").normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(dashes,"-").replace(/[^\p{L}\p{N}]+/gu," ").trim();
const words=str=>str?str.split(" "):[];
function buildIndex(tracks, reviews=host.FieldChallenges?.paths||{}){
 const entries=new Map();
 const put=(title,href,detail,kind,tags="",context="",stage=0)=>{
  if(typeof title!=="string"||!title.trim()||entries.has(href))return;
  const name=norm(title), key=norm(tags+" "+kind), scope=norm(context);
  entries.set(href,{title,href,detail,kind,stage,name,nameWords:words(name),keywords:words(key),scopeWords:words(scope)});
 };
 for(const [title,href,detail,tags] of pages)put(title,href,detail,"Workspace",tags);
 for(const t of Array.isArray(tracks)?tracks:[]){
  if(!t||typeof t.name!=="string"||typeof t.id!=="string"||!/^[a-z0-9-]+$/.test(t.id))continue;
  const base="#/path/"+t.id, skill=Object.hasOwn(skills,t.id)?skills[t.id]:"", role=[t.name,t.short,t.id].filter(Boolean).join(" ");
  put(t.name,base+"/overview",t.tagline||"Explore this engineering path","Path",
   [t.short,skill,t.description,Array.isArray(t.roles)?t.roles.join(" "):"",Array.isArray(t.skills)?t.skills.join(" "):""].filter(Boolean).join(" "));
  if(Object.hasOwn(labTitles,t.id))put(labTitles[t.id],base+"/lab",t.short||t.name,"Practice lab","practice lab browser simulation fixture "+skill,role);
  if(Object.hasOwn(reviews,t.id)){
   const r=reviews[t.id];
   if(r)put(r.name,base+"/review",t.short||t.name,"Review brief","review bench capstone rehearsal "+(r.brief||""),role);
  }
  for(const u of [...(host.FieldFoundations?.[t.id]||[]),...(host.FieldStudyUnits?.[t.id]||[]),...(host.FieldFluency?.[t.id]||[])])put(u.title,host.FieldProgram.planHref(t.id,u.key),t.short+" · learn and implement","Assigned study",u.sections.join(" ")+" "+u.artifact,role);
  for(const m of host.FieldProgram?.list(t.id)||[])put(m.title,host.FieldProgram.href(t.id,m.id),t.short+" · "+m.level+" module","Study module",m.outcome+" "+m.concepts.map(x=>x.term).join(" "),role);
  if(host.FieldProgram?.list(t.id)?.length)put(t.short+" multi-week study plan",host.FieldProgram.planHref(t.id),t.short+" · paced practice","Study plan","daily next task weekly pace internship evidence",role);
  const curriculum=host.FieldCurriculumGuides?.[t.id];if(curriculum){
    put(t.short+" role curriculum","#/curriculum?path="+t.id,"Role, learning gates, field projects and sources","Role curriculum","verified curriculum gate map",role);
    for(const gate of curriculum.gates)put(gate.title,"#/curriculum?path="+t.id+"&view=learn&gate="+gate.id,t.short+" · curriculum gate","Curriculum gate",gate.outcome,role);
  }
  for(const item of (host.FieldPracticeBank?.[t.id]||[])){put(item.title,"#/practice?path="+t.id+"&checkpoint="+item.checkpoint,(t.short||t.name)+" · "+item.concept,"Decision case","retrieval review practice "+item.concept,role);}
  (Array.isArray(t.levels)?t.levels:[]).forEach((l,i)=>{
   (Array.isArray(l?.checkpoints)?l.checkpoints:[]).forEach((c,j)=>{
    if(c)put(c.title,base+"/learn?checkpoint="+i+"-"+j,(t.short||t.name)+" · "+l.name,"Lesson",
     [c.task,c.proof].join(" "),role+" "+l.name+" stage "+(i+1)+" lesson checkpoint",i+1);
   });
  });
 }
 return [...entries.values()];
}
function quality(token,vectors){
 for(let i=0;i<vectors.length;i++){
  const vec=vectors[i];
  if(vec.includes(token))return 42-i*12;
  if(token.length>=2&&vec.some(w=>w.startsWith(token)))return 33-i*11;
 }
 return 0;
}
function rank(index,value){
 const q=norm(value).slice(0,160), stageMatch=q.match(/(?:^| )stage ([0-9]+)(?: |$)/), stage=stageMatch?Number(stageMatch[1]):0;
 const tokens=[...new Set(words(stageMatch?q.replace(stageMatch[0]," ").trim():q))];
 if(!q)return [];
 return index.map(e=>{
  if(stageMatch&&(!stage||e.stage!==stage))return {e,score:0};
  const hits=tokens.map(w=>quality(w,[e.nameWords,e.keywords,e.scopeWords]));
  if(hits.includes(0))return {e,score:0};
  const phrase=e.name===q?1000:e.name.startsWith(q+" ")?570:(" "+e.name+" ").includes(" "+q+" ")?420:0;
  const stageContext=stage&&tokens.length&&tokens.every(w=>e.scopeWords.includes(w))?80:0;
  return {e,score:1+phrase+stageContext+hits.reduce((a,b)=>a+b,0)};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.e.title.localeCompare(b.e.title)||a.e.href.localeCompare(b.e.href)).map(x=>x.e);
}
const initial=["#/atlas","#/learn","#/build","#/work","#/session"];
let controller=null;
function mount({tracks,navigate}={}){
 if(controller)return controller;
 const doc=host.document;
 if(!doc?.body||typeof navigate!=="function")return null;
 const index=buildIndex(tracks), suggestions=initial.map(href=>index.find(e=>e.href===href)).filter(Boolean);
 function node(tag,properties={},...children){
  const el=doc.createElement(tag);
  for(const [k,v] of Object.entries(properties)){
   if(k==="text")el.textContent=v;
   else el.setAttribute(k,v);
  }
  el.append(...children);
  return el;
 }
 const title=node("h2",{id:"field-find-title",text:"Quick find"});
 const hint=node("p",{id:"field-find-hint",class:"field-find-hint",text:"Search lessons, paths, labs, and career or workspace tools."});
 const dismiss=node("button",{type:"button",class:"field-find-dismiss","data-find-dismiss":"","aria-label":"Close quick find",text:"Close"});
 const label=node("label",{for:"field-find-input",text:"Search Fieldwork"});
 const input=node("input",{type:"search",id:"field-find-input",name:"find",placeholder:"Try SQL, first role, or study plan",autocomplete:"off",spellcheck:"false",maxlength:"160"});
 const clear=node("button",{type:"button",class:"field-find-clear","data-find-reset":"",text:"Clear"});
 const status=node("p",{id:"field-find-count",class:"field-find-count",role:"status","aria-live":"polite","aria-atomic":"true"});
 const empty=node("p",{class:"field-find-empty",text:"Try a skill, path name, or shorter term."});
 const list=node("ul",{class:"field-find-list","aria-label":"Find results"});
 const search=node("form",{class:"field-find-search",role:"search","aria-label":"Find a Fieldwork page"},label,node("div",{class:"field-find-query"},input,clear));
 const dialog=node("dialog",{id:"field-find-dialog",class:"field-find","aria-labelledby":title.id,"aria-describedby":hint.id},
  node("div",{class:"field-find-head"},node("div",{},title,hint),dismiss),search,status,list,empty);
 dialog.hidden=true;
 const shade=node("div",{class:"field-find-shade","aria-hidden":"true"});
 shade.hidden=true;
 doc.body.append(shade,dialog);
 let links=[], prior=null, mode="", inerted=[], composing=false;
 function focus(el){
  if(el&&typeof el.focus==="function")el.focus({preventScroll:true});
 }
 function render(){
  const hasQuery=!!input.value.trim();
  const results=hasQuery?rank(index,input.value):suggestions;
  links=results.map(e=>{
   const a=node("a",{href:e.href,"data-find-result":""},
    node("span",{class:"field-find-match"},node("strong",{text:e.title}),
     node("span",{class:"field-find-detail",text:e.detail})),
    node("span",{class:"field-find-kind",text:e.kind}));
   return a;
  });
  list.replaceChildren(...links.map(a=>node("li",{},a)));
  list.scrollTop=0;
  list.hidden=links.length===0;
  empty.hidden=links.length!==0;
  clear.hidden=!input.value;
  status.textContent=hasQuery?results.length+" "+(results.length===1?"result":"results"):"Start here";
 }
 function open(trigger){
  if(mode){focus(input);return;}
  prior=trigger||doc.activeElement;
  composing=false;
  input.value="";
  render();
  dialog.hidden=false;
  try{
   if(typeof dialog.showModal==="function"){dialog.showModal();mode="native";}
  }catch{/* Fall back to the local overlay if native modal is unavailable. */}
  if(!mode){
   mode="fallback";
   dialog.setAttribute("open","");
   dialog.setAttribute("role","dialog");
   dialog.setAttribute("aria-modal","true");
   dialog.setAttribute("data-find-fallback","");
   shade.hidden=false;
   inerted=[...doc.body.children].filter(el=>el!==dialog&&el!==shade).map(el=>[el,el.hasAttribute("inert"),el.getAttribute("aria-hidden")]);
   for(const [el] of inerted){el.setAttribute("inert","");el.setAttribute("aria-hidden","true");}
  }
  focus(input);
 }
 function close(restore){
  if(!mode)return;
  const oldMode=mode, owner=prior;
  mode="";prior=null;composing=false;
  if(oldMode==="native")dialog.close();
  else {
   dialog.removeAttribute("open");
   for(const [el,inert,hidden] of inerted){
    if(!inert)el.removeAttribute("inert");
    if(hidden===null)el.removeAttribute("aria-hidden");else el.setAttribute("aria-hidden",hidden);
   }
   inerted=[];
   shade.hidden=true;
  }
  dialog.hidden=true;
  input.value="";
  if(restore){
   const target=owner?.isConnected&&owner!==doc.body&&!owner.closest?.("[hidden]")?owner:doc.querySelector("[data-find-open]")||doc.getElementById("main");
   focus(target);
  }
 }
 function go(href){
  close(false);
  navigate(href);
 }
 input.addEventListener("compositionstart",()=>{composing=true;});
 input.addEventListener("compositionend",()=>{composing=false;render();});
 input.addEventListener("input",e=>{if(!e.isComposing&&!composing)render();});
 search.addEventListener("submit",e=>{
  e.preventDefault();
  if(!composing&&links.length)go(links[0].getAttribute("href"));
 });
 clear.addEventListener("click",()=>{input.value="";render();focus(input);});
 dismiss.addEventListener("click",()=>close(true));
 dialog.addEventListener("cancel",e=>{e.preventDefault();if(!composing)close(true);});
 dialog.addEventListener("click",e=>{
  if(!mode||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||(e.button!=null&&e.button!==0))return;
  const a=e.target.closest?.("[data-find-result]");
  if(!a)return;
  e.preventDefault();
  go(a.getAttribute("href"));
 });
 doc.addEventListener("click",e=>{
  if(e.defaultPrevented)return;
  const trigger=e.target.closest?.("[data-find-open]");
  if(trigger){e.preventDefault();open(trigger);}
 });
 doc.addEventListener("keydown",e=>{
  if(e.defaultPrevented||e.isComposing||composing||e.keyCode===229)return;
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key?.toLowerCase()==="k"){
   e.preventDefault();
   if(!e.repeat)open();
   return;
  }
  if(!mode)return;
  if(e.key==="Escape"&&mode==="fallback"){e.preventDefault();close(true);return;}
  if(e.key==="Tab"&&mode==="fallback"){
   const stops=[dismiss,input,...(clear.hidden?[]:[clear]),...links];
   const i=stops.indexOf(doc.activeElement), next=e.shiftKey?(i<=0?stops.length-1:i-1):(i+1)%stops.length;
   e.preventDefault();
   focus(stops[next]);
  }
 });
 host.addEventListener?.("hashchange",()=>close(false));
 controller={open,close:()=>close(true)};
 return controller;
}
host.FieldFind=Object.freeze({buildIndex,rank,mount});
})(typeof window==="object"?window:globalThis);
