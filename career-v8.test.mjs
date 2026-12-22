/* Fieldwork V4 product flows. Production scripts; deterministic DOM and storage doubles. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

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
export function boot({fragment='#/',storage={},initial,now='2026-01-05T12:00:00.000Z',network}={}) {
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





if(process.argv[1]===fileURLToPath(import.meta.url)){
let count=0;
async function group(title,test){await test();console.log('PASS '+(++count)+' — '+title);}
const first=id=>'#/career?mode=first&path='+id;
const grow=(id,h)=>'#/career?mode=grow&path='+id+'&hours='+h;
const initial={version:1,last:'backend',paths:{backend:{checks:{'0-0':true},proofs:{'0-0':'Synthetic saved work'},applications:[{id:'qa1',company:'Synthetic private company',role:'Synthetic existing application',url:'',status:'Researching'}],interviews:{'0':'Synthetic private interview note'}}}};
const noMutation=e=>{assert.equal(e.writes.length,0);assert.equal(e.requests.length,0);assert.deepEqual(e.stored(),initial);};
const body=e=>e.html().split('<main id="main"')[1]?.split('</main>')[0]||'';
const links=html=>[...html.matchAll(/href="(#[^"]+)"/g)].map(x=>x[1].replaceAll('&amp;','&'));
const option=(html,id,v)=>{const s=html.match(new RegExp('<select id="'+id+'"[^>]*>([\\s\\S]+?)<\\/select>'));return !!s&&new RegExp('<option value="'+v+'"\\s+selected').test(s[1]);};
await group('All seven First Role views render distinct guidance, evidence, titles, and actual workbench actions',async()=>{
 const e=boot({initial,fragment:first('backend')});
 const index=e.browser.FieldCareerData;
 assert.deepEqual(Object.keys(index).sort(),PATHS.slice().sort());
 const distinctSignals=new Set(),distinctPlans=new Set();
 for(const id of PATHS){
  const d=index[id].first, pages=[];
  for(let step=1;step<=5;step++){await e.go(first(id)+'&step='+step);pages.push(body(e));}
  const html=pages.join('\n');
  assert.match(html,/not live (?:jobs|listings)|not a live job/i);
  const external=html.match(/href="(https:\/\/www\.linkedin\.com\/jobs\/search\/\?keywords=[^"]+)" target="_blank" rel="noopener noreferrer"/);
  assert(external,'external public search needs an explicit private-browsing link');
  assert.equal(new URL(external[1]).searchParams.get('keywords'),d.searchTerms[0]);
  assert.equal(d.signals.length>=2,true);
  assert.equal(d.roleTitles.length>=2,true);
  assert(d.apply.length>20&&d.proof.length>20&&d.interview.length>20);
  distinctSignals.add(d.signals.join('|'));distinctPlans.add(d.proof);
  assert(!html.includes('Synthetic private company'));
  const actions=links(html).filter(s=>s.startsWith('#/path/'));
  assert(actions.includes('#/path/'+id+'/career?focus=applications'));
  assert(actions.includes('#/path/'+id+'/career?focus=interview'));
  assert(actions.some(s=>s.startsWith('#/path/'+id+'/projects')));
  const gateLink=links(html).find(s=>s==='#/curriculum?path='+id+'&view=learn&gate='+id+'-g1');
  assert(gateLink,'foundations links to the original role guide’s actual first lesson for '+id);
  await e.go(gateLink);const gateBody=e.find('#startup-host').innerHTML;
  const deep=links(gateBody).find(s=>s.startsWith('#/path/'+id+'/learn?checkpoint='));
  assert(deep,'first gate links to its matching practical notebook for '+id);await e.go(deep);assert.match(body(e),/class="guided-lesson"/);
  const idPart=new URLSearchParams(deep.split('?')[1]).get('checkpoint');assert(body(e).includes('id="lesson-'+idPart+'" open'));
  await e.go('#/path/'+id+'/career');
  assert.match(body(e),/Application tracker/);
  assert.match(body(e),/data-form="interview"/);
 }
 assert.equal(distinctPlans.size,7);assert.equal(distinctSignals.size,7);
 noMutation(e);
});
await group('Seven Grow views produce distinct work and fit all three explicit weekly time budgets',async()=>{
 const e=boot({initial,fragment:grow('backend',1)});
 const challenges=new Set(),ladders=new Set();
 for(const id of PATHS){
  const d=e.browser.FieldCareerData[id].grow;
  assert(d.small.length>20&&d.stretch.length>20&&d.senior.length>20&&d.verify.length>20);
  challenges.add(d.small);let sameScope;
  for(const cap of [1,3,5]){
   await e.go(grow(id,cap));const h=body(e);
   assert.match(h,/career-grow/);assert(option(h,'career-budget',cap));
   const scope=h.match(/<section class="career-scope"[^>]*>[\s\S]*?<\/section>/)?.[0];assert(scope);
   assert.match(scope,/not job requirements or a promotion promise/);
   const levels=Array.from(scope.matchAll(/<dd>([^<]+)<\/dd>/g),m=>m[1]);assert.equal(new Set(levels).size,3);
   if(sameScope===undefined){sameScope=scope;ladders.add(levels.join('|'));}else assert.equal(scope,sameScope);
   const times=[...h.matchAll(/SUGGESTED · (\d+) min/g)].map(x=>Number(x[1]));
   assert.equal(times.length,({1:2,3:3,5:4})[cap]);
   assert.equal(times.reduce((a,x)=>a+x,0),cap*60);
   assert(h.includes('Keep employer data and code out of public artifacts'));
   assert(links(h).includes('#/path/'+id+'/projects'));
   assert(links(h).includes('#/path/'+id+'/learn'));
  }
 }
 assert.equal(challenges.size,7);assert.equal(ladders.size,7);
 noMutation(e);
});
await group('Path and budget controls preserve mode, reject unknown choices, and reload from the route without touching progress',async()=>{
 let e=boot({initial,fragment:grow('ai',1)});
 await e.change('career-path','embedded',{careerPath:''});
 assert.equal(e.location.hash,grow('embedded',1));
 await e.go(e.location.hash);assert(option(body(e),'career-path','embedded'));assert(option(body(e),'career-budget',1));
 await e.change('career-budget','5',{careerBudget:''});assert.equal(e.location.hash,grow('embedded',5));
 await e.go(e.location.hash);assert(option(body(e),'career-budget',5));
 await e.change('career-budget','99',{careerBudget:''});assert.equal(e.location.hash,grow('embedded',5));
 e=boot({storage:e.storage,fragment:e.location.hash});
 assert(option(body(e),'career-path','embedded'));assert(option(body(e),'career-budget',5));
 await e.go('#/career?mode=grow&path=ai&budget=1');assert(option(body(e),'career-budget',1));
 await e.go('#/career?mode=garbage&path=unknown&hours=99');
 assert.match(body(e),/From first exercise|Your first role/);assert(option(body(e),'career-path','backend'));
 assert(!body(e).includes('id="career-budget"'));
 noMutation(e);
});
await group('Evidence scratchpad never fabricates experience, issues a readiness score, or persists private inputs',async()=>{
 const e=boot({initial,fragment:first('backend')+'&step=5'}),p=e.browser.FieldApplicationBrief;
 assert.match(body(e),/Match a real posting to your evidence/);
 assert.match(body(e),/not saved, and never sends an application/);
 assert.match(body(e),/<option value="" selected[^>]*>Choose an answer<\/option>/);
 assert(p.compose({requirement:'Describe a scoped change',kindOfEvidence:''}).error);
 assert(p.compose({requirement:'   ',kindOfEvidence:'have'}).error);
 assert(p.compose({requirement:'Explain a query plan',kindOfEvidence:'have',evidence:' '}).error);
 const gap=p.compose({requirement:'Compare joins',level:'required',kindOfEvidence:'gap',evidence:'Read EXPLAIN plans with synthetic input'}).text;
 assert.match(gap,/Posting asks \(Required\): Compare joins/);
 assert.match(gap,/not demonstrated yet/);assert.match(gap,/Do not present this gap as completed work/);
 const have=p.compose({requirement:'Compare joins',level:'preferred',kindOfEvidence:'have',evidence:'My test used a fixture'}).text;
 assert.match(have,/My evidence: My test used a fixture/);
 for(const text of [gap,have])assert(!/\d\s*%|ready to hire|guaranteed offer|you qualify|fit score/i.test(text));
 const known=e.browser.FieldCareerData;
 for(const id of PATHS)for(const source of known[id].sources){assert.equal(new URL(source.url).protocol,'https:');}
 noMutation(e);
});
console.log(count+' V8 career integration groups passed.');

}
