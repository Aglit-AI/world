import * as T from 'three';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {handmade} from './handmade.js';

// UC Berkeley resStudentSvc.jpg, Housing contact hours and OSM 109192582.
// The host fits the room to the streamed ring and owns moving door leaves.
export function channingReception(origin,floor,site,yaw,depth,width,h){
  const group=new T.Group(),kit=miniature(),store=createStore(),parts=[];
  const [x,z]=site(0),y=origin.y+floor,B=width/2,D=-depth;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  group.name='2610 Channing · Estimated reception';
  const revision='channing-1',room='rssb/arrival';
  Object.assign(group.userData,handmade,{revision,room,parts,estimated:true,trainingEligible:false,verifiedArea:0,
    frame:'metres from streamed sill, +x outward, +z along frontage'});
  const evidence={
    shell:'Fitted footprint and gridded entrance bay, UC Berkeley map image',
    desk:'Housing office hours and public enquiry use',
    waiting:'Compact service queue and accessible seating clearance',
    light:'Entrance bay rhythm and office ceiling height',
    wall:'Ochre returns and blue vertical grid in street view'
  };
  function part(id,color,u,a,v,w,t,d,solid=false){
    const zone=id.split('/')[0];
    parts.push({id:room+'/'+id,revision,index:parts.length,basis:evidence[zone],
      next:'Visitor photo facing '+zone+' from public entrance',estimated:true,confidence:1,
      trainingEligible:false,verifiedArea:0,glass:false,kind:'opaque',visibility:0,transmission:0,
      collision:solid?'solid':id==='shell/floor'?'pilot surface':'detail'});
    kit.box(color,u,a,v,w,t,d);
    if(solid){
      const [i,j]=site(u,v);
      store.add(box(origin.x+i,origin.z+j,w/2,d/2,yaw,y+a-t/2,y+a+t/2,'smooth',{noGrip:true}));
    }
  }
  const sand='#e5d6bc',ink='#153b49',teal='#28727c',honey='#cb9549',ash='#f5ecdc';
  part('shell/floor','#c2bbae',D/2,-.08,0,depth,.16,width);
  part('shell/lid',ash,D/2,h+.08,0,depth,.16,width,true);
  part('shell/rear',ink,D+.08,h/2,0,.16,h,width,true);
  part('shell/head',sand,-.07,(h+2.76)/2,0,.14,h-2.76,2.4,true);
  part('shell/mat',ink,-.86,.007,0,1.55,.014,2.16);
  for(const s of [-1,1]){
    part('shell/wing'+s,sand,-.07,h/2,s*(B+1.2)/2,.14,h,B-1.2,true);
    part('shell/flank'+s,ash,D/2,h/2,s*(B-.07),depth,h,.14,true);
    part('wall/rail'+s,honey,D/2,.92,s*(B-.17),depth-.3,.14,.06);
    for(let i=0;i<3;i++){
      const u=D*(i+.5)/3;
      part('wall/blade'+s+'/'+i,teal,u,h/2,s*(B-.18),.16,h,.08);
      part('light/recess'+s+'/'+i,ink,u,h-.04,s*B*.47,1.44,.08,.28);
      part('light/lens'+s+'/'+i,'#fff4cb',u,h-.09,s*B*.47,1.34,.03,.19);
    }
  }
  // A continuous back counter terminates the visitor route.
  part('desk/case',teal,D+.75,.45,0,1.15,.9,width-.32,true);
  part('desk/top',sand,D+.8,.93,0,1.29,.08,width-.31,true);
  for(let i=-5;i<=5;i++){
    const v=i*(B-.45)/5;
    part('desk/reed'+i,honey,D+1.35,.44,v,.05,.74,.075);
    part('wall/fin'+i,i%2?teal:honey,D+.2,1.93,v,.08,1.42,.075);
  }
  for(const s of [-1,1]){
    const v=s*B*.61;
    part('desk/plinth'+s,ink,D+.78,1.01,v,.35,.08,.45);
    part('desk/neck'+s,ink,D+.78,1.18,v,.08,.29,.1);
    part('desk/display'+s,ink,D+.78,1.43,v,.09,.43,.68);
  }
  for(let i=0;i<Math.floor((depth-3.2)/.8);i++){
    const u=-1.55-i*.8;
    part('waiting/base'+i,ink,u,.22,B-.59,.72,.44,.64,true);
    part('waiting/seat'+i,honey,u,.47,B-.59,.74,.09,.68,true);
    part('waiting/back'+i,teal,u,.76,B-.31,.74,.57,.14,true);
  }
  const mesh=kit.mesh(group);
  mesh.material.emissive.setHex(0xfff4dc);
  mesh.material.emissiveIntensity=.11;
  return {group,store,floor,solids:createSolids([store]),dispose(){
    group.removeFromParent();
    mesh.geometry.dispose();
    mesh.material.dispose();
  }};
}
