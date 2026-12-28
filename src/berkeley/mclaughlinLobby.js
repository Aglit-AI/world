// East entry excerpt, campus slot 55. Engineering's east elevation fixes
// the approach. No scaled interior was present in McLaughlinBEP2018.pdf.
// https://engineering.berkeley.edu/wp-content/uploads/2025/04/20200730_Facilities_AVL_0109.jpg
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
// Do not equate this estimated lobby with the separate O'Brien F2 route.
import * as T from 'three';
import {box as solid,createSolids,createStore} from '../climb/solids.js';
import {miniature} from './miniatures.js';

export function mclaughlinLobby(origin,floor,site,yaw,pair){
  const group=new T.Group(),root=new T.Group(),store=createStore(),base=origin.y+floor;
  const [a,b]=site(0),obstacles=[],body=miniature(),box=body.boxAt;
  group.position.set(origin.x+a,base,origin.z+b);group.rotation.y=yaw;
  root.rotation.y=-Math.PI/2;group.add(root);group.name='McLaughlin Hall · east';
  const half=2.55,depth=7,sill=1.22,head=3.22,clear=pair.opening.w/2;
  const span=depth-sill,mid=sill+span/2;
  const plans=[{id:'east',floorLabel:'East lobby',building:'campus-slot-55',revision:'east-v1',
    source:'https://engineering.berkeley.edu/wp-content/uploads/2025/04/20200730_Facilities_AVL_0109.jpg',
    estimated:true,excerpt:true,trainingEligible:false,y:0,
    rooms:[
      {id:'threshold',name:'',kind:'hall',x:-clear,z:0,w:2*clear,d:sill},
      {id:'east-lobby',name:'East lobby',kind:'hall',x:-half,z:sill,w:2*half,d:span}
    ],features:[{id:'east-steps',name:'East steps',kind:'exit',x:0,z:0,estimated:true}],
    doors:[[0,0,2*clear,0],[0,sill,2*clear,0]],furniture:[]}];
  function wall(x,z,w,d){
    box(x,head/2,z,w,head,d,0xe4dbca);
    const [px,pz]=site(-z,x);
    store.add(solid(origin.x+px,origin.z+pz,d/2,w/2,yaw,base,base+head,'smooth',{noGrip:true}));
    obstacles.push([x,0,z,w,head,d]);
  }
  // The outer sill, jambs and moving leaves remain in their original frame.
  for(const q of pair.contacts)store.add(q);
  box(0,-.09,mid,2*half,.18,span,0xc3bbae);
  box(0,head+.08,mid,2*half,.16,span,0xeee8dc);
  wall(0,depth+.07,2*half,.14);
  for(const s of [-1,1]){
    wall(s*(half+.07),mid,.14,span);
    wall(s*(half+clear)/2,sill-.07,half-clear,.14);
    for(const [y,h,c] of [[.09,.18,0x574d41],[.62,.88,0xb8ab94],[1.09,.06,0x886944],[3.11,.12,0xd1c5b0]]){
      box(s*(half-.018),y,mid,.036,h,span,c);
      if(s>0)box(0,y,depth-.018,2*half-.072,h,.036,c);
    }
    box(s*(half-.35),.002,mid,.08,.004,span-.54,0x736858);
  }
  for(let i=1;i<6;i++)box(0,.0015,sill+i*span/6,2*half-.8,.003,.014,0x978975);
  const lights=miniature();
  for(const z of [2.6,5.4]){
    box(0,head-.048,z,.74,.096,.74,0x665744);
    lights.boxAt(0,head-.12,z,.62,.048,.62,0xfff4d8);
  }
  body.mesh(root);
  const lamps=lights.mesh(root);lamps.material.emissive.setHex(0xffedca);
  lamps.userData={lightSource:true,glass:false,estimated:true};
  const contains=(u,v)=>u<=0&&u>=-depth&&Math.abs(v)<=(-u<sill?clear:half);
  return {group,store,seats:[],floor,solids:createSolids([store]),sweepEntry:true,
    dimensions:{depth,half,portico:true,glazedEntry:true,ceiling:head,ordinaryShell:false},
    contains,floorAt:()=>floor,
    // The exterior already has a permanent cut. Do not clip the landing a second time.
    bindShopDoor(){return ()=>{}},
    mapAt(u,v){
      if(!contains(u,v))return;
      return {plans,id:'east',name:'McLaughlin Hall',room:'East lobby',x:v,z:-u,planAngle:Math.PI/2-yaw,obstacles};
    },
    dispose(){group.removeFromParent();root.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose()}})}
  };
}
