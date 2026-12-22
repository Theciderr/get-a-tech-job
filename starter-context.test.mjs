import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const file=n=>readFileSync(new URL(n,import.meta.url),"utf8");
const window={};
const sandbox=vm.createContext({window});
for(const f of ["data.js","learning.js","practice-bank.js","course.js","starter-context.js"]){
 vm.runInContext(file(f),sandbox,{filename:f});
}
const {before,after}=window.FieldStarter, bank=window.FieldPracticeBank;

test("beginner notes are present only for the featured case, collapsed and separate from the scoring hint",()=>{
 const cases=Object.entries(bank).flatMap(([path,items])=>items.map(({id})=>[path,id]));
 assert.equal(cases.length,21);
 assert.deepEqual(cases.filter(([p,id])=>before(p,id)),[["fde","1"]]);
 assert.deepEqual(cases.filter(([p,id])=>after(p,id)),[["fde","1"]]);
 const intro=before("fde",1);
 assert.equal(intro,before("fde","1"));
 assert.match(intro,/<details class="field-starter-help"><summary>/);
 assert.doesNotMatch(intro,/\bopen\b|data-practice-hint|<button|<input|<a\b/);
 assert.match(intro,/delivery means passing a message, not shipping a package/);
 assert.match(intro,/receipt is a record of the purchase/);
 assert.match(intro,/Acknowledgment.*“got it” reply/);
 assert.match(intro,/Retry.*Another attempt/);
 const item=bank.fde.find(i=>i.id==="1"), correct=item.options[item.answer].text;
 assert.ok(!intro.includes(correct)&&!intro.includes(item.hint)&&!intro.includes(item.worked));
 assert.doesNotMatch(intro,/atomic|idempoten|dedup|event id|prior outcome|database|exactly two|replay|transaction|E8|E9|R84|R85/i);
});
test("after-answer links open the exact actual linked lesson and a no-code foundations lesson",()=>{
 const post=after("fde","1");
 const routes=Array.from(post.matchAll(/href="(#\/path\/fde\/learn\?checkpoint=([0-2]-[01]))"/g),m=>[m[1],m[2]]);
 const item=bank.fde.find(i=>i.id==="1");
 assert.deepEqual(routes.map(x=>x[1]),[item.checkpoint,"0-0"]);
 const track=window.TRACKS.find(t=>t.id==="fde");
 for(const [,checkpoint] of routes){
  const [level,lesson]=checkpoint.split("-").map(Number), title=track.levels[level].checkpoints[lesson].title;
  assert.ok(post.includes(title),title);
  const book={checks:{},proofs:{},notes:{},favoriteResources:{}};
  const ctx={esc:s=>String(s??""),currentCheckpoint:checkpoint,section:()=>"",action:()=>"",ext:()=>"",path:(_,tab)=>"#/path/fde/"+tab};
  const html=window.FieldLearning.course(track,book,ctx);
  assert.ok(html.includes('id="lesson-'+checkpoint+'" open'));
  assert.ok(html.includes(title));
 }
 assert.match(post,/reading is in Fieldwork; running the checks later needs a local app and database/);
 assert.match(post,/<details class="field-starter-help"><summary>One useful term and a no-code starting point<\/summary>/);
 assert.match(post,/<strong>Deduplication<\/strong>/);
 assert.match(post,/your lesson notes/);
 assert.doesNotMatch(post,/\bhttps?:|data-form|data-practice-hint|certified|saved automatically/);
});
test("disclosures and lesson links provide native 44px pointer targets and visible focus",()=>{
 const css=file("starter-context.css");
 assert.match(css,/\.field-starter-help>summary\s*{[^}]*min-height:44px/);
 assert.match(css,/\.field-starter-link\s*{[^}]*min-height:44px/);
 assert.match(css,/summary:focus-visible/);
 assert.match(css,/\.field-starter-link:focus-visible/);
});
