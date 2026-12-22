/* V3 navigation and reduced-motion behavior; explicit DOM stubs, not a screen reader/browser. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');

function fixture(hash) {
 const items=new Map(), events=new Map();
 const toggle={id:'field-menu-toggle', attrs:{'aria-expanded':'false'}, setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return this.attrs[k];},focus(){document.activeElement=this;}};
 const panel={hidden:true,contains(el){return el===items.get('entry');}};
 const document={activeElement:null,getElementById:id=>items.get(id),addEventListener:(name,f)=>events.set(name,f),querySelector:()=>items.get('primary')};
 items.set('field-menu-toggle',toggle);items.set('field-menu',panel);
 items.set('entry',{closest:s=>s==='#field-menu a'||s==='#field-menu'});
 items.set('primary',{focus(){document.activeElement=this;}});
 let breakpoint;
 const ctx=vm.createContext({window:{},document,location:{hash},matchMedia:()=>({addEventListener(k,f){breakpoint=f;}})});
 vm.runInContext(read('navigation.js'),ctx,{filename:'navigation.js'});
 return {nav:ctx.window.FieldNav,items,toggle,panel,events,document,resize:matches=>breakpoint({matches})};
}
const f=fixture('#/path/backend/learn');
const header=f.nav.header('atlas',{name:'Product & Backend Engineering'});
assert.match(header,/<a class="skip" href="#main">Skip to content<\/a>/);
assert.match(header,/id="field-menu-toggle" aria-expanded="false" aria-controls="field-menu"/);
assert.match(header,/<nav id="field-menu"[^>]* hidden>/);
assert.match(header,/href="#\/atlas" aria-current="location"/);
assert.match(header,/Product &amp; Backend Engineering/);
assert.match(f.nav.footer('Device only'),/id="storage-status-link"/);
console.log('PASS: navigation semantics, path context, skip link, and shared storage link');

f.nav.afterRender();
const click=f.events.get('click'), keydown=f.events.get('keydown');
const menuControl={closest:s=>s==='#field-menu-toggle'};
click({target:menuControl});
assert.equal(f.toggle.getAttribute('aria-expanded'),'true');assert.equal(f.panel.hidden,false);
let cancelled=false;
keydown({key:'Escape',target:f.items.get('entry'),preventDefault(){cancelled=true;}});
assert(cancelled);assert.equal(f.toggle.getAttribute('aria-expanded'),'false');
assert.equal(f.panel.hidden,true);assert.equal(f.document.activeElement,f.toggle);
click({target:menuControl});click({target:{closest:()=>null}});
assert.equal(f.panel.hidden,true);
click({target:menuControl});f.document.activeElement=f.items.get('entry');f.resize(true);
assert.equal(f.panel.hidden,true);assert.equal(f.document.activeElement,f.items.get('primary'));
console.log('PASS: menu disclosure, Escape/focus return, outside click and resize-to-desktop semantics');

function motion(reduced){
 const entries=[],head={classList:{add:s=>entries.push(s)}};
 const w={location:{hash:'#/'},matchMedia:q=>({matches:reduced&&q==='(prefers-reduced-motion: reduce)'})};
 const cx=vm.createContext({window:w});vm.runInContext(read('interactions.js'),cx,{filename:'interactions.js'});
 const root={querySelector:s=>s.includes('section-head')?head:null};
 w.FieldMotion.afterRender(root);
 w.location.hash='#/atlas';w.FieldMotion.afterRender(root);
 return entries;
}
assert.deepEqual(motion(false),['field-route-arrival']);
assert.deepEqual(motion(true),[]);
assert.match(read('interactions.css'),/prefers-reduced-motion\s*:\s*reduce/);
console.log('PASS: route motion respects reduced-motion preference at JS and CSS layers');
