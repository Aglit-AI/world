// Mansu Hill north terrace. OpenFreeMap 14/13915/6259, ways 1279343685,
// 1279343686 and stair paths. Estimated course heights and clipped planting
// from Commons 2604011966 (2008) and 13205468794 (2014).
import * as T from 'three';
import {box} from '../../climb/solids.js';

const east=-6.1,south=-236.5,theta=.39,c=Math.cos(theta),s=Math.sin(theta);
const pos=(x,z)=>[east+c*x+s*z,south-s*x+c*z];
export const outline=[[-5,-4],[5,-4],[5,-1.3],[7,-1.3],[7,1.3],[5,1.3],[5,4],[-5,4]].map(p=>pos(...p));
export function terrace(e,n,building=false){
  if(Math.abs(e-east)>30||Math.abs(n-south)>39)return false;
  const x=c*(e-east)-s*(n-south),z=s*(e-east)+c*(n-south);
  if(building)return Math.abs(x)<8&&Math.abs(z)<5;
  return Math.abs(x)<13&&Math.abs(z)<11||Math.abs(x-11)<3.1&&z>10&&z<33;
}
export function court(bronze){
  const root=new T.Group(),terrace=new T.Group();
  root.name='Chollima · 천리마동상';
  root.add(terrace);root.rotation.y=theta;
  bronze.rotation.y=Math.PI;
  terrace.add(bronze);
  const slabs=[],shrubs=[];
  function block(x,y,z,w,h,d,color){slabs.push([x,y,z,w,h,d,color])}
  // Set the two lateral stone walks around a raised and planted rectangle.
  block(0,-2.67,0,26,4.14,21,0xaca79b);
  block(0,-.67,0,26.14,.21,21.12,0xe2dfd5);
  block(0,-.32,0,19,.56,15.6,0x94977a);
  block(0,-.03,0,19.12,.07,15.7,0x72804c);
  for(const sign of [-1,1]){
    block(sign*9.53,-.26,0,.28,.63,15.98,0xd0ccbc);
    block(0,-.26,sign*7.86,18.85,.63,.28,0xd0ccbc);
    for(let i=0;i<19;i++){
      const x=i-9,z=sign*7.25;
      shrubs.push([x,.14,z,.69,.34,.53,i%2?0x475d38:0x52683a]);
    }
    for(let i=-6;i<=6;i++)shrubs.push([sign*8.95,.13,i,.51,.32,.7,0x526639]);
    for(let i=-8;i<=8;i+=2)block(i,-.562,sign*9.29,.018,.01,2.32,0x998f84);
    for(let i=-9;i<=9;i+=2)block(sign*11.32,-.562,i,3.27,.01,.018,0x998f84);
    // Stairs across the short rise to the lawn border.
    for(let i=0;i<4;i++)block(0,-.59+.07*(i+1),sign*(8.95-i*.31),6,.14*(i+1),.32,0xd5cdbf);
  }
  const mat=new T.MeshLambertMaterial();
  const cube=new T.BoxGeometry(),matrix=new T.Matrix4(),paint=new T.Color();
  function batch(geometry,rows){
    const mesh=new T.InstancedMesh(geometry,mat,rows.length);
    rows.forEach(([x,y,z,w,h,d,color],i)=>{
      mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
      mesh.setColorAt(i,paint.setHex(color));
    });
    mesh.receiveShadow=true;terrace.add(mesh);return mesh;
  }
  batch(cube,slabs);batch(new T.IcosahedronGeometry(1,1),shrubs);
  const flight=batch(cube,Array.from({length:32},()=>[0,0,0,1,1,1,0xd1cdc2]));
  return {root,place(ground,solids,origin,cx,cz,floor){
    const h=ground(east,south)+1.73,base=origin.y+floor+h;
    root.position.set(east,h,south);
    function contact(x,z,w,d,y){
      const [e,n]=pos(x,z);
      solids.add(box(origin.x+cx+e,origin.z+cz+n,w/2,d/2,theta,-Infinity,base+y,'wall',{noGrip:true}));
    }
    contact(0,0,26.14,21.12,-.56);
    contact(0,0,19.32,16,Infinity);
    // Fit every tread to the same measured lower landing. Two intermediate
    // landings interrupt the long run. Upper and lower paths remain open.
    const end=ground(...pos(11,32.6))-h+.08;
    const rise=Math.max(0,(-.56-end)/30);
    let z=10.56,step=0;
    for(let i=0;i<32;i++){
      const landing=i===10||i===21,d=landing?2.02:.6;
      if(!landing)step++;
      const top=-.56-rise*step,depth=top+7;
      flight.setMatrixAt(i,matrix.makeScale(5.8,depth,d).setPosition(11,top-depth/2,z+d/2));
      flight.setColorAt(i,paint.setHex(landing?0xe3ddd2:i%2?0xd6d2c8:0xcac8be));
      contact(11,z+d/2,5.8,d,top);
      z+=d;
    }
    flight.instanceMatrix.needsUpdate=true;flight.instanceColor.needsUpdate=true;
    flight.computeBoundingSphere();
    return h;
  }};
}
