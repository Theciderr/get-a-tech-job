/* Smoke-test the exact distribution files, not only the source modules. Node 24+. */
import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
const base=new URL("./",import.meta.url);
const read=p=>fs.readFileSync(new URL(p,base),"utf8");
const w=(await import("data:text/javascript;base64,"+Buffer.from(read("dist/server/index.js")).toString("base64"))).default;
assert.equal(typeof w.fetch,"function");
const page=await w.fetch(new Request("https://test.example/"),{});assert.equal(page.status,200);
const hosted=await page.text(), offline=read("offline/index.html");
for(const html of [hosted,offline]) {
 assert(html.includes('id="app"'));assert(!/<script\b[^>]*\bsrc=/i.test(html));assert(!/rel="stylesheet"/i.test(html));
 assert.equal(html.match(/<script>/g)?.length,1);assert.equal(html.match(/<\/script>/g)?.length,1);
 const js=html.split("<script>")[1].split("</script>")[0];new vm.Script(js);
}
assert(hosted.includes("window.FIELDWORK_HOSTED=true"));assert(offline.includes("window.FIELDWORK_HOSTED=false"));
assert(page.headers.get("cache-control").includes("no-store"));
assert((page.headers.get("content-security-policy")||"").includes("connect-src 'self'"));
const head=await w.fetch(new Request("https://test.example/",{method:"HEAD"}),{});assert.equal(head.status,200);assert.equal(await head.text(),"");
const notFound=await w.fetch(new Request("https://test.example/not-found"),{});assert.equal(notFound.status,404);
const nobody=await w.fetch(new Request("https://test.example/api/state"),{});assert.equal(nobody.status,401);
const man=JSON.parse(read(".openai/hosting.json"));assert.equal(man.d1,"DB");assert(!man.static);assert.deepEqual(man,JSON.parse(read("dist/.openai/hosting.json")));assert.equal(read("drizzle/0000_learner_state.sql"),read("dist/drizzle/0000_learner_state.sql"));
const c=vm.createContext({window:{},URL});for(const p of ["data.js","learning.js"])vm.runInContext(read(p),c);
const ids=c.window.TRACKS.map(t=>t.id);let n=0,readings=new Set;
for(const id of ids){const l=c.window.LEARNING[id];assert(l);assert(l.prerequisites.length&&l.outcomes.length&&l.ladder.length===3);assert.equal(l.lessons.length,6);assert.equal(l.interviewRubrics.length,2);for(const x of l.lessons){assert(x.concept.length>20&&x.steps.length===3&&x.check.length>15&&x.resource.why.length>15);assert.equal(new URL(x.resource.url).protocol,"https:");readings.add(x.resource.url);n++;}}
assert.equal(n,42);
console.log("PASS distribution: Worker homepage/head/404/auth boundary, CSP, no external startup scripts, standalone flag, manifest + SQL inclusion, "+n+" taught lessons / "+readings.size+" distinct primary-reading URLs.");
