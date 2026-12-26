import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Never log request metadata, raw bodies, arbitrary messages or unknown fields.
const reasons=new Set('Error TypeError RangeError ReferenceError SyntaxError SecurityError QuotaExceededError NetworkError AbortError OutOfMemory InvalidStateError WebGL Discarded UncleanExit Unknown'.split(' '));
const messages=new Set(['Cannot read property of undefined','Cannot read property of null',
  'Value is not a function','Value is not a constructor','Variable is not defined',
  'Maximum call stack exceeded','Memory allocation failed','Network request failed',
  'WebGL context unavailable','Invalid array length','Unexpected token','Game module failed to load']);
function valid(row,root){
  if(!row||typeof row!=='object'||Object.keys(row).length!==6||!Object.values(row).every(v=>typeof v==='string'))return false;
  const {kind,reason,where,phase,release,message}=row;
  if(!['exception','graphics_lost','play_interrupted'].includes(kind)||!reasons.has(reason)||
     !['boot','title','earth','dream','menu','background','graphics','loading'].includes(phase)||
     !/^[a-f0-9]{12}$/.test(release)||!(message===reason||messages.has(message)))return false;
  if(['runtime','renderer','promise','page','boot','world','npc','peer','welcome','network'].includes(where))return true;
  const file=/^([a-zA-Z0-9_/-]{1,54}\.js):[0-9]{1,6}$/.exec(where);
  return !!file&&existsSync(join(root,'src',file[1]));
}
export function diagnostics(origin,root){
  let until=0,budget=0;
  return async (req,res)=>{
    const finish=status=>{res.writeHead(status,{'Cache-Control':'no-store'});res.end()};
    if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return finish(403);
    if(Date.now()>=until){until=Date.now()+60000;budget=240}
    if(budget--<=0)return finish(429);
    try{
      let body='';
      for await(const part of req){
        if(body.length+part.length>384)return finish(413);
        body+=part.toString('utf8');
      }
      const row=JSON.parse(body);
      if(!valid(row,root))return finish(400);
      const {kind,reason,where,phase,release,message}=row;
      console.info('[world-diagnostic]',JSON.stringify({kind,reason,where,phase,release,message}));
      finish(204);
    }catch{if(!res.headersSent)finish(400)}
  };
}
