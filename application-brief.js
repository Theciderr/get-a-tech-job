/* Fieldwork: a disposable scratchpad. Only the learner's own words, never a match score. */
(()=>{
 "use strict";
 const kind={required:"Required",preferred:"Preferred",unclear:"Check the wording"};
 function compose({requirement,level,evidence,kindOfEvidence}={}){
  const req=String(requirement||'').trim().slice(0,300),sample=String(evidence||'').trim().slice(0,650);
  if(!req)return {error:"Enter one requirement from a real posting."};
  if(kindOfEvidence==="have"&&!sample)return {error:"Describe one thing you actually did, or choose “Not yet”."};
  const parts=["Posting asks ("+(kind[level]||kind.unclear)+"): "+req];
  if(kindOfEvidence==="have"){parts.push("My evidence: "+sample,"Before using this: check what you personally did, what you observed, and whether the evidence can be shared.");}
  else if(kindOfEvidence==="gap"){parts.push("Evidence: not demonstrated yet."+(sample?"\nNext small step: "+sample:""),"Do not present this gap as completed work. If the employer lists it as required, check the full wording before deciding whether to apply.");}
  else return {error:"Choose whether you already have evidence."};
  return {text:parts.join("\n\n")};
 }
 function view(){return '<details class="career-brief"><summary>Match a real posting to your evidence</summary><div class="career-brief-body"><p>Use one requirement from a posting you found. This scratchpad stays on this page, is not saved, and never sends an application. Leave out names, private links and employer secrets.</p><form data-application-brief><label>One requirement from the posting<textarea name="requirement" maxlength="300" rows="2" required placeholder="Example: Write SQL queries across two tables"></textarea></label><label>How does the posting describe it?<select name="level"><option value="required">Required</option><option value="preferred">Preferred</option><option value="unclear" selected>Not sure; check the wording</option></select></label><label>Do you have an example?<select name="kindOfEvidence" required><option value="" selected>Choose an answer</option><option value="have">Yes, I have done this</option><option value="gap">Not yet</option></select></label><label>Your example, or a next step if you have a gap<textarea name="evidence" maxlength="650" rows="2" placeholder="Something you personally built, tested or explained"></textarea></label><button type="submit" class="button secondary">Review my match</button><div class="career-brief-result" role="status" aria-live="polite" tabindex="-1"></div></form></div></details>'}
 function submit(event){const f=event?.target;if(!f?.matches?.('form[data-application-brief]'))return false;event.preventDefault();const fields={};for(const k of ['requirement','level','evidence','kindOfEvidence'])fields[k]=f.elements.namedItem(k)?.value||'';const out=compose(fields),el=f.querySelector('.career-brief-result');el.textContent=out.error||out.text;el.focus();return true;}
 if(typeof document!=="undefined")document.addEventListener?.('submit',submit);
 window.FieldApplicationBrief=Object.freeze({view,compose,submit});
})();
