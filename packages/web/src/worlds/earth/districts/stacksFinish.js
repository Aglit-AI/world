import * as T from 'three';
import {wallDetail} from '../../../buildings/architecture/wallDetail.js';

// Shared campus grain in the red channel. Real dimensions determine UVs,
// including the thin opposing faces of a return and the top of a tread.
const stoneTints=new Set(['#c6bfb2','#e2dac8','#847e75','#cfc6b7','#c8c2b6',
  '#cec8bd','#c2bdb4','#d3cdc1','#958e80','#c2baac']);
export function terraceFinish(city,box,quad){
  const atlas=wallDetail(),cube=new T.BoxGeometry();
  const positions=[],colors=[],coords=[],indices=[],c=new T.Color();
  const {position,normal}=cube.attributes;
  const point=new T.Vector3(),origin=new T.Vector3(),axis=new T.Vector3(0,1,0);
  function vertex(p,u,v){
    positions.push(p.x,p.y,p.z);
    colors.push(c.r,c.g,c.b);
    coords.push(u/2.7,v/2.7);
  }
  function block(x,y,z,w,h,d,yaw,t){
    if(!stoneTints.has(t))return box(x,y,z,w,h,d,yaw,t);
    const start=positions.length/3;
    c.set(t);
    origin.set(x,y,z).applyAxisAngle(axis,-yaw);
    for(let i=0;i<position.count;i++){
      point.fromBufferAttribute(position,i);
      point.set(point.x*w,point.y*h,point.z*d).add(origin);
      const u=normal.getX(i)?point.z:point.x,v=normal.getY(i)?point.z:point.y;
      vertex(point.applyAxisAngle(axis,yaw),u,v);
    }
    for(const i of cube.index.array)indices.push(start+i);
  }
  function face(a,b,e,f,t){
    if(!stoneTints.has(t))return quad(a,b,e,f,t);
    const start=positions.length/3;
    c.set(t);
    const vertical=Math.abs(f[1]-a[1])>.16&&Math.abs(b[1]-e[1])>.16;
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1;
    for(const p of [a,b,e,f]){
      point.fromArray(p);
      vertex(point,vertical?(point.x*dx+point.z*dz)/len:point.x,vertical?point.y:point.z);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  function bake(){
    cube.dispose();
    const geo=new T.BufferGeometry();
    for(const [name,data,size] of [['position',positions,3],['color',colors,3],['uv',coords,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,size));
    geo.setIndex(indices);geo.computeVertexNormals();
    const material=new T.MeshStandardMaterial({vertexColors:true,map:atlas,bumpMap:atlas,
      bumpScale:.013,roughness:.84,side:T.DoubleSide});
    material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
        'diffuseColor.rgb *= .34 + 1.32 * texture2D(map, vMapUv).r;');
    };
    material.customProgramCacheKey=()=> 'stacks-dressed-stone-1';
    const mesh=new T.Mesh(geo,material);
    mesh.name='Main Stacks dressed stone and paving';
    mesh.receiveShadow=true;
    city.add(mesh);
  }
  return {block,face,bake};
}
