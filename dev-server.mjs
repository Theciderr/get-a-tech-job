/* Loopback-only demo of the generated Worker backed by local SQLite, not a public auth server.
   Usage: node dev-server.mjs [port] [local learner label]. Node 24+. No packages. */
import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const check=process.argv[2]==='--self-test';
const port=check?8080:Number(process.argv[2]||8080), learner=process.argv[3]||'demo';
if(!Number.isInteger(port)||port<1024||port>65535||!/^[a-z0-9_-]{1,24}$/i.test(learner))throw Error('Use a port 1024–65535 and a 1–24 character local demo learner label.');
const here=new URL('./',import.meta.url),cache=new URL('.dev-data/',here);
if(!check)mkdirSync(cache,{recursive:true});
const db=new DatabaseSync(check?':memory:':fileURLToPath(new URL('progress.sqlite',cache)));db.exec(readFileSync(new URL('drizzle/0000_learner_state.sql',here),'utf8'));
const DB={
 prepare(sql) {
  return {bind(...args) {
   return {
    first:async()=>db.prepare(sql).get(...args)||null,
    run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})
   };
  }};
 }
};
const code=readFileSync(new URL('dist/server/index.js',here),'utf8');const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
const origin='http://127.0.0.1:'+port;
if(check){
 const headers={'oai-authenticated-user-id':'local-smoke',origin,'content-type':'application/json'};
 const request=(method,payload)=>worker.fetch(new Request(origin+'/api/state',{method,headers,...(payload?{body:JSON.stringify(payload)}:{})}),{DB});
 const initial=await (await request('GET')).json();
 const stored=await request('PUT',{account:initial.account,revision:0,state:{version:1,last:'data',paths:{}}});
 const result=await (await request('GET')).json();
 if(stored.status!==200||result.state.last!=='data'||result.revision!==1)throw new Error('Local adapter save test failed');
 db.close();console.log('PASS local SQLite adapter: generated Worker saves and restores a synthetic learner.');process.exit(0);
}
const server=http.createServer(async(req,res)=>{
 try{
 if(req.headers.host!=='127.0.0.1:'+port){res.writeHead(400);return res.end('Use '+origin);}
 if(!req.url?.startsWith('/')||req.url.startsWith('//')){res.writeHead(400);return res.end();}
 const h=new Headers();for(const key of ['content-type','content-length','origin','sec-fetch-site'])if(typeof req.headers[key]==='string')h.set(key,req.headers[key]);
 h.set('oai-authenticated-user-id','synthetic-local-workspace:'+learner);
 const parts=[];let n=0; for await (const b of req){n+=b.length;if(n>512*1024){res.writeHead(413);return res.end();}parts.push(b);}
 const body=parts.length?Buffer.concat(parts):undefined;
 const r=await worker.fetch(new Request(origin+req.url,{method:req.method,headers:h,...(body&&req.method!=='GET'&&req.method!=='HEAD'?{body}: {})}),{DB});
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500);res.end('Local demo error.');}
});
server.listen(port,'127.0.0.1',()=>console.log('Fieldwork local demo: '+origin+' · synthetic learner '+learner+'. Data: .dev-data/progress.sqlite. Press Ctrl+C to stop.'));
process.on('SIGINT',()=>server.close(()=>{db.close();process.exit(0);}));

