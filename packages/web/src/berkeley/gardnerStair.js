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
// Estimated metal screens only on the two sides with no adjoining flight.
 // The A screen ends below the skylight. D stops below C's landing.
export const stairEnds=[
  {a:-stairPad,y:0,h:3.6},
  {a:stairPad,y:-3*rise,h:rise-.32}
].map(({a,y,h})=>({a,y,h,posts:Array.from({length:21},(_,i)=>{
  const r=2.38+i*.156;
  return [r*Math.sin(a),r*Math.cos(a)];
})}));
export function mountGardnerStair(city,x,z,y,offset,deck){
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
    // Return the open arc to the existing four-metre-wide corridor.
    // The last solid segment ends four facets either side of due south.
    const lip=4*turn/64,ex=5.5*Math.sin(lip),ez=5.5*Math.cos(lip);
    for(const side of [-1,1]){
      const a=side*ex,b=side*2;
      const top=level?h+rise-.19:h+4;
      face([a,h,ez],[b,h,5.9],[b,top,5.9],[a,top,ez],lining);
    }
    // Close the exposed floor build-up above each lower exit, keeping
    // the same clear height as the Level A connector. No door or barrier.
    if(level){
      const low=h+4,high=h+rise-.19;
      face([-2,low,5.9],[2,low,5.9],[2,high,5.9],[-2,high,5.9],lining);
    }
    // Match the flat sector in elevation(). The old rectangular corners
    // covered two treads on either side at the 3.52 m walking radius.
    const corner=Math.atan2(2.975,6);
    const cuts=[-stairPad,-corner,-.3,-.15,0,.15,.3,corner,stairPad];
    const outer=a=>Math.min(6/Math.cos(a),2.975/Math.abs(Math.sin(a)));
    for(let i=1;i<cuts.length;i++){
      const a=cuts[i-1],b=cuts[i];
      for(const height of [h,h-.19])face(p(a,2.35,height),p(b,2.35,height),
        p(b,outer(b),height),p(a,outer(a),height),stone);
      face(p(a,2.35,h),p(b,2.35,h),p(b,2.35,h-.19),p(a,2.35,h-.19),edge);
    }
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
      // First and last steps meet flat landings at half a riser.
      if(!k)face(p(a,2.35,h),p(a,5.53,h),p(a,5.53,top),p(a,2.35,top),edge);
      const next=k===stairCount-1?h-rise:top-rise/stairCount;
      face(p(b,2.35,top),p(b,5.53,top),p(b,5.53,next),p(b,2.35,next),edge);
      for(const r of [2.64,4.87]){
        const high=h+1-k*rise/stairCount;
        beam(p(a,r,top),p(a,r,high),.05,.05,metal);
        beam(p(a,r,high),p(b,r,high-rise/stairCount),.084,.085,metal);
      }
    }
  }
  for(const {a,y,h,posts} of stairEnds){
    for(const [x,z] of posts)beam([x,y,z],[x,y+h,z],.038,.038,metal);
    for(const dy of [.09,1.02,h-.04])
      beam(p(a,2.38,y+dy),p(a,5.5,y+dy),.072,.072,metal);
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
  // A round opening in physical metres, independent of plan X scaling.
  // The soffit reaches the stair enclosure but leaves the entire glass clear.
  const light=new T.Group();
  light.scale.x=1/doeScale;
  light.position.y=deck-y;
  root.add(light);
  const stoneMat=new T.MeshStandardMaterial({color:0xc6bfb2,side:T.DoubleSide,roughness:.84});
  const curb=new T.Mesh(new T.CylinderGeometry(4,4,.62,32,1,true),stoneMat);
  curb.position.y=.04;
  light.add(curb);
  const soffit=new T.Mesh(new T.RingGeometry(4,5.97,32),stoneMat);
  soffit.rotation.x=Math.PI/2;soffit.position.y=-.27;
  light.add(soffit);
  const glass=new T.Mesh(new T.ConeGeometry(4,.59,32,1,true),
    new T.MeshPhongMaterial({color:0x9dc5d0,transparent:true,opacity:.19,depthWrite:false,
      side:T.DoubleSide,forceSinglePass:true}));
  glass.name='Gardner · skylight';glass.userData.glass=true;
  glass.position.y=.645;
  light.add(glass);
  const ribs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x445153}),16);
  for(let i=0;i<16;i++){
    const a=i*turn/16;
    pose.position.set(2*Math.sin(a),.653,2*Math.cos(a));
    pose.scale.set(.055,.052,Math.hypot(4,.59));
    pose.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),
      new T.Vector3(4*Math.sin(a),-.59,4*Math.cos(a)).normalize());
    ribs.setMatrixAt(i,pose.matrix.compose(pose.position,pose.quaternion,pose.scale));
  }
  light.add(ribs);
  // real.js hides the campus below grade. Attach the single assembly to
  // the same scene as the active floor, following campus lifetime only.
  const world=city.parent;
  if(!offset||!world){city.add(root);return}
  root.position.add(offset);
  const mount=()=>world.parent.add(root);
  world.addEventListener('added',mount);
  world.addEventListener('removed',()=>root.removeFromParent());
  if(world.parent)mount();
}
