import * as T from 'three';
import {twoline2satrec,propagate} from '../../../../assets/vendor/satellite.es.js';
import {MakeTime,e_tilt,RotateVector,Rotation_EQD_EQJ,Vector} from '../astronomy/astronomy.js';

// TEME -> true equator/equinox of date -> EQJ. All translations in km.
function relative(record,date){
  const {position:p}=propagate(record,date);
  if(!p)throw Error('Unavailable orbit');
  const time=MakeTime(date),a=e_tilt(time).ee*Math.PI/43200,c=Math.cos(a),s=Math.sin(a);
  const v=RotateVector(Rotation_EQD_EQJ(time),new Vector(c*p.x-s*p.y,s*p.x+c*p.y,p.z,time));
  return new T.Vector3(v.x,v.z,-v.y);
}
// Horizons geometric ICRF km and km/s at five-minute UTC intervals.
// Interpolate both position and velocity so the path follows orbital curvature.
async function orbiter(code,id,parent,width){
  const r=await fetch(new URL('assets/space/'+code+'.bin',document.baseURI));
  if(!r.ok)return;
  const buf=await r.arrayBuffer(),epoch=new DataView(buf).getFloat64(0,true);
  const data=new Float32Array(buf,8),count=data.length/6;
  const until=epoch+(count-1)*300000;
  if(!Number.isInteger(count)||Date.now()<epoch||Date.now()+3600000>until)return;
  function relative(date){
    const q=T.MathUtils.clamp((+date-epoch)/300000,0,count-1);
    const i=Math.min(count-2,Math.floor(q)),u=q-i,v=1-u;
    const axis=j=>{
      const k=6*i+j;
      return v*v*((1+2*u)*data[k]+300*u*data[k+3])+
        u*u*((1+2*v)*data[k+6]-300*v*data[k+9]);
    };
    return new T.Vector3(axis(0),axis(2),-axis(1));
  }
  return {id,alias:code,craft:true,orbiter:code,parent,epoch,until,radius:width/2000,relative};
}
export async function fleet(){
  const missions=Promise.all([
    orbiter('LRO','Lunar Reconnaissance Orbiter','Moon',5.2).catch(()=>null),
    orbiter('MRO','Mars Reconnaissance Orbiter','Mars',13.6).catch(()=>null)
  ]);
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
  return result.concat((await missions).filter(Boolean));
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
  if(body.orbiter){
    const mars=body.orbiter==='MRO',s=mars?1:.53;
    box(0,0,0,2*s,1.96*s,2.55*s,gold);
    box(0,0,0,2.06*s,1.79*s,2.42*s,silver);
    for(const side of [-1,1]){
      if(!mars&&side<0)continue;
      const length=mars?5.35:3.9;
      box(side*(s+length/2),0,0,length,.055,2.2*s,ink);
      for(let i=0;i<12;i++)for(let j=-1;j<=1;j++)
        box(side*(s+length*(i+.5)/12),0,j*.7*s,length/12-.024,.07,.67*s,
          (i+j)%3?0x182953:0x203664);
      for(let j=-3;j<=3;j++)box(side*(s+length/2),.037,j*.35*s,length,.008,.013*s,j%3?0x78849a:gold);
      for(let j=0;j<=4;j++)box(side*(s+length*j/4),0,0,.038,.084,2.2*s,silver);
    }
    const dish=part(new T.SphereGeometry(1,36,10,0,2*Math.PI,0,1.36),silver,0,1.65*s,0);
    dish.scale.set(1.55*s,.45*s,1.55*s);dish.rotation.x=Math.PI;
    dish.material=dish.material.clone();dish.material.side=T.DoubleSide;
    part(new T.TorusGeometry(1.515*s,.027*s,8,64),ink,0,1.556*s,0).rotation.x=Math.PI/2;
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.45;
      const brace=box(.68*s*Math.cos(a),2*s,.68*s*Math.sin(a),.032*s,1.67*s,.032*s,ink);
      brace.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-1.36*Math.cos(a),1,-1.36*Math.sin(a)).normalize());
    }
    for(const side of [-1,1]){
      for(let i=-2;i<=2;i++){
        box(i*.39*s,0,side*1.28*s,.36*s,1.68*s,.054*s,i%2?0xb17c39:0xd39b47);
        box(i*.39*s,.69*s,side*1.32*s,.29*s,.14*s,.05*s,ink);
      }
      box(side*.66*s,-.34*s,1.38*s,.56*s,.81*s,.29*s,silver);
      for(let i=0;i<6;i++)box(side*.66*s,(-.62+i*.11)*s,1.54*s,.44*s,.052*s,.05*s,ink);
    }
    box(0,1.72*s,0,.09*s,1.58*s,.09*s,ink);
    box(0,2.5*s,0,.29*s,.25*s,.29*s,gold);
    for(const x of [-.55,.55]){
      part(new T.CylinderGeometry(.33*s,.33*s,1.2*s,24),ink,x*s,-1.3*s,.33*s);
      part(new T.CylinderGeometry(.26*s,.26*s,.05*s,24),0x68889a,x*s,-1.92*s,.33*s);
    }
  }else if(body.id==='ISS'){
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
