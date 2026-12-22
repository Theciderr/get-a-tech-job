/* No new learner schema: classify existing records and link to real saved work. */
(function(w){"use strict";
const slot=(c,r)=>{
 const today=w.FieldToday?.choose(c),p=c.tracks.find(t=>t.id===r.pathId),b=c.state.paths?.[r.pathId]||{};
 // The existing Today choice is authoritative for due work and most-recent active sessions.
 if(today&&["DUE REVIEW","OPEN SESSION"].includes(today.kind))return today;
 const pick=(kind,title,body,href,label)=>({kind,title,body,href,label,detail:p?.short||"Fieldwork"});
 if(r.reason==='path-bookmark'||r.reason==='saved-interest')return pick('SAVED PATH',p?.name||'Your saved path','You saved an interest in this work. Explore the role before choosing a lesson.','#/path/'+r.pathId+'/overview','Explore this path');
 if(r.reason==='weekly-goal')return pick('SAVED GOAL','Your weekly goal','Review the intention you saved, or choose a first path in your workspace.','#/dashboard','Open workspace');
 if(r.reason==='study-plan'&&c.state.settings?.planner?.planning===false)return pick('PAUSED PLAN','Your study plan is paused','Your choices are saved. Review or resume the plan whenever it works for you.','#/plan','Review your plan');
 if(r.reason==='lesson-note'&&p){const k=Object.keys(b.notes||{}).find(k=>b.notes[k]?.trim());if(k)return pick('LESSON NOTE',p.levels[Number(k[0])]?.checkpoints[Number(k[2])]?.title||'Your saved lesson','Your private working note is attached to this lesson.','#/path/'+p.id+'/learn?checkpoint='+k,'Reopen your lesson');}
 if(r.reason==='project'||r.reason==='portfolio-evidence')return pick('PROJECT WORK',p?.name||'Your project','Open the project and evidence you saved on this path.','#/path/'+r.pathId+'/projects','Open project studio');
 if(r.reason==='application'||r.reason==='interview')return pick('CAREER DESK',p?.short||'Your career desk','Return to the private career work you saved.','#/path/'+r.pathId+'/career','Open career desk');
 if(r.reason==='rehearsal')return pick('REVIEW DRAFT',p?.short||'Your review','Your saved working copy is separate from the portfolio.','#/path/'+r.pathId+'/review','Open review bench');
 if(r.reason==='reading-bookmark')return pick('READING ROOM','Your saved reading','The Reading room includes a Saved only filter.','#/resources','Open reading room');
 if(r.reason==='session-history')return pick('SESSION LOG',p?.short||'Your practice sessions','Your latest private observations are in your session desk.','#/session?path='+r.pathId,'Open session desk');
 if(r.reason==='quiz'||r.reason==='role-fit')return pick('ROLE GUIDE',p?.short||'Your saved role guide','Return to your role reflection or explore the curriculum.','#/path/'+r.pathId+'/overview','Open role guide');
 return today||pick('LEARNING DESK','Your workspace','See your saved work.','#/dashboard','Open workspace');
};
function home(c,r){const x=slot(c,r);return '<section class="return-home" aria-labelledby="return-heading"><div class="return-copy"><div class="eyebrow">FIELDWORK / YOUR ENGINEERING WORKSPACE</div><h1 id="return-heading">Pick up where<br><em>you left off.</em></h1><p>Continue your saved work, or try a different kind of engineering.</p><div class="return-links"><a href="#/atlas">Explore all seven paths</a><a href="#/start">Try the beginner introduction</a></div></div><article class="return-next"><span class="eyebrow">UP NEXT / '+c.esc(x.kind)+'</span><p class="return-path">'+c.esc(x.detail)+'</p><h2>'+c.esc(x.title)+'</h2><p>'+c.esc(x.body)+'</p><div class="actions">'+c.action(x.href,x.label)+'</div></article></section><nav class="return-tools" aria-label="More learner tools"><a href="#/dashboard">Learning desk</a><a href="#/plan">Study plan</a><a href="#/practice">Decision practice</a><a href="#/portfolio">Portfolio</a></nav>';}
w.FieldReturning={slot,home};
})(window);
