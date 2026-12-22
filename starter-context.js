/* Optional beginner context for a featured retrieval case. No state, scoring, or network. */
(function(host){
"use strict";
const linkedLesson="#/path/fde/learn?checkpoint=1-1";
const firstLesson="#/path/fde/learn?checkpoint=0-0";
const featured=(path,caseId)=>path==="fde"&&(caseId==="1"||caseId===1);

function before(path,caseId){
 if(!featured(path,caseId))return "";
 return '<details class="field-starter-help"><summary>New to this? Read the case terms</summary>'+
  '<div class="field-starter-inner"><p>A shop and its partner are passing messages about customer orders. Here, a delivery means passing a message, not shipping a package.</p>'+
  '<dl><dt>Order and receipt</dt><dd>The order is what the customer asks for. A receipt is a record of the purchase.</dd>'+
  '<dt>Acknowledgment</dt><dd>A short “got it” reply from the receiving system. If the sender sees no reply, it does not know why.</dd>'+
  '<dt>Retry</dt><dd>Another attempt to send a message after waiting for a reply.</dd></dl></div></details>';
}
function after(path,caseId){
 if(!featured(path,caseId))return "";
 return '<section class="field-starter-next" aria-labelledby="field-starter-next-title">'+
  '<p class="eyebrow">YOUR NEXT STEP</p><h4 id="field-starter-next-title">Read the lesson now, build when ready</h4>'+
  '<p>Start by reading the lesson’s main idea and identifying the three checks you would run. The reading is in Fieldwork; running the checks later needs a local app and database.</p>'+
  '<a class="field-starter-link" data-practice-link href="'+linkedLesson+'">Handle duplicates and retries</a>'+
  '<details class="field-starter-help"><summary>One useful term and a no-code starting point</summary>'+
  '<div class="field-starter-inner"><p><strong>Deduplication</strong>, or dedup, means recognizing repeated copies of a message as copies rather than separate messages.</p>'+
  '<p>Prefer to start without code? Read the first lesson and sketch a fictional shop’s requirements in your lesson notes.</p>'+
  '<a class="field-starter-link" data-practice-link href="'+firstLesson+'">Write a discovery brief</a></div>'+
  '</details></section>';
}

host.FieldStarter=Object.freeze({before,after});
})(typeof window==="object"?window:globalThis);
