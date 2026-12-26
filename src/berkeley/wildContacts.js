import * as T from 'three';
import {G,C,emit} from '../core.js';
import { t } from '../i18n.js';
import { observeSpecies, speciesName } from '../fieldLabels.js';

import {nativeSpecies} from './wildlifeModels.js';

const toast=(text,kind='info')=>emit('toast',{text,kind});
const canApproach=()=>G.player.state==='ground'&&!G.player.deck&&!G.player.seat;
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
    visitor=null;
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
  // Named campus companions and flying peregrines are visible, never trappable.
  let visitor;
  function sighting(tag,flying=false){
    const p=G.player.pos;
    if(!inReach(tag,p))return;
    if(visitor&&(p.x-visitor.x)**2+(p.z-visitor.z)**2<=(p.x-tag.x)**2+(p.z-tag.z)**2)return;
    const id='campus_'+tag.name.toLowerCase().replaceAll(' ','_');
    if(G.sys.wildlife?.journal.seen(id))return;
    visitor={x:tag.x,y:tag.y,z:tag.z,k:{id,name:tag.name},flying};
  }
  function end(){
    if(!loaded||(!canApproach()&&!visitor?.flying))return clear();
    const p=G.player.pos;
    const {journal,pets}=G.sys.wildlife;
    let nearest=visitor,best=visitor?(p.x-visitor.x)**2+(p.z-visitor.z)**2:Infinity;
    for(const a of animals){
      if(a.held||!inReach(a,p))continue;
      const recorded=journal.seen(a.k.id);
      if(recorded&&(pets.full()||pets.list().some(p=>p.k===a.k.id)))continue;
      const d=(p.x-a.x)**2+(p.z-a.z)**2-(a.trapped?16:0)+(recorded?12:0);
      if(d<best){nearest=a;best=d}
    }
    if(!nearest)return clear();
    const a=chosen=nearest;
    post.x=a.x;post.y=a.y;post.z=a.z;post.enabled=true;
    if(!journal.seen(a.k.id))post.prompt='Record';
    else post.prompt=a.trapped?'Tame':'Befriend';
    post.label=speciesName(a.k.id, a.k.name);
  }
  function use(){
    const a=chosen,pets=G.sys.wildlife?.pets;
    if(!a||a.held||!pets||G.mode!=='play'||G.uiHold||(!a.flying&&!canApproach())||!inReach(a,G.player.pos))return false;
    // A sighting never captures, despawns, or consumes a pet slot.
    if(post.prompt==='Record'){
      G.sys.wildlife.journal.meet(a.k);
      clear();
      return true;
    }
    if(pets.list().some(p=>p.k===a.k.id)||pets.full())return false;
    if(pets.add(a.k.id,false)<0)return true;
    a.held=true;a.until=G.time.playSec+240;
    clear();
    emit('wildlife:tamed',{id:a.k.id});
    toast(t('pets.joined', '{name} joined your pets.', { name: speciesName(a.k.id, a.k.name) }), 'good');
    return true;
  }

  return {start,reset,stop,begin,observe,sighting,end,animals,species};
}
