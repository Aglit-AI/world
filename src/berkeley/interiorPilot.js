import * as T from 'three';
import {C,G,emit,on} from '../core.js';
import {openThreshold} from './openThreshold.js';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {unionSite,unionYaw} from './sproulFootprints.js';

// Upper Sproul entrance and two-storey height from mlk.js, aligned to the
// OSM footprint in sproulFootprints.js. Layout and furnishings illustrative.
const site=(u,v=0)=>unionSite(u,37.7+v);

function lobby(origin,floor){
  const group=new T.Group(),store=createStore(),kit=miniature(),slab=kit.box;
  const [x,z]=site(0),y=origin.y+floor;
  group.name='MLK Student Union · Illustrative public lobby';
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=unionYaw;
  function solid(u,v,w,d,lo=-Infinity,top=Infinity){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,unionYaw,lo,top,'smooth'));
  }
  const navy='#173558',gold='#f3bf54',oak='#a26640',stone='#decfb8';
  slab(stone,-9,-.1,0,18,.2,20);
  slab('#fff1d7',-9,9.9,0,18,.2,20);
  solid(-9,0,18,20,y+9.8,y+10);
  slab(stone,-18.2,4.9,0,.4,9.8,20);
  solid(-18.2,0,.4,20);
  // This solid helper takes absolute lower/upper heights, unlike the cafés.
  const opening=2.4,head=2.76,wing=(20-opening)/2;
  slab(stone,.2,(head+9.8)/2,0,.4,9.8-head,opening);
  solid(.2,0,.4,opening,y+head,y+9.8);
  for(const sign of [-1,1]){
    slab(navy,-9,4.9,10.2*sign,18,9.8,.4);
    solid(-9,10.2*sign,18,.4);
    slab(gold,-9,.012,sign*2,18,.024,.09);
    slab(oak,-9,4.55,sign*9.7,18,.45,.6);
    for(let i=0;i<6;i++){
      const u=-1.5-3*i;
      slab('#99c4ce',u,7,sign*9.96,2.72,4,.06);
      slab('#fff7d8',u,9.73,sign*4,.32,.12,6);
    }
    for(const u of [-6,-12]){
      const v=sign*6;
      slab(oak,u,.23,v,3,.46,1);
      slab('#437182',u,.54,v,3,.16,1);
      slab('#437182',u,.86,v+sign*.44,3,.62,.13);
      solid(u,v,3,1,-Infinity,y+1.17);
    }
    const jamb=sign*(opening+wing)/2;
    slab(stone,.2,4.9,jamb,.4,9.8,wing);
    solid(.2,jamb,.4,wing,y,y+9.8);
    slab(navy,-.05,head/2,sign*(opening/2+.05),.1,head,.1);
  }
  slab(navy,-15,.54,0,1.24,1.08,6);
  slab(oak,-15,1.14,0,1.4,.12,6.2);
  solid(-15,0,1.4,6.2,-Infinity,y+1.2);
  for(let i=-12;i<=12;i++)slab(oak,-17.9,4.9,i*.74,.18,9.8,.27);

  // One tiny atlas for both signs. No external assets or live lights.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=navy;ctx.fillRect(0,0,512,128);
  ctx.textAlign='center';ctx.fillStyle=gold;ctx.font='bold 42px sans-serif';
  ctx.fillText('MLK Student Union',256,48,488);
  ctx.fillText('EXIT · Upper Sproul',256,112,488);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map});
  for(const exit of [false,true]){
    const geometry=new T.PlaneGeometry(exit?5:8,exit?.625:1);
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setY(i,(uv.getY(i)+(exit?0:1))/2);
    const sign=new T.Mesh(geometry,material);
    sign.rotation.y=(exit?-1:1)*Math.PI/2;
    sign.position.set(exit?-.15:-17.7,exit?3.45:3,0);
    group.add(sign);
  }
  const mesh=kit.mesh(group);
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveIntensity=.12;
  return {group,store,floor,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    for(const part of group.children)part.geometry.dispose();
    mesh.material.dispose();material.dispose();map.dispose();
  }};
}

// Public venues only. Use the exact fitted storefront in this district,
// not the POI pin, which is usually somewhere inside the host building.
// Dimensions below describe the illustrative room, in game metres.
const cafes=[
  {id:'qualcomm-cafe',host:'Sutardja Dai Hall (CITRIS)',tenant:'Qualcomm Cafe',name:'Qualcomm Café'}
];
async function createCafe(...args){
  const cafeRoom=globalThis.worldPreview?.cafeRoom??(await import('./cafeRoom.js')).cafeRoom;
  return cafeRoom(...args);
}
function publicVenues(district){
  const venues=[{id:'mlk-lobby',name:'MLK lobby',site,yaw:unionYaw,depth:18,half:10,
    ceiling:9.8,radius:2.8,offset:.5,exit:'Upper Sproul',create:lobby}];
  for(const cafe of cafes){
    const host=district.list.find(b=>b.name===cafe.host);
    const shop=host?.outlets?.find(o=>o.name===cafe.tenant&&o.theme.type==='coffee');
    if(!shop)continue;
    const {a,c,nx,nz,l}=shop.front;
    // Match the timber door panel in amenities.storefront.
    const shift=-.345*Math.min(l-.6,7.4);
    const x=a+nz*shift,z=c-nx*shift;
    venues.push({...cafe,site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],
      yaw:Math.atan2(-nz,nx),depth:10,half:4.5,ceiling:4.6,radius:1.25,offset:.84,
      exit:'Sutardja Dai Hall plaza',create:createCafe});
  }
  const entrance=district.city.userData.cafeEntrance;
  if(entrance){
    const {x,z,normal,name,floor}=entrance,nx=Math.sin(normal),nz=Math.cos(normal);
    venues.push({id:'etch-va-cafe',tenant:name,name:'V&A Café',floor,portal:entrance,
      site:(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v],yaw:normal-Math.PI/2,
      depth:10,half:4.5,ceiling:4.6,radius:1.05,offset:0,
      exit:'Etcheverry Plaza',approach:2.1,create:createCafe});
  }
  return venues;
}

// An inferred room is a ground-floor slice of the footprint behind a drawn
// doorway. Test the centreline and both sides, including courtyard cutouts.
function inferredEntry(b,door,shop){
  let {x,z,normal}=door;
  if(shop){
    const {a,c,nx,nz,l,yaw}=shop.front;
    const shift=shop.theme.type==='coffee'?-.345*Math.min(l-.6,7.4):0;
    x=a+nz*shift;z=c-nx*shift;normal=yaw;
  }
  if(!Number.isFinite(x+z+normal)||b.height<3||!b.rim?.length)return;
  const nx=Math.sin(normal),nz=Math.cos(normal);
  const site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
  const inside=(u,v)=>{
    const [a,c]=site(u,v);
    let yes=false;
    for(const ring of b.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [px,pz]=ring[i],[qx,qz]=ring[j];
      if((pz>c)!==(qz>c)&&a<(qx-px)*(c-pz)/(qz-pz)+px)yes=!yes;
    }
    return yes;
  };
  if(inside(.6,0)||!inside(-.65,0))return;
  let depth=0,half=7,best=0;
  for(let d=.25;d<=14;d+=.5){
    if(!inside(-d,0))break;
    for(let v=.5;v<=half;v+=.5){
      if(!inside(-d,v)||!inside(-d,-v)){half=v-.5;break}
    }
    if(half<2.5)break;
    if(d>=5&&half*d>depth*best){depth=d;best=half}
  }
  if(!depth)return;
  // Soda Hall's public plans show a corridor beyond each street entrance.
  // Model just the local arrival hall. Finishes and dimensions are inferred.
  const level=door.id==='cal-soda-3'?3:door.id==='cal-soda-4'?4:0;
  if(level)best=Math.min(best,2.55);
  const kind=level?'hallway':shop?shop.theme.type:b.kind||(/library/i.test(b.name)?'library':/hall|school|college/i.test(b.name)?'school':'office');
  const levels=b.levels||b.styleInfo?.floors||Math.max(1,Math.round(b.height/3.6));
  const ceiling=level?3.35:Math.max(3,Math.min(5,b.height/levels-.2));
  const label=level?'Soda Hall · L'+level:shop?.name||b.name||(shop?'Shop':'Lobby');
  const name=label.length>28?label.slice(0,27)+'…':label;
  return {name,site,yaw:normal-Math.PI/2,outward:normal,depth,half:best,ceiling,
    offset:.8,radius:1,exit:level===3?'Etcheverry Plaza':level===4?'Le Roy Avenue':'Outside',inferred:true,
    async create(...args){
      const inferredRoom=globalThis.worldPreview?.inferredRoom??(await import('./inferredRoom.js')).inferredRoom;
      return inferredRoom(...args,{depth,width:2*best,ceiling,kind,level});
    }};
}

export function interiorPilot(root,origin,district,ground,remember){
  let room=null,offTravel,readyAt=0,pending=false,ticket=0,active=false;
  const venues=publicVenues(district);
  for(const venue of venues){
    const [x,z]=venue.site(venue.offset);
    venue.x=x;venue.z=z;venue.outward=venue.yaw+Math.PI/2;
    venue.door={id:venue.id,kind:'door',x:origin.x+x,z:origin.z+z,y:0,
      radius:venue.radius,auto:false,enabled:false,use:()=>use(venue)};
  }
  // Keep a single reusable interaction for nearby ordinary buildings.
  // Candidate records belong to the mounted block and expire with it.
  const plans=new WeakMap();
  const inferred={id:'public-room',inferred:true,radius:1};
  const dynamic=inferred.door={id:inferred.id,kind:'door',auto:false,enabled:false,use:()=>use(inferred)};
  const all=[...venues,inferred];
  let searchAt=0;
  function scan(a,b){
    const hits=[];
    function consider(host){
      if((host.x-a)**2+(host.z-b)**2>((host.radius||0)+7)**2)return;
      for(const door of host.interiorDoors??host.doors??[]){
        const d=(door.x-a)**2+(door.z-b)**2;
        if(d<30&&Number.isFinite(door.normal))hits.push({host,door,d});
      }
      for(const shop of host.outlets||[]){
        const {a:x,c:z}=shop.front;
        const d=(x-a)**2+(z-b)**2;
        if(d<49)hits.push({host,door:shop,shop,d});
      }
    }
    if(district.frame.home)for(const host of district.list)consider(host);
    for(const block of district.city.children){
      const buildings=block.userData.publicDoors;
      if(buildings)for(const host of buildings)consider(host);
    }
    let nearest=null,source=null,best=16;
    for(const {host,door,shop} of hits){
      if(!plans.has(door))plans.set(door,inferredEntry(host,door,shop));
      const plan=plans.get(door);
      if(!plan)continue;
      const [x,z]=plan.site(plan.offset);
      const d=(x-a)**2+(z-b)**2;
      if(d>best||Math.abs(origin.y+ground(x,z)-G.player.pos.y)>2.4)continue;
      // Never offer a door through the back of a wall.
      if((a-x)*Math.sin(plan.outward)+(b-z)*Math.cos(plan.outward)<-.75)continue;
      if(shop&&shop.eave-ground(x,z)<3.01)continue;
      nearest=plan;source=door;best=d;
    }
    if(!nearest){
      dynamic.enabled=false;
      if(G.focus===dynamic)G.focus=null;
      return;
    }
    if(inferred.source!==source||!dynamic.enabled){
      const [x,z]=nearest.site(nearest.offset);
      Object.assign(inferred,nearest,{source,x,z});
      Object.assign(dynamic,{enabled:true,x:origin.x+x,z:origin.z+z});
      prompt(inferred);
    }
  }
  // V&A has a structural opening and sliding doors in northside.js.
  // Door leaves stay on the building. Furnishings exist only during a visit.
  const cafe=venues.find(v=>v.portal);
  let walk=null,slide=0,changed=0;
  function insideCafe(){
    if(!walk)return false;
    const p=G.player.pos,dx=p.x-cafe.door.x,dz=p.z-cafe.door.z;
    const c=Math.cos(cafe.yaw),s=Math.sin(cafe.yaw),u=dx*c-dz*s;
    return u<0&&u>=-10.78&&Math.abs(dx*s+dz*c)<4.5&&p.y<cafe.door.y+4.6;
  }
  function releaseCafe(){
    if(!walk)return;
    const sources=G.sys.climb.solids.sources,i=sources.indexOf(walk.store);
    if(i>=0)sources.splice(i,1);
    cafe.portal.open=false;
    cafe.portal.slide(slide=0);
    walk.dispose();walk=null;offTravel?.();offTravel=null;
    prompt(cafe);
  }
  function followCafe(a,b){
    if(!walk)return;
    if(!district.frame.home||(a-cafe.x)**2+(b-cafe.z)**2>16*16){
      releaseCafe();return;
    }
    const t=Math.min(1,(performance.now()-changed)/350);
    const next=cafe.portal.open?t:1-t;
    if(next!==slide)cafe.portal.slide(slide=next);
    if(!slide&&!cafe.portal.open&&!insideCafe())releaseCafe();
  }
  async function toggleCafe(id){
    try{
      if(!walk){
        const shifted=(u,v)=>cafe.site(u-.78,v);
        const next=await createCafe(origin,cafe.floor,shifted,cafe.yaw,cafe.name,true);
        if(id!==ticket||!reachable(cafe)||!G.player.grounded){
          next.dispose();return;
        }
        remember();
        walk=next;offTravel=on('player:teleport',leave);
        G.sys.climb.addSource(walk.store);
        G.three.scene.add(walk.group);
      }
      const p=G.player.pos;
      const u=(p.x-cafe.door.x)*Math.cos(cafe.yaw)-(p.z-cafe.door.z)*Math.sin(cafe.yaw);
      if(cafe.portal.open&&Math.abs(u)<1.2){
        emit('toast',{text:'Step clear of the doors to close them.',kind:'info'});
        return;
      }
      cafe.portal.open=!cafe.portal.open;
      changed=performance.now();readyAt=changed+450;
      prompt(cafe);
    }catch(error){
      if(ticket!==id)return;
      releaseCafe();
      console.warn('[World] V&A door unavailable',error);
      emit('toast',{text:'Café unavailable. Try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  function prompt(venue){
    const {door,x,z}=venue;
    const current=room?.venue===venue;
    door.prompt=(venue.portal?.open||(current&&room.open))?'Close':'Open';
    door.label=venue.name+(venue.inferred?' · Inferred':' · Illustrative');
    door.y=origin.y+(current?room.floor:venue.floor??ground(x,z,true));
    if(G.focus===door)G.focus=null;
  }
  function leave(){
    ticket++;pending=false;releaseCafe();
    offTravel?.();offTravel=null;
    dynamic.enabled=false;searchAt=0;
    if(!room)return;
    const old=room;room=null;
    if(old.physics.localSource===localSource)old.physics.localSource=null;
    if(old.inside)G.env.indoors=old.shelter;
    try{old.restore?.()}finally{
      if(old.leaves){
        old.leaves.removeFromParent();
        old.leaves.geometry.dispose();old.leaves.material.dispose();
      }
      old.dispose();prompt(old.venue);
    }
  }
  // Coordinates relative to the actual wall, not the offset prompt.
  // These hot queries use world metres, like the climb stores.
  function localSource(x,z,y){
    if(!room||!Number.isFinite(y)||y<room.y-1||y>room.y+room.venue.ceiling+.1)return;
    const dx=x-room.x,dz=z-room.z,u=dx*room.c-dz*room.s;
    if(u< -room.venue.depth-.1||u>1.1)return;
    const v=Math.abs(dx*room.s+dz*room.c);
    if(v<=(u<=0?room.venue.half+.1:1.2))return room.store;
  }
  function surface(x,z){
    if(!room||!localSource(x,z,G.player.pos.y))return;
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    // Match the level slab at the sill and blend to the existing terrain
    // over the last metre. Do not flatten the street or neighbouring lots.
    if(u<=0)return room.floor;
    return room.floor+(ground(x-origin.x,z-origin.z,true)-room.floor)*u/1.1;
  }
  function inside(){
    if(!room)return false;
    const {x,y,z}=G.player.pos;
    return !!localSource(x,z,y)&&(x-room.x)*room.c-(z-room.z)*room.s<0;
  }
  function reachable(venue){
    const {door}=venue,p=G.player;
    return active&&door.enabled&&(venue.inferred||district.frame.home)&&G.mode==='play'&&
      !p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.pos.y-door.y)<=3.6&&
      Math.hypot(p.pos.x-door.x,p.pos.z-door.z)<=C.INTERACT_RANGE+door.radius;
  }
  function open(){
    const restore=room.restore??openThreshold(root,origin,room.venue,room.floor);
    if(room.leaves)room.leaves.visible=false;
    if(typeof restore!=='function')throw Error('Missing door cutout');
    room.restore=restore;room.open=true;
    room.gate.footprint=()=>false;
    prompt(room.venue);
    readyAt=performance.now()+400;
  }
  async function enter(venue,id){
    try{
      const [a,b]=venue.site(0),floor=ground(a,b,true);
      const next=await venue.create(origin,floor,venue.site,venue.yaw,venue.name);
      const physics=G.sys.climb.solids;
      if(ticket!==id||!reachable(venue)||!G.player.grounded||!physics.sources.includes(district.climb)){
        next.dispose();return;
      }
      remember();
      const x=origin.x+a,z=origin.z+b,y=origin.y+floor;
      const c=Math.cos(venue.yaw),s=Math.sin(venue.yaw);
      room=Object.assign(next,{venue,physics,x,y,z,c,s,inside:false});
      // Keep the opening narrow even through a deep storefront. The room
      // kit supplies the perimeter, overhead slab and furniture.
      const add=(u,v,w,d,lo,top)=>room.store.add(box(x+c*u+s*v,z-s*u+c*v,
        w/2,d/2,venue.yaw,y+lo,y+top,'smooth'));
      for(const sign of [-1,1])add(.43,sign*1.35,1.34,.3,-1,2.76);
      add(.43,0,1.34,2.4,2.76,venue.ceiling);
      room.gate=add(0,0,.24,2.4,-1,2.76);
      open();
      physics.localSource=localSource;
      G.three.scene.add(room.group);
      if(G.player.ride)G.sys.mount.dismount();
      offTravel=on('player:teleport',leave);
      emit('toast',{text:(venue.inferred?'Inferred ':'Illustrative ')+venue.name+' · Walk through the doorway',kind:'info'});
    }catch(error){
      if(ticket!==id)return;
      leave();
      console.warn('[World] Could not open interior',error);
      emit('toast',{text:'Interior unavailable. Please try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  function use(venue){
    if(pending||performance.now()<readyAt||!reachable(venue)||!G.player.grounded)return false;
    if(room){
      if(room.venue!==venue)return false;
      if(!room.open){
        try{open();if(G.player.ride)G.sys.mount.dismount()}catch(error){
          console.warn('[World] Could not reopen threshold',error);
          emit('toast',{text:'Door unavailable. Try again.',kind:'warn'});
        }
        return true;
      }
      const p=G.player.pos,u=(p.x-room.x)*room.c-(p.z-room.z)*room.s;
      if(Math.abs(u)<1.2){
        emit('toast',{text:'Step clear of the doors to close them.',kind:'info'});
        return true;
      }
      if(u>0)leave();
      else{
        // Keep the room alive and F reachable on the inside of a shut door.
        room.gate.footprint=null;room.open=false;
        // Retain terrain clipping on slopes while shut from inside.
        if(!room.leaves){
          const kit=miniature();
          for(const side of [-1,1]){
            kit.box('#78452e',0,1.38,side*.6,.12,2.76,1.2);
            kit.box('#a86940',-.065,1.45,side*.6,.024,2.3,1.02);
            kit.box('#ecbd6c',-.11,1.1,side*.14,.08,.36,.055);
          }
          room.leaves=kit.mesh(room.group);
        }
        room.leaves.visible=true;
        prompt(venue);
      }
      readyAt=performance.now()+400;
    }else{
      pending=true;
      if(venue.portal)void toggleCafe(++ticket);
      else{
        releaseCafe();
        void enter(venue,++ticket);
      }
    }
    return true;
  }
  function activate(){
    active=true;
    for(const venue of all){
      if(!venue.inferred)prompt(venue);
      if(!G.interactables.includes(venue.door))G.interactables.push(venue.door);
    }
  }
  function deactivate(){
    active=false;leave();
    for(const {door} of all){
      door.enabled=false;
      if(G.focus===door)G.focus=null;
      const i=G.interactables.indexOf(door);
      if(i>=0)G.interactables.splice(i,1);
    }
  }
  function update(a,b){
    followCafe(a,b);
    if(room){
      const within=inside();
      if(within&&!room.inside)room.shelter=G.env.indoors;
      if(within)G.env.indoors=true;
      else if(room.inside)G.env.indoors=room.shelter;
      room.inside=within;
      if(!within&&((!room.venue.inferred&&!district.frame.home)||
         (a-room.venue.x)**2+(b-room.venue.z)**2>7*7))leave();
    }
    for(const venue of venues){
      const {door,x,z}=venue;
      const enabled=district.frame.home&&(room?venue===room.venue:(x-a)**2+(z-b)**2<144);
      if(enabled&&!door.enabled)prompt(venue);
      door.enabled=enabled;
    }
    if(!room){
      if(insideCafe()){
        dynamic.enabled=false;
        return false;
      }
      if(!pending&&performance.now()>=searchAt){
        searchAt=performance.now()+300;
        if(G.player.grounded&&!G.player.deck&&!G.player.seat&&
           !(district.frame.home&&venues.some(v=>(v.x-a)**2+(v.z-b)**2<36)))scan(a,b);
        else dynamic.enabled=false;
      }
      return false;
    }
    dynamic.enabled=room.venue===inferred;
    return room.inside;
  }
  function entrance(name){
    const venue=venues.find(v=>v.tenant&&(v.tenant===name||v.name===name));
    if(!venue)return;
    return {x:venue.x,z:venue.z,normal:venue.outward,approach:venue.approach??3.25,pitch:.13};
  }
  return {activate,deactivate,update,leave,entrance,insideCafe,surface,inside,get sheltered(){return !!room?.inside},get activeDoor(){return !!room||!!walk}};
}
