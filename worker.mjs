const HTML = /*__FIELDWORK_HTML__*/null;
const LIMIT = 512 * 1024;
const cache = {'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const json = (data, status=200) => new Response(JSON.stringify(data), {status,headers:{...cache,'content-type':'application/json; charset=utf-8'}});
const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
function stateOK(v) { try { globalThis.FieldState.validate(v); return true; } catch { return false; } }
async function decode(req) {
  const size = req.headers.get('content-length');
  if(size!==null && (!/^\d+$/.test(size) || Number(size)>LIMIT)) return {status:413};
  if(req.headers.get('content-type')?.split(';')[0]?.trim()!=='application/json') return {status:415};
  if(!req.body) return {status:400};
  const reader=req.body.getReader(), decoder=new TextDecoder('utf-8',{fatal:true});
  let buf='', length=0;
  try{
    while(true){const {value,done}=await reader.read();if(done)break;
      length+=value.byteLength;if(length>LIMIT){await reader.cancel();return {status:413};}
      buf+=decoder.decode(value,{stream:true});
    }
    return {value:JSON.parse(buf+decoder.decode())};
  }catch{return {status:400};}
}
async function accountKey(id){
  const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fieldwork-learner-v2\0'+id));
  return Array.from(new Uint8Array(raw),b=>b.toString(16).padStart(2,'0')).join('');
}
async function stateAPI(req,env,url) {
  if(!['GET','PUT','DELETE'].includes(req.method))return new Response(null,{status:405,headers:{...cache,allow:'GET, PUT, DELETE'}});
  const id=req.headers.get('oai-authenticated-user-id');
  if(!id || id.length>512 || /[\u0000-\u001f,]/.test(id))return json({error:'sign_in_required'},401);
  if(req.method!=='GET') {
    const origin=req.headers.get('origin');
    const mode=req.headers.get('sec-fetch-site');
    if(origin!==url.origin || (mode&&mode!=='same-origin'))return json({error:'origin_not_allowed'},403);
  }
  if(!env?.DB) return json({error:'storage_unavailable'},503);
  const account=await accountKey(id);
  const read=()=>env.DB.prepare('SELECT revision, state FROM learner_state WHERE user_id = ?').bind(account).first();
  try {
    if(req.method==='GET'){
      const row=await read();
      return json({account,revision:row?.revision||0,state:row?JSON.parse(row.state):null});
    }
    const parsed=await decode(req);
    if(parsed.status) return json({error:({413:'payload_too_large',415:'json_required'})[parsed.status]||'bad_json'},parsed.status);
    const v=parsed.value, erasing=req.method==='DELETE';
    if(!record(v)|| Object.keys(v).length!==(erasing?2:3) || typeof v.account!=='string'||!Number.isSafeInteger(v.revision)||v.revision<0||(!erasing&&!stateOK(v.state)))
      return json({error:'invalid_progress'},422);
    if(v.account!==account) return json({error:'account_changed'},403);
    const state=erasing?null:v.state;
    const raw=JSON.stringify(state);
    const result = v.revision===0
      ? await env.DB.prepare('INSERT INTO learner_state (user_id, revision, state) VALUES (?, 1, ?) ON CONFLICT(user_id) DO NOTHING').bind(account,raw).run()
      : await env.DB.prepare('UPDATE learner_state SET revision = revision + 1, state = ? WHERE user_id = ? AND revision = ?').bind(raw,account,v.revision).run();
    if(result.meta?.changes!==1) {
      const row=await read();
      return json({error:'revision_conflict',revision:row?.revision||0},409);
    }
    return json({account,revision:v.revision+1,state});
  } catch {
    return json({error:'storage_unavailable'},503);
  }
}
export default {
  async fetch(req,env) {
    const url=new URL(req.url);
    if(url.pathname==='/api/state') return stateAPI(req,env,url);
    if(url.pathname==='/' || url.pathname==='/index.html') {
      if(req.method!=='GET' && req.method!=='HEAD') return new Response(null,{status:405,headers:{...cache,allow:'GET, HEAD'}});
      if(HTML===null) return new Response('Build the embedded HTML first.',{status:503,headers:cache});
      return new Response(req.method==='HEAD'?null:HTML,{headers:{...cache,'content-type':'text/html; charset=utf-8','content-security-policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: 'self'; font-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'; object-src 'none'"}});
    }
    return new Response('Not found',{status:404,headers:cache});
  }
};
