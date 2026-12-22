/* Fieldwork first-role studio. Stage selection is orientation, not a completion record. */
(function(root){
"use strict";
const stages=["Orient","Foundations","Build proof","Rehearse","Apply"];
const labels=["Start here","Try the work","Make it visible","Explain it","Look for a role"];
const e=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const arr=x=>Array.isArray(x)?x:[];
const hash=(path,step=1)=>"#/career?mode=first&path="+encodeURIComponent(path)+"&step="+step;
const workspace=(id,tab,query="")=>"#/path/"+encodeURIComponent(id)+"/"+tab+(query?"?"+query:"");
const link=(href,label,kind="secondary")=>'<a class="button '+kind+'" href="'+e(href)+'">'+e(label)+'</a>';
const more=(label,body)=>'<details class="zero-more"><summary>'+e(label)+'</summary>'+body+'</details>';
const bullet=xs=>arr(xs).length?'<ul>'+xs.map(x=>'<li>'+e(x)+'</li>').join("")+'</ul>':"";
const heading=(n,title,description)=>'<header class="zero-stage-head"><p class="eyebrow">STAGE 0'+n+' / '+stages[n-1]+'</p><h2 id="zero-stage-title" tabindex="-1">'+e(title)+'</h2><p>'+e(description)+'</p></header>';
const external=r=>{try{const u=new URL(r.url);return u.protocol==="https:"&&!u.username&&!u.password?'<a href="'+e(u.href)+'" target="_blank" rel="noopener noreferrer">'+e(r.title)+' ↗</a>':"";}catch(_){return "";}};
function stageView(t,level,z,d){
 const id=t.id, lesson=z.next?.checkpoint&&/^[0-2]-[0-1]$/.test(z.next.checkpoint)?z.next.checkpoint:"0-0";
 const next=(n,text)=>link(hash(id,n),text,"primary");
 switch(level){
  case 1:return heading(1,"See what this work feels like","You don’t need a portfolio to explore. Start with one tiny example and decide whether the kind of problem interests you.")+
   '<div class="zero-callout"><p class="eyebrow">WHAT YOU’LL WORK ON</p><p>'+e(z.fixture||t.tagline||t.description)+'</p></div>'+
   (z.prereq?'<p><strong>To start:</strong> '+e(z.prereq)+'</p>':'')+'<div class="actions">'+link("#/explore","Help me choose a path")+link(workspace(id,"overview"),"Explore this role","ghost")+'</div>';
  case 2:return heading(2,"Try the first exercise","Read the example, make a prediction, then check the result. No setup required for this exercise.")+
   (arr(z.vocabulary).length?more("Words to know",'<dl>'+z.vocabulary.map(x=>'<div><dt>'+e(x.word)+'</dt><dd>'+e(x.meaning)+'</dd></div>').join("")+'</dl>'):"")+
   (z.fixture?'<div class="zero-fixture"><p class="eyebrow">THE EXAMPLE</p><p>'+e(z.fixture)+'</p></div>':"")+
   (arr(z.steps).length?'<ol class="zero-steps">'+z.steps.map(x=>'<li>'+e(x)+'</li>').join("")+'</ol>':"")+
   (z.check?.question?'<p><strong>Check yourself:</strong> '+e(z.check.question)+'</p>':"")+
   (z.check?.answer||z.expected?more("Check your answer",'<p>'+e(z.check?.answer||z.expected)+'</p>'+(z.expected&&z.expected!==z.check?.answer?'<p><strong>Expected result:</strong> '+e(z.expected)+'</p>':"")):"")+
   (z.practice?'<p class="zero-muted"><strong>Try it again:</strong> '+e(z.practice)+'</p>':"")+
   (root.FieldBasics?.view()||"")+(root.FieldBridge?.view(id)||"")+
   '<div class="actions">'+(root.FieldProgram?.list(id).length?link(root.FieldProgram.planHref(id,'primer-files'),"Save my first result and start the study plan","primary"):"")+(root.FieldCurriculumGuides?.[id]?.gates?.[0]?link("#/curriculum?path="+encodeURIComponent(id)+"&view=learn&gate="+encodeURIComponent(id+"-g1"),"Start lesson 1: "+root.FieldCurriculumGuides[id].gates[0].title,root.FieldProgram?.list(id).length?"secondary":"primary"):link(workspace(id,"learn","checkpoint="+lesson),z.next?.label||"Open the first lesson","primary"))+link(root.FieldProgram?.planHref(id)||hash(id,3),root.FieldProgram?"Plan these lessons around my week":"Already have a result? Build proof","ghost")+'</div>';
  case 3:return heading(3,"Make one piece of evidence","Show what you did, the result you saw, and how someone else could check it. A small completed artifact is enough to start.")+
   '<div class="zero-callout"><p class="eyebrow">FROM THE FIRST EXERCISE</p><p>'+e(z.proof||t.levels?.[0]?.checkpoints?.[0]?.proof)+'</p></div>'+
   (root.FieldBridge?.view(id)||"")+(d.proof?'<p><strong>Build on it:</strong> '+e(d.proof)+'</p>':"")+
   '<div class="actions">'+link(workspace(id,"projects"),"Open project studio","primary")+link(hash(id,4),"Move to rehearsal")+'</div>';
  case 4:return heading(4,"Explain your decision out loud","Use your own evidence. Name the problem, your choice, one trade-off, and what your test actually showed.")+
   (d.interview?'<div class="zero-callout"><p class="eyebrow">PRACTICE PROMPT</p><p>'+e(d.interview)+'</p></div>':"")+
   '<p>Try a one-minute answer. If you didn’t test a claim, say what you would test rather than guessing the result.</p>'+
   more("Self-check your answer","<p>Could someone follow the sequence? Did you name a trade-off and distinguish what you observed from what you would test next?</p>")+'<div class="actions">'+link(workspace(id,"career","focus=interview"),"Practice my answer","primary")+link(hash(id,5),"Move to applications")+'</div>';
  default:return heading(5,"Find roles you can credibly apply to","You don’t have to finish every lesson before searching. Compare the posting to work you can honestly describe.")+
   (d.apply?'<p>'+e(d.apply)+'</p>':"")+
   '<div class="zero-callout"><p class="eyebrow">EXAMPLE SEARCHES · NOT LIVE JOBS</p>'+bullet(d.roleTitles)+(arr(d.searchTerms).length?'<p><strong>Try:</strong> '+d.searchTerms.map(e).join(' · ')+'</p>':"")+'</div>'+
   '<p><strong>Before you apply:</strong> Check the posting’s eligibility, experience, location and work authorization. Separate mandatory criteria from preferences. If a mandatory criterion is missing or unclear, check with the employer or choose another role. For a suitable role, identify work you really did and any remaining gap.</p>'+
   '<div class="actions">'+link(workspace(id,"career","focus=applications"),"Open application tracker","primary")+link(workspace(id,"career","focus=interview"),"Open interview notes")+'</div>'+
   (d.searchTerms?.[0]?'<p class="zero-source"><a href="https://www.linkedin.com/jobs/search/?keywords='+e(encodeURIComponent(d.searchTerms[0]))+'" target="_blank" rel="noopener noreferrer">Find internship openings on LinkedIn ↗</a> <span class="zero-muted">External search. Choose a location and verify the employer’s posting.</span></p>':"")+
   (root.FieldApplicationBrief?.view(id)||"");
 }
}
function view({tracks=[],t,data,stage}){
 if(!t)return "";
 const primary=root.FieldCareerData?.[t.id]||data||{}, d=primary.first||data?.first||{};
 const z=root.FieldZeroData?.[t.id]||(data?.steps?data:{});
 const n=stages[Number(stage)-1]?Number(stage):1, ref=external(z.reference);
 const prev=n>1?link(hash(t.id,n-1),"Previous stage","ghost"):"";
 const onward=n<5?link(hash(t.id,n+1),"Next: "+stages[n],"ghost"):"";
 return '<section class="zero-guide" aria-labelledby="career-title"><header class="zero-mast"><div><p class="eyebrow">FIELDWORK / FIRST TECHNICAL ROLE</p><h1 id="career-title">From first exercise <br>to first role.</h1><p>Learn a skill, build something you can explain, then compare it to a real role.</p>'+(n===1?'<div class="zero-launch">'+link(hash(t.id,2),"Try the first exercise","primary")+'<small>No coding experience or setup needed</small></div>':"")+'</div><div class="zero-picker"><label for="career-path">Engineering path</label><select id="career-path" data-career-path>'+arr(tracks).map(x=>'<option value="'+e(x.id)+'"'+(t.id===x.id?" selected":"")+'>'+e(x.name)+'</option>').join("")+'</select>'+link("#/career?mode=grow&path="+encodeURIComponent(t.id),"Already working? Make a growth plan","ghost")+'</div></header>'+
 '<div class="zero-layout"><div class="zero-main"><nav class="zero-route" aria-label="First-role stages">'+stages.map((s,i)=>'<a href="'+e(hash(t.id,i+1))+'" '+(i+1===n?'aria-current="step"':'')+'><span class="zero-no" aria-hidden="true">'+String(i+1).padStart(2,"0")+'</span><strong>'+s+'</strong></a>').join("")+'</nav>'+
 '<article class="zero-stage" data-zero-stage="'+n+'" aria-label="'+e(stages[n-1])+'">'+stageView(t,n,z,d)+'<nav class="zero-pager" aria-label="Adjacent stages">'+prev+onward+'</nav></article></div>'+
 '<aside class="zero-context"><div class="zero-emblem" aria-hidden="true">'+(root.FieldVisuals?.icon(t.id,52)||"")+'<span>FIELD NOTE / 0'+n+'</span></div><p class="eyebrow">ROUTE / '+e(labels[n-1])+'</p><h2>'+e(t.name)+'</h2>'+(z.proof?'<p><strong>Later, your first artifact:</strong> '+e(z.proof)+'</p>':'')+'<p class="zero-muted">Already know part of this? Jump to the stage you need. The map doesn’t mark lessons complete.</p>'+
 (arr(d.signals).length?more("See useful hiring signals",bullet(d.signals)+"<p>Signals, not rules. Check the actual posting.</p>"):"")+
 (ref?'<p class="zero-source"><strong>Go deeper:</strong> '+ref+'</p>':"")+link("#/curriculum?path="+encodeURIComponent(t.id),"Open role curriculum","ghost")+'</aside></div></section>';
}
root.FieldZero={view,hash};
})(typeof window==="object"?window:globalThis);
