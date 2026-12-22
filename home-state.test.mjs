import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const code=await readFile(new URL('./home-state.js',import.meta.url),'utf8');
const box=vm.createContext({window:{}});
vm.runInContext(code,box);
const ids=['backend','fde','ai','data','platform','security','embedded'];
const tracks=Object.freeze(ids.map(id=>Object.freeze({id})));
const use=(s,t=tracks)=>JSON.parse(JSON.stringify(box.window.FieldHomeState.resolve(t,s)));
const newUser={returning:false,reason:'no-activity',pathId:null};
const yes=(reason,pathId=null)=>({returning:true,reason,pathId});
const clean={version:1,last:'backend',paths:{}};
const mount=(id,book,extra={})=>({...clean,paths:{[id]:book},...extra});
const prefs=v=>({...clean,prefs:v});
const signals=[
 ['checkpoint',{checks:{'0-0':true}}],
 ['checkpoint',{proofs:{'0-0':'Wrote a meaningful result despite reopening'}}],
 ['portfolio-evidence',{evidence:[{title:'API result',note:'Benchmarked a fixture'}]}],
 ['project',{project:'0'}],
 ['project',{project:'custom',custom:'Track a simple deployment goal'}],
 ['application',{applications:[{company:'Example',role:'Engineer'}]}],
 ['interview',{interviews:{0:'Used a bounded timeout'} }],
 ['lesson-note',{notes:{'0-0':'Earlier lesson note'}}],
 ['session-history',{sessions:{active:null,history:[{checkpoint:'1-0',started:'2026-01-01T08:00:00.000Z',ended:'2026-01-01T08:30:00.000Z',budget:30,working:'Compared three traces',next:''}]}}],
 ['review-practice',{practice:{0:{attempts:1,last:'2026-01-01',due:'2026-01-02',level:0,outcome:'miss'}}}],
 ['rehearsal',{rehearsal:{observation:'Reviewed the data',decision:'',next:'',checks:[false,false,false]}}],
 ['rehearsal',{rehearsal:{observation:'',decision:'',next:'',checks:[false,true,false]}}],
 ['quiz',{quiz:0}],['quiz',{quiz:1}],['quiz',{quiz:2}],
 ['reading-bookmark',{favoriteResources:{0:true}}],
 ['role-fit',{fits:{0:true}}],
];
assert.deepEqual(use(undefined),newUser);
assert.deepEqual(use(null),newUser);
assert.deepEqual(use(clean),newUser);
assert.deepEqual(use({...clean,last:'embedded'}),newUser);
assert.deepEqual(use({...clean,paths:{backend:{},fde:{},ai:{},data:{},platform:{},security:{},embedded:{}}}),newUser);
for(const id of ids)for(const [reason,book] of signals)assert.deepEqual(use(mount(id,book)),yes(reason,id),reason+': '+id);
const rendered={checks:{'0-0':false},proofs:{'0-0':' '},fits:{0:false},quiz:null,project:'',custom:'',evidence:[],applications:[],interviews:{0:'\n'},notes:{'0-0':' '},favoriteResources:{0:false},sessions:{active:null,history:[]},rehearsal:{observation:'',decision:'',next:'',checks:[false,false,false]},practice:{}};
assert.deepEqual(use(mount('backend',rendered)),newUser);
assert.deepEqual(use(prefs({shortlist:[],bookmarks:[],compare:['ai'],interest:'',goal:' ',onboarded:true,studyMinutes:30})),newUser);
assert.deepEqual(use(mount('backend',{quiz:'0',project:'custom',custom:'  ',applications:[{company:'Example'}],practice:{0:{attempts:0,outcome:'miss'}},sessions:{active:{},history:[]},evidence:[{title:' ',note:' '}] })),newUser);
assert.deepEqual(use(prefs({goal:'Ship one test this week'})),yes('weekly-goal'));
assert.deepEqual(use(prefs({interest:'security'})),yes('saved-interest','security'));
assert.deepEqual(use(prefs({shortlist:['nope','platform']})),yes('path-bookmark','platform'));
assert.deepEqual(use(prefs({bookmarks:['fde']})),yes('path-bookmark','fde'));
assert.deepEqual(use(prefs({interest:'not-a-track',bookmarks:['other']})),newUser);
assert.deepEqual(use(mount('nope',{checks:{'0-0':true}})),newUser);
assert.deepEqual(use(clean,undefined),newUser);
assert.deepEqual(use(mount('ai',{quiz:0}),[]),newUser);
const plan={path:'platform',goal:'explore',minutes:15,days:2,planning:false};
assert.deepEqual(use({...clean,settings:{planner:plan}}),yes('study-plan','platform'));
assert.deepEqual(use({...clean,settings:{planner:{path:'platform',planning:false}}}),newUser);
const session={checkpoint:'0-0',started:'2026-01-01T08:00:00.000Z',budget:15,working:'',next:''};
const mixed=Object.freeze({...clean,last:'data',paths:Object.freeze({
 backend:Object.freeze({checks:Object.freeze({'0-0':true})}),
 data:Object.freeze({notes:Object.freeze({'0-1':'A prior note'})}),
 security:Object.freeze({sessions:Object.freeze({active:Object.freeze(session),history:Object.freeze([])})})
}),prefs:Object.freeze({interest:'backend',shortlist:Object.freeze(['ai'])}),settings:Object.freeze({planner:Object.freeze(plan)})});
const before=JSON.stringify(mixed);
assert.deepEqual(use(mixed),yes('active-session','security'));
assert.equal(JSON.stringify(mixed),before);
const noActive={...mixed,paths:{backend:mixed.paths.backend,data:mixed.paths.data}};
assert.deepEqual(use(noActive),yes('lesson-note','data'));
assert.deepEqual(use({...noActive,last:'embedded'}),yes('study-plan','platform'));
assert.deepEqual(use({...noActive,last:'embedded',settings:{}}),yes('checkpoint','backend'));
const inherited=Object.create({paths:{backend:{quiz:0}},prefs:{goal:'Ignore inherited data'}});
assert.deepEqual(use(inherited),newUser);
console.log('PASS: fresh and rendered-default states; '+signals.length+' meaningful legacy/current signals across all seven paths; valid paused plan; zero quiz; global goal no default link; mixed priority; inherited fields ignored; deeply frozen state unchanged.');
