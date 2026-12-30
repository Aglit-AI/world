import * as T from 'three';
import {miniature} from './miniatures.js';
import {installLifts} from './libraryLifts.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';

// map-ref: lawrence-hall-of-science-ac
// UC Berkeley, The Lawrence, https://lawrencehallofscience.org/map/ A and C,
// inspected 2026-12-28. Undated public diagrams, not survey sheets.
// Winter visitor guide p2 (2024-11 V4, archived 2025) has older exhibits.
// https://lawrencehallofscience.org/visitors/facility-rentals/ entrance at dusk:
// faceted concrete surround and deep glass reveal. Event lights omitted.
// Local +depth = -X inward, +lateral = Z right. A sill (360,1040), stair
// (360,950), lift (506,920) on 720px preview. C stair (356,302), lift
// (500,302), same handedness. Nominal .08m/px, schematic distortion at rear.
// Rise, flight lengths, partitions, fixtures, seating count, finishes and
// luminaires inferred. No surveyed world pose. Bind only to a verified sill.
const building='lawrence-hall-of-science',rise=4.2;
// OSM way 24026035 includes the roof plaza. Its north entrance node
// 9441799446 and indoor corridor 1029045304 anchor the 64 m axis.
// https://odac.berkeley.edu/wayfinding/campus-buildings/lawrence-hall-science
// The stepped exposed envelope follows the estimated A-level floor plates.
import {mountArrival} from './foyerVenues.js';
import {bindVisitSlab} from './terrain.js';

export function installLawrence(data,frame){
  const [x,z]=frame.position(37.8792374,-122.2466872);
  const hosts=[];
  for(const cell of data.cells.values())for(const b of cell.houses){
    const r=b.rim?.[0];
    if(!r||r.length<30||b.part||b.lift||b.model||b.campusArt||b.authored||b.protected||b.profile)continue;
    if([[0,-61.6],[-40.4,-18.2],[39.7,-19.2],[0,64.3]].every(([u,v])=>
       r.some(([a,c])=>Math.hypot(a-x-u,c-z-v)<1.8)))hosts.push(b);
  }
  if(hosts.length!==1)return;
  const host=hosts[0],name='Lawrence Hall of Science';
  const ring=[[-7,0],[7,0],[12.4,3],[12.4,19],[10.3,19],[10.3,24],
    [28.2,24],[28.2,64.2],[-28.2,64.2],[-28.2,24],[-10.3,24],[-10.3,19],
    [-12.4,19],[-12.4,3]].map(([a,c])=>[x+a,z+c]);
  const entryId=building+'-north';
  const art={id:building,entryId,approach:8,
    interior(h,{parent,store,offset,ground}){
      if(!store)return;
      const door={id:entryId,x,z,y:h.base,normal:Math.PI,length:2.4,primary:true,
        doorType:'hinged',glazedEntry:true,arrivalContacts:[],cut:{nx:0,nz:-1},
        campusRoom:{name,permanentArrival:true,half:28,depth:64,ceiling:4,create:lawrenceScience}};
      h.doors.push(door);
      mountArrival(door,parent,offset,store);
      bindVisitSlab(ground,parent,[x,z,1,0],[[-12,12,-24,-.05],[-28,28,-64,-24]]);
      store.add(box(offset.x+x,offset.z+z,1.2,.18,0,offset.y+h.base+2.76,offset.y+h.eave,'wall'));
    },
    splitContact(i,wall){
      if(i!==0)return false;
      wall(x-7,z,x-1.2,z);wall(x+1.2,z,x+7,z);return true;
    },
    wall(h,{i,openings,box,signs,x:a,z:c,u,v,l,wall:top}){
      const y=h.base,angle=-Math.atan2(v-c,u-a);
      box((a+u)/2,top-.2,(c+v)/2,l+.12,.41,.49,angle,0xb4aaa0);
      if(i!==0)return;
      openings.push({x,z,nx:0,nz:-1,w:2.4,lo:y,hi:y+2.76});
      box(x,y+3.43,z-.46,13.9,.94,1.12,0,0x827c74);
      for(const s of [-1,1]){
        box(x+6.68*s,y+1.48,z-.37,.57,2.96,.92,0xb8aea1);
        for(let k=0;k<4;k++)box(x+s*(2+k*1.22),y+1.47,z-.08,1.12,2.7,.08,0x435b61);
      }
      signs.push({name,engraved:true,theme:{tint:'#faf4de'},plaque:y+3.42,projection:1.05,
        letterHeight:.27,front:{a:x,c:z,nx:0,nz:-1,l:12}});
    }};
  Object.assign(host,{name,rim:[ring],height:4.44,levels:1,unknown:false,shape:'flat',pitched:false,
    anchor:{x,z},tiered:true,protected:true,authored:true,colour:'#aaa196',tile:'#b8afa1',campusArt:art});
}

export function lawrenceScience(origin,floor,site,yaw){
  const group=new T.Group(),kit=miniature(),store=createStore(),seats=[];
  const [x,z]=site(0,0),base=origin.y+floor;
  group.position.set(origin.x+x,base,origin.z+z);
  group.rotation.y=yaw;
  group.name='Lawrence Hall of Science';
  group.userData.trainingEligible=false;
  const plan=(id,y)=>({id,y,building,revision:'lhs-ac-1',name:id+' Level',
    source:'https://lawrencehallofscience.org/map/ · '+id+' Level',
    rooms:[],features:[],doors:[],walls:[],furniture:[]});
  const A=plan('A',0),C=plan('C',-rise),plans=[A,C];
  const stone=0xaba299,trim=0x48464a,tile=0xcac6ba,oak=0xb57d51,teal=0x246364;
  function solid(u,v,w,d,lo,hi,angle=0){
    const [a,b]=site(u,v);
    const q=box(origin.x+a,origin.z+b,w/2,d/2,yaw+angle,base+lo,base+hi,'smooth',{noGrip:true});
    store.add(q);
    return q;
  }
  function block(t,v,w,d,y,h,color,angle=0){
    kit.box(color,-t,y+h/2,v,w,h,d,0,angle);
    solid(-t,v,w,d,y,y+h,angle);
  }
  function rail(p,t,v,b,c,h=3.98,color=stone){
    const angle=Math.atan2(c-v,b-t);
    block((t+b)/2,(v+c)/2,Math.hypot(b-t,c-v),.16,p.y,h,color,angle);
    p.walls.push([v,t,c,b]);
  }
  function room(p,id,name,t,v,w,d,kind='hall'){
    p.rooms.push({id:p.id+'-'+id,name,x:v-d/2,z:t-w/2,w:d,d:w,kind});
  }
  function fixture(p,t,v,w,d,h,color){
    block(t,v,w,d,p.y,h,color);
    p.furniture.push([v,t,d,w]);
  }
  function slab(p,a,b,l,r){
    kit.box(tile,-(a+b)/2,p.y-.09,(l+r)/2,b-a,.18,r-l);
  }
  // A: two open upper branches converge at the intermediate landing.
  // Cut both the stairwell and the elevator out of the suspended deck.
  slab(A,0,6,-12,12);
  slab(A,6,12,-12,-6);
  slab(A,6,12,6,9.6);
  slab(A,6,8.5,9.6,12.3);
  slab(A,11.5,12,9.6,12.3);
  slab(A,8,12,-6,-2);
  slab(A,8,12,2,6);
  slab(A,12,19,-12,12);
  slab(A,19,24,-10,10);
  slab(A,24,64,-28,28);
  slab(C,0,14,-12,12);
  slab(C,14,64,-28,28);
  kit.box(stone,-12,4.12,0,24,.24,24);
  kit.box(stone,-44,4.12,0,40,.24,56);
  for(const s of [-1,1])kit.box(stone,-19,-.12,s*20,10,.24,16);
  room(A,'lobby','Lobby',9.5,0,19,24);
  room(A,'desk','Visitor Services',3,6,3,6);
  room(A,'acorns','The Place of Acorns',15,0,5,16);
  room(A,'store','Discovery Store',23,-6,8,7);
  room(A,'play','Playtopia',23,6,8,7);
  room(A,'planetarium','Planetarium',36,0,14,10);
  room(A,'food','Future of Food',41,-19,32,18);
  room(A,'music','Making Music',50,19,17,18);
  room(A,'design','Ingenuity Challenges',33,19,16,18);
  A.doors.push([0,0,2.8,0],[0,29,2.4,0]);
  A.features.push({kind:'exit',name:'Main Entrance & Exit',x:0,z:0,to:[]});
  fixture(A,3,6,1,5,1.03,oak);
  for(const s of [-1,1]){
    rail(A,0,2.8*s,0,7*s);
    rail(A,0,7*s,3,12*s);
    rail(A,3,12*s,19,12*s);
    rail(A,19,12*s,19,10*s);
    rail(A,19,10*s,24,10*s);
    rail(A,24,10*s,24,28*s);
    rail(A,24,28*s,64,28*s);
    rail(A,19,2.5*s,22,2.5*s);
    rail(A,29,1.2*s,29,3*s,3.98,teal);
    rail(A,29,3*s,36,6*s,3.98,teal);
    rail(A,36,6*s,43,3*s,3.98,teal);
    for(let i=0;i<3;i++)fixture(A,20+i*1.6,8*s,.8,2,.86,s<0?oak:teal);
    for(const t of [31,42,53]){
      fixture(A,t,19*s,3.6,3,1,teal);
      kit.box(oak,-t,1.04,19*s,3.7,.08,3.1);
      for(let i=-2;i<=2;i++)kit.rod(trim,[-t+i*.5,1.08,19*s],[-t+i*.5,2.2+i*.22,19*s],.07);
    }
    // The permanent exterior owns the moving leaves.
    const pane=new T.Mesh(new T.BoxGeometry(.05,2.8,1.4),
      new T.MeshStandardMaterial({color:0x92b9c7,transparent:true,opacity:.32,depthWrite:false}));
    pane.position.set(-.24,1.4,2.1*s);
    group.add(pane);
    solid(-.24,2.1*s,.05,1.4,0,2.8);
    block(.24,2.8*s,.2,.12,0,2.8,trim);
  }
  block(.24,0,.5,5.6,2.8,1.2,stone);
  rail(A,43,-3,43,3,3.98,teal);
  rail(A,64,-28,64,28);
  // C: public perimeter loop. Solid inner boundaries exclude lettered rooms.
  room(C,'landing','C Level',10,0,8,24);
  room(C,'ring','Exhibit corridor',34,0,40,36);
  room(C,'theater','3D Theater',43,0,11,14);
  room(C,'nature','Outdoor Nature Lab entrance',55,0,10,16);
  for(const s of [-1,1]){
    rail(C,0,12*s,14,12*s);
    rail(C,14,12*s,14,28*s);
    rail(C,14,28*s,64,28*s);
    rail(C,16,0,21,13*s);
    rail(C,21,13*s,37,13*s);
    rail(C,37,13*s,43,9*s);
    rail(C,43,9*s,49,7*s);
    rail(C,38,0,38,7*s);
    rail(C,38,7*s,40,7*s);
    rail(C,43,7*s,49,7*s);
    rail(C,49,7*s,49,0);
    C.doors.push([7*s,41.5,3,Math.PI/2]);
    for(const [a,b] of [[.5,4.5],[59,63]]){
      const front=a===.5?b:a;
      room(C,'wc'+a+s,s>0&&a===59?'All-gender Restroom':'Restrooms',(a+b)/2,s*4,4,8);
      rail(C,a,0,b,0);
      rail(C,a,s*8,b,s*8);
      rail(C,front,0,front,s*5);
      rail(C,front,s*7,front,s*8);
      rail(C,a===.5?a:b,0,a===.5?a:b,s*8);
      C.doors.push([s*6,front,2,0]);
      fixture(C,a+2,s*2,1,2,.84,tile);
      kit.bead(0xffffff,-a-2,C.y+.86,s*2,.65,.16,.54);
    }
  }
  rail(C,0,-12,0,12);
  rail(C,64,-28,64,28);
  for(const [s,a,b,id,name] of [[-1,14,24,'ai','Inside AI'],[-1,24,34,'bio','Hands-on Biotech'],
    [-1,34,47,'animals','Animal Discovery Zone'],[1,14,34,'cafe','Cafe'],[1,34,47,'corner','Curiosity Corner']]){
    const t=(a+b)/2;
    room(C,id,name,t,s*23,b-a,10);
    rail(C,a,s*18,a,s*28);
    rail(C,a,s*18,t-1.5,s*18);
    rail(C,t+1.5,s*18,b,s*18);
    C.doors.push([s*18,t,3,Math.PI/2]);
    fixture(C,t,s*25,4,1.6,.98,oak);
    if(b===47)rail(C,b,s*18,b,s*28);
  }
  // Screen and rows are shown symbolically on C. Individual seats face inward
  // toward the screen, with clear side aisles. Row count is provisional.
  block(38.2,0,.1,8,C.y+.7,2.7,0xdbe4e2);
  for(const t of [44,45.5,47])for(const v of [-4,-3,-2,-1,1,2,3,4]){
    fixture(C,t,v,.56,.78,.46,0x334958);
    block(t+.3,v,.1,.8,C.y+.42,.56,0x334958);
    seats.push({x:-t,y:C.y,z:v,yaw:Math.PI/2,width:.78,height:.46});
  }
  // Side runs to half landing, then straight to C. Treads are visual
  // only. Use the same continuous grade for the feet and the floor marker.
  const half=rise/2;
  kit.box(stone,-7,-half-.1,0,2,.2,4);
  for(let i=0;i<13;i++){
    const run=(i+.5)*4/13,h=-half*(i+.5)/13;
    for(const sign of [-1,1])kit.box(stone,-7,h-.1,sign*(6-run),2,.2,4/13);
    kit.box(stone,-8-run,h-half-.1,0,4/13,.2,4);
  }
  rail(A,6,-6,6,6,1.04,trim);
  rail(A,12,-2,12,2,1.04,trim);
  for(const s of [-1,1]){
    rail(A,8,2*s,8,6*s,1.04,trim);
    rail(A,8,2*s,12,2*s,1.04,trim);
    rail(C,6,6*s,8,6*s);
    rail(C,8,6*s,8,2*s);
    rail(C,8,2*s,12,2*s);
  }
  rail(C,6,-6,6,6);
  for(const p of plans){
    p.features.push({kind:'stairs',name:'Stairs',x:0,z:p===A?7:12,to:[p===A?'C':'A']},
      {kind:'lift',name:'Elevator',x:9.6,z:10,to:[p===A?'C':'A']});
    for(const t of [4,15,26,37,48,58])for(const s of [-1,1]){
      const v=s*(t<24?5:14);
      kit.box(trim,-t,p.y+3.87,v,2.5,.12,.26);
      kit.box(0xffedcb,-t,p.y+3.79,v,2.35,.05,.18);
    }
  }
  const lift=installLifts({T,root:group,base,plans,zone(){},box:kit.boxAt,
    wall(u,y,v,w,h,d,color){block(-u,v,w,d,y,h,color)},
    liftBanks:[{id:'lhs',xs:[-10],z:9.6,dir:-1,levels:['A','C']}]});
  lift.bind((u,v)=>solid(u,v,1.56,.12,-rise,3.5));
  kit.mesh(group);
  function floorAt(u,v,y){
    const feet=y-base,t=-u,r=Math.abs(v);
    const cabin=lift.surface(u,v,null,feet);
    if(cabin!=null)return floor+cabin;
    if(t>=6&&t<=8&&r<=6)return floor-half*Math.min(1,(6-r)/4);
    if(t>=8&&t<=12&&r<=2)return floor-half*(1+(t-8)/4);
    return feet < -half?floor-rise:floor;
  }
  function contains(u,v){
    // The C-level corridor extends underneath the recessed A-level bays.
    return u<=0&&u>=-64&&Math.abs(v)<=(u<=-14?28:12.3);
  }
  return {group,store,seats,floor,contains,floorAt,drop:rise,sweepEntry:true,solids:createSolids([store]),
    track(u,v,y,inside){lift.tick(u,v,y-base,inside)},
    liftStops:()=>lift.stops(),
    mapAt(u,v,y){
      if(!contains(u,v))return;
      const p=floorAt(u,v,y)<floor-half?C:A;
      return {plans,id:p.id,x:v,z:-u,name:group.name,room:p.name,outline:true};
    },
    dispose(){
      lift.dispose();
      group.removeFromParent();
      group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    }};
}
