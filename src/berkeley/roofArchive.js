// Derived roof paint only. No imagery, plans or polygon coordinates in
// the packs. Resolve the source key with tools/building-sources.mjs.
import {requestFacades,matchFacades} from './bmat.js';
import {roofTiles} from './roofTiles.js';
import {acceptsRoofPhoto} from '../worlds/earth/architecture/roofs/roofPatch.js';
// On-disk codes are stable. Append sources and never renumber them.
// RPF1 contains USGS only. RPF2 stores a source byte after the count.
export const providers=Object.freeze(['USGS','IGN','GSI','pdok','pnoa','swissimage']);
const recorded=new WeakMap();
const cache=new Map();

// Compare every vertex, ring break and hole in original vector tile order.
// Separate integer accumulators keep lookup synchronous during streaming.
export function roofKey(rim,x0,z0,scale,tolerance){
  let a=2166136261,b=5381;
  function feed(n){
    a=Math.imul(a^n,16777619);
    b=(Math.imul(b,33)^n)>>>0;
  }
  for(const ring of rim){
    feed(65536+ring.length);
    for(const [x,z] of ring){
      const u=(x-x0)*scale,v=(z-z0)*scale,i=Math.round(u),j=Math.round(v);
      if(!(i>=0&&i<4096&&j>=0&&j<4096&&Math.abs(u-i)<=tolerance&&Math.abs(v-j)<=tolerance))return;
      feed(i);feed(j);
    }
  }
  return a+':'+b;
}

const hex=n=>n.toString(16).padStart(2,'0');
export function readPaint(bytes,i,j){
  const data=new DataView(bytes);
  if(data.byteLength<12)throw Error('Short roof pack');
  const version=data.getUint32(0);
  const header=version===0x52504631?12:version===0x52504632?13:0;
  if(!header||data.getUint16(4)!==i||data.getUint16(6)!==j||
    data.byteLength!==header+23*data.getUint32(8))throw Error('Invalid roof pack');
  const provider=providers[header===12?0:data.getUint8(12)];
  if(!provider)throw Error('Unknown roof source');
  const tones=new Map();
  for(let p=header;p<data.byteLength;p+=23){
    const key=data.getInt32(p)+':'+data.getUint32(p+4);
    const rgb=data.getUint32(p+8)>>>8,samples=data.getUint16(p+11);
    if(tones.has(key)||samples<9)throw Error('Inconsistent roof pack');
    let id='';
    for(let k=p+13;k<p+23;k++)id+=hex(data.getUint8(k));
    tones.set(key,{provider,tile:'#'+rgb.toString(16).padStart(6,'0'),samples,id:i+'-'+j+'/'+id});
  }
  return tones;
}

async function load(i,j){
  const url=new URL('./roofColors/'+i+'-'+j+'.bin',import.meta.url);
  const res=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(3500)});
  if(!res.ok)throw Error('Missing roof pack');
  return readPaint(await res.arrayBuffer(),i,j);
}
// Share the street tile's existing bounded paint wait. Start both in
// parallel. A slow or missing facade pack cannot stall a roof survey.
export function requestPaint(i,j){
  const walls=requestFacades(i,j),roof=requestRoof(i,j);
  if(!walls)return roof;
  if(!roof)return walls.then(facades=>facades&&{facades});
  const pair={};
  walls.then(value=>{pair.facades=value});
  return roof.then(value=>{
    pair.tones=value;
    return value||pair.facades?pair:walls.then(facades=>facades&&{facades});
  });
}
function requestRoof(i,j){
  const key=i*16384+j;
  if(!roofTiles.has(key))return;
  let task=cache.get(key);
  if(task)cache.delete(key);
  else task=load(i,j).catch(()=>{
    if(cache.get(key)===task)cache.delete(key);
  });
  cache.set(key,task);
  if(cache.size>8)cache.delete(cache.keys().next().value);
  return task;
}

function eligible(h){
  return acceptsRoofPhoto(h)&&!h.lift&&!h.previewPart&&!h.mappedCanopy&&!h.mappedPost&&
    !h.styleInfo&&!h.houseDistrict&&!h.tiered&&!h.stepped&&!h.draw&&!h.entryId&&
    !h.nearTile&&!h.roofWarm&&!h.roofHeight&&!h.roofMaterial;
}
export async function attachPaint(cells,tones,x0,z0,span,coords,yieldIfNeeded){
  if(tones?.facades)matchFacades(cells,tones.facades,x0,z0,span);
  if(tones?.facades||tones?.tones)tones=tones.tones;
  if(!tones)return;
  let work=0;
  for(const part of cells.values())for(const h of part.houses){
    if(yieldIfNeeded&&++work%128===0){
      const wait=yieldIfNeeded();
      if(wait)await wait;
    }
    if(!eligible(h))continue;
    const match=tones.get(roofKey(h.rim,x0,z0,4096/span,.001));
    if(!match)continue;
    recorded.set(h.rim,{tile:match.tile,roofEvidence:{coverageTier:2,provider:match.provider,
      sourceIds:[match.id],location:coords(h.x,h.z),samples:match.samples,
      scope:'roof colour',trainingEligible:false}});
  }
}
export function savedPaint(h){
  const paint=recorded.get(h.rim);
  if(paint&&eligible(h))return paint;
}

