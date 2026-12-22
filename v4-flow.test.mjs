/* Fieldwork V4 product flows. Production scripts; deterministic DOM and storage doubles. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = (name) => fs.readFileSync(new URL(name, import.meta.url), 'utf8');
const KEY = 'fieldwork-atlas-v1';
const PATHS = ['backend','fde','ai','data','platform','security','embedded'];
const clone = x => JSON.parse(JSON.stringify(x));
const tick = () => new Promise(resolve => setImmediate(resolve));
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function events() {
 const listeners = new Map();
 return { addEventListener(k,v){if(!listeners.has(k))listeners.set(k,[]);listeners.get(k).push(v);},
  async fire(k,e){for(const f of listeners.get(k)||[])await f(e);},
  dispatchEvent(e){void this.fire(e.type,e);return true;} };
}
function boot({fragment='#/',storage={},initial,now='2026-01-05T12:00:00.000Z',network}={}) {
 if(initial)storage[KEY]=JSON.stringify(initial);
 const downloads=[], requests=[], elements=new Map(), urls=new Map();
 let active=null, html='';
 class DateStub extends Date {constructor(...a){super(...(a.length?a:[now]));}static now(){return Date.parse(now);}}
 class MockURL extends URL {
  static createObjectURL(blob){const u='blob:qa/'+urls.size;urls.set(u,blob);return u;}
  static revokeObjectURL(){}
 }
 class MockEvent {constructor(type,options={}){this.type=type;Object.assign(this,options);}}
 class MockFormData {constructor(form){this.entries=Object.entries(form.values||{});}get(k){return this.entries.find(([a])=>a===k)?.[1]??null;}*[Symbol.iterator](){yield* this.entries;}}
 function el(id=''){
  const children=new Map();let markup='';
  const a={...events(),id,dataset:{},value:'',textContent:'',innerHTML:'',checked:false,hidden:false,
   attributes:new Map(),classList:{add(){},remove(){},contains(){return false;}},
   focus(){active=a;},scrollIntoView(){},setAttribute(k,v){this.attributes.set(k,v);},getAttribute(k){return this.attributes.get(k)??null;},
   hasAttribute(k){return k.startsWith('data-')?camel(k.slice(5)) in this.dataset:this.attributes.has(k);},
   contains(){return true;},matches(){return false;},closest(){return null;},querySelector(s){if(!children.has(s))children.set(s,el(s.startsWith('#')?s.slice(1):''));return children.get(s);},querySelectorAll(){return [];},
   setCustomValidity(){},reportValidity(){return true;},getBoundingClientRect(){return {width:0,height:0};}};
  Object.defineProperty(a,'innerHTML',{configurable:true,get(){return markup;},set(v){markup=v;children.clear();}});
  return a;
 }
 const root=el('app');
 Object.defineProperty(root,'innerHTML',{get(){return html;},set(v){html=v;}});
 const byId=id=>id==='app'?root:((elements.has('#'+id)||html.includes('id="'+id+'"'))?find('#'+id):null);
 const find=s=>{if(!elements.has(s))elements.set(s,el(s.startsWith('#')?s.slice(1):''));return elements.get(s);};
 const document={...events(),getElementById:byId,querySelector:find,querySelectorAll:()=>[],get activeElement(){return active;},
  createElement(tag){return tag==='a'?{click(){downloads.push({file:this.download,blob:urls.get(this.href)});}}:el();}};
 const location={hash:fragment,protocol:'https:',origin:'https://fieldwork-test.invalid',href:'https://fieldwork-test.invalid/'+fragment};
 const localStorage={getItem:k=>storage[k]??null,setItem(k,v){storage[k]=v;},removeItem(k){delete storage[k];}};
 let requestsEnabled=!!network;
 const fetch=async(url,init)=>{requests.push({url,init});if(requestsEnabled)return network(url,init);throw new Error('Unexpected network use in device-only QA');};
 const matchMedia=()=>({matches:false,addEventListener(){}});
 const browser={...events(),document,location,localStorage,fetch,matchMedia,URL:MockURL,Blob,Event:MockEvent,CustomEvent:MockEvent,
  crypto:{randomUUID:()=>('qa-'+(++browser.nextId))},nextId:0,scrollTo(){},scrollY:0};
 const sandbox={window:browser,document,location,localStorage,fetch,matchMedia,URL:MockURL,URLSearchParams,Blob,FormData:MockFormData,Event:MockEvent,CustomEvent:MockEvent,Date:DateStub,
  navigator:{onLine:true},TextEncoder,AbortController,console,setTimeout:(f,ms)=>setTimeout(f,ms).unref(),clearTimeout};
 const context=vm.createContext(sandbox);
 const files=Array.from(read('index.html').matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g),m=>m[1]);
 for(const name of files){vm.runInContext(read(name),context,{filename:name});if(name==='validation.js')vm.runInContext('window.FieldState=FieldState',context);}
 if(!files.includes('app.js'))throw new Error('No production application entry point');
 const send=async (kind, node={})=>{
  const evt={type:kind,target:node,preventDefault(){},stopPropagation(){}};
  await root.fire(kind,evt);await document.fire(kind,evt);await tick();
 };
 function target(data={},extra={}){
  const e=Object.assign(el(),extra,{dataset:{...data}});
  e.matches=(s)=>s.split(',').some(v=>{let x=v.trim();if(x==='button')return e.tagName==='BUTTON';if(x==='a')return e.tagName==='A';if(x==='form')return e.tagName==='FORM';if(x==='\.planner-form')return e.tagName==='FORM'&&e.planner;if(x.startsWith('#'))return e.id===x.slice(1);const attr=x.match(/\[data-([\w-]+)(?:=['"]?([^\]"']+)['"]?)?\]/);return !!attr&&(camel(attr[1]) in e.dataset)&&(attr[2]==null||String(e.dataset[camel(attr[1])])===attr[2]);});
  e.closest=s=>e.matches(s)?e:null;return e;
 }
 return {root,browser,document,location,storage,requests,downloads,find,html:()=>html,stored:()=>storage[KEY]?JSON.parse(storage[KEY]):null,
  async host(host,kind,node,props={}){const evt={type:kind,target:node,preventDefault(){},stopPropagation(){},...props};if(typeof host['on'+kind]==='function')await host['on'+kind](evt);await host.fire(kind,evt);await tick();}, target, element:el,
  async go(hash){location.hash=hash;await browser.fire('hashchange',{type:'hashchange'});await tick();},
  async click(data){await send('click',target(data,{tagName:'BUTTON'}));},
  async input(id,value,data={}){find('#'+id).value=value;await send('input',target(data,{id,value}));},
  async change(id,value,data={}){find('#'+id).value=value;await send('change',target(data,{id,value}));},
  async submit(data,values={}){await send('submit',target(data,{tagName:'FORM',values,elements:{url:el(),answer:el()}}));},
  async press(key){await document.fire('keydown',{type:'keydown',key,target:active,preventDefault(){}});}};
}

let passed=0;
async function test(title,fn){await fn();console.log('PASS '+(++passed)+' — '+title);}
const base=(p={})=>({version:1,last:'backend',paths:{},...p});
const saved=(e,id)=>e.stored()?.paths?.[id];
const assertNoTraffic=e=>assert.equal(e.requests.length,0);
await test('Planner budgets fit selected sessions and link authored checkpoints, not generic course pages',async()=>{
 const e=boot(), p=e.browser.FieldPlanner, tracks=e.browser.TRACKS;
 assert.equal(tracks.length,7);
 const state=base({paths:{ai:{checks:{'0-0':true}}}});
 for(const path of PATHS)for(const goal of ['explore','portfolio','interview'])for(const minutes of [15,30,60])for(const days of [2,3,5]){
  const result=p.buildPlan(tracks,state,{path,goal,minutes,days,planning:true});
  const entries=Array.from(result.sessions).flatMap(s=>Array.from(s.work));
  assert(result.sessions.length<=days&&result.sessions.every(s=>s.minutes<=minutes));
  assert(result.planned<=minutes*days&&entries.every(x=>x.minutes>0&&x.href.startsWith('#/path/'+path+'/')));
  const authored=new Set(result.checkpoints.map(c=>c.id));
  for(const entry of entries.filter(x=>x.href.includes('?checkpoint=')))assert(authored.has(entry.href.split('=')[1]));
  if(path==='ai')assert.equal(result.target.id,'0-1');
 }
 assertNoTraffic(e);
});

await test('Create, reopen, pause, resume and change a plan without touching saved checkpoint proof',async()=>{
 let e=boot({fragment:'#/plan',initial:base({paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'Existing checkpoint proof'}}}})});
 const host=e.document.getElementById('startup-host');
 assert(host,'the /plan route must mount a dedicated planner host');
 assert.match(host.innerHTML,/Create my plan/);
 assert.equal(e.stored()?.settings?.planner,undefined);
 const form=(params)=>e.target({}, {tagName:'FORM',planner:true,values:params});
 const button=(d)=>e.target(d,{tagName:'BUTTON'});
 await e.host(host,'submit',form({path:'backend',goal:'portfolio',minutes:'30',days:'3'}));
 assert.equal(e.stored().settings.planner.planning,true);
 assert.match(host.innerHTML,/#\/path\/backend\/learn\?checkpoint=0-1"[^>]*>Open next lesson/);
 await e.host(host,'click',button({planPause:''}));
 assert.equal(e.stored().settings.planner.planning,false);
 assert.match(host.innerHTML,/Your plan is paused/);
 await e.host(host,'click',button({planResume:''}));
 assert.equal(e.stored().settings.planner.planning,true);
 await e.host(host,'click',button({planEdit:''}));assert.match(host.innerHTML,/Save plan/);
 await e.host(host,'submit',form({path:'data',goal:'interview',minutes:'15',days:'2'}));
 assert.equal(e.stored().settings.planner.path,'data');
 assert.equal(saved(e,'backend').proofs['0-0'],'Existing checkpoint proof');
 assert.match(host.innerHTML,/#\/path\/data\/learn\?checkpoint=0-0/);
 const store=e.storage;e=boot({fragment:'#/plan',storage:store});
 const returned=e.document.getElementById(host.id);
 assert.match(returned.innerHTML,/Data Engineering/);
 await e.go('#/path/data/learn?checkpoint=0-0');
 assert.match(e.html(),/id="lesson-0-0" open/);
 assertNoTraffic(e);
});

await test('Each path has a distinct, on-route rehearsal with a source and three review checks',async()=>{
 let e=boot({fragment:'#/path/backend/review'});
 const refs=new Set(), titles=new Set();
 for(const id of PATHS){
  await e.go('#/path/'+id+'/review');
  assert.match(e.html(),/Review bench/);
  const def=e.browser.FieldChallenges.paths[id];
  assert(e.html().includes('id="review-form"'));
  assert.equal((e.html().match(/name="criterion-[012]"/g)||[]).length,3);
  assert.equal(new URL(def.reference.url).protocol,'https:'); refs.add(def.reference.url);titles.add(def.name);
 }
 assert.equal(titles.size,7);assert(refs.size>=6);
});
await test('Review draft stays private until promotion; later edits do not mutate its portfolio snapshot',async()=>{
 let e=boot({fragment:'#/path/ai/review'});
 const d={observation:'Measured toy result: valid cases used the fallback.',decision:'Keep the baseline; its tradeoff is extra manual work.',next:'PRIVATE FOLLOWUP: ask about the assumptions', 'criterion-0':'on','criterion-1':'on','criterion-2':'on'};
 await e.click({reviewPromote:''});
 assert(!saved(e,'ai')?.evidence?.length);
 await e.submit({form:'rehearsal'},{...d,'criterion-2':''});
 assert.equal(saved(e,'ai').rehearsal.checks[2],false);
 await e.click({reviewPromote:''});assert.equal(saved(e,'ai').evidence.length,0);
 await e.submit({form:'rehearsal'},d);assert.deepEqual(saved(e,'ai').rehearsal.checks,[true,true,true]);
 assert.equal(saved(e,'ai').rehearsal.next,d.next);assert.equal(saved(e,'ai').evidence.length,0);
 await e.click({reviewPromote:''});
 assert.equal(saved(e,'ai').evidence.length,1);
 assert.equal(saved(e,'ai').evidence[0].id,'rehearsal-ai');
 const first=saved(e,'ai').evidence[0].note;
 assert(first.includes(d.observation)&&first.includes(d.decision)&&!first.includes(d.next));
 await e.submit({form:'rehearsal'},{...d,observation:'Second observation: one older test now passes.'});
 assert.equal(saved(e,'ai').evidence[0].note,first);
 await e.click({reviewPromote:''});assert.equal(saved(e,'ai').evidence.length,1);
 assert.match(saved(e,'ai').evidence[0].note,/Second observation:/);
 const hold=e.storage;
 e=boot({fragment:'#/path/data/review',storage:hold});
 assert(!e.html().includes(d.next));
 await e.go('#/path/ai/review');assert(e.html().includes(d.next));assert.match(e.html(),/portfolio matches/);
 await e.go('#/portfolio');assert(!e.html().includes(d.next));
 await e.click({export:'1'});
 const md=await e.downloads[0].blob.text();
 assert.match(md,/Second observation:/);assert(!md.includes(d.next));
 assert.equal(saved(e,'ai').checks['0-0'],undefined);assertNoTraffic(e);
});

await test('Guide skip and completion do not change actual progress; feedback is exported locally only',async()=>{
 const e=boot({fragment:'#/guide',initial:base({paths:{data:{checks:{'0-0':true},proofs:{'0-0':'Earlier data proof'}}}})});
 const host=e.document.getElementById('startup-host');
 assert(host,'the /guide route must mount a dedicated guide host');
 const ss=host.querySelector('[data-pilot-step]');
 const action=async name=>e.host(host,'click',e.target({pilotAction:name},{tagName:'BUTTON'}));
 assert.match(ss.innerHTML,/Step 1 of 3/);
 const before=e.storage[KEY];
 await action('skip');assert.match(ss.innerHTML,/Tour skipped/);
 await action('restart');assert.match(ss.innerHTML,/Step 1 of 3/);
 await e.host(host,'change',e.target({}, {name:'pilot-path',value:'data'}));
 await action('next');assert.match(ss.innerHTML,/Model events/);
 await action('next');assert.match(ss.innerHTML,/Step 3 of 3/);
 await action('finish');assert.match(ss.innerHTML,/#\/path\/data\/learn/);
 assert.equal(e.storage[KEY],before);
 const form=e.target({pilotFeedback:''},{tagName:'FORM',elements:{category:{value:'Hard to understand'},page:{value:'Plan'},comments:{...e.element(),value:' Synthetic feedback; nothing is sent. '}}});
 await e.host(host,'submit',form,{submitter:{value:'download'}});
 assert.equal(e.downloads[0].file,'fieldwork-feedback.txt');
 assert.match(await e.downloads[0].blob.text(),/Category: Hard to understand[\s\S]*Page: Plan[\s\S]*Synthetic feedback/);
 assert.equal(e.storage[KEY],before);
 assertNoTraffic(e);
});

console.log(passed+' V4 product-flow groups passed (DOM-stub integration).');
