import {examine} from '../../../journal/speciesExam.js';
import * as T from 'three';
import {G,C,emit} from '../../../core.js';
import { observeSpecies, speciesName } from '../../../journal/fieldLabels.js';
import { journalName } from '../../../journal/animalIdentity.js';

import {nativeSpecies} from './wildlifeModels.js';

const canApproach=()=>G.player.state==='ground'&&!G.player.deck&&!G.player.seat;
const inReach=(a,p)=>Math.abs(p.y-a.y)<1.65&&(p.x-a.x)**2+(p.z-a.z)**2<=(C.INTERACT_RANGE+.5)**2;

// Observations unlock field notes without removing animals from the scene.
export function realWildlife(root,origin,water){
  const animals=[],catalog=new Map();
  const post={id:'world_wildlife',kind:'wildlife',radius:.5,auto:false,enabled:false,use};
  let serial=0,visit=0,key='',loaded=false,chosen=null;
  function species(id,name){
    const def=nativeSpecies.get(id);
    if(!def)return;
    if(!catalog.has(id)){
      const label=typeof name==='string'&&name.trim()?name.trim().slice(0,56):def.taxon;
      catalog.set(id,{id,name:label,size:def.kind==='butterfly'?.28:def.kind==='bird'?.49:.62,def});
    }
    return catalog.get(id);
  }
  function restore(){
    const pets=G.sys.wildlife?.pets;
    if(!key||loaded||!pets)return;
    loaded=true;
    let saved;
    try{saved=JSON.parse(localStorage.getItem(key))}catch{return}
    if(!Array.isArray(saved?.list))return;
    const rows=saved.list.slice(0,pets.MOST).filter(q=>q&&species(q.k,q.species));
    const local=pets.clean({list:rows,out:saved.out}),p=G.world.pets;
    // Import the previous browser-only collection once. Keep any overflow
    // available for the next visit after the player frees a spot.
    const pending=local.list.slice(G.world.nativeImported|0);
    const take=pending.slice(0,Math.max(0,pets.MOST-p.list.length));
    for(const q of take)q.b=0;
    const active=take.indexOf(local.list[local.out]);
    if(active>=0)p.out=p.list.length+active;
    if(take.length){
      p.list.push(...take);
      pets.limitFollowers(p);
      G.world.nativeImported=(G.world.nativeImported|0)+take.length;
      emit('pets:changed',{});emit('save:request',{});
    }
  }
  function start(saveKey){
    water.start();
    visit++;
    G.sys.trapping?.resetLocal?.(false);
    key=saveKey+'.wildlife';
    if(!G.interactables.includes(post))G.interactables.push(post);
    restore();
  }
  function clear(){
    chosen=null;post.enabled=false;
    if(G.focus===post)G.focus=null;
  }
  function reset(){
    water.clear();
    clear();fieldVisitor=null;animals.length=0;
    if(key)G.sys.trapping?.resetLocal?.();
  }
  function stop(){
    water.stop();
    reset();
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
    catalog.clear();key='';loaded=false;
  }
  function begin(){
    visitor=fieldVisitor=null;
    if(!loaded)restore();
    animals.length=0;
  }

  // The ambient renderers own the instances. A small proxy gives each
  // visible animal one stable trap identity, even as it crosses a path.
  function observe(q,id,name,at,climbing=false){
    if(!key)return false;
    let a=q.contact;
    if(!a||a.visit!==visit){
      const k=species(id,name);
      if(!k)return false;
      observeSpecies(id, name);
      a=q.contact={i:++serial,visit,native:true,k,root:new T.Object3D(),
        offx:0,offz:0,airborne:k.def.kind==='butterfly'};
    }
    if(a.trapped){
      at.position.copy(a.root.position).sub(origin);at.rotation.copy(a.root.rotation);
    }else{
      if(climbing)return false;
      a.root.position.copy(at.position).add(origin);a.root.rotation.copy(at.rotation);
      a.x=a.root.position.x;a.y=a.root.position.y;a.z=a.root.position.z;a.yaw=at.rotation.y;
    }
    animals.push(a);
    return false;
  }
  // These are record-only contacts. Keep authored names on the map while
  // the Journal and its registration prompt use the species.
  let visitor,fieldVisitor;
  function encounter(x,y,z,k,flying=false,individual=false) {
    const p=G.player.pos;
    if(!key||!k?.id||!inReach({x,y,z},p))return;
    if(!individual&&(!fieldVisitor||(p.x-fieldVisitor.x)**2+(p.z-fieldVisitor.z)**2>(p.x-x)**2+(p.z-z)**2))
      fieldVisitor={x,y,z,k,flying};
    if(visitor&&(p.x-visitor.x)**2+(p.z-visitor.z)**2<=(p.x-x)**2+(p.z-z)**2)return;
    visitor={x,y,z,k,flying};
  }
  function sighting(tag,flying=false,subject=tag){
    const speciesId=subject?.speciesId;
    if(!tag?.name&&!speciesId)return;
    const id=speciesId||'campus_'+tag.name.toLowerCase().replaceAll(' ','_');
    const k={id,name:tag.name,model:subject?.modelId?{id:subject.modelId}:undefined};
    if(journalName(id,k))encounter(tag.x,tag.y,tag.z,k,flying,tag.individual);
  }
  function end(indoors=false){
    if(indoors)return clear();
    if(loaded&&water.offer(post)){
      chosen=water;
      return true;
    }
    if(G.sys.real?.underwater||!loaded||(!canApproach()&&!visitor?.flying))return clear();
    const p=G.player.pos;
    let nearest=visitor,best=visitor?(p.x-visitor.x)**2+(p.z-visitor.z)**2:Infinity;
    for(const a of animals){
      if(!inReach(a,p))continue;
      const d=(p.x-a.x)**2+(p.z-a.z)**2;
      if(d<best){nearest=a;best=d}
    }
    if(!nearest)return clear();
    const a=chosen=nearest;
    post.x=a.x;post.y=a.y;post.z=a.z;post.enabled=true;
    post.prompt='Examine';
    post.label=a===visitor?journalName(a.k.id,a.k):speciesName(a.k.id, a.k.name);
  }
  function use(){
    if(chosen===water){
      const result=water.use();
      clear();return result;
    }
    const a=chosen,journal=G.sys.wildlife?.journal;
    if(!a||!journal||G.mode!=='play'||G.uiHold||(!a.flying&&!canApproach())||!inReach(a,G.player.pos))return false;
    const result=journal.seen(a.k.id,a.k)
      ? examine({...a.k,kind:'animal',name:post.label})
      : journal.meet(a.k);
    clear();
    return result;
  }

  return {start,reset,stop,begin,observe,sighting,encounter,end,animals,species,get fieldVisitor(){return fieldVisitor}};
}
