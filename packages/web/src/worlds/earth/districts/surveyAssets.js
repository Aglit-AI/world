import { readDistrict } from './districtCodec.js';
import { unpack } from '../../../characters/line/unpack.js';

// The public build fills this slot. Dev continues to use the live source files.
const packaged = null;
let district, details;
function visualData() {
  if (!details) {
    const bytes = Uint8Array.from(atob(packaged[1]), c=>c.charCodeAt(0));
    details = JSON.parse(new TextDecoder().decode(unpack(bytes,packaged[2])));
  }
  return details;
}
export function packagedFacades() {
  if (!packaged) return null;
  return visualData()[1].map(([x,z,wall,glass,top,finish,surfaceRGB,learned,openings])=>
    [x,z,{wall,glass,top,finish,surfaceRGB,learned,openings}]);
}
async function loadDistrict() {
  const r = await fetch(new URL(packaged[0],import.meta.url),{signal:AbortSignal.timeout(30000)});
  if (!r.ok) throw Error('District unavailable');
  return readDistrict(await r.json());
}

const cache=new Map();
const fetchData=async name=>{
  const r=await fetch(new URL(name,import.meta.url),{signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin')?r.arrayBuffer():r.json();
};
export function asset(name){
  if (packaged) {
    if (name==='places.json') return Promise.resolve().then(()=>visualData()[0]);
    if (name==='model.json'||name==='campus.json') {
      district ??= loadDistrict().catch(e=>{district=null;throw e});
      return district.then(pair=>pair[name==='model.json'?0:1]);
    }
  }
  if(!cache.has(name))cache.set(name,fetchData(name).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
}
export function preload(){return Promise.all([asset('model.json'),asset('places.json'),asset('campus.json')])}
