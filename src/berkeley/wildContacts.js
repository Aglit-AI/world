import * as T from 'three';
import {G,C,emit,itemCount,removeItem} from '../core.js';
import {ITEMS} from '../data.js';
import {batch} from './campusWildlife.js';
import {nativeSpecies,wildlifeModel,wildlifeMotion} from './wildlifeModels.js';

const treats={
  bird:['meadow_wheat','pine_nut','sunberry','dandelion','hush_bun'],
  squirrel:['pine_nut','sunberry','dandelion','hush_bun'],
  rabbit:['dandelion','wild_daisy','sunberry','hush_bun'],
  butterfly:['wild_daisy','dandelion','hush_bun']
};
const toast=(text,kind='info')=>emit('toast',{text,kind});
const onFoot=()=>G.player.state==='ground'&&!G.player.ride&&!G.player.seat;
const inReach=(a,p)=>Math.abs(p.y-a.y)<1.65&&(p.x-a.x)**2+(p.z-a.z)**2<=(C.INTERACT_RANGE+.5)**2;

// Keep native species local. The Dream Land checkpoint and multiplayer
// registries never need to understand the observation service's taxonomy.
export function realWildlife(root,origin){
  const animals=[],models=new Map(),catalog=new Map(),pose=new T.Object3D();
  const post={id:'world_wildlife',kind:'wildlife',radius:.5,auto:false,enabled:false,use};
  let serial=0,visit=0,key='',loaded=false,chosen=null,extra=[];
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
    const room=Math.max(0,pets.MOST-p.list.length);
    extra=local.list.splice(room);
    for(const q of local.list)q.b=0;
    if(local.list[local.out])p.out=p.list.length+local.out;
    p.list.push(...local.list);
  }
  function save(){
    if(!loaded||!key)return;
    const p=G.world.pets,list=p.list.filter(q=>nativeSpecies.has(q.k)).concat(extra);
    const out=list.indexOf(p.list[p.out]);
    try{
      localStorage.setItem(key,JSON.stringify({out,list:list.map(q=>({...q,species:species(q.k).name}))}));
    }catch{/* This visit still works with storage disabled. */}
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
    for(const m of models.values())m.draw.dispose();
    models.clear();catalog.clear();key='';loaded=false;extra=[];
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
    if(!loaded||!onFoot())return clear();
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
    if(!a||a.held||!pets||G.mode!=='play'||G.uiHold||!onFoot()||!inReach(a,G.player.pos))return false;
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

  // Pet locomotion, health and commands stay in wildlife/pets. Reuse the
  // wild animal's model, palette and joint shader in one draw per species.
  function follower(k){
    return {k,root:new T.Object3D(),native:true,baby:false,ph:Math.random()*6.28};
  }
  function drawPet(a){
    const {id,name,def}=a.k;
    let m=models.get(id);
    if(!m){
      m={draw:batch(root,name,()=>wildlifeModel(def),G.sys.wildlife.pets.MOST,
        def.kind==='squirrel'?undefined:wildlifeMotion)};
      models.set(id,m);
    }
    m.shown=true;
    const t=G.time.playSec+a.ph,run=a.moving?1:0,bird=def.kind==='bird',rabbit=def.kind==='rabbit';
    const beat=run*Math.sin(t*(bird?12:rabbit?7.6:20)),hop=Math.abs(beat);
    pose.position.copy(a.root.position).sub(origin);
    pose.rotation.copy(a.root.rotation);pose.scale.setScalar(def.size);
    if(def.kind==='butterfly'){
      pose.position.y+=.84+.14*Math.sin(3*t);
      pose.rotation.z=.23*Math.sin(t*2);
      m.draw.show(pose,.47+.86*Math.sin(t*32),0,0,0);
    }else{
      pose.position.y+=def.size*(.009+hop*(rabbit?.17:.07));
      m.draw.show(pose,.25*Math.sin(t*2.1),bird||rabbit?hop:beat,
        (1-run)*Math.max(0,Math.sin(t*2.6)),rabbit?.16*Math.sin(t*3.7)-.19*run:run);
    }
  }
  function flushPets(){
    for(const [id,m] of models){
      if(m.shown){m.draw.flush();m.shown=false}
      else{m.draw.dispose();models.delete(id)}
    }
  }
  return {start,reset,stop,begin,observe,end,animals,species,save,follower,drawPet,flushPets};
}
