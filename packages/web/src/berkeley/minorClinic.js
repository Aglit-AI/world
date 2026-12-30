// Minor Hall Addition, south clinic. Campus path 848 ends at rim vertex 5.
// https://odac.berkeley.edu/wayfinding/campus-buildings/minor-hall-addition
// Berkeley ODAC Minor-Addition-Entrance.jpg, 2018. Recess, double doors,
// bronze grid and concrete head observed. Door swing, dimensions, lobby
// fittings and waiting area inferred. No surveyed passage to Minor Hall.
import {clinicSlab} from '../worlds/earth/regions/us/berkeley/campusFloorMask.js';
import * as T from 'three';
import {box,createStore,createSolids} from '../mechanics/climb/solids.js';
import {wallDetail} from '../buildings/architecture/wallDetail.js';

export function clinicFront(city,b,ground,offset,gladeDoor){
  const rim=b.rim[0], [x,z]=rim[5];
  if(x!==232.7||z!==93.2||rim.length!==27||b.entry)return;
  const normal=Math.atan2(rim[6][1]-rim[4][1],rim[4][0]-rim[6][0]);
  const floor=ground(x,z),nx=Math.sin(normal),nz=Math.cos(normal);
  const door={x,z,normal,y:floor,id:'cal-minor-clinic',primary:true,glazedEntry:true,openShell:true,doorType:'hinged'};
  gladeDoor(city,door,floor,offset);
  const pair=door.gladePair,half=pair.opening.w/2,H=pair.opening.hi-floor;
  const W=3.36,D=10,join=4.6,neck=1.22;
  clinicSlab(x,z,nx,nz,W,D);
  const plan={id:'G',building:door.id,y:0,partial:true,estimated:true,trainingEligible:false,
    source:'https://odac.berkeley.edu/wayfinding/campus-buildings/minor-hall-addition',
    rooms:[],doors:[[0,pair.recess,2*half,0]],windows:[],links:[],furniture:[],
    features:[{id:door.id,x:0,z:pair.recess,name:'South entrance',kind:'exit',publicEntry:true,outdoors:true,to:[]}]};
  const rows=[],contacts=[...pair.contacts],seats=[],obstacles=[];
  const frame=0x453d36,stone=0xcac4b9,wood=0x996440;
  // Plan x is left looking in, plan z is depth. One transform for all parts.
  function part(a,y,d,w,h,t,color,solid=false){
    rows.push([a,y,d,w,h,t,color]);
    if(!solid)return;
    const q=box(offset.x+x-nz*a-nx*d,offset.z+z+nx*a-nz*d,w/2,t/2,normal-Math.PI,
      offset.y+floor+y-h/2,offset.y+floor+y+h/2,'smooth',{noGrip:true});
    contacts.push(q);city.userData.climb.add(q);
    if(solid==='prop'){plan.furniture.push([a,d,w,t]);obstacles.push([a,y-h/2,d,w,h,t])}
  }
  function room(id,name,start,end){
    plan.rooms.push({id,name,x:-W,z:start,w:2*W,d:end-start,kind:'hall'});
    const mid=(start+end)/2,len=end-start;
    part(0,3.3,mid,2*W,.16,len,stone,true);
    for(const side of [-1,1]){
      part(side*(W+.08),1.61,mid,.16,3.22,len,stone,true);
      part(side*(W-.02),.08,mid,.04,.16,len,frame);
    }
    if(start){
      const opening=2.4;
      plan.doors.push([0,start,opening,0]);
      for(const side of [-1,1])part(side*(W+opening/2)/2,1.61,start,W-opening/2,3.22,.16,wood,true);
      part(0,2.95,start,opening,.54,.16,wood,true);
    }
  }
  room('arrival','Eye Center lobby',0,join);
  room('waiting','Waiting area',join,D);
  part(0,1.61,D+.08,2*W,3.22,.16,stone,true);
  part(0,-.09,(neck+D)/2,2*W,.18,D-neck,0xb8ac97,true);
  part(0,H+.22,.33,half*2,.44,.66,stone,true);
  for(const side of [-1,1]){
    const span=W-half,a=side*(W+half)/2;
    part(a,-.09,neck/2,span,.18,neck,0xb8ac97,true);
    part(side*(half+.075),H/2,.34,.15,H,.68,frame,true);
    part(a,.18,0,span,.36,.14,stone,true);
    for(const h of [.37,.95,1.54,2.13,H])part(a,h,0,span,.052,.145,frame);
    for(const k of [-1,0,1])part(a+k*span*.48,(H+.36)/2,0,.052,H-.36,.14,frame);
    plan.windows.push([a,0,span,0]);
    const p=side*(W-.44),d=7.55;
    part(p,.42,d,.64,.1,2.35,wood,'prop');
    part(p+side*.29,.74,d,.075,.54,2.35,wood,true);
    for(const r of [-1,1])part(p,.185,d+r*.95,.46,.37,.08,frame,true);
    seats.push({x:-d,y:0,z:p,yaw:side>0?Math.PI:0,width:2.35,height:.47});
  }
  part(0,H+.2,-.105,2*W,.4,.21,stone);
  for(const d of [2.6,6,8.9]){
    const panel=new T.Mesh(new T.BoxGeometry(1.15,.05,.38),new T.MeshBasicMaterial({color:0xfff1d5}));
    panel.position.set(x-nx*d,floor+3.18,z-nz*d);panel.rotation.y=normal;
    panel.userData.lightSource=true;city.add(panel);
  }
  const mat=new T.MeshStandardMaterial({map:wallDetail(),roughness:.73});
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',
    'diffuseColor.rgb *= .8+.4*texture2D(map,vMapUv).r;')};
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length);
  mesh.position.set(x,floor,z);mesh.rotation.y=normal-Math.PI;
  rows.forEach(([a,y,d,w,h,t,c],i)=>{
    mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,t).setPosition(a,y,d));
    mesh.setColorAt(i,new T.Color(c));
  });
  mesh.name='Minor Addition · clinic';city.add(mesh);
  const light=new T.PointLight(0xffedd6,22,6,2);
  light.position.set(x-nx*6,floor+3.1,z-nz*6);city.add(light);
  door.length=2*half;door.setEntranceProgress=t=>pair.move(t);
  door.clinic={glaze(add){
    for(const [a,,w] of plan.windows)add(x-nz*a,floor+(H+.36)/2,z+nx*a,nx,nz,w,H-.36,.02);
  },depth:D,half:W,create(origin,level,site,yaw){
    const group=new T.Group(),store=createStore();
    group.position.set(origin.x+x,origin.y+level,origin.z+z);group.rotation.y=yaw;
    for(const q of contacts)store.add(q);
    const locate=(u,v)=>plan.rooms.find(r=>-u>=r.z&&-u<=r.z+r.d&&v>=r.x&&v<=r.x+r.w);
    return {group,store,seats,solids:createSolids([store]),floor:level,sweepEntry:true,totalHeight:3.22,
      contains:(u,v)=>!!locate(u,v),floorAt:()=>level,roomName:(u,v)=>locate(u,v)?.name,
      bindShopDoor(){return ()=>{}},
      mapAt(u,v){const r=locate(u,v);if(r)return {plans:[plan],id:plan.id,name:b.name,room:r.name,x:v,z:-u,obstacles,planAngle:Math.PI/2-yaw}},
      dispose(){group.removeFromParent()}};
  }};
  b.entry=door;b.landing=floor;
}
