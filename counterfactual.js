/* Fieldwork: a local, deterministic experiment after one practice case in each path. */
(function(root){
"use strict";

const fixtures={
 backend:{
  caseId:"1",title:"How many claims can commit?",baseline:"1",
  setup:"Keep the worked case’s two one-kit claimers and atomic conditional write. Vary only how many kits are present before either claim.",
  prompt:"Predict the committed claim count with zero kits or two kits. Could either choice produce more claims than kits?",
  label:"Starting kit count",
  choices:[["1","1 kit"],["0","0 kits"],["2","2 kits"]],
  assumption:"Each committed update takes exactly one kit, and the stock predicate is evaluated while the row lock is held.",
  limitation:"This is one stock row. An order record or any other write still needs to be coordinated with the stock update.",
  run(value){
   const kits=Number(value), requests=2, wins=Math.min(requests,kits);
   return {result:wins+" committed · "+(requests-wins)+" rejected · "+(kits-wins)+" kits left",
    calculation:"Committed = min(2, "+kits+") = "+wins+"; remaining = "+kits+" − "+wins+" = "+(kits-wins)+"."};
  }
 },
 fde:{
  caseId:"1",title:"Resend the same event again",baseline:"1",
  setup:"Keep E8 → R84 and E9 → R85 as the two original events. Only the number of extra E8 deliveries changes. Deduplication stays on.",
  prompt:"Predict which changes as E8 repeats: delivery count, created orders, or both.",
  label:"Extra deliveries of E8",
  choices:[["1","1 resend"],["0","0 resends"],["2","2 resends"],["4","4 resends"]],
  assumption:"The partner reuses the stable ID E8 and the transaction both saves that ID and creates its order.",
  limitation:"This counts durable orders in one database. It does not prove exactly-once email, webhook, or other external effects.",
  run(value){
   const repeats=Number(value), deliveries=2+repeats, unique=deliveries-repeats;
   return {result:unique+" orders · "+repeats+" duplicate "+(repeats===1?"delivery":"deliveries")+" ignored",
    calculation:"Total deliveries = 2 originals + "+repeats+" "+(repeats===1?"resend":"resends")+" = "+deliveries+"; orders = "+deliveries+" − "+repeats+" = "+unique+"."};
  }
 },
 ai:{
  caseId:"0",title:"Move the held-out comparison",baseline:"81",
  setup:"Small stays at 86 of 100 correct on the held-out triage set. Hypothesize a different observed correct count for Large on the same 100 examples.",
  prompt:"At what count does the choice first become a tie? Would a tie prove that the models make the same errors?",
  label:"Large: correct held-out examples",
  choices:[["81","81 of 100"],["86","86 of 100"],["87","87 of 100"],["90","90 of 100"]],
  assumption:"Both values use the same labeled cases and standard accuracy. The original training scores are not used to choose a winner.",
  limitation:"A tie means equal aggregate accuracy here, not equal errors, statistical equivalence, or equal readiness to ship.",
  run(value){
   const small=86, large=Number(value), gap=small-large, winner=gap>0?"Small leads":gap<0?"Large leads":"Tie on this sample";
   return {result:winner+" · "+small+"% vs "+large+"%",
    calculation:small+"/100 − "+large+"/100 = "+gap+" percentage "+(Math.abs(gap)===1?"point":"points")+" (Small minus Large)."};
  }
 },
 data:{
  caseId:"0",title:"Change what the metric counts",baseline:"line",
  setup:"Hold the three rows fixed: U1 line 1 p1, U1 line 2 p2, U2 line 1 p2. The selected key is the only change.",
  prompt:"Predict the result when counting unique orders instead of item lines. What does counting products answer instead?",
  label:"Distinct counting key",
  choices:[["line","Order ID and line number"],["order","Order ID only"],["product","Product code only"]],
  assumption:"No row is missing a key, and all three belong to the same reporting interval. Order line numbers are unique within an order.",
  limitation:"None of these keys counts units purchased or revenue. Those need explicitly aggregated quantity or amount fields.",
  run(value){
   const rows=[["U1","1","p1"],["U1","2","p2"],["U2","1","p2"]];
   const keys=[...new Set(rows.map(([order,line,product])=>value==="line"?order+" / "+line:value==="order"?order:product))];
   const unit=value==="line"?"item lines":value==="order"?"orders":"distinct products";
   return {result:keys.length+" "+unit,calculation:"Unique keys: "+keys.join(", ")+" → "+keys.length+" across 3 rows."};
  }
 },
 platform:{
  caseId:"0",title:"Find the exact reliability boundary",baseline:"30",
  setup:"In the same 10-minute window, keep 1,000 checkout attempts and a 99% success target. Change only the failed-attempt count.",
  prompt:"Predict the largest failure count that still meets the stated target. Check the result on either side of that boundary.",
  label:"Failed checkout attempts",
  choices:[["30","30 failures"],["9","9 failures"],["10","10 failures"],["11","11 failures"]],
  assumption:"Each attempt has one binary outcome. Exactly 99% success meets this target; it does not have to exceed it.",
  limitation:"This illustrative window is not a monthly SLO result or an alert policy. It excludes latency and duplicate retries.",
  run(value){
   const trials=1000, errors=Number(value), successes=trials-errors, allowed=10;
   return {result:(successes/10).toFixed(1)+"% successful · target "+(errors<=allowed?"met":"missed"),
    calculation:"(1,000 − "+errors+") ÷ 1,000 = "+(successes/10).toFixed(1)+"%; this window allows up to "+allowed+" failures."};
  }
 },
 security:{
  caseId:"1",title:"Check a write-scope change on paper",baseline:"A",
  setup:"Keep the Region A worker’s invoice-read grant and all other rules fixed. Change only the scope of its report-write grant in this synthetic role table.",
  prompt:"Predict which setting allows both required actions without allowing Region B report writes.",
  label:"Report write scope in the fixed table",
  choices:[["A","Region A only"],["none","No report write"],["AB","Regions A and B"]],
  assumption:"This model denies anything not on its allowlist. The fixed allowed action is reading Region A invoices.",
  limitation:"The result applies only to these toy operations. It does not test live identities, deployment policies, role inheritance, or credential handling.",
  run(value){
   const writeA=value==="A"||value==="AB", writeB=value==="AB", required=1+Number(writeA);
   return {result:required+" of 2 required allowed · Region B report write "+(writeB?"allowed (unneeded)":"denied"),
    calculation:"Read A invoices: allowed. Write A reports: "+(writeA?"allowed":"denied")+". Write B reports: "+(writeB?"allowed":"denied")+". Invoice edits, B invoice reads, and user management stay denied."};
  }
 },
 embedded:{
  caseId:"0",title:"Check the freshness boundary",baseline:"110",
  setup:"The last sample is still 22 °C at t=7.5 s. Keep the 3-second cutoff and no new sample; change only the display refresh time.",
  prompt:"Predict whether a reading exactly three seconds old is stale under the rule ‘age greater than 3 s.’",
  label:"Display refresh time",
  choices:[["110","11.0 s"],["95","9.5 s"],["105","10.5 s"],["106","10.6 s"]],
  assumption:"The sample time and refresh time share one monotonic clock. The cutoff uses strictly greater than, not greater than or equal to.",
  limitation:"The model already has a sample. It does not simulate boot without a sample, a reset, or timing from a second device.",
  run(value){
   const refresh=Number(value), sample=75, age=refresh-sample, cutoff=30, stale=age>cutoff;
   return {result:(stale?"Stale · last known 22 °C":"Fresh · show 22 °C"),
    calculation:(refresh/10).toFixed(1)+" − 7.5 = "+(age/10).toFixed(1)+" s; "+(age/10).toFixed(1)+" > 3.0 is "+String(stale)+"."};
  }
 }
};

const escape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
function experiment(pathId,caseId){
 if(typeof pathId!=="string"||!Object.hasOwn(fixtures,pathId))return null;
 const fixture=fixtures[pathId];
 return fixture.caseId===String(caseId)?fixture:null;
}
function evaluate(pathId,caseId,value){
 const fixture=experiment(pathId,caseId);
 if(!fixture||!fixture.choices.some(([key])=>key===value))return null;
 return fixture.run(value);
}
function view(pathId,caseId){
 const x=experiment(pathId,caseId);
 if(!x)return "";
 const id="what-if-"+pathId+"-"+String(caseId), base=x.run(x.baseline), h=escape;
 return '<article class="field-counterfactual" data-counterfactual="'+h(pathId)+'" data-counterfactual-case="'+h(caseId)+'" aria-labelledby="'+id+'-title">'+
  '<div class="counterfactual-intro"><p class="eyebrow">PAIRED EXPERIMENT</p><h4 id="'+id+'-title">'+h(x.title)+'</h4>'+
  '<p>'+h(x.setup)+'</p><p>'+h(x.prompt)+'</p></div>'+
  '<div class="counterfactual-control"><label for="'+id+'-value">'+h(x.label)+'</label>'+
  '<select id="'+id+'-value" data-counterfactual-value aria-describedby="'+id+'-help">'+x.choices.map(([value,label])=>
   '<option value="'+h(value)+'"'+(value===x.baseline?' selected':'')+'>'+h(label)+(value===x.baseline?' (baseline / reset)':'')+'</option>'
  ).join("")+'</select><p class="counterfactual-help" id="'+id+'-help">Change one input. Select the baseline again to reset.</p></div>'+
  '<dl class="counterfactual-pair"><div><dt>Before · fixed baseline</dt><dd><strong>'+h(base.result)+'</strong><span>'+h(base.calculation)+'</span></dd></div>'+
  '<div><dt>After · selected input</dt><dd role="status" aria-live="polite" aria-atomic="true"><strong data-counterfactual-result>'+h(base.result)+'</strong><span data-counterfactual-calculation>'+h(base.calculation)+'</span><span class="counterfactual-help" data-counterfactual-state>No change yet.</span></dd></div></dl>'+
  '<div class="counterfactual-notes"><p><strong>Assumption:</strong> '+h(x.assumption)+'</p><p><strong>Limitation:</strong> '+h(x.limitation)+'</p></div>'+
  '</article>';
}
function input(e){
 const el=e?.target;
 if(!el?.matches?.("select[data-counterfactual-value]"))return false;
 const section=el.closest(".field-counterfactual");
 if(!section)return false;
 const pathId=section.dataset.counterfactual, caseId=section.dataset.counterfactualCase;
 const x=experiment(pathId,caseId), result=evaluate(pathId,caseId,el.value);
 if(!x||!result)return false;
 const output=section.querySelector("[data-counterfactual-result]"),
  calculation=section.querySelector("[data-counterfactual-calculation]"),
  status=section.querySelector("[data-counterfactual-state]");
 if(!output||!calculation||!status)return false;
 output.textContent=result.result;
 calculation.textContent=result.calculation;
 status.textContent=el.value===x.baseline?"Back to the baseline.":"Comparison updated.";
 return true;
}
root.FieldCounterfactual=Object.freeze({view,input,evaluate});
})(typeof window==="object"?window:globalThis);
