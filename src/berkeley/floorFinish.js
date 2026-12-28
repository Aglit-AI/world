import * as T from 'three';

// One opaque surface per slab. Bake the joints into a mipmapped repeat,
// with a shared local origin so adjacent rooms line up at the threshold.
export function floorBatch(group){
 const cube=new T.BoxGeometry(),positions=[],normals=[],uv=[],colors=[],indices=[];
 const {position:p,normal:n}=cube.attributes;
 let map;
 function slab(x,y,z,w,d,h,color){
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
 }
 return {slab,install,dispose:()=>map?.dispose()};
}
