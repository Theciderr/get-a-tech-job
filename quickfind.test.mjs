import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const sources=["data.js","challenges.js","practice-bank.js","quickfind.js"].map(name=>[name,readFileSync(new URL(name,import.meta.url),"utf8")]);
function runtime(window={}){
 const sandbox=vm.createContext({window});
 for(const [name,source] of sources)vm.runInContext(source,sandbox,{filename:name});
 return window;
}
test("indexes each public path, lesson deep link, rehearsal brief, practice lab, and workspace tool once",()=>{
 const w=runtime(), entries=w.FieldFind.buildIndex(w.TRACKS);
 const list=Array.from(entries);
 const count=kind=>list.filter(x=>x.kind===kind).length;
 assert.equal(count("Lesson"),42);
 assert.equal(count("Path"),7);
 assert.equal(count("Practice lab"),7);
 assert.equal(count("Review brief"),7);
 assert.equal(count("Workspace"),12);assert.equal(count("Decision case"),21);
 assert.equal(new Set(list.map(x=>x.href)).size,list.length);
 for(const t of w.TRACKS){
  const base="#/path/"+t.id;
  assert.equal(list.find(e=>e.href===base+"/review").title,w.FieldChallenges.paths[t.id].name);
  assert.equal(list.filter(e=>e.href.startsWith(base+"/learn?checkpoint=")).length,6);
 }
 for(const href of ["#/session","#/plan","#/settings","#/portfolio","#/guide","#/resources","#/career?mode=first&path=backend","#/career?mode=grow&path=ai&hours=3"])assert.ok(list.some(x=>x.href===href),href);
 assert.ok(list.every(x=>x.href.startsWith("#/")));
});
test("ranks a specific lesson over a broad track, scopes stages, and handles zero results without wildcarding",()=>{
 const w=runtime(), index=w.FieldFind.buildIndex(w.TRACKS);
 const query=v=>w.FieldFind.rank(index,v);
 assert.equal(query("  MAP A BROWSER REQUEST ")[0].href,"#/path/backend/learn?checkpoint=0-0");
 assert.equal(query("Product & Backend Engineering")[0].href,"#/path/backend/overview");
 assert.equal(query("session")[0].href,"#/session");
 assert.equal(query("first role")[0].href,"#/career?mode=first&path=backend");
 assert.equal(query("grow while working")[0].href,"#/career?mode=grow&path=ai&hours=3");
 assert.equal(query("growth")[0].href,"#/career?mode=grow&path=ai&hours=3");
 assert.equal(query("reviews a unicorn 123456789")[0],undefined);
 assert.equal(query("<>!?").length,0);
 assert.equal(query("").length,0);
 assert.ok(query("data stage 2").slice(0,2).every(x=>x.href.startsWith("#/path/data/learn?checkpoint=1-")));
 assert.equal(query("stage 2").length,14);
 assert.equal(query("stage 0").length,0);
 assert.ok(query("stage 2").every(x=>x.href.includes("checkpoint=1-")));
 assert.equal(query("review brief").filter(x=>x.kind==="Review brief").length,7);
 assert.ok(query("webkit").length===0);
 assert.ok(query("postgresql").some(x=>x.href==="#/path/backend/overview"));
 assert.equal(query("Review a service role")[0].href,"#/path/security/lab");
});
function dom(native=true){
 class Emitter {
  constructor(){this.handlers=new Map();}
  addEventListener(type,fn){if(!this.handlers.has(type))this.handlers.set(type,[]);this.handlers.get(type).push(fn);}
  signal(type,target=this,init={}){
   const evt={defaultPrevented:false,target,preventDefault(){this.defaultPrevented=true;},...init};
   for(const fn of this.handlers.get(type)||[])fn(evt);
   return evt;
  }
 }
 class El extends Emitter{
  constructor(tag){
   super();this.tag=tag;this.attrs=new Map();this.children=[];this.parentElement=null;this.hidden=false;this.value="";this.textContent="";
   if(tag==="dialog"&&native){
    this.showModal=()=>this.setAttribute("open","");
    this.close=()=>this.removeAttribute("open");
   }
  }
  get id(){return this.getAttribute("id");}
  get isConnected(){return this===doc.body||!!this.parentElement?.isConnected;}
  setAttribute(k,v){this.attrs.set(k,String(v));}
  removeAttribute(k){this.attrs.delete(k);}
  getAttribute(k){return this.attrs.get(k)??null;}
  hasAttribute(k){return this.attrs.has(k);}
  append(...nodes){this.children.push(...nodes);for(const n of nodes)n.parentElement=this;}
  replaceChildren(...nodes){for(const n of this.children)n.parentElement=null;this.children=[];this.append(...nodes);}
  focus(){doc.activeElement=this;}
  matches(q){if(q.startsWith("[")){const k=q.slice(1,-1);return k==="hidden"?this.hidden:this.hasAttribute(k);}return q.startsWith("#")?this.id===q.slice(1):this.tag===q;}
  closest(q){return this.matches(q)?this:(this.parentElement?.closest(q)||null);}
  querySelector(q){for(const n of this.children){if(n.matches(q))return n;const child=n.querySelector(q);if(child)return child;}return null;}
 }
 const doc=new Emitter();
 doc.body=new El("body");
 doc.createElement=tag=>new El(tag);
 doc.querySelector=q=>doc.body.querySelector(q);
 doc.getElementById=id=>doc.querySelector("#"+id);
 const app=new El("div"), main=new El("main"), start=new El("button"), work=new El("textarea");
 main.setAttribute("id","main");start.setAttribute("data-find-open","");
 app.append(start,main);main.append(work);doc.body.append(app);
 const host=new Emitter();
 host.document=doc;
 return {host,doc,app,main,start,work,El};
}
test("keyboard/select/close use native dialog, restore the origin, and never route on zero results",()=>{
 const {host,doc,start,work,main,El}=dom(), w=runtime(host), routed=[];
 const ctrl=w.FieldFind.mount({tracks:w.TRACKS,navigate:x=>routed.push(x)});
 assert.equal(w.FieldFind.mount({tracks:w.TRACKS,navigate:()=>{throw Error("Mounted twice");}}),ctrl);
 const dlg=doc.getElementById("field-find-dialog"), input=doc.getElementById("field-find-input"), count=doc.getElementById("field-find-count");
 const reset=doc.querySelector("[data-find-reset]"), dismiss=doc.querySelector("[data-find-dismiss]"), form=doc.querySelector("form");
 assert.equal(dlg.getAttribute("aria-labelledby"),"field-find-title");
 assert.equal(doc.querySelector("label").getAttribute("for"),"field-find-input");
 work.focus();
 assert.equal(doc.signal("keydown",work,{key:"k"}).defaultPrevented,false);
 assert.equal(doc.signal("keydown",work,{key:"k",ctrlKey:true,isComposing:true}).defaultPrevented,false);
 assert.equal(dlg.hidden,true);
 assert.equal(doc.signal("keydown",work,{key:"K",metaKey:true}).defaultPrevented,true);
 assert.equal(dlg.hasAttribute("open"),true);
 assert.equal(doc.activeElement,input);
 assert.equal(count.textContent,"Start here");
 assert.equal(doc.querySelector("[data-find-result]").getAttribute("href"),"#/session");
 input.value="zxyqlm";
 input.signal("input");
 assert.equal(count.textContent,"0 results");
 assert.equal(doc.querySelector("[data-find-result]"),null);
 form.signal("submit");
 assert.deepEqual(routed,[]);
 reset.signal("click");
 assert.equal(count.textContent,"Start here");
 assert.equal(doc.activeElement,input);
 input.signal("compositionstart");
 assert.equal(dlg.signal("cancel").defaultPrevented,true);
 assert.equal(dlg.hidden,false);
 input.signal("compositionend");
 assert.equal(dlg.signal("cancel").defaultPrevented,true); // native Escape dispatches cancel
 assert.equal(dlg.hidden,true);
 assert.equal(doc.activeElement,work);
 assert.equal(doc.signal("click",start,{button:0}).defaultPrevented,true);
 assert.equal(doc.activeElement,input);
 input.value="MAP A BROWSER REQUEST";
 input.signal("input");
 const a=doc.querySelector("[data-find-result]");
 assert.equal(a.getAttribute("href"),"#/path/backend/learn?checkpoint=0-0");
 assert.equal(dlg.signal("click",a,{ctrlKey:true,button:0}).defaultPrevented,false);
 assert.equal(dlg.hidden,false);
 assert.equal(dlg.signal("click",a,{button:0}).defaultPrevented,true);
 assert.deepEqual(routed,["#/path/backend/learn?checkpoint=0-0"]);
 assert.equal(dlg.hidden,true);
 assert.equal(input.value,"");
 doc.signal("click",start);
 input.value="session desk";input.signal("input");
 assert.equal(form.signal("submit").defaultPrevented,true);
 assert.deepEqual(routed,["#/path/backend/learn?checkpoint=0-0","#/session"]);
 main.focus();
 doc.signal("keydown",main,{key:"k",ctrlKey:true});
 host.signal("hashchange");
 assert.equal(dlg.hidden,true);
 const detached=new El("button");
 detached.setAttribute("data-find-open","");
 doc.signal("click",detached);
 dismiss.signal("click");
 assert.equal(doc.activeElement,start);
});
test("fallback overlays preserve unrelated hidden state, trap Tab, and restore focus on Escape",()=>{
 const {host,doc,app,start}=dom(false), w=runtime(host);
 w.FieldFind.mount({tracks:w.TRACKS,navigate:()=>{}});
 app.setAttribute("aria-hidden","false");
 app.setAttribute("inert","");
 doc.signal("click",start);
 const dlg=doc.getElementById("field-find-dialog");
 assert.equal(dlg.getAttribute("aria-modal"),"true");
 assert.equal(dlg.hasAttribute("data-find-fallback"),true);
 assert.equal(app.getAttribute("aria-hidden"),"true");
 const input=doc.getElementById("field-find-input"), first=doc.querySelector("[data-find-result]"), dismiss=doc.querySelector("[data-find-dismiss]");
 assert.equal(doc.activeElement,input);
 assert.equal(doc.signal("keydown",input,{key:"Tab"}).defaultPrevented,true);
 assert.equal(doc.activeElement,first);
 doc.signal("keydown",first,{key:"Tab",shiftKey:true});
 assert.equal(doc.activeElement,input);
 doc.signal("keydown",input,{key:"Tab",shiftKey:true});
 assert.equal(doc.activeElement,dismiss);
 assert.equal(doc.signal("keydown",dismiss,{key:"Escape"}).defaultPrevented,true);
 assert.equal(dlg.hidden,true);
 assert.equal(app.hasAttribute("inert"),true);
 assert.equal(app.getAttribute("aria-hidden"),"false");
 assert.equal(doc.activeElement,start);
});
