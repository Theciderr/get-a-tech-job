/* Browser and Worker: one progress schema for backups, local saves and sync. */
(function (host) {
"use strict";
const pathIDs = ['backend','fde','ai','data','platform','security','embedded'];
const stages = ['Researching','Ready to apply','Applied','Interviewing','Closed'];
const maxBytes = 512 * 1024;
const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const has = (v,k)=>Object.prototype.hasOwnProperty.call(v,k);
const text = (v,max,min=0)=>typeof v === 'string' && v.length>=min && v.length<=max;
const bool = v=>typeof v === 'boolean';
const id = v=>typeof v==='string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/.test(v);
const idx = max=>k=>/^(0|[1-9][0-9]?)$/.test(k)&& Number(k)<=max;
const checkpoint = k=>/^[0-2]-[01]$/.test(k);
const okUrl = v=>{
  if(v==='')return true;
  if(!text(v,1200)|| v.trim()!==v || /[\u0000-\u001F\u007F]/.test(v)) return false;
  try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}
};
const yes = arr=>v=>arr.includes(v);
const dict=(v,limit,key,test)=>obj(v)&&Object.keys(v).length<=limit&&Object.entries(v).every(([k,x])=>key(k)&&test(x));
const array=(v,limit,test)=>Array.isArray(v)&&v.length<=limit&&v.every(test);
const entryID=(list,limit,validate)=>array(list,limit,validate)&&new Set(list.map(x=>x.id)).size===list.length;
function shape(v, schema, required=[]) {
  return obj(v) && required.every(k=>has(v,k)) && Object.entries(v).every(([k,x])=>has(schema,k)&&schema[k](x));
}
const evidence=v=>shape(v,{id,title:v=>text(v,140,1),note:v=>text(v,1200,1),url:okUrl},['id','title','note','url']);
const application=v=>shape(v,{id,company:v=>text(v,120,1),role:v=>text(v,140,1),url:okUrl,status:yes(stages)},['id','company','role','url','status']);
const rehearsal=v=>shape(v,{
  observation:v=>text(v,500),
  decision:v=>text(v,450),
  next:v=>text(v,180),
  checks:v=>array(v,3,bool)&&v.length===3
},['observation','decision','next','checks']);
const canonicalTime=v=>{
  if(!text(v,24,24)||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v))return false;
  const ms=Date.parse(v);
  return Number.isFinite(ms)&&new Date(ms).toISOString()===v;
};
const journalFields={
  checkpoint:v=>typeof v==='string'&&checkpoint(v),
  started:canonicalTime,
  budget:yes([15,30,60]),
  working:v=>text(v,450),
  next:v=>text(v,180)
};
const activeSession=v=>v===null||shape(v,journalFields,Object.keys(journalFields));
const finishedSession=v=>shape(v,{
  ...journalFields,working:v=>text(v,450,1)&&v.trim().length>0,ended:canonicalTime
},[...Object.keys(journalFields),'ended'])&&v.ended>=v.started;
const sessions=v=>shape(v,{active:activeSession,history:v=>array(v,12,finishedSession)},['active','history']);
const civilDay=v=>text(v,10,10)&&!v.startsWith('0000')&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&canonicalTime(v+'T00:00:00.000Z');
const practiceItem=v=>shape(v,{
  attempts:v=>Number.isInteger(v)&&v>=1&&v<=999,
  last:civilDay,
  due:civilDay,
  level:yes([0,1,2]),
  outcome:yes(['miss','hint','recall'])
},['attempts','last','due','level','outcome'])&&v.due>v.last&&
  (v.outcome==='recall'?v.level===1||v.level===2:v.level===0);
const practice=v=>dict(v,3,idx(2),practiceItem);
const gateID=v=>typeof v==='string'&&/^(backend-g[1-4]|(fde|ai|data|platform|security|embedded)-g[1-5])$/.test(v);
const validNote=v=>shape(v,{
 id,gate:gateID,revision:v=>Number.isSafeInteger(v)&&v>0&&v<=9999,
 criterion:v=>text(v,1200,1)&&v.trim().length>0,kind:yes(['guided','independent','field']),
 observation:v=>text(v,800,1)&&v.trim().length>0,method:v=>text(v,450,1)&&v.trim().length>0,at:canonicalTime
},['id','gate','revision','criterion','kind','observation','method','at']);
const moduleID=v=>typeof v==="string"&&/^(backend-g[1-4]|(fde|ai|data|platform|security|embedded)-g[1-5])-m[12]$/.test(v);
const planTaskID=v=>typeof v==="string"&&/^(primer-(files|terminal|git)|reading-[12]|fnd-0[1-6]|flu-0[1-4]|study-0[1-8]|apprentice-(scope|build|test|revise|handoff)|build-(scope|prototype|test|handoff)|career-(story|fit|apply|revisit))$/.test(v);
const prNote=(v,fn)=>shape(v,{...(fn===planTaskID?{basis:yes(["prior","practised"]),attempt:yes(["revisit","continue"])}:{}),id:fn,rev:x=>Number.isSafeInteger(x)&&x>=1&&x<=9999,criterion:x=>text(x,1200,1)&&x.trim().length>0,observation:x=>text(x,800,1)&&x.trim().length>0,method:x=>text(x,450,1)&&x.trim().length>0,at:canonicalTime},["id","rev","criterion","observation","method","at"]);
const prRows=(v,fn)=>array(v,96,x=>prNote(x,fn))&&new Set(v.map(x=>x.id+"@"+x.at)).size===v.length;
const program=v=>shape(v,{depth:yes(["initial","full"]),focusTask:x=>shape(x,{id:t=>planTaskID(t)&&!t.startsWith("reading-"),detail:t=>text(t,350),at:canonicalTime},["id","detail","at"]),landing:yes(["plan","module"]),resume:moduleID,minutes:yes([15,30,60,90]),days:yes([2,3,5,6]),work:x=>prRows(x,moduleID),planNotes:x=>prRows(x,planTaskID)})&&(has(v,"minutes")===has(v,"days"));
const pathState=v=>shape(v,{program,

  gateNotes:v=>entryID(v,32,validNote),
  checks:v=>dict(v,6,checkpoint,bool),
  proofs:v=>dict(v,6,checkpoint,x=>text(x,700)),
  fits:v=>dict(v,2,idx(1),bool),
  quiz:v=>v===null||(Number.isInteger(v)&&v>=0&&v<=2),
  project:v=>v===''||v==='custom'||(typeof v==='string'&&idx(1)(v)),
  custom:v=>text(v,1200),
  evidence:v=>entryID(v,96,evidence),
  applications:v=>entryID(v,96,application),
  interviews:v=>dict(v,2,idx(1),x=>text(x,2400)),
  notes:v=>dict(v,6,checkpoint,x=>text(x,3500)),
  favoriteResources:v=>dict(v,6,idx(5),bool),
  rehearsal,
  sessions,
  practice
});
const prefs=v=>shape(v,{
  onboarded:bool,
  onboardingDone:bool,
  bookmarks:v=>array(v,7,yes(pathIDs))&&new Set(v).size===v.length,
  compare:v=>array(v,7,yes(pathIDs))&&new Set(v).size===v.length,
  studyMinutes:v=>Number.isInteger(v)&&v>=5&&v<=240,
  minutes:v=>Number.isInteger(v)&&v>=5&&v<=240,
  shortlist:v=>array(v,7,yes(pathIDs))&&new Set(v).size===v.length,
  interest:yes([...pathIDs,""]),
  goal:v=>text(v,180),
  lastTab:yes(['overview','learn','projects','career'])
});
const planner=v=>shape(v,{
  path:yes(pathIDs),
  goal:yes(['explore','portfolio','interview']),
  minutes:yes([15,30,60]),
  days:yes([2,3,5]),
  planning:bool
},['path','goal','minutes','days','planning']);
const settings=v=>shape(v,{planner});
function validate(v) {
  if(!obj(v)) throw new Error('The progress snapshot should be a JSON object.');
  if(![1,2].includes(v.version)) throw new Error('This backup has an unsupported version.');
  if(!obj(v.paths)||!dict(v.paths,7,yes(pathIDs),pathState)) throw new Error('This backup has invalid paths, lesson fields, activity limits, or links.');
  for(const [p,b] of Object.entries(v.paths))if(b.gateNotes?.some(n=>!n.gate.startsWith(p+'-g')))throw new Error('A gate observation belongs to a different path.');
  for(const [p,b] of Object.entries(v.paths))if((b.program?.resume&&!b.program.resume.startsWith(p+'-g'))||b.program?.work?.some(n=>!n.id.startsWith(p+'-g'))||b.program?.planNotes?.some(n=>n.basis==="prior"&&!(/^(study-|fnd-|flu-)/.test(n.id))))throw new Error('A module entry belongs to a different path.');
  if(has(v,'settings')&&!settings(v.settings)) throw new Error('This backup has invalid study planner settings. Use a known path, goal, session length and days per week.');
  if(!shape(v,{version:yes([1,2]),paths:()=>true,last:yes(pathIDs),prefs,settings},['version','paths','last']))
    throw new Error('This backup contains unknown settings or an invalid last path.');
  const raw=JSON.stringify(v);
  if(new TextEncoder().encode(raw).length>maxBytes) throw new Error('This backup is larger than 512 KB.');
  return JSON.parse(raw);
}
host.FieldState=Object.freeze({validate,maxBytes});
})(globalThis);
