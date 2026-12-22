/* Verify the shipped design assets and actual reading-room navigation, without remote requests. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const f=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const styles=f('design-system.css'),fonts=Array.from(styles.matchAll(/data:font\/woff;base64,([A-Za-z0-9+/=]+)/g),m=>Buffer.from(m[1],'base64'));
assert.equal(fonts.length,4);for(const data of fonts)assert.equal(data.subarray(0,4).toString(),'wOFF');
assert(styles.includes('OFL')||styles.includes('SIL OPEN FONT LICENSE'));assert(!styles.includes('fonts.googleapis.com'));
const w={},region={innerHTML:'',querySelectorAll:()=>[]};const cx=vm.createContext({window:w,document:{getElementById:()=>region},URL});for(const s of ['data.js','learning.js','visuals.js','course.js'])vm.runInContext(f(s),cx);
const ids=w.TRACKS.map(t=>t.id),icons=new Set(ids.map(id=>w.FieldVisuals.icon(id,24)));assert.equal(icons.size,7);assert(Array.from(icons).every(x=>x.includes('<svg')&&x.includes('aria-hidden="true"')));
const book=()=>({favoriteResources:{},notes:{},checks:{},proofs:{}});const ctx={tracks:w.TRACKS,book,esc:String,ext:(u,v)=>v,path:t=>'#/path/'+t.id+'/learn',section:()=>'',action:()=>'',
 notice:()=>{},render:()=>{}};
const html=w.FieldLearning.library(ctx);assert.equal((html.match(/data-reading-record=/g)||[]).length,9);assert(html.includes('49 readings found'));
w.FieldLearning.onClick({target:{closest:()=>({dataset:{readingMore:'1'}})}},ctx);assert.equal((region.innerHTML.match(/data-reading-record=/g)||[]).length,18);
const learn=w.FieldLearning.course(w.TRACKS[0],book(),ctx);assert(learn.includes('aria-label="Jump to a curriculum stage"'));assert(learn.includes('?checkpoint=2-0'));assert.equal((learn.match(/data-form="proof"/g)||[]).length,6);
const board=f('offline/designer-review.html');assert(board.includes('sandbox="allow-scripts allow-forms"')&&board.includes("form-action 'none'")&&board.includes("connect-src 'none'"));assert(!board.includes('allow-same-origin'));const b=board.match(/id="payload">([A-Za-z0-9+/=]+)<\/script>/);assert(b);assert.equal(Buffer.from(b[1],'base64').toString(),f('offline/index.html'));
console.log('PASS 3 design integrity groups: 4 local WOFFs and 7 original glyphs, real reading pagination and syllabus deep links, isolated designer board embeds the exact offline release.');

