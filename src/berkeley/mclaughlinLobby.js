// map-ref: campus-slot-55
// East portal F2. The historical O'Brien link is a separate entrance.
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
import * as T from 'three';
import {box as solid,createSolids,createStore} from '../climb/solids.js';
import {publicRooms} from './mclaughlin.js';

export function mclaughlinLobby(origin,floor,site,yaw,pair){
  const group=new T.Group(),store=createStore(),base=origin.y+floor,obstacles=[];
  const [a,b]=site(0);
  group.position.set(origin.x+a,base,origin.z+b);
  group.rotation.y=yaw;
  group.name='McLaughlin Hall · east';
  for(const q of pair.contacts)store.add(q);
  // The permanent district batch owns all visible geometry. Replay the
  // same plan in the visit's frame for physical contacts and seat prompts.
  function stop(x,y,z,w,h,d){
    const [px,pz]=site(-z,x);
    store.add(solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base+y,base+y+h,'smooth',{noGrip:true}));
    obstacles.push([x,y,z,w,h,d]);
  }
  const {plans,turns,seats,circulation,rise}=publicRooms(floor,pair.opening.w/2,()=>{},stop);
  const closest=y=>plans.reduce((a,b)=>Math.abs(y-a.y)<Math.abs(y-b.y)?a:b);
  const covers=(r,x,z)=>x>=r.x-.001&&x<=r.x+r.w+.001&&z>=r.z-.001&&z<=r.z+r.d+.001;
  const contains=(u,v)=>u<=0&&plans.some(f=>f.rooms.some(r=>covers(r,v,-u)));
  function height(x,z,y){
    const stair=circulation.surface(x,z,y);
    if(stair!=null)return stair;
    for(const t of turns){
      if(Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2&&Math.abs(y-t.y)<1.5)return t.y;
    }
    return closest(y).y;
  }
  return {group,store,seats,floor,solids:createSolids([store]),sweepEntry:true,
    dimensions:{depth:46.9,half:13,portico:true,glazedEntry:true,ceiling:rise-.18,ordinaryShell:false},
    totalHeight:rise*2+3.58,contains,
    floorAt:(u,v,h=base)=>floor+height(v,-u,h-base),
    bindShopDoor(){return ()=>{}},
    mapAt(u,v,h=base){
      if(!contains(u,v))return;
      const f=closest(h-base),r=f.rooms.find(r=>covers(r,v,-u));
      return {plans,id:f.id,name:'McLaughlin Hall',room:r?.name||f.floorLabel,
        x:v,z:-u,planAngle:Math.PI/2-yaw,circulation,obstacles};
    },
    dispose(){group.removeFromParent()}
  };
}
