/* Versioned original course: no network and no side effects when reading. */
((root)=>{"use strict";
const paths=new Set(["backend","fde","ai","data","platform","security","embedded"]),s=x=>typeof x==="string"?x.trim():"";
const list=p=>paths.has(p)&&Array.isArray(root.FieldProgramContent?.[p])?root.FieldProgramContent[p]:[];
const find=(p,id)=>list(p).find(x=>x.id===id)||null, forGate=(p,id)=>list(p).filter(x=>x.gateId===id);
function next(p,id,d=1){const rows=list(p),i=rows.findIndex(x=>x.id===id);return i<0?null:rows[i+(d===-1?-1:1)]||null;}
const href=(p,id)=>{const r=find(p,id);return r?"#/curriculum?path="+p+"&view=learn&gate="+r.gateId+"&module="+r.id:"#/curriculum?path="+(paths.has(p)?p:"backend")+"&view=learn";};
const planHref=(p,task="")=>"#/plan?view=program&path="+(paths.has(p)?p:"backend")+(task?"&task="+encodeURIComponent(task):"");
const base=(st,p)=>st?.paths?.[p]?.program||{};
const observed=(state,p,id)=>!!base(state,p).work?.some(n=>n.id===id&&s(n.observation)&&s(n.method));
const note=(state,p,id)=>[...(base(state,p).work||[])].reverse().find(n=>n.id===id)||null;
function resume(state,p){const data=base(state,p);return find(p,data.resume)||find(p,data.work?.at(-1)?.id);}
const roleSignals={backend:3,fde:4,ai:3,data:4,platform:4,security:3,embedded:4};
function save(p,prior,op,payload={},now=new Date().toISOString()){
 if(!paths.has(p))throw Error("Choose a known path.");const out={...(prior||{})};
 if(op==="pace"){if(![15,30,60,90].includes(payload.minutes)||![2,3,5,6].includes(payload.days))throw Error("Choose a listed study pace.");if(payload.depth!=null&&!["full","initial"].includes(payload.depth))throw Error("Choose a listed program scope.");out.minutes=payload.minutes;out.days=payload.days;if(payload.depth)out.depth=payload.depth;if(out.depth==="initial"&&/^(flu-|apprentice-|career-revisit)/.test(out.focusTask?.id||""))delete out.focusTask;return out;}
 if(op==="remove"){if(!["work","planNotes"].includes(payload.bucket))throw Error("Unknown record type.");const a=out[payload.bucket]||[];if(!a.some(x=>x.id===payload.id&&x.at===payload.at))throw Error("This observation is no longer in the log.");out[payload.bucket]=a.filter(x=>!(x.id===payload.id&&x.at===payload.at));return out;}
 if(op==="clearPause"){delete out.focusTask;out.landing="plan";return out;}
 if(op==="pauseTask"){const task=root.FieldProgramPlan?.activities?.(p)?.find(t=>t.key===payload.id&&!["module","extension","reading"].includes(t.kind));const detail=s(payload.detail);if(!task||detail.length>350)throw Error("Choose a study activity and keep your stopping point under 350 characters.");if(/^(flu-|apprentice-|career-revisit)/.test(task.key))out.depth="full";out.focusTask={id:task.key,detail,at:now};out.landing="plan";return out;}
 const mod=find(p,payload.id);
 if(op==="bookmark"){if(!mod)throw Error("Unknown module.");out.resume=mod.id;out.landing="module";delete out.focusTask;return out;}
 const isModule=op==="evidence";if(!isModule&&op!=="planNote")throw Error("Unknown save.");const task=!isModule&&root.FieldProgramPlan?.activities?.(p)?.find(n=>n.key===payload.id&&n.kind!=="module");
 if((isModule&&!mod)||(!isModule&&!task))throw Error("Unknown study activity.");
 const observation=s(payload.observation),method=s(payload.method);if(!observation||!method||observation.length>800||method.length>450)throw Error("Add what happened (up to 800 characters) and how you checked it (up to 450).");
 const bucket=isModule?"work":"planNotes",rows=out[bucket]||[];if(rows.length>=96)throw Error("This path already has 96 observations of this kind. Export your backup and remove an older observation before saving another.");
 const attempt=payload.attempt;if(attempt!=null&&!["revisit","continue"].includes(attempt))throw Error("Choose whether to revisit this activity or move on.");
 const priorEvidence=op==="planNote"&&payload.prior===true&&task?.kind==="study";const criterion=(mod?mod.proof.criteria.join(" · "):priorEvidence?task.entryProof:task.artifact).slice(0,1200);if(rows.some(n=>n.id===payload.id&&n.at===now))throw Error("That observation has already been saved.");out[bucket]=[...rows,{id:payload.id,rev:1,criterion,observation,method,at:now,...(!mod?{basis:priorEvidence?"prior":"practised",...(attempt?{attempt}:{})}:{})}];
 if(mod){out.resume=mod.id;out.landing="module";delete out.focusTask;}else{out.landing="plan";if(attempt==="revisit"&&task.kind!=="reading")out.focusTask={id:task.key,detail:"",at:now};else if(out.focusTask?.id===task.key)delete out.focusTask;}return out;
}
root.FieldProgram=Object.freeze({list,find,forGate,next,href,planHref,observed,note,resume,save,base,roleSignals});
})(window);
