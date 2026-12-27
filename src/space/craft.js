import * as T from 'three';
import {twoline2satrec,propagate} from '../../assets/vendor/satellite.es.js';
import {MakeTime,e_tilt,RotateVector,Rotation_EQD_EQJ,Vector} from './astronomy.js';

// TEME -> true equator/equinox of date -> EQJ. All translations in km.
function relative(record,date){
  const {position:p}=propagate(record,date);
  if(!p)throw Error('Unavailable orbit');
  const time=MakeTime(date),a=e_tilt(time).ee*Math.PI/43200,c=Math.cos(a),s=Math.sin(a);
  const v=RotateVector(Rotation_EQD_EQJ(time),new Vector(c*p.x-s*p.y,s*p.x+c*p.y,p.z,time));
  return new T.Vector3(v.x,v.z,-v.y);
}
export async function fleet(){
  // An incomplete refresh should never erase a different, usable orbit.
  const fallback=fetch(new URL('assets/space/spacecraft.json',document.baseURI))
    .then(r=>r.ok?r.json():null).catch(()=>null);
  let live;
  try{
    const r=await fetch('/spacecraft',{signal:AbortSignal.timeout(3500)});
    if(r.ok)live=await r.json();
  }catch{/* Use recent dated elements only. */}
  const cached=await fallback,now=Date.now();
  const result=[];
  for(const [code,id,width] of [[25544,'ISS',109],[48274,'Tiangong',55],[20580,'Hubble',14]]){
    let newest;
    for(const lines of [cached?.[code],live?.[code]]){
      if(!Array.isArray(lines))continue;
      try{
        if(!lines[0].startsWith('1 '+code)||!lines[1].startsWith('2 '+code))continue;
        const record=twoline2satrec(lines[0],lines[1]),epoch=(record.jdsatepoch-2440587.5)*86400000;
        if(!Number.isFinite(epoch)||Math.abs(now-epoch)>7*86400000||newest&&epoch<=newest.epoch)continue;
        if(!Number.isFinite(relative(record,new Date(now)).lengthSq()))continue;
        newest={id,craft:true,parent:'Earth',epoch,radius:width/2000,relative:date=>relative(record,date)};
      }catch{/* Ignore a broken element set for this spacecraft only. */}
    }
    if(newest)result.push(newest);
  }
  return result;
}

// Construct in metres. Longitudinal docking axis is Z, arrays span X.
export function station(body){
  const root=new T.Group(),silver=0xcfd8e2,ink=0x354058,gold=0xe9ac58;
  const mats=new Map();
  function part(geometry,color,x,y,z){
    if(!mats.has(color))mats.set(color,new T.MeshLambertMaterial({color,emissive:new T.Color(color).multiplyScalar(.2)}));
    const mesh=new T.Mesh(geometry,mats.get(color));mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  const box=(x,y,z,w,h,d,c)=>part(new T.BoxGeometry(w,h,d),c,x,y,z);
  function tube(x,y,z,r,l,axis='z'){
    for(const [u,radius,len,c] of [[0,r,l,silver],[-.46,r*1.04,.42,ink],[.46,r*1.04,.42,ink],[.34,r*1.015,.28,gold]]){
      const mesh=part(new T.CylinderGeometry(radius,radius,len,24),c,x+(axis==='x'?l*u:0),y,z+(axis==='z'?l*u:0));
      if(axis==='z')mesh.rotation.x=Math.PI/2;else mesh.rotation.z=Math.PI/2;
    }
  }
  function wing(x,z,w,d){
    box(x,0,z,w,.22,d,gold);
    for(let i=0;i<2;i++)for(let j=0;j<8;j++)
      box(x+(i-.5)*w/2,0,z+(j-3.5)*d/8,w/2-.09,.26,d/8-.08,(i+j)%3?0x26376e:0x44579b);
  }
  if(body.id==='ISS'){
    box(0,0,0,108,2.3,2.5,ink);
    for(let i=-26;i<=26;i++){
      box(i*2,0,0,.24,2.6,3,silver);
      box(i*2+1,0,1.4,.23,3.2,.2,silver).rotation.z=i%2?.68:-.68;
    }
    for(const sign of [-1,1]){
      for(const x of [22,31,43,52])for(const side of [-1,1])wing(sign*x,side*18.8,5,35);
      for(const x of [9,13,17])box(sign*x,1,-8,3.6,.3,14,silver).rotation.x=.32;
      tube(sign*8,-4,12,2.1,11,'x');
      tube(sign*4,-4,-11,1.8,6,'x');
    }
    for(const z of [-28,-18,-8,2,12,22])tube(0,-4,z,2.15,10);
    box(0,-2,0,3,4,3,silver);
    tube(0,-4,30,1.35,6);
    for(let i=0;i<5;i++)box(2.12,-4,4+i, .14,.85,.65,ink);
  }else if(body.id==='Tiangong'){
    tube(0,0,0,2.1,17);tube(0,0,13,1.65,9);
    for(const sign of [-1,1]){
      tube(sign*10,0,-6,2.1,16,'x');
      for(const side of [-1,1])wing(sign*15,-6+side*10,5,16);
      wing(sign*7,6,10,3);
    }
  }else{
    tube(0,0,-3.7,2.1,5.6);tube(0,0,2.8,1.55,7.4);
    part(new T.CylinderGeometry(1.48,1.48,.1,32),0x101727,0,0,6.55).rotation.x=Math.PI/2;
    box(0,1.9,7,3,.12,3,silver).rotation.x=-.52;
    for(const sign of [-1,1])wing(sign*4.4,-2,5,2.5);
  }
  const model=new T.Group();
  root.scale.setScalar(1/(body.radius*1000));model.add(root);
  return model;
}
