// map-ref: campus-slot-23 | South Hall | primary east stair to F1 atrium
// UC Berkeley model.json original #23, Q7567407. OSM contributors, ODbL.
// Reviewed 2026-12-28. Historical Space Plan vol II, South Hall F1 sheet:
// https://digicoll.lib.berkeley.edu/record/265183/files/berkeley_space_plan_v2_4.pdf
// https://blogs.ischool.berkeley.edu/i205f12/?page_id=8 (Fall 2012, atrium opposite entry)
// https://www.ischool.berkeley.edu/about/southhall/zoom-backgrounds (2024-08-01)
// https://dac.berkeley.edu/wayfinding/campus-buildings/south-hall (east, lower side entry)
// https://www.ischool.berkeley.edu/about/directions (Jan 2025 side stair image)
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/15/fd/fc/26/outstanding-legacy.jpg
// Plan labels and approach documented. No current measured drawing or panorama.
// Retain surveyed centre and existing split flights. Twin door bays simplified
// to one hinged pair. Interior spans, finishes, light and seating estimated.
// Partial visitor route only. No access to offices, stair core or lower door.
import * as T from 'three';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';

const across=2.38,wide=4.75,neck=1.22,join=4.6,end=12.4;
const entry='cal-south-main';
const source='https://blogs.ischool.berkeley.edu/i205f12/?page_id=8';

// Mount once on the same campus group as the stair and hinged leaves.
// x runs south, z runs into the building. Map, contact and mesh share axes.
export function southHall(city,b,offset){
  const door=b.entry,pair=door.gladePair;
  if(!pair||door.id!==entry||door.southRoom)return;
  const floor=b.landing,angle=door.normal-Math.PI;
  const {x,z,normal}=door,c=Math.cos(normal),s=Math.sin(normal);
  const half=pair.opening.w/2;
  const rooms=[],doors=[[0,pair.recess,2*half,0],[0,neck,2*half,0],[0,join,2*across,0]];
  const furniture=[],obstacles=[],seats=[],rows=[],bulbs=[],contacts=[...pair.contacts];
  const plan={building:'campus-slot-23',id:'1',floorLabel:'First floor',revision:1,
    source,y:0,partial:true,estimated:true,rooms,doors,furniture,windows:[],
    features:[{id:entry,kind:'exit',name:'East porch',x:0,z:pair.recess,to:[],publicEntry:true,outdoors:true}]};
  const root=new T.Group();
  root.position.set(x,floor,z);
  root.rotation.y=angle;
  root.name='South Hall · entrance and first floor atrium';
  city.add(root);
  const stone=0xe2c49c,oak=0x693d2a,trim=0x452a21,cream=0xefe4cd,brass=0xbe9855;
  function block(u,y,v,w,h,d,color,hit=false){
    if(color!=null)rows.push([u,y,v,w,h,d,color]);
    if(!hit)return;
    if(hit==='stop')obstacles.push([u,y-h/2,v,w,h,d]);
    if(!offset)return;
    const q=box(offset.x+x-c*u-s*v,offset.z+z+s*u-c*v,w/2,d/2,angle,
      offset.y+floor+y-h/2,offset.y+floor+y+h/2,'smooth',{noGrip:true});
    city.userData.climb.add(q);
    contacts.push(q);
  }
  function bay(id,name,r,a,b,h){
    rooms.push({id,name,x:-r,z:a,w:r*2,d:b-a,kind:id==='east'?'passage':'hall'});
    const mid=(a+b)/2;
    if(a>0){
      block(0,-.12,mid,2*r,.24,b-a,0xb0835d,true);
      for(let k=-Math.floor(r/.38);k<=Math.floor(r/.38);k++)
        block(k*.38,.002,mid,.008,.004,b-a,0x926846);
    }
    block(0,h+.1,mid,2*r,.2,b-a,cream,a>0);
    for(const sign of [-1,1]){
      // gladeDoor owns the threshold's two return contacts and stone sill.
      block(sign*(r+.075),h/2,mid,.15,h,b-a,a?cream:oak,a?'stop':false);
      if(a)for(const [y,t,d,color] of [[.49,.98,.05,oak],[1,.09,.11,trim],
        [.09,.18,.09,trim],[h-.17,.26,.23,stone]])
        block(sign*(r-d/2),y,mid,d,t,b-a,color);
    }
  }
  bay('east','East entrance',half,0,neck,2.76);
  bay('hall','Entrance hall',across,neck,join,4.7);
  bay('atrium','First floor atrium',wide,join,end,7.5);
  for(const sign of [-1,1]){
    for(const [a,r,v,h] of [[half,across,neck,4.7],[across,wide,join,7.5]])
      block(sign*(a+r)/2,h/2,v-.08,r-a,h,.16,cream,'stop');
    // Reinstate the stair-facing trim around the permanent opening.
    block(sign*(half+.095),1.38,-.16,.19,2.76,.32,oak,true);
    block(sign*.62,3.5,-.095,1.08,1.16,.16,0x293641);
    block(sign*1.23,3.5,-.15,.12,1.26,.23,stone);
    // Shafts and their bases stay in campusFronts. Clear the cross-walk behind them.
    const bay=Math.hypot(b.rim[0][8][0]-b.rim[0][0][0],b.rim[0][8][1]-b.rim[0][0][1])/11;
    block(sign*.49*bay,2.43,-1,.68,4.08,.68,null,true);
    block(sign*.49*bay,.22,-1,.85,.34,.85,null,true);
    for(const v of [join+.18,end-.18])
      block(sign*(wide-.14),3.75,v,.28,7.5,.34,stone,'stop');
    // Seat coordinates use the pilot's local +X outward, +Z south.
    const u=sign*(wide-.74),v=8.45;
    block(u,.43,v,.57,.1,2.38,oak,'stop');
    for(const t of [-1,1])block(u,.19,v+t*.9,.48,.38,.12,trim);
    furniture.push([u,v,.57,2.38]);
    seats.push({x:-v,y:0,z:u,yaw:sign>0?Math.PI:0,width:2.38,height:.48});
  }
  block(0,4.53,-1,4.8,.16,2,stone,true);
  block(0,3.73,neck-.08,2*half,1.94,.16,cream,true);
  block(0,6.1,join-.08,2*across,2.8,.16,cream,true);
  block(0,3.75,end+.085,wide*2,7.5,.17,cream,'stop');
  block(0,.48,end-.025,wide*2,.96,.05,oak);
  block(0,1,end-.06,wide*2,.08,.12,trim);
  block(0,2.84,-.15,2.66,.16,.34,oak);
  block(0,3.5,-.18,.1,1.24,.24,oak);
  block(0,4.17,-.18,2.7,.18,.26,stone);
  for(const [v,h,y] of [[-1,4.45,3.38],[2.95,4.7,3.38],[6.35,7.5,4.22],[10.5,7.5,4.22]]){
    block(0,(h+y)/2,v,.036,h-y,.036,brass);
    block(0,y+.11,v,.34,.08,.34,brass);
    bulbs.push([0,y-.04,v,.28,.22,.28,0xffefc8]);
    const light=new T.PointLight(0xffe3b9,v>4?37:16,v>4?9:6,2);
    light.position.set(0,y-.24,v);
    root.add(light);
  }
  function batch(items,material){
    const geo=new T.BoxGeometry(),mesh=new T.InstancedMesh(geo,material,items.length);
    items.forEach(([u,y,v,w,h,d,tint],i)=>{
      mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(u,y,v));
      mesh.setColorAt(i,new T.Color(tint));
    });
    mesh.addEventListener('dispose',()=>{geo.dispose();material.dispose()});
    root.add(mesh);
  }
  batch(rows,new T.MeshStandardMaterial({roughness:.76}));
  batch(bulbs,new T.MeshBasicMaterial());
  // Hinges from gladeDoor, fully open for the static accessibility graph.
  for(const side of [-1,1])obstacles.push([side*1.16,0,pair.recess+.575,.16,2.74,1.15]);
  Object.assign(door,{length:2*half,y:floor,openShell:true,glazedEntry:true,doorType:'hinged'});
  Object.defineProperties(door,{
    setEntranceProgress:{value:t=>pair.move(t)},
    southRoom:{value:{plan,contacts,seats,obstacles}}
  });
}

export function southVisit(origin,floor,site,yaw,door){
  const {plan,contacts,seats,obstacles}=door.southRoom;
  const group=new T.Group(),store=createStore(),[x,z]=site(0);
  group.position.set(origin.x+x,origin.y+floor,origin.z+z);
  group.rotation.y=yaw;
  for(const q of contacts)store.add(q);
  const base=origin.y+floor;
  const locate=(u,v)=>plan.rooms.find(r=>-u>=r.z-.001&&-u<=r.z+r.d+.001&&Math.abs(v)<=r.w/2);
  return {group,store,seats,solids:createSolids([store]),floor,sweepEntry:true,totalHeight:7.5,
    dimensions:{half:wide,depth:end,ordinaryShell:false,portico:true,glazedEntry:true,ceiling:4.7},
    contains:(u,v)=>!!locate(u,v),floorAt:()=>floor,roomName:(u,v)=>locate(u,v)?.name,
    bindShopDoor(){return ()=>{}},
    mapAt(u,v,y){
      const room=locate(u,v);
      if(!room||u>=-door.gladePair.recess||y<base-.6||y>base+4.7)return;
      return {plans:[plan],id:plan.id,name:'South Hall',room:room.name,
        x:v,z:-u,planAngle:Math.PI/2-yaw,obstacles};
    },
    dispose(){group.removeFromParent()}
  };
}
