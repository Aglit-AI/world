import {stats as releaseStats} from '../../../rendering/quality/release.js';
import {compileRoom} from '../../../characters/look/streamLighting.js';
import {indoorBoom} from '../../../mechanics/move/indoorBoom.js';
import {illuminateRoom} from './roomLamps.js';
import {moffittApproach,moffittContacts} from './moffittDoors.js';
import {shopDoorOffset} from './shops.js';
import {stockEntry} from './stockRoom.js';
import {entryInside,fitEntry,landingHeight} from './entryFit.js';
import * as T from 'three';
import {storefront} from '../food/business.js';
import {nearestBusiness} from '../food/businessMatch.js';
import {C,G,emit,on} from '../../../core.js';
import {addBench} from '../benches.js';
import {connectEntry} from './uscDoor.js';
import {leaveyLanding} from './uscLeaveyPlans.js';
import {bovardFoot} from './uscBovardPlans.js';
import {streetBudget} from '../streets/streetBudget.js';
import {recordCost} from '../../../rendering/quality/index.js';
import {openThreshold} from './openThreshold.js';
import {scenicHost,scenicVenue} from './hewlettScenic.js';
import {playhouse} from './playhouseFoyer.js';
import {box,createStore,createSolids,covers,surfaceOf} from '../../../mechanics/climb/solids.js';
import {amazonName,amazonSite} from './mlk.js';
import {storeSite,storeYaw,joinRoom} from './mlkEntries.js';
import {layout as unionLayout,unionDoor} from './mlkPlan.js';
import {unionSite,unionYaw} from './sproulFootprints.js';
import {haasEntry} from './haasFoyer.js';

// Middle of the clear bay between Upper Sproul columns 5 and 6.
const site=(u,v=0)=>unionSite(u,unionDoor+v);
async function lobby(...args){
  return (await import('./mlkLobby.js')).unionLobby(...args);
}

async function createCafe(...args){
  const cafeRoom=globalThis.worldPreview?.cafeRoom??(await import('./cafeRoom.js')).cafeRoom;
  // The loader's sixth argument is an AbortSignal. Only the structural
  // walk-through cafe passes a literal true in this slot.
  return cafeRoom(...args.slice(0,5),args[5]===true);
}
import {vlsbApproach,microApproach,movingEntries as vlsbDoors} from './vlsbCourt.js';
import {coryEntry} from './coryHall.js';
function publicVenues(district,root){
  const venues=[{id:'mlk-lobby',name:'MLK Student Union',site,yaw:unionYaw,authored:true,protected:true,detailTier:1,
    depth:unionLayout.depth,half:unionLayout.half,
    ceiling:9.8,radius:2.8,offset:.5,exit:'Upper Sproul',create:lobby},
    // The public pickup floor has its own threshold on Upper Sproul.
    {id:'mlk-amazon',name:amazonName,site:amazonSite,yaw:unionYaw,authored:true,protected:true,detailTier:1,
      depth:10.6,half:7.25,opening:3.75,ceiling:3.85,radius:2.4,offset:.5,exit:'Upper Sproul',
      async create(...args){return (await import('./mlkAmazon.js')).pickupRoom(...args)}}];
  venues.push({id:'mlk-store',name:'Cal Student Store',site:storeSite,yaw:storeYaw,authored:true,protected:true,
    detailTier:1,depth:8,half:7.15,ceiling:3.3,radius:2.4,offset:.5,exit:'Bancroft Way'});
  for(const v of venues){
    // Lower Sproul mounts its permanent pairs directly on the district root.
    // Wait for the physical sill before offering a room to the resident queue.
    const create=v.create;
    v.doorType='hinged';v.glazedEntry=true;
    v.bind=()=>{
      if(v.threshold)return true;
      const pair=root.children.find(node=>node.unionEntry?.id===v.id)?.unionEntry;
      if(!pair)return false;
      v.threshold=pair;
      v.floor=pair.floor;
      return true;
    };
    v.create=async(...args)=>{
      const pair=v.threshold;
      if(!create)return pair.create();
      args[1]=pair.floor;
      return joinRoom(await create(...args),pair);
    };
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

// Residency controls timing only. No doorway can synthesize a room.
const residentFloors=typeof location!=='undefined'&&location.hostname==='world.dev.aglit.ai'&&
  new URLSearchParams(location.search).get('residentInteriors')!=='0';
function registeredEntry(b,door){
  const {x,z,normal}=door;
  if(!Number.isFinite(x+z+normal)||b.height<3||!b.rim?.length)return;
  const nx=Math.sin(normal),nz=Math.cos(normal);
  const site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
  if(door.campusRoom?.create&&Number.isFinite(door.y)){
    return {...door.campusRoom,site,yaw:normal-Math.PI/2,outward:normal,floor:door.y,
      offset:.8,radius:1,inferred:true,glazedEntry:true,previewGlass:true,
      doorType:door.doorType,exit:door.side};
  }
  if(b.name==='Alumni House'&&door.id==='cal-alumni-south'&&door.primary&&
      Number.isFinite(door.y)&&Math.hypot(x+311,z-268.3)<.25){
    const inside=entryInside(b,site);
    for(const d of [.25,3.65,7.2])for(const v of [-23.2,-8.5,-4,0,4.2])
      if(!inside(-d,v))return;
    return {name:b.name,site,floor:door.y,yaw:normal-Math.PI/2,outward:normal,
      depth:7,half:4,ceiling:3.22,offset:.8,radius:1,exit:'South entrance',
      inferred:true,portico:true,glazedEntry:true,previewGlass:true,doorType:'hinged',
      async create(origin,floor,site,yaw){
        const {alumniReception}=await import('./alumniHouse.js');
        return alumniReception(origin,floor,site,yaw);
      }};
  }
  if(door.clinic&&door.id==='cal-minor-clinic'){
    return {name:b.name,site,yaw:normal-Math.PI/2,outward:normal,floor:door.y,
      depth:door.clinic.depth,half:door.clinic.half,ceiling:3.22,offset:.8,radius:1,
      inferred:true,portico:true,doorType:door.doorType,glazedEntry:true,previewGlass:true,
      exit:'South entrance',create:door.clinic.create};
  }
  if(door.officeLobby&&Number.isFinite(door.y)&&door.createLobby){
    return {name:door.shopName??b.name,site,yaw:normal-Math.PI/2,outward:normal,floor:door.y,
      depth:8,half:4,ceiling:3.75,offset:.8,radius:1,inferred:true,
      exit:door.shopName?(door.street??'Third Street'):door.id==='sf-third-1455'?'Pierpoint Lane':door.id==='sf-third-1515'?'Third Street':'Foundry Square',
      doorType:'hinged',glazedEntry:true,create:door.createLobby};
  }
  if(b.name==='South Hall'&&door.id==='cal-south-main'&&door.southRoom&&Number.isFinite(door.y)){
    return {name:b.name,site,floor:door.y,yaw:normal-Math.PI/2,outward:normal,
      doorType:'hinged',portico:true,glazedEntry:true,previewGlass:true,
      depth:12.4,half:4.75,ceiling:4.7,offset:.8,radius:1,exit:'East porch',inferred:true,
      async create(origin,floor,site,yaw){
        const {southVisit}=await import('./southHall.js');
        return southVisit(origin,floor,site,yaw,door);
      }};
  }
  if(b.name==='McLaughlin Hall'&&door.id==='cal-mclaughlin-main'&&door.gladePair&&Number.isFinite(door.y)){
    return {name:b.name,site,floor:door.y,yaw:normal-Math.PI/2,outward:normal,
      doorType:'hinged',portico:true,glazedEntry:true,previewGlass:true,
      depth:7,half:2.55,ceiling:3.22,offset:.8,radius:1,exit:'Outside',inferred:true,
      async create(origin,floor,site,yaw){
        const {mclaughlinLobby}=await import('./mclaughlinLobby.js');
        return mclaughlinLobby(origin,floor,site,yaw,door.gladePair);
      }};
  }
  if(b.name==='Durant Hall'&&door.id==='cal-durant-west'&&door.durantLeaf&&Number.isFinite(door.y)){
    return {name:b.name,site,floor:door.y,yaw:normal-Math.PI/2,outward:normal,
      doorType:'hinged',portico:true,glazedEntry:true,previewGlass:true,
      depth:19.55,half:10.95,ceiling:2.83,offset:.8,radius:1,exit:'West plaza',inferred:true,
      async create(origin,floor,site,yaw){
        const {durantLobby}=await import('./durantLobby.js');
        return durantLobby(origin,floor,site,yaw,door);
      }};
  }
  if(b.name==='Haviland Hall'&&door.entranceId==='cal-haviland-west'&&door.primary&&
      Number.isFinite(door.havilandSill)&&typeof door.setEntranceProgress==='function'){
    return {name:b.name,site,floor:door.havilandSill,yaw:normal-Math.PI/2,outward:normal,
      doorType:'hinged',portico:true,glazedEntry:true,previewGlass:true,
      depth:12.55,half:2.05,ceiling:3.24,offset:.8,radius:1,exit:'West steps',inferred:true,
      async create(origin,floor,site,yaw){
        const {havilandHall}=await import('./havilandHall.js');
        return havilandHall(origin,floor,site,yaw);
      }};
  }
  // Hesse north level-one entrance. Side bays are service egress only.
  if(b.name==='Hesse Hall'&&door.primary&&Number.isFinite(door.hesseSill)){
    return {name:b.name,site,floor:door.hesseSill,yaw:normal-Math.PI/2,outward:normal,
      doorType:'hinged',portico:true,glazedEntry:true,previewGlass:true,
      depth:31.6,half:1.88,ceiling:3.18,offset:.8,radius:1,exit:'Outside',inferred:true,
      async create(origin,floor,site,yaw){
        const {hesseHall}=await import('./hesseHall.js');
        return hesseHall(origin,floor,site,yaw);
      }};
  }
  // McCone ground level. Use the actual stair and ramp landing rather
  // than the terrain beneath it. West and service doors stay separate.
  if(b.name==='McCone Hall'&&door.primary&&door.glazedEntry&&
      door.entranceId==='cal-mccone-south'&&Number.isFinite(door.havilandSill)&&door.setEntranceProgress){
    return {name:b.name,site,floor:door.havilandSill,yaw:normal-Math.PI/2,outward:normal,
      doorType:door.doorType,permanentArrival:true,portico:true,glazedEntry:true,previewGlass:true,
      depth:74.2,half:2.18,ceiling:3.07,offset:.8,radius:1,exit:'Outside',inferred:true,
      async create(origin,floor,site,yaw){
        const {mcconeHall}=await import('./mcconeHall.js');
        return mcconeHall(origin,floor,site,yaw);
      }};
  }
  // The fitted west sill and its raised landing supersede the survey ring.
  if(b.name==='Evans Hall'&&door.evansWest===true&&door.glazedEntry===true&&Number.isFinite(door.y)){
    return {name:b.name,site,floor:door.y,yaw:normal-Math.PI/2,outward:normal,
      doorType:door.doorType??'unknown',portico:true,glazedEntry:true,previewGlass:true,
      depth:32.15,half:3.8,ceiling:3.23,offset:.8,radius:1,exit:'Outside',inferred:true,
      async create(origin,floor,site,yaw){
        const {evansHall}=await import('./evansHall.js');
        return evansHall(origin,floor,site,yaw);
      }};
  }
  // Exact entrance IDs only. Footprint checks validate a dedicated model,
  // never authorize an interior for an unrelated door.
  if(!['usc-leavey-front','usc-bovard-east','usc-doheny-front','usc-bovard-front','hewlett-scenic-r2'].includes(door.id))return;
  const inside=entryInside(b,site);
  if(inside(.6,0)||!inside(-.65,0))return;
  if(door.id==='usc-leavey-front'){
    // Require the approach, the entire cross hall and the study bay to
    // fit this exact streamed ring before offering a continuous entrance.
    for(const [v0,v1,d0,d1] of [[-2.02,2.02,.2,1.2],[-1.7,1.7,1.2,14],[1.7,15,4,9],[15,22.4,4,18]]){
      for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)
        if(!inside(-d0-(d1-d0)*i/10,v0+(v1-v0)*j/10))return;
    }
    let core=true;
    for(const [a,d0,d1] of [[2.65,13,18.8],[1.35,18.8,22.4]]){
      for(let i=0;i<=12;i++)for(const v of [-a,0,a])
        if(!inside(-d0-(d1-d0)*i/12,v))core=false;
    }
    let landing=core;
    if(core)for(let i=0;i<=8;i++)for(const v of [-leaveyLanding.half,0,leaveyLanding.half]){
      const {start,end}=leaveyLanding;
      if(!inside(-start-(end-start)*i/8,v))landing=false;
    }
    return {name:b.name,site,doorType:'unknown',yaw:normal-Math.PI/2,outward:normal,
      depth:landing?leaveyLanding.end:core?22.4:18,half:22.4,ceiling:3.25,offset:.8,radius:1,inferred:true,
      exit:'Entrance Pavilion',async create(origin,floor,site,yaw){
        const {leaveyRooms}=await import('./uscLeaveyRooms.js');
        return connectEntry(door,leaveyRooms(origin,floor,site,yaw,core,landing,door.leaveyGround));
      }};
  }
  if((door.id==='usc-bovard-east'||door.id==='usc-doheny-front'||door.id==='usc-bovard-front')){
    const bovard=door.id!=='usc-doheny-front',half=bovard?4.4:4,depth=bovard?12:13;
    for(let d=1;d<=depth;d++)if(!inside(-d,0)||!inside(-d,half)||!inside(-d,-half))return;
    let branches=bovard;
    if(branches)for(const sign of [-1,1]){
      for(let i=0;i<=12;i++)for(const depth of [9.4,11,12.7])
        if(!inside(-depth,sign*(4.4+6.1*i/12)))branches=false;
      for(let i=0;i<=10;i++)for(const v of [5.8,6.75,7.7])
        if(!inside(-4.5-4.9*i/10,sign*v))branches=false;
      const {across,depth:axis,width}=bovardFoot;
      for(const v of [7.7,8,across+.18])for(const offset of [-1,0,1])
        if(!inside(-axis+offset*(width/2+.18),sign*v))branches=false;
    }
    // Cover Bovard's occupied rectangles, including notches and courtyard rings.
    let audience=branches&&b.height>=13.5;
    if(audience){
      const start=bovardFoot.across,turn=start+4.65,end=turn+1.85;
      const boxes=[[-4.4,4.4,0,9.4],[-10.5,10.5,9.4,12.7],
        [-13.3,13.3,12.7,31.8],[-7.8,7.8,31.8,33.51]];
      // Mirror the vestibule, upper deck, stair room, turn slab and three walls.
      for(const [a,c,d,e] of [[5.8,7.7,4.5,9.4],[5.8,start,5.42,9.4],
        [start,end,5.5,9.22],[turn,end,5.48,9.24],[5.87,14.67,5.34,5.5],
        [14.56,14.74,5.39,9.33],[turn,end,9.235,9.385],
        [7.7,start+.18,bovardFoot.depth-bovardFoot.width/2-.18,bovardFoot.depth+bovardFoot.width/2+.18]])
        boxes.push([a,c,d,e],[-c,-a,d,e]);
      // Invert site(-d,v) once. An inside centre suffices if no rim edge
      // enters the open rectangle. Allow tangency at the entrance threshold.
      const rings=b.rim.map(r=>r.map(([X,Z])=>[(Z-z)*nx-(X-x)*nz,(x-X)*nx+(z-Z)*nz]));
      audience=boxes.every(([l,r,n,f])=>{
        const v=(l+r)/2,d=(n+f)/2,eps=1e-7;
        if(!inside(-d,v))return false;
        for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [a,b0]=ring[j],[c,e]=ring[i],dx=c-a,dy=e-b0;
          if(Math.max(a,c)<=l+eps||Math.min(a,c)>=r-eps||
             Math.max(b0,e)<=n+eps||Math.min(b0,e)>=f-eps)continue;
          // Remaining separating axis is the edge normal.
          if(Math.abs((v-a)*dy-(d-b0)*dx)<
             (r-l-2*eps)*Math.abs(dy)/2+(f-n-2*eps)*Math.abs(dx)/2)return false;
        }
        return true;
      });
    }
    let extended=!bovard;
    // Keep the shorter arrival in simplified tiles missing either wing.
    if(extended)for(const [left,right,near,far] of [[-4,4,13,19],[-20.4,14.8,10,15.2],[5,14.8,15.2,21.8]]){
      for(let i=0;i<=24;i++)for(let j=0;j<=6;j++)
        if(!inside(-near-(far-near)*j/6,left+(right-left)*i/24))extended=false;
    }
    // No through-route if either glazed span was lost to tile simplification.
    let reading=!!(extended&&door.reference?.side&&door.reference?.end);
    if(reading)for(const [left,right,near,far] of [[-20.4,-15.4,15.2,20.2],[-25.6,-11,20.2,64]]){
      for(let i=0;i<=10;i++)for(let j=0;j<=24;j++)
        if(!inside(-near-(far-near)*j/24,left+(right-left)*i/10))reading=false;
    }
    return {name:b.name,site,doorType:'unknown',yaw:normal-Math.PI/2,outward:normal,
      depth:audience?33.5:branches?12.7:extended?21.8:depth,half:audience?14.75:branches?10.5:extended?20.4:half,ceiling:audience?13.5:bovard?5.4:reading?10.5:7,offset:.8,radius:1,inferred:true,
      exit:bovard?'Trousdale Parkway':'Alumni Park',
      async create(...args){
        const [{uscArrival},hall]=await Promise.all([
          import('./uscArrival.js'),audience?import('./bovardHouse.js'):null
        ]);
        const house=hall?.house??null;
        const room=uscArrival(...args.slice(0,4),bovard,extended,reading,branches,door.id==='usc-bovard-east',house);
        return connectEntry(door,room);
      }};
  }
  if(door.id==='hewlett-scenic-r2'&&scenicHost(b)&&nx<-.95){
    const fit=fitEntry(inside,false);
    if(!fit||fit.depth<12||fit.best<6)return;
    return {name:'Hewlett Library',site,doorType:door.doorType??'unknown',
      yaw:normal-Math.PI/2,outward:normal,depth:12,half:6,ceiling:3.5,
      offset:.8,radius:1,exit:'Scenic Avenue',inferred:true,
      async create(...args){
        const {hewlettReading}=await import('./hewlettReading.js');
        return hewlettReading(...args);
      }};
  }
}

// Hand-built interiors share the exterior's real door frame, including the
// threshold elevation. A Maps result is an approach on the pavement.
// Keep the room and its host on the same pinned build.
async function currentRoom(origin,floor,site,yaw,assemble,prepareWindows){
  const {doeReadingRoom}=await import('./doeReadingRoom.js');
  return doeReadingRoom(origin,floor,site,yaw,{G,T,box,createStore,createSolids,assemble,prepareWindows});
}

function authoredVenues(district,sites,ground){
  const venues=[];
  // The district streams the baked walls after the pilot starts. Keep
  // only the authored hosts and bind to their live threshold on mount.
  for(const host of district.list){
    if(scenicHost(host)){
      venues.push(scenicVenue(host,registeredEntry));
      continue;
    }
    if(host.campusArt?.id===61 && host.name==='Zellerbach Playhouse'){
      venues.push(playhouse(host));
      continue;
    }
    const wing=host.name==='Moffitt Undergraduate Library'?29:host.name==='Bancroft Library'?22:
      host.name==='C V Starr East Asian Library'?11:host.name==='Wheeler Hall'?122:0;
    const id=wing?'campus-slot-'+wing:host.name==='Doe Memorial Library'?'cal-doe-main':
      host.name==='The Campanile (Sather Tower)'?'cal-sather-north':
      host.name==='Valley Life Sciences Building'?'cal-vlsb-north':
      host.name==='Hearst Memorial Mining Building'?'cal-hmmb-south':null;
    if(!id)continue;
    const venue={id,wing,name:host.name,authored:true,host,offset:.78,radius:1.75,yaw:0,
      site:()=>[host.x,host.z],
      bind(){
        const doe=id==='cal-doe-main';
        const door=doe?host.entry:host.doors?.find(d=>wing===11?d.id===id&&d.primary:wing?d.primary:d.id===id);
        if(doe&&(door?.id!==id||!Number.isFinite(host.landing)))return false;
        if(!door)return false;
        if(this.threshold===door)return true;
        const {x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
        this.threshold=door;
        this.site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
        this.yaw=normal-Math.PI/2;this.outward=normal;
        this.floor=door.y;this.doorType=door.doorType??'unknown';
        [this.x,this.z]=this.site(this.offset);
        if(wing===122){
          this.floor=host.landing??door.y;
          Object.assign(this,{depth:39.7,half:18,ceiling:7.2,drop:2.88,doorType:'hinged',
            async create(origin,floor,site,yaw,name,signal,assemble){
              const {wheelerHall}=await import('./wheelerHall.js');
              return wheelerHall(origin,floor,site,yaw,{T,box,createStore,createSolids,env:G.env,
                panes:door.wheelerPanes,assemble});
            }});
        }else if(wing){
          const [depth,half,ceiling]=wing===11?[58.77,13.37,10.65]:wing===22?[12,4,4.45]:wing===29?[22,16,12.12]:[10,9.5,3.5];
          Object.assign(this,{depth,half,ceiling,
            async create(origin,floor,site,yaw,name,signal,assemble){
              const {libraryWing}=await import('./libraryWing.js');
              return libraryWing(wing,origin,floor,site,yaw,{T,box,createStore,createSolids,assemble,moffittGround:wing===29?ground:null});
            }});
        }else if(doe){
          this.floor=host.landing;
          Object.assign(this,{depth:33.7,half:33.2,ceiling:21.5,
            async create(origin,floor,site,yaw,name,signal,assemble,prepareWindows){
              return currentRoom(origin,floor,site,yaw,assemble,prepareWindows);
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
  venue.create=async(origin,floor,site,yaw,name,signal,assemble)=>{
    const {walkGallery}=await import('./museumRooms.js');
    return walkGallery(gallery,origin,floor,site,yaw,signal,venue.threshold,assemble);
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
    if(residents.has(v))retire(residents.get(v));
    v.front.dispose();v.front=null;
  }
  function approachFront(v,d2){
    if(d2>94*94||district.frame.home){
      if(room?.venue!==v)releaseFront(v);
      return;
    }
    if(v.preparing||d2>76*76||room?.venue===v||performance.now()<v.frontRetryAt)return;
    const [x,z]=v.site(0);
    if(v.front){
      if(v.front.gradeCurrent?.()??(Math.abs(ground(x,z,true)-v.front.y)<.22))return;
      releaseFront(v);
    }
    const token=v.preparing={};
    import('./museumApproach.js').then(({museumApproach})=>{
      if(v.preparing!==token||!active)return;
      const front=museumApproach(v,origin,ground);
      v.frontRetryAt=0;
      v.front=front;
      G.three.scene.add(front.group);
      G.sys.climb.addSource(front.store);
    }).catch(error=>{
      if(v.preparing===token){
        // Failed module imports can stay rejected for the life of a tab.
        v.frontRetryAt=performance.now()+30000;
        console.warn('[World] Museum frontage unavailable',error);
      }
    }).finally(()=>{if(v.preparing===token)v.preparing=null});
  }
  let room=null,offTravel,readyAt=0,pending=false,ticket=0,active=false;
  const venues=[...authoredVenues(district,galleries,ground),...publicVenues(district,root),...haasEntry(district)];
  const doeEntry=venues.find(v=>v.id==='cal-doe-main');
  const miningEntry=venues.find(v=>v.id==='cal-hmmb-south');
  const mallEntry=venues.find(v=>v.gallery?.mallCourt);
  for(const door of district.city.userData.shopEntrances||[]){
    venues.push({id:door.id,tenant:door.name,name:door.name,source:door,
      site:()=>[door.x,door.z],yaw:door.normal-Math.PI/2,radius:1,infoOnly:true});
  }
  venues.push(...coryEntry(district,ground));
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
  // A map listing exposes details only. It never creates a room.
  for(const host of district.list)for(const shop of host.outlets||[]){
    if(!shop.listing?.node||claimed.has(shop))continue;
    const {a,c,nx,nz,yaw,l}=shop.front;
    const shift=shopDoorOffset(shop);
    venues.push({id:'shop-node-'+shop.listing.node,tenant:shop.name,name:shop.name,source:shop,
      infoOnly:true,yaw:yaw-Math.PI/2,site:u=>[a+nx*u+nz*shift,c+nz*u-nx*shift],offset:.8,radius:1.25});
  }
  for(const venue of venues){
    const [x,z]=venue.site(venue.offset);
    venue.x=x;venue.z=z;venue.outward=venue.yaw+Math.PI/2;
    venue.door={id:venue.id,kind:'door',x:origin.x+x,z:origin.z+z,y:0,
      radius:venue.radius,auto:false,enabled:false,use:()=>listing(venue)};
  }
  // One reusable interaction for registered plans and business details.
  // Candidate records belong to the mounted block and expire with it.
  const plans=new WeakMap();
  const inferred={id:'public-room',inferred:true,radius:1};
  const dynamic=inferred.door={id:inferred.id,kind:'door',radius:inferred.radius,auto:false,enabled:false,use:()=>listing(inferred)};
  const all=[...venues,inferred];
  // Window visibility follows the occupied wall, independently of the
  // door prompt. Measure only on the exterior side of a fitted window.
  function streetDistance(plan,a,b,x,z){
    const dx=a-x,dz=b-z;
    const nx=Math.sin(plan.outward),nz=Math.cos(plan.outward);
    const normal=dx*nx+dz*nz,tangent=Math.max(0,Math.abs(dz*nx-dx*nz)-(plan.half||0));
    let distance=normal>=-.95?normal*normal+tangent*tangent:Infinity;
    for(const p of plan.sideWindows||[]){
      const u=a-p.x,v=b-p.z;
      if(u*p.nx+v*p.nz>=-.25)distance=Math.min(distance,u*u+v*v);
    }
    return distance;
  }
  let searchAt=0;
  function planFor(host,door,shop){
    if(!plans.has(door)){
      let plan=shop?null:registeredEntry(host,door);
      if(!plan&&!shop&&door.stock)
        plan=stockEntry(host,door,district.frame.coords(door.x,door.z),ground);
      if(plan?.create&&!shop&&!door.id&&plan.floor==null){
        const level=landingHeight(plan.site,origin,district.climb,ground(...plan.site(0),true));
        if(level!=null){plan.floor=level;plan.portico=true}
      }
      // Even a narrow shop with no safe interior can have a listing.
      if(shop?.name){
        const {a,c,nx,nz,yaw,l}=shop.front;
        const shift=shopDoorOffset(shop);
        plan={name:shop.name,site:()=>[a+nx*.8+nz*shift,c+nz*.8-nx*shift],outward:yaw,offset:0};
      }
      plans.set(door,plan);
    }
    return plans.get(door);
  }
  // One inventory for both entry and background assembly. A whole-building
  // venue owns its host even if the map publishes copies of its threshold.
  const ownedHosts=new Set(venues.filter(v=>v.host&&typeof v.host==='object').map(v=>v.host));
  const hasFloor=host=>host.mountedFloor||host.campusArt?.mapAt||ownedHosts.has(host);
  function roomDoors(host){
    if(hasFloor(host))return [];
    const doors=host.interiorDoors??host.doors??[];
    return doors.filter(d=>Number.isFinite(d.normal)&&!d.stairs&&!d.gallery&&(
      d.stock&&!host.outlets?.length&&!host.interiorDoors&&!d.booked&&!d.listing&&
        !venues.some(v=>v.source===d||v.threshold===d||v.host===host)||
      d.campusRoom?.create||d.id==='cal-alumni-south'||d.clinic||d.officeLobby||d.entranceId==='cal-haviland-west'||
      d.southRoom||d.id==='cal-durant-west'||d.evansWest||d.primary&&(Number.isFinite(d.hesseSill)||host.name==='McCone Hall')||
      ['usc-leavey-front','usc-bovard-east','usc-doheny-front','usc-bovard-front','cal-mclaughlin-main'].includes(d.id)));
  }
  function scan(a,b){
    const hits=[];
    function consider(host){
      if((host.x-a)**2+(host.z-b)**2>((host.radius||0)+13)**2)return;
      if(scenicHost(host)||host.name==='Wheeler Hall')return;
      for(const door of roomDoors(host)){
        // Secondary Evans landings select the west resident, never another
        // copy of the floor stack. Only the approach pose varies.
        if(door.evansWest)for(const landing of door.evansLandings??[]){
          const d=(landing.x-a)**2+(landing.z-b)**2;
          if(d<144)hits.push({host,door,landing,d});
        }
        // Alternate approaches use the same registered owner and floor stack.
        if(door.id==='cal-davis-west'&&host.name==='Davis Hall'&&door.campusRoom?.create){
          const landing=door.davisEast;
          if(landing&&landing.id==='cal-davis-east'&&host.doors?.includes(landing)){
            const d=(landing.x-a)**2+(landing.z-b)**2;
            if(d<144)hits.push({host,door,landing,d});
          }
        }
        if(door.officeTwin){
          const q=door.officeTwin,d=(q.x-a)**2+(q.z-b)**2;
          if(d<225)hits.push({host,door,twin:q,d});
        }
        const d=(door.x-a)**2+(door.z-b)**2;
        if((d<30||d<625&&door.returnPanes?.length||d<225&&(door.glazedEntry||door.streetPanes?.length))&&Number.isFinite(door.normal))hits.push({host,door,d});
      }
      for(const shop of host.outlets||[]){
        if(!shop.listing?.node||district.frame.home&&district.list.includes(host))continue;
        const {a:x,c:z}=shop.front;
        const d=(x-a)**2+(z-b)**2;
        if(d<225)hits.push({host,door:shop,shop,d});
      }
    }
    if(district.frame.home){
      for(const host of district.list)consider(host);
      for(const host of district.edgeShells||[])if(host.arrivalDoor)consider(host);
    }
    for(const block of district.city.children){
      const buildings=block.userData.publicDoors;
      if(buildings)for(const host of buildings)consider(host);
    }
    let nearest=null,source=null,best=196;
    for(const {host,door,shop,landing,twin} of hits){
      let plan=planFor(host,door,shop);
      if(!plan)continue;
      if(landing){
        const angle=landing.normal;
        if(landing===door.davisEast)plan={...plan,portico:true};
        plan={...plan,evansLanding:landing,entryYaw:angle-Math.PI/2,outward:angle,
          approachPoint:[landing.x+plan.offset*Math.sin(angle),landing.z+plan.offset*Math.cos(angle)]};
      }
      // The same resident and map serve both approaches. Shift only the prompt.
      if(twin)plan={...plan,alternateSill:twin,approachPoint:plan.site(plan.offset,twin.v)};
      const [x,z]=plan.approachPoint??plan.site(plan.offset);
      const doorD=(x-a)**2+(z-b)**2;
      const d=plan.previewGlass&&!landing?streetDistance(plan,a,b,x,z):doorD;
      if(d>196||d>16&&!plan.previewGlass||Math.abs(origin.y+(door.uscSill??door.chemSill??landing?.y??plan.floor??ground(x,z))-G.player.pos.y)>2.4)continue;
      // Never offer a door through the back of a wall.
      const facing=(a-x)*Math.sin(plan.outward)+(b-z)*Math.cos(plan.outward)>=-.75;
      if(!plan.previewGlass&&!facing)continue;
      const score=doorD<6&&facing?doorD-7:d*(street?.venue===inferred&&inferred.source===door ? .65 : 1);
      if(score<best){nearest=plan;source=door;best=score}
    }
    if(!nearest){
      dynamic.available=dynamic.enabled=false;
      if(G.focus===dynamic)G.focus=null;
      return;
    }
    if(inferred.source!==source||inferred.alternateSill!==nearest.alternateSill||inferred.evansLanding!==nearest.evansLanding||!dynamic.available){
      // Do not rebind a live preview to another address.
      if(street?.venue===inferred&&inferred.source!==source)clearStreet();
      const [x,z]=nearest.approachPoint??nearest.site(nearest.offset);
      const tenant=source.front?source.name:null;
      // Do not carry room-specific fields over to the next reusable door.
      for(const key of Object.keys(inferred))if(!['id','door','radius','inferred'].includes(key))delete inferred[key];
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
    // Do not spend an async load or a stalled frame in one visible jump.
    const dt=Math.min(50,Math.max(0,now-state.tick));
    state.tick=now;
    if(!within&&state.sillDistance){
      const dx=G.player.pos.x-state.x,dz=G.player.pos.z-state.z;
      distance2=(dx*state.c-dz*state.s-state.venue.offset)**2+state.sillDistance(dx*state.s+dz*state.c)**2;
    }
    const leaving=!within&&distance2>3.8**2;
    let closing=leaving;
    // A closed pair inside is still a live visit. Measure from the sill,
    // not the outdoor prompt or the nearest pane of display glass.
    if(state.sharedEntrance&&state.inside){
      const p=G.player.pos,dx=p.x-state.x,dz=p.z-state.z;
      const u=dx*state.c-dz*state.s,v=dx*state.s+dz*state.c;
      const hold=state.entranceNear;
      state.entranceNear=Math.abs(p.y-state.y)<1.5&&
        (state.sillDistance?.(v)??Math.abs(v))<(hold?2.1:1.4)&&Math.abs(u)<(hold?4.2:3.6);
      closing=!state.entranceNear;
    }
    // Smoothstep already eases both endpoints. On a mid-stroke reversal
    // ramp back to full speed over 80 ms, integrating across frame edges.
    if(state.doorClosing!==closing){
      state.doorClosing=closing;
      state.doorRamp=state.travel>0&&state.travel<1?80:0;
    }
    let step=dt;
    if(state.doorRamp>0){
      const left=Math.max(0,state.doorRamp-dt);
      step-=(state.doorRamp**2-left**2)/160;
      state.doorRamp=left;
    }
    const t=Math.max(0,Math.min(1,state.travel+(closing?-step:step)/350));
    if(t!==state.travel){
      state.travel=t;
      move(t*t*(3-2*t));
    }
    return leaving&&t===0;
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
        const next=await buildVisit(cafe,cafe.floor,new AbortController().signal);
        if(id!==ticket||!reachable(cafe)||!G.player.grounded){
          next.dispose();return;
        }
        remember();
        if(next.resident)next.resident.owner=next;
        walk=next;offTravel=on('player:teleport',leave);
        G.sys.climb.addSource(walk.store);
        if(!walk.resident)G.three.scene.add(walk.group);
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
    // A physical threshold is never an action prompt. Only standalone
    // business listings use this interaction, even on a preview floor.
    door.enabled=!!(door.available&&venue.infoOnly);
    door.prompt=door.enabled?'Details':'';
    door.label=door.enabled?(venue.tenant||venue.name):'';
    door.y=origin.y+(current?room.floor:venue.evansLanding?.y??venue.source?.uscSill??venue.source?.chemSill??venue.floor??venue.front?.courtY??ground(x,z,true));
    if(G.focus===door)G.focus=null;
  }
  // Only one threshold controls navigation and interactions at a time.
  const budget=streetBudget();
  let street=null;
  // Dev-wide experiment. Lifetime follows streamed exteriors,
  // independent of the single active doorway, map and physics context.
  const loadArea=typeof location!=='undefined'&&location.origin==='http://localhost:8801'&&
    window.name==='world-guest-qa'&&window!==window.top&&new URLSearchParams(location.search).get('loadArea')==='1';
  const persistent=residentFloors||loadArea;
  // Dev keeps the full door directory, but a touch session only needs
  // nearby interiors. Invitations and direct entry can always build on demand.
  const nearbyOnly=residentFloors&&globalThis.matchMedia?.('(any-pointer: coarse)')?.matches;
  // A phone tab that was interrupted gets a smaller working set for
  // this visit. Keep the same meshes, collision and approach priorities.
  const recovering=()=>nearbyOnly&&(!!globalThis.worldPreview?.previousExit||releaseStats.memoryGuard);
  const residents=new Map();
  // Three keys every lit shader on the number of visible lights, even
  // across the street. MLK's lobby has one cafe light and three downstairs
  // fixtures (mlkLobby.js). Reserve all four before compiling resident rooms
  // so activating that pair does not change NUM_POINT_LIGHTS.
  // The actual fixtures keep their parent transforms and tracking logic.
  const spareLights=[];
  // The local preview has a single attached interior, not the resident
  // inventory. Share the campus light budget without loading other rooms.
  const localDev=typeof location!=='undefined'&&location.origin==='http://localhost:8801';
  const reserveLights=persistent||localDev;
  // Evans has physical windows well outside the doorway preview and above
  // the walkable approach. Share its one floor stack across all entrances.
  const windowHall=localDev&&!persistent&&district.list.find(b=>b.name==='Evans Hall');
  function nearHall(a,b){
    if(!windowHall||!district.frame.home)return false;
    const range=residents.size?180:120;
    return (a-windowHall.x)**2+(b-windowHall.z)**2<range*range;
  }
  let previewLamps=0;
  function reservePreview(count){
    previewLamps=count;
    for(let i=0;i<spareLights.length;i++)spareLights[i].visible=i>=count;
  }
  function campusLighting(enabled){
    if(enabled===!!spareLights.length)return;
    if(!enabled){
      for(const light of spareLights)light.removeFromParent();
      spareLights.length=0;
      return;
    }
    for(let i=0;i<4;i++){
      const light=new T.PointLight(0xffffff,0,1);
      light.visible=i>=previewLamps;
      spareLights.push(light);
      G.three.scene.add(light);
    }
  }
  function visitLights(entry,on){
    let i=0;
    for(const light of entry.lights){
      light.visible=on;
      if(light.isPointLight&&!light.castShadow&&spareLights[i])spareLights[i++].visible=!on;
    }
  }
  let nextSweep=0,queue=[],building=false,epoch=0;
  const keyFor=v=>v===inferred?v.source:v;
  const mountedBlocks=new Map();
  function unmountBlock({target}){
    target.removeEventListener('removed',unmountBlock);
    for(const entry of mountedBlocks.get(target)||[])retire(entry);
    mountedBlocks.delete(target);
  }
  function retire(entry){
    if(entry.block)mountedBlocks.get(entry.block)?.delete(entry);
    residents.delete(entry.key);
    entry.request.abort();
    if(!entry.owner){
      entry.showSection?.(true);
      entry.raw?.dispose();
    }
  }
  function resetResidents(){
    queue=[];nextSweep=0;
    for(const entry of residents.values())retire(entry);
    for(const block of mountedBlocks.keys())block.removeEventListener('removed',unmountBlock);
    mountedBlocks.clear();
  }
  function collect(a,b){
    epoch++;
    queue=[];
    function offer(key,anchor,x,z,resolve,block){
      let entry=residents.get(key);
      if(entry&&entry.anchor!==anchor){retire(entry);entry=null}
      if(!entry){
        entry={key,anchor,resolve,block,request:new AbortController()};
        residents.set(key,entry);
        if(block){
          if(!mountedBlocks.has(block)){
            mountedBlocks.set(block,new Set());
            block.addEventListener('removed',unmountBlock);
          }
          mountedBlocks.get(block).add(entry);
        }
      }
      entry.epoch=epoch;
      entry.distance=(x-a)**2+(z-b)**2;
      if(!entry.ready && (!nearbyOnly || entry.distance<18**2))queue.push(entry);
    }
    if(!persistent){
      // This local inventory contains only the fitted west source. No
      // street venue, secondary landing or unvisited campus room joins it.
      if(nearHall(a,b)){
        const door=roomDoors(windowHall).find(d=>d.evansWest&&d.glazedEntry&&Number.isFinite(d.y));
        if(door)offer(door,windowHall,door.x,door.z,()=>{
          const plan=planFor(windowHall,door);
          return plan?.create?{...plan,source:door}:null;
        });
      }
      for(const entry of residents.values())if(entry.epoch!==epoch)retire(entry);
      return;
    }
    const reserved=new Set();
    for(const v of venues){
      if(v.remote?!v.front||district.frame.home:!district.frame.home)continue;
      if(v.bind&&!v.threshold)continue;
      if(v.source&&!v.source.front?.displayOnly)reserved.add(v.source);
      if(v.threshold)reserved.add(v.threshold);
      if(v.infoOnly||!v.create)continue;
      offer(v,v.front||v.threshold||v,v.x,v.z,()=>v);
    }
    function hostRooms(host,block){
      if(host.doors?.[0]?.stock)return;
      for(const door of roomDoors(host)){
        if(reserved.has(door))continue;
        offer(door,block||host,door.x,door.z,()=>{
          const plan=planFor(host,door);
          return plan?.create?{...plan,source:door}:null;
        },block);
      }
    }
    if(district.frame.home){
      for(const host of district.list)hostRooms(host);
      for(const host of district.edgeShells||[])if(host.arrivalDoor)hostRooms(host);
    }
    for(const block of district.city.children)
      for(const host of block.userData.publicDoors||[])hostRooms(host,block);
    for(const entry of residents.values())if(entry.epoch!==epoch)retire(entry);
    queue.sort((x,y)=>y.distance-x.distance);
    if(nearbyOnly){
      // Leave a gap between build and release radii to avoid repeated
      // uploads around a corner. Dispose at most one old room per sweep.
      let farthest=null, retained=0;
      for(const entry of residents.values()){
        if(!entry.ready)continue;
        retained++;
        if(!entry.raw||entry.owner||entry.request.signal===entering)continue;
        if(!farthest||entry.distance>farthest.distance)farthest=entry;
      }
      const keepDistance=recovering()?26:52;
      if(farthest && (farthest.distance>keepDistance**2 ||
          (retained>2 && farthest.distance>18**2))){
        retire(farthest);
        retained--;
      }
      // Explicit visits, Doe and Valley have independent priority paths.
      // Sort order puts the closest candidates at the end.
      // On recovery, warm only the closest doorway on final approach.
      // Doe and Valley still start early through their dedicated paths.
      const slots=Math.max(0,(recovering()?1:2)-retained);
      if(queue.length>slots)queue.splice(0,queue.length-slots);
    }
  }
  // Entry may overtake a background build. Park that detached build at
  // its next slice instead of racing two assemblies and uploads per frame.
  let entering=null,arrivalQuietUntil=0;
  // Hosted residents may still be preparing unrelated geometry when
  // install() clears pending. Keep that work detached through the first
  // moving frames, including the frame before advanceDoor updates travel.
  function movingDoor(){
    const state=room||walk;
    return state&&(performance.now()<readyAt||(state.travel>0&&state.travel<1));
  }
  async function roomPause(signal){
    do{await budget.pause()}while(!signal.aborted&&entering!==signal&&
      (entering||(persistent&&movingDoor())||
       (nearbyOnly && performance.now()<arrivalQuietUntil && !pending &&
        signal!==libraryPair?.request?.signal && signal!==room?.resident?.request.signal)));
  }
  function createRoom(v,floor,signal){
    if(v.portal)return createCafe(origin,floor,(u,w)=>v.site(u-.78,w),v.yaw,v.name,true);
    const assemble=steps=>budget.assemble(steps,signal,()=>roomPause(signal));
    if(v.id!=='cal-doe-main'||!G.three.renderer.extensions.has('KHR_parallel_shader_compile'))
      return v.create(origin,floor,v.site,v.yaw,v.name,signal,assemble);
    // Compile while the detached room is still assembling its furniture.
    // An aborted build may never reach install, so retain ownership here.
    let release;
    const prepareWindows=windows=>{
      if(signal.aborted||release)return;
      try{release=openThreshold(root,origin,v,floor,windows,null,true)}
      catch(error){console.warn('[World] Early glass preview skipped',error)}
    };
    return v.create(origin,floor,v.site,v.yaw,v.name,signal,assemble,prepareWindows).then(next=>{
      if(release){
        const dispose=next.dispose;
        // A parked room outlives individual previews. Only its own dispose
        // releases the prepared material references. Visits just poll readiness.
        if(persistent)next.residentShaders=release;
        else next.releaseShaders=release;
        next.dispose=function(){release();return dispose.call(this)};
      }
      return next;
    }).catch(error=>{release?.();throw error});
  }
  async function populate(entry){
    const {signal}=entry.request;
    if(signal.aborted)return;
    await roomPause(signal);
    if(signal.aborted)return;
    const v=entry.resolve();
    if(!v)return;
    const floor=floorAt(v);
    const raw=await createRoom(v,floor,signal);
    if(!raw)return;
    try{
      await roomPause(signal);
      if(!signal.aborted)await warmRoom(raw,signal);
      if(!signal.aborted)await roomPause(signal);
      if(signal.aborted||entry.block&&entry.block.parent!==district.city){raw.dispose();return}
      raw.showWindows?.(true);
      // Visible local lights enter every material's shader even when their
      // room is off screen. Only the active doorway enables its fixtures.
      entry.lights=[];
      raw.group.traverse(node=>{
        if(node.isLight&&node.visible){entry.lights.push(node);node.visible=false}
      });
      G.three.scene.add(raw.group);
      // The street section and the full wing share walls and floors.
      // Exactly one owns those surfaces for the lifetime of this shell.
      entry.showSection=v.remote?fallback=>entry.anchor.showRoom(!fallback,raw.windows):entry.anchor?.showSection;
      entry.showSection?.(false);
      entry.raw=raw;
      entry.floor=floor;
    }catch(error){raw.dispose();throw error}
  }
  function startRoom(entry){
    return entry.ready??=populate(entry).catch(error=>{
      entry.error=error;
      if(!entry.request.signal.aborted)console.warn('[World] Interior assembly failed',error);
    });
  }
  function backgroundRooms(a,b){
    const now=performance.now();
    // A visit can start between a block mount and its first inventory.
    // Let it acquire that address before scheduling any background copy.
    if(pending||movingDoor())return;
    if(now>=nextSweep){
      nextSweep=now+1000;
      collect(a,b);
      if(loadArea&&G.sys.guestFrameCosts){
        let loaded=0;
        for(const v of residents.values())if(v.raw)loaded++;
        G.sys.guestFrameCosts.rooms=loaded+'/'+residents.size+' rooms';
      }
      recordCost('interior inventory',now);
    }
    // The resident queue can contain an entire campus. Give the library
    // the same shared job on approach and entry, even on busy road frames.
    // Do not register seats, change physics or open the threshold here.
    if(doeEntry?.threshold && district.frame.home && !room && !walk && !loadArea &&
       (doeEntry.x-a)**2+(doeEntry.z-b)**2<36**2){
      const entry=residents.get(doeEntry);
      if(entry?.anchor===doeEntry.threshold && !entry.ready && !entering){
        const priority=entering=entry.request.signal;
        startRoom(entry).finally(()=>{if(entering===priority)entering=null});
      }
      if(entering)return;
    }
    if(loadArea){
      // One request per mounted room. Keep slice yields and aborts.
      for(const entry of queue)if(!entry.ready&&!entry.request.signal.aborted)startRoom(entry);
      queue.length=0;
      return;
    }
    // While exploring a room only explicit connections (e.g. Moffitt)
    // should start more work. Keep outdoor inventory and retirement live.
    if(nearbyOnly&&(room||walk||performance.now()<arrivalQuietUntil))return;
    if(building||district.roads.builtThisFrame)return;
    // Reserve walking frames for input, movement and street streaming.
    if(nearbyOnly && queue.length){
      const distance=queue[queue.length-1].distance;
      if(recovering()?distance>7**2:G.player.moving&&distance>9**2)return;
    }
    while(queue.length){
      const entry=queue.pop();
      if(entry.ready||entry.request.signal.aborted)continue;
      building=true;
      startRoom(entry).finally(()=>{building=false});
      break;
    }
  }
  async function buildVisit(venue,floor,signal){
    const key=keyFor(venue);
    if(venue.stock||!(persistent||windowHall&&key?.evansWest))
      return createRoom(venue,floor,signal);
    const previous=residents.get(key);
    if(previous&&!previous.owner&&(previous.error||previous.raw&&previous.floor!==floor))retire(previous);
    if(!residents.has(key)){
      const p=G.player.pos;
      collect(p.x-origin.x,p.z-origin.z);
      nextSweep=performance.now()+1000;
    }
    const entry=residents.get(key);
    if(entry){
      const priority=entering=entry.request.signal;
      try{await startRoom(entry)}
      finally{if(entering===priority)entering=null}
      const raw=entry.raw;
      if(signal.aborted||entry.request.signal.aborted)throw new DOMException('Visit cancelled','AbortError');
      if(raw&&entry.floor===floor){
        // Jamb contacts belong to this visit. Keep the original
        // spatial index and its conditional underground contacts intact.
        const guards=createStore();
        const store={
          add:guards.add,
          get all(){return raw.store.all.concat(guards.all)},
          near(x,z,r,visit){raw.store.near(x,z,r,visit);guards.near(x,z,r,visit)}
        };
        // Preserve live getters such as the museum courtyard's openAir.
        const visit=Object.defineProperties({},Object.getOwnPropertyDescriptors(raw));
        if(raw.residentShaders){
          visit.releaseShaders=()=>{};
          visit.releaseShaders.ready=raw.residentShaders.ready;
        }
        return Object.assign(visit,{store,solids:createSolids([store]),resident:entry,dispose(){
          if(entry.owner!==this)return;
          entry.owner=null;
          visitLights(entry,false);
          if(entry.request.signal.aborted){entry.showSection?.(true);raw.dispose();return}
          raw.park?.();
          if(raw.indoorArt==='berkeley-monmouth')raw.track?.(0,0,this.y,false);
          raw.update?.(false);
          raw.showWindows?.(true);
          raw.group.visible=true;
        }});
      }
      if(entry.error)throw entry.error;
      if(!entry.owner)retire(entry);
    }
    throw new DOMException('Interior changed during entry','AbortError');
  }
  function release(place){
    const start=performance.now();
    try{
      place.seatOwner?.removeFromParent();
      place.showSection?.(true);
      place.disconnect?.();
      place.releaseShaders?.();
      if(!place.resident)place.front?.showRoom(false);
    }finally{
      if(place.previewLampCount)reservePreview(0);
      place.dispose();
      recordCost('room removal',start);
    }
  }
  function clearStreet(){
    if(!street)return;
    const old=street;street=null;
    old.request.abort();
    if(old.place)release(old.place);
  }
  // Gardner C and Moffitt 3 have separate coordinate frames, maps,
  // seats and lift controllers. Stage only the other existing visit.
  let libraryPair=null;
  function endLibraryPair(){
    const pair=libraryPair;
    if(!pair)return;
    libraryPair=null;
    pair.request.abort();
    if(!pair.peer)return;
    pair.doe.stacksLink(false);
    pair.moff.stacksLink(false);
    if(street?.place===pair.peer)clearStreet();
    else release(pair.peer);
  }
  async function pairLibrary(home,other,pair){
    const {signal}=pair.request,threshold=other.threshold,floor=floorAt(other);
    let next,peer;
    try{
      next=await buildVisit(other,floor,signal);
      if(!signal.aborted&&!next.resident)await warmRoom(next,signal);
      if(signal.aborted||home!==room||next.resident?.request.signal.aborted||
         threshold!==other.threshold||floor!==floorAt(other)||!next.stacksLink||
         !active||!district.frame.home||!G.sys.climb.solids.sources.includes(district.climb))return;
      const ready=next;next=null; // install owns disposal even on error
      peer=install(ready,other,floor);
      const doe=home.venue.wing===29?peer:home,moff=doe===peer?home:peer;
      const end=moff.stacksEnd;
      if(!end||![end.x,end.y,end.z,end.nx,end.nz,moff.floor].every(Number.isFinite)||
         Math.abs(end.y-moff.y)>.04||Math.abs(Math.hypot(end.nx,end.nz)-1)>.001)return;
      if(doe.stacksLink(true,false,moff.floor,end)===false||
         moff.stacksLink(true,false)===false)return;
      // The underground shader must be live before looking into the
      // adjoining corridor from F3. Doe controls its own exterior leaves.
      if(peer===doe)peer.connect();
      Object.assign(pair,{peer,doe,moff,end});
      if(peer.resident)visitLights(peer.resident,false);
      if(home.resident)visitLights(home.resident,true);
    }catch(e){
      if(!signal.aborted)console.warn('[World] Library passage unavailable',e);
    }finally{
      next?.releaseShaders?.();
      next?.dispose();
      if(peer&&!pair.peer){
        peer.stacksLink(false);
        home.stacksLink(false);
        release(peer);
      }
      // A cancelled resident or changing threshold leaves no peer. Never
      // strand the player behind the safety leaf for the rest of the visit.
      if(!pair.peer&&pair===libraryPair&&!signal.aborted){
        pair.retryAfter=pair.retry?Infinity:performance.now()+2500;
      }
    }
  }
  function followLibrary(){
    const p=G.player.pos;
    if(!room.stacksLink||!room.inside||!district.frame.home||G.mode!=='play')return;
    const pair=libraryPair;
    if(!pair||pair.retryAfter!==undefined){
      const dx=p.x-room.x,dz=p.z-room.z,u=dx*room.c-dz*room.s,v=dx*room.s+dz*room.c;
      const fromMoff=room.venue.wing===29;
      if(fromMoff?Math.abs(p.y-room.y)>1.5||-v<29||Math.abs(u+16)>9:
          room.venue.id!=='cal-doe-main'||!room.stacksNear?.(u,v)){
        if(pair)endLibraryPair();
        return;
      }
      // At most one retry per approach. Never overlap a live build.
      if(pair&&performance.now()<pair.retryAfter)return;
      const other=venues.find(v=>fromMoff?v.id==='cal-doe-main':v.wing===29);
      if(!other?.bind?.()||!other.create)return;
      if(pair)endLibraryPair();
      libraryPair={request:new AbortController(),retry:!!pair};
      void pairLibrary(room,other,libraryPair);
      return;
    }
    if(!pair.peer||G.player.seat||G.player.ride||G.player.climb?.on)return;
    const {end,peer,moff}=pair,dx=p.x-end.x,dz=p.z-end.z;
    const along=dx*end.nx+dz*end.nz,across=dz*end.nx-dx*end.nz;
    // resolveWalk substeps the whole frame before the ownership check.
    // Doe allows .62*.96 m plus seam skew and up to .04 m alignment
    // tolerance. Account for every legal stop, including a fast last step.
    // The receiving floor, contact and headroom checks still decide entry.
    if(Math.abs(p.y-end.y)>1.45||Math.abs(across)>1.4||
       Math.abs(along)>.67||(room===moff?along:-along)<.12)return;
    if(peer.stacksLink(true,true,moff.floor,end)===false)return;
    const x=p.x-peer.x,z=p.z-peer.z,u=x*peer.c-z*peer.s,v=x*peer.s+z*peer.c;
    const support=peer.floorAt(u,v,p.y);
    if(!(peer.extendsRoom?.(u,v,p.y)||u<=0&&peer.contains?.(u,v))||
       !Number.isFinite(support)||Math.abs(support-moff.floor)>.08)return;
    const out={};
    peer.solids.resolve(p.x,p.z,G.player.shape?.r??C.HERO_RADIUS,end.y+.1,out);
    if(out.hit&&Math.hypot(out.x-p.x,out.z-p.z)>1e-7||peer.solids.ceiling(p.x,p.z,end.y+.08)<end.y+1.9)return;
    peer.connect();
    const old=room;
    old.inside=false;
    old.update?.(false);
    if(old.resident)visitLights(old.resident,false);
    if(peer.resident)visitLights(peer.resident,true);
    peer.shelter=old.shelter;
    peer.inside=peer.open=true;
    // Already indoors. Do not drive an exterior leaf from the buried crossing.
    peer.travel=peer.sharedEntrance?0:1;
    peer.tick=performance.now();
    room=peer;
    pair.peer=old;
    G.three.renderer.shadowMap.needsUpdate=true;
  }
  function leave(park=false){
    ticket++;pending=false;loading?.abort();loading=null;releaseCafe();
    offTravel?.();offTravel=null;
    dynamic.available=dynamic.enabled=false;searchAt=0;
    clearService();
    if(!room){clearStreet();return}
    endLibraryPair();
    const old=room;room=null;
    if(old.physics.localSource===localSource)old.physics.localSource=null;
    if(old.inside)G.env.indoors=old.shelter;
    if(park===true&&!old.resident&&street?.place===old){
      old.open=old.inside=false;
      old.disconnect();
      old.park?.();
    }else if(street?.place===old)clearStreet();
    else release(old);
    prompt(old.venue);
  }
  // Coordinates relative to the actual wall, not the offset prompt.
  // These hot queries use world metres, like the climb stores.
  // Room bounds select a set of contacts. They are not a parapet. Prefer
  // explicit open-air areas, including courts and connected terraces. For
  // unmarked upper decks check the exterior roof at the actual feet, without
  // recursing into the room's replacement source. Never infer an exit just
  // because a room lacks a ceiling mesh.
  function exposedEdge(p){
    if(room.openAir)return true;
    if(p.y<room.y+2.76)return false;
    if(Number.isFinite(room.solids?.ceiling?.(p.x,p.z,p.y)))return false;
    if(p.y>=room.y+(room.totalHeight??room.venue.ceiling)-.01)return true;
    let roof=-Infinity;
    const sample=q=>{
      if(q.kind!=='roof'||!covers(q,p.x,p.z))return;
      const top=surfaceOf(q,p.x,p.z);
      if(Number.isFinite(top))roof=Math.max(roof,top);
    };
    for(const source of room.physics.sources)source.near(p.x,p.z,0,sample);
    return roof>=p.y-1.5&&roof<=p.y+.05;
  }
  function localSource(x,z,y){
    if(!room||!Number.isFinite(y)||y<room.y-(room.drop||0)-1||y>room.y+(room.totalHeight??room.venue.ceiling)+.1)return;
    const dx=x-room.x,dz=z-room.z,u=dx*room.c-dz*room.s;
    const lateral=dx*room.s+dz*room.c;
    // The outdoor L2 walk continues underneath Starr's L3 bridge.
    if(room.venue.wing===11&&u>0&&y<room.y-1)return;
    if(room.extendsRoom?.(u,lateral,y))return room.store;
    // The doorway opening is at the lobby, not up the entire facade.
    if(u< -room.venue.depth-.1||u>1.1||(u>0&&y>=room.y+2.76))return;
    if(u<=0&&room.contains)return room.contains(u,lateral)?room.store:undefined;
    const v=room.sillDistance?.(lateral)??Math.abs(lateral);
    if(v<=(u<=0?room.venue.half+.1:1.2))return room.store;
  }
  function surface(x,z){
    // The outdoor flight remains underfoot before, during and after room mount.
    const stairs=miningEntry?.threshold?.stairSurface?.(x-origin.x,z-origin.z);
    if(stairs!==undefined)return stairs;
    const court=mallEntry?.front?.courtSurface?.(x,z);
    if(court!==undefined)return court;
    if(!room)return;
    const p=G.player.pos;
    if(!localSource(x,z,p.y)){
      // An exposed roof ends at the footprint. Extending its floor would
      // give a departing player an invisible ledge outside the building.
      if(!room.inside||Math.hypot(x-p.x,z-p.z)>1.51||exposedEdge(p))return;
      // slopeAt and normalAt sample up to 1.5 m past the avatar. Extend
      // the supporting floor through masonry for those probes only.
      // Keep the physical boundary for collision, entry and exit.
      if(!room.sweepEntry&&!room.venue.wing&&room.venue.id!=='cal-doe-main')return;
      return room.floorAt((p.x-room.x)*room.c-(p.z-room.z)*room.s,
        (p.x-room.x)*room.s+(p.z-room.z)*room.c,p.y);
    }
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    // Match the level slab at the sill and blend to the existing terrain
    // over the last metre. Do not flatten the street or neighbouring lots.
    if(u<=0||room.extendsRoom?.(u,(x-room.x)*room.s+(z-room.z)*room.c))return room.floorAt?.(u,(x-room.x)*room.s+(z-room.z)*room.c,G.player.pos.y)??room.floor;
    // The last 1.1 m of Bovard's stair run belongs to the open door.
    // Match staircase() at that boundary instead of introducing a .30 m ledge.
    if(room.venue.source?.id==='usc-bovard-east'){
      const [a,b]=room.venue.site(3.2);
      const foot=Math.min(room.floor-.15,ground(a,b));
      return room.floor-(room.floor-foot)*u/3.2;
    }
    if(room.venue.wing===11||room.venue.source?.chemSill!=null||room.venue.threshold?.gallery==='wallace-atrium')return room.floor;
    if(room.venue.portico){
      // A thin sill over paving can meet grade over the last 85 cm.
      // Keep raised platforms flat even when the terrain below slopes.
      const delta=ground(x-origin.x,z-origin.z,true)-room.floor;
      const weight=Math.min(1,Math.max(0,(.28-Math.abs(delta))/.1));
      const t=Math.max(0,(u-.25)/.85);
      return room.floor+delta*weight*t*t*(3-2*t);
    }
    return room.floor+(ground(x-origin.x,z-origin.z,true)-room.floor)*u/1.1;
  }
  // A long stride can query a point beyond a thin indoor wall. Resolving
  // against the outer building there would eject the player onto the street.
  // Sweep room contacts first. A clear exposed edge can hand movement
  // back to the district just as an open ground-floor threshold can.
  function resolveWalk(from,x,z,r,feet,out,walking){
    if(!room||(!room.sweepEntry&&!room.venue.wing&&room.venue.id!=='cal-doe-main')||!inside())return false;
    if(room.exitLanding?.(from.x,from.z,x,z))return false;
    // On an open terrace keep the actual rails and pavilion contacts,
    // but hand a clear crossing to the outdoor solver like a stair exit.
    // Most strides never reach a boundary. Only sample the roof on exit.
    let exposed;
    const dx=x-from.x,dz=z-from.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.09));
    let a=from.x,b=from.z,hit=false;
    // The two linings have slightly different yaw. Sweep both sides
    // through the shared reveal so a player hugging either wall slides
    // onto the next face instead of stepping beyond its tangent.
    const pair=libraryPair, end=pair?.end;
    const seam=end&&Math.abs(from.y-end.y)<1.45&&Math.hypot(from.x-end.x,from.z-end.z)<2.5+Math.hypot(dx,dz);
    function sweep(px,pz,start){
      room.solids.resolve(px,pz,r,feet,out,start,true);
      if(!seam||Math.abs((out.x-end.x)*end.nx+(out.z-end.z)*end.nz)>1.1)return;
      const first=out.hit;
      pair.peer.solids.resolve(out.x,out.z,r,feet,out,start,true);
      out.hit=out.hit||first;
    }
    const allowed=(px,pz)=>{
      const u=(px-room.x)*room.c-(pz-room.z)*room.s;
      if(room.extendsRoom?.(u,(px-room.x)*room.s+(pz-room.z)*room.c))return true;
      if(u>0){
        const v=(px-room.x)*room.s+(pz-room.z)*room.c;
        return from.y<room.y+2.76&&(room.sillDistance?.(v)??Math.abs(v))<=1.2;
      }
      // The collision step allowance is not the avatar's floor elevation.
      return localSource(px,pz,from.y)===room.store;
    };
    for(let i=0;i<n;i++){
      const u=a+dx/n,v=b+dz/n;
      if(walking){
        // The room mask can narrow abruptly beside a lobby. Clip against
        // the mounted walls first, then keep only an in-room result.
        const start={x:a,z:b};
        sweep(u,v,start);
        if(!allowed(out.x,out.z)){
          if(!hit&&!out.hit&&(exposed??=exposedEdge(from)))return false;
          hit=true;
          // Try the requested components in the room's rotated frame.
          // Each must clear the same walls, gate and floor mask.
          const along=(dx*room.c-dz*room.s)/n,across=(dx*room.s+dz*room.c)/n;
          let best=0,bx=a,bz=b;
          for(const [tx,tz] of [[along*room.c,-along*room.s],[across*room.s,across*room.c]]){
            if(!allowed(a+tx,b+tz))continue;
            sweep(a+tx,b+tz,start);
            const progress=(out.x-a)*dx+(out.z-b)*dz;
            if(progress>best&&allowed(out.x,out.z)){best=progress;bx=out.x;bz=out.z}
          }
          if(!best)break;
          out.x=bx;out.z=bz;
        }
      }else{
        if(!allowed(u,v)&&!(exposed??=exposedEdge(from))){hit=true;break}
        room.solids.resolve(u,v,r,feet,out);
        if(!hit&&!out.hit&&!allowed(out.x,out.z)&&(exposed??=exposedEdge(from)))return false;
      }
      if(!allowed(out.x,out.z)||Math.hypot(out.x-a,out.z-b)>.24){hit=true;break}
      a=out.x;b=out.z;hit=hit||out.hit;
      // The lobby door below should never truncate a rooftop stride.
      if(from.y>=room.y-.5&&from.y<room.y+2.76&&(a-room.x)*room.c-(b-room.z)*room.s>0){
        const lateral=(a-room.x)*room.s+(b-room.z)*room.c;
        if((room.sillDistance?.(lateral)??Math.abs(lateral))<1.2&&
           !room.extendsRoom?.((a-room.x)*room.c-(b-room.z)*room.s,lateral,from.y))break;
      }
    }
    out.x=a;out.z=b;out.hit=hit;out.tree=null;
    return true;
  }
  // Travel only from a map action. Recheck mounted coordinates and headroom
  // at confirmation so a reload cannot leave a stale landing inside a wall.
  function arrival(place,f,goal,access){
    if(!place?.inside||place!==room||!place.floorAt||!Number.isFinite(f.y))return;
    const doe=f.building==='cal-doe-main',reverse=place.venue.wing;
    // Wallace sheets count from the fossil floor, while the venue is anchored
    // at its higher north door. Its level 2 entry also sits below the balcony.
    const wallace=place.venue.threshold?.gallery==='wallace-atrium';
    const offset=f.y-(wallace?place.drop:0);
    const solids=place.solids??(place.store&&createSolids([place.store]));
    if(!solids||!Number.isFinite(offset)||!Number.isFinite(place.floor))return;
    function check(x,z){
      const u=reverse?z:-z-(doe?f.frame.zInset:0),v=reverse?-x:x*(f.frame?.xScale||1);
      const support=place.floorAt(u,v,place.y+offset);
      if(!Number.isFinite(support))return;
      const landing=wallace&&f.id==='2'&&Math.abs(support-place.floor)<.001?0:offset;
      if(Math.abs(support-place.floor-landing)>.08)return;
      const y=place.y+landing;
      if(!localSource(place.x+u*place.c+v*place.s,place.z-u*place.s+v*place.c,y))return;
      const probe=place.mapAt(u,v,y);
      if(!probe||probe.id!==f.id||!Number.isFinite(probe.x)||!Number.isFinite(probe.z)||
         Math.hypot(probe.x-x,probe.z-z)>.04)return;
      const X=place.x+u*place.c+v*place.s,Z=place.z-u*place.s+v*place.c;
      const out={};
      solids.resolve(X,Z,Math.max(.42,G.player.shape?.r||0),y+.1,out);
      if(out.hit||solids.ceiling(X,Z,y+.08)<y+1.9)return;
      if(probe.liftStops?.().some(c=>c.floor===f.id&&Math.abs(c.x-x)<1.6&&(z-c.z)*c.dir<.58&&(z-c.z)*c.dir> -2.6))return;
      return {X,Z,y};
    }
    const pt=access.landing(f,goal,check);
    if(!pt)return;
    return ()=>{
      if(place!==room||!place.inside||G.mode!=='menu')return false;
      const point=check(pt.x,pt.z);
      if(!point)return false;
      G.sys.player.teleport(point.X,point.Z,undefined,{floorY:point.y});
      return true;
    };
  }
  function inside(){
    if(!room)return false;
    const {x,y,z}=G.player.pos;
    const u=(x-room.x)*room.c-(z-room.z)*room.s;
    return !!localSource(x,z,y)&&(u<0||!!room.extendsRoom?.(u,(x-room.x)*room.s+(z-room.z)*room.c));
  }
  function reachable(venue){
    const {door}=venue,p=G.player;
    return active&&door.available&&(venue.inferred||venue.remote||district.frame.home)&&G.mode==='play'&&
      !p.deck&&!p.seat&&!p.climb?.on&&Math.abs(p.pos.y-door.y)<=3.6&&
      Math.hypot(p.pos.x-door.x,p.pos.z-door.z)<=C.INTERACT_RANGE+door.radius;
  }
  const indexedArrivals=new WeakSet();
  function install(next,venue,floor){
    const started=performance.now();
    if(next.resident){
      next.resident.owner=next;
      visitLights(next.resident,true);
    }
    if(next.dimensions)Object.assign(venue,next.dimensions);
    const [a,b]=venue.site(0),x=origin.x+a,z=origin.z+b,y=origin.y+floor;
    const c=Math.cos(venue.yaw),s=Math.sin(venue.yaw);
    const place=Object.assign(next,{venue,front:venue.front,physics:G.sys.climb.solids,
      x,y,z,c,s,inside:false,open:false});
    try{
      const add=(u,v,w,d,lo,top)=>place.store.add(box(x+c*u+s*v,z-s*u+c*v,
        w/2,d/2,venue.yaw,y+lo,y+top,'smooth',{noGrip:true}));
      // localSource substitutes this index at the sill. Index Starr's
      // existing exterior solids by identity, including both moving leaves.
      if(venue.permanentArrival){
        if(!indexedArrivals.has(place.store)){
          for(const q of venue.source.arrivalContacts)place.store.add(q);
          indexedArrivals.add(place.store);
        }
      }else if(venue.wing===11){
        for(const q of venue.threshold.starrContacts)place.store.add(q);
      }else if(venue.wing===122&&venue.threshold.wheelerContacts){
        // Identical moving objects in both stores, including reverse travel.
        for(const q of venue.threshold.wheelerContacts)place.store.add(q);
      }else if(venue.wing===29){
        for(const q of moffittContacts(venue.threshold))place.store.add(q);
      }else if(!place.sillDistance&&!venue.source?.southRoom&&!venue.source?.durantLeaf){
        for(const sign of [-1,1])add(.43,sign*1.35,1.34,.3,-1,2.76);
        add(.43,0,1.34,2.4,2.76,venue.ceiling);
      }
      if(place.indoorArt==='berkeley-monmouth')
        district.city.getObjectByName('Doe · Heyns Reading Room')?.userData.prepareArtwork?.();
      // Only the sloping terrain needs clearance in Wheeler. The door
      // already exists in the survey shell before a room is active.
      // Scope the terrain cut to the south reception and east event bay.
      // Never persist an off-centre cut on the reusable dynamic venue.
      const aperture=venue.source?.id==='cal-alumni-south'?{...venue,opening:-9.5,half:13.5}:
        venue.wing===122&&venue.threshold.wheelerContacts?
        {...venue,source:venue.threshold}:place.chemistryDoor?{...venue,...place.chemistryDoor}:
        place.glazedEntryId?{...venue,id:place.glazedEntryId,authored:true}:venue;
      // Submit the fitted clipping and glazing variants on approach, with
      // no live cuts or collision changes until the actual entrance opens.
      if(!venue.permanentArrival&&!place.releaseShaders&&!place.bindShopDoor&&!place.havilandWest&&venue.wing!==29&&
          G.three.renderer.extensions.has('KHR_parallel_shader_compile')){
        try{place.releaseShaders=openThreshold(root,origin,aperture,floor,place.windows,null,true)}
        catch(error){console.warn('[World] Door shader preview skipped',error)}
      }
      // A preview only mounts the room. Open the route on actual entry,
      // using existing moving parts only when the building supplies them.
      place.connect=()=>{
        if(place.restore)return;
        // Moffitt has real pre-cut openings. No mount-time shell material changes.
        if(venue.wing===29)return;
        // Haviland has a permanent opening and independently hinged leaves.
        // Keep the original frame and glazing intact through both crossings.
        if(place.havilandWest||venue.permanentArrival){
          const owner=venue.source;
          place.restore=()=>owner.setEntranceProgress(0);
          place.entranceNear=true;
          return;
        }
        place.restore=place.bindShopDoor?.(place,district.city)??openThreshold(root,origin,aperture,floor,
          place.windows,(venue.remote||venue.id==='public-room'||venue.id==='cal-doe-main'||place.windows?.street)?district.city:null);
        place.entranceNear=true;
        place.front?.passable(true);
      };
      place.disconnect=()=>{
        place.front?.passable(false);
        place.restore?.();
        place.restore=null;
      };
      if(!place.resident)place.front?.showRoom(true,place.windows);
      // Capture the physical owner before the dynamic venue can be rebound.
      const entrance=place.setEntranceProgress?place:
        venue.threshold?.setEntranceProgress?venue.threshold:
        venue.source?.setEntranceProgress?venue.source:null;
      // These rooms already drive the return approach in track().
      const localMotion=place.davisPortals===true||venue.id==='cal-doe-main'||place.glazedEntryId==='campus-slot-5-west';
      place.sharedEntrance=!localMotion&&!!(entrance||place.bindShopDoor);
      place.moveDoor=t=>{
        place.restore?.moveDoor?.(t);
        entrance?.setEntranceProgress(t);
      };
      if(entrance){
        // A preview never owns the leaves. Reset an interrupted visit before
        // parking its resident room, even when travel skipped the closing frames.
        const disconnect=place.disconnect;
        place.disconnect=()=>{
          try{if(place.restore&&place.travel>0)entrance.setEntranceProgress(0)}
          finally{disconnect()}
        };
      }
      // An async install can finish between update and draw. Enable the
      // aperture in the same turn as its glass, before the first draw.
      place.showWindows?.(place.group.visible);
      if(!place.resident){
        if(place.previewLampCount)reservePreview(place.previewLampCount);
        G.three.scene.add(place.group);
      }
      if(venue.wing===11&&!next.resident){
        place.showSection=venue.threshold.showSection;
        place.showSection?.(false);
      }
      // Authored seats use local floor coordinates and a +Z facing yaw.
      // Retire the visit's seat prompts without detaching resident geometry.
      if(place.seats?.length){
        place.seatOwner=new T.Group();
        place.group.add(place.seatOwner);
        place.group.updateWorldMatrix(true,false);
        const m=new T.Matrix4();
        for(const {x,y,z,yaw,width,height} of place.seats){
          m.makeRotationY(yaw).scale(new T.Vector3(width/2.78,height/.52,1));
          m.setPosition(x,y,z).premultiply(place.group.matrixWorld);
          if(venue.source?.id==='cal-alumni-south'){
            addBench(place.seatOwner,m,null,{get inside(){
              if(!place.inside)return false;
              const p=G.player.pos,dx=p.x-place.x,dz=p.z-place.z;
              const u=dx*place.c-dz*place.s,v=dx*place.s+dz*place.c;
              return Math.abs(p.y-place.y-y)<.85&&Math.abs(u-x)<width/2+.39&&
                v<=z+.24&&v>=z-1.46&&(v< -4)===(z< -4);
            }});
          }else addBench(place.seatOwner,m,null,place);
        }
      }
      return place;
    }catch(error){release(place);throw error}
    finally{recordCost('room install',started)}
  }
  function floorAt(venue){
    return venue.source?.uscSill??venue.source?.chemSill??venue.floor??venue.front?.y??ground(...venue.site(0),true);
  }
  // Upload locally drawn room signs and surface maps before attachment. Limit
  // work between paints, and leave hidden levels cold until they are visible.
  async function warmRoom(next,signal){
    const began=performance.now();
    await illuminateRoom(next,district.lighting?.night,{pause:()=>roomPause(signal)},signal);
    const renderer=G.three.renderer;
    if(!renderer.initTexture||signal.aborted||!next.group?.traverseVisible)return;
    const maps=new Set(),variants=new Map();
    const incomingLights=[];
    const library=next.group.userData.entrance==='cal-doe-main';
    // Three's compileAsync walks hidden subtrees too and polls materials
    // after disposal. Submit only visible programs on parallel
    // drivers. Never reparent meshes or wait for a driver on the entry path.
    const parallel=renderer.compile&&renderer.extensions?.has('KHR_parallel_shader_compile');
    next.group.traverseVisible(child=>{
      // A detached street room adds its lights only on attachment. Compiling
      // against the outdoor count would warm the wrong program variants.
      if(!persistent&&child.isLight){
        // The target scene already contains these zero-intensity slots.
        // Count only overflow or different light types during precompile.
        if(localDev&&child.isPointLight&&!child.castShadow&&
            (next.previewLampCount||0)<spareLights.length)
          next.previewLampCount=(next.previewLampCount||0)+1;
        else incomingLights.push(child);
      }
      const mat=child.material,map=mat?.map;
      if(parallel&&child.isMesh&&mat?.isMaterial&&
          (library || (child.isInstancedMesh&&mat.isMeshStandardMaterial&&variants.size<16)))
        variants.set(mat,child);
      if((map?.isCanvasTexture||map?.name==='Shared room finishes')&&map.image?.width&&map.image.height)maps.add(map);
      if(mat?.emissiveMap?.isCanvasTexture)maps.add(mat.emissiveMap);
    });
    let pixels=0,start=performance.now();
    for(const map of maps){
      if(signal.aborted)return;
      if(pixels>=524288||performance.now()-start>=2){
        await roomPause(signal);
        if(signal.aborted)return;
        pixels=0;start=performance.now();
      }
      try{renderer.initTexture(map)}catch{return}
      pixels+=map.image.width*map.image.height;
    }
    if(variants.size){
      await roomPause(signal);
      if(signal.aborted)return;
      // Use the real lighting/fog state but only compile these materials.
      // One light inventory per room, never one per shader or frame.
      const batch=new T.Group();
      // Three counts lights via traverseVisible and materials via traverse.
      // Resident rooms already have their slots in the target scene.
      batch.traverseVisible=visit=>incomingLights.forEach(light=>visit(light));
      // Doe has many more than 16 materials. Include later shelves and
      // reading lamps, but submit them in bounded groups between paints.
      const list=Array.from(variants.values());
      const size=library?8:16;
      const pending=new Set(),seen=new Set();
      function reflectOne(){
        for(const program of pending){
          if(!program.program){pending.delete(program);continue}
          if(!program.isReady())continue;
          pending.delete(program);
          program.getUniforms();
          break;
        }
      }
      for(let i=0;i<list.length;i+=size){
        if(i)await roomPause(signal);
        if(signal.aborted)return;
        const start=performance.now();
        batch.traverse=visit=>{
          for(let j=i;j<Math.min(i+size,list.length);j++)visit(list[j]);
        };
        try{
          const compiled=compileRoom(renderer,batch,G.three.camera,G.three.scene);
          if(library){
            // Reflect one completed link per slice before the first visible draw.
            for(const material of compiled||[]){
              const program=renderer.properties.get(material).currentProgram;
              if(program?.isReady&&!seen.has(program)){seen.add(program);pending.add(program)}
            }
            reflectOne();
          }
        }
        finally{recordCost('room shaders',start)}
      }
      // Bound the extra wait even if the driver is still compiling.
      const deadline=performance.now()+160;
      while(pending.size&&performance.now()<deadline){
        await roomPause(signal);
        if(signal.aborted)return;
        reflectOne();
      }
    }
    // Keep a paint after GPU work or a long preparation slice. A cheap
    // inventory alone need not hold a ready doorway for another frame.
    return localDev&&!maps.size&&!variants.size&&performance.now()-began<2;
  }
  async function prepareStreet(venue,afterRelease){
    const request=new AbortController(),floor=floorAt(venue);
    const view=street={venue,request,front:venue.front,threshold:venue.threshold};
    try{
      // Reserve the slot before yielding so a second update cannot start
      // another build. Keep assembly out of the previous room's disposal frame.
      // Start preview work after paint, once this frame's street load
      // is known. Bound deferrals so continuous streaming cannot starve it.
      await budget.pause();
      if(view!==street||request.signal.aborted)return;
      if(afterRelease||district.roads.builtThisFrame){
        await budget.pause();
        if(view!==street||request.signal.aborted)return;
      }
      // All World previews share one admission slot. Separate expensive builds
      // from window, collision and seat registration, even for sync builders.
      const start=performance.now();
      const next=await buildVisit(venue,floor,request.signal);
      if(view===street&&performance.now()-start>=2)await budget.pause();
      const ready=view===street&&!next.resident&&await warmRoom(next,request.signal);
      if(view===street&&!ready)await budget.pause();
      if(view===street&&district.roads.builtThisFrame)await budget.pause();
      if(view!==street||!active||next.resident?.request.signal.aborted||view.front!==venue.front||view.threshold!==venue.threshold){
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
    const replacing=!!street?.place;
    if(street){
      const current=street.venue;
      if(current!==venue||street.front!==current.front||street.threshold!==current.threshold)clearStreet();
    }
    if(venue&&!street&&active&&G.mode==='play'&&!(performance.now()<venue.retryAt)&&
       G.sys.climb.solids.sources.includes(district.climb))void prepareStreet(venue,replacing);
  }
  // scan() reuses the inferred venue and clears its fields on every
  // rebind. Own failures at the physical threshold, not on that wrapper.
  // One retry per approach. No timer, detached rebuild or contact bypass.
  const failedEntries=new Map();
  const entryKey=v=>v.evansLanding??v.alternateSill??v.threshold??v.source??v;
  async function enter(venue,id){
    const key=entryKey(venue);
    try{
      if(street?.venue!==venue)clearStreet();
      let place=street?.place;
      if(!place){
        const floor=floorAt(venue),request=loading=new AbortController();
        const start=performance.now();
        const next=await buildVisit(venue,floor,request.signal);
        if(ticket===id&&performance.now()-start>=3)await budget.pause();
        if(ticket===id&&!next.resident){
          const ready=await warmRoom(next,request.signal);
          if(ticket===id&&!ready)await budget.pause();
        }
        if(loading===request)loading=null;
        if(ticket!==id||next.resident?.request.signal.aborted||!reachable(venue)||!G.player.grounded||!atEntrance(venue)||!G.sys.climb.solids.sources.includes(district.climb)){
          next.dispose();return;
        }
        place=install(next,venue,floor);
        if(venue.authored||venue.previewGlass)street={venue,request,place,front:venue.front,threshold:venue.threshold};
      }
      room=place;
      const start=performance.now();
      try{place.connect()}finally{recordCost('door connection',start)}
      remember();
      room.open=true;
      room.travel=0;
      room.physics.localSource=localSource;
      // Doe parks its own pair hidden. Restore the closed pose in the same
      // turn that cuts the facade, even if assembly finished between frames.
      if(venue.id==='cal-doe-main'&&room.track){
        const p=G.player.pos,dx=p.x-room.x,dz=p.z-room.z;
        room.track(dx*room.c-dz*room.s,dx*room.s+dz*room.c,p.y,false);
      }
      room.tick=performance.now();
      prompt(venue);
      readyAt=room.tick+400;
      if(G.player.ride)G.sys.mount.dismount();
      offTravel=on('player:teleport',leave);
      failedEntries.delete(key);
    }catch(error){
      if(ticket!==id)return;
      if(error.name==='AbortError'){leave();return}
      const {x,z,radius}=venue.door;
      failedEntries.set(key,{x,z,r:Math.max(4,C.INTERACT_RANGE+(radius??1)+1),
        after:failedEntries.has(key)?Infinity:performance.now()+5000});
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
  function onLanding(venue,approaching){
    const p=G.player,dx=p.pos.x-venue.door.x,dz=p.pos.z-venue.door.z;
    const angle=venue.evansLanding?venue.entryYaw:venue.yaw;
    const c=Math.cos(angle),s=Math.sin(angle);
    const u=dx*c-dz*s+venue.offset;
    // Stay on the real flat landing. A sideways pass or a player
    // standing below the steps must never switch the collision store.
    if(u<-.12||u>1.85||Math.abs(dx*s+dz*c)>.99||
       Math.abs(p.pos.y-origin.y-(venue.evansLanding?.y??venue.floor))>.18)return false;
    // A busy preview can finish after the player has stopped at the leaf.
    // Let a stationary player at the sill retry without backing up.
    return !approaching||p.vel.x*c-p.vel.z*s<-.08||
      (u<=.85&&Math.hypot(p.vel.x,p.vel.z)<=.08);
  }
  function atEntrance(venue){
    if(venue.atTrack)return venue.atTrack(G.player.pos);
    if(venue.portico&&!onLanding(venue,false))return false;
    const {door,offset}=venue,p=G.player.pos,yaw=venue.entryYaw??venue.yaw;
    const dx=p.x-door.x,dz=p.z-door.z,c=Math.cos(yaw),s=Math.sin(yaw);
    const u=dx*c-dz*s+offset;
    return !(u<-.35||u>(venue.authored?3.75:2.7)||Math.abs(dx*s+dz*c)>1.18||Math.abs(p.y-(venue.entryHeight==null?door.y:origin.y+venue.entryHeight))>1.5);
  }
  function approach(venue){
    if(venue.portico&&!onLanding(venue,true))return;
    if(venue.canEnter&&!venue.canEnter())return;
    if(venue.portal&&venue.failedSource){
      if(venue.failedSource===venue&&reachable(venue))return;
      venue.failedSource=null;
    }
    if(failedEntries.size&&performance.now()<failedEntries.get(entryKey(venue))?.after)return;
    if((street?.venue===venue&&!street.place)||(venue.remote&&!venue.front))return;
    if(pending||room||walk||!venue.door.available||!G.player.grounded||
       venue.infoOnly||performance.now()<readyAt||!reachable(venue))return;
    if(!atEntrance(venue))return;
    const preview=street?.venue===venue?street.place:null;
    if(preview?.releaseShaders?.ready&&!preview.releaseShaders.ready()){
      // Spend only the remaining approach distance on parallel compilation.
      // Never keep the player waiting at the sill or hold a closed door.
      const p=G.player.pos;
      const distance=(p.x-preview.x)*preview.c-(p.z-preview.z)*preview.s;
      if(distance>1.65&&G.player.speed>.1){
        preview.shaderDeadline??=performance.now()+180;
        if(performance.now()<preview.shaderDeadline)return;
      }
    }
    pending=true;
    readyAt=performance.now()+1500;
    if(venue.portal){clearStreet();void openCafe(++ticket)}
    else void enter(venue,++ticket);
  }
  function activate(){
    active=true;
    campusLighting(reserveLights&&district.frame.home);
    if(!G.interactables.includes(service))G.interactables.push(service);
    for(const venue of all){
      if(venue!==inferred)prompt(venue);
      if(!G.interactables.includes(venue.door))G.interactables.push(venue.door);
    }
  }
  function deactivate(){
    active=false;leave();failedEntries.clear();resetResidents();campusLighting(false);
    for(const venue of venues)if(venue.remote)releaseFront(venue);
    const index=G.interactables.indexOf(service);
    if(index>=0)G.interactables.splice(index,1);
    for(const venue of all){
      const {door}=venue;
      venue.threshold?.valleyEntry?.update(null,0);
      door.available=door.enabled=false;
      if(G.focus===door)G.focus=null;
      const i=G.interactables.indexOf(door);
      if(i>=0)G.interactables.splice(i,1);
    }
  }
  let aboveDoors=false;
  function update(a,b){
    // Do not assemble interiors beneath a rocket while orbit is being
    // prepared. Release parked rooms once, then restart the normal door
    // inventory on descent. Always preserve active visits and transitions.
    const flying=G.player.ride?.rocket && !G.player.grounded;
    if(flying && !room && !walk && !pending && G.sys.real?.altitude>(aboveDoors?14:28)){
      if(!aboveDoors){
        aboveDoors=true;
        clearStreet();
        resetResidents();
        for(const v of all)v.door.enabled=v.door.available=false;
      }
      return false;
    }
    aboveDoors=false;
    if(failedEntries.size){
      const p=G.player.pos;
      for(const [key,f] of failedEntries){
        if((p.x-f.x)**2+(p.z-f.z)**2>f.r*f.r)failedEntries.delete(key);
      }
    }
    campusLighting(reserveLights&&active&&district.frame.home);
    followCafe(a,b);
    if(room){
      if(room.stacksLink)followLibrary();
      const within=inside();
      if(nearbyOnly&&within&&!room.inside)arrivalQuietUntil=performance.now()+2200;
      if(room.track){
        const p=G.player.pos,dx=p.x-room.x,dz=p.z-room.z;
        room.track(dx*room.c-dz*room.s,dx*room.s+dz*room.c,p.y,within);
      }
      room.update?.(within);
      if(room.windows&&within!==room.inside)G.three.renderer.shadowMap.needsUpdate=true;
      if(within&&!room.inside)room.shelter=G.env.indoors;
      // VLSB keeps the floor map and contacts active across its open court.
      if(within)G.env.indoors=!room.openAir;
      else if(room.inside)G.env.indoors=room.shelter;
      room.inside=within;
      if(!room.venue.inferred&&!room.venue.remote&&!district.frame.home)leave();
      else if(advanceDoor(room,within||room.retain?.(),(a-room.venue.x)**2+(b-room.venue.z)**2,room.moveDoor))leave(true);
    }
    const preview=!room&&!pending&&!walk&&active&&G.mode==='play';
    if(preview)budget.begin(G.three,origin,a,b);
    let nearest,best=Infinity;
    for(const venue of venues){
      if(venue.bind){
        if(!district.frame.home||!venue.bind()){
          if(residents.has(venue))retire(residents.get(venue));
          venue.door.enabled=venue.door.available=false;
          continue;
        }
        if(venue.id==='cal-vlsb-north'){
          const controller=venue.threshold.valleyEntry;
          if(!controller)vlsbApproach(venue,a,b);
          const distance=controller?.approach(venue,a,b);
          // Start the ordinary resident promise on outdoor approach without
          // waiting for an idle streaming frame or any action from the player.
          if(distance<100&&preview&&persistent&&venue.create&&G.sys.climb.solids.sources.includes(district.climb)){
            const entry=residents.get(venue);
            if(entry?.anchor===venue.threshold&&!entry.ready)void startRoom(entry);
          }
          // Drive the exterior every frame, even before entering and after
          // handing back the walk. Only expose an assembled public route.
          const resident=residents.get(venue);
          const ready=room?.venue===venue||street?.venue===venue&&street.place||
            resident?.anchor===venue.threshold&&resident.raw;
          controller?.update(active&&ready?G.player.pos:null,G.time.dt);
        }
        if(venue.wing===29)moffittApproach(venue,a,b,origin.y,ground,G.player.pos.y);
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
      if(!persistent&&preview&&venue.authored&&(!venue.remote||venue.front)){
        const score=budget.score(venue,d2,street?.venue===venue);
        if(score<best){nearest=venue;best=score}
      }
      const enabled=(venue.remote?!district.frame.home:district.frame.home)&&(room?venue===room.venue:d2<144||venue.previewGlass&&d2<625&&streetDistance(venue,a,b,x,z)<196);
      if(enabled&&venue.remote&&!room)door.y=origin.y+(venue.front?.courtY??ground(x,z,true));
      if(enabled!==door.available){
        door.available=enabled;
        prompt(venue);
      }
      if(enabled&&!venue.infoOnly&&(venue.create||venue.portal))approach(venue);
    }
    if((persistent||windowHall&&(residents.size||nearHall(a,b)))&&
       active&&G.mode==='play'&&G.sys.climb.solids.sources.includes(district.climb))
      backgroundRooms(a,b);
    // Only one doorway can own the player. Reuse the same group when
    // the player reaches the sill, including while the door swings shut.
    if(preview){
      if(G.player.grounded&&!G.player.deck&&!G.player.seat&&performance.now()>=searchAt){
        const scanStart=performance.now();
        searchAt=scanStart+300;
        if(!venues.some(v=>(v.remote?!district.frame.home:district.frame.home)&&(v.x-a)**2+(v.z-b)**2<(v.source?.listing?.node?9:36)))scan(a,b);
        else dynamic.available=dynamic.enabled=false;
        recordCost('room search',scanStart);
      }
      if(!persistent)for(const v of all){
        if(!v.previewGlass||!v.create||!v.door.available||v.authored)continue;
        const d2=streetDistance(v,a,b,v.x,v.z);
        if(d2>196||Math.abs(G.player.pos.y-v.door.y)>2.4)continue;
        const doorD=(a-v.x)**2+(b-v.z)**2;
        if(v.plate&&!v.source?.shellGlass&&doorD>(street?.venue===v?100:36))continue;
        const score=doorD<6?doorD-7:budget.score(v,d2,street?.venue===v);
        if(score<best){best=score;nearest=v}
      }
      if(!persistent){
        const current=street?.venue;
        followStreet(budget.choose(nearest,current?.previewGlass&&!current.door.available?null:current));
      }
    }
    updateService();
    if(walk){dynamic.available=dynamic.enabled=false;return false}
    if(!room){
      // A preview never activates movement or service interactions.
      if(dynamic.available&&!inferred.infoOnly&&inferred.create)approach(inferred);
      return false;
    }
    dynamic.enabled=false;
    return room.inside;
  }
  function entrance(name){
    const micro=microApproach(name,venues.find(v=>v.id==='cal-vlsb-north')?.host?.entry);
    if(micro)return micro;
    const venue=venues.find(v=>v.tenant&&(v.tenant===name||v.name===name));
    if(!venue)return;
    return {x:venue.x,z:venue.z,normal:venue.outward,approach:venue.approach??3.25,pitch:.13};
  }
  function miniEntries(add){
    for(const venue of venues){
      if(venue.infoOnly||Boolean(venue.remote)===district.frame.home)continue;
      if(venue.bind&&!venue.threshold)continue;
      // Prompts follow the approaching player. Map pins stay at the sill.
      const [x,z]=venue.site(0);
      add(x,z,venue.outward);
      if(venue.id==='cal-vlsb-north')for(const d of vlsbDoors){
        if(!d.court&&d.id!=='north')add(...venue.site(-d.z,d.x),venue.outward+(d.id==='se'?Math.PI:0));
      }
    }
  }
  function supportedWalk(x,z,y){
    if(!room?.supportedWalk)return false;
    const dx=x-room.x,dz=z-room.z;
    return room.supportedWalk(dx*room.c-dz*room.s,dx*room.s+dz*room.c,y);
  }
  // Last resort for M and the HUD. A sketch of the mounted collision slice,
  // never a plan for routing, a street preview or an unbuilt floor.
  const sketches=new WeakMap();
  function collisionMap(corridor){
    // A mapped street threshold can be active before its basement is mounted.
    if(corridor?.entryMap){
      const landing=corridor.entryMap(G.player.pos);
      if(landing)return landing;
      if(!corridor.group)corridor=null;
    }
    const p=G.player.pos,shop=!corridor&&!room&&insideCafe();
    const place=corridor??(shop?walk:room);
    if(!place||(!corridor&&!shop&&!inside()))return;
    const venue=corridor?null:shop?cafe:room.venue;
    const yaw=corridor?Math.PI/2:venue.yaw,c=Math.cos(yaw),s=Math.sin(yaw);
    const anchor=corridor?place.group.position:shop?cafe.door:room;
    const point=(x,z)=>[(x-anchor.x)*s+(z-anchor.z)*c,(z-anchor.z)*s-(x-anchor.x)*c];
    const [x,z]=point(p.x,p.z);
    const base=place.floor??anchor.y-origin.y;
    const level=place.floorAt?.(-z,x,p.y)??base;
    const feet=origin.y+level;
    if(!Number.isFinite(x+z+feet)||Math.abs(p.y-feet)>2.3)return;
    let sheet=sketches.get(place);
    if(!sheet||Math.abs(sheet.y-feet)>1.8){
      const name=corridor?place.group.name:venue.name||venue.tenant;
      if(!name||typeof name!=='string')return;
      const rooms=[],footprints=[],features=[],doors=[];
      const band=(x,z,w,d)=>{
        const last=rooms[rooms.length-1];
        if(last&&last.x===x&&last.w===w&&Math.abs(last.z+last.d-z)<1e-6)last.d+=d;
        else rooms.push({x,z,w,d,kind:'hall',name:''});
      };
      if(corridor){
        // Slice the clipped path rectangles, never the giant support slab.
        // Use horizontal runs at most one metre high for diagonal aisles.
        for(const q of place.paths){
          const n=Math.max(1,Math.ceil(2*q.rz)),d=2*q.rz/n;
          for(let i=0;i<n;i++){
            const dz=(i+.5)*d-q.rz;
            let left=-q.rx,right=q.rx;
            for(const [a,b,r] of [[q.c,q.s,q.h],[-q.s,q.c,q.r]]){
              if(Math.abs(a)<1e-8)continue;
              const mid=-b*dz/a,half=r/Math.abs(a);
              left=Math.max(left,mid-half);right=Math.min(right,mid+half);
            }
            if(right>left)band(q.x+left,q.z+dz-d/2,right-left,d);
          }
        }
        features.push(...place.directory);
      }else{
        const {half,depth}=venue;
        if(!(half>0&&depth>0&&Number.isFinite(half+depth)))return;
        if(shop){
          // The V&A lining starts behind the 78 cm storefront reveal.
          band(-1.2,0,2.4,.78);
          band(-half,.78,2*half,depth);
        }else if(!place.contains&&!place.floorAt){
          band(-half,0,2*half,depth);
        }else{
          // Bound sampling even for a large gallery. Only keep runs on
          // this walking surface, never fill the holes in a shaped floor.
          const nx=Math.min(48,Math.ceil(half*4)),nz=Math.min(64,Math.ceil(depth*2));
          const w=2*half/nx,d=depth/nz;
          for(let j=0;j<nz;j++){
            let start=-1;
            for(let i=0;i<=nx;i++){
              const u=-(j+.5)*d,v=(i+.5)*w-half;
              const ok=i<nx&&(!place.contains||place.contains(u,v))&&
                Math.abs((place.floorAt?.(u,v,p.y)??base)-level)<1.5;
              if(ok&&start<0)start=i;
              if(!ok&&start>=0){band(start*w-half,j*d,(i-start)*w,d);start=-1}
            }
          }
        }
        const bay=place.sideBay;
        if(bay)band(bay.side>0?half:-half-bay.span,bay.near,bay.span,bay.far-bay.near);
        if(Math.abs(base-level)<.4){
          // Only the walk-through café portal here opens directly onto Etcheverry Plaza.
          features.push({kind:'exit',name:venue.exit||'',x:0,z:0,to:[],outdoors:shop});
          if(shop||venue.create===createCafe)doors.push([0,0,2.4,0]);
          if(Array.isArray(place.till)&&Number.isFinite(place.till[0]+place.till[1])){
            const [a,b]=point(origin.x+place.till[0],origin.z+place.till[1]);
            features.push({kind:'service',name:'',x:a,z:b,to:[]});
          }
        }
      }
      if(!rooms.length)return;
      // Moving panels aren't permanent walls. Preserve orientation of
      // fixed partitions, round columns and low furniture in plan space.
      const solids=place.store?.all||[];
      for(let i=0;i<solids.length&&i<4096&&footprints.length<768;i++){
        const q=solids[i];
        if(q.top<=feet+.12||q.lo>feet+1.8||q.sweepRadius||q.tilt)continue;
        const points=[];
        if(q.r>0){
          for(let k=0;k<8;k++)points.push(point(q.x+q.r*Math.cos(k*Math.PI/4),q.z+q.r*Math.sin(k*Math.PI/4)));
        }else if(q.hx>0&&q.hz>0){
          for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])
            points.push(point(q.x+a*q.hx*q.c+b*q.hz*q.s,q.z-a*q.hx*q.s+b*q.hz*q.c));
        }
        if(points.length)footprints.push({kind:q.top>feet+1.8?'partition':'fixture',points});
      }
      const id=String(corridor?.mapLevel??'Current level');
      const floor={id,y:level-base,building:'mounted-visit',revision:1,
        mapOrigin:'generated-collision',estimated:true,rooms,doors,features,footprints};
      sheet={id,name,outline:true,room:name,plans:[floor],planAngle:Math.PI/2-yaw,y:feet};
      sketches.set(place,sheet);
    }
    return {...sheet,x,z};
  }
  return {collisionMap,miniEntries,activate,deactivate,update,leave,entrance,insideCafe,surface,inside,resolveWalk,supportedWalk,
    // The mounted door frame, only on the supported entrance level.
    get surveyRoom(){
      return room?.inside&&room.mapAt&&!room.openAir&&Math.abs(G.player.pos.y-room.y)<.45?room:null;
    },
    get stockHost(){
      if(!room?.inside||!room.stockHost||Math.abs(G.player.pos.y-room.y)>.45)return null;
      return room.stockHost;
    },
    get indoorMap(){
      const p=G.player.pos;
      if(!room)return;
      const tower=room.towerMap?.(p);
      if(tower?.plans?.some(f=>f.id===tower.id&&f.rooms?.length))return tower;
      const dx=p.x-room.x,dz=p.z-room.z,u=dx*room.c-dz*room.s,v=dx*room.s+dz*room.c;
      // Use the live collision envelope even before the inside flag flips.
      if(!room.inside&&!localSource(p.x,p.z,p.y))return;
      const threshold=u>=0&&!room.extendsRoom?.(u,v);
      if(threshold&&room.venue.wing===122)return;
      if(threshold&&(!room.open||u>1.1||(room.sillDistance?.(v)??Math.abs(v))>1.2||p.y>=room.y+2.76))return;
      const plan=room.mapAt?.(u,v,p.y);
      if(plan?.plans?.some(f=>f.id===plan.id&&f.rooms?.length))
        return {...plan,arrival:plan.stock?undefined:arrival.bind(null,room),planAngle:plan.planAngle??Math.PI/2-room.venue.yaw};
    },
    get roomName(){
      if(!room?.inside||!room.roomName)return;
      const p=G.player.pos,dx=p.x-room.x,dz=p.z-room.z;
      return room.roomName(dx*room.c-dz*room.s,dx*room.s+dz*room.c,p.y);
    },
    // The enclosed Gardner floors sit directly under the outdoor campus.
    get belowCampus(){
      if(!room?.inside)return false;
      if(room.venue.id==='mlk-lobby')return G.player.pos.y<room.y-.25;
      return room.venue.id==='cal-doe-main' && G.player.pos.y<room.y-2.5;
    },
    get indoorArt(){return room?.indoorArt},
    artView:aspect=>room?.artView?.(aspect),
    get museum(){return room?.venue.gallery},
    get inTower(){return !!room?.venue.threshold?.stairs||!!room?.venue.stock},
    // Continue the same boom policy across the fitted courtyard sill.
    // Weather, maps and movement still switch at the actual wall.
    get thresholdCamera(){
      if(room?.venue.id!=='cal-north-gate-south/press')return false;
      const {x,y,z}=G.player.pos;
      return !!localSource(x,z,y);
    },
    cameraLimit(x,y,z,bx,by,bz,dist){
      if(!room||room.openAir)return dist;
      if(room.venue.id==='cal-north-gate-south/press'){
        // The press ceiling ends at the facade. Never project it across
        // the courtyard when looking in. The boom probes handle the jambs.
        if(by<=0)return dist;
        const {c,s}=room,u=(x-room.x)*c-(z-room.z)*s,du=bx*c-bz*s;
        const t=(room.y+room.venue.ceiling-y-.2)/by;
        if(t>0&&u+t*du<=0)dist=Math.min(dist,Math.max(.35,t));
        // Retain the lower header on rays passing through the opening.
        const head=(room.y+2.76-y-.2)/by;
        if(head>0){
          const at=u+head*du;
          if(Math.abs(at)<=.22)dist=Math.min(dist,Math.max(.35,head));
          else if(at*du<0)dist=Math.min(dist,Math.max(.35,(Math.sign(at)*.22-u)/du));
        }
        return dist;
      }
      if(!room.inside)return dist;
      if(by>0){
        const top=Math.min(room.y+(room.totalHeight??room.venue.ceiling),room.solids?.ceiling?.(x,z,y)??Infinity);
        if(top>y)dist=Math.min(dist,Math.max(.35,(top-y-.2)/by));
      }
      // The player-height support and the ceiling over the target can
      // both miss a slab the lens crosses farther along its own path.
      dist=indoorBoom(room,x,y,z,bx,by,bz,dist);
      if(!room.cameraLimit)return dist;
      const dx=x-room.x,dz=z-room.z,{c,s}=room;
      return room.cameraLimit(dx*c-dz*s,dx*s+dz*c,y,bx*c-bz*s,bx*s+bz*c,by,dist);
    },
    get sheltered(){return !!room?.inside&&!room.openAir},get activeDoor(){return !!room||!!walk}};
}
