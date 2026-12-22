/* Fieldwork folio: responsive site frame, landmark navigation and shared notices. */
(() => {
"use strict";
const glyph={
 mark:'<svg viewBox="0 0 32 32" width="32" height="32" fill="none" aria-hidden="true"><rect x="1" y="1" width="30" height="30" rx="1.5" stroke="currentColor" stroke-width="1.25"/><path d="M7 24.5V7.5h17.5M12 24.5v-12h12.5M17 24.5v-7h7.5" stroke="currentColor" stroke-width="1.7"/><path d="M24.5 23v2m-1-1h2" stroke="currentColor" stroke-width="1.05"/></svg>',
 menu:'<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M2.5 5h11m-11 6h11" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
 arrow:'<svg viewBox="0 0 16 16" width="15" height="15" fill="none" aria-hidden="true"><path d="M3 8h9m-4-4 4 4-4 4" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const pages={
 career:{href:"#/career?mode=first",title:"Career plan",detail:"Plan your first role or keep growing while working"},
 atlas:{href:"#/atlas",title:"Discover",detail:"Explore and compare engineering paths"},
 dashboard:{href:"#/dashboard",title:"Workspace",detail:"Resume a checkpoint and see your progress"},
 resources:{href:"#/resources",title:"Reading room",detail:"Browse learning sources and field references"},
 portfolio:{href:"#/portfolio",title:"Portfolio",detail:"Collect and export evidence of your work"},
 guide:{href:"#/guide",title:"Learner guide",detail:"Tour the tools and prepare feedback"},
 settings:{href:"#/settings",title:"Data & sync",detail:"Manage storage, sync and backups"}
};
const clean=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function activePage(fallback){
 if(typeof location!=="undefined"&&typeof location.hash==="string"){
  return location.hash.replace(/^#\/?/,"").split(/[/?]/)[0]||"home";
 }
 return fallback||"home";
}
function isDiscover(key){return ["atlas","path","compare","explore"].includes(key);}
function activeAttr(id, key){
 if(id==="dashboard"&&["plan","session","practice"].includes(key))return ' aria-current="location"';
 if(id===key)return ' aria-current="page"';
 if(id==="atlas"&&isDiscover(key))return ' aria-current="location"';
 return "";
}
function desktopLink(id,key){
 const {title,href}=pages[id];
 return '<a href="'+href+'"'+activeAttr(id,key)+'>'+clean(title)+'</a>';
}
function menuLink(id,key,number){
 const {title,href,detail}=pages[id];
 return '<a class="folio-menu-entry" href="'+href+'"'+activeAttr(id,key)+'><span class="folio-menu-number" aria-hidden="true">'+number+'</span><span><strong>'+clean(title)+'</strong><small>'+clean(detail)+'</small></span>'+glyph.arrow+'</a>';
}
function header(active,context){
 const key=activePage(active), method=key==="home"?' aria-current="page"':"";
 const more=["resources","portfolio","settings","guide","career"].includes(key);
 return '<a class="skip" href="#main">Skip to content</a><header class="folio-header" data-field-nav><div class="folio-header-inner"><a class="folio-wordmark" href="#/" aria-label="Fieldwork home"'+method+'>'+glyph.mark+'<span>Fieldwork<small>ENGINEERING ATLAS</small></span></a><nav class="folio-primary" aria-label="Explore and learn">'+desktopLink("atlas",key)+desktopLink("dashboard",key)+'<button class="folio-find" type="button" data-find-open aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg> Find</button></nav><nav class="folio-utilities" aria-label="Reference and account">'+desktopLink("resources",key)+desktopLink("portfolio",key)+desktopLink("settings",key)+desktopLink("guide",key)+'</nav><button class="folio-menu-toggle" type="button" id="field-menu-toggle" aria-expanded="false" aria-controls="field-menu"'+(more?' data-active="true"':'')+'>'+glyph.menu+'<span>Menu</span></button></div><nav id="field-menu" class="folio-menu" aria-label="Reference and account" hidden><div class="folio-menu-inner"><p class="folio-menu-label">REFERENCE &amp; WORK</p>'+menuLink("resources",key,"01")+menuLink("portfolio",key,"02")+menuLink("settings",key,"03")+menuLink("guide",key,"04")+menuLink("career",key,"05")+'</div></nav>'+(key==="path"&&context?.name?'<div class="folio-context"><a href="#/atlas">Discover</a><span aria-hidden="true">/</span><span>'+clean(context.name)+'</span></div>':'')+'</header>';
}
function footer(storageLabel){
 return '<footer class="folio-footer container"><div class="folio-footer-brand"><a href="#/" aria-label="Fieldwork home">'+glyph.mark+'<span>Fieldwork</span></a><p>Engineering practice manual</p></div><nav aria-label="Footer"><a href="#/career?mode=first">Career plan</a><a href="#/atlas">Explore paths</a><a href="#/practice">Decision practice</a><a href="#/plan">Study plan</a><a href="#/session">Session desk</a><a href="#/guide">Learner guide</a><a href="#/settings">Data &amp; sync</a></nav><a id="storage-status-link" class="folio-storage" href="#/settings">'+clean(storageLabel||"Storage status")+'</a></footer><div id="notice" class="sr-status" role="status" aria-live="polite"></div><div id="toast" class="feedback-toast" aria-hidden="true" hidden></div>';
}
function show(open,focus){
 const toggle=document.getElementById("field-menu-toggle"),panel=document.getElementById("field-menu");
 if(!toggle||!panel)return;
 toggle.setAttribute("aria-expanded",String(open));panel.hidden=!open;
 if(focus)toggle.focus();
}
let wired=false;
function afterRender(){
 if(wired)return;
 wired=true;
 document.addEventListener("click",ev=>{
  const target=ev.target,toggle=document.getElementById("field-menu-toggle");
  if(!toggle||!target.closest)return;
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
 if(typeof matchMedia==="function"){
  const atDesktop=matchMedia("(min-width: 769px)");
  atDesktop.addEventListener?.("change",({matches})=>{
   if(!matches)return;
   const focusWasInMenu=document.getElementById("field-menu")?.contains(document.activeElement)||document.activeElement?.id==="field-menu-toggle";
   show(false,false);
   if(focusWasInMenu)document.querySelector(".folio-primary [aria-current],.folio-primary a")?.focus();
  });
 }
}
window.FieldNav={header,footer,afterRender};
})();

