// Mansu Hill north terrace. OpenFreeMap 14/13915/6259, ways 1279343685,
// 1279343686 and stair paths. Estimated course heights and clipped planting
// from Commons 2604011966 (2008) and 13205468794 (2014).
import * as T from 'three';
import {box} from '../../../../mechanics/climb/solids.js';

const east=-6.1,south=-236.5,theta=.39,c=Math.cos(theta),s=Math.sin(theta);
const pos=(x,z)=>[east+c*x+s*z,south-s*x+c*z];
export const outline=[[-5,-4],[5,-4],[5,-1.3],[7,-1.3],[7,1.3],[5,1.3],[5,4],[-5,4]].map(p=>pos(...p));
export function terrace(e,n,building=false){
  if(Math.abs(e-east)>30||Math.abs(n-south)>39)return false;
  const x=c*(e-east)-s*(n-south),z=s*(e-east)+c*(n-south);
  if(building)return Math.abs(x)<8&&Math.abs(z)<5;
  return Math.abs(x)<13&&Math.abs(z)<11||Math.abs(x-11)<3.6&&Math.abs(z)>10&&Math.abs(z)<33;
}
export function court(bronze){
  const root=new T.Group(),terrace=new T.Group();
  root.name='Chollima · 천리마동상';
  root.add(terrace);root.rotation.y=theta;
  // Jan Engelhardt, 27 July 2019, views 01 (270 degrees) and
  // 06 (284 degrees). Muzzle points screen right looking west.
  // Retain the mapped long axis, with local +X toward the northeast.
  bronze.rotation.y=0;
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
  const north=batch(cube,Array.from({length:304},()=>[0,0,0,1,1,1,0xc4bfb3]));
  const plants=batch(new T.IcosahedronGeometry(1,1),Array.from({length:48},()=>[0,0,0,1,1,1,0x476636]));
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
    // North stair 2312138710. Three runs, two pale breaks and clipped
    // planting visible from overhead. Fit the rise to the streamed end.
    const bottom=ground(...pos(10.8,-32.6))-h+.15;
    const cross=Array.from({length:5},(_,j)=>ground(...pos(10.8+(j-2)*.92,-32.6))-h+.15-bottom);
    const dy=Math.max(0,(-.56-bottom)/54);
    let dist=10.56,k=0,steps=0,leaves=0;
    for(let i=0;i<56;i++){
      const pause=i===18||i===37,d=pause?1.84:.34;
      if(!pause)steps++;
      const y=-.56-dy*steps,t=-dist-d*.5;
      function piece(x,top,w,depth,color){
        north.setMatrixAt(k,matrix.makeScale(w,depth,d).setPosition(x,top-depth*.5,t));
        north.setColorAt(k++,paint.setHex(color));
      }
      const tint=pause?0xe1dad0:i%2?0xc9c6c0:0xc0bbb1;
      // Ease into the crossfall over the last six steps.
      if(steps<=48){
        piece(10.8,y,4.6,Math.max(.32,y+12),tint);
        contact(10.8,t,4.6,d,y);
      }else for(let j=0;j<5;j++){
        const x=10.8+(j-2)*.92,top=y+cross[j]*(steps-48)/6;
        piece(x,top,.92,Math.max(.32,top+12),tint);
        contact(x,t,.92,d,top);
      }
      for(const sign of [-1,1]){
        const x=10.8+sign*2.86;
        piece(x,y+.07,1.12,Math.max(.42,y+12),0x667542);
        piece(10.8+sign*2.31,y+.14,.17,.22,0xe0dacc);
        contact(x,t,1.12,d,y+.08);
        if(pause||i%3===1){
          plants.setMatrixAt(leaves,matrix.makeScale(.48,.51,.57).setPosition(x,y+.4,t));
          plants.setColorAt(leaves++,paint.setHex(i%2?0x365d35:0x496536));
        }
      }
      dist+=d;
    }
    plants.count=leaves;
    for(const m of [north,plants]){
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();
    }
    flight.instanceMatrix.needsUpdate=true;flight.instanceColor.needsUpdate=true;
    flight.computeBoundingSphere();
    return h;
  }};
}
