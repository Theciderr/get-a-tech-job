import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const w={},b=vm.createContext({window:w});for(const f of ['data.js','bridge.js','zero-data.js','career-data.js','zero.js'])vm.runInContext(fs.readFileSync(new URL(f,import.meta.url),'utf8'),b);
const variants=new Set;
for(const t of w.TRACKS){const h=w.FieldBridge.view(t.id);assert.equal((h.match(/<li>/g)||[]).length,3);assert.equal((h.match(/<strong>Check:/g)||[]).length,3);assert.match(h,/href="https:\/\//);variants.add(h);for(const stage of [2,3])assert(w.FieldZero.view({t,tracks:w.TRACKS,stage}).includes(h));}
assert.equal(variants.size,7);assert.equal(w.FieldBridge.view('__proto__'),'');console.log('PASS 21 checked prerequisite exercises across seven distinct paths; actual stage 2 and 3 integration and primary reading links.');
