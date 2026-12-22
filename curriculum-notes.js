/* Private, revision-pinned observations. Neither a certificate nor a public portfolio item. */
(function(w){'use strict';
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
 const maxNotes=32; const kinds={guided:'Guided practice',independent:'Independent work',field:'Own or authorized real work'};
 const gateFor=(p,g)=>Object.hasOwn(w.FieldCurriculumGuides||{},p)?w.FieldCurriculumGuides[p].gates.find(x=>x.id===g):null;
 function entry(path,gate,values,{now=()=>new Date().toISOString(),uid=()=>w.crypto?.randomUUID?.()||'n'+Date.now().toString(36)+Math.random().toString(36).slice(2)}={}){
  const spec=gateFor(path,gate);if(!spec)throw Error('This lesson is not available.');
  const observation=String(values?.observation||'').trim(),method=String(values?.method||'').trim(),kind=values?.kind;
  if(!Object.hasOwn(kinds,kind))throw Error('Choose how you did the work.');
  if(!observation||!method)throw Error('Describe what you observed and how you checked it.');
  if(observation.length>800||method.length>450)throw Error('Shorten the observation or check before saving.');
  return {id:uid(),gate,revision:spec.revision,criterion:spec.criteria,kind,observation,method,at:now()};
 }
 function append(list,n){const a=Array.isArray(list)?list:[];if(a.length>=maxNotes)throw Error('This path has 32 entries. Export a private backup and remove an entry before adding more.');if(a.some(x=>x.id===n.id))throw Error('This entry already exists.');return [...a,n];}
 function history(list,gate,canRemove=false){const rows=(list||[]).filter(x=>x.gate===gate).slice().reverse();if(!rows.length)return '<p>No observations saved for this gate yet.</p>';return rows.map(n=>'<article class="curr-note-record"><strong>'+esc(kinds[n.kind]||'Self-reported work')+'</strong><small> '+esc(n.at.slice(0,10))+' · rubric r'+esc(n.revision)+' · self-recorded</small><p>'+esc(n.observation)+'</p><p><b>How I checked:</b> '+esc(n.method)+'</p><details><summary>Criterion at the time</summary><p>'+esc(n.criterion)+'</p></details>'+(canRemove?'<button class="button ghost" type="button" data-gate-remove="'+esc(n.id)+'">Remove this observation</button>':'')+'</article>').join('');}
 function view(path,gate,state){const spec=gateFor(path,gate);if(!spec)return '';const entries=state?.paths?.[path]?.gateNotes||[];
  return '<details class="curr-gate-notes" data-gate-notebook data-path="'+esc(path)+'" data-gate="'+esc(gate)+'"><summary>My private work log · <span data-note-count>'+entries.filter(n=>n.gate===gate).length+'</span> saved</summary><p>Keep a note of what you actually tried. This does not mark a gate passed or add anything to your shareable portfolio. Leave out customer and employer data.</p><form data-gate-note-form><label>What kind of work did you do?<select name="kind" required><option value="">Choose one</option><option value="guided">Guided practice</option><option value="independent">Independent work</option><option value="field">Own or authorized real work</option></select></label><label>What happened?<textarea name="observation" required maxlength="800" rows="2"></textarea></label><label>What input, test or comparison did you use?<textarea name="method" required maxlength="450" rows="2"></textarea></label><button type="submit" class="button secondary">Save private observation</button></form><p role="status" tabindex="-1" data-note-status></p><div data-note-history>'+history(entries,gate,true)+'</div></details>';
 }
 const bound=new WeakSet();
 function mount(host,{state,saveGateNote,removeGateNote}={}){if(!host?.querySelectorAll||!saveGateNote)return;
  for(const box of host.querySelectorAll('[data-gate-notebook]')){if(bound.has(box))continue;bound.add(box);const f=box.querySelector('[data-gate-note-form]'),msg=box.querySelector('[data-note-status]');if(!f||!msg)continue;let candidate=null;
   box.addEventListener('click',ev=>{const el=ev.target.closest?.('[data-gate-remove]');if(!el||!box.contains(el)||!removeGateNote)return;const p=box.dataset.path,g=box.dataset.gate,id=el.dataset.gateRemove,list=state.paths[p]?.gateNotes||[];
    if(!list.some(x=>x.id===id&&x.gate===g))return;
    if(candidate!==id){for(const btn of box.querySelectorAll('[data-gate-remove]'))btn.textContent='Remove this observation';candidate=id;el.textContent='Confirm removal';msg.textContent='Select Confirm removal to remove just this observation. Other entries are kept.';return;}
    try{if(!removeGateNote(p,id))throw Error('Removal could not be saved.');candidate=null;const left=state.paths[p]?.gateNotes||[];box.querySelector('[data-note-history]').innerHTML=history(left,g,true);box.querySelector('[data-note-count]').textContent=String(left.filter(x=>x.gate===g).length);msg.textContent='This observation was removed. Earlier downloaded backups are unchanged.';msg.focus?.({preventScroll:true});}catch(x){msg.textContent=x.message;}
   });
   f.addEventListener('submit',ev=>{ev.preventDefault();ev.stopPropagation();try{const p=box.dataset.path,g=box.dataset.gate;const n=entry(p,g,{kind:f.elements.kind.value,observation:f.elements.observation.value,method:f.elements.method.value});
     if(!saveGateNote(p,n))throw Error('The observation could not be saved. Keep your text and try again.');const list=state.paths[p].gateNotes||[];box.querySelector('[data-note-history]').innerHTML=history(list,g,true);box.querySelector('[data-note-count]').textContent=String(list.filter(x=>x.gate===g).length);f.reset();msg.textContent='Observation recorded in this workspace. Your evidence is not automatically verified or published.';
    }catch(x){msg.textContent=x.message||'The observation was not saved.';}msg.focus?.({preventScroll:true});});
  }
 }
 w.FieldGateNotes=Object.freeze({maxNotes,entry,append,view,mount,history});
})(window);
