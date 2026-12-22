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
 const downloads=[], requests=[], writes=[], elements=new Map(), urls=new Map();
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
 const localStorage={getItem:k=>storage[k]??null,setItem(k,v){writes.push(['set',k,v]);storage[k]=v;},removeItem(k){writes.push(['remove',k]);delete storage[k];}};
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
 return {root,browser,document,location,storage,requests,writes,downloads,find,html:()=>html,stored:()=>storage[KEY]?JSON.parse(storage[KEY]):null,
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
const empty=(paths={})=>({version:1,last:'backend',paths});
const blank={checks:{},proofs:{},fits:{},quiz:null,project:'',custom:'',evidence:[],applications:[],interviews:{},notes:{},favoriteResources:{},sessions:{active:null,history:[]},practice:{}};
const preview='#/practice?path=fde&checkpoint=1-1';
const noWrites=e=>{assert.equal(e.writes.length,0);assert.equal(e.requests.length,0);};
const oldProof={checks:{'0-0':true},proofs:{'0-0':'Existing synthetic learner proof'}};

function injectClick(e,data,area){
 const button=e.target(data,{tagName:'BUTTON'});
 if(Object.hasOwn(data,'welcomeChoice'))button.setAttribute('data-welcome-choice',data.welcomeChoice);
 const original=button.closest;button.closest=s=>s==='.welcome-case'?area:original(s);
 return e.root.fire('click',{type:'click',target:button,preventDefault(){},stopPropagation(){}});
}
await group('Actual Home keeps fresh and eagerly initialized all-empty path records in the one-step welcome',async()=>{
 for(const initial of [undefined,empty(),empty(Object.fromEntries(PATHS.map(id=>[id,blank])))]){
  const e=boot({fragment:'#/',initial});
  assert.match(e.html(),/From zero to<em>your first tech role\./);
  assert.match(e.html(),/id="welcome-question"/);
  assert.match(e.html(),/No code or setup needed/);
  assert.equal((e.html().match(/data-welcome-choice=/g)||[]).length,2);
  assert(!e.html().includes('id="welcome-answer"'));
  assert.match(e.html(),/Not sure where to start/);
  assert.match(e.html(),/href="#\/explore"/);
  assert.match(e.html(),/href="#\/atlas"/);
  assert.match(e.html(),/href="#\/atlas" class="button primary">Choose a path/);
  assert.equal((e.html().match(/class="welcome-directory"/g)||[]).length,0,'The catalogue has a single home, not a duplicated directory');
  await e.go('#/atlas');for(const id of PATHS)assert(e.html().includes('data-path-id="'+id+'"'),id+' available in the one-click directory');
  noWrites(e);
 }
});
await group('Wrong and right preview choices produce different focused reasoning, then reset without any saved work',async()=>{
 const e=boot({fragment:'#/'});const panel=e.element('welcome-case');
 await injectClick(e,{welcomeChoice:'two'},panel);
 assert.match(panel.innerHTML,/Show one order, not two/);
 assert.match(panel.innerHTML,/id="welcome-answer"/);
 assert.equal(e.document.activeElement.id,'welcome-answer');
 assert(panel.innerHTML.includes(preview.replace('&','&amp;')));
 assert.match(panel.innerHTML,/sample does not save progress/i);
 noWrites(e);
 await injectClick(e,{welcomeReset:''},panel);
 assert(!panel.innerHTML.includes('id="welcome-answer"'));
 assert.equal(e.document.activeElement,panel.querySelector('[data-welcome-choice=one]'));
 await injectClick(e,{welcomeChoice:'one'},panel);
 assert.match(panel.innerHTML,/Right: one order/);
 assert.match(panel.innerHTML,/Receipt #301/i);
 assert.equal(e.document.activeElement.id,'welcome-answer');
 assert.equal(e.stored(),null);noWrites(e);
 const newPage=boot({fragment:'#/',storage:e.storage});
 assert(!newPage.html().includes('id="welcome-answer"'));
 await newPage.go(preview);
 const target=newPage.document.getElementById('startup-host');
 assert.match(target.innerHTML,/Retry a partner event after a lost acknowledgment/);
 assert.match(target.innerHTML,/Check my prediction/);
});
await group('Returning proof, plan, open session, and practice progress do not receive the cold-start welcome',async()=>{
 const plan={path:'ai',goal:'interview',minutes:15,days:2,planning:true};
 const session={checkpoint:'1-1',started:'2026-01-05T08:00:00.000Z',budget:15,working:'Synthetic session note',next:''};
 const due={attempts:1,last:'2026-01-04',due:'2026-01-05',level:0,outcome:'miss'};
 const fixtures=[
  {state:empty({backend:oldProof}),signal:/Continue learning/},
  {state:{...empty(),settings:{planner:plan}},signal:/(Continue learning|View your study plan|Resume)/},
  {state:empty({data:{sessions:{active:session,history:[]}}}),signal:/#\/session\?path=data/},
  {state:empty({fde:{practice:{'1':due}}}),signal:/#\/practice\?path=fde(?:&amp;|&)checkpoint=1-1/}
 ];
 for(const {state,signal} of fixtures){
  const e=boot({fragment:'#/',initial:state});
  assert(!e.html().includes('data-welcome-choice'));
  assert.match(e.html(),signal);
  assert.deepEqual(e.stored(),state);
  noWrites(e);
 }
});
console.log(n+' V7 first-visit and returning-flow groups passed.');
