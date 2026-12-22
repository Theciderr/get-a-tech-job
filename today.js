/* Today's action uses only the learner's own stored records. No push services, scoring or analytics. */
(function(host){"use strict";
const url=(path,key)=>"#/practice?path="+encodeURIComponent(path)+"&checkpoint="+encodeURIComponent(key);
function choose(c,day=host.FieldPractice?.today()){
 const q=host.FieldPractice?.queue(c.tracks,c.state,{day})||{due:[],new:[],upcoming:[]};
 const t=id=>c.tracks.find(x=>x.id===id), open=host.FieldRhythm?.summary(c.tracks,c.state).active?.[0];
 const d=q.due[0], current=open&&t(open.path), prefs=c.state.prefs||{}, plan=c.state.settings?.planner;
 const touched=c.tracks.filter(z=>Object.values(c.state.paths?.[z.id]?.checks||{}).some(Boolean)||Object.keys(c.state.paths?.[z.id]?.practice||{}).length>0);
 const course=t(plan?.planning&&plan.path)||t(prefs.interest)||touched.find(z=>z.id===c.state.last)||touched[0]||null;
 let selection;
 if(d)selection={kind:'DUE REVIEW',title:d.item.title,body:'This case is due for another attempt. Make a prediction before checking your reasoning.',href:url(d.path,d.item.checkpoint),label:'Try the due case',detail:d.track.short};
 else if(open&&current){const [i,j]=open.checkpoint.split('-').map(Number);selection={kind:'OPEN SESSION',title:current.levels?.[i]?.checkpoints[j]?.title||'Resume your session',body:'Your private session is still open. Return to the observation you were working on.',href:'#/session?path='+open.path,label:'Resume practice session',detail:current.short};}
 else if(course){const next=(course.levels||[]).flatMap((l,i)=>l.checkpoints.map((pt,j)=>({pt,key:i+'-'+j}))).find(x=>!c.state.paths?.[course.id]?.checks?.[x.key]);selection=next?{kind:'NEXT CHECKPOINT',title:next.pt.title,body:next.pt.task,href:'#/path/'+course.id+'/learn?checkpoint='+next.key,label:'Continue learning',detail:course.short}:{kind:'PROJECT WORK',title:'Make your proof usable',body:'Take a completed checkpoint further in a project you can explain.',href:'#/path/'+course.id+'/projects',label:'Open project studio',detail:course.short};}
 else {const feature=q.new.find(x=>x.path==='fde'&&x.item.id==='1')||q.new[0]||q.upcoming[0];selection=feature?{kind:'FIRST FIELD CASE',title:feature.item.title,body:'Read the fixture, predict what happens, then inspect the worked answer. No setup needed.',href:url(feature.path,feature.item.checkpoint),label:'Try a decision case',detail:feature.track.short}:{kind:'START',title:'Choose your first path',body:'Compare the work before you commit to a plan.',href:'#/atlas',label:'Browse engineering paths',detail:'Fieldwork'};}
 return {...selection,q,day};
}
function view(c,day){const x=choose(c,day), h=c.esc, upcoming=x.q.upcoming[0];
 const recap=x.q.due.length?x.q.due.length+' case'+(x.q.due.length===1?' is':'s are')+' due for review.':upcoming?'No review due. Next review: '+upcoming.record.due+'.':'No scheduled reviews yet.';
 return '<section class="today-card" aria-labelledby="today-head"><div class="today-copy"><div class="eyebrow">TODAY / '+h(x.kind)+'</div><h2 id="today-head">'+h(x.title)+'</h2><p>'+h(x.body)+'</p><div class="actions">'+c.action(x.href,x.label)+'</div></div><div class="today-margin"><span class="eyebrow">FIELD NOTES</span><b>'+h(x.detail)+'</b><p>'+h(recap)+'</p><a href="#/practice">See practice queue →</a></div></section>';
}
function inlineCase(id,key,c){const item=host.FieldPracticeBank?.[id]?.find(x=>x.checkpoint===key);return !item?"":'<aside class="case-link"><div><span class="eyebrow">DECISION CASE</span><strong>'+c.esc(item.title)+'</strong></div>'+c.action(url(id,key),'Predict the outcome','secondary')+'</aside>';}
host.FieldToday={choose,view,inlineCase,href:url};
})(typeof window==="object"?window:globalThis);
