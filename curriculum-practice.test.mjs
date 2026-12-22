import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const window={};
const ctx=vm.createContext({window});
for(const file of ["curriculum-guides.js","curriculum-practice.js"]){
 vm.runInContext(readFileSync(new URL(file,import.meta.url),"utf8"),ctx,{filename:file});
}
const {list,find,check}=window.FieldCurriculumPractice;
const keys={
 backend:[[1,0],[2,0],[1,2],[1,2]],
 fde:[[0,1],[1,2],[2,0],[1],[2,0]],
 ai:[[1,0],[2,0],[1,2],[1,0],[0,1]],
 data:[[1,2],[2,0],[0],[1,0],[1,2]],
 platform:[[0],[2,1],[1],[0],[1,0]],
 security:[[1,2],[1,1],[1,0],[2,1],[0]],
 embedded:[[1,1],[1,2],[0,1],[2,0],[1]]
};
const choose=(x,a)=>Object.fromEntries(x.controls.map((v,i)=>[v.id,"c"+a[i]]));
const exercise=(path,i)=>list(path)[i];
test("34 distinct exercises cover the real syllabus gates in order, with declared scope and reuse",()=>{
 let n=0;
 const titles=new Set(), ids=new Set();
 for(const [path,answers] of Object.entries(keys)){
  const practice=list(path), syllabus=window.FieldCurriculumGuides[path].gates;
  assert.equal(practice.length,answers.length,path);
  assert.deepEqual(Array.from(practice,x=>x.gateId),Array.from(syllabus,x=>x.id));
  for(const x of practice){
   assert.equal(find(path,x.gateId),x);
   assert.equal(x.pathId,path);
   assert.equal(x.labHref,"#/path/"+path+"/lab");
   assert.ok(x.labTitle.length>5&&x.labNote.length>15);
   assert.match(x.reuse,/Original synthetic exercise authored for this private pilot/);
   assert.match(x.reuse,/No public license is granted for handoff or third-party material/);
   assert.ok(x.skill.length>10&&x.hint.length>20&&x.prompt.length>15&&x.fixture.length>55);
   assert.ok(Number.isInteger(x.minutes)&&x.minutes>=5&&x.minutes<=12);
   assert.ok(["guided","applied","stretch"].includes(x.difficulty));
   assert.ok(!titles.has(x.title)&&!ids.has(x.id));
   titles.add(x.title);ids.add(x.id);
   assert.ok(!["worked","commonError","rubric","answer"].some(key=>Object.hasOwn(x,key)));
   for(const c of x.controls){
    assert.ok(!Object.hasOwn(c,"answer"));
    assert.equal(c.choices.length,3);
    assert.equal(new Set(c.choices.map(q=>q.value)).size,3);
   }
   n++;
  }
 }
 assert.equal(n,34);
 assert.equal(find("backend","fde-g1"),null);
 assert.equal(list("__proto__").length,0);
});
test("all questions have only one correct combination and never reveal feedback before a valid complete attempt",()=>{
 for(const [path,answers] of Object.entries(keys)){
  answers.forEach((answer,i)=>{
   const x=exercise(path,i), id=x.gateId, expected=choose(x,answer);
   for(const values of [null,{},[],{...expected,extra:"c0"},{...expected,[x.controls[0].id]:"z"},Object.create(expected)]){
    assert.equal(check(path,id,values),null,x.title);
   }
   const teams=x.controls.reduce((acc,c)=>acc.flatMap(a=>c.choices.map(v=>({...a,[c.id]:v.value}))),[{}]);
   const passing=teams.filter(a=>check(path,id,a).correct);
   assert.equal(passing.length,1,x.title);
   assert.deepEqual(passing[0],expected,x.title);
   const result=check(path,id,expected);
   assert.ok(result.worked.length>30&&result.commonError.length>15&&result.rubric.length>=2,x.title);
   assert.ok(result.outcomes.every(o=>o.correct));
   const failed=check(path,id,{...expected,[x.controls[0].id]:"c"+((answer[0]+1)%3)});
   assert.equal(failed.correct,false);
   assert.equal(failed.outcomes[0].correct,false);
  });
 }
});
test("fixture facts agree with independent calculations, including exact timing, cutoff and policy boundaries",()=>{
 const examine=(p,i,regex)=>{
  const x=exercise(p,i), result=check(p,x.gateId,choose(x,keys[p][i]));
  assert.match(result.worked,regex,x.title);
 };
 examine("backend",3,/230 <= 300.*6 > 2/);
 examine("fde",1,/1250 cents divided by 100 equals 12\.50 USD/);
 examine("fde",2,/initial t=0 plus retries at t=1 and t=3/);
 examine("ai",0,/15\/20 = 75%.*zero/);
 examine("ai",2,/3\/4 = 75%.*two false alarms.*2\/4 = 50%/);
 examine("data",0,/2 \+ 3 = 5/);
 examine("data",1,/value 10.*value 5.*15/);
 examine("platform",3,/99 matches the minimum.*residual error/);
 examine("platform",4,/staged trial can prove it improves the target/);
 examine("security",2,/Remove the B read.*required A operations/);
 examine("embedded",0,/Reading 100 is in range.*numeric value/);
 examine("embedded",1,/28 turns it on; first 27 keeps it on\. 26 turns it off; final 27 keeps it off/);
 examine("embedded",3,/2 \+ 2 \+ 4 = 8 ms.*3 \+ 2 \+ 4 = 9 ms/);
});
