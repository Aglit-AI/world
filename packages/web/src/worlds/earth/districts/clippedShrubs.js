import * as T from 'three';
import {createStore,round} from '../../../mechanics/climb/solids.js';

// Panowork, June 2019, Doe north walk. Small overlapping leaves in
// uneven sprays with an open, woody base. No documented species.
function leafSpray(habit,bloom){
 const canvas=document.createElement('canvas');
 canvas.width=bloom?512:256;canvas.height=256;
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
 if(habit==='juniper'){
  // Creeping juniper. Flattish sprays fork repeatedly into overlapping
  // scale-like tips. Keep some russet wood exposed within the mat.
  function fan(x,y,a,len,level){
   const dx=Math.sin(a)*len,dy=-Math.cos(a)*len;
   line(x,y,x+dx,y+dy,level*2+2,level===3?'#a88565':'#93aa91');
   if(!level){
    for(let k=0;k<4;k++){
     const s=k%2?1:-1,u=x+dx*k/4,v=y+dy*k/4;
     line(u,v,u+dx*.5-dy*.18*s,v+dy*.5+dx*.18*s,3.6,k<2?'#b3c4b5':'#e4ecdb');
    }
    return;
   }
   for(const side of [-1,1])for(let k=1;k<=3;k++){
    const t=.24*k+(side>0?.09:0);
    fan(x+t*dx,y+t*dy,a+side*(.81-.14*k),len*(.62-.05*k),level-1);
   }
   fan(x+dx,y+dy,a-.06,len*.49,level-1);
  }
  fan(126,252,.02,111,3);
 }else{
 line(128,255,127,47,5,'#90734f');
 for(let i=0;i<4;i++)for(const s of [-1,1]){
  const x=128+s*(66-i*9),y=170-35*i+(s>0?9:0);
  line(128,y+49,x,y,3,'#b4bd84');
  leaf(x,y,s*(.77+i*.09),62-i*4,33);
  if(habit!=='sasanqua')leaf(x,y,s*.05,57,30);
  leaf((x+128)/2,y+25,s*1.28,64,28);
  leaf((x+128)/2,y+25,-s*.31,61,28);
 }
 leaf(127,57,.25,54,29);
 }
 if(bloom){
  // A second atlas cell is used by scattered outer tips only.
  p.drawImage(canvas,0,0,256,256,256,0,256,256);
  p.globalCompositeOperation='source-atop';
  p.fillStyle='#264d31da';p.fillRect(256,0,256,256);
  p.globalCompositeOperation='source-over';
  p.translate(383,78);
  p.fillStyle='#fff9ec';
  for(let k=0;k<7;k++){
   p.rotate(2*Math.PI/7);
   p.beginPath();p.ellipse(0,-18,14,20,0,0,2*Math.PI);p.fill();
  }
  p.fillStyle='#ffc448';
  p.beginPath();p.arc(0,0,10,0,2*Math.PI);p.fill();
 }
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return map;
}

// Unit-radius shrub with its pivot at grade. Folded sprays follow a
// flattened dome, with shorter interior sprays visible through the gaps.
function crown(habit,bloom){
 const points=[],uv=[],colors=[],index=[];
 let seed=483;
 const random=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let j=0;j<136;j++){
  const a=j*2.399963,dx=Math.cos(a),dz=Math.sin(a);
  const h=(j+.5)/136,s=Math.sqrt(1-h*h);
  const depth=(j%4===0?.68:.93)+.07*random();
  const radius=depth*s,top=habit==='juniper'?.35+.53*h*depth+.1*Math.sin(5*a):.29+.71*h*depth;
  const flower=bloom&&j%13===1&&h>.26&&j%4!==0;
  const w=.15+.085*random(),twist=.86*(random()-.5);
  const c=Math.cos(a+twist),d=Math.sin(a+twist);
  const tint=(.6+.68*h)*(.76+.4*random())*(j%4===0?.66:1);
  const start=points.length/3;
  for(const v of [0,1])for(const u of [-1,0,1]){
   const r=radius*(.61+.34*v)-Math.abs(u)*.055;
   const y=top-(1-v)*(.24+.1*random())-.035*Math.abs(u);
   points.push(dx*r-d*u*w,y,dz*r+c*u*w);
   uv.push(bloom?(1+u)/4+(flower?.5:0):(1+u)/2,v);
   const light=tint*(v?1:.67);
   if(flower)colors.push(light*6.6,light*3.2,light*5.4);
   else colors.push(light,light,light);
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
export function addClippedShrubs(city,rows,{offset,kit,habit,bloom=false}={}){
 if(!rows.length)return;
 const material=new T.MeshLambertMaterial({map:leafSpray(habit,bloom),alphaTest:.29,
  vertexColors:true,side:T.DoubleSide});
 const foliage=new T.InstancedMesh(crown(habit,bloom),material,rows.length);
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
 rows.forEach(({label='Shrub',x,y,z,rx,rz=rx,height,yaw=0,color='#658343'},i)=>{
  matrix.makeRotationY(yaw).scale(new T.Vector3(rx,height,rz)).setPosition(x,y,z);
  foliage.setMatrixAt(i,matrix);foliage.setColorAt(i,new T.Color(color));
  const at=(a,r,h)=>new T.Vector3(Math.cos(a)*r,h,Math.sin(a)*r).applyMatrix4(matrix);
  const root=at(0,0,-.09),width=Math.min(rx,rz)*.034;
  for(let k=0;k<4;k++){
   const a=k*1.571+.22,split=habit==='juniper'?at(a,.39,.14):at(a,.24,.22);
   twig(root,split,width);
   twig(split,at(a+.38,.71,habit==='juniper'?.35:.49),width*.64);
   twig(split,at(a-.47,.44,.72),width*.51);
  }
  // One finite rounded plant contact also feeds Examine and the Journal.
  // The planting supplies its own identity independently of the mesh.
  if(offset){
   const base=offset.y+y,store=city.userData.climb??=createStore();
   store.add(round(offset.x+x,offset.z+z,.76*Math.min(rx,rz),base-.15,
    base+(habit==='juniper'?.19:.28)*height,'plant',
    {dome:(habit==='juniper'?.60:.64)*height,base,low:true,tree:label,form:'shrub'}));
  }else kit?.lowPlant(x,y,z,label,'shrub');
 });
 for(const mesh of [stems,foliage]){
  mesh.name=mesh===stems?'Clipped broadleaf stems':'Clipped broadleaf sprays';
  if(habit)mesh.name=habit+' '+(mesh===stems?'stems':'sprays');
  mesh.userData={glass:false,lightSource:false,estimated:true,form:'shrub'};
  mesh.receiveShadow=true;mesh.castShadow=mesh===foliage;
  city.add(mesh);
 }
 return foliage;
}
