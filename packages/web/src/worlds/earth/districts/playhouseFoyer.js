// Public side of the ticket check only. Estimated layout, Playhouse r4.
import {glazing} from './glazing.js';
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {handmade} from './handmade.js';

export function playhouse(host){
  const venue={...handmade,id:'cal-playhouse-north',name:'Zellerbach Playhouse · Estimated foyer',
    host,offset:.78,radius:1.75,yaw:0,depth:10,half:6,ceiling:3.9,exit:'North walk',
    site:()=>[host.x,host.z],create:foyer,
    bind(){
      const door=host.doors?.find(d=>d.primary);
      if(!door||!Number.isFinite(door.x+door.z+door.normal))return false;
      if(this.threshold===door)return true;
      const {x,z,normal}=door,nx=Math.sin(normal),nz=Math.cos(normal);
      if(nz>-.85)return false;
      this.threshold=door;
      this.site=(u,v=0)=>[x+nx*u-nz*v,z+nz*u+nx*v];
      this.yaw=normal-Math.PI/2;
      this.outward=normal;
      this.floor=door.y;
      this.doorType=door.doorType??'unknown';
      [this.x,this.z]=this.site(this.offset);
      return true;
    }};
  venue.bind();
  return venue;
}

function foyer(origin,floor,site,yaw){
  const group=new T.Group(),kit=miniature(),store=createStore(),[x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  group.name='Playhouse · North foyer · Estimated';
  Object.assign(group.userData,handmade,{revision:'r4',confidence:1,trainingEligible:false});
  const stone='#b7aea1',oak='#995d38',brass='#ca9958',black='#28232a',velvet='#752637',light='#ffe0a3';
  const slab=kit.box,seats=[];
  function block(color,u,h,v,w,t,d,prop=false){
    slab(color,u,h,v,w,t,d);
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+h-t/2,y+h+t/2,prop?'thing':'smooth',{noGrip:!prop}));
  }
  slab('#837e79',-5,-.09,0,10,.18,12);
  block(black,-5,4,0,10,.2,12);
  block(stone,.1,3.33,0,.2,1.14,2.4);
  block(black,-10.1,1.95,0,.2,3.9,12);
  group.userData.entrance='cal-playhouse-north';
  // Outer bays of the three-bay frontage. Keep the centre door on its own mask.
  const windows=glazing(group,`
    if(p.x>-.85 && p.x<.32 && abs(p.z)>2.55 && abs(p.z)<5.65 &&
       p.y>.78 && p.y<2.98) discard;
  `);
  for(const s of [-1,1]){
    const z=s*4.1;
    windows.limit([-.85,.78,z-1.55],[.32,2.98,z+1.55]);
    windows.pane(s<0?'north-west':'north-east',-.08,.78,2.98,z,3.1,true);
    // Continuous movement barrier at the glass. No grip on a closed pane.
    block(stone,.1,1.95,s*1.875,.2,3.9,1.35);
    block(stone,.1,1.95,s*5.825,.2,3.9,.35);
    block(stone,.1,.39,z,.2,.78,3.1);
    block(stone,.1,3.44,z,.2,.92,3.1);
    const [a,b]=site(-.08,z);
    store.add(box(origin.x+a,origin.z+b,.04,1.55,yaw,y+.78,y+2.98,'smooth',{noGrip:true}));
    for(const sign of [-1,1]){
      windows.frame.box(black,-.04,1.88,z+sign*1.55,.32,2.28,.08);
      windows.frame.box(brass,-.04,1.88+sign*1.1,z,.32,.08,3.1);
    }
    block(stone,-5,1.95,s*6.1,10,3.9,.2);
    slab(brass,-5,.006,s*1.26,10,.012,.035);
    for(let i=0;i<6;i++){
      const u=-.9-i*1.61;
      slab(oak,u,3.77,s*3,.16,.22,6);
      slab(light,u,3.64,s*2.5,.09,.04,3.8);
    }
    for(let i=0;i<3;i++){
      const u=-2.2-2.55*i;
      slab(black,u,1.95,s*5.94,1.38,2,.12);
      slab(i===1?velvet:oak,u,1.95,s*5.86,1.22,1.84,.05);
      for(let k=0;k<5;k++)slab(k%2?stone:brass,u-.42+.21*k,1.93,s*5.82,.12,.36+.31*((k+i)%4),.035);
    }
  }
  // Recessed ticket counter, a free turning bay opposite and a continuous central aisle.
  block(oak,-3.9,.5,-4.1,4,1,.85,true);
  block(black,-3.9,1.04,-4.1,4.18,.08,1.04,true);
  for(let i=0;i<24;i++)slab(brass,-5.8+.165*i,.5,-3.66,.032,.85,.035);
  for(const u of [-2.85,-4.95]){
    slab(black,u,1.22,-4.2,.48,.28,.09);
    slab(light,u,2.75,-4.1,.62,.14,.32);
    slab(brass,u,3.32,-4.1,.035,1,.035);
  }
  for(const u of [-2.9,-6.3]){
    seats.push({x:u,y:0,z:4.88,yaw:Math.PI,width:2.56,height:.57});
    block(velvet,u,.255,4.92,2.56,.51,.85,true);
    block(oak,u,.77,5.29,2.56,.52,.12,true);
    for(let i=-1;i<=1;i++)block('#a14445',u+.84*i,.54,4.88,.81,.06,.72,true);
  }
  // Closed curtains, no through route backstage.
  block(black,-9.81,1.68,0,.38,3.36,8.2);
  for(let i=-18;i<=18;i++)slab(i%2?velvet:'#522130',-9.57,1.68,i*.22,i%2?.18:.12,3.36,.23);
  block(brass,-8.45,.51,0,.12,1.02,6);
  slab(velvet,-8.45,.49,0,.14,.84,5.96);
  const mesh=kit.mesh(group);
  finish(mesh);
  mesh.material.emissive.setHex(0xffedce);
  mesh.material.emissiveIntensity=.13;
  windows.install();
  const glass=group.getObjectByName('Glass').userData.glazing;
  Object.assign(glass,{revision:'r4',evidence:'Playhouse 61 north bays, estimated from edge 4',trainingEligible:false});
  return {group,windows,seats,store,floor,solids:createSolids([store]),dispose(){
    group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  }};
}

// Shared across streamed instances. Local metre UVs survive group rotation.
let matte;
function finish(mesh){
  if(!matte){
    const bytes=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const tone=242+((i*73^(i*i>>3))%14);
      bytes.set([tone,tone,tone,255],4*i);
    }
    matte=new T.DataTexture(bytes,64,64);
    matte.wrapS=matte.wrapT=T.RepeatWrapping;
    matte.generateMipmaps=true;
    matte.minFilter=T.LinearMipmapLinearFilter;
    matte.magFilter=T.LinearFilter;
    matte.needsUpdate=true;
  }
  const {position:p,normal:n,color:c}=mesh.geometry.attributes;
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2);
  for(let i=0;i<p.count;i++){
    if(c.getX(i)>.99)continue; // lamp faces
    uv.setXY(i,Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i),
      Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
  }
  mesh.geometry.setAttribute("uv",uv);
  mesh.material.map=matte;
}
