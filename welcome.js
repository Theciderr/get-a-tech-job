/* Fieldwork V7 fresh welcome. The starter choice is intentionally not progress. */
(function(root){
"use strict";
const previews=new WeakMap();
const fullCase="#/practice?path=fde&checkpoint=1-1";
const text=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const current=ctx=>ctx.state&&typeof ctx.state==="object"?previews.get(ctx.state)||null:null;
const link=(href,label,cls="")=>'<a href="'+text(href)+'"'+(cls?' class="'+cls+'"':"")+'>'+text(label)+'</a>';
function response(choice){
 if(!choice)return "";
 return '<div class="welcome-answer" id="welcome-answer" tabindex="-1" aria-labelledby="welcome-answer-title"><p class="eyebrow">THE ENGINEERING CALL</p>'+
 '<h3 id="welcome-answer-title">'+(choice==="one"?"Right: one order.":"Show one order, not two.")+'</h3>'+
 '<p>'+(choice==="one"?"The receipt identifies one sale. The different delivery IDs only tell you the message reached the store twice.":"The two delivery IDs are two attempts to deliver a message, not two sales. Both point to receipt #301, so the store should record that sale just once.")+'</p>'+
 '<details class="welcome-term"><summary>What is a webhook?</summary><p>A webhook is an automatic message from one app to another. If the sender doesn’t hear back, it may retry the same event. The receiving app needs a stable ID so it can spot the repeat.</p></details>'+
 '<div class="welcome-next">'+link(fullCase,"Try the full practice case","button primary")+'<button type="button" class="button ghost" data-welcome-reset>Try this sample again</button></div><p class="welcome-next-detail">The next case asks how the receiving app should handle a retry. This sample does not save progress.</p></div>';
}
function caseBody(choice){
 return '<div class="welcome-case-content"><header class="welcome-case-head"><div><p class="eyebrow">FIRST DECISION</p><h2 id="welcome-case-title">Two messages arrive.</h2></div><span class="welcome-sample-badge">Sample</span></header>'+
 '<p class="welcome-case-context">The shop gives each sale its own receipt number.</p>'+
 '<div class="welcome-messages" aria-label="Two messages about the same receipt">'+
 '<article aria-label="First message"><span>MESSAGE 017</span><strong>Receipt #301</strong></article>'+
 '<article aria-label="Second message"><span>MESSAGE 018</span><strong>Receipt #301</strong></article></div>'+
 '<div class="welcome-choice-set" role="group" aria-labelledby="welcome-question"><p id="welcome-question"><strong>How many orders should the shop record?</strong></p>'+
 '<div class="welcome-choices"><button type="button" class="button secondary" data-welcome-choice="one" aria-pressed="'+(choice==="one")+'">One order</button>'+
 '<button type="button" class="button secondary" data-welcome-choice="two" aria-pressed="'+(choice==="two")+'">Two orders</button></div></div>'+response(choice)+'</div>';
}
const plain={backend:"Build the code behind everyday apps, like saving an order.",fde:"Connect a customer’s existing tools so they work together reliably.",ai:"Test when an AI model gives a useful answer and what to do when it doesn’t.",data:"Turn messy records into numbers people can trust.",platform:"Keep apps running and help teams recover when something breaks.",security:"Decide who can see or change data, then check those rules work.",embedded:"Write software that lets sensors, devices and robots respond to the world."};
function route(ctx,track){return typeof ctx.path==="function"?ctx.path(track,"overview"):"#/path/"+encodeURIComponent(track.id)+"/overview";}
function careerLinks(ctx,pathId){
 const known=Array.isArray(ctx.tracks)&&ctx.tracks.some(t=>t.id===pathId);
 const tail=known?"&path="+encodeURIComponent(pathId):"";
 return '<nav class="career-entry-nav actions" aria-label="Career stage">'+link("#/career?mode=first&step=5"+tail,"Ready to apply?","button secondary")+link("#/career?mode=grow"+tail,"Grow while working","button ghost")+'</nav>';
}
function home(ctx){
 const tracks=Array.isArray(ctx.tracks)?ctx.tracks:[];
 const predicate=current(ctx);
 return '<div class="field-welcome"><div class="welcome-spread"><section class="welcome-hero" aria-labelledby="welcome-title">'+
 '<p class="eyebrow">FIELDWORK / CAREER START</p><h1 id="welcome-title">From zero to<em>your first tech role.</em></h1>'+
 '<p class="welcome-lede">Try a real decision, learn the basics, build proof, and apply when you’re ready.</p>'+
 '<div class="welcome-stage-actions actions">'+link("#/career?mode=first&step=1","Start from zero","button primary")+link("#/career?mode=grow","Grow while working","button secondary")+link("#/career?mode=first&step=5","Already have work to show?","welcome-atlas-link")+'</div>'+
 '<p class="welcome-reassurance">Start with a shop puzzle. No code or setup needed.</p>'+
 '<div class="welcome-intro-actions"><button type="button" class="welcome-start-button" data-welcome-jump>Try the shop puzzle <span aria-hidden="true">↓</span></button>'+link("#/atlas","Explore all paths","welcome-atlas-link")+'</div></section>'+
 '<section id="welcome-case" class="welcome-case" aria-labelledby="welcome-case-title">'+caseBody(predicate)+'</section></div>'+
 '<details class="welcome-start-options"><summary>Not sure where to start?</summary><div class="welcome-intent-grid">'+
 '<article><h3>Find work you’d enjoy</h3><p>Pick an interest and see which paths use it.</p>'+link("#/explore","Use the path finder")+'</article>'+
 '<article><h3>Compare the paths</h3><p>See what people build, what to learn, and what to try.</p>'+link("#/atlas","Open the path catalogue")+'</article>'+
 '<article><h3>Make time to try one</h3><p>Set aside a little time and get a plan you can adjust.</p>'+link("#/plan","Make a study plan")+'</article></div></details>'+
 '<section class="welcome-directory" aria-labelledby="welcome-directory-title"><header><div><p class="eyebrow">INDEX / CAREER PATHS</p><h2 id="welcome-directory-title">The path catalogue</h2></div><p>Select a path to see the work, lessons, and practice labs.</p></header>'+
 '<ul>'+tracks.map((t,i)=>'<li><a href="'+text(route(ctx,t))+'"><span class="welcome-index" aria-hidden="true">'+String(i+1).padStart(2,"0")+'</span><span><strong>'+text(t.name)+'</strong><small>'+text(plain[t.id]||t.tagline)+'</small></span><span class="welcome-arrow" aria-hidden="true">↗</span></a></li>').join("")+'</ul></section></div>';
}
function onClick(e,ctx){
 const intro=e.target?.closest?.("[data-welcome-jump]");
 if(intro?.hasAttribute?.("data-welcome-jump")){
  const q=document.querySelector("#welcome-question");if(q){q.setAttribute("tabindex","-1");q.focus({preventScroll:true});q.scrollIntoView?.({block:"center",behavior:"auto"});}return true;
 }
 const button=e.target?.closest?.("[data-welcome-choice],[data-welcome-reset]");
 if(!button||!ctx.state||typeof ctx.state!=="object")return false;
 const area=button.closest(".welcome-case");if(!area)return false;
 const choice=button.getAttribute("data-welcome-choice");
 if(choice==="one"||choice==="two")previews.set(ctx.state,choice);
 else if(button.hasAttribute("data-welcome-reset"))previews.delete(ctx.state);
 else return false;
 area.innerHTML=caseBody(current(ctx));
 area.querySelector(choice?"#welcome-answer":"[data-welcome-choice=one]")?.focus({preventScroll:false});
 return true;
}
root.FieldWelcome={home,onClick,careerLinks};
})(typeof window==="object"?window:globalThis);
