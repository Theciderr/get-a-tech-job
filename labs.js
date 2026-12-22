/* Fieldwork Labs: small, deterministic learning fixtures. No execution of learner code. */
(function(host){
"use strict";
const lab = (title,mechanism,hypothesis,knob,options,fixture,tradeoff)=>({title,mechanism,hypothesis,knob,options,fixture,tradeoff});
const labs={
backend:lab("Last unit of stock","Test the difference between a stale read and a conditional stock update.","Can both orders succeed when each reads the same initial stock?","Write strategy",[["atomic","Conditional stock update"],["split","Separate read and write"]],["Initial stock = 1 unit","Requests A and B each ask for 1 unit","Both observe the starting count before either writes"],"A conditional write checks and changes stock together. A production system also needs transaction and retry behavior; this fixture models one interleaving."),
fde:lab("A partner retries an event","See how a stable event ID affects duplicate side effects.","If the partner retries after a lost acknowledgment, how many orders will be created?","Retry handling",[["dedupe","Deduplicate using stable event ID"],["always","Create an order on each delivery"]],["Delivery 1: evt-A → order A","Delivery 2: evt-A → order A, retried after timeout","Delivery 3: evt-B → order B"],"Deduplication keeps a retry safe only if recording the event and creating the order cannot fail independently."),
ai:lab("Tune a confidence threshold","Explore precision and coverage on labeled toy data. Non-accepted cases go to review.","If you raise the cutoff, what happens to accepted cases and their precision?","Accept when score is at least",[["0.5","0.50"],["0.7","0.70"],["0.9","0.90"],["1","1.00"]],["A: score .98, positive label","B: score .82, positive label","C: score .80, negative label","D: score .69, positive label","E: score .56, negative label","F: score .21, negative label"],"Stricter cutoffs can reduce false positives while routing more cases to review. This six-case sample is not a model evaluation."),
data:lab("Late and duplicate records","Aggregate an event day while choosing how long to accept late arrivals.","Will a late-arrival window change revenue when duplicate event IDs are ignored?","Allowed lateness",[["0","0 days"],["1","1 day"],["2","2 days"]],["P: day 1, arrives day 1, 10 units","P: same event resent on day 2, 10 units","Q: day 1, arrives day 2, 30 units","R: day 1, arrives day 3, 4 units"],"A longer window improves completeness but asks consumers to handle revisions. Document how corrections and very late rows are processed."),
platform:lab("Spend an error budget","Calculate a request-based availability budget at different targets.","Does the same traffic meet a higher reliability target?","Availability objective",[["990","99.0%"],["995","99.5%"],["999","99.9%"]],["Window = 2,000 requests","Successful requests = 1,988","Failed requests = 12"],"A higher objective leaves less room for failure. Choose it based on user impact, not just a nicer dashboard number."),
security:lab("Review a service role","Audit which tasks a service can perform under each role. This is a defensive access review.","Which intended tasks work after removing unrelated permissions?","Assigned role",[["broad","Broad service role"],["least","Least-privilege service role"]],["Required: read own invoice","Required: write audit event","Not required: edit billing rules","Not required: read unrelated account"],"Least privilege removes grants the workflow does not need. Also test required access after the change and record who approves future role updates."),
embedded:lab("Report stale sensor data","Classify sample age before showing a reading to a user.","Where will a stricter timeout flag stale data, including a missing sample?","Maximum sample age",[["1","1 second"],["3","3 seconds"],["8","8 seconds"]],["Latest ages at ticks A–E: 0 s, 2 s, 4 s, absent, 8 s","A reading at the maximum age is still fresh","Missing is distinct from stale"],"Shorter timeouts surface interruptions sooner and may flag benign delays. Use the expected sampling rate and workload to choose a deadline.")
};
const pct=(a,b)=>b?(100*a/b).toFixed(1)+"%":"undefined (no accepted cases)";
function run(id,key){
 const meta=Object.hasOwn(labs,id)?labs[id]:null;
 if(!meta||!meta.options.some(([k])=>k===String(key)))return null;
 key=String(key);
 let steps=[], metrics=[], n=0;
 if(id==="backend"){
  const atomic=key==="atomic", accepted=atomic?1:2, remaining=0, oversold=accepted-1;
  steps=["A sees 1; B also sees 1.","A writes the reservation and sets stock to 0.",atomic?"B’s conditional update sees 0 and rejects the order.":"B uses its stale read, accepts an order, and rewrites stock as 0."];
  metrics=[["Accepted orders",accepted],["Stored stock",remaining],["Oversold units",oversold]];
 }else if(id==="fde"){
  const dedupe=key==="dedupe", seen=new Set();
  steps=["evt-A","evt-A","evt-B"].map((x,i)=>{
   if(dedupe&&seen.has(x))return "Delivery "+(i+1)+": "+x+" already applied; return prior result.";
   seen.add(x);n++;return "Delivery "+(i+1)+": "+x+" creates order "+n+".";
  });
  metrics=[["Orders created",n],["Duplicate orders",n-2]];
 }else if(id==="ai"){
  const input=[[.98,true],[.82,true],[.80,false],[.69,true],[.56,false],[.21,false]], cut=Number(key);
  const accepted=input.filter(([p])=>p>=cut), positives=accepted.filter(([,label])=>label).length;
  steps=input.map(([p,label],i)=>String.fromCharCode(65+i)+": "+p.toFixed(2)+" → "+(p>=cut?(label?"accept, true positive":"accept, false positive"):"review")+".");
  metrics=[["Accepted",accepted.length],["Review",input.length-accepted.length],["Precision",pct(positives,accepted.length)],["Coverage",pct(accepted.length,input.length)]];
 }else if(id==="data"){
  const input=[["P",0,10],["P",1,10],["Q",1,30],["R",2,4]], seen=new Set();let ignored=0, late=0;
  steps=input.map(([event,lag,units])=>{
   if(seen.has(event)){ignored++;return event+": duplicate ID ignored.";}
   if(lag>Number(key)){late++;return event+": "+lag+" day(s) late, outside the window.";}
   seen.add(event);n+=units;return event+": accepted, added "+units+" units.";
  });
  metrics=[["Day 1 total",n+" units"],["Duplicates ignored",ignored],["Too late",late]];
 }else if(id==="platform"){
  const failed=12, budget=2000*(1000-Number(key))/1000, remaining=budget-failed;
  steps=["Observed availability = 1,988 ÷ 2,000 = 99.4%.","Failure budget = 2,000 × (1 − objective) = "+budget+".","Compare 12 observed failures with "+budget+" allowed."];
  metrics=[["Availability","99.4%"],["Failures allowed",budget],["Budget remaining",remaining],["Target",remaining>=0?"Met":"Missed"]];
 }else if(id==="security"){
  const permissions=[["Read own invoice",true],["Write audit event",true],["Edit billing rules",false],["Read unrelated account",false]];
  const allowed=permissions.filter(([,required])=>key==="broad"||required);
  steps=permissions.map(([verb,required])=>verb+": "+(key==="broad"||required?"allowed":"denied")+" ("+(required?"required":"not required")+").");
  metrics=[["Required tasks permitted",allowed.filter(([,required])=>required).length],["Unneeded permissions",allowed.filter(([,required])=>!required).length]];
 }else if(id==="embedded"){
  const ages=[0,2,4,null,8], results=ages.map(age=>age===null?"missing":age>Number(key)?"stale":"fresh");
  steps=ages.map((age,i)=>"Tick "+String.fromCharCode(65+i)+": "+(age===null?"no sample":age+" s old")+" → "+results[i]+".");
  metrics=[["Fresh",results.filter(x=>x==="fresh").length],["Stale",results.filter(x=>x==="stale").length],["Missing",results.filter(x=>x==="missing").length]];
 }
 return {steps,metrics,summary:metrics.map(([label,value])=>label+": "+value).join("; ")};
}
const drafts=new Map();
function draft(t){
 if(!drafts.has(t.id))drafts.set(t.id,{key:labs[t.id].options[0][0],resultKey:null,reflection:"",message:""});
 return drafts.get(t.id);
}
function grab(s,e){const input=e.target.closest(".lab-studio")?.querySelector("#lab-reflection");if(input)s.reflection=input.value;}
function view(t,b,ctx){
 const meta=labs[t.id];if(!meta)return "";
 const s=draft(t), h=ctx.esc, result=s.resultKey===null?null:run(t.id,s.resultKey), saved=b.evidence?.some(a=>a.id==="lab-"+t.id);
 return ctx.section("LAB / FIELD SIMULATION",meta.title,meta.mechanism)+
 '<div class="lab-studio stack"><section class="panel"><div class="eyebrow">01 / PREDICT</div><h2>Make a hypothesis</h2><p>'+h(meta.hypothesis)+'</p></section>'+
 '<section class="panel"><div class="eyebrow">02 / INSPECT & RUN</div><h2>The fixture</h2><p>Illustrative fixed input, not production data.</p><ul class="lab-fixture">'+meta.fixture.map(x=>'<li>'+h(x)+'</li>').join("")+'</ul>'+
 '<form data-lab-run><label for="lab-control">'+h(meta.knob)+'</label><select id="lab-control" data-lab-control>'+meta.options.map(([k,v])=>'<option value="'+h(k)+'" '+(k===s.key?"selected":"")+'>'+h(v)+'</option>').join("")+'</select><button class="button primary" type="submit">Run simulation</button></form></section>'+
 (result?'<section class="panel" id="lab-result" tabindex="-1" aria-labelledby="lab-result-title"><div class="eyebrow">03 / OBSERVE</div><h2 id="lab-result-title">Simulation result</h2><div class="lab-metrics">'+result.metrics.map(([k,v])=>'<div><strong>'+h(v)+'</strong><span>'+h(k)+'</span></div>').join("")+'</div><ol class="lab-trace">'+result.steps.map(x=>'<li>'+h(x)+'</li>').join("")+'</ol><div class="learning-brief"><strong>What changes in practice?</strong><p>'+h(meta.tradeoff)+'</p></div></section>':'')+
 '<section class="panel"><div class="eyebrow">04 / EXPLAIN</div><h2>Write your reflection</h2><p>Compare the outcome with your prediction. What would you do differently or test next?</p>'+
 '<form data-lab-save><label for="lab-reflection">Your reflection</label><textarea id="lab-reflection" name="reflection" required minlength="20" maxlength="840" placeholder="I expected… Instead I saw… My next test would be…">'+h(s.reflection)+'</textarea><button type="submit" class="button secondary" '+(!result?"disabled":"")+'>'+(saved?"Update portfolio evidence":"Save as portfolio evidence")+'</button></form>'+
 '<p class="lab-message" aria-live="polite">'+h(s.message||(!result?"Run the simulation to unlock saving.":"Only your latest saved evidence for this lab is kept."))+'</p></section></div>';
}
function onClick(){return false;}
function onChange(e,t){
 if(!labs[t.id]||!e.target.matches("[data-lab-control]"))return false;
 const s=draft(t);grab(s,e);s.key=e.target.value;
 if(s.key!==s.resultKey){s.resultKey=null;s.message="";const region=e.target.closest(".lab-studio");region?.querySelector("#lab-result")?.remove();const save=region?.querySelector("[data-lab-save] button");if(save)save.disabled=true;const msg=region?.querySelector(".lab-message");if(msg)msg.textContent="Run the changed setting to unlock saving.";}
 return true;
}
function onSubmit(e,t,ctx){
 const type=e.target.matches("[data-lab-run]")?"run":e.target.matches("[data-lab-save]")?"save":"";
 if(!type||!labs[t.id])return false;
 e.preventDefault();const s=draft(t), meta=labs[t.id];grab(s,e);
 if(type==="run"){
  s.resultKey=s.key;s.message="";ctx.updated("Simulation run complete.","#lab-result");return true;
 }
 const result=run(t.id,s.resultKey), reflection=s.reflection.trim();
 if(!result||reflection.length<20){s.message="Run the simulation, then write a reflection of at least 20 characters.";ctx.updated(s.message,"#lab-reflection");return true;}
 const b=ctx.book(t.id), id="lab-"+t.id, label=meta.options.find(([key])=>key===s.resultKey)[1], i=b.evidence.findIndex(a=>a.id===id);
 if(i<0&&b.evidence.length>=96){s.message="Your path has no room for another artifact. Remove one in Project studio and try again.";ctx.updated(s.message,"#lab-reflection");return true;}
 const artifact={id,title:"Lab: "+meta.title,note:("Toy simulation · "+label+" · "+result.summary+". Reflection: "+reflection).slice(0,1200),url:""};
 if(i>=0)b.evidence[i]=artifact;else b.evidence.push(artifact);
 s.message=i>=0?"Lab evidence updated.":"Lab evidence saved to your portfolio.";
 ctx.updated(s.message,"#lab-reflection");return true;
}
host.FieldLabs={view,onClick,onChange,onSubmit,run};
})(typeof window==="object"?window:globalThis);
