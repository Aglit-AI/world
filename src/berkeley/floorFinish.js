import * as T from 'three';

// One opaque surface per slab. Bake the joints into a mipmapped repeat,
// with a shared local origin so adjacent rooms line up at the threshold.
export function floorBatch(group){
 const cube=new T.BoxGeometry(),positions=[],normals=[],uv=[],colors=[],indices=[];
 const {position:p,normal:n}=cube.attributes;
 let map,total=0;
 const slabs=reviewFloors?[]:null;
 function slab(x,y,z,w,d,h,color){
  if(slabs&&++total<=32)slabs.push({id:total,y,left:x-w/2,right:x+w/2,near:z-d/2,far:z+d/2});
  const base=positions.length/3,c=new T.Color(color);
  for(let i=0;i<p.count;i++){
   const a=x+p.getX(i)*w,b=y+(p.getY(i)-.5)*h,k=z+p.getZ(i)*d;
   positions.push(a,b,k);normals.push(n.getX(i),n.getY(i),n.getZ(i));
   colors.push(c.r,c.g,c.b);
   uv.push((n.getX(i)?b:a)/2.4,(n.getZ(i)?b:k)/2.4);
  }
  for(const j of cube.index.array)indices.push(base+j);
 }
 function install(){
  cube.dispose();
  const geo=new T.BufferGeometry();
  for(const [key,data,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
   geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geo.setIndex(indices);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  let seed=331;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  ctx.fillStyle='#c6c3be';ctx.fillRect(0,0,256,256);
  for(let i=0;i<16;i++){
   const tone=247+Math.floor(rand()*9);
   ctx.fillStyle='rgb('+tone+','+tone+','+tone+')';
   ctx.fillRect((i%4)*64+1,Math.floor(i/4)*64+1,63,63);
  }
  for(let i=0;i<7300;i++){
   ctx.fillStyle=i%3?'#55473921':'#fff9ea9c';
   ctx.fillRect(rand()*256,rand()*256,1+rand()*1.5,1+rand());
  }
  map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88,emissive:0x1e1916}));
  mesh.name='Matte floor · estimated stone finish';mesh.receiveShadow=true;
  mesh.userData={glass:false,lightSource:false,estimated:true};group.add(mesh);
  // Builders such as MLK add the wall batch after installing the floor.
  if(slabs)queueMicrotask(()=>{
   try{reviewSlabs(group,mesh,slabs,total)}
   catch{console.warn('[floorBatch]',{group:group.name,skipped:'unreadable geometry'})}
  });
 }
 return {slab,install,dispose:()=>map?.dispose()};
}

// Local, credentialless artist walkthroughs only. Keep all measurements in
// the room's own metres. Never inspect the scene, camera or player.
const reviewFloors=typeof window!=='undefined'&&location.origin==='http://localhost:8801'&&
 window!==window.top&&window.name==='world-guest-qa'&&location.hash==='#dev';

function reviewSlabs(group,own,slabs,total){
 const eps=.00001,deadline=performance.now()+20;
 const report={group:group.name||'(unnamed)',slabs:total,triangles:0,skipped:0,limit:[],overlaps:0,bounds:[]};
 const hit=(slab,x0,z0,x1,z1,source)=>{
  if(x1-x0<=eps||z1-z0<=eps)return;
  report.overlaps++;
  if(report.bounds.length<16)report.bounds.push({slab:slab.id,y:slab.y,x0,z0,x1,z1,source});
 };
 if(total>slabs.length)report.limit.push('32 slabs');
 for(const a of slabs)for(const b of slabs)if(b.id<a.id&&Math.abs(a.y-b.y)<=eps)
  hit(a,Math.max(a.left,b.left),Math.max(a.near,b.near),Math.min(a.right,b.right),Math.min(a.far,b.far),'slab '+b.id);
 // Clip to the actual triangle. Bounding boxes alone flag adjacent
 // diagonal finishes even when they share only an edge.
 function clip(poly,k,bound,side){
  const out=[];
  if(poly.length){
   let a=poly[poly.length-1];
   for(const b of poly){
    const ia=(a[k]-bound)*side>=0,ib=(b[k]-bound)*side>=0;
    if(ia!==ib){
     const t=(bound-a[k])/(b[k]-a[k]);
     out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
    if(ib)out.push(b);
    a=b;
   }
  }
  return out;
 }
 const a=new T.Vector3(),b=a.clone(),c=a.clone();
 function compare(node,index,matrix){
  const geo=node.geometry,p=geo?.attributes?.position,ix=geo?.index;
  if(!p||node.isInstancedMesh||node.isSkinnedMesh||node.isBatchedMesh||geo.morphAttributes?.position?.length||
    Array.isArray(node.material)||!node.material?.visible){report.skipped++;return}
  const start=geo.drawRange.start,end=Math.min(ix?ix.count:p.count,start+geo.drawRange.count);
  const vertex=(v,i)=>v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(matrix);
  for(let i=start;i+2<end;i+=3){
   if(report.triangles>=60000)return '60000 triangles';
   if((report.triangles&255)===0&&performance.now()>deadline)return '20 ms';
   report.triangles++;
   vertex(a,i);vertex(b,i+1);vertex(c,i+2);
   if(!Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z)){report.skipped++;continue}
   if(Math.abs(a.y-b.y)>eps||Math.abs(a.y-c.y)>eps)continue;
   if((b.z-a.z)*(c.x-a.x)-(b.x-a.x)*(c.z-a.z)<=eps*eps)continue;
   for(const s of slabs){
    if(Math.abs(a.y-s.y)>eps||Math.abs(b.y-s.y)>eps||Math.abs(c.y-s.y)>eps||
       Math.max(a.x,b.x,c.x)<=s.left+eps||Math.min(a.x,b.x,c.x)>=s.right-eps||
       Math.max(a.z,b.z,c.z)<=s.near+eps||Math.min(a.z,b.z,c.z)>=s.far-eps)continue;
    let q=clip([[a.x,a.z],[b.x,b.z],[c.x,c.z]],0,s.left,1);
    q=clip(clip(clip(q,0,s.right,-1),1,s.near,1),1,s.far,-1);
    let area=0;
    for(let j=2;j<q.length;j++)area+=Math.abs((q[j-1][0]-q[0][0])*(q[j][1]-q[0][1])-(q[j-1][1]-q[0][1])*(q[j][0]-q[0][0]));
    if(area<=eps*eps)continue;
    const xs=q.map(v=>v[0]),zs=q.map(v=>v[1]);
    hit(s,Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),'node '+index+' triangle '+Math.floor(i/3));
   }
  }
 }
 let count=0;
 function walk(parent,basis,depth){
  for(const node of parent.children){
   if(++count>256)return '256 nodes';
   if(depth>12)return '12 levels';
   if(node===own)continue;
   if(!node.visible){report.skipped++;continue}
   const m=new T.Matrix4();
   if(node.matrixAutoUpdate)m.compose(node.position,node.quaternion,node.scale);
   else m.copy(node.matrix);
   m.premultiply(basis);
   const limit=(node.isMesh&&compare(node,count,m))||walk(node,m,depth+1);
   if(limit)return limit;
  }
 }
 if(own.parent!==group)report.limit.push('unmounted');
 else{
  const limit=walk(group,new T.Matrix4(),1);
  if(limit)report.limit.push(limit);
 }
 if(report.overlaps>report.bounds.length)report.limit.push('16 examples');
 if(report.limit.length||report.skipped||report.overlaps)console.warn('[floorBatch]',report);
 else console.info('[floorBatch]',report);
}
