import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const window={};
const context=vm.createContext({window});
for(const filename of ["data.js","practice-bank.js"]){
 vm.runInContext(readFileSync(new URL(filename,import.meta.url),"utf8"),context,{filename});
}
const tracks=window.TRACKS, bank=window.FieldPracticeBank, cases=Object.values(bank).flat();
assert.deepEqual(Object.keys(bank).sort(),["ai","backend","data","embedded","fde","platform","security"]);
assert.equal(cases.length,21);
const unique=(rs,k)=>assert.equal(new Set(rs.map(r=>r[k])).size,rs.length,k);
unique(cases,"title");unique(cases,"fixture");unique(cases,"prompt");
const answerKeys={backend:[0,1,2],fde:[2,0,1],ai:[1,2,0],data:[2,0,1],platform:[0,2,1],security:[1,2,0],embedded:[2,0,1]};
for(const track of tracks){
 const group=bank[track.id];
 assert.equal(group.length,3);
 assert.deepEqual(Array.from(group,q=>q.id),["0","1","2"]);
 assert.deepEqual(Array.from(group,q=>q.answer),answerKeys[track.id]);
 unique(group,"checkpoint");
 for(const q of group){
  const [level,checkpoint]=q.checkpoint.split("-").map(Number);
  assert.ok(track.levels[level].checkpoints[checkpoint],q.checkpoint);
  assert.equal(Object.keys(q).length,12);
  for(const name of ["title","concept","fixture","prompt","hint","worked","limitation","transfer"]){
   assert.equal(typeof q[name],"string");
   assert.ok(q[name].trim().length>4,name);
  }
  assert.match(q.fixture,/^Synthetic /);
  assert.equal(q.options.length,3);
  unique(q.options,"text");unique(q.options,"why");
  for(const {text,why} of q.options){
   assert.ok(text.trim().length>10);assert.ok(why.trim().length>10);
  }
 }
}
const choose=(q,r)=>assert.match(q.options[q.answer].text,r);
const median=a=>a[Math.floor(a.length/2)];
const before=median([180,190,200,210,220]),after=median([29,30,31,33,35]);
assert.equal(before-after,169);assert.equal(100*(before-after)/before,84.5);
choose(bank.backend[2],new RegExp(before+" ms to "+after+" ms"));
const stable=new Set(["E8","E8","E9"]);
assert.equal(stable.size,2);choose(bank.fde[1],/record the event ID atomically/);
assert.ok(120>=100&&0===0&&!(3<=2));choose(bank.fde[2],/Do not expand/);
assert.equal(86-81,5);choose(bank.ai[0],/86 correct beats 81/);
const assisted=100*3+10*8;
assert.ok(assisted<450&&100*5>=450);choose(bank.ai[1],new RegExp(String(assisted)+" minutes"));
assert.ok(177/200>=.87&&81/100<.85);choose(bank.ai[2],/fallback/);
const lines=[["U1","p1"],["U1","p2"],["U2","p2"]];
assert.equal(lines.length,3);assert.equal(new Set(lines.map(([id])=>id)).size,2);
choose(bank.data[0],/COUNT\(DISTINCT order_id\)/);
const shipments=new Map([["A",10],["B",5]]),changes=[["A",12],["C",4]];
for(let replay=0;replay<2;replay++){changes.forEach(([key,v])=>shipments.set(key,v));assert.equal([...shipments.values()].reduce((s,v)=>s+v,0),21);}
choose(bank.data[1],/Merge on shipment_id/);
assert.equal((1000-30)/1000*100,97);choose(bank.platform[0],/97%/);
assert.ok(.04>.02);choose(bank.platform[1],/Roll back traffic to A/);
assert.equal((1/50-5/500)*100,1);assert.ok(50<200);choose(bank.platform[2],/wait for more observed requests/);
const age=11-7.5;
assert.ok(age>3);choose(bank.embedded[0],/explicitly labeled stale/);
let run=0;
assert.equal([true,false,true,true,true].findIndex(pressed=>(run=pressed?run+1:0)===3)+1,5);
choose(bank.embedded[1],/t=5/);
const elapsed=1.4+.8+2.1;
assert.equal(elapsed.toFixed(1),"4.3");assert.ok(elapsed>4);
choose(bank.embedded[2],/4\.3 ms/);
console.log("PASS 21 synthetic practice decisions: exact schema, grounded checkpoints, balanced answer positions, and fixture arithmetic");

