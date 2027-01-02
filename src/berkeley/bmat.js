// BMAT v2 (Yin), Overture Buildings, OpenStreetMap contributors. See BMAT.md.
// Appearance only. Match the original ring, not a clipped wall or a marker.
// A missing, ambiguous or stale sample never creates a new building.
import {facadePacks} from './bmatIndex.js';

const packs=new Map();
const observed=new WeakMap();
const shades=[
 null,['#a35e49','#ab7256','#8e5243','#b0805f'],
 ['#b6b3ac','#bdb5a7','#aaa69f','#b9b9b5'],
 ['#668897','#73909d','#577887','#7698a1'],
 ['#889598','#9ca6a9','#859194','#a0aaae'],
 ['#cec1ac','#c3b49d','#d6c8b0','#c9bca8'],
 ['#e9dfce','#eadfcb','#ded6c7','#eadcca'],
 ['#ab6750','#a15b46','#a86950','#ad715d'],
 ['#936747','#96654b','#8b614c','#ae8963']
];
const finishes=[0,6,7,5,7,3,5,6,8];
const shapes=['','flat','gabled','hipped','half-hipped','pyramidal','mansard','skillion'];

export function requestFacades(i,j){
  const hash=facadePacks[(i>>3)*2048+(j>>3)];
  if(!hash)return;
  let task=packs.get(hash);
  if(task)packs.delete(hash);
  else task=fetch(new URL('./bmat/'+hash+'.bin',import.meta.url),{
    credentials:'omit',signal:AbortSignal.timeout(5000)
  }).then(async r=>{
    if(!r.ok)throw Error('Facade tile unavailable');
    const data=new DataView(await r.arrayBuffer());
    if(data.byteLength<260||data.getUint32(0,true)!==260||
       data.getUint32(256,true)!==data.byteLength)throw Error('Invalid facade pack');
    return data;
  }).catch(()=>{if(packs.get(hash)===task)packs.delete(hash)});
  packs.set(hash,task);
  if(packs.size>6)packs.delete(packs.keys().next().value);
  return task.then(data=>data&&{data,slot:(i&7)*8+(j&7)});
}

// Tile coordinates use the same 4096-unit grid as the vector source.
// The area and centre must agree. Reject close runners-up and shared hits.
export function matchFacades(cells,{data,slot},x0,z0,span){
  const start=data.getUint32(slot*4,true),end=data.getUint32(slot*4+4,true);
  if(start<260||end>data.byteLength||start>=end||(end-start)%6||!(span>0))return;
  const scale=4096/span,bins=new Map(),found=new Map();
  for(let p=start;p<end;p+=6){
    const xy=data.getUint32(p,true);
    const x=(xy&4095)+.5,z=((xy>>>12)&4095)+.5;
    const key=(x>>5)*128+(z>>5);
    let bin=bins.get(key);
    if(!bin)bins.set(key,bin=[]);
    bin.push({x,z,area:2**((xy>>>24)/15),code:data.getUint8(p+4),levels:data.getUint8(p+5)});
  }
  for(const part of cells.values())for(const h of part.houses){
    if(!h.rim?.[0]||h.size<6||h.lift||h.part||h.previewPart||h.structureKind||h.mappedPost||h.mappedCanopy)continue;
    let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
    for(const [x,z] of h.rim[0]){
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);
    }
    const u=((l+r)*.5-x0)*scale,v=((t+b)*.5-z0)*scale;
    if(!(u>=0&&u<4096&&v>=0&&v<4096))continue;
    const radius=Math.min(3,Math.max(.85,Math.sqrt(h.size)*.07));
    let first=Infinity,second=Infinity,hit;
    for(let i=Math.max(0,(u>>5)-1);i<=Math.min(127,(u>>5)+1);i++)
      for(let j=Math.max(0,(v>>5)-1);j<=Math.min(127,(v>>5)+1);j++){
        const bin=bins.get(i*128+j);
        if(!bin)continue;
        for(const entry of bin){
          const delta=Math.abs(entry.area-h.size)/h.size;
          if(delta>.19)continue;
          const dist=((entry.x-u)**2+(entry.z-v)**2)/(scale*radius)**2;
          if(dist>1)continue;
          const score=dist+delta*4;
          if(score<first){second=first;first=score;hit=entry}
          else second=Math.min(second,score);
        }
      }
    if(hit&&second-first>.22)found.set(hit,found.has(hit)?null:h);
  }
  for(const [hit,h] of found)if(h){
    const code=hit.code&15;
    if(code>=shades.length)continue;
    // Preserve any existing floor count. Only supply plausible mapped
    // counts to the visual row estimator, never to the height solver.
    if(!reserved(h)&&hit.levels>0&&!h.levels&&!h.estimate&&!h.unknown&&!h.authored&&!h.measured&&
       !h.reviewedShell&&!h.model&&!h.protected&&h.height/hit.levels>=2.5&&h.height/hit.levels<=5)
      h.estimate=hit.levels;
    observed.set(h.rim,{code,source:hit.code&128?'osm':'bmat',finish:finishes[code],
      levels:hit.levels,shape:shapes[(hit.code>>4)&7]});
  }
}

function reserved(h){return h.detailTier===0||h.detailTier===1||h.coverageTier===0||h.coverageTier===1}
export function facadeHint(h){
  if(reserved(h)||!h.rim||h.authored||h.model||h.draw||h.edited||h.measured||h.reviewedShell||
    h.campusArt||h.heritage||h.profile||h.styleInfo||h.protected||h.east||h.nyExterior||
    h.part||h.tiered||h.lift||h.kp||h.houseDistrict||h.entryId||h.surveyHeight||
    h.sfExterior||h.amsterdamExterior||h.parisExterior||h.plan||h.reconstruction||
    h.metadata?.['facade:material']||h.metadata?.['facade:colour'])return;
  return observed.get(h.rim);
}

export function facadeShade(h,seed){
  const hint=facadeHint(h);
  if(!hint?.code||h.colour||h.metadata?.['building:material']||h.metadata?.['building:colour'])return;
  return shades[hint.code][(seed>>>6)&3];
}

// Do not change b.height, geometry ownership, gameplay floors or collision.
export function facadeLook(h,look,seed){
  const hint=facadeHint(h);
  if(!hint||!look)return look;
  const coat=facadeShade(h,seed);
  const result=coat?{...look,coat}:look;
  if(h.shape||h.roofHeight||h.metadata?.roofShape||h.roofPhoto||h.roofEvidence||
     h.pitchedRoof||h.tile||h.height>25||h.height<4||h.size>800||h.rim.length!==1)return result;
  if(hint.shape==='flat')return {...result,mode:'flat'};
  if(hint.shape==='gabled')return {...result,mode:'simple'};
  if(hint.shape==='hipped')return {...result,mode:'simple',roofHint:'hip'};
  return result;
}
