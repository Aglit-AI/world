import {sodaAxis} from '../sodaAxis.js';
import {campusArrival} from '../foyerVenues.js';
import {sodaRooms} from './sodaArrival.js';
// Curated fits are a small, explicit layer. A failed fit must leave the
// surveyed building intact. Preview swaps replace only visual children.
import * as T from 'three';
import plans from './campusPlans.js';
import {arcade} from './arcade.js';
import {architecture} from './latimer.js';
import {sculpt} from './pavilions.js';
// One live group per campus landmark. Keep the plan on its own group,
// and only weak references to mounted groups in the loopback preview.
const original={arcade,architecture,sculpt},latest={...original};
const local=Symbol('reviewed campus visual'),mounted=new Map();
function build(kind,render,plan,compact){
  const group=kind==='sculpt'?render(plan,compact):render(T,plan,compact);
  if(compact)group.traverse(o=>{if(o.isMesh)o.castShadow=false});
  return group;
}
function stage(kind,render,plan,compact,expected){
  // Never let renderer code mutate the active roof, entry or collision plan.
  const group=build(kind,render,structuredClone(plan),compact);
  if(!group?.isGroup||group.parent)throw Error('Expected a fresh landmark group');
  try{
    const bounds=new T.Box3().setFromObject(group);
    if(bounds.isEmpty()||!Number.isFinite(bounds.min.lengthSq()+bounds.max.lengthSq())||
       (expected&&(bounds.min.distanceTo(expected.min)>1||bounds.max.distanceTo(expected.max)>1)))
      throw Error('Landmark envelope changed');
    return group;
  }catch(error){retire(group);throw error}
}
function swapReviewed(kind,fn){
  if(!Object.hasOwn(original,kind)||typeof fn!=='function')return false;
  const swaps=[];
  try{
    for(const [name,ref] of mounted){
      const model=ref.deref();
      if(!model?.parent){mounted.delete(name);continue}
      const info=model[local];
      if(info.kind!==kind)continue;
      swaps.push([model,stage(kind,fn,info.plan,info.compact,info.bounds)]);
    }
  }catch(error){
    for(const [,next] of swaps)retire(next);
    console.warn('[preview] Keeping reviewed campus geometry',error);
    return false;
  }
  latest[kind]=fn;
  for(const [model,next] of swaps){
    // Preserve identity, pose, contacts and visibility. All renderers here
    // own fresh geometry and materials, including instanced trim and signs.
    const old=new T.Group();
    old.add(...model.children.slice());
    model.add(...next.children.slice());
    retire(old);
  }
  return true;
}
function preview(){
  const state=globalThis.worldPreview;
  if(!state||!['localhost','127.0.0.1','[::1]'].includes(location.hostname)||
     !document.getElementById('dev-version')||typeof WeakRef!=='function')return false;
  state.swapReviewed=swapReviewed;
  return true;
}
preview();
export const hasPlan=b=>Object.hasOwn(plans,b.name);
export function retire(root){
  if(root[local]&&mounted.get(root.name)?.deref()===root)mounted.delete(root.name);
  const freed=new Set();
  const drop=obj=>{if(obj?.dispose&&!freed.has(obj)){freed.add(obj);obj.dispose()}};
  root.removeFromParent();
  root.traverse(obj=>{
    if(obj.isInstancedMesh)drop(obj);
    drop(obj.geometry);
    for(const mat of [obj.material].flat()){drop(mat?.map);drop(mat)}
  });
}
// The west and east main entries are on separate street grades.
// https://odac.berkeley.edu/wayfinding/campus-buildings/soda-hall
// https://people.eecs.berkeley.edu/~sequin/soda/rules.html
// Both EECS drawings place the double doors beside the central stairs,
// about 3/8 of the length of the long walls from the south end.
// https://inst.eecs.berkeley.edu/~inst/3xxSoda/3xx-Soda-Renovation-Proposal.pdf
// https://people.eecs.berkeley.edu/~sequin/BUILDINGS/Soda%20Hall_4thFloor%20Renovation.pdf
function sodaEntrances(plan,ground){
  const {placement:p,cx,width,front}=plan;
  const [[c,s]]=p.rotation;
  const locate=(u,v)=>[(p.lon+122.257832)*87990+c*u+s*v,(37.87206-p.lat)*110995-s*u+c*v];
  const base=p.base-96;
  plan.entrances=[-1,1].map(dir=>{
    const u=cx+dir*width/2,v=sodaAxis(plan);
    const [x,z]=locate(u,v),grade=ground(...locate(u+dir*.5,v))-base;
    const level=dir<0?3:4;
    return {x,z,u,v,dir,grade,level,normal:Math.atan2(dir*c,-dir*s),length:2.25,
      id:'cal-soda-'+level,side:dir<0?'Etcheverry Plaza · L3':'Le Roy Avenue · L4',
      evidence:'EECS floor plan · estimated placement',approach:3.6,pitch:.12,primary:dir<0};
  });
  // The south gallery pergola spans a lower part of the sloping terrain.
  plan.postBases=[-1,1].map(dir=>ground(...locate(cx+dir*width/plan.bays*1.1,front+3.26))-base-.16);
}
export function placeReviewed(b,parent,ground,compact){
  if(!hasPlan(b)||b.campusArt||b.authored||b.styleInfo?.spec||b.steps||b.model||b.profile)return null;
  let model;
  try {
    const p=plans[b.name],{placement:pos}=p;
    const min=Math.min(...b.rim[0].map(([x,z])=>ground(x,z)));
    const depth=Math.max(1,pos.base-96-min+.7,p.skirt||0);
    const plan={...p,depth,skirt:depth};
    if(b.name==='Soda Hall')sodaEntrances(plan,ground);
    const arrival=(b.name==='Latimer Hall'||b.name==='Pimentel Hall')&&
      campusArrival(b,{lab:b.name},ground);
    if(arrival){
      const dx=arrival.x-(pos.lon+122.257832)*87990,dz=arrival.z-(37.87206-pos.lat)*110995;
      const [c,s]=pos.rotation[0],{nx,nz}=arrival.cut;
      plan.portal={x:dx*c-dz*s,z:dx*s+dz*c,y:arrival.y-pos.base+96,
        nx:nx*c-nz*s,nz:nx*s+nz*c};
    }
    const kind=p.kind==='arcade'?'arcade':p.kind==='oval'?'sculpt':'architecture';
    const dev=preview();
    if(dev&&!plan.portal&&!plan.entrances&&latest[kind]!==original[kind]){
      try{model=stage(kind,latest[kind],plan,compact)}
      catch(error){
        latest[kind]=original[kind];
        console.warn('[preview] Using original campus renderer',error);
      }
    }
    model??=build(kind,original[kind],plan,compact);
    if(dev&&!plan.portal&&!plan.entrances){
      model[local]={kind,plan,compact,bounds:new T.Box3().setFromObject(model)};
      mounted.set(b.name,new WeakRef(model));
    }
    model.position.set((pos.lon+122.257832)*87990,pos.base-96,(37.87206-pos.lat)*110995);
    model.rotation.y=Math.atan2(pos.rotation[0][1],pos.rotation[0][0]);
    model.name=b.name;model.userData.reviewed=true;
    parent.add(model);
    if(arrival)plan.arrivalDoor=arrival;
    if(plan.entrances){
      const lobby=sodaRooms.get(plan);
      if(lobby)sodaRooms.set(b,lobby);
      b.front=null;
      b.entry=plan.entrances[0];
      b.interiorDoors=b.publicEntrances=plan.entrances;
      b.doors.push(...plan.entrances);
    }
    if(location.hash==='#dev')console.info('[campus] Reviewed',b.name);
    return plan;
  }catch(error){
    if(model)retire(model);
    console.warn('Keeping survey for',b.name,error);
    return null;
  }
}
// Perimeter contacts use the original survey. Match the actual walkable
// platforms rather than the slopes of the photogrammetry under the steps.
export function floorOf(p,b,original){
  const {placement:pos}=p,base=pos.base-96,R=pos.rotation;
  return (x,z)=>{
    const u=(x-b.x)*R[0][0]+(z-b.z)*R[1][0],v=(x-b.x)*R[0][1]+(z-b.z)*R[1][1];
    if(p.kind==='arcade'){
      // The exterior polygon now excludes the actual landing. Do not
      // lower the adjacent jamb or its roof into a padded entrance.
      const [a,c,l,r,y]=p.penthouse;
      if(u>=a&&u<=c&&v>=l&&v<=r)return base+y+.1;
      if(v>p.front-p.arcadeDepth)return base+p.eave+.05;
      let h=p.levels[0][1];
      for(const [edge,y] of p.levels)if(v>=edge)h=y;
      return base+h+.015;
    }
    if(p.kind==='oval')return base+p.H;
    if(p.tierParts){
      const t=p.tierParts.find(([a,c,l,r])=>u>=a&&u<=c&&v>=l&&v<=r);
      return base+(t?t[4]:p.eave);
    }
    return original(x,z);
  };
}
