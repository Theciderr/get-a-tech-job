/* Learning desk: visible summaries derived from saved facts, not analytics counters. */
(()=>{"use strict";
function summary(tracks,state){
 const out={sessions:0,proofs:0,artifacts:0,active:[],latest:null};
 for(const t of tracks){const b=state.paths?.[t.id]||{}, journal=b.sessions||{}, recent=journal.history||[];
  out.sessions+=recent.length;out.artifacts+=(b.evidence||[]).length;out.proofs+=Object.entries(b.checks||{}).filter(([key,ok])=>ok&&b.proofs?.[key]?.trim()).length;
  if(journal.active)out.active.push({path:t.id,short:t.short,started:journal.active.started,checkpoint:journal.active.checkpoint});
  for(const h of recent)if(!out.latest||h.ended>out.latest.ended)out.latest={path:t.id,short:t.short,ended:h.ended,checkpoint:h.checkpoint};
 }
 out.active.sort((a,b)=>b.started.localeCompare(a.started));return out;
}
function render(c,{quiet=false}={}){
 const r=summary(c.tracks,c.state),s=r.active[0],last=r.latest,esc=c.esc;
 const insight= s ? 'A practice session is open in '+s.short+'. Pick it up where you left off.' :
   !r.sessions?'Start with one small observation. A practice session is separate from completing a checkpoint.':
   !r.proofs?'You have a practice log. If you can reproduce the result, turn an observation into checkpoint proof.':
   !r.artifacts?'You have checkpoint proof. Rehearse explaining one decision, then choose what belongs in your portfolio.':
   'Your practice logs, checkpoint proof and portfolio artifacts each record a different kind of work.';
 const path=s?.path||last?.path||c.state.settings?.planner?.path||c.state.last||'backend',action=s?['#/session?path='+path,'Resume practice session']:!r.sessions?['#/session?path='+path,'Open session desk']:!r.proofs?['#/path/'+path+'/learn?checkpoint='+(last?.checkpoint||'0-0'),'Review checkpoint proof']:!r.artifacts?['#/path/'+path+'/review','Open review bench']:['#/session?path='+path,'Open session desk'];
 return '<section class="practice-ledger"><div class="eyebrow">WORKING RECORD / PRIVATE</div><h2>Practice record</h2><dl class="practice-figures">'+[[r.sessions,'Recent session logs'],[r.proofs,'Checkpoints with proof'],[r.artifacts,'Portfolio artifacts']].map(([v,k])=>'<div><dt>'+esc(k)+'</dt><dd>'+v+'</dd></div>').join('')+'</dl><p>'+esc(insight)+'</p>'+(quiet?'':c.action(action[0],action[1],'secondary'))+'<p class="practice-footnote">Counts come from this workspace. Recent logs include up to 12 entries per path. Starting or logging a session never marks a checkpoint complete.</p></section>';
}
window.FieldRhythm={summary,render};
})();
