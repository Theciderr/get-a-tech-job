/* No new learner schema: classify existing records and link to real saved work. */
(function(w){"use strict";
const slot=(c,r)=>{
 const today=w.FieldToday?.choose(c),p=c.tracks.find(t=>t.id===r.pathId),b=c.state.paths?.[r.pathId]||{};
 // The existing Today choice is authoritative for due work and most-recent active sessions.
 if(today&&["DUE REVIEW","OPEN SESSION"].includes(today.kind)&&!["program-module","program-plan"].includes(r.reason))return today;
 const pick=(kind,title,body,href,label)=>({kind,title,body,href,label,detail:p?.short||"Fieldwork"});
 if(r.reason==='program-module'&&p){const m=w.FieldProgram?.resume(c.state,p.id);if(m)return pick('YOUR STUDY MODULE',m.title,'Open your saved place. Your observations stay private; saving a place is not a completed lesson.',w.FieldProgram.href(p.id,m.id),'Resume study module');}
 if(r.reason==='program-plan'&&p){const f=b.program?.focusTask,a=f&&w.FieldProgramPlan?.activities(p.id).find(x=>x.key===f.id);return a?pick('YOUR STOPPING POINT',a.title,'Reopen the activity you chose to continue. Your private stopping note is inside.',w.FieldProgram.planHref(p.id,a.key),'Continue this activity'):pick('YOUR STUDY PLAN',p.name,'Find your next learning action, or return to an earlier attempt.',w.FieldProgram.planHref(p.id),'Open my study plan');}
 if(r.reason==='path-bookmark'||r.reason==='saved-interest')return pick('SAVED PATH',p?.name||'Your saved path','You saved an interest in this work. Explore the role before choosing a lesson.',(w.FieldCurriculumGuides?.[p?.id]?'#/curriculum?path='+p.id:'#/path/'+r.pathId+'/overview'),'Explore this path');
 if(r.reason==='weekly-goal')return pick('SAVED GOAL','Your weekly goal','Review the intention you saved, or choose a first path in your workspace.','#/dashboard','Open workspace');
 if(r.reason==='study-plan'&&c.state.settings?.planner?.planning===false)return pick('PAUSED PLAN','Your study plan is paused','Your choices are saved. Review or resume the plan whenever it works for you.','#/plan','Review your plan');
 if(r.reason==='gate-observation'&&p){const n=b.gateNotes?.at(-1);if(n&&/^([a-z]+)-g[1-5]$/.test(n.gate))return pick('PRIVATE GATE NOTE',p.name,'Reopen the gate attached to your saved observation. Your earlier criterion is preserved.','#/curriculum?path='+p.id+'&view=learn&gate='+n.gate,'Reopen gate');}
 if(r.reason==='lesson-note'&&p){const k=Object.keys(b.notes||{}).find(k=>b.notes[k]?.trim());if(k)return pick('LESSON NOTE',p.levels[Number(k[0])]?.checkpoints[Number(k[2])]?.title||'Your saved lesson','Your private working note is attached to this lesson.','#/path/'+p.id+'/learn?checkpoint='+k,'Reopen your lesson');}
 if(r.reason==='project'||r.reason==='portfolio-evidence')return pick('PROJECT WORK',p?.name||'Your project','Open the project and evidence you saved on this path.','#/path/'+r.pathId+'/projects','Open project studio');
 if(r.reason==='application'||r.reason==='interview')return pick('CAREER DESK',p?.short||'Your career desk','Return to the private career work you saved.','#/path/'+r.pathId+'/career','Open career desk');
 if(r.reason==='rehearsal')return pick('REVIEW DRAFT',p?.short||'Your review','Your saved working copy is separate from the portfolio.','#/path/'+r.pathId+'/review','Open review bench');
 if(r.reason==='reading-bookmark')return pick('READING ROOM','Your saved reading','The Reading room includes a Saved only filter.','#/resources','Open reading room');
 if(r.reason==='session-history')return pick('SESSION LOG',p?.short||'Your practice sessions','Your latest private observations are in your session desk.','#/session?path='+r.pathId,'Open session desk');
 if(r.reason==='quiz'||r.reason==='role-fit')return pick('ROLE GUIDE',p?.short||'Your saved role guide','Return to your role reflection or explore the curriculum.','#/path/'+r.pathId+'/overview','Open role guide');
 return today||pick('LEARNING DESK','Your workspace','See your saved work.','#/dashboard','Open workspace');
};
function home(c,r){const x=slot(c,r),p=r.pathId?encodeURIComponent(r.pathId):null;return '<section class="return-home" aria-labelledby="return-heading"><div class="return-copy"><div class="eyebrow">FIELDWORK / YOUR WORK</div><h1 id="return-heading">Pick up where<br><em>you left off.</em></h1><p>Your next step comes from work you saved. Opening it won’t change your progress.</p></div><article class="return-next"><span class="eyebrow">CONTINUE / '+c.esc(x.kind)+'</span><p class="return-path">'+c.esc(x.detail)+'</p><h2>'+c.esc(x.title)+'</h2><p>'+c.esc(x.body)+'</p><div class="actions">'+c.action(x.href,x.label)+'</div></article></section><nav class="return-tools" aria-label="Other options"><a href="#/work'+(p?'?path='+p:'')+'">All my work</a><a href="#/atlas">Explore a different path</a><a href="#/start">Preview the beginner introduction</a></nav>';}
w.FieldReturning={slot,home};
})(window);
