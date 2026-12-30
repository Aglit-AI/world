// Popular arrivals share the same z14 cell across all three providers.
// A pack is immutable and contains only public data, never player coordinates.
import {packs,cells} from './popularGeographyIndex.js';
// Regional lookup starts
import {terrainLayers} from '../worlds/earth/geography/terrainLayers.js';
async function lookup(id,kind){
  let table=terrainLayers;
  if(kind==='cells'){
    if(!table.extra[id])return;
    table=(await import('./streetNeighbors.js')).streetNeighbors;
  }
  const row=table[kind][id];
  if(!Array.isArray(row))return row;
  return [table.packs[row[0]],...row.slice(1)];
}
// Regional lookup ends
const recent=new Map();
async function openPack(hash,priority){
  const url=new URL('../../assets/geography/'+hash+'.bin',import.meta.url);
  const res=await fetch(url,{priority,credentials:'omit',signal:AbortSignal.timeout(6000)});
  if(!res.ok)throw Error('Missing geography');
  const bytes=await res.arrayBuffer();
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(actual!==hash)throw Error('Incomplete geography');
  return bytes;
}
// In-flight requests are shared until completion, even on a dense arrival
// where the first eight packs can be evicted before their downloads finish.
const pendingPacks=new Map();
function shared(hash,priority='auto'){
  if(pendingPacks.has(hash))return pendingPacks.get(hash);
  if(recent.has(hash)){
    const bytes=recent.get(hash);
    recent.delete(hash);
    recent.set(hash,bytes);
    return bytes;
  }
  const task=openPack(hash,priority).then(bytes=>{
    recent.set(hash,bytes);
    if(recent.size>8)recent.delete(recent.keys().next().value);
    return bytes;
  }).finally(()=>pendingPacks.delete(hash));
  pendingPacks.set(hash,task);
  return task;
}
// Start the landing first. Give it a short head start on slow links.
// A stalled download must not block the surrounding world indefinitely.
let focus,headStart;
export function prioritizeArrival(x,y){
  const id=((x%16384+16384)%16384)+16384*y;
  if(id===focus&&headStart)return;
  focus=id;headStart=undefined;
  const row=cells[id];
  if(!row||recent.has(packs[row[0]]))return;
  let release;
  const hold=headStart=new Promise(resolve=>{release=resolve});
  function finish(){
    clearTimeout(timer);
    if(headStart===hold)headStart=undefined;
    release();
  }
  const timer=setTimeout(finish,850);
  shared(packs[row[0]],'high').then(finish,finish);
}
// Null records a known gap in a national survey. Undefined permits a retry.
export async function terrainLayer(x,y,kind,signal){
  const id=x+16384*y;
  try{
    if(id!==focus&&headStart)await headStart;
    if(signal.aborted)return;
    const row=await lookup(id,kind);
    if(!row||signal.aborted)return row===null?null:undefined;
    const [hash,start,size]=typeof row==='string'?[row,0,0]:row;
    const bytes=await shared(hash,id===focus?'high':'low');
    if(signal.aborted)return;
    if(!size)return bytes;
    if(start+size<=bytes.byteLength)return bytes.slice(start,start+size);
  }catch{} // The ordinary provider is still available for an unavailable file.
}
// A zero-length decoded vector tile is valid. A missing record permits fallback.
export async function popularTile(x,y,layer,signal){
  const id=((x%16384+16384)%16384)+16384*y;
  if(signal?.aborted)return;
  try{
    if(id!==focus&&headStart)await headStart;
    if(signal?.aborted)return;
    let row=cells[id],hash;
    if(row)hash=packs[row[0]];
    else{
      if(layer===2)return;
      row=await lookup(id,'cells');
      if(!row||signal?.aborted)return;
      hash=row[0];
    }
    const [,start,...sizes]=row;
    if(!sizes[layer])return;
    const bytes=await shared(hash,id===focus?'high':'low');
    if(signal?.aborted)return;
    const offset=sizes.slice(0,layer).reduce((a,b)=>a+b,start);
    const data=bytes.slice(offset,offset+sizes[layer]);
    if(data.byteLength!==sizes[layer])return;
    if(layer===2)return data;
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).arrayBuffer();
  }catch{}
}

// Charts are opened separately. Keep the depth index off the startup path.
export async function depthTile(key,signal){
  if(signal?.aborted)return;
  try{
    const {depthIndex}=await import('./depthIndex.js');
    const row=depthIndex.depth[key];
    if(!row||signal?.aborted)return;
    const [pack,start,length]=row;
    const bytes=await shared(depthIndex.packs[pack]);
    if(!signal?.aborted&&start+length<=bytes.byteLength)return bytes.slice(start,start+length);
  }catch{} // Allow the original depth source if an asset is unavailable.
}
