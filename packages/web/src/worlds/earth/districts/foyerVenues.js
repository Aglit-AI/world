// Match the same survey edges used to draw each exterior. Only fit rooms
// behind a real, named primary entrance. Keep reviewed shells independent.
import * as T from 'three';
import {box} from '../../../mechanics/climb/solids.js';
import {gymSlab,trackGymSlab} from '../regions/us/berkeley/campusFloorMask.js';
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
  else if(![4,17,19,35,36,38,47,94,120].includes(slot))return;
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
  if(slot===17&&b.name==='Birge Hall'){
    const rise=Math.min(3.45,(b.eave-y-.26)/7);
    if(!Number.isFinite(rise)||rise<3)return;
    room={name:b.name,depth:29.8,half:24.6,ceiling:rise-.14,async create(origin,floor,at,yaw){
      const {birgeHall}=await import('./birgeHall.js');
      return birgeHall(origin,floor,at,yaw,rise);
    }};
  }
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
  const north=id==='campus-slot-16-north';
  const depth=north?24:9,half=north?26:3.6,ceiling=north?5.26:3.65;
  return {id,x,z,normal,y,primary:true,length:2.4,doorType:'hinged',glazedEntry:true,
    arrivalContacts:[],cut:{x,z,nx:Math.sin(normal),nz:Math.cos(normal),lo:y,hi:y+2.76,w:2.4},
    campusRoom:{name:north?'Physics North':name,permanentArrival:true,half,depth,ceiling,async create(origin,floor,site,yaw){
      if(north){
        const {physicsNorthRooms}=await import('./physicsNorthRooms.js');
        return physicsNorthRooms(origin,floor,site,yaw);
      }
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
  // North entrance photo, UC Berkeley Disability Access.
  // https://odac.berkeley.edu/wayfinding/campus-buildings/birge-hall
  const birge=door.id==='campus-slot-17/arrival';
  const bronze=new T.MeshStandardMaterial({color:birge?0x211f1f:0x674936,roughness:.45});
  const brass=new T.MeshStandardMaterial({color:0xc49956,metalness:.55});
  const glass=new T.MeshStandardMaterial({color:0x95bdc7,transparent:true,opacity:.35,depthWrite:false});
  function part(root,mat,x,y,z,w,h,d){
    const m=new T.Mesh(geometry,mat);
    m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);
  }
  if(birge){
    // Fixed sidelights and transom stay in the permanent frame.
    const stone=new T.MeshStandardMaterial({color:0xbeb9af,roughness:.9});
    const aluminum=new T.MeshStandardMaterial({color:0x99968e,metalness:.34});
    for(const s of [-1,1]){
      part(frame,stone,1.39*s,1.5,.17,.2,3,.46);
      part(frame,bronze,.793*s,1.38,.04,.055,2.76,.1);
      part(frame,glass,s*.997,1.12,.04,.35,2.15,.026);
      part(frame,bronze,s*.997,.087,.04,.35,.174,.1);
      part(frame,glass,s*.997,2.49,.04,.35,.48,.026);
      door.arrivalContacts.push(box(x+offset.x+s*.985*nz,z+offset.z-s*.985*nx,.215,.065,normal,y+offset.y,y+offset.y+2.76,'smooth',{noGrip:true}));
    }
    part(frame,glass,0,2.49,.04,1.54,.48,.026);
    part(frame,bronze,0,2.22,.04,2.4,.1,.12);
    part(frame,aluminum,0,2.22,.108,1.92,.045,.02);
    part(frame,bronze,1.39,1.06,.42,.075,.15,.045);
  }
  part(frame,bronze,0,2.82,.04,2.62,.12,.22);
  const leaves=[];
  for(const s of [-1,1]){
    part(frame,bronze,s*1.255,1.38,.04,.11,2.76,.22);
    const pivot=new T.Group();
    frame.add(pivot);
    if(birge){
      pivot.position.x=s*.76;
      for(const dx of [.043,.717])part(pivot,bronze,-s*dx,1.085,0,.086,2.17,.095);
      for(const [h,t] of [[.115,.23],[.94,.21],[2.1,.14]])
        part(pivot,bronze,-s*.38,h,0,.59,t,.095);
      for(const [h,t] of [[.5325,.605],[1.5375,.985]])
        part(pivot,glass,-s*.38,h,0,.59,t,.027);
      for(const face of [-1,1])part(pivot,brass,-s*.646,.95,face*.088,.15,.03,.04);
      const q=box(x+offset.x,z+offset.z,.38,.065,normal,y+offset.y,y+offset.y+2.17,'smooth',{noGrip:true,sweepRadius:1.7});
      door.arrivalContacts.push(q);leaves.push({s,pivot,q});continue;
    }
    pivot.position.x=s*1.2;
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
      const span=birge?.76:1.2;
      q.x=x+offset.x+s*span*(nz-.5*q.c);
      q.z=z+offset.z-s*span*(nx-.5*q.s);
    }
  };
  door.setEntranceProgress(0);
  for(const q of door.arrivalContacts)store?.add(q);
}
