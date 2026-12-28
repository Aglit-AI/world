import * as T from 'three';
import {rise,shaft} from './libraryPlans.js';
import {doeScale} from './doePlan.js';

// UC Library Stacks A–D, https://www.lib.berkeley.edu/sites/default/files/stacks-allfloors.pdf
// https://commons.wikimedia.org/wiki/File:Gardner_(MAIN)_Stacks_stairs_1.JPG
// https://commons.wikimedia.org/wiki/File:Gardner_(MAIN)_Stacks_skylight_exterior.JPG
// 18 April 2009. Observed central void, perimeter flight and radial light.
// Patio registration and fit of the landings are estimates. Both the room
// and the permanent visible stair use this same angular and vertical datum.
export const stairPad=.53,stairCount=36,turn=2*Math.PI;
export const stairMouth=shaft[1]+6;
export function mountGardnerStair(city,x,z,y,offset){
  const vertices=[],colors=[],tint=new T.Color();
  const stone=0xc8bfae,edge=0xeee8d8,lining=0xd6ccbb,metal=0x71553b;
  function face(a,b,c,d,color){
    tint.set(color);
    for(const p of [a,b,c,a,c,d]){
      vertices.push(...p);
      colors.push(tint.r,tint.g,tint.b);
    }
  }
  const p=(a,r,h)=>[r*Math.sin(a),h,r*Math.cos(a)];
  const delta=(turn-2*stairPad)/stairCount;
  const batches=new Map(),pose=new T.Object3D();
  function beam(a,b,w,d,color){
    const A=new T.Vector3(...a),B=new T.Vector3(...b);
    pose.position.lerpVectors(A,B,.5);
    pose.scale.set(w,d,A.distanceTo(B));
    pose.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),B.sub(A).normalize());
    pose.updateMatrix();
    if(!batches.has(color))batches.set(color,[]);
    batches.get(color).push(pose.matrix.clone());
  }
  const bottom=-3*rise;
  for(let i=0;i<64;i++){
    const a=turn*i/64,b=turn*(i+1)/64;
    if(Math.cos((a+b)/2)<.91)
      face(p(a,5.5,bottom),p(b,5.5,bottom),p(b,5.5,4),p(a,5.5,4),lining);
    face([0,bottom-.02,0],p(a,5.5,bottom-.02),p(b,5.5,bottom-.02),[0,bottom-.02,0],stone);
  }
  for(let level=0;level<4;level++){
    const h=-level*rise;
    const corner=(s,k)=>[s*2.975,h,k];
    face(corner(-1,2.35),corner(1,2.35),corner(1,6),corner(-1,6),stone);
    face(corner(-1,2.35),corner(1,2.35),[2.975,h-.19,2.35],[-2.975,h-.19,2.35],edge);
    // Rail across the inner edge of each landing, with open ends onto the runs.
    for(let j=0;j<=8;j++){
      const a=(j/8-.5)*2*stairPad;
      beam(p(a,2.64,h),p(a,2.64,h+1),.044,.044,metal);
      if(j)beam(p(a,2.64,h+1),p(a-2*stairPad/8,2.64,h+1),.084,.085,metal);
    }
    if(level===3)break;
    for(let k=0;k<stairCount;k++){
      const a=stairPad+k*delta,b=a+delta,top=h-(k+.5)*rise/stairCount;
      const lo=top-.24;
      // Radial wedges have one exposed tread each, no coincident caps.
      face(p(a,2.35,top),p(b,2.35,top),p(b,5.53,top),p(a,5.53,top),stone);
      face(p(a,2.35,lo),p(b,2.35,lo),p(b,5.53,lo),p(a,5.53,lo),lining);
      face(p(a,2.35,lo),p(b,2.35,lo),p(b,2.35,top),p(a,2.35,top),edge);
      face(p(b,2.35,top),p(b,5.53,top),p(b,5.53,top-rise/stairCount),p(b,2.35,top-rise/stairCount),edge);
      for(const r of [2.64,4.87]){
        const high=h+1-k*rise/stairCount;
        beam(p(a,r,top),p(a,r,high),.05,.05,metal);
        beam(p(a,r,high),p(b,r,high-rise/stairCount),.084,.085,metal);
      }
    }
  }
  const root=new T.Group();
  root.name='Gardner · A–D spiral';
  root.position.set(x,y,z);
  root.rotation.y=Math.atan2(19.4,66.4);
  root.scale.x=doeScale;
  // This geometry is in the well itself, exempt from the visiting-room
  // discard material that clears the ground above underground collections.
  const clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),.3-bottom-y-(offset?.y??0))];
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:.86,emissive:0x231d16,clippingPlanes})));
  for(const [color,poses] of batches){
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({
      color,roughness:.45,metalness:.28,clippingPlanes}),poses.length);
    poses.forEach((m,i)=>mesh.setMatrixAt(i,m));
    root.add(mesh);
  }
  city.add(root);
}
