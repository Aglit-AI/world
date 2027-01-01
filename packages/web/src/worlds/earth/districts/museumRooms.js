import {roomFinish} from './roomFinish.js';
import {installKoshland} from './koshland.js';
import {clear as libraryWidth} from './koshlandPlan.js';
import {galleryFlight} from './galleryFlights.js';
import {handmade} from './handmade.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {galleryPlans,hall} from './galleryPlans.js';
import {mooreLift,mining,atrium} from '../regions/us/berkeley/campusVisitFit.js';
// Small indoor scenes on World's existing walk, camera, journal and interaction
// systems. See assets/museums/museum-galleries.md for measured vs reconstructed elements.
import * as T from 'three';
import {G} from '../../../core.js';
import {t} from '../../../i18n.js';
import {DIALOGUES} from '../../dwamptopia/content/data.js';
import {collectArt} from '../../../journal/artCollection.js';
import {inOpenCourt,courtRoom,courtContains,courtHeight,drawCourt,southeast,northeast,vestibuleDepth} from './vlsbCourt.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {photographArt} from './artThumbnail.js';
import {miniature} from './miniatures.js';

// All exhibit positions, collision and inspection cameras share the
// coordinate frame of the doorway. All dimensions are in metres.
export async function walkGallery(site,origin,threshold,door,yaw,signal,entry,assemble){
  const load=({
    denon:()=>import('./denon.js'),
    'deep-time':()=>import('./fossilHall.js'),
    'wallace-atrium':()=>import('./wallaceAtrium.js'),
    moore:()=>import('./mooreLobby.js')
  })[site.gallery];
  const module=await load();
  signal.throwIfAborted();
  const plan=await module.plan(signal);
  if(signal.aborted){plan.dispose?.();signal.throwIfAborted()}
  const {h,r,ceiling,works}=plan;
  const berkeley=site.gallery==='wallace-atrium',inMoore=site.gallery==='moore';
  // North entrance to VLSB is on the floor above the fossil cast.
  // Offset the gallery west to stay clear of the open court.
  const lead=plan.lead??(berkeley?atrium.lead:mining.lead);
  const drop=berkeley?atrium.drop:0;
  const opening=plan.opening??(berkeley?atrium.opening:0);
  const rear=r+(inMoore?mining.rear:0);
  const [ox,oz]=door(-lead-r,opening);
  const normal=yaw+Math.PI/2,c=Math.cos(normal),s=Math.sin(normal);
  const group=new T.Group(),store=createStore(),kit=miniature();
  const X=origin.x+ox,Y=origin.y+threshold-drop,Z=origin.z+oz;
  group.position.set(X,Y,Z);
  group.rotation.y=normal;
  group.name=site.name;
  Object.assign(group.userData,handmade,{gallery:site.gallery});
  const localX=(a,b)=>(a-X)*c-(b-Z)*s,localZ=(a,b)=>(a-X)*s+(b-Z)*c;
  // Use the collision frame, including rotated rails. Keep the same array
  // while walking so the shared guide can reuse its flood field.
  const galleryMap=site.gallery==='deep-time'||site.gallery==='denon';
  const obstacles=berkeley||inMoore||galleryMap?[]:undefined;
  function barrier(x,z,width,depth,yaw=0,lo=-.22,hi=ceiling,sample){
    if(obstacles&&!sample){
      const a=Math.abs(Math.cos(yaw)),b=Math.abs(Math.sin(yaw));
      obstacles.push([opening-x,lo,lead+r-z,width*a+depth*b,hi-lo,depth*a+width*b]);
    }
    const q=box(X+x*c+z*s,Z+z*c-x*s,width/2,depth/2,normal+yaw,Y+lo,Y+hi,'smooth',{noGrip:true});
    if(berkeley&&sample)q.stair=true;
    if(sample)q.sampleTop=(a,b)=>Y+sample(localX(a,b),localZ(a,b));
    return store.add(q);
  }
  const nmnh=site.gallery==='deep-time'&&galleryPlans.find(f=>f.building===site.gallery&&f.id==='1');
  const sill=nmnh&&nmnh.rooms.find(p=>p.kind==='passage'&&p.z===0);
  const ice=nmnh&&nmnh.rooms.find(p=>p.id==='nmnh-ice');
  const oceanRoom=nmnh&&nmnh.rooms.find(p=>p.id==='nmnh-ocean');
  let bio,mallRoute,west;
  function dispose(){
    bio?.lifts.dispose();
    west?.dispose();
    group.removeFromParent();
    group.traverse(obj=>{
      if(!obj.isMesh)return;
      if(obj.material.map&&!obj.material.userData.sharedRoomFinish)obj.material.map.dispose();
      obj.material.dispose();
      obj.geometry.dispose();
    });
  }
  // Corridor datum follows the broad treads, with level landings at
  // each end. The approach blends only outside the wall plane.
  const {lowerEnd,run}=atrium,steps=22;
  const level=d=>drop*Math.min(1,Math.max(0,(d-lowerEnd)/run));
  function passage(){
    const {box:slab,rod}=kit;
    const x=opening,entrance=plan.fittedPassage;
    const w=entrance?.half??(sill?sill.w/2:1.2);
    // Denon's court arch rises above the usual flat vestibule ceiling.
    const soffit=plan.revealHeight??3.76;
    for(const sign of [-1,1]){
      const a=sign*h,b=x+sign*w;
      barrier((a+b)/2,r+.075,Math.abs(a-b),.17);
      if(berkeley&&sign>0){
        const y=atrium.storey,span=r+.05-libraryWidth/2;
        barrier(h,0,.18,2*r+.1,0,-.22,y-.01);
        barrier(h,0,.18,2*r+.1,0,y+2.76,ceiling);
        for(const side of [-1,1])barrier(h,side*(span+libraryWidth)/2,.18,span,0,y-.01,y+2.76);
      }else if(!inMoore&&(sign<0||site.gallery!=='deep-time'))barrier(h*sign,(r-rear)/2,.18,r+rear+.1);
      // Split the east wall, rails and backing at the same F2 return.
      for(const [a,b] of berkeley?(sign<0?[[vestibuleDepth,6.5],[9.5,lead]]:[[vestibuleDepth,lead]]):[[0,lead]]){
        const d=r+lead-(a+b)/2;
        barrier(x+sign*(w+.07),d,.14,b-a+.02,0,-.3,drop+soffit+.44);
        if(entrance)continue; // The fitted room supplies all visible passage surfaces.
        if(sill){
          // https://www.openstreetmap.org/node/2995259838 (2024, high: double door)
          // https://naturalhistory.si.edu/sites/default/files/media/file/260505-natural-history-museum-map-digital.pdf#page=1
          // 2026, high: Mall to Rotunda axis. Low: finish and dimensions,
          // estimated from fossilHall .20 wall, .44 base and 2.76 head.
          // Return the base inside the jamb, never into the clear width.
          const depth=lead-.2,mid=r+.2+depth/2,u=x+sign*(w+.07);
          slab(0x595549,u,.22,mid,.14,.44,depth);
          slab(0xddd4bf,u,(soffit+.44)/2,mid,.14,soffit-.44,depth);
        }else slab(0xe6ddc9,x+sign*(w+.07),(drop+soffit)/2-.01,d,.14,drop+soffit+.04,b-a+.01);
      }
      if(berkeley&&sign<0)slab(0xe6ddc9,x-1.27,drop+3.47,r+lead-8,.14,.55,3);
    }
    if(berkeley){
      barrier(0,-rear,2*h,.13,0,-.22,atrium.storey-.29);
      barrier(0,-rear,2*h,.13,0,atrium.storey+2.9,ceiling);
      for(const sign of [-1,1]){
        const a=sign*h,b=opening+sign*1.5;
        barrier((a+b)/2,-rear,Math.abs(a-b),.13);
      }
    }else if(!inMoore&&!oceanRoom)barrier(0,-rear,2*h,.13);
    // NMNH's split rear wall and contacts are built by fossilHall.
    barrier(x,r+.08,w*2,.18,0,entrance?.height??2.76,ceiling);
    barrier(0,(r-rear)/2,2*h,r+rear,0,ceiling-.08,ceiling+.12);
    if(entrance)return entrance.draw(slab,x,r,lead);
    slab(0xf3edda,x,drop+soffit,r+lead/2,2.4,.12,lead);
    if(!drop){
      if(sill){
        // The short double-door reveal is a custom flush slab. Its depth
        // is below the generic corridor minimum. Register the same top
        // for the guide and feet without laying a second floor over it.
        const deck=(mx,y,mz,width,depth)=>
          slab(0xdccbae,opening-mx,y-.088,r+lead-mz,width,.176,depth);
        // One solid top. Bake the center joint and fine grain into the
        // stone, aligned with the Rotunda central floor joint at x=0.
        const pixels=new Uint8Array(256*64*4);
        let seed=96;
        for(let i=0;i<256*64;i++){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const col=i%256,n=(seed>>>28)-7-(col===127||col===128?26:0);
          pixels.set([215+n,205+n,187+n,255],4*i);
        }
        const map=new T.DataTexture(pixels,256,64);
        map.colorSpace=T.SRGBColorSpace;
        map.generateMipmaps=true;
        map.minFilter=T.LinearMipmapLinearFilter;
        map.magFilter=T.LinearFilter;
        map.needsUpdate=true;
        const stone=new T.Mesh(new T.BoxGeometry(sill.w,.176,sill.d),
          new T.MeshStandardMaterial({map,roughness:.88}));
        stone.name="deep-time/mall-sill";
        stone.position.set(opening-sill.x-w,nmnh.y-.088,r+lead-sill.z-sill.d/2);
        stone.receiveShadow=true;
        group.add(stone);
        mallRoute=buildCirculation([nmnh],{
          covered:(_,p)=>p===sill,slab:deck,
          wall(mx,y,mz,width,height,depth){
            const px=opening-mx,pz=r+lead-mz;
            slab(0xe6ddc9,px,y+height/2,pz,width,height,depth);
            barrier(px,pz,width,depth,0,y,y+height);
          }
        });
        mallRoute.made.push({id:nmnh.id,x:sill.x,z:sill.z,w:sill.w,d:sill.d,y:nmnh.y});
      }else slab(0xdccbae,x,-.088,r+lead/2,2.4,.176,lead+.028);
      if(sill){
        const top=soffit-.06;
        slab(0xddd4bf,x,(top+2.76)/2,r+lead-.07,2*w,top-2.76,.14);
      }else slab(0xf1ead4,x,(soffit+2.7)/2,r+lead-.07,2.41,soffit-2.83,.14);
      if(lead>1)slab(0xfff6c4,x,soffit-.09,r+lead/2,.44,.07,.83);
      return;
    }
    slab(0xf3eee2,x,-.081,r+lowerEnd/2,2.4,.162,lowerEnd);
    const top=lowerEnd+run;
    slab(0xd8cdbd,x,drop-.08,r+(lead+top)/2,2.4,.16,lead-top+.02);
    for(let j=0;j<steps;j++){
      const a=(j+.5)/steps,d=r+lowerEnd+a*run,y=drop*a;
      slab(j%2?0xdbd6cb:0xe0dbd4,x,y-.078,d,2.4,.19,run/steps+.01);
      slab(0x756958,x,y+.024,d-.139,2.4,.014,.05);
    }
    for(const side of [-1,1]){
      const u=x+side*1.12,railEnd=berkeley?lead-vestibuleDepth:lead;
      const rail=d=>[u,level(d)+.94,r+d];
      for(const [a,b] of [[0,lowerEnd],[lowerEnd,top],...(berkeley&&side<0?[[top,lead-9.5],[lead-6.5,railEnd]]:[[top,railEnd]])])
        rod(0x51473e,rail(a),rail(b),.049);
      for(let i=0;i<13;i++){
        const d=1.02+1.91*i;
        if(d>railEnd||berkeley&&side<0&&Math.abs(lead-d-8)<1.6)continue;
        slab(0x8f7559,u,level(d)+.875,r+d,.17,.068,.063);
        slab(0x95857a,x+side*1.187,level(d)+1.8,r+d,.028,3.6,.056);
      }
    }
  }
  // The indoor solver queries this store alone at the Mall sill.
  // The room replaces outdoor collision at the sill. Keep the same
  // moving records in its spatial index throughout entry and return.
  if(inMoore&&entry?.miningContacts)for(const q of entry.miningContacts)store.add(q);
  if(nmnh&&entry?.mallContacts)for(const contact of entry.mallContacts)store.add(contact);
  const seats=[];
  let windows;
  function* buildGallery(){
    passage();
    yield;
    windows=module.windows?.(group,entry,r+lead);
    yield;
    if(berkeley)drawCourt(kit,barrier,windows);
    plan.draw({kit,group,seats,barrier,solid:barrier,walkIn:true,windows,passageLevel:level});
    yield;
    if(berkeley){
      bio=installKoshland(group,galleryPlans.filter(f=>f.building===site.gallery),barrier,Y,seats);
      yield;
    }
    if(inMoore){
      west=module.westLift(T,group,kit,barrier,Y,galleryPlans.filter(f=>f.building==='moore'),entry?.glazing?.wings);
      yield;
    }
    const room=kit.mesh(group);
    // Keep the shared kit’s lit vertex colours and World’s day/night exposure.
    // Apply the interior finish first. Glazing chains this shader hook.
    roomFinish(room.material,'gallery');
    windows?.install(room);
    room.receiveShadow=!!windows;
  }
  try{
    if(assemble)await assemble(buildGallery());
    else for(const _ of buildGallery()){} // direct entry
    signal.throwIfAborted();
  }catch(error){dispose();throw error}
  let focused,viewing;
  function artView(aspect){
    if(!viewing||!G.dialogue.active||G.dialogue.id!=='world_artwork'||!(aspect>0))return;

    const {eye:[a,b,c],target:[u,v,w],width,height}=viewing.shot;
    const distance=Math.hypot(a-u,b-v,c-w);
    // Reserve space below the subject for the shared dialogue box. Widen
    // the lens for portrait displays without backing through another wall.
    const span=Math.max(height/.64,width/(aspect*.88));
    const fov=Math.min(125,360/Math.PI*Math.atan(span/(distance*2)));
    const cos=Math.cos(normal),sin=Math.sin(normal);
    return [fov,X+a*cos+c*sin,Y+b,Z+c*cos-a*sin,
      X+u*cos+w*sin,Y+v-Math.min(span,distance*2.5)*.135,Z+w*cos-u*sin];
  }
  const inspect={kind:'artwork',radius:1,enabled:false,auto:false,use(){
    if(!this.enabled||!focused||!group.parent||G.mode!=='play'||G.uiHold||G.dialogue.active)return false;
    const work=focused;
    DIALOGUES.world_artwork={lines:[[work.name,work.fact]],indoorView:true};
    if(!G.sys.quests.startDialogue('world_artwork'))return false;
    viewing=work;
    // A natural history mount can be examined without adding a fossil
    // or a wildlife sighting to the Journal.
    if(work.viewOnly)return true;
    // An accession belongs to its collection even if its maker is unknown.
    const record={...work,view:site.loc,center:site.loc,gallery:site.gallery,place:site.name};
    const collect=plan.collect??collectArt;
    collect(work.id,record,ready=>photographArt(G.sys.real,artView,G.three.camera,ready));
    return true;
  }};
  // All three approaches activate the same room.
  // Only release the sweep on the exposed apron beyond the moving leaves.
  function exitLanding(a,b){
    const z=lead+r-localZ(a,b),x=opening-localX(a,b);
    return (z< -1.28&&Math.abs(x)<6.2)||(z>southeast.z+1.28&&Math.abs(x-southeast.x)<1.25)||
      (z< -1.28&&Math.abs(x-northeast.x)<1.25);
  }
  // The active room replaces district queries at the sill. Keep the very
  // same exterior contacts in both spatial indices, also across parking.
  if(berkeley&&entry?.valleyEntry)for(const q of entry.valleyEntry.contacts)store.add(q);
  let openAir=false;
  function update(within){
    const p=G.player.pos,x=localX(p.x,p.z),z=localZ(p.x,p.z);
    let next,range=Infinity;
    if(berkeley)openAir=within&&inOpenCourt(opening-x,lead+r-z);
    const height=p.y-Y;
    bio?.lifts.tick(opening-x,lead+r-z,height,within);
    west?.tick(-x,lead+r-z,height,within);
    const balcony=inMoore&&(Math.abs(height-mining.interval)<1.25||Math.abs(height-2*mining.interval)<1.25);
    if(within)for(const work of works){
      if(work.floorId){
        if(Math.abs(height-work.floorY)>.45||!bio?.contains(opening-x,lead+r-z)||
          bio.floor(height,opening-x,lead+r-z)?.id!==work.floorId)continue;
      }else if(!balcony&&Math.abs(height)>=1.25)continue;
      const [a,b,radius]=work.station;
      // Upper Moore viewers stand at the rail, not in the open well.
      const d=(a-x)**2+((balcony?(mining.r+mining.side)/2:b)-z)**2;
      if(d<radius*radius&&d<range){range=d;next=work}
    }
    if(next!==focused){
      focused=next;
      if(G.focus===inspect)G.focus=null;
      inspect.enabled=!!next;
      if(next)Object.assign(inspect,{id:'exhibit_'+next.id,ref:next.id,label:next.name,
        prompt:'Examine'});
    }
    inspect.x=p.x;inspect.y=p.y;inspect.z=p.z;
  }
  function release(){
    inspect.enabled=false;
    focused=viewing=undefined;
    if(G.focus===inspect)G.focus=null;
    const i=G.interactables.indexOf(inspect);
    if(i>=0)G.interactables.splice(i,1);
  }
  G.interactables.unshift(inspect);
  const label=p=>p.key?{...p,name:t(p.key,p.name)}:p;
  const localizePlan=f=>({...f,...(f.floorKey?{floorLabel:f.building==='deep-time'?f.id+' · '+t(f.floorKey,'First Floor'):t(f.floorKey,f.floorLabel)}:{}),
    rooms:f.rooms.map(label),features:f.features.map(label)});
  const plans=galleryPlans.filter(f=>f.building===site.gallery).map(localizePlan);
  // A flat flood must not use a sloping flight as a passage between
  // two disconnected landings. These masks affect guidance only.
  if(inMoore)for(const sign of [-1,1]){
    obstacles.push([sign*(mining.inner+mining.outer)/2,0,lead+2*r+mining.rear/2,.3,3*mining.interval,mining.rear]);
  }
  if(berkeley)obstacles.push([opening,0,lead+r-atrium.start+atrium.arc,.3,3*atrium.storey,2*atrium.breadth]);
  const decks=berkeley?plans.filter(f=>!['LM','UM'].includes(f.id)):plans;
  const north=berkeley&&plans.find(p=>p.id==='2');
  function levelAt(u,y,v){
    if(west){
      const departure=west.riding(v,-u);
      if(departure)return plans.find(p=>p.id===departure.id);
      return plans.find(p=>p.id===String(Math.max(1,Math.min(4,2+Math.round((y-Y)/mining.interval)))));
    }
    if(bio?.contains(v,-u))return bio.floor(y-Y,v,-u);
    if(north&&courtContains(v,-u))return north;
    // Compare actual foot height in the room frame. At VLSB the north
    // entrance descends from the level above the fossil display.
    if(north&&u>-lead)return level(lead+u)>drop/2?north:decks[0];
    const rise=berkeley?atrium.storey:inMoore?mining.interval:0;
    return decks[rise?Math.max(0,Math.min(decks.length-1,Math.round((y-Y)/rise))):0];
  }
  const roomName=(u,v,y)=>(berkeley&&courtRoom(v,-u))||levelAt(u,y,v).rooms.find(p=>p.name&&v>=p.x&&v<=p.x+p.w&&-u>=p.z&&-u<=p.z+p.d)?.name||site.name;
  return {group,store,seats,update,artView,drop:inMoore?mining.interval:drop,windows,floor:threshold,
    get openAir(){return openAir},
    ...(inMoore?{sweepEntry:true,solids:createSolids([store]),
      extendsRoom:(u,v,y=G.player.pos.y)=>west?.wingFloor?.(v,-u,y-Y)!=null}:{}),
    ...(berkeley?{sweepEntry:true,exitLanding,solids:createSolids([store]),
      supportedWalk:(u,v,y)=>bio.contains(v,-u)&&bio.supported(v,-u,y-Y),
      extendsRoom:(u,v)=>courtContains(v,-u)||bio.contains(v,-u)}:{}),
    // Retain the irregular footprint. Only extend beyond the north
    // wall inside the new gallery, including its perimeter solids.
    ...(ice?{extendsRoom:(u,v)=>(v>=ice.x-.1&&v<=ice.x+ice.w+.1&&
      -u>=ice.z-.1&&-u<=ice.z+ice.d+.1)||!!(oceanRoom&&v>=oceanRoom.x-.1&&
      v<=oceanRoom.x+oceanRoom.w+.1&&-u>=oceanRoom.z-.1&&-u<=oceanRoom.z+oceanRoom.d+.1)}:{}),
    roomName:plans.length?roomName:undefined,
    mapAt:plans.length?(u,v,y)=>({name:site.name,room:roomName(u,v,y),id:levelAt(u,y,v).id,plans,x:v,z:-u,localizePlan,obstacles,
      circulation:mallRoute??bio?.circulation,liftStops:west?.stops??bio?.lifts.stops,
      footY:y-Y,stairGuide:berkeley||inMoore?galleryFlight:undefined,
      orientation:site.gallery==='denon'
        ?t('art.denonExcerpt','Room 711 only · The court passage is a game shortcut. The Pyramid route is outside this map.')
        :site.gallery==='deep-time'
          ?t('art.deepExcerpt','Partial first floor · National Mall at top. From the Rotunda, take the east opening into Fossils Hall.')
          :t('art.galleryEstimate','Estimated excerpt · Entrance at top')}):undefined,
    // The remote shell mask is centered on the entire occupied volume.
    // The entry and the glazing keep their original rotunda coordinates.
    dimensions:{depth:inMoore?mooreLift.end:lead+r+rear,ceiling,drop:inMoore?mining.interval:drop,...(site.gallery==='deep-time'?
      {half:(h+hall.end)/2,opening:(h-hall.end)/2}:{half:h,opening})},
    contains(u,v){
      // Include the full solid reveal. A handhold trace probes every
      // 8 cm and must hit the room's smooth, no-grip wall before the
      // exterior footprint becomes eligible behind the glazing.
      if(inMoore&&-u>lead+r+rear)return v>=mooreLift.face-2.64&&v<h+.1&&-u<mooreLift.end+.1;
      if(u> -lead+.17)return Math.abs(v)<1.34;
      if(site.gallery==='deep-time'&&v< -h)return v>=-hall.end-.09;
      return Math.abs(v-opening)<h+.09;
    },
    floorAt:(u,v,y)=>threshold-drop+(west?.surface(v,-u,y-Y)??(bio?.contains(v,-u)?bio.surface(v,-u,y-Y):berkeley&&courtContains(v,-u)?courtHeight(v,-u):mallRoute?.surface(v,-u,y-Y)??level(lead+u))),
    dispose(){release();dispose()}};
}
