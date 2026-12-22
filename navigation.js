/* Fieldwork folio: one four-task global index, plus Tools and Find. */
(function(host){
"use strict";
const mark='<svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M7 24.5V7.5h17.5M12 24.5v-12h12.5M17 24.5v-7h7.5" stroke="currentColor" stroke-width="1.7"/><path d="M24.5 23v2m-1-1h2" stroke="currentColor" stroke-width="1.05"/></svg>';
const menu='<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M2.5 5h11m-11 6h11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';
const find='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
const tools=[
 ["resources","Reading room","Learning sources and field references"],
 ["settings","Data & sync","Storage, account sync, and backups"],
 ["guide","Learner guide","Help with the tools and ways to give feedback"]
];
const defs=[["atlas","Explore paths"],["learn","Learn"],["build","Practice & build"],["work","My work"]];
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function section(page,tab="",query=""){
 if(page==="curriculum"){return query==="projects"?"build":"learn";}
 if(page==="path")return tab==="learn"?"learn":["lab","projects","review"].includes(tab)?"build":tab==="career"?"work":"atlas";
 if(["atlas","compare","explore","start"].includes(page))return "atlas";
 if(["learn"].includes(page))return "learn";
 if(["build","practice"].includes(page))return "build";
 if(["work","dashboard","portfolio","career","plan","session"].includes(page))return "work";
 return null;
}
function header(active,context={}){
 const h=typeof location!=="undefined"?location.hash:"", parsed=String(h||"").replace(/^#\/?/,"").split("?");
 const [page,,tab]=parsed[0].split("/"), current=page||active||"home", q=new URLSearchParams(parsed[1]||"");
 const activeSection=section(current,tab,q.get("view")), activeTool=tools.some(x=>x[0]===current);
 const path=context.pathId?("?path="+encodeURIComponent(context.pathId)):"";
 const primary=defs.map(([key,title])=>{
  const href="#/"+key+(key==="atlas"?"":path);
  return '<a href="'+esc(href)+'"'+(activeSection===key?' aria-current="'+(current===key?"page":"location")+'"':"")+'>'+esc(title)+'</a>';
 }).join("");
 return '<a class="skip" href="#main">Skip to content</a><header class="folio-header folio-task-header" data-field-nav><div class="folio-header-inner">'+
 '<a class="folio-wordmark" href="#/" aria-label="Fieldwork home"'+(current==="home"?' aria-current="page"':'')+'>'+mark+'<span>Fieldwork<small>ENGINEERING ATLAS</small></span></a>'+
 '<nav class="folio-primary" aria-label="Main">'+primary+'</nav>'+
 '<div class="folio-utilities" aria-label="Tools and search"><button class="folio-find" type="button" data-find-open aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">'+find+'<span>Find</span></button>'+
 '<button class="folio-menu-toggle" type="button" id="field-menu-toggle" aria-expanded="false" aria-controls="field-menu"'+(activeTool?' data-active="true"':'')+'>'+menu+'<span>Tools</span></button></div></div>'+
 '<nav id="field-menu" class="folio-menu" aria-label="Tools" hidden><div class="folio-menu-inner">'+tools.map(([key,title,detail])=>'<a class="folio-menu-entry" href="#/'+key+esc(path)+'"'+(key===current?' aria-current="page"':'')+'><span><strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></span><span aria-hidden="true">↗</span></a>').join("")+'</div></nav></header>';
}
function footer(storageLabel){
 return '<footer class="folio-footer container"><div class="folio-footer-brand"><a href="#/" aria-label="Fieldwork home">'+mark+'<span>Fieldwork</span></a><p>Engineering practice manual</p></div><nav aria-label="Footer">'+defs.map(([id,title])=>'<a href="#/'+id+'">'+esc(title)+'</a>').join("")+'<a href="#/guide">Learner guide</a></nav><a id="storage-status-link" class="folio-storage" href="#/settings">'+esc(storageLabel||"Storage status")+'</a></footer><div id="notice" class="sr-status" role="status" aria-live="polite"></div><div id="toast" class="feedback-toast" aria-hidden="true" hidden></div>';
}
function show(open,focus){
 const toggle=document.getElementById("field-menu-toggle"), panel=document.getElementById("field-menu");
 if(!toggle||!panel)return;
 toggle.setAttribute("aria-expanded",String(open));panel.hidden=!open;
 if(focus)toggle.focus();
}
let wired=false;
function afterRender(){
 if(wired)return;wired=true;
 document.addEventListener("click",ev=>{
  const toggle=document.getElementById("field-menu-toggle"),target=ev.target;
  if(!toggle||!target?.closest)return;
  if(target.closest("#field-menu-toggle")){show(toggle.getAttribute("aria-expanded")!=="true",false);return;}
  if(toggle.getAttribute("aria-expanded")!=="true")return;
  if(target.closest("#field-menu a")){show(false,true);return;}
  if(!target.closest("#field-menu"))show(false,false);
 });
 document.addEventListener("keydown",ev=>{
  const toggle=document.getElementById("field-menu-toggle"),panel=document.getElementById("field-menu");
  if(ev.key!=="Escape"||toggle?.getAttribute("aria-expanded")!=="true")return;
  if(ev.target!==toggle&&!panel?.contains(ev.target)){show(false,false);return;}
  ev.preventDefault();show(false,true);
 });
}
function canonicalRoute(loc,hist,target,onSynchronous){
 try{hist?.replaceState?.(null,"",target);}catch(_){}
 if(loc.hash===target){onSynchronous?.();return true;}
 loc.hash=target;return false;
}
function resumeGate(gates,notes){
 const allowed=new Set((Array.isArray(gates)?gates:[]).map(x=>x.id)), rows=Array.isArray(notes)?notes:[];
 let chosen=null;
 for(const row of rows)if(row&&allowed.has(row.gate)&&typeof row.at==="string"&&Number.isFinite(Date.parse(row.at))&&(!chosen||chosen.at<=row.at))chosen=row;
 return chosen?.gate||"";
}
host.FieldNav={header,footer,afterRender,section,canonicalRoute,resumeGate};
})(typeof window==="object"?window:globalThis);
