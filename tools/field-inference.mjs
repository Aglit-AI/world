// Optional loopback preview. Only the private local model sees submitted shapes.
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {createHash} from 'node:crypto';
import {constants} from 'node:fs';
import {mkdir,open,realpath,rename,stat,unlink,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const model=new URL('./_local/fieldInfer.mjs',import.meta.url);
const script=fileURLToPath(model);
const inputLimit=96*1024,outputLimit=1024*1024;
const fields=new Set(['rim','height','rise','kind','levels','primary','wall','glass','top','evidence']);
const evidenceFields=new Set(['source','quality','model','levels','xyz']);
function evidence(e){
  return e&&typeof e==='object'&&Object.keys(e).every(k=>evidenceFields.has(k))&&
    ['Overture','OSM','OpenFreeMap'].includes(e.source)&&
    ['mesh','survey','tagged','mapped','estimated'].includes(e.quality)&&
    (e.model===undefined||e.model==='PLATEAU')&&
    (e.levels===undefined||(Number.isInteger(e.levels)&&e.levels>0&&e.levels<=150))&&
    (e.xyz===undefined||(Array.isArray(e.xyz)&&e.xyz.length<=16&&e.xyz.every(a=>
      Array.isArray(a)&&a.length===3&&a.every(n=>Number.isFinite(n)&&Math.abs(n)<=600))));
}
const colour=a=>Array.isArray(a)&&a.length===3&&a.every(v=>Number.isFinite(v)&&v>=0&&v<=255);
function geometry(row){
  if(!Array.isArray(row)||row.length!==3)return false;
  const [lat,lon,p]=row;
  if(!Number.isFinite(lat)||Math.abs(lat)>85||!Number.isFinite(lon)||Math.abs(lon)>180||
     !p||typeof p!=='object'||!Object.keys(p).every(k=>fields.has(k))||
     !Number.isFinite(p.height)||p.height<2||p.height>600||
     (p.rise!==undefined&&(!Number.isFinite(p.rise)||p.rise<2||p.rise>p.height))||
     (p.kind!==undefined&&(typeof p.kind!=='string'||!/^[a-zA-Z][a-zA-Z0-9_-]{0,31}$/.test(p.kind))))return false;
  if(p.evidence!==undefined){
    if(!evidence(p.evidence))return false;
    if(p.levels===undefined&&p.evidence.levels!==undefined)p.levels=p.evidence.levels;
    delete p.evidence;
  }
  if(p.levels!==undefined&&(!Number.isFinite(p.levels)||p.levels<0||p.levels>500))return false;
  if(p.primary!==undefined&&(!Number.isInteger(p.primary)||p.primary<0||p.primary>=p.rim?.[0]?.length))return false;
  if(![p.wall,p.glass,p.top].every(c=>c===undefined||colour(c)))return false;
  let points=0;
  return Array.isArray(p.rim)&&p.rim.length>0&&p.rim.length<=16&&p.rim.every(ring=>
    Array.isArray(ring)&&ring.length>=3&&(points+=ring.length)<=160&&ring.every(pair=>
      Array.isArray(pair)&&pair.length===2&&pair.every(n=>Number.isFinite(n)&&Math.abs(n)<=500)));
}

// Only the trusted, fixed local module runs here. No caller-supplied
// code, paths or options. The worker gets no server environment or browser data.
if(!isMainThread&&workerData?.fieldInference===true){
  globalThis.fetch=undefined;
  delete globalThis.WebSocket;
  const {infer}=await import(model.href);
  const text=JSON.stringify(await infer(workerData.rows));
  if(text.length<=outputLimit)parentPort.postMessage(text);
}
function run(rows,res){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{
      workerData:{fieldInference:true,rows},env:{},execArgv:[],
      resourceLimits:{maxOldGenerationSizeMb:128,maxYoungGenerationSizeMb:16}
    });
    let result;
    const stop=()=>{void worker.terminate()};
    const timer=setTimeout(stop,6000);
    res.once('close',stop);
    worker.once('message',text=>{result=text;stop()});
    worker.once('error',stop);
    worker.once('exit',()=>{
      clearTimeout(timer);
      res.off('close',stop);
      if(typeof result==='string')resolve(result);
      else reject(Error('Local fit unavailable'));
    });
  });
}

// Fixed-size direct-mapped cache: 512 slots of at most 32 KiB, plus
// temporary writes. A collision evicts only one building. Always check the
// full versioned key and validate cached rows just like fresh model output.
const directory=fileURLToPath(new URL('./_local/field-cache',import.meta.url));
const slotSize=32*1024;
// Keep the most recent fits even when adjacent buildings share a disk slot.
const recent=new Map();
function retain(key,text){
  if(text.length>slotSize)return;
  if(recent.size>=128)recent.delete(recent.keys().next().value);
  recent.set(key,text);
}
const slot=key=>directory+'/'+(parseInt(key.slice(0,4),16)%512)+'.json';
let busy=false,after=0;
async function storage(){
  try{
    await mkdir(directory,{mode:0o700,recursive:true});
    return await realpath(directory)===directory;
  }catch{return false}
}
async function lookup(key,prediction,disk){
  if(recent.has(key)||!disk)return recent.get(key);
  let file;
  try{
    file=await open(slot(key),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
    const info=await file.stat();
    if(!info.isFile()||info.size>slotSize)return;
    const data=Buffer.alloc(info.size);
    if((await file.read(data)).bytesRead!==info.size)return;
    const [stored,row]=JSON.parse(data.toString());
    if(stored===key&&(row===null||prediction(row))){
      const text=JSON.stringify(row);
      retain(key,text);
      return text;
    }
  }catch{/* Missing or invalid slots are recomputed. */}
  finally{await file?.close()}
}
async function remember(key,text){
  const body='["'+key+'",'+text+']';
  if(body.length>slotSize)return;
  const dest=slot(key),temp=dest+'.tmp';
  try{
    await writeFile(temp,body,{mode:0o600,flag:'wx'});
    try{await rename(temp,dest)}
    catch{await unlink(temp)}
  }catch{/* A read-only or busy cache must not prevent a fit. */}
}

// Ignore sub-centimetre projection noise and object property order. Keep the
// original winding and start vertex because predictions refer to edge indices.
function cacheKey(version,[lat,lon,p]){
  const rim=p.rim.map(ring=>ring.map(([x,z])=>[Math.round(x*100),Math.round(z*100)]));
  const shape=[Math.round(lat*1e7),Math.round(lon*1e7),rim,Math.round(p.height*100),
    p.rise,p.kind?.toLowerCase(),p.levels,p.primary,p.wall,p.glass,p.top];
  return createHash('sha256').update(version+JSON.stringify(shape)).digest('hex');
}

export async function fieldInference(req,res,prediction){
  const reply=(status,body='[]',source='fresh')=>{
    if(res.destroyed||res.writableEnded)return;
    if(status===200)res.setHeader('X-World-Inference',source);
    res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff',...(status===429||status===503?{'Retry-After':status===429?'1':'5'}:{})});
    res.end(body);
  };
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||'')||req.headers['content-encoding'])return reply(415);
  if(Number(req.headers['content-length'])>inputLimit)return reply(413);
  const timer=setTimeout(()=>req.destroy(),5000);
  let rows;
  try{
    const chunks=[];
    let size=0;
    for await(const chunk of req.iterator({destroyOnReturn:false})){
      if((size+=chunk.length)>inputLimit){req.resume();return reply(413)}
      chunks.push(chunk);
    }
    rows=JSON.parse(Buffer.concat(chunks,size).toString('utf8'));
    if(!Array.isArray(rows)||rows.length>32||!rows.every(geometry))return reply(400);
  }catch{return reply(400)}
  finally{clearTimeout(timer)}
  if(!rows.length)return reply(200);
  if(busy)return reply(429);
  busy=true;
  try{
    if(await realpath(script)!==script)throw Error();
    const info=await stat(script);
    if(!info.isFile())throw Error();
    const version='field-v2:'+info.size+':'+info.mtimeMs+':'+info.ctimeMs+':';
    const keys=rows.map(row=>cacheKey(version,row));
    const disk=await storage();
    const values=await Promise.all(keys.map(key=>lookup(key,prediction,disk)));
    const missing=rows.filter((_,i)=>!values[i]);
    if(missing.length){
      if(res.destroyed)return;
      if(Date.now()<after)return reply(429);
      const output=JSON.parse(await run(missing,res));
      after=Date.now()+300;
      if(!Array.isArray(output)||output.length>missing.length||!output.every(prediction))throw Error();
      // A model may omit unsupported shapes. Never assign its fit to another address.
      const fresh=rows.map((_,i)=>i).filter(i=>!values[i]);
      for(const row of output){
        const i=rows.findIndex(([lat,lon,p],j)=>!values[j]&&lat===row[0]&&lon===row[1]&&
          p.height===row[2].height&&JSON.stringify(p.rim)===JSON.stringify(row[2].rim));
        if(i<0)throw Error();
        values[i]=JSON.stringify(row);
      }
      // Only a successful model run can cache a skipped shape.
      for(const i of fresh)values[i]??='null';
      for(const i of fresh)retain(keys[i],values[i]);
      if(disk)await Promise.all(fresh.map(i=>remember(keys[i],values[i])));
    }
    const fits=[];
    for(const [i,text] of values.entries()){
      if(text==='null')continue;
      const [lat,lon,p]=rows[i];
      const payload=JSON.parse(text)[2];
      fits.push([lat,lon,{...payload,rim:p.rim,height:p.height}]);
    }
    const body=JSON.stringify(fits);
    const source=!missing.length?'cache':missing.length===rows.length?'fresh':'mixed';
    return body.length<=outputLimit?reply(200,body,source):reply(413);
  }catch{
    after=Date.now()+5000;
    return reply(503);
  }finally{busy=false}
}
