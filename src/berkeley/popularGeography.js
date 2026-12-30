// Popular arrivals share the same z14 cell across all three providers.
// A pack is immutable and contains only public data, never player coordinates.
import {packs,cells} from './popularGeographyIndex.js';
import {terrainLayers} from './terrainLayers.js';
const recent=new Map();
async function openPack(hash){
  const url=new URL('../../assets/geography/'+hash+'.bin',import.meta.url);
  const res=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(6000)});
  if(!res.ok)throw Error('Missing geography');
  const bytes=await res.arrayBuffer();
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if(actual!==hash)throw Error('Incomplete geography');
  return bytes;
}
function shared(hash){
  let task=recent.get(hash);
  if(task)recent.delete(hash);
  else task=openPack(hash).catch(error=>{
    if(recent.get(hash)===task)recent.delete(hash);
    throw error;
  });
  recent.set(hash,task);
  if(recent.size>8)recent.delete(recent.keys().next().value);
  return task;
}
// Null records a known gap in a national survey. Undefined permits a retry.
export async function terrainLayer(x,y,kind,signal){
  const row=terrainLayers[kind][x+16384*y];
  if(!row||signal.aborted)return row===null?null:undefined;
  try{
    const [hash,start,size]=typeof row==='string'?[row,0,0]:[terrainLayers.packs[row[0]],row[1],row[2]];
    const bytes=await shared(hash);
    if(signal.aborted)return;
    if(!size)return bytes;
    if(start+size<=bytes.byteLength)return bytes.slice(start,start+size);
  }catch{} // The provider remains available if the pack is missing.
}
// Missing data returns undefined. An empty vector tile is a valid answer.
// Never let a cancelled preview abort the same pack for another arrival.
export async function popularTile(x,y,layer,signal){
  const row=cells[((x%16384+16384)%16384)+16384*y];
  if(!row||signal?.aborted)return;
  const [pack,start,...sizes]=row;
  if(!sizes[layer])return;
  try{
    const bytes=await shared(packs[pack]);
    if(signal?.aborted)return;
    const offset=sizes.slice(0,layer).reduce((a,b)=>a+b,start);
    const data=bytes.slice(offset,offset+sizes[layer]);
    if(data.byteLength!==sizes[layer])return;
    if(layer===2)return data;
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).arrayBuffer();
  }catch{} // Use the ordinary provider path if this release isn't available.
}
