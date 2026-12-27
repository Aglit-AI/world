import * as T from 'three';
import {storefront} from '../business.js';
import {nearestBusiness} from '../businessMatch.js';
import {C,G,emit,on} from '../core.js';
import {openThreshold} from './openThreshold.js';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {unionSite,unionYaw} from './sproulFootprints.js';
import {haasEntry} from './haasFoyer.js';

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
import {westArrivals} from './westArrivals.js';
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
    venues.push({id:'etch-va-cafe',tenant:name,name:'V&A Café',floor,portal:entrance,doorType:'sliding',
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
  const doorType=door.doorType??shop?.listing?.door??b.doorType??'unknown';
  return {name,site,doorType,yaw:normal-Math.PI/2,outward:normal,depth,half:best,ceiling,
    offset:.8,radius:1,exit:level===3?'Etcheverry Plaza':level===4?'Le Roy Avenue':'Outside',inferred:true,
    async create(...args){
      const inferredRoom=globalThis.worldPreview?.inferredRoom??(await import('./inferredRoom.js')).inferredRoom;
      return inferredRoom(...args,{depth,width:2*best,ceiling,kind,level,tenant:!!shop});
    }};
}

// Hand-built interiors share the exterior's real door frame, including the
// threshold elevation. A Maps result is an approach on the pavement.
// Only look for compatible room geometry on mount. Never replace the
// physics store during a visit. Normal game builds keep their pinned imports.
async function currentRoom(pinned,origin,floor,site,yaw){
  const build=pinned.doeReadingRoom;
  if(document.getElementById('dev-version') && location.hostname==='world.dev.aglit.ai'){
    try{
      const response=await fetch('/health',{cache:'no-store',signal:AbortSignal.timeout(1200)});
      const {version}=await response.json();
      if(response.ok && /^[a-f0-9]{10}$/.test(version?.id)){
        const path='/v/'+version.id+'/src/berkeley/doeReadingRoom.js';
        if(!import.meta.url.includes('/v/'+version.id+'/')){
          const current=await import(path);
          if(current.roomAPI===1 && typeof current.doeReadingRoom==='function')
            return current.doeReadingRoom(origin,floor,site,yaw,{T,box,createStore,createSolids});
        }
      }
    }catch(error){console.warn('[World] Keeping bundled Doe room',error)}
  }
  return build(origin,floor,site,yaw,{T,box,createStore,createSolids});
}

function authoredVenues(district,sites){
  const venues=[];
  // The district streams the baked walls after the pilot starts. Keep
  // only the authored hosts and bind to their live threshold on mount.
  for(const host of district.list){
    const id=host.name==='Doe Memorial Library'?'cal-doe-main':
      host.name==='The Campanile (Sather Tower)'?'cal-sather-north':
      host.name==='Valley Life Sciences Building'?'cal-vlsb-north':
      host.name==='Hearst Memorial Mining Building'?'cal-hmmb-south':null;
    if(!id)continue;
    const venue={id,name:host.name,authored:true,host,offset:.78,radius:1.75,yaw:0,
      site:()=>[host.x,host.z],
      bind(){
        const doe=id==='cal-doe-main';
        const door=doe?host.entry:host.doors?.find(d=>d.id===id);
        if(doe&&(door?.id!==id||!Number.isFinite(host.landing)))return false;
        if(!door)return false;
        if(this.threshold===door)return true;
        const {x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
        this.threshold=door;
        this.site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
        this.yaw=normal-Math.PI/2;this.outward=normal;
        this.floor=door.y;this.doorType=door.doorType??'unknown';
        [this.x,this.z]=this.site(this.offset);
        if(doe){
          this.floor=host.landing;
          Object.assign(this,{depth:33.7,half:33.2,ceiling:21.5,
            async create(origin,floor,site,yaw){
              const pinned=await import('./doeReadingRoom.js');
              return currentRoom(pinned,origin,floor,site,yaw);
            }});
        }else if(door.stairs){
          Object.assign(this,{depth:10,half:3.72,ceiling:4.3,
            async create(origin,floor,site,yaw,name){
              const {satherLobby}=await import('./satherLobby.js');
              return satherLobby(origin,floor,site,yaw,name,door);
            }});
        }else{
          const gallery=sites.find(g=>g.gallery===door.gallery);
          if(!gallery)return false;
          this.name=gallery.name;
          attachGallery(this,gallery);
        }
        return true;
      }};
    venue.bind();
    venues.push(venue);
  }
  for(const gallery of sites){
    if(gallery.campus||!gallery.wall)continue;
    const {normal,loc}=gallery.wall,nx=Math.sin(normal),nz=Math.cos(normal);
    const venue={id:'gallery-'+gallery.gallery,authored:true,remote:true,name:gallery.name,
      yaw:normal-Math.PI/2,doorType:gallery.wall.doorType??'unknown',offset:.75,radius:1.8,
      site(u,v=0){
        const [x,z]=district.frame.position(...loc);
        return [x+nx*u-nz*v,z+nz*u+nx*v];
      }};
    attachGallery(venue,gallery);
    venues.push(venue);
  }
  return venues;
}

function attachGallery(venue,gallery){
  venue.gallery=gallery;
  venue.create=async(origin,floor,site,yaw,name,signal)=>{
    const {walkGallery}=await import('./museumRooms.js');
    return walkGallery(gallery,origin,floor,site,yaw,signal,venue.threshold);
  };
}

export function interiorPilot(root,origin,district,ground,remember,galleries=[]){
  let loading;
  // Stream the museum shell before mounting the matching display room.
  function releaseFront(v){
    v.preparing=null;
    if(!v.front)return;
    if(street?.venue===v){if(room)leave();else clearStreet()}
    const {sources}=G.sys.climb.solids,index=sources.indexOf(v.front.store);
    if(index>=0)sources.splice(index,1);
    v.front.dispose();v.front=null;
  }
  function approachFront(v,d2){
    if(d2>94*94||district.frame.home){
      if(room?.venue!==v)releaseFront(v);
      return;
    }
    if(v.preparing||d2>76*76||room?.venue===v)return;
    const [x,z]=v.site(0);
    if(v.front){
      if(Math.abs(ground(x,z,true)-v.front.y)<.22)return;
      releaseFront(v);
    }
    const token=v.preparing={};
    import('./museumApproach.js').then(({museumApproach})=>{
      if(v.preparing!==token||!active)return;
      const front=museumApproach(v,origin,ground);
      v.front=front;
      G.three.scene.add(front.group);
      G.sys.climb.addSource(front.store);
    }).catch(error=>{
      if(v.preparing===token)console.warn('[World] Museum frontage unavailable',error);
    }).finally(()=>{if(v.preparing===token)v.preparing=null});
  }
  let room=null,offTravel,readyAt=0,pending=false,ticket=0,active=false;
  const venues=[...authoredVenues(district,galleries),...publicVenues(district),...haasEntry(district)];
  for(const door of district.city.userData.shopEntrances||[]){
    venues.push({id:door.id,tenant:door.name,name:door.name,source:door,
      site:()=>[door.x,door.z],yaw:door.normal-Math.PI/2,radius:1,infoOnly:true});
  }
  venues.push(...westArrivals(district.list,ground));
  // Pick the closest compatible pin for each built-in entrance, independent of map order.
  const claimed=new Set();
  const outlets=district.list.flatMap(h=>h.outlets||[]).filter(s=>s.listing?.node);
  for(const venue of venues){
    if(!venue.tenant||venue.source)continue;
    const [x,z]=venue.site(venue.offset);
    const match=nearestBusiness(venue.tenant,{},outlets,s=>Math.hypot(x-s.x,z-s.z),20);
    if(match&&!claimed.has(match)){
      venue.source=match;
      claimed.add(match);
    }
  }
  // A mapped food business can be visited even without an interior or a menu.
  for(const host of district.list)for(const shop of host.outlets||[]){
    if(!shop.listing?.node||claimed.has(shop))continue;
    const {a,c,nx,nz,yaw,l}=shop.front;
    const shift=shop.theme.type==='coffee'?-.345*Math.min(l-.6,7.4):0;
    venues.push({id:'shop-node-'+shop.listing.node,tenant:shop.name,name:shop.name,source:shop,
      yaw:yaw-Math.PI/2,site:u=>[a+nx*u+nz*shift,c+nz*u-nx*shift],offset:.8,radius:1.25,
      prepare(){
        const plan=shop.eave-ground(a,c)>=3.01&&inferredEntry(host,shop,shop);
        if(plan)Object.assign(this,plan);
        this.infoOnly=!plan;
        this.prepare=null;
      }});
  }
  for(const venue of venues){
    const [x,z]=venue.site(venue.offset);
    venue.x=x;venue.z=z;venue.outward=venue.yaw+Math.PI/2;
    venue.door={id:venue.id,kind:'door',x:origin.x+x,z:origin.z+z,y:0,
      radius:venue.radius,auto:false,enabled:false,use:()=>listing(venue)};
  }
  // Keep a single reusable interaction for nearby ordinary buildings.
  // Candidate records belong to the mounted block and expire with it.
  const plans=new WeakMap();
  const inferred={id:'public-room',inferred:true,radius:1};
  const dynamic=inferred.door={id:inferred.id,kind:'door',radius:inferred.radius,auto:false,enabled:false,use:()=>listing(inferred)};
  const all=[...venues,inferred];
  let searchAt=0;
  function scan(a,b){
    const hits=[];
    function consider(host){
      if((host.x-a)**2+(host.z-b)**2>((host.radius||0)+7)**2)return;
      for(const door of host.interiorDoors??host.doors??[]){
        if(door.stairs||door.gallery)continue;
        const d=(door.x-a)**2+(door.z-b)**2;
        if(d<30&&Number.isFinite(door.normal))hits.push({host,door,d});
      }
      for(const shop of host.outlets||[]){
        if(shop.listing?.node&&district.frame.home)continue;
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
      if(!plans.has(door)){
        let plan=inferredEntry(host,door,shop);
        // Even a narrow shop with no safe interior can have a listing.
        if(shop?.name&&(!plan||shop.eave-ground(shop.front.a,shop.front.c)<3.01)){
          const {a,c,nx,nz,yaw,l}=shop.front;
          const shift=shop.theme.type==='coffee'?-.345*Math.min(l-.6,7.4):0;
          plan={name:shop.name,site:()=>[a+nx*.8+nz*shift,c+nz*.8-nx*shift],outward:yaw,offset:0};
        }
        plans.set(door,plan);
      }
      const plan=plans.get(door);
      if(!plan)continue;
      const [x,z]=plan.site(plan.offset);
      const d=(x-a)**2+(z-b)**2;
      if(d>best||Math.abs(origin.y+ground(x,z)-G.player.pos.y)>2.4)continue;
      // Never offer a door through the back of a wall.
      if((a-x)*Math.sin(plan.outward)+(b-z)*Math.cos(plan.outward)<-.75)continue;
      nearest=plan;source=door;best=d;
    }
    if(!nearest){
      dynamic.available=dynamic.enabled=false;
      if(G.focus===dynamic)G.focus=null;
      return;
    }
    if(inferred.source!==source||!dynamic.available){
      const [x,z]=nearest.site(nearest.offset);
      const tenant=source.front?source.name:null;
      Object.assign(inferred,nearest,{source,x,z,tenant,infoOnly:!nearest.create});
      Object.assign(dynamic,{available:true,radius:tenant?1.25:1,x:origin.x+x,z:origin.z+z});
      prompt(inferred);
    }
  }
  // V&A has a structural opening and sliding doors in northside.js.
  // Door leaves stay on the building. Furnishings exist only during a visit.
  const cafe=venues.find(v=>v.portal);
  let walk=null;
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
    cafe.portal.slide(0);
    clearService();
    walk.dispose();walk=null;offTravel?.();offTravel=null;
    prompt(cafe);
  }
  // Keep the interior and its colliders until the player is outside
  // and both panels finish closing. Reverse smoothly on a quick return.
  function advanceDoor(state,within,distance2,move){
    const now=performance.now();
    const dt=Math.min(80,Math.max(0,now-state.tick));
    state.tick=now;
    const closing=!within&&distance2>3.8**2;
    const t=Math.max(0,Math.min(1,state.travel+(closing?-dt:dt)/350));
    if(t!==state.travel){
      state.travel=t;
      move(t*t*(3-2*t));
    }
    return closing&&t===0;
  }
  function followCafe(a,b){
    if(!walk)return;
    if(!district.frame.home||advanceDoor(walk,insideCafe(),(a-cafe.x)**2+(b-cafe.z)**2,cafe.portal.slide)){
      releaseCafe();
    }
  }
  async function openCafe(id){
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
      cafe.portal.open=true;
      walk.tick=performance.now();walk.travel=0;readyAt=walk.tick+450;
      prompt(cafe);
    }catch(error){
      if(ticket!==id)return;
      cafe.failedSource=cafe;
      releaseCafe();
      console.warn('[World] V&A door unavailable',error);
      emit('toast',{text:'Café unavailable. Try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  function prompt(venue){
    const {door,x,z}=venue;
    const current=room?.venue===venue;
    door.enabled=!!(door.available&&venue.infoOnly&&!venue.prepare);
    door.prompt=(venue.portal?.open||(current&&room.open))?'Close':'Open';
    door.label=venue.name+(venue.inferred?' · Inferred':' · Illustrative');
    if(venue.tenant&&!current&&!venue.portal?.open){
      door.prompt='Visit';
      door.label=venue.tenant;
    }
    door.y=origin.y+(current?room.floor:venue.floor??ground(x,z,true));
    if(G.focus===door)G.focus=null;
  }
  // Keep a single authored room behind its windows for the life of the
  // detailed street view. Only a real approach activates movement and UI.
  let street=null;
  function release(place){
    try{
      place.front?.showRoom(false);
      place.restore?.();
    }finally{place.dispose()}
  }
  function clearStreet(){
    if(!street)return;
    const old=street;street=null;
    old.request.abort();
    if(old.place)release(old.place);
  }
  function leave(park=false){
    ticket++;pending=false;loading?.abort();loading=null;releaseCafe();
    offTravel?.();offTravel=null;
    dynamic.available=dynamic.enabled=false;searchAt=0;
    clearService();
    if(!room){clearStreet();return}
    const old=room;room=null;
    if(old.physics.localSource===localSource)old.physics.localSource=null;
    if(old.inside)G.env.indoors=old.shelter;
    if(park===true&&street?.place===old){
      old.open=old.inside=false;
      old.moveDoor(0);
      old.park?.();
    }else if(street?.place===old)clearStreet();
    else release(old);
    prompt(old.venue);
  }
  // Coordinates relative to the actual wall, not the offset prompt.
  // These hot queries use world metres, like the climb stores.
  function localSource(x,z,y){
    if(!room||!Number.isFinite(y)||y<room.y-(room.drop||0)-1||y>room.y+room.venue.ceiling+.1)return;
    const dx=x-room.x,dz=z-room.z,u=dx*room.c-dz*room.s;
    if(u< -room.venue.depth-.1||u>1.1)return;
    const lateral=dx*room.s+dz*room.c;
    if(u<=0&&room.contains)return room.contains(u,lateral)?room.store:undefined;
    const v=Math.abs(lateral);
    if(v<=(u<=0?room.venue.half+.1:1.2))return room.store;
  }
  function surface(x,z){
    if(!room||!localSource(x,z,G.player.pos.y))return;
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    // Match the level slab at the sill and blend to the existing terrain
    // over the last metre. Do not flatten the street or neighbouring lots.
    if(u<=0)return room.floorAt?.(u,(x-room.x)*room.s+(z-room.z)*room.c,G.player.pos.y)??room.floor;
    if(room.venue.threshold?.gallery==='wallace-atrium')return room.floor;
    return room.floor+(ground(x-origin.x,z-origin.z,true)-room.floor)*u/1.1;
  }
  function inside(){
    if(!room)return false;
    const {x,y,z}=G.player.pos;
    return !!localSource(x,z,y)&&(x-room.x)*room.c-(z-room.z)*room.s<0;
  }
  function reachable(venue){
    const {door}=venue,p=G.player;
    return active&&door.available&&(venue.inferred||venue.remote||district.frame.home)&&G.mode==='play'&&
      !p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.pos.y-door.y)<=3.6&&
      Math.hypot(p.pos.x-door.x,p.pos.z-door.z)<=C.INTERACT_RANGE+door.radius;
  }
  function install(next,venue,floor){
    if(next.dimensions)Object.assign(venue,next.dimensions);
    const [a,b]=venue.site(0),x=origin.x+a,z=origin.z+b,y=origin.y+floor;
    const c=Math.cos(venue.yaw),s=Math.sin(venue.yaw);
    const place=Object.assign(next,{venue,front:venue.front,physics:G.sys.climb.solids,
      x,y,z,c,s,inside:false,open:false});
    try{
      const add=(u,v,w,d,lo,top)=>place.store.add(box(x+c*u+s*v,z-s*u+c*v,
        w/2,d/2,venue.yaw,y+lo,y+top,'smooth',{noGrip:true}));
      for(const sign of [-1,1])add(.43,sign*1.35,1.34,.3,-1,2.76);
      add(.43,0,1.34,2.4,2.76,venue.ceiling);
      place.restore=openThreshold(root,origin,venue,floor,place.windows,venue.remote?district.city:null,place.store);
      place.front?.showRoom(true,place.windows);
      place.moveDoor=t=>{
        place.restore.moveDoor(t);
        // Retire the distant museum proxy as soon as the room's moving
        // panels take over. Restore it when the parked room closes.
        place.front?.passable(t>0);
      };
      place.moveDoor(0);
      G.three.scene.add(place.group);
      return place;
    }catch(error){release(place);throw error}
  }
  function floorAt(venue){
    return venue.floor??venue.front?.y??ground(...venue.site(0),true);
  }
  async function prepareStreet(venue){
    const request=new AbortController(),floor=floorAt(venue);
    const view=street={venue,request,front:venue.front,threshold:venue.threshold};
    try{
      const next=await venue.create(origin,floor,venue.site,venue.yaw,venue.name,request.signal);
      if(view!==street||!active||view.front!==venue.front||view.threshold!==venue.threshold){
        next.dispose();
        if(view===street)clearStreet();
        return;
      }
      view.place=install(next,venue,floor);
    }catch(error){
      if(view!==street)return;
      clearStreet();
      venue.retryAt=performance.now()+15000;
      console.warn('[World] Street view unavailable',error);
    }
  }
  function followStreet(venue){
    if(room||pending||walk)return;
    if(street&&(street.venue!==venue||street.front!==venue.front||street.threshold!==venue.threshold))clearStreet();
    if(venue&&!street&&active&&G.mode==='play'&&!(performance.now()<venue.retryAt)&&
       G.sys.climb.solids.sources.includes(district.climb))void prepareStreet(venue);
  }
  async function enter(venue,id){
    try{
      if(street?.venue!==venue)clearStreet();
      let place=street?.place;
      if(!place){
        const floor=floorAt(venue),request=loading=new AbortController();
        const next=await venue.create(origin,floor,venue.site,venue.yaw,venue.name,request.signal);
        if(loading===request)loading=null;
        if(ticket!==id||!reachable(venue)||!G.player.grounded||!G.sys.climb.solids.sources.includes(district.climb)){
          next.dispose();return;
        }
        place=install(next,venue,floor);
        if(venue.authored)street={venue,request,place,front:venue.front,threshold:venue.threshold};
      }
      room=place;
      remember();
      room.open=true;
      room.travel=0;room.tick=performance.now();
      room.physics.localSource=localSource;
      prompt(venue);
      readyAt=room.tick+400;
      if(G.player.ride)G.sys.mount.dismount();
      offTravel=on('player:teleport',leave);
    }catch(error){
      if(ticket!==id)return;
      venue.failedSource=venue.source??venue;
      leave();
      console.warn('[World] Could not open interior',error);
      emit('toast',{text:'Interior unavailable. Please try again.',kind:'warn'});
    }finally{if(ticket===id)pending=false}
  }
  // The only interactable in a walk-in shop is the physical till.
  const service={id:'shop-register',kind:'door',auto:false,enabled:false,radius:0,
    prompt:'Visit',use:()=>service.enabled&&atTill()&&showBusiness(room?.venue??cafe)};
  function clearService(){
    service.enabled=false;
    if(G.focus===service)G.focus=null;
  }
  function atTill(){
    const place=room??walk,p=G.player.pos;
    if(!place?.till||!(room?inside():insideCafe()))return false;
    const [x,z]=place.till;
    return Math.abs(p.y-origin.y-place.floor)<1.8&&
      (p.x-origin.x-x)**2+(p.z-origin.z-z)**2<=2.35**2;
  }
  function updateService(){
    const venue=room?.venue??cafe;
    if(!venue?.tenant||!atTill()){clearService();return}
    const place=room??walk,[x,z]=place.till;
    service.x=origin.x+x;service.z=origin.z+z;service.y=origin.y+place.floor;
    service.label=venue.tenant;
    service.enabled=true;
  }
  function showBusiness(venue){
    if(!venue?.tenant||G.mode!=='play')return false;
    const source=venue.source;
    const info={...source?.listing,kind:source?.kind??source?.listing?.kind,style:source?.style??source?.listing?.style,
      theme:source?.theme?.type??(venue.create===createCafe?'coffee':undefined)};
    emit('menu:open',{menu:'storefront',arg:storefront(venue.tenant,null,venue.inferred,
      info,district.frame.coords(venue.x,venue.z))});
    return true;
  }
  function listing(venue){
    return venue.infoOnly&&venue.door.enabled&&reachable(venue)&&showBusiness(venue);
  }
  function approach(venue){
    if(venue.failedSource){
      if(venue.failedSource===(venue.portal?venue:venue.source??venue)&&reachable(venue))return;
      venue.failedSource=null;
    }
    if((street?.venue===venue&&!street.place)||(venue.remote&&!venue.front))return;
    if(pending||room||walk||!venue.door.available||!G.player.grounded||
       (venue.infoOnly&&!venue.prepare)||performance.now()<readyAt||!reachable(venue))return;
    const {door,yaw,offset}=venue,p=G.player.pos;
    const dx=p.x-door.x,dz=p.z-door.z,c=Math.cos(yaw),s=Math.sin(yaw);
    const u=dx*c-dz*s+offset;
    if(u<-.35||u>(venue.authored?3.75:2.7)||Math.abs(dx*s+dz*c)>1.18||Math.abs(p.y-door.y)>1.5)return;
    if(venue.prepare){
      venue.prepare();
      prompt(venue);
      if(venue.infoOnly)return;
    }
    pending=true;
    readyAt=performance.now()+1500;
    if(venue.portal){clearStreet();void openCafe(++ticket)}
    else void enter(venue,++ticket);
  }
  function activate(){
    active=true;
    if(!G.interactables.includes(service))G.interactables.push(service);
    for(const venue of all){
      if(venue!==inferred)prompt(venue);
      if(!G.interactables.includes(venue.door))G.interactables.push(venue.door);
    }
  }
  function deactivate(){
    active=false;leave();
    for(const venue of venues)if(venue.remote)releaseFront(venue);
    const index=G.interactables.indexOf(service);
    if(index>=0)G.interactables.splice(index,1);
    for(const {door} of all){
      door.available=door.enabled=false;
      if(G.focus===door)G.focus=null;
      const i=G.interactables.indexOf(door);
      if(i>=0)G.interactables.splice(i,1);
    }
  }
  function update(a,b){
    followCafe(a,b);
    if(room){
      const within=inside();
      room.update?.(within);
      if(within&&!room.inside)room.shelter=G.env.indoors;
      if(within)G.env.indoors=true;
      else if(room.inside)G.env.indoors=room.shelter;
      room.inside=within;
      if(!room.venue.inferred&&!room.venue.remote&&!district.frame.home)leave();
      else if(advanceDoor(room,within||room.retain?.(),(a-room.venue.x)**2+(b-room.venue.z)**2,room.moveDoor))leave(true);
    }
    let nearest,best=Infinity;
    for(const venue of venues){
      if(venue.bind){
        if(!district.frame.home||!venue.bind()){
          venue.door.enabled=venue.door.available=false;
          continue;
        }
        venue.door.x=origin.x+venue.x;
        venue.door.z=origin.z+venue.z;
      }
      if(venue.remote&&(venue.frame!==district.frame.ox||venue.frameZ!==district.frame.oz)){
        releaseFront(venue);
        venue.frame=district.frame.ox;venue.frameZ=district.frame.oz;
        [venue.x,venue.z]=venue.site(venue.offset);
        venue.door.x=origin.x+venue.x;
        venue.door.z=origin.z+venue.z;
      }
      const {door,x,z}=venue;
      const d2=(x-a)**2+(z-b)**2;
      if(venue.remote)approachFront(venue,d2);
      if(venue.authored&&(!venue.remote||venue.front)){
        // Match the high-detail street tier with a margin on departure.
        // Prefer the resident room in overlapping bands to avoid churn.
        const current=street?.venue===venue;
        if(d2<(current?132**2:110**2)){
          const score=current?d2*.75:d2;
          if(score<best){nearest=venue;best=score}
        }
      }
      const enabled=(venue.remote?!district.frame.home:district.frame.home)&&(room?venue===room.venue:d2<144);
      if(enabled&&venue.remote&&!room)door.y=origin.y+ground(x,z,true);
      if(enabled!==door.available){
        door.available=enabled;
        prompt(venue);
      }
      if(enabled)approach(venue);
    }
    followStreet(nearest);
    updateService();
    if(walk){dynamic.available=dynamic.enabled=false;return false}
    if(!room){
      if(!pending&&performance.now()>=searchAt){
        searchAt=performance.now()+300;
        if(G.player.grounded&&!G.player.deck&&!G.player.seat&&
           !venues.some(v=>(v.remote?!district.frame.home:district.frame.home)&&(v.x-a)**2+(v.z-b)**2<(v.source?.listing?.node?9:36)))scan(a,b);
        else dynamic.available=dynamic.enabled=false;
      }
      return false;
    }
    dynamic.enabled=false;
    return room.inside;
  }
  function entrance(name){
    const venue=venues.find(v=>v.tenant&&(v.tenant===name||v.name===name));
    if(!venue)return;
    return {x:venue.x,z:venue.z,normal:venue.outward,approach:venue.approach??3.25,pitch:.13};
  }
  return {activate,deactivate,update,leave,entrance,insideCafe,surface,inside,
    artView:aspect=>room?.artView?.(aspect),
    get museum(){return room?.venue.gallery},
    get inTower(){return !!room?.venue.threshold?.stairs},
    get sheltered(){return !!room?.inside},get activeDoor(){return !!room||!!walk}};
}
