"use strict";
const assert=require("node:assert/strict");
require("./labs.js");
const {run,view,onChange,onSubmit}=globalThis.FieldLabs;
const levels = {
 backend:["atomic","split"],
 fde:["dedupe","always"],
 ai:["0.5","0.7","0.9","1"],
 data:["0","1","2"],
 platform:["990","995","999"],
 security:["broad","least"],
 embedded:["1","3","8"],
};
const m=(id,key)=>Object.fromEntries(run(id,key).metrics);
for(const [id,options] of Object.entries(levels)){
 for(const key of options){
  const outcome=run(id,key);
  assert(outcome.steps.length>=3&&outcome.metrics.length>=2,id+":"+key);
  assert.deepEqual(outcome,run(id,key));
 }
 assert.equal(run(id,"invalid"),null);
}
assert.equal(run("toString","x"),null);
assert.deepEqual(m("backend","atomic"),{"Accepted orders":1,"Stored stock":0,"Oversold units":0});
assert.equal(m("backend","split")["Oversold units"],1);
assert.equal(m("fde","dedupe")["Orders created"],2);
assert.equal(m("fde","always")["Duplicate orders"],1);
assert.deepEqual(m("ai","0.7"),{Accepted:3,Review:3,Precision:"66.7%",Coverage:"50.0%"});
assert.deepEqual(m("ai","1"),{Accepted:0,Review:6,Precision:"undefined (no accepted cases)",Coverage:"0.0%"});
assert.deepEqual(m("data","0"),{"Day 1 total":"10 units","Duplicates ignored":1,"Too late":2});
assert.equal(m("data","2")["Day 1 total"],"44 units");
assert.deepEqual(m("platform","995"),{Availability:"99.4%","Failures allowed":10,"Budget remaining":-2,Target:"Missed"});
assert.equal(m("platform","990").Target,"Met");
assert.equal(m("security","least")["Unneeded permissions"],0);
assert.equal(m("security","broad")["Unneeded permissions"],2);
assert.deepEqual(m("embedded","8"),{Fresh:4,Stale:0,Missing:1});
assert.deepEqual(m("embedded","1"),{Fresh:1,Stale:3,Missing:1});

const book={evidence:[]}, t={id:"backend"}, calls=[];
const ctx={book:()=>book,updated:(...args)=>calls.push(args),esc:x=>String(x).replace(/</g,"&lt;").replace(/>/g,"&gt;"),section:()=>""};
const event=(kind,value,key)=>({
 target:{matches:sel=>sel==="[data-lab-"+kind+"]",value:key,closest:()=>({querySelector:()=>({value,remove:()=>{}})})},
 preventDefault:()=>calls.push("prevented")
});
assert(view(t,book,ctx).includes('disabled'));
assert(onSubmit(event("save","I predicted one order and learned why."),t,ctx));
assert.equal(book.evidence.length,0);
assert(onSubmit(event("run","  "),t,ctx));
assert(view(t,book,ctx).includes("Simulation result"));
assert(onSubmit(event("save","Too short"),t,ctx));
assert.equal(book.evidence.length,0);
assert(onSubmit(event("save","<b>I predicted one order, and a conditional update rejects the stale second request.</b>"),t,ctx));
assert.equal(book.evidence.length,1);
assert.equal(book.evidence[0].id,"lab-backend");
assert(view(t,book,ctx).includes("&lt;b&gt;"));
assert(onChange(event("control","My new reflection","split"),t,ctx));
assert(onSubmit(event("save","Cannot save a changed control without running again."),t,ctx));
assert.equal(book.evidence.length,1);
assert(book.evidence[0].note.includes("Conditional stock update"));
assert(onSubmit(event("run","My new reflection"),t,ctx));
assert(onSubmit(event("save","Separate reads accepted two orders, despite the final stock being zero."),t,ctx));
assert.equal(book.evidence.length,1);
assert(book.evidence[0].note.includes("Oversold units: 1"));
console.log("PASS: 7 lab models, 19 inputs, AI empty denominator, reflection gate, HTML escaping, and upsert.");
