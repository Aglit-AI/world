import * as T from 'three';
import { cafeCounter, COLOURS } from '../worlds/dwamptopia/settlements/cafe/counter.js';

// Bake the village counter once. Only the visible outer faces need colour.
// Keep the brass fittings and cake shapes without one draw call per part.
export function coffeePart(){
  const g=new T.Group(),cube=new T.BoxGeometry();
  const colours=Object.fromEntries(Object.entries(COLOURS).map(([key,pair])=>[key,pair[0]]));
  function put(parent,geometry,tint,x,y,z,scale=1,angles=[0,0,0]){
    const part=new T.Object3D();
    part.geometry=geometry;part.tint=tint==='timber'?'#774640':tint;
    part.position.set(x,y,z);part.rotation.set(...angles);
    if(typeof scale==='number')part.scale.setScalar(scale);else part.scale.set(...scale);
    parent.add(part);
    return part;
  }
  cafeCounter(g,colours,{
    put,BOARD_IN:'#8f4b73',ball:new T.SphereGeometry(1,6,4),
    half:new T.SphereGeometry(1,9,4,0,Math.PI*2,0,Math.PI/2),ring:new T.TorusGeometry(1,.12,4,10),
    box:(p,m,w,h,d,x,y,z,ry=0,rx=0,rz=0)=>put(p,cube,m,x,y,z,[w,h,d],[rx,ry,rz]),
    tube:(p,m,a,b,h,x,y,z,n,rx=0,rz=0)=>put(p,new T.CylinderGeometry(a,b,h,Math.min(10,n)),m,x,y,z,1,[rx,0,rz]),
    turned:(p,m,points,n,x,y,z)=>put(p,new T.LatheGeometry(points.map(v=>new T.Vector2(...v)),8),m,x,y,z),
    bar(p,m,a,b,r){
      const start=new T.Vector3(...a),dir=new T.Vector3(...b).sub(start);
      const part=put(p,new T.CylinderGeometry(r,r,dir.length(),5),m,...start.addScaledVector(dir,.5).toArray());
      part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
    }
  });
  const v=[],normals=[],colors=[],indices=[],point=new T.Vector3(),normal=new T.Matrix3();
  for(const part of g.children){
    part.updateMatrix();normal.getNormalMatrix(part.matrix);
    const {geometry}=part,attrs=geometry.attributes,base=v.length/3,color=new T.Color(part.tint);
    for(let i=0;i<attrs.position.count;i++){
      point.fromBufferAttribute(attrs.position,i).applyMatrix4(part.matrix);
      v.push(point.x-.75,point.y,point.z-.15);
      point.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(normal);
      normals.push(point.x,point.y,point.z);colors.push(color.r,color.g,color.b);
    }
    for(const index of geometry.index.array)indices.push(index+base);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  return {geo,material:new T.MeshToonMaterial({vertexColors:true})};
}
