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
  e.matches=(s)=>s.split(',').some(v=>{let x=v.trim();if(x==='button')return e.tagName==='BUTTON';if(x==='a')return e.tagName==='A';if(x==='form')return e.tagName==='FORM';if(x==='\.planner-form')return e.tagName==='FORM'&&e.planner;if(x==='.session-form')return e.tagName==='FORM'&&e.session;if(x.startsWith('#'))return e.id===x.slice(1);const attr=x.match(/\[data-([\w-]+)(?:=['"]?([^\]"']+)['"]?)?\]/);return !!attr&&(camel(attr[1]) in e.dataset)&&(attr[2]==null||String(e.dataset[camel(attr[1])])===attr[2]);});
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
const base=paths=>({version:1,last:'backend',paths});
const button=(e,d)=>e.target(d,{tagName:'BUTTON'});
const sessionForm=(e,values)=>e.target({}, {tagName:'FORM',session:true,values});
const SESSION='#/session?path=ai';
const activeFor=(e,id)=>e.stored()?.paths?.[id]?.sessions?.active;
const histFor=(e,id)=>e.stored()?.paths?.[id]?.sessions?.history;
const getHost=e=>e.document.getElementById('startup-host');
const sample='Synthetic V5 private result: observed one toy input.';
await group('The actual session route saves a private working note, survives a lesson round trip and reload, and resumes from Home',async()=>{
 let e=boot({fragment:SESSION,initial:base({ai:{checks:{'0-0':true},proofs:{'0-0':'Existing proof.'}}})});
 let host=getHost(e);assert(host);
 assert.match(host.innerHTML,/One focused session/);
 await e.host(host,'click',button(e,{sessionStart:''}));
 assert.equal(activeFor(e,'ai').checkpoint,'0-1');
 const original={working:sample,next:'Try one more test condition.'};
 await e.host(host,'submit',sessionForm(e,original),{submitter:{value:'save'}});
 assert.equal(activeFor(e,'ai').working,sample);
 assert.match(host.innerHTML,/#\/path\/ai\/learn\?checkpoint=0-1/);
 await e.go('#/path/ai/learn?checkpoint=0-1');
 assert.match(e.html(),/id="lesson-0-1" open/);
 assert.match(e.html(),/Return to your session notes/);
 await e.go(SESSION);host=getHost(e);assert(host.innerHTML.includes(sample));
 await e.go('#/');assert.match(e.html(),/href="#\/session\?path=ai"[^>]*>Resume practice session/);
 e=boot({fragment:SESSION,storage:e.storage});host=getHost(e);assert(host.innerHTML.includes(sample));
 const updated='Synthetic revised result in the same session.';
 await e.host(host,'submit',sessionForm(e,{working:updated,next:'Keep private.'}),{submitter:{value:'finish'}});
 assert.equal(activeFor(e,'ai'),null);
 assert.equal(histFor(e,'ai')[0].working,updated);
 assert.equal(e.stored().paths.ai.checks['0-0'],true);
 assert.equal(e.stored().paths.ai.checks['0-1'],undefined);
 await e.go('#/dashboard');assert.match(e.html(),/Practice record/);assert(!e.html().includes(updated));
 await e.go('#/portfolio');assert(!e.html().includes(updated));await e.click({export:'1'});
 assert(!(await e.downloads[0].blob.text()).includes(updated));assert.equal(e.requests.length,0);
});
await group('Parallel paths keep draft state separate, cap at 12 records, and reject finishing with no observation',async()=>{
 const e=boot({fragment:SESSION}),sessions=e.browser.FieldSessions,t=e.browser.TRACKS.find(t=>t.id==='ai');
 const now='2026-01-04T09:00:00.000Z',then='2026-01-05T09:00:00.000Z';
 let x={active:null,history:[]};
 for(let i=0;i<15;i++){
  x=sessions.startSession(x,t,'0-0',15,now);
  assert.equal(sessions.updateSession(x,'   ','',true,then),null);
  x=sessions.updateSession(x,'private '+i,'',true,then);
 }
 assert.equal(x.history.length,12);assert.equal(x.history[0].working,'private 14');assert.equal(x.history[11].working,'private 3');
 await e.host(getHost(e),'click',button(e,{sessionStart:''}));
 await e.host(getHost(e),'submit',sessionForm(e,{working:'private AI first',next:''}),{submitter:{value:'save'}});
 await e.go('#/session?path=data');
 await e.host(getHost(e),'click',button(e,{sessionStart:''}));
 await e.host(getHost(e),'submit',sessionForm(e,{working:'private data separate',next:''}),{submitter:{value:'save'}});
 assert.equal(activeFor(e,'ai').working,'private AI first');assert.equal(activeFor(e,'data').working,'private data separate');
 assert(!getHost(e).innerHTML.includes('private AI first'));
});
await group('Generic desk prefers recent active work while explicit path links stay authoritative',()=>{
 const e=boot({fragment:'#/session'});
 const s=(stamp)=>({sessions:{active:{checkpoint:'0-0',started:stamp,budget:15,working:'private',next:''},history:[]}});
 const stage={version:1,last:'backend',settings:{planner:{path:'backend',goal:'explore',minutes:15,days:2,planning:true}},paths:{ai:s('2026-01-04T09:00:00.000Z'),data:s('2026-01-05T09:00:00.000Z')}};
 const choose=e.browser.FieldSessions.chosen,tracks=e.browser.TRACKS;
 assert.equal(choose(tracks,stage), 'data');
 assert.equal(choose(tracks,stage,'backend'), 'backend');
 assert.equal(choose(tracks,stage,'unknown'), 'data');
});
await group('Find indexes all 42 authored lessons, ranks exact search and produces no false matches',()=>{
 const e=boot(),f=e.browser.FieldFind,index=f.buildIndex(e.browser.TRACKS);
 assert.equal(index.filter(x=>x.kind==='Lesson').length,42);
 assert.equal(new Set(index.map(a=>a.href)).size,index.length);
 assert.equal(f.rank(index,'Define the baseline')[0].href,'#/path/ai/learn?checkpoint=0-0');
 assert.equal(f.rank(index,'zzqx-no-such-lesson').length,0);
 assert.equal(f.rank(index,'').length,0);
 assert.match(e.html(),/aria-haspopup="dialog"/);
 assert.equal(e.requests.length,0);
});
console.log(n+' V5 product-flow groups passed.');
