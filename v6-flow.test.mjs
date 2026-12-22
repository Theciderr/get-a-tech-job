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
  removeEventListener(k,v){if(listeners.has(k))listeners.set(k,listeners.get(k).filter(f=>f!==v));},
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
  e.matches=(s)=>s.split(',').some(v=>{let x=v.trim();if(x==='button')return e.tagName==='BUTTON';if(x==='a')return e.tagName==='A';if(x==='form')return e.tagName==='FORM';if(x==='\.planner-form')return e.tagName==='FORM'&&e.planner;if(x==='.session-form')return e.tagName==='FORM'&&e.session;if(x==='.practice-question')return e.tagName==='FORM'&&e.practice;if(x==='summary')return e.tagName==='SUMMARY';if(x==='input[name="practice-answer"]')return e.name==='practice-answer';if(x.startsWith('#'))return e.id===x.slice(1);const attr=x.match(/\[data-([\w-]+)(?:=['"]?([^\]"']+)['"]?)?\]/);return !!attr&&(camel(attr[1]) in e.dataset)&&(attr[2]==null||String(e.dataset[camel(attr[1])])===attr[2]);});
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



let n=0;
async function group(name,test){await test();console.log('PASS '+(++n)+' — '+name);}
const isoDay='2026-01-05';
const base=paths=>({version:1,last:'backend',paths});
const oldBackend={checks:{'0-0':true},proofs:{'0-0':'Synthetic existing checkpoint proof'},notes:{'0-1':'Synthetic existing private notes'},sessions:{active:{checkpoint:'0-1',started:'2026-01-04T13:00:00.000Z',budget:15,working:'Synthetic prior session',next:''},history:[]}};
const row=(e,id='backend',k='0')=>e.stored()?.paths?.[id]?.practice?.[k];
const bank=(e,id)=>e.browser.FieldPracticeBank[id];
const host=e=>e.document.getElementById('startup-host');
const target=(e,d,extra={})=>e.target(d,{tagName:'BUTTON',...extra});
const loc=(id,checkpoint)=>'#/practice?path='+id+'&checkpoint='+checkpoint;
const choice=async(e,val)=>e.host(host(e),'input',e.target({},{tagName:'INPUT',name:'practice-answer',value:String(val)}));
const check=async(e)=>e.host(host(e),'submit',e.target({},{tagName:'FORM',practice:true}));
await group('All 21 cases open on authored lesson-mapped routes and show exactly three predictions before the answer',async()=>{
 let e=boot({fragment:'#/practice'});
 const p=e.browser.FieldPractice,tracks=e.browser.TRACKS,full=p.queue(tracks,{},{day:isoDay});
 assert.equal(full.new.length,21);assert.equal(full.due.length,0);assert.equal(full.upcoming.length,0);
 const titles=new Set();
 for(const t of tracks){
  assert.equal(bank(e,t.id).length,3);
  const seen=new Set();
  for(const card of bank(e,t.id)){
   assert(!seen.has(card.checkpoint));seen.add(card.checkpoint);
   assert(t.levels[Number(card.checkpoint[0])]?.checkpoints[Number(card.checkpoint[2])]);
   titles.add(card.title);
   await e.go(loc(t.id,card.checkpoint));
   assert.equal((host(e).innerHTML.match(/name="practice-answer"/g)||[]).length,3);
   assert.match(host(e).innerHTML,/Check my prediction/);
   assert(!host(e).innerHTML.includes('WORKED ANSWER'));
  }
 }
 assert.equal(titles.size,21);assert.equal(e.requests.length,0);
});
await group('Wrong vs assisted vs unaided answers are distinct; early extra practice preserves the exact saved review',async()=>{
 const e=boot({fragment:'#/practice',initial:base({backend:oldBackend})});
 const [one,two,three]=bank(e,'backend');
 await e.go(loc('backend',one.checkpoint));
 await check(e);assert.equal(row(e,'backend',one.id),undefined);
 await choice(e,(one.answer+1)%3);await check(e);
 assert.match(host(e).innerHTML,/Not quite/);
 assert.match(host(e).innerHTML,/WORKED ANSWER/);
 assert.deepEqual(row(e,'backend',one.id),{attempts:1,last:isoDay,due:'2026-01-06',level:0,outcome:'miss'});
 const prior=row(e,'backend',one.id);
 await e.go(loc('backend',one.checkpoint));
 assert.match(host(e).innerHTML,/Extra practice/);
 await choice(e,one.answer);await check(e);
 assert.match(host(e).innerHTML,/existing review date was not changed/);
 assert.deepEqual(row(e,'backend',one.id),prior);
 await e.go(loc('backend',two.checkpoint));
 await e.host(host(e),'click',target(e,{practiceHint:''},{tagName:'SUMMARY',parentElement:{open:false}}));
 await e.go('#/dashboard');await e.go(loc('backend',two.checkpoint));
 await choice(e,two.answer);await check(e);
 assert.match(host(e).innerHTML,/Correct with a hint/);
 assert.equal(row(e,'backend',two.id).outcome,'hint');assert.equal(row(e,'backend',two.id).due,'2026-01-06');
 await e.go(loc('backend',three.checkpoint));
 await choice(e,three.answer);await check(e);
 assert.match(host(e).innerHTML,/Correct without a hint/);
 assert.deepEqual(row(e,'backend',three.id),{attempts:1,last:isoDay,due:'2026-01-08',level:1,outcome:'recall'});
 const older=e.stored().paths.backend;
 for(const [k,v] of Object.entries(oldBackend))assert.deepEqual(older[k],v);
 assert.equal(e.requests.length,0);
});
await group('Due queue is ordered and due-date steps use civil days across DST and year boundaries',()=>{
 const oldTZ=process.env.TZ;
 try{
  process.env.TZ='America/New_York';
  const e=boot(),P=e.browser.FieldPractice;
  assert.equal(P.today(new Date('2026-03-08T04:59:00Z')),'2026-03-07');
  assert.equal(P.today(new Date('2026-03-08T05:01:00Z')),'2026-03-08');
  assert.equal(P.today(new Date('2026-11-01T05:30:00Z')),'2026-11-01');
  assert.equal(P.today(new Date('2026-11-01T06:30:00Z')),'2026-11-01');
  assert.equal(P.schedule(null,{correct:false,day:'2026-03-07'}).record.due,'2026-03-08');
  assert.equal(P.schedule(null,{correct:true,day:'2026-10-31'}).record.due,'2026-11-03');
  assert.equal(P.schedule(null,{correct:true,day:'2026-12-30'}).record.due,'2027-01-02');
  assert.equal(P.schedule(null,{correct:false,day:'2028-02-28'}).record.due,'2028-02-29');
  const s=P.schedule(null,{correct:true,day:'2026-03-07'}).record;
  assert.equal(s.due,'2026-03-10');
  assert.equal(P.schedule(s,{correct:true,day:'2026-03-09'}).recorded,false);
  const advanced=P.schedule(s,{correct:true,day:'2026-03-10'}).record;
  assert.equal(advanced.level,2);assert.equal(advanced.due,'2026-03-17');
  const lapse=P.schedule(advanced,{correct:false,day:'2026-03-17'}).record;
  assert.equal(lapse.level,0);assert.equal(lapse.due,'2026-03-18');
  const q=P.queue(e.browser.TRACKS,base({backend:{practice:{'0':advanced,'1':s}},ai:{practice:{'0':lapse}}}),{day:'2026-03-17'});
  assert.deepEqual(Array.from(q.due,x=>x.record.due),['2026-03-10','2026-03-17']);
  assert.equal(q.upcoming.length,1);
 }finally{if(oldTZ===undefined)delete process.env.TZ;else process.env.TZ=oldTZ;}
});
await group('Dashboard and Quick Find surface Practice while offline; practice records do not become a portfolio artifact',async()=>{
 const review={attempts:2,last:'2026-01-03',due:isoDay,level:0,outcome:'miss'};
 const e=boot({fragment:'#/dashboard',initial:base({backend:{...oldBackend,practice:{'0':review}}})});
 assert.match(e.html(),/#\/practice/);
 const index=e.browser.FieldFind.buildIndex(e.browser.TRACKS);
 assert(e.browser.FieldFind.rank(index,'practice').some(i=>i.href==='#/practice'));
 const api=e.browser.FieldToday;
 const c={tracks:e.browser.TRACKS,state:base({backend:{...oldBackend,practice:{'0':review}}})};
 const due=api.choose(c,isoDay);assert.equal(due.kind,'DUE REVIEW');
 assert(due.href.startsWith('#/practice?path=backend&checkpoint='));
 assert.equal(api.choose(c,'2026-01-04').kind,'OPEN SESSION');
 await e.go('#/portfolio');
 assert.match(e.html(),/Synthetic existing checkpoint proof/);
 assert(!e.html().includes('Synthetic prior session'));
 assert(!e.html().includes('Review tomorrow'));
 assert.equal(e.requests.length,0);
});

await group('Seven paired experiments are reachable after prediction and independently vary an input without saving mastery',async()=>{
 const e=boot({fragment:'#/practice'});
 const paired={backend:'1',fde:'1',ai:'0',data:'0',platform:'0',security:'1',embedded:'0'};
 for(const [id,key] of Object.entries(paired)){
  const c=bank(e,id).find(x=>x.id===key);
  await e.go(loc(id,c.checkpoint));
  assert(!host(e).innerHTML.includes('PAIRED EXPERIMENT'));
  await choice(e,c.answer);await check(e);
  assert.match(host(e).innerHTML,/PAIRED EXPERIMENT/);
  assert.match(host(e).innerHTML,/Before · fixed baseline/);
  assert.match(host(e).innerHTML,/What this fixture leaves out/);
 }
 const x=e.browser.FieldCounterfactual;
 assert.notEqual(x.evaluate('backend','1','0').result,x.evaluate('backend','1','2').result);
 assert.match(x.evaluate('fde','1','4').result,/2 orders.*4 duplicate/);
 assert.equal(x.evaluate('fde','1','17'),null);
 assert.equal(e.requests.length,0);
});

console.log(n+' V6 product-flow groups passed.');
