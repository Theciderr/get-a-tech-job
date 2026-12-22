/* Continuity for pre-existing learner tools. Preserve bookmarks and progress records. */
((w)=>{"use strict";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const labels={overview:"Role reflection",learn:"Lesson notebook",lab:"Hands-on lab",projects:"Project studio",career:"Interview & application log",review:"Project review"};
const associations={backend:[1,2,3,2,4,3],fde:[1,2,2,3,3,4],ai:[1,3,2,3,3,4],data:[2,1,3,4,4,4],platform:[1,2,3,4,2,4],security:[1,2,3,3,4,4],embedded:[1,2,4,3,4,4]};
const guides=id=>w.FieldCurriculumGuides?.[id], gate=(t,id)=>guides(t.id)?.gates?.find(g=>g.id===id)||null;
const companions={backend:["0-0","0-1","2-1","2-0"],fde:["0-0","0-1","1-1","2-1","2-0"],ai:["0-0","1-0","1-1","2-1","0-1"],data:["0-1","0-0","1-0","1-1","2-1"],platform:["0-0","0-1","1-0","1-1","2-0"],security:["0-0","0-1","1-1","2-0","2-1"],embedded:["0-0","0-1","1-1","2-0","2-1"]};
function companion(t,id){const idx=guides(t.id)?.gates?.findIndex(g=>g.id===id);return Number.isInteger(idx)&&idx>=0?companions[t.id]?.[idx]||"":"";}
const page=(t,s="")=>"#/curriculum?path="+encodeURIComponent(t.id)+s;
function getHash(){try{return typeof location==="object"?location.hash:"";}catch{return "";}}
function origin(t,tab,h=getHash()){
 const q=new URLSearchParams(String(h).split("?")[1]||"");let g=gate(t,q.get("fromGate"));
 if(!g&&tab==="learn"){const ck=q.get("checkpoint")||"",m=/^([0-2])-([01])$/.exec(ck);if(m)g=gate(t,t.id+"-g"+associations[t.id]?.[2*Number(m[1])+Number(m[2])]);}
 return g;
}
function back(t,tab,h=getHash()){
 const g=origin(t,tab,h);
 if(g)return {href:page(t,"&view=learn&gate="+encodeURIComponent(g.id)),label:"Back to "+g.title};
 return {href:page(t,"&view=learn"),label:"Open the learning map"};
}
function crumb(t,tab){const g=origin(t,tab),a=back(t,tab);return '<nav class="path-tool-crumb" aria-label="Breadcrumb"><a href="#/atlas">Explore paths</a><span aria-hidden="true">/</span><a href="'+esc(page(t))+'">'+esc(t.short||t.name)+'</a><span aria-hidden="true">/</span><span aria-current="page">'+esc(labels[tab]||"Path tool")+'</span></nav>'+(g?'<p class="tool-return"><a href="'+esc(a.href)+'">← '+esc(a.label)+'</a></p>':"");}
const link=(href,label)=>'<a href="'+esc(href)+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
function sidebar(t,tab,ctx={}){
 const active=labels[tab]||"Path tool",pid=encodeURIComponent(t.id),g=origin(t,tab),b=back(t,tab);
 const choose=page(t,"&view=projects"), next={
  overview:[page(t,"&view=learn"),"Open the learning map","See the ordered skills and begin a worked example."],
  learn:[g?b.href:page(t,"&view=learn"),g?b.label:"Open the learning map","Keep your original notebook and proofs; the learning map shows how this skill fits the role."],
  lab:[choose,"Choose a project brief","Use the lab result to decide what you want to build and how to test it."],
  projects:["#/career?mode=first&path="+pid+"&step=4","Rehearse your project story","Use a result you can verify to explain one technical decision."],
  career:["#/work?path="+pid,"Back to my work","See your work, portfolio and private career tools together."],
  review:["#/path/"+pid+"/projects","Open project studio","Revise your artifact before deciding what belongs in the portfolio."]}[tab]||[b.href,b.label,""];
 return '<aside class="workbench-side path-tool-guide" data-path-id="'+esc(t.id)+'"><p class="eyebrow">PATH / '+esc(t.short||t.name)+'</p><section class="tool-continue"><p class="eyebrow">AFTER THIS</p><h2>'+link(next[0],next[1])+'</h2><p>'+esc(next[2])+'</p></section><details class="tool-options"><summary>Path tools &amp; switching</summary><p>'+esc(active)+' is open. Your work stays with this path.</p><label for="switch-section">Open another tool</label><select id="switch-section">'+Object.entries(labels).map(([id,title])=>'<option value="'+id+'" '+(id===tab?'selected':'')+'>'+esc(title)+'</option>').join("")+'</select><label for="switch-path">Switch path</label><select id="switch-path">'+Array.from(ctx.tracks||[],r=>'<option value="'+esc(r.id)+'" '+(r.id===t.id?'selected':'')+'>'+esc(r.name)+'</option>').join("")+'</select></details></aside>';
}
w.FieldPathTools={companion,origin,back,crumb,sidebar};
})(window);
