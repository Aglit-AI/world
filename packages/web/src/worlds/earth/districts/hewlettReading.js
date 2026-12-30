import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {handmade} from './handmade.js';

// GTU library-bg.jpg and ref_desk.jpg, checked 2026-12-27. Only the public
// first floor, up to the reference counter. No staff, lounge or stack route.
// GTU photos published Nov 2023 by The Architect's Newspaper (checked 2026-12-28):
// https://www.archpaper.com/wp-content/uploads/2023/11/A7402263.jpg
// https://www.archpaper.com/wp-content/uploads/2023/11/B0000337.jpg
// High confidence in dark mottled flooring and timber spindle chairs in the
// photographed aisle. Low confidence in material, dimensions and transfer to
// Scenic. Reuse the aisle-r3 study proportions only, not its unlocated room.
export function hewlettReading(origin,floor,site,yaw){
  const group=new T.Group(),store=createStore(),kits=new Map(),parts=[],seats=[],furniture=[];
  const [x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  group.name='Hewlett Library · Inferred';
  const revision='scenic-2',basis={
    shell:'West-facing OSM rim, first-floor slab and concrete beam grid in GTU atrium view',
    reference:'GTU reference desk image, honey wood end panels, central column and counter',
    gallery:'GTU atrium view, framed work and slatted reveals. Blank mounts only',
    study:'GTU visitor computer access. A7402263 spindle seating, estimated spacing and desk supports',
    lighting:'Linear ceiling fittings in GTU reference image'
  };
  Object.assign(group.userData,handmade,{revision,estimated:true,trainingEligible:false,verifiedArea:0,parts});
  const stone='#c5b7a5',ash='#e4d6bd',oak='#b16d32',edge='#613e2e',steel='#344450',light='#fff3ce';
  function part(id,color,u,h,v,w,t,d,solid=false){
    const zone=id.split('/')[0];
    const [a,b]=site(u,v);
    const climb=solid&&zone!=='shell';
    if(climb&&/^(reference\/desk|study\/bench|study\/seat|gallery\/plinth)/.test(id))furniture.push([u,v,w,d]);
    const finish=id==='shell/floor'?'mottle':color===stone||color===ash?'matte':
      color===oak||color===edge?'grain':'plain';
    if(!kits.has(finish))kits.set(finish,miniature());
    const kit=kits.get(finish);
    if(solid)store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+h-t/2,y+h+t/2,climb?'thing':'smooth',{noGrip:!climb}));
    const first=parts.length;
    parts.push({id:'gtu/scenic/'+id,revision,finish,confidence:1,roomId:"gtu/scenic/1",bounds:[u,h,v,w,t,d],basis:id==='shell/floor'?'A7402263 and B0000337 dark mottled finish, estimated at Scenic':basis[zone],next:'Check '+zone+' against a current visitor-level plan or oblique photo',
      estimated:true,trainingEligible:false,verifiedArea:0,glass:false,kind:'opaque',visibility:0,transmission:0,
      collision:climb?'thing':solid?'solid':id==='shell/floor'?'pilot surface':'detail',index:first});
    kit.box(color,u,h,v,w,t,d);
  }
  part('shell/floor','#605852',-6,-.09,0,12,.18,12);
  part('shell/ceiling',ash,-6,3.62,0,12,.24,12,true);
  part('shell/back',ash,-11.9,1.75,0,.2,3.5,12,true);
  for(const s of [-1,1]){
    part('shell/side'+s,ash,-6,1.75,5.9*s,12,3.5,.2,true);
    part('shell/reveal'+s,stone,-.12,1.75,3.6*s,.24,3.5,4.8,true);
    part('shell/base'+s,edge,-6,.1,5.78*s,11.6,.2,.05);
    for(let i=0;i<4;i++){
      const u=-1.6-2.8*i;
      part('shell/pier'+s+'/'+i,stone,u,1.75,s*5.59,.44,3.5,.42,true);
      part('lighting/strip'+s+'/'+i,light,u,3.29,s*2.6,2.12,.08,.21);
    }
  }
  for(let i=0;i<4;i++){
    part('shell/girder'+i,stone,-1.6-i*2.8,3.32,0,.4,.36,11.8,true);
    for(let j=0;j<6;j++)part('shell/slat'+i+'/'+j,oak,-.25-i*2.8-j*.21,3.43,0,.09,.12,11.6);
  }
  for(let i=0;i<7;i++){
    const u=-2.45-i*1.24;
    part('gallery/moulding'+i,edge,u,1.59,-5.3,.91,1.13,.08);
    part('gallery/mat'+i,light,u,1.59,-5.24,.8,1.02,.04);
    part('gallery/field'+i,[steel,oak,stone][i%3],u,1.59,-5.21,.59,.78,.024);
  }
  part('gallery/plinth',edge,-6,.38,-4.65,7,.76,.75,true);
  part('gallery/rail',oak,-6,.81,-4.65,7.1,.1,.82,true);
  for(let i=0;i<8;i++){
    const v=-4.9+1.4*i;
    part('reference/end'+i,oak,-11.55,1.26,v,.4,2.52,1.32,true);
    part('reference/pull'+i,steel,-11.32,1.1,v,.08,.08,.48);
    part('reference/index'+i,ash,-11.33,1.63,v,.045,.12,.23);
  }
  part('reference/desk',steel,-8.8,.48,0,1,.96,5,true);
  part('reference/top',oak,-8.8,1,0,1.18,.1,5.22,true);
  part('reference/column',stone,-9.6,1.75,0,.5,3.5,.5,true);
  for(const s of [-1,1]){
    part('reference/stand'+s,steel,-8.78,1.17,s*1.4,.11,.26,.12);
    part('reference/screen'+s,steel,-8.78,1.46,s*1.4,.09,.42,.61);
  }
  part('study/bench',oak,-4.8,.74,4.45,5.3,.12,1,true);
  // Four end legs leave all three knee spaces open. Dimensions in metres
  // are estimates. Keep the centre aisle and 2.4 m Scenic opening clear.
  for(const end of [-1,1])for(const side of [-1,1]){
    part('study/support'+end+'/'+side,edge,-4.8+end*2.46,.34,4.45+side*.38,.1,.68,.1,true);
  }
  for(let i=0;i<3;i++){
    const u=-3.1-1.7*i;
    part('study/stand'+i,steel,u,.95,4.57,.12,.3,.13);
    part('study/monitor'+i,steel,u,1.25,4.57,.7,.43,.09);
    part('study/keys'+i,steel,u,.824,4.16,.52,.034,.17);
    const v=3.56,width=.46,depth=.45;
    seats.push({x:u,y:0,z:v,yaw:0,width,height:.48});
    part('study/seat'+i,edge,u,.45,v,width,.06,depth,true);
    for(const dx of [-.17,.17])for(const dz of [-.177,.177]){
      part('study/leg'+i+'/'+dx+'/'+dz,edge,u+dx,.21,v+dz,.035,.42,.035,true);
    }
    for(let k=-2;k<=2;k++){
      part('study/spindle'+i+'/'+k,edge,u+.085*k,.69,v-.19,.026,.42,.026);
    }
    part('study/back'+i,oak,u,.932,v-.19,width,.064,.066,true);
  }
  const meshes=[];
  for(const [key,kit] of kits){
    const mesh=kit.mesh(group);
    meshes.push(mesh);
    if(key==='plain')continue;
    const g=mesh.geometry,{position:p,normal:n}=g.attributes,uv=[];
    for(let i=0;i<p.count;i++){
      const wall=Math.abs(n.getX(i))>.5;
      uv.push(wall?p.getZ(i):p.getX(i),Math.abs(n.getY(i))>.5?p.getZ(i):p.getY(i));
    }
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    mesh.material.map=finishMap(key);
  }
  for(const s of [-1,1]){
    const lamp=new T.PointLight(0xffe5bb,9,7);
    lamp.position.set(-5.5,3.05,s*2.6);
    group.add(lamp);
  }
  const rooms=[
    {name:'Reference',kind:'room',x:-12,z:-6,w:4.5,d:12},
    {name:'Gallery',kind:'art',x:-7.5,z:-6,w:7.5,d:4},
    {name:'Scenic',kind:'hall',x:-7.5,z:-2,w:7.5,d:4},
    {name:'Study',kind:'room',x:-7.5,z:2,w:7.5,d:4}
  ];
  // Rotate the same floor coordinates as the player. Scenic is at the top.
  const id='L1',plans=[{building:'gtu-hewlett',revision,id,
    rooms:rooms.map(r=>({...r,x:r.z,z:-r.x-r.w,w:r.d,d:r.w})),
    doors:[[0,0,2.4,0],[0,7.5,4,0],[-2,4,0,6],[2,4,0,6]],
    furniture:furniture.map(([u,v,w,d])=>[v,-u,d,w])}];
  function mapAt(x,z,feet){
    if(Math.abs(feet-y)>2.8)return;
    const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
    if(room)return {plans,id,x:z,z:-x,name:'Hewlett Library',room:room.name,planAngle:Math.PI/2-yaw,outline:true};
  }
  return {group,store,floor,seats,mapAt,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    for(const mesh of meshes){mesh.geometry.dispose();mesh.material.dispose()}
  }};
}

// Shared across mounts. One metre repeats, no baked sun or reflections.
const maps=new Map();
function finishMap(key){
  if(maps.has(key))return maps.get(key);
  const data=new Uint8Array(64*64*4);
  for(let j=0;j<64;j++)for(let i=0;i<64;i++){
    const u=i*Math.PI/32,v=j*Math.PI/32;
    const level=key==='grain'?236+9*Math.sin(13*v+Math.sin(u))+5*Math.cos(21*v+2*Math.sin(2*u)):
      key==='mottle'?235+5*Math.cos(3*u+2*v)+4*Math.sin(7*v-u)+
        6*Math.sin(13*u+19*v)*Math.cos(12*v-9*u)+4*Math.cos(21*u-17*v):
      245+4*Math.cos(9*u+17*v)*Math.sin(23*v-u);
    data.set([level,level,level,255],4*(64*j+i));
  }
  const map=new T.DataTexture(data,64,64);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  if(key==='mottle')map.anisotropy=4;
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;map.needsUpdate=true;
  maps.set(key,map);
  return map;
}
