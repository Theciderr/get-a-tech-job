/* Run against final generated artifacts: node release-metrics.mjs */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
const read=name=>readFile(new URL(name,import.meta.url));
const [offline, worker, review] = await Promise.all([
  read('./offline/index.html'),read('./dist/server/index.js'),read('./offline/designer-review.html')
]);
const {default:app}=await import('data:text/javascript;base64,'+worker.toString('base64'));
const base='https://release-metrics.example';
const home=await app.fetch(new Request(base),{});
assert.equal(home.status,200);
const hosted=Buffer.from(await home.text());
const csp=(home.headers.get('content-security-policy')||'').split(';').map(x=>x.trim());
for(const rule of ["default-src 'none'","connect-src 'self'","form-action 'none'","base-uri 'none'","object-src 'none'"])assert(csp.includes(rule),rule);
assert.equal(home.headers.get('cache-control'),'private, no-store');
assert.equal(home.headers.get('referrer-policy'),'no-referrer');
assert.equal(home.headers.get('x-content-type-options'),'nosniff');
function bootstrap(file,mode){
  const html=file.toString('utf8');
  const blocks=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(blocks.length,1,'One bundled script expected');
  assert.equal(blocks[0][1].trim(),'','No external or executable-type script dependency');
  assert.match(blocks[0][2],new RegExp('^\\s*window\\.FIELDWORK_HOSTED='+mode+';'));
  const css=[...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(x=>x[1]).join('\n');
  assert(css.length>0);
  assert(!/@import\b/i.test(css),'CSS imports would break offline startup');
  for(const [,value] of css.matchAll(/url\(\s*['"]?([^'"\s)]+)['"]?\s*\)/gi)) assert(value.startsWith('data:')||value.startsWith('#'),'Unexpected CSS fetch: '+value.slice(0,90));
  const shell=html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
  assert(!/<(?:link|base|iframe|object|embed)\b/i.test(shell),'Unexpected setup-time asset dependency');
  assert(!/\s(?:src|srcset|poster)\s*=/i.test(shell),'Unexpected setup-time asset dependency');
  return blocks[0][2];
}
const script=bootstrap(offline,false);
const reviewMarkup=review.toString('utf8');
const embedded=reviewMarkup.match(/<script type="application\/octet-stream" id="payload">([A-Za-z0-9+/=]+)<\/script>/);
assert(embedded&&Buffer.from(embedded[1],'base64').equals(offline),'Review must embed the exact offline release');
assert.match(reviewMarkup,/<iframe\b[^>]*sandbox="allow-scripts allow-forms"/,'Review sandbox must not inherit app origin');
assert(reviewMarkup.includes("form-action 'none'")&&reviewMarkup.includes("connect-src 'none'")&&!reviewMarkup.includes('allow-same-origin'));
assert(!/<script\b[^>]*\bsrc=/i.test(reviewMarkup),'Review must not load a CDN script');
const remoteCode=bootstrap(hosted,true);
assert.equal(script.replace('window.FIELDWORK_HOSTED=false;','window.FIELDWORK_HOSTED=true;'),remoteCode);
const element={addEventListener(){},dataset:{},innerHTML:'',querySelector(){return null;}};
const localStorage={getItem(){return null;},setItem(){},removeItem(){}};
const location={hash:'#/',protocol:'file:',href:'file:///tmp/fieldwork.html'};
const document={getElementById:id=>id==='app'?element:null,addEventListener(){},querySelector(){return null;},title:''};
let requests=0,events=0;
const fetch=async()=>{requests++;throw new Error('Standalone must not call fetch');};
const window={location,document,localStorage,addEventListener(){},CustomEvent:class {},dispatchEvent(){events++;},fetch,scrollTo(){},scrollY:0};
Object.assign(window,{window,TextEncoder,TextDecoder,URL,URLSearchParams,AbortController,console,setTimeout,clearTimeout});
const cx=vm.createContext(window);
new vm.Script(script,{filename:'offline/index.html:inline'}).runInContext(cx);
assert.match(element.innerHTML,/Fieldwork|Engineering Studio/i);
assert(element.innerHTML.includes('#/atlas'));
assert.equal(requests,0);
assert.equal(window.FieldworkSync.status().mode,'local');
assert(events>0);
assert.equal(window.TRACKS.length,7);
let linkCount=0;
const distinct=new Set();
function verifyLink(value,label){
  const u=new URL(value);
  assert.equal(u.protocol,'https:',label);
  assert(!u.username&&!u.password&&!/\s/.test(value),label);
  linkCount++;
  distinct.add(u.href);
}
for(const track of window.TRACKS){
  for(const r of track.resources)verifyLink(r.url,track.id+' resource');
  verifyLink(track.referenceCase.url,track.id+' case');
  for(const lesson of window.LEARNING[track.id].lessons)verifyLink(lesson.resource.url,track.id+' lesson');
  for(const m of window.FieldProgram.list(track.id))verifyLink(m.resource.url,track.id+' program module');
  for(const u of [...window.FieldFoundations[track.id],...window.FieldStudyUnits[track.id],...(window.FieldFluency?.[track.id]||[])])for(const src of [u.source,...(u.support||[])])verifyLink(src.url,track.id+' assigned study');
}
const testID='synthetic-release-metrics';
const marker='SYNTHETIC-SENTINEL-NOT-PUBLIC';
const req=(method,id,extra={})=>new Request(base+'/api/state',{method,headers:{...(id?{'oai-authenticated-user-id':id}:{}),...extra}});
const unauth=await app.fetch(req('GET'),{});
assert.equal(unauth.status,401);
assert.equal(unauth.headers.get('cache-control'),'private, no-store');
const env={DB:{prepare(sql){
  assert.match(sql,/SELECT revision, state.*user_id = \?/);
  return {bind(...p){assert.match(p[0],/^[a-f0-9]{64}$/);assert(!p.includes(testID));return {async first(){return {state:JSON.stringify({version:1,paths:{backend:{proofs:{'0-0':marker}}},last:'backend'}),revision:1};}};}};
}}};
const privateResponse=await app.fetch(req('GET',testID),env);
assert.equal(privateResponse.status,200);
assert.equal(privateResponse.headers.get('cache-control'),'private, no-store');
assert.equal(privateResponse.headers.get('access-control-allow-origin'),null);
const personal=await privateResponse.json();
assert.equal(personal.state.paths.backend.proofs['0-0'],marker);
assert(!JSON.stringify(personal).includes(testID));
assert(!hosted.includes(marker));
const wrongOrigin=await app.fetch(req('DELETE',testID,{origin:'https://different.example'}),env);
assert.equal(wrongOrigin.status,403);
assert.equal(wrongOrigin.headers.get('cache-control'),'private, no-store');
assert(!worker.includes('/*__FIELDWORK_HTML__*/null'));
const limit=512*1024;
assert.equal(window.FieldState.maxBytes,limit);
for(const n of [limit,limit+1]){
  const r=await app.fetch(req('PUT',testID,{origin:base,'content-length':String(n),'content-type':'application/json'}),env);
  assert.equal(r.status,n===limit?400:413);
}
const metrics=Object.fromEntries(Object.entries({offline,hosted,worker,review}).map(([name,bytes])=>[name,{bytes:bytes.length,gzipEstimateBytes:gzipSync(bytes,{level:9}).length}]));
if(process.argv.includes('--markdown')){
  const labels={offline:'Standalone HTML',hosted:'HTML response from Worker',worker:'Worker module on disk',review:'Designer review HTML'};
  console.log('# V11 release measurements');
  console.log('\nMeasured directly against the generated release artifacts with Node. The gzip figures estimate size using local gzip level 9, not live gateway bytes or timings.\n');
  console.log('| Artifact | Raw bytes | Local gzip estimate (bytes) |\n| --- | ---: | ---: |');
  for(const [key,value] of Object.entries(metrics))console.log('| '+labels[key]+' | '+value.bytes.toLocaleString('en-US')+' | '+value.gzipEstimateBytes.toLocaleString('en-US')+' |');
  console.log('\n## Verified locally\n');
  console.log('- The standalone document embeds its executable code, styles, fonts, and visual assets; startup rendered in a fresh no-network browser-script harness without a fetch. The designer review embeds the exact same offline document in a sandboxed iframe. No packages were installed.');
  console.log('- The hosted document switches on account sync explicitly. Its headers restrict outbound connects to same origin, block form submission and object embedding, suppress referrers, and mark the response private/no-store. The offline file has no HTTP response headers; its protection is that account networking is explicitly disabled, not a claim of identical CSP.');
  console.log('- '+linkCount+' authored reference entries ('+distinct.size+' distinct URLs) in the curriculum and documented case datasets use HTTPS with no user info. This checks scheme and format, not remote liveness.');
  console.log('- The compiled Worker rejects anonymous progress access; a synthetic authenticated response is private/no-store, without CORS permission or the original identity string. Synthetic learner records do not appear in the hosted homepage. Live authentication and gateway behavior are not established by this local test.');
  console.log('- The API rejects progress requests larger than '+limit.toLocaleString('en-US')+' bytes (512 KiB), including JSON envelope overhead. The standalone validator bounds the serialized progress itself. This is a progress request cap, not a Worker download/package limit, D1 quota, or measured capacity. No load or latency testing was performed.');
  console.log('\nReproduce after building: `python3 build.py && node release-metrics.mjs`. Regenerate this report with `node release-metrics.mjs --markdown > RELEASE-METRICS.md`.');
  process.exit(0);
}
console.log(JSON.stringify({metrics,authoredExternalLinks:linkCount,distinctExternalLinks:distinct.size,progressRequestLimitBytes:limit},null,2));
console.log('PASS: final bundles, autonomous offline startup, no bundled startup fetches, HTTPS source links, hosted CSP and private response caching, request ceiling.');
