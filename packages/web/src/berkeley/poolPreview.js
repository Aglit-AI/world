import * as T from 'three';
import {G} from '../core.js';
import {covers} from '../mechanics/climb/solids.js';
import {addBench} from '../worlds/earth/benches.js';
import {retire} from './reviewed/campus.js';

// Only loopback Dev takes this path. Stage sparse writes privately, keep
// palette slots stable and never let a new footprint erase another layer.
function groundLayer(surface,colors){
  const palette=colors.slice(),under=new Map();
  let slots;
  return (draw,group)=>{
    const marks=Object.create(null),tints=palette.slice();
    const result=draw(group,marks,tints);
    const bounds=new T.Box3().setFromObject(group);
    if(bounds.isEmpty()||!Number.isFinite(bounds.min.lengthSq()+bounds.max.lengthSq())||
       !Object.keys(marks).length||tints.length>256||slots!==undefined&&tints.length!==slots)
      throw Error('Invalid pool geometry or ground mask');
    for(const [key,value] of Object.entries(marks)){
      if(!Number.isInteger(+key)||!(key in surface)||!Number.isInteger(value)||value<palette.length||value>=tints.length||
         slots!==undefined&&!under.has(key)&&surface[key]>=palette.length)
        throw Error('Invalid pool surface');
    }
    return {result,commit(){
      slots=tints.length;
      for(const [key,value] of under)surface[key]=value;
      under.clear();
      for(let i=palette.length;i<slots;i++)colors[i]=tints[i];
      for(const [key,value] of Object.entries(marks)){
        under.set(key,surface[key]);
        surface[key]=value;
      }
    }};
  };
}

export function previewPool(preview,original,city,heightAt,surface,width,colors,invalidate){
  const stage=groundLayer(surface,colors);
  let current;
  function replace({draw,release,id}){
    const group=new T.Group();
    group.name='Memorial Pool';
    let layer;
    try{
      layer=stage((g,marks,tints)=>draw(g,heightAt,marks,width,tints),group);
      if(!(layer.result instanceof Path2D))throw Error('Missing grass mask');
    }catch(error){
      retire(group);
      throw error;
    }
    city.add(group);
    layer.commit();
    const old=current;
    current={group,path:layer.result,release};
    if(old){
      invalidate();
      retire(old.group);
      old.release?.();
      preview.lastPoolSwap={id,before:old.group.uuid,after:group.uuid,children:group.children.length};
    }
  }
  if(preview.pool){
    try{replace(preview.pool)}
    catch(error){preview.pool=null;preview.partFailed=true;console.warn('[preview] Using initial pool',error)}
  }
  if(!current)replace({draw:original});
  preview.swapPool=replace;
  return ()=>current.path;
}

// Seat registrations belong to the original page's bench registry. Replacing
// a group removes just its own seats. Removing the whole World also detaches
// the group, since Three does not send 'removed' events to descendants.
export function mountPoolSeats(preview,original,city,heightAt,offset,surface,width,colors,invalidate){
  if(!preview){
    original(city,heightAt,offset,surface,width,colors,addBench);
    return;
  }
  const root=city.parent,stage=groundLayer(surface,colors);
  let current;
  function attach({group,seats}){
    if(group.parent||!root.parent)return;
    city.add(group);
    for(const matrix of seats)addBench(group,matrix,offset);
  }
  function replace({draw,id}){
    const group=new T.Group();
    group.name='Memorial Pool seating';
    let layer,next;
    try{
      layer=stage((g,marks,tints)=>draw(g,heightAt,offset.clone(),marks,width,tints),group);
      const seats=layer.result,solids=group.userData.climb;
      if(!Array.isArray(seats)||!seats.length||seats.length>256||seats.length!==solids?.all?.length||
         seats.some(m=>!m?.isMatrix4||!m.elements.every(Number.isFinite)||m.elements[5]<=0||
           1.39*Math.hypot(m.elements[0],m.elements[2])<=.29)||
         solids.all.some(q=>!Number.isFinite(q.x+q.z+q.hx+q.hz+q.c+q.s+q.top)||q.hx<=0||q.hz<=0))
        throw Error('Invalid pool seat layout');
      next={group,seats,solids};
      attach(next);
    }catch(error){
      retire(group);
      throw error;
    }
    const old=current;
    layer.commit();
    current=next;
    city.userData.poolSeatSolids=next.solids;
    if(old){
      retire(old.group);
      invalidate();
      if(G.three.renderer?.shadowMap)G.three.renderer.shadowMap.needsUpdate=true;
      preview.lastSeatSwap={id,before:old.group.uuid,after:group.uuid,seats:next.seats.length,owner:group.id};
    }
  }
  replace({draw:original});
  root.addEventListener('added',()=>attach(current));
  root.addEventListener('removed',()=>current.group.removeFromParent());
  // Keep only the newest factory while occupied. No timer or retained mesh.
  preview.applySeats=()=>{
    const player=G.player,p=player?.pos;
    if(player?.seat?.bench?.owner===current.group.id)return false;
    if(p&&player.grounded&&current.solids.all.some(q=>Math.abs(p.y-q.top)<.15&&covers(q,p.x,p.z,.15)))return false;
    const part=preview.pendingSeats;
    preview.pendingSeats=null;
    try{replace(part)}
    catch(error){
      preview.partFailed=true;
      console.warn('[preview] Keeping pool seats',error);
    }
    return true;
  };
}
