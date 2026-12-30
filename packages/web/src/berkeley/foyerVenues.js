// Match the same survey edges used to draw each exterior. Only fit rooms
// behind a real, named primary entrance. Keep reviewed shells independent.
import * as T from 'three';
import {box} from '../mechanics/climb/solids.js';
import {gymSlab,trackGymSlab} from '../worlds/earth/regions/us/berkeley/campusFloorMask.js';
import {entryInside,fitEntry} from './entryFit.js';
import {winding} from './shops.js';
import {chemistryEntry} from './chemistryRooms.js';
import {arrivals} from './westArrivals.js';

export function campusArrival(b,style,ground,gymEast=false){
  const p=style?.berkeley,slot=p?.slot;
  let i=gymEast?13:p?.main,j=i+1,vertex;
  const edge=b.campusArt?.edgeHall&&b.campusArt.id;
  if(style?.lab==='Latimer Hall'){i=6;j=7}
  else if(style?.lab==='Pimentel Hall'){i=0;j=1}
  else if(edge===30){i=2;j=4;vertex=3}
  else if(edge===44){i=10;j=11}
  else if(style?.north){i=5;j=8;vertex=7}
  else if(style?.anthony){i=2;j=3}
  else if(style?.giannini){i=8;j=10;vertex=9}
  else if(style?.west==='wellman'){i=7;j=9}
  else if(![4,19,35,36,38,47,94,120].includes(slot))return;
  const ring=b.rim[0];
  if(b.outlets?.length||b.mountedFloor||b.campusArt&&!edge||b.model||!ring[i])return;
  const [a,c]=ring[i],[u,v]=ring[j%ring.length],length=Math.hypot(u-a,v-c);
  if(length<3)return;
  const scale=winding(ring)/length,nx=(v-c)*scale,nz=(a-u)*scale;
  const [mx,mz]=vertex==null?[(a+u)/2,(c+v)/2]:ring[vertex];
  const reveal=style?.lab==='Latimer Hall'?1.6:0;
  const x=mx+nx*reveal,z=mz+nz*reveal;
  const normal=Math.atan2(nx,nz);
  const site=(d,t=0)=>[x+nx*d-nz*t,z+nz*d+nx*t];
  const inside=entryInside(b,site);
  if(inside(.5,0))return;
  const fit=fitEntry(inside,false,6,reveal);
  if(!fit)return;
  const y=style?.giannini?b.base+1.46:ground(...site(style?.west ? .83 : style?.north ? 0 : .15));
  if(!Number.isFinite(y)||y+3.3>b.eave&&!style?.lab)return;
  const door={x,z,normal,y,length:2.4,primary:true,glazedEntry:true,doorType:'hinged'};
  let room=chemistryEntry(b,door,site,fit.depth,fit.best);
  if(style?.lab&&!room)return;
  if(!room){
    const name=b.name;
    const west=arrivals.find(([n,a,c])=>name===n&&Math.hypot(b.x-a,b.z-c)<.2);
    if(edge&&!west)return;
    const east=slot===94||slot===120;
    if(east&&Math.hypot(x-(slot===94?320.75:304.55),z-(slot===94?-22.35:33.55))>=.85)return;
    const depth=west?west[5]:Math.min(fit.depth,10),half=west?west[4]:Math.min(fit.best,4);
    const ceiling=west?3.55+west[6]*.16:3.3;
    if(depth<5.25||(!west&&!east&&slot!==4&&slot!==47&&!style.anthony&&!style.north))return;
    if(west)for(let d=.25;d<=depth+.25;d+=.25)
      for(const t of [-half,0,half])if(!inside(-Math.min(depth,d),t))return;
    room={name,depth,half,ceiling,async create(origin,floor,at,yaw){
      if(west){
        const {arrivalHall}=await import('./westArrivalHall.js');
        return arrivalHall(origin,floor,at,yaw,west);
      }
      if(east){
        const {eastArrival}=await import('./eastArrival.js');
        return eastArrival(origin,floor,at,yaw,name,depth,half*2,ceiling,true);
      }
      const {inferredRoom}=await import('./inferredRoom.js');
      const fitted=inferredRoom(origin,floor,at,yaw,name,{depth,width:half*2,ceiling,kind:'academic'});
      if(slot===4&&!gymEast)trackGymSlab(fitted.group);
      return fitted;
    }};
  }
  door.id=style?.lab?'campus-slot-'+(i===6?18:20)+'/arrival':edge?'campus-edge-'+edge:style.north?'cal-north-gate-south':style.anthony?'cal-pelican-south':
    style.giannini?'cal-giannini-main':style.west?'cal-wellman-north':'campus-slot-'+slot+'/arrival';
  if(gymEast){door.id="campus-slot-4/east";door.primary=false;door.side="East entrance"}
  else if(slot===4)gymSlab(door,room.half,room.depth);
  door.campusRoom={...room,permanentArrival:true};
  door.arrivalContacts=[];
  door.cut={x:mx,z:mz,nx,nz,w:2.4,lo:y,hi:y+2.76};
  return door;
}

// Named survey wings with custom exterior builders use the same hinges.
export function scienceDoor(name,id,x,z,normal,y){
  const depth=9,half=3.6,ceiling=3.65;
  return {id,x,z,normal,y,primary:true,length:2.4,doorType:'hinged',glazedEntry:true,
    arrivalContacts:[],cut:{x,z,nx:Math.sin(normal),nz:Math.cos(normal),lo:y,hi:y+2.76,w:2.4},
    campusRoom:{name,permanentArrival:true,half,depth,ceiling,async create(origin,floor,site,yaw){
      const {eastArrival}=await import('./eastArrival.js');
      return eastArrival(origin,floor,site,yaw,name,depth,half*2,ceiling,true);
    }}};
}

// The shell owns the hinges. Both collision indices reference the same boxes.
export function mountArrival(door,parent,offset,store){
  const {x,z,y,normal,cut:{nx,nz}}=door;
  offset??={x:0,y:0,z:0};
  door.arrivalContacts=[];
  const frame=new T.Group();
  frame.name=door.id;frame.position.set(x,y,z);frame.rotation.y=normal;
  parent.add(frame);
  const geometry=new T.BoxGeometry();
  const bronze=new T.MeshStandardMaterial({color:0x674936,roughness:.45});
  const brass=new T.MeshStandardMaterial({color:0xc49956,metalness:.55});
  const glass=new T.MeshStandardMaterial({color:0x95bdc7,transparent:true,opacity:.35,depthWrite:false});
  function part(root,mat,x,y,z,w,h,d){
    const m=new T.Mesh(geometry,mat);
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);
  }
  part(frame,bronze,0,2.82,.04,2.62,.12,.22);
  const leaves=[];
  for(const s of [-1,1]){
    part(frame,bronze,s*1.255,1.38,.04,.11,2.76,.22);
    const pivot=new T.Group();
    frame.add(pivot);pivot.position.x=s*1.2;
    for(const dx of [.05,1.15])part(pivot,bronze,-s*dx,1.38,0,.10,2.76,.10);
    part(pivot,bronze,-s*.6,.32,0,1,.64,.1);
    part(pivot,bronze,-s*.6,2.69,0,1,.14,.1);
    part(pivot,glass,-s*.6,1.63,0,1,1.98,.03);
    for(const face of [-1,1])part(pivot,brass,-s*1.14,1.12,face*.08,.047,.46,.06);
    const q=box(x+offset.x,z+offset.z,.6,.065,normal,y+offset.y,y+offset.y+2.76,'smooth',{noGrip:true,sweepRadius:2.6});
    door.arrivalContacts.push(q);
    leaves.push({s,pivot,q});
  }
  door.setEntranceProgress=t=>{
    for(const {s,pivot,q} of leaves){
      pivot.rotation.y=-s*t*Math.PI/2;
      q.c=Math.cos(normal+pivot.rotation.y);q.s=Math.sin(normal+pivot.rotation.y);
      q.x=x+offset.x+s*(1.2*nz-.6*q.c);
      q.z=z+offset.z-s*(1.2*nx-.6*q.s);
    }
  };
  door.setEntranceProgress(0);
  for(const q of door.arrivalContacts)store?.add(q);
}
