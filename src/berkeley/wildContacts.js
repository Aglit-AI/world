import * as T from 'three';
import {G,C,emit,itemCount,removeItem} from '../core.js';
import {ITEMS} from '../data.js';
import {nativeSpecies} from './wildlifeModels.js';

const treats={
  bird:['meadow_wheat','pine_nut','sunberry','dandelion','hush_bun'],
  squirrel:['pine_nut','sunberry','dandelion','hush_bun'],
  rabbit:['dandelion','wild_daisy','sunberry','hush_bun'],
  butterfly:['wild_daisy','dandelion','hush_bun']
};
const toast=(text,kind='info')=>emit('toast',{text,kind});
const canFeed=()=>G.player.state==='ground'&&!G.player.deck&&!G.player.seat;
const inReach=(a,p)=>Math.abs(p.y-a.y)<1.65&&(p.x-a.x)**2+(p.z-a.z)**2<=(C.INTERACT_RANGE+.5)**2;

// World observations become normal journey pets once captured.
export function realWildlife(root,origin){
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
    clear();animals.length=0;
    if(key)G.sys.trapping?.resetLocal?.();
  }
  function stop(){
    reset();
    const i=G.interactables.indexOf(post);
    if(i>=0)G.interactables.splice(i,1);
    catalog.clear();key='';loaded=false;
  }
  function begin(){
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
      a=q.contact={i:++serial,visit,native:true,k,root:new T.Object3D(),
        offx:0,offz:0,airborne:k.def.kind==='butterfly'};
    }
    if(a.held){
      if(a.until>G.time.playSec)return true;
      a.held=false;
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
  function end(){
    if(!loaded||!canFeed())return clear();
    const p=G.player.pos;
    let nearest=null,best=Infinity;
    for(const a of animals){
      if(a.held||!inReach(a,p))continue;
      const d=(p.x-a.x)**2+(p.z-a.z)**2-(a.trapped?16:0);
      if(d<best){nearest=a;best=d}
    }
    if(!nearest)return clear();
    const a=chosen=nearest;
    post.x=a.x;post.y=a.y;post.z=a.z;post.enabled=true;
    post.prompt=a.trapped?'Tame':'Feed';
    const food=!a.trapped&&treats[a.k.def.kind].find(itemCount);
    post.label=a.k.name+(a.trapped?'':' · '+(food?ITEMS[food].name:'Needs food'));
    a.food=food;
  }
  function use(){
    const a=chosen,pets=G.sys.wildlife?.pets;
    if(!a||a.held||!pets||G.mode!=='play'||G.uiHold||!canFeed()||!inReach(a,G.player.pos))return false;
    if(pets.full()){toast('Your collection is full. Release a pet first.','warn');return true}
    if(!a.trapped&&(!a.food||!itemCount(a.food))){
      toast('Offer a dandelion or Hush Bun, or set a '+(a.airborne?'Springnet':'trap')+' from Inventory.');
      return true;
    }
    if(pets.add(a.k.id,false)<0)return false;
    a.held=true;a.until=G.time.playSec+240;
    clear();
    if(!a.trapped){
      removeItem(a.food,1);
      emit('wildlife:fed',{id:a.k.id,food:a.food});
    }
    emit('wildlife:tamed',{id:a.k.id});
    toast(a.k.name+' joined Your pets.','good');
    return true;
  }

  return {start,reset,stop,begin,observe,end,animals,species};
}
