import * as T from 'three';
import {createStore,round} from '../climb/solids.js';

// Panowork, June 2019, Doe north walk. Small overlapping leaves in
// uneven sprays with an open, woody base. No documented species.
function leafSpray(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const p=canvas.getContext('2d');
 p.lineCap='round';
 function line(x,y,u,v,w,color){
  p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.lineWidth=w;p.strokeStyle=color;p.stroke();
 }
 function leaf(x,y,a,len,width){
  p.save();p.translate(x,y);p.rotate(a);
  p.beginPath();p.moveTo(0,0);
  p.bezierCurveTo(-width,-len*.3,-width*.56,-len*.87,0,-len);
  p.bezierCurveTo(width*.7,-len*.92,width,-len*.23,0,0);
  const fill=p.createLinearGradient(-width*.55,0,width*.55,0);
  fill.addColorStop(0,'#b3c695');fill.addColorStop(.48,'#edf3d8');
  fill.addColorStop(.52,'#94ae79');fill.addColorStop(1,'#cad99f');
  p.fillStyle=fill;p.fill();
  line(0,0,0,-len*.9,1.6,'#edf8bc');
  for(let i=1;i<4;i++)for(const sign of [-1,1]){
   const t=i*.18;
   line(0,-len*t,sign*width*.46,-len*(t+.16),1,'#edf8bc80');
  }
  p.restore();
 }
 line(128,255,127,47,5,'#90734f');
 for(let i=0;i<4;i++)for(const s of [-1,1]){
  const x=128+s*(66-i*9),y=170-35*i+(s>0?9:0);
  line(128,y+49,x,y,3,'#b4bd84');
  leaf(x,y,s*(.77+i*.09),62-i*4,33);
  leaf(x,y,s*.05,57,30);
  leaf((x+128)/2,y+25,s*1.28,64,28);
  leaf((x+128)/2,y+25,-s*.31,61,28);
 }
 leaf(127,57,.25,54,29);
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return map;
}

// Unit-radius shrub with its pivot at grade. Folded sprays follow a
// flattened dome, with shorter interior sprays visible through the gaps.
function crown(){
 const points=[],uv=[],colors=[],index=[];
 let seed=483;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<136;j++){
  const a=j*2.399963,dx=Math.cos(a),dz=Math.sin(a);
  const h=(j+.5)/136,s=Math.sqrt(1-h*h);
  const depth=(j%4===0?.68:.93)+.07*random();
  const radius=depth*s,top=.29+.71*h*depth;
  const w=.15+.085*random(),twist=.86*(random()-.5);
  const c=Math.cos(a+twist),d=Math.sin(a+twist);
  const tint=(.6+.68*h)*(.76+.4*random())*(j%4===0?.66:1);
  const start=points.length/3;
  for(const v of [0,1])for(const u of [-1,0,1]){
   const r=radius*(.61+.34*v)-Math.abs(u)*.055;
   const y=top-(1-v)*(.24+.1*random())-.035*Math.abs(u);
   points.push(dx*r-d*u*w,y,dz*r+c*u*w);
   uv.push((1+u)/2,v);
   const light=tint*(v?1:.67);
   colors.push(light,light,light);
  }
  for(const i of [start,start+1])index.push(i,i+3,i+1,i+1,i+3,i+4);
 }
 const model=new T.BufferGeometry();
 model.setAttribute('position',new T.Float32BufferAttribute(points,3));
 model.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 model.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 model.setIndex(index);model.computeVertexNormals();
 return model;
}

// Rows use local ground pivots and horizontal radii. Offset is the
// district origin, omitted for visual previews without a player.
export function addClippedShrubs(city,rows,{offset,kit}={}){
 if(!rows.length)return;
 const material=new T.MeshLambertMaterial({map:leafSpray(),alphaTest:.29,
  vertexColors:true,side:T.DoubleSide});
 const foliage=new T.InstancedMesh(crown(),material,rows.length);
 const stems=new T.InstancedMesh(new T.CylinderGeometry(.48,1,1,5,1,true),
  new T.MeshLambertMaterial({color:0x685037}),rows.length*12);
 const matrix=new T.Matrix4(),up=new T.Vector3(0,1,0);
 let branch=0;
 function twig(p,q,width){
  const v=q.clone().sub(p),length=v.length();
  matrix.compose(p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),
   new T.Vector3(width,length+.014,width));
  stems.setMatrixAt(branch++,matrix);
 }
 rows.forEach(({x,y,z,rx,rz=rx,height,yaw=0,color='#658343'},i)=>{
  matrix.makeRotationY(yaw).scale(new T.Vector3(rx,height,rz)).setPosition(x,y,z);
  foliage.setMatrixAt(i,matrix);foliage.setColorAt(i,new T.Color(color));
  const at=(a,r,h)=>new T.Vector3(Math.cos(a)*r,h,Math.sin(a)*r).applyMatrix4(matrix);
  const root=at(0,0,-.09),width=Math.min(rx,rz)*.034;
  for(let k=0;k<4;k++){
   const a=k*1.571+.22,split=at(a,.24,.22);
   twig(root,split,width);
   twig(split,at(a+.38,.71,.49),width*.64);
   twig(split,at(a-.47,.44,.72),width*.51);
  }
  // One finite rounded plant contact also feeds Examine and the Journal.
  // Use the localized generic entry, never a guessed taxon or catalog ID.
  if(offset){
   const base=offset.y+y,store=city.userData.climb??=createStore();
   store.add(round(offset.x+x,offset.z+z,.76*Math.min(rx,rz),base-.15,
    base+.28*height,'plant',{dome:.64*height,base,low:true,tree:'Shrub',form:'shrub'}));
  }else kit?.lowPlant(x,y,z,'Shrub','shrub');
 });
 for(const mesh of [stems,foliage]){
  mesh.name=mesh===stems?'Clipped broadleaf stems':'Clipped broadleaf sprays';
  mesh.userData={glass:false,lightSource:false,estimated:true,form:'shrub'};
  mesh.receiveShadow=true;mesh.castShadow=mesh===foliage;
  city.add(mesh);
 }
 return foliage;
}
