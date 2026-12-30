// Public F1 pairs only. The streamed exterior owns the leaves throughout
// the visit. The room owns contacts and receives eased travel from the pilot.
import {Group} from 'three';
import {box} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

const half=1.2,reach=half-.004,back=.046;
const sides=[-1,1];
// The two Bovard representations are alternatives for the same approach.
// Retain only weak references to streamed art, never a tile or a room.
const registered=new WeakSet();
const portals=new Map([
  ['usc-bovard-east',{}],['usc-doheny-front',{}],['usc-leavey-front',{}]
]);
portals.set('usc-bovard-front',portals.get('usc-bovard-east'));

function swing(pair,angle){
  for(let i=0;i<2;i++)pair.children[i].rotation.y=sides[i]*angle;
}

export function parkedEntry(parent,door,base,glazed){
  const portal=portals.get(door.id);
  if(!portal)return;
  const pair=new Group();
  pair.name=door.id+' · hinged pair';
  pair.position.set(door.x,base,door.z);
  pair.rotation.y=door.normal-Math.PI/2;
  for(const sign of sides){
    // +X faces out. Put the hinge on the inner arris so the rails clear
    // the masonry during the swing. Keep a small meeting gap at centre.
    const hinge=new Group();
    hinge.position.set(-back,0,sign*half);
    pair.add(hinge);
    const frame=miniature(),a=sign*.6;
    const z=v=>(v-sign*half)*reach/half;
    const post=(v,h,w,t,col,depth=.09)=>frame.box(col,back,h,z(v),depth,t,w*reach/half);
    if(!glazed){
      post(a,1.37,1.2,2.74,'#633e2c',.07);
      for(const h of [.63,2.03])post(a,h,.94,1.02,'#a86940',.092);
      post(sign*.16,1.13,.05,.34,'#ecbd6c',.14);
    }else{
      for(const edge of [-1,1])post(a+edge*.535,1.37,.13,2.74,'#633e2c');
      for(const [h,t] of [[.078,.156],[1.29,.16],[2.662,.156]])post(a,h,.96,t,'#633e2c');
      post(a,.68,.96,1.06,'#a86940');
    }
    const mesh=frame.mesh(hinge);
    mesh.name=door.id+'/leaf/'+sign;
    // Independently drawn moving trim is outside the shell cut.
    mesh.userData.detailTier=1;
    mesh.userData.glazing={id:mesh.name,revision:'usc-door-4',estimated:true,glass:false,lightSource:false};
    if(glazed){
      const panes=miniature();
      panes.surface(1,1,(u,v)=>[back,1.36+1.23*v,z(a+.956*(u-.5)),'#a6cedb'],false);
      const win=sheet(panes,hinge,[{id:'usc-leavey/front/closed-'+sign,glass:true,lightSource:false,
        first:0,count:6,collision:'moving-leaf',revision:'usc-door-4',estimated:true}]);
      win.userData.detailTier=1;
      Object.assign(win.userData.glazing,{revision:'usc-door-4',lightSource:false,evidence:'Leavey Library entrance'});
    }
  }
  swing(pair,portal.angle??0);
  registered.add(door);
  portal.pair=new WeakRef(pair);
  parent.add(pair);
}

export function connectEntry(door,room){
  room.sweepEntry=true;
  const portal=portals.get(door.id);
  // A fallback drawing can reuse Bovard’s ID without mounting a pair.
  // Never give that drawing an invisible gate from the previous tile.
  if(!registered.has(door)||!portal?.pair?.deref())return room;
  const {position:{x,y,z},rotation:{y:yaw}}=room.group;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const contacts=sides.map(()=>room.store.add(box(x,z,.046,reach/2,yaw,y,y+2.74,'smooth',
    {noGrip:true,sweepRadius:2.6})));
  function pose(angle){
    for(let i=0;i<2;i++){
      const sign=sides[i],q=contacts[i];
      const u=-back,v=sign*half,d=-sign*reach/2;
      q.c=Math.cos(yaw+sign*angle);
      q.s=Math.sin(yaw+sign*angle);
      q.x=x+c*u+s*v+q.c*back+q.s*d;
      q.z=z-s*u+c*v-q.s*back+q.c*d;
    }
  }
  pose(0);
  // Do not drive the exterior when a background resident is constructed.
  // The active visit owns both approaches, occupancy and interrupted exits.
  room.setEntranceProgress=t=>{
    const angle=t*Math.PI/2;
    portal.angle=angle;
    const pair=portal.pair.deref();
    if(pair)swing(pair,angle);
    pose(angle);
  };
  return room;
}
