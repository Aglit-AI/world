// Qiusong Hall, 127 Jianshe Road. Jianshe Road and historic lanes, Dec 2026.
// Plans are playable estimates. Keep the facade, room, stair cut, map and
// seat poses in the same basis. Local +Z points out of each front door.
import * as T from 'three';
import {streetLife} from './qiusongPeople.js';
import {finishes} from './qiusongFabric.js';
import {G} from '../../../../core.js';
import {t} from '../../../../i18n.js';
import {lots,setbacks} from './qiusongLots.js';
import {addBench} from '../../benches.js';
import {box,round} from '../../../../mechanics/climb/solids.js';
const step=3.24,wood=0x80472a,oak=0xba8152,ink=0x332a26,cream=0xf6e7ca,slate=0x434747;
const names={silk:'绸布庄',zhao:'赵孟頫故居旧址纪念馆',tea:'茶室',books:'书屋',bakery:'糕点铺',pottery:'陶艺坊',noodles:'面馆',home:'民居',school:'教学楼',museum:'中国湖笔博物馆',garden:'双亭'};
const display={silk:t('huzhou.silk','Cloth shop'),zhao:t('huzhou.zhao','Zhao Mengfu Memorial'),tea:t('huzhou.tea','Tea house'),books:t('huzhou.books','Bookshop'),bakery:t('huzhou.bakery','Bakery'),
 home:t('huzhou.home','Home'),school:t('huzhou.school','Classroom'),noodles:t('huzhou.noodles','Noodle shop'),
 museum:t('huzhou.museum','Huzhou Writing Brush Museum'),garden:t('huzhou.garden','Twin pavilions'),pottery:t('huzhou.pottery','Pottery workshop')};
const paint=[0xe8daba,0xd6c7b5,0xd6d6ca,0xe1c49f,0xf2e9d9];
const cloth=[0x607a71,0x435764,0xa74c32,0x626c42,0x9a6540];
const blocks=lots.map(([x,z,w,d,a,n,type],i)=>{
 const c=Math.cos(a),s=Math.sin(a),W=w/2,D=d/2;
 const at=(u,v)=>[x+c*u+s*v,z-s*u+c*v];
 const inside=(X,Z,p=0)=>Math.abs(c*(X-x)-s*(Z-z))<=W+p&&Math.abs(s*(X-x)+c*(Z-z))<=D+p;
 const y=Math.min(5.25,Math.max(0,Math.hypot(x,z)-70)*.014)+Math.max(0,Math.hypot(W,D)*.014-.09);
 const name=display[type];
 return {x,z,w,d,a,n,type,i,c,s,W,D,at,inside,y,name,r:Math.hypot(W,D),color:type==='home'?paint[i%5]:0xf0e9dc};
});
// 258 Lianhuazhuang Road. Existing lot, not a second visitor site.
// Paired gate posts, three treads and right-hand incline: hz66 (2021)
// and 源義信, China Hubi Museum 01/02, 24 July 2023. Local fit only.
const hub=blocks[11],sill=hub.D+.024,landing=2.28,run=1.29;
const rampStart=1.24,rampEnd=4.65,outer=4.32,inner=2.54;
function drop(u,v){
 const [x,z]=hub.at(u,hub.D+v);
 return hub.y+.105-Math.min(5.25,.014*Math.max(0,Math.hypot(x,z)-70));
}
const rampDrop=drop((inner+outer)/2,rampEnd),rise=drop(0,landing+run)/3;
// First west frontage, existing mixed-use lot. Interior divisions
// inferred within the mapped shell. Use one sill for entry and maps.
const west=blocks[0],westSill=west.D+.024;
const house=blocks[1],houseSill=house.D+.024;
const longHouse=blocks[2],longSill=longHouse.D+.024;
const courtHome=blocks[3],courtSill=courtHome.D+.024;
const cottage=blocks[409],cottageSill=cottage.D+.024;
export const returnCourt={gate:cottage.at(0,cottageSill),angle:cottage.a,
 at:cottage.at,face:cottage.D,end:u=>(-8.34-cottage.z+cottage.s*u)/cottage.c};
export function returnPaving(x,z){
 if(x>=-47.1&&x<=-39&&z>=-8.34&&z<=-5.96)return true;
 if(z> -8.34||z< -14||x< -49||x> -39)return false;
 const u=(x-cottage.x)*cottage.c-(z-cottage.z)*cottage.s;
 const v=(x-cottage.x)*cottage.s+(z-cottage.z)*cottage.c;
 return Math.abs(u)<=3&&v>=cottage.D;
}
export const courtGates=[1,-1].map(face=>courtHome.at(0,face*courtSill));
export function courtSlope(x,z){
 const v=Math.abs(z-courtHome.z)-courtHome.D;
 if(v>=0&&v<=.58&&Math.abs(x-courtHome.x)<=1.12)return courtHome.y*(1-v/.58);
}
export const longGates=[1,-1].map(side=>longHouse.at(0,side*longSill));
export const houseGates=[1,-1].map(side=>house.at(0,side*houseSill));
export const westGate=west.at(0,westSill);
export const brushGate={at:hub.at(0,sill),angle:hub.a};
// Public forecourt. The fit stops short of projecting a path across the road.
const courtDepth=11;
function inCourt(x,z){
 const a=x-hub.x,b=z-hub.z,v=a*hub.s+b*hub.c-hub.D;
 return v>=0&&v<=courtDepth&&Math.abs(a*hub.c-b*hub.s)<=hub.W;
}
export function brushApron(x,z){
 const a=x-hub.x,b=z-hub.z;
 if(!inCourt(x,z))return;
 const u=a*hub.c-b*hub.s,v=a*hub.s+b*hub.c-hub.D;
 if(v<0)return;
 if(v<=rampStart&&u>=-2.52&&u<=outer)return hub.y;
 if(u>=inner&&u<=outer&&v<=rampEnd)return hub.y-rampDrop*(v-rampStart)/(rampEnd-rampStart);
 if(Math.abs(u)<=2.52){
  if(v<=landing)return hub.y;
  if(v<landing+run)return hub.y-rise*Math.floor((v-landing)*3/run);
 }
 return hub.y-drop(u,v);
}
export const outlines=blocks.map(q=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>q.at(u*q.W,v*q.D)));
const byCell=new Map(),key=(x,z)=>Math.floor(x/32)*4096+Math.floor(z/32);
for(const q of blocks)for(let i=Math.floor((q.x-q.r-2)/32);i<=Math.floor((q.x+q.r+2)/32);i++){
 for(let j=Math.floor((q.z-q.r-2)/32);j<=Math.floor((q.z+q.r+2)/32);j++){
  const k=i*4096+j;
  if(!byCell.has(k))byCell.set(k,[]);
  byCell.get(k).push(q);
 }
}
export function pathAt(x,z){
 if(inCourt(x,z))return true;
 return byCell.get(key(x,z))?.some(q=>Math.abs(q.x-x)<21&&Math.abs(q.z-z)<21&&q.inside(x,z,1.2)||Math.abs((x-q.x)*q.c-(z-q.z)*q.s)<q.W&&Math.abs((x-q.x)*q.s+(z-q.z)*q.c-q.D-3.5)<(q.i<11?1:4.5));
}
export function insideLot(x,z){
 return byCell.get(key(x,z))?.find(q=>Math.abs(q.x-x)<21&&Math.abs(q.z-z)<21&&q.inside(x,z));
}
// Replace a mapped detection only where the rebuilt lots occupy it.
// A small shed entirely in a lane keeps its original map identity.
export function intersects(points,overlaps){
 if(setbacks.some(([x,z])=>overlaps(x-.56,x+.56,z-.56,z+.56)))return true;
 const xs=points.map(v=>v[0]),zs=points.map(v=>v[1]);
 const l=Math.min(...xs),r=Math.max(...xs),b=Math.min(...zs),f=Math.max(...zs);
 return blocks.some(q=>{
  if(q.x+q.r<l||q.x-q.r>r||q.z+q.r<b||q.z-q.r>f)return false;
  if(points.some(p=>q.inside(...p,.18))||overlaps(q.x-.01,q.x+.01,q.z-.01,q.z+.01))return true;
  const local=points.map(([x,z])=>[q.c*(x-q.x)-q.s*(z-q.z),q.s*(x-q.x)+q.c*(z-q.z)]);
  return local.some(([u,v],i)=>{
   const [a,b]=local[(i+1)%local.length];
   let lo=0,hi=1;
   for(const [start,delta,limit] of [[u,a-u,q.W],[v,b-v,q.D]]){
    if(!delta){if(Math.abs(start)>limit)return false;continue}
    const A=(-limit-start)/delta,B=(limit-start)/delta;
    lo=Math.max(lo,Math.min(A,B));hi=Math.min(hi,Math.max(A,B));
   }
   return lo<=hi;
  });
 });
}
// Entry exhibit, 中国湖笔博物馆. Interpret the 2020/21 views within
// the shortened gallery. No facsimile of the inscription or painting.
function porcelainBrush(draw,block,z,stone,post){
 const canvas=document.createElement('canvas');
 canvas.width=256;canvas.height=512;
 const c=canvas.getContext('2d');
 c.fillStyle='#f6f1dc';c.fillRect(0,0,256,512);
 const blue='#214676';
 for(const [v,h] of [[0,24],[320,26]]){
  c.fillStyle=blue;c.fillRect(0,v,256,h);
  c.fillStyle='#dadccf';c.fillRect(0,v+h-4,256,2);
  for(let x=8;x<256;x+=16){
   c.beginPath();c.moveTo(x,v+1);c.lineTo(x+7,v+10);
   c.lineTo(x,v+19);c.lineTo(x-7,v+10);c.closePath();c.fill();
   c.fillStyle=blue;c.beginPath();c.arc(x,v+10,4,0,2*Math.PI);c.fill();
   c.fillStyle='#dadccf';c.fillRect(x-1,v+9,2,2);
  }
 }
 // Layered distant peaks, broken washes and short dark hatching.
 for(let j=0;j<3;j++){
  c.fillStyle=['#96b4c755','#5186a977','#2d568b88'][j];
  for(let x=0;x<256;x++){
   const a=x*Math.PI/128;
   const v=231+j*30+19*Math.sin(5*a+j)+8*Math.cos(13*a)+3*Math.sin(39*a+j);
   c.fillRect(x,v,1,318-v);
   c.fillRect(x,v-2,1,5);
   if(x%3===0)for(let k=0;k<3;k++)c.fillRect(x,v+k*6+3,1,2+2*Math.cos(x*k));
  }
 }
 const hair=c.createLinearGradient(0,346,0,512);
 for(const [u,col] of [[0,'#a9896b'],[.24,'#ddc4a0'],[.56,'#896548'],[.64,'#302722'],[1,'#171816']])hair.addColorStop(u,col);
 c.fillStyle=hair;c.fillRect(0,346,256,166);
 for(let x=0;x<256;x++){
  c.fillStyle=x%2?'#37251a66':'#fff1cd55';
  c.fillRect(x,346+19*Math.abs(Math.sin(x*41)),1,53+71*Math.abs(Math.sin(x*17)));
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const glaze=new T.MeshStandardMaterial({map,roughness:.32});
 const shape=[[0,.03],[.057,.035],[.083,.2],[.16,.44],[.232,.65],[.262,.91],
  [.266,.955],[.297,1.11],[.314,1.24],[.3,1.36],[.218,1.62],[.173,1.89],
  [.13,2.25],[.126,2.46],[.152,2.69],[.205,2.79],[.21,2.868],[0,2.868]];
 const body=new T.LatheGeometry(shape.map(([r,h])=>new T.Vector2(r,h)),36);
 const {position,uv}=body.attributes;
 for(let j=0;j<position.count;j++)uv.setY(j,position.getY(j)/2.868);
 draw(0,0,z,1,1,1,0xffffff,glaze,0,0,body);
 // Dark floor, reveal and belt perimeter share one furniture footprint.
 draw(0,.018,z,1.88,.036,1.36,0x231f20);
 draw(0,1.43,z-.71,2.35,2.86,.09,0xece3d6);
 draw(0,.09,z-.65,2.35,.18,.045,0x452923);
 block(0,z-.71,2.35,.09,0,2.86,'thing');
 for(const x of [-.86,.86]){
  for(const dz of [-.54,.54]){
   draw(x,.063,z+dz,.23,.054,.23,0x262426,stone,0,0,post);
   draw(x,.47,z+dz,.074,.82,.074,0x23252b,stone,0,0,post);
  }
  draw(x,.808,z,.024,.061,1.08,0x205071);
 }
 draw(0,.808,z+.54,1.72,.061,.024,0x205071);
 block(0,z,1.88,1.36,0,2.86,'thing');
}
// Lotus Manor, 2023 views 01/02 and hz66 street view. All offsets from
// the gate facade. Replace this lot's stock grid so no two decks coincide.
const leader={x:-5.34,v:2.56,r:.19,top:5.17};
function brushCourt(draw,stone,post){
 const D=hub.D;
 const level=(x,z)=>-drop(x,z);
 function tile(x,z,w,d,color,h=.085,lip=0){
  const rx=level(x,z-.5)-level(x,z+.5),rz=level(x+.5,z)-level(x-.5,z);
  draw(x,level(x,z)-h/2+lip,D+z,w,h,d,color,stone,rx,rz);
 }
 // Cut the paving at both apron edges. Break joints on alternate courses.
 function course(left,right,start,end){
  const rows=Math.ceil((end-start)/.53),pitch=(end-start)/rows;
  const n=Math.ceil((right-left)/1.02),unit=(right-left)/n;
  for(let r=0;r<rows;r++)for(let j=0;j<n+(r%2);j++){
   const u=left+(j-.5*(r%2))*unit;
   const l=Math.max(left,u),b=Math.min(right,u+unit);
   tile((l+b)/2,start+(r+.5)*pitch,b-l-.007,pitch-.007,
     [0xb8b2aa,0xb4aea6,0xaca79f,0xb9b4ad,0xb1ada6][(j*3+r*7+j*r)%5]);
  }
 }
 course(-hub.W,-2.52,0,landing+run);
 course(2.52,inner,rampStart,landing+run);
 course(-hub.W,inner,landing+run,rampEnd);
 course(outer,hub.W,0,rampEnd);
 course(-hub.W,hub.W,rampEnd,courtDepth);
 // Utility cover and pale corners on the paving below the treads.
 tile(.12,5.35,.34,.54,0x685e55,.023,.004);
 tile(.12,5.35,.292,.494,0x423a34,.016,.007);
 for(let j=-3;j<=3;j++)tile(.12,5.35+j*.059,.235,.014,0x786d62,.009,.009);
 for(const side of [-1,1]){
  tile(side*2.03,3.98,.44,.083,0xe1dcd0,.016,.005);
  tile(side*2.21,4.16,.08,.29,0xe1dcd0,.016,.005);
 }
 // Curb rounds the existing clipped bed on the left. Keep the right rail clear.
 for(let j=0;j<16;j++){
  const x=-2.89-.412*j,z=3.48+.77*(1-Math.exp(-.22*j));
  tile(x,z,.416,.205,0x908b80,.16,.091);
  tile(x,(z+1.91)/2,.413,z-1.91,0x505330,.083,.06);
 }
 const crown=new T.SphereGeometry(.5,10,7);
 for(let j=0;j<5;j++){
  const x=5.68+j*.73,z=1.91+.14*Math.sin(j);
  draw(x,.99,D+z,1.52,2.36-.12*j,1.66,j%2?0x415629:0x53682f,stone,0,0,crown);
 }

 // Crooked leader and long lateral boughs above the clipped hedge.
 const z=D+leader.v;
 function limb(x,y,u,v,w){
  draw((x+u)/2,(y+v)/2,z,w,Math.hypot(u-x,v-y)+.077,w,0x635345,stone,0,-Math.atan2(u-x,v-y),post);
 }
 // A continuous grippable axis runs from grade to the top fork.
 // Fit the bends inside the trunk contact so ascent has no false ledges.
 const {x:axis,top}=leader;
 const nodes=[[axis-.14,level(axis,leader.v)-.045],[axis+.05,1.16],
  [axis-.13,1.89],[axis+.12,2.65],[axis-.05,3.39],[axis+.09,4.33],[axis,top]];
 for(let i=1;i<nodes.length;i++)limb(...nodes[i-1],...nodes[i],.37-.042*i);
 // Two branches meet the leader under the highest spray. The upper
 // surface at the fork matches the native round contact's release height.
 for(const side of [-1,1]){
  limb(axis,top-.08,axis+side*.32,top-.08,.16);
  limb(axis+side*.32,top-.08,axis+side*.61,top+.12,.083);
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 let seed=258;
 const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 ctx.lineWidth=1.8;
 for(let i=0;i<74;i++){
  const a=i*2.4,r=Math.sqrt(rand())*91,x=128+r*Math.cos(a),y=128+r*Math.sin(a);
  ctx.strokeStyle='#4f4b30';ctx.beginPath();ctx.moveTo(128,137);ctx.lineTo(x,y);ctx.stroke();
  for(let j=0;j<42;j++){
   const theta=a+(rand()-.5)*4,len=11+rand()*25;
   ctx.strokeStyle=['#183629','#344e31','#5d733f','#75854d'][j%4];
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(theta)*len,y+Math.sin(theta)*len);ctx.stroke();
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const needles=new T.MeshStandardMaterial({map,alphaTest:.34,side:T.DoubleSide,roughness:.91});
 const fan=new T.PlaneGeometry();
 for(const [i,x,y,r] of [[2,-7.36,2.43,1.14],[2,-4.39,2.28,.52],[3,-6.65,3.23,1.23],
  [4,-4.85,3.8,.73],[4,-7.31,4.12,1.48],[5,-6.22,4.89,1.3],[5,-4.36,4.97,1.08],[6,-5.27,5.48,1.19]]){
  limb(...nodes[i],x,y,.089);
  for(let k=0;k<6;k++){
   const a=k*2.4;
   draw(x+r*.47*Math.cos(a),y+.11*(k%3),z+.48*Math.sin(a),
     1.74*r,1.29*r,1,0xffffff,needles,.56+.34*k,.18*Math.cos(a),fan);
  }
 }
}
export function neighborhood(S,yaw,world,art){
 const cube=new T.BoxGeometry(),stone=finishes();
 const glazing=new T.MeshStandardMaterial({color:0xb9d9e4,roughness:.18,transparent:true,opacity:.24,depthWrite:false});
 const light=new T.MeshBasicMaterial(),post=new T.CylinderGeometry(.5,.5,1,10);
 const settings=new Set();
 const scroll=cube.clone().rotateY(Math.PI/2);
 // Use one local pool of warm light for the occupied room.
 const pool=new T.PointLight(0xffd297,0,6,1.6);
 S.add(pool);
 const interact={id:'qiusong-fixture',kind:'furniture',radius:.08,enabled:false,use(){
  if(!this.enabled||!this.action)return false;
  this.action.toggle();this.prompt=this.action.prompt();return true;
 }};
 // Quest teardown can clear the registry after the area first mounts.
 S.addEventListener('removed',()=>{
  interact.enabled=false;interact.action=null;
  const idx=G.interactables.indexOf(interact);if(idx>=0)G.interactables.splice(idx,1);
  for(const m of signs.values()){m.map.dispose();m.dispose()}
 });
 let ref;
 const tmp=new T.Object3D(),signs=new Map();
 // One set of permanent instances per street cell. Only spend a few
 // milliseconds per frame adding more cells after the arrival is walkable.
 const residents=streetLife(S,world,insideLot);
 const cells=new Map(),built=new Map(),active=[];
 for(const q of blocks){
  const id=Math.floor(q.x/24)*8192+Math.floor(q.z/24);
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push(q);
 }
 let queue=[...cells.values()],lastSortX=Infinity,lastSortZ=Infinity,bind;
 function makeCell(cell){
  const batches=new Map();
  cell.meshes=[];active.push(cell);
  for(const q of cell){
   const h=build(q,batches);built.set(q,h);
   if(bind)bind(h);
  }
  for(const {geo,mat,items,track} of batches.values()){
   const mesh=new T.InstancedMesh(geo,mat,items.length);
   items.forEach(([m,c,dynamic],j)=>{
    mesh.setMatrixAt(j,m);mesh.setColorAt(j,new T.Color(c));
    if(dynamic)dynamic(mesh,j);
   });
   mesh.receiveShadow=mat===stone;mesh.castShadow=mat===stone&&cell.range<54;
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=2;
   if(track){
    track.batches.push([mesh,items.length]);
    if(!track.ready)mesh.count=0;
   }
   S.add(mesh);cell.meshes.push(mesh);
  }
 }
 function build(q,batches){
  const {W,D,w,d,n,i,type}=q;
  const bounds=[],seats=[],plans=[],leaves=[],actions=[];
  const tea=q===west,homeWest=q===house,court=q===courtHome,small=q===cottage,wide=q===longHouse||court,paired=tea||homeWest||wide||small,insideDoors=[],brush=q===hub;
  const glassLines=brush||paired?Array.from({length:n},()=>[]):null;
  let track=null;
  const basis=new T.Matrix4().makeRotationY(q.a).setPosition(q.x,q.y,q.z);
  function draw(x,y,z,w,h,d,color,mat=stone,rx=0,rz=0,geo=cube){
   const key=geo.id+'-'+mat.id+(track?'-west-'+track.id:'');
   if(!batches.has(key))batches.set(key,{mat,geo,items:[],track});
   tmp.position.set(x,y,z);tmp.rotation.set(rx,0,rz);tmp.scale.set(w,h,d);tmp.updateMatrix();
   const row=[tmp.matrix.clone().premultiply(basis),color];
   batches.get(key).items.push(row);
   return row;
  }
  function moving(x,y,z,w,h,d,c,mat=stone,geo=cube){
   const item=draw(x,y,z,w,h,d,c,mat,0,0,geo);
   let m,index;
   item[2]=(mesh,j)=>{m=mesh;index=j};
   return (dx,dz,shade)=>{
    const [a,b]=q.at(x+dx,z+dz);
    item[0].setPosition(a,q.y+y,b);
    if(shade!=null)item[1]=shade;
    if(!m)return;
    m.setMatrixAt(index,item[0]);m.instanceMatrix.needsUpdate=true;
    if(shade!=null){m.setColorAt(index,new T.Color(shade));m.instanceColor.needsUpdate=true}
   };
  }
  const block=(x,z,w,d,lo,hi,kind='wall')=>bounds.push([x,z,w,d,lo,hi,kind]);
  function part(x,y,z,w,h,d,color,kind='wall'){
   draw(x,y,z,w,h,d,color);block(x,z,w,d,y-h/2,y+h/2,kind);
  }
  const home=type==='home',school=type==='school',garden=type==='garden',museum=type==='museum'||type==='zhao';
  const rear=home&&w>6.4&&d>7;
  const shop=!home&&!school&&!garden,traditional=shop||garden,frame=traditional?wood:0x594e40;
  const color=q.color,accent=cloth[i%5],H=n*step;
  const F=D-.13,stairX=-W+1.13;
  // Open the full height of the entrance. Sidelights and transoms have
  // actual reveals. The glass faces remain transparent from inside.
  function window(x,y,z,width,h){
   draw(x,y,z,width,h,.025,0xffffff,glazing);
   if(glassLines)glassLines[Math.floor(y/step)].push([x-width/2,z,x+width/2,z]);
   for(const sign of [-1,1]){
    draw(x+sign*(width-.07)/2,y,z,.075,h,.19,frame);
    draw(x,y+sign*h/2,z,width+.09,.086,.28,frame);
   }
   draw(x,y,z,.052,h,.11,frame);
   draw(x,y+h*.23,z,width,.057,.13,frame);
   if(traditional)for(const k of [-1,1])draw(x+k*width*.29,y,z,.044,h,.1,wood);
  }
  function bay(x,y,z,width,entry){
   if(entry){
    for(const sign of [-1,1])draw(x+sign*1.19,y+1.26,z,.12,2.52,.33,frame);
    draw(x,y+2.53,z,2.5,.16,.33,frame);
    part(x,y+2.86,z,2.5,.64,.25,color);
    return;
   }
   const h=shop&&y===0?1.95:1.51,win=width-.39,base=shop&&y===0?.66:.94;
   draw(x,y+base/2,z,width,base,.26,color);
   draw(x,y+(step+base+h)/2,z,width,step-base-h,.26,color);
   for(const sign of [-1,1])draw(x+sign*(width-.195)/2,y+base+h/2,z,.195,h,.26,color);
   window(x,y+base+h/2,z,win,h);
   // Recess the sill behind the two ground slider pockets.
   if((court||small)&&!y&&Math.abs(x)<3)draw(x,base-.065,z-Math.sign(z)*.099,win+.28,.12,.24,0xa7a095);
   else draw(x,y+base-.065,z,win+.28,.12,.43,0xa7a095);
  }
  function row(y,z,left,right){
   const count=Math.max(1,Math.round((right-left)/3.03)),width=(right-left)/count;
   for(let j=0;j<count;j++)bay(left+(j+.5)*width,y,z,width,false);
   block((left+right)/2,z,right-left,.26,y,y+step);
  }
  if(!garden){
   for(const sign of [-1,1]){
    part(sign*(W-.12),H/2,0,.24,H,d,color);
    draw(sign*(W-.15),H/2,F+.15,.16,H,.22,frame);
   }
   for(let l=0;l<n;l++){
    const y=l*step;
    if(!l&&rear){row(y,-F,-W,-1.25);bay(0,y,-F,2.5,true);row(y,-F,1.25,W)}
    else row(y,-F,-W,W);
    if(l)row(y,F,-W,W);
    else{row(y,F,-W,-1.25);bay(0,y,F,2.5,true);row(y,F,1.25,W)}
    draw(0,y+step-.12,F+.14,w,.17,.22,traditional?ink:0xae9f89);
    if(l&&!traditional&&w>=7){
     const x=W-2;
     draw(x,y+.13,D+.39,3.08,.19,.91,color);
     draw(x,y+.92,D+.78,3.08,.065,.08,frame);
     for(let t=-7;t<=7;t++)draw(x+t*.21,y+.5,D+.78,.034,.82,.039,frame);
     draw(x,y+.35,D+.46,1.45,.31,.33,0x994323);
     for(let k=-2;k<=2;k++)draw(x+k*.26,y+.62,D+.46,.26,.44,.28,k%2?0x57723e:0x71894e);
    }
   }
   // All doors keep their own leaves and brass pulls. Sliding travel and
   // collision use exactly the same offset. The transom stays fixed.
   for(const face of rear?[1,-1]:[1]){
    // Keep the corner tea shop sliders clear of the fixed sill and jambs.
    const z=brush?sill:face*(D+(q===blocks[14] ? .17 : .024));
    const parts=[];
    if(paired)track={id:'hz-'+i+'-'+face,face,z,parts,slide:0,batches:[]};
    for(const sign of [-1,1]){
     const x=sign*.55,move=[];
     for(const a of [-1,1]){
      move.push(moving(x+a*.499,1.21,z,.096,2.42,.105,frame));
      move.push(moving(x,1.21+a*1.154,z,1.09,.115,.115,frame));
     }
     move.push(moving(x,.44,z,.944,.74,.093,wood));
     move.push(moving(x,.45,z+face*.054,.78,.53,.035,oak));
     move.push(moving(x,1.56,z,.927,1.48,.026,0xfaf4e3,glazing));
     for(const v of [1.98,2.21,.82])move.push(moving(x,v,z,1,.045,.089,frame));
     move.push(moving(x,1.58,z,.036,1.49,.085,frame));
     move.push(moving(x-sign*.34,1.14,z,.039,.32,.2,0xc79852));
     parts.push({sign,move});
     const leafTrack=track;track=null;
     draw(sign*1.2,1.28,q===blocks[14]?D-.105:z,.119,2.57,.33,frame);
     track=leafTrack;
    }
    if(paired){leaves.push(track);track=null}
    draw(0,2.57,z,2.54,.13,.35,frame);
    draw(0,2.47,z+face*.16,.85,.048,.12,0xffd594,light);
    if(!brush&&!paired)draw(0,.015,q===blocks[14]?D+.614:z+face*.58,1.94,.035,.76,0x89735a);
    if(!paired)leaves.push({id:'hz-'+i+'-'+face,face,z,parts,slide:0});
   }
   // Match the sill to the modeled street rise. The apron runs down
   // to grade in three small steps even on the low side of a long range.
   const start=q.at(0,D+1.25);
   const delta=Math.max(.04,q.y+.14-Math.min(5.25,Math.max(0,Math.hypot(...start)-70)*.014));
   if(brush){
    // Replace the stock stoop. A continuous landing links the right turn
    // behind the post to the sliding pair. No barrier at the ramp head.
    const flag=(x,v,w,d,top,c)=>{
     draw(x,top-.115,D+v,w,.23,d,c);
     block(x,D+v,w,d,-.5,top,'tread');
    };
    for(let j=0;j<6;j++)flag((j-2.5)*.84,landing/2,.837,landing,0,j%2?0x88827a:0x938c82);
    flag(3.42,rampStart/2,1.8,rampStart,0,0x978e82);
    for(let j=0;j<3;j++){
     const v=landing+run*(j+.5)/3,top=-rise*j;
     flag(0,v,4.36,run/3,top,j%2?0xb4a894:0xa59889);
     for(const side of [-1,1])flag(side*2.35,v,.34,run/3,top+.038,0x8a8277);
    }
    const len=rampEnd-rampStart,angle=Math.atan2(rampDrop,len);
    const center=(inner+outer)/2,mid=D+rampStart+len/2;
    draw(center,-rampDrop/2-.09,mid,outer-inner,.18,Math.hypot(len,rampDrop),0xa59a8a,stone,angle);
    for(let n=0;n<=4;n++){
     const v=rampStart+n*len/4,top=-rampDrop*n/4;
     draw(outer,top+.46,D+v,.054,.92,.054,ink,stone,0,0,post);
    }
    for(const h of [.31,.62,.93])draw(outer,h-rampDrop/2,mid,.055,.052,Math.hypot(len,rampDrop),ink,stone,angle);
    block(outer,mid,.055,len,-rampDrop,.96);
    // Exterior lattice shoulders and paired red knot ornaments.
    for(const side of [-1,1]){
     for(let j=0;j<4;j++){
      const x=side*(1.64+.143*j);
      draw(x,2.756,D+1.84,.035,.39,.042,ink);
      draw(x,2.756,D+1.84,.14,.028,.044,ink);
     }
     for(const sign of [-1,1])for(let j=-2;j<=2;j++){
      draw(side*2.26+j*.068,2.22,D+1.955+sign*.013,.043,.525,.026,0xae3327,stone,0,sign*.79);
     }
     for(let j=-2;j<=2;j++)draw(side*2.26+j*.033,1.731,D+1.96,.026,.445,.03,0xbc422b);
    }
    // Low clipped planting on the left only. No invented registration.
    // The clipped crown is bound separately from the woody leader.
    for(let j=0;j<14;j++)for(let r=0;r<4;r++){
     const u=-7.18+j*.33,v=2.16+.31*r;
     draw(u,.197,D+v,.383,.825,.351,[0x577433,0x48652d,0x708940][(j+r)%3],stone,0,.025*Math.sin(j));
     draw(u,.597+.021*Math.sin(j*5+r),D+v,.37,.075,.335,0x839b47);
    }
   }else if(small){
    for(const side of [-1,1]){
     draw(side*(W+.025),.176,0,.05,.352,d,0x838077);
     draw(side*2.78,.176,D+.022,2.99,.352,.044,0x858176);
    }
    draw(0,.176,-D-.022,w,.352,.044,0x827f79);
    draw(0,.004,D+.122,2.24,.009,.238,0x817966);
    for(const k of [-1,1]){
     draw(k*1.32,1.27,D+.202,.107,2.54,.09,wood);
     draw(k*1.32,2.626,D+.101,.13,.22,.42,ink);
    }
    draw(0,2.78,D+.205,3.23,.124,.66,slate,stone,.1);
    for(let j=-9;j<=9;j++)draw(j*.17,2.86,D+.205,.089,.076,.66,0x696a65,stone,.1);
   }else if(wide){
    for(const side of [-1,1]){
     // Low dressed threshold from the paving up to the existing deck.
     const slope=side*Math.atan(q.y/.58);
     if(court)draw(0,-q.y/2-.025*Math.cos(slope),side*(D+.29)-.025*Math.sin(slope),
      2.24,.05,Math.hypot(.58,q.y),0x837d74,stone,slope);
     else draw(0,-q.y/2-.025,side*(D+.29),2.24,.05,.58,0x837d74,stone,slope);
     for(const k of [-1,1]){
      draw(k*1.31,1.27,side*(D+.22),.105,2.54,.09,0x47382d);
      draw(k*1.31,2.62,side*(D+.14),.12,.2,.43,wood);
     }
     draw(0,2.75,side*(D+.23),3.18,.14,.72,slate,stone,side*.08);
     for(let j=-8;j<=8;j++)draw(j*.18,2.845,side*(D+.23),.085,.07,.72,0x71726e,stone,side*.08);
    }
   }else if(homeWest){
    for(const face of [-1,1]){
     draw(0,.004,face*(D+.14),2.23,.016,.27,0x847a6a);
     for(const side of [-1,1]){
      draw(side*1.295,1.29,face*(D+.216),.095,2.58,.086,0x584838);
      draw(side*1.295,2.685,face*(D+.096),.105,.22,.38,frame);
     }
     draw(0,2.819,face*(D+.18),3.05,.106,.62,0x5e5953);
    }
   }else if(tea){
    // The hall walk is level here. No stock steps below the sidewalk.
    draw(0,.008,D+.17,2.24,.022,.28,0x78685b);
    for(const side of [-1,1]){
     const x=side*(W+1.25)/2;
     draw(x,2.764,D+.106,2.33,.084,.41,ink);
     draw(x,.524,D+.242,2.33,.068,.133,ink);
     for(const k of [-1,1]){
      draw(x+k*1.134,1.63,D+.249,.077,2.29,.147,wood);
      draw(x+k*.78,2.36,D+.253,.038,.47,.063,ink);
     }
     for(let k=-5;k<=5;k++){
      draw(x+.196*k,2.43,D+.251,.028,.306,.048,wood);
      draw(x+.196*k,2.29,D+.261,.145,.025,.042,oak);
     }
     draw(x,2.227,D+.251,2.32,.046,.06,ink);
    }
   }else for(let j=0;j<3;j++){
    const z=D+.21+.42*j,top=-delta*j/3;
    draw(0,top-.11,z,2.42,.22,.419,j%2?0xaa9d8f:0xbbae9d);
    block(0,z,2.42,.42,-.7,top,'tread');
   }
   if(brush)brushCourt(draw,stone,post);
   else if(!small&&i>=11){
    // Lay narrow paving flags along the front, stopping at the next plot.
    const length=i<58||i>=621?8:2,cols=Math.ceil(w/1.28);
    for(let j=0;j<length;j++){
     const v=D+.5+j;
     const [xx,zz]=q.at(0,v);
     if(insideLot(xx,zz))break;
     for(let col=0;col<cols;col++){
      const u=w*((col+.5)/cols-.5),[sx,sz]=q.at(u,v);
      if(insideLot(sx,sz))continue;
      const surface=Math.min(5.25,Math.max(0,Math.hypot(sx,sz)-70)*.014)-.105-q.y;
      draw(u,surface-.075,v,w/cols-.012,.15,.987,(j+col)%3?0xaba599:0xb5ada3);
     }
    }
   }
  }else for(const a of [-1,1])for(const b of [-1,1])part(a*(W-.47),H/2,b*(D-.47),.32,H,.32,wood);
  if(museum){
   // Dark paired columns, bracket arms and rising grey tile ends from
   // the entrance photograph at ezhejiang.gov.cn/2021-11/02/c_676550.htm.
   for(const a of [-1,1]){
    part(a*2.26,1.55,D+1.75,.32,3.36,.32,ink);
    draw(a*2.26,.16,D+1.75,.54,.42,.54,slate);
    draw(a*2.26,2.99,D+1.44,.41,.23,2.69,ink);
    draw(a*2.26,2.84,D+1.75,1.42,.12,.31,ink);
    draw(a*2.26,2.73,D+1.75,.97,.12,.31,wood);
    for(let j=0;j<21;j++){
     const u=(j+.5)*.18,y=3.27+.46*Math.exp(-u*u*1.6)+.27*Math.max(0,u-1.95)**2;
     draw(a*u,y,D+1.43,.195,.24,2.91,slate,stone,.14);
     draw(a*u,y+.13,D+1.43,.106,.108,2.96,0x878681,stone,.14);
     draw(a*u,y-.21,D+2.89,.149,.146,.14,0x62615c,stone,1.57,0,post);
    }
   }
   draw(0,3.037,D+1.79,5.51,.22,.3,ink);
  }
  // Signs reuse one canvas per trade. No speculative business names.
  if(!home&&!garden){
   if(!signs.has(type)){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=144;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#35211c';ctx.fillRect(0,0,768,144);
    ctx.strokeStyle='#c99953';ctx.lineWidth=4;ctx.strokeRect(8,8,752,128);
    ctx.font='bold 100px serif';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle='#f6da95';ctx.fillText(names[type],384,79,699);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    signs.set(type,new T.MeshBasicMaterial({map}));
   }
   draw(0,museum?2.76:2.84,D+(museum?2.01:.18),Math.min(w-.8,museum?3.84:2.98),.51,.14,0xffffff,signs.get(type));
   for(const a of [-1,1]){
    draw(a*(W-.46),2.49,D+.46,.34,.54,.34,0xf49351,light,0,0,post);
    for(const v of [-1,1])draw(a*(W-.46),2.49+v*.28,D+.46,.27,.062,.27,ink);
   }
   draw(0,3.17,D+.46,w+.21,.13,1.06,slate,stone,.17);
   for(let k=-W;k<W;k+=.19)draw(k,3.26,D+.46,.11,.08,1.08,slate,stone,.17);
  }
  const westLimit=-4.04;
  const deckCut=tea?W+.14+westLimit:0;
  part(deckCut/2,H-.06,0,w+.28-deckCut,.14,d+.28,slate,'roof');
  if(traditional||i>=744&&home&&n<=2&&w>6){
   const rise=Math.min(2,D*.36),angle=Math.atan2(rise,D+.43),run=Math.hypot(rise,D+.43);
   for(const a of [-1,1]){
    const slopeCut=tea?W+.425+westLimit:0;
    draw(slopeCut/2,H+rise*.5,a*(D+.43)/2,w+.85-slopeCut,.17,run,slate,stone,a*angle);
    for(let u=-W-.36;u<=W+.38;u+=.22){
     const cut=tea?Math.max(0,westLimit-u+.052):0;
     if(cut>=.104)continue;
     draw(u+cut/2,H+rise*.5+.11,a*(D+.43)/2,.104-cut,.09,run,0x585951,stone,a*angle);
    }
    const fasciaCut=tea?W+.475+westLimit:0;
    draw(fasciaCut/2,H,a*(D+.38),w+.95-fasciaCut,.21,.16,ink);
   }
   const ridgeCut=tea?W+.5+westLimit:0;
   draw(ridgeCut/2,H+rise+.14,0,w+1-ridgeCut,.21,.27,slate);
   // Swept eaves of the Brush Museum and garden pavilions.
   if(museum||garden)for(const k of [-1,1])for(let j=0;j<12;j++){
    const t=j/11;
    draw(k*(W-1.84+2.55*t),H+.22+.93*t*t,D+.45,.36,.2,1.24,slate,stone,.1,k*t*.7);
   }
  }else draw(0,H+.07,0,w+.51,.17,d+.51,0x827971);
  for(let l=0;l<n;l++){
   const y=l*step,first=bounds.length,top=l===n-1;
   const use=l&&shop&&!museum?'home':type,flat=use==='home';
   const deck=flat?0xb99067:garden?0xafa18d:0xd0bca0;
   if(!l)part(0,-.34,0,w,.68,d,deck,'thing');
   else{
    part(.99,y-.092,0,w-1.98,.184,d,deck,'thing');
    for(const a of [-1,1])part(-W+.99,y-.092,a*(D+2.43)/2,1.98,.184,D-2.43,deck,'thing');
   }
   if(!top){
    for(let j=0;j<18;j++){
     const z=2.43-(j+.5)*.27,h=(j+1)*step/18;
     part(stairX,y+h-.091,z,1.68,.182,.272,wood,'tread');
     draw(stairX+.83,y+h+.41,z,.053,.82,.05,ink);
     draw(stairX+.83,y+h+.82,z,.082,.09,.345,oak,stone,.588);
     block(stairX+.83,z,.065,.27,y+h-.1,y+h+.87);
    }
   }
   if(l){
    part(stairX+.85,y+.48,0,.085,.96,4.86,frame);
    draw(stairX+.85,y+.97,0,.14,.07,4.95,wood);
   }
   const chair=(x,z,side,wide=false)=>{
    const width=wide?1.56:.51;
    part(x,y+.428,z,width,.104,.52,flat?accent:wood,'thing');
    for(const a of [-1,1])for(const k of [-1,1])draw(x+a*(width/2-.061),y+.2,z+k*.2,.068,.4,.07,ink);
    draw(x,y+.69,z+side*.238,width,.43,.062,flat?accent:wood);
    draw(x,y+.91,z+side*.238,width+.02,.053,.073,oak);
    seats.push([x,y,z,side,width,brush||q===longHouse||court||small?{inside:false}:null]);
   };
   const table=(x,z,breadth=1.21)=>{
    part(x,y+.723,z,breadth,.09,.73,wood,'thing');
    for(const a of [-1,1])for(const k of [-1,1])draw(x+a*(breadth/2-.102),y+.34,z+k*.29,.08,.69,.08,ink);
    if(['books','school','museum'].includes(use)){
     draw(x,y+.78,z,.58,.024,.37,cream);
     draw(x+.29,y+.81,z,.024,.022,.36,ink);
     draw(x-.39,y+.79,z,.12,.04,.16,slate);
    }else{
     draw(x,y+.882,z,.24,.22,.24,0x995634,stone,0,0,post);
     draw(x,y+1.01,z,.19,.045,.19,oak,stone,0,0,post);
     for(const a of [-1,1])draw(x+a*.32,y+.823,z+a*.12,.126,.114,.126,0xbddbd1,stone,0,0,post);
    }
   };
   const shelf=(x,z,width)=>{
    part(x,y+1.06,z,width,2.12,.32,ink,'thing');
    for(let j=0;j<5;j++){
     draw(x,y+.18+j*.42,z+.18,width+.05,.061,.32,oak);
     const size=use==='books'?.117:.33;
     for(let m=0;m<Math.floor(width/size);m++){
      const u=x-width/2+size*(m+.5),r=(m+j+i)%5;
      if(use==='silk'){draw(u,y+.37+j*.42,z+.24,.26,.32,.25,cloth[r],stone,0,0,post)}
      else if(use==='books'||school||flat){
       const h=.2+r*.034;
       draw(u,y+.22+j*.42+h/2,z+.22,size*.9,h,.17,cloth[r]);
       draw(u,y+.24+j*.42+h*.7,z+.31,size*.74,.025,.016,cream);
      }else{
       const baked=use==='bakery';
       draw(u,y+.31+j*.42,z+.2,.22,baked?.15:.21,.21,baked?0xd78a43:r%2?0xa4bfb6:cream,stone,0,0,post);
       draw(u,y+.426+j*.42,z+.2,.17,.042,.17,baked?0xc47937:accent);
      }
     }
    }
   };
   const roomX=Math.min(W-.96,Math.max(1.44,W*.48)),long=d>7;
   if(small){
    // Rear bath and kitchen share wet wall. Keep the only exterior sill.
    const top=H-.13,side=1.47,pen=.107;
    const wall=(x,z,w,d)=>part(x,top/2,z,w,top,d,cream);
    const lintel=(x,z,w,d)=>part(x,(top+2.3)/2,z,w,top-2.3,d,wood);
    wall(-side,-1.138,pen,2.234);
    wall(-4.0325,-.021,.265,pen);
    wall(-2.135,-.021,1.33,pen);
    lintel(-3.35,-.021,1.10,pen);
    wall(side,-1.316,pen,1.878);
    wall(side,1.489,pen,1.532);
    lintel(side,.173,pen,1.10);
    function slider(label,center,line,cross){
     track={id:'hz-409-'+label,center,level:0,z:line,cross,face:1,batches:[],slide:0};
     const pieces=[];
     function panel(u,v,h,w,t,d,color){
      pieces.push(cross?moving(line+v,h,center+u,d,t,w,color):moving(center+u,h,line+v,w,t,d,color));
     }
     panel(0,0,1.14,1.12,2.28,.065,wood);
     for(const sign of [-1,1]){
      for(let j=0;j<3;j++)panel(0,sign*.039,.43+j*.71,.963,.615,.018,j===1?oak:0x70432f);
      panel(-.418,sign*.064,1.07,.04,.232,.039,0xc59c5d);
     }
     track.parts=[{sign:1,move:pieces}];insideDoors.push(track);track=null;
    }
    slider('wash',-3.35,-.148,false);
    slider('sleep',.173,1.597,true);
    for(let j=0;j<7;j++)draw(-1.2+j*.4,.005,0,.395,.01,4.48,j%2?0xb3a492:0xaba292);
    for(let j=0;j<7;j++)draw(1.71+j*.375,.005,0,.369,.01,4.48,j%2?0xb0835d:0xc4976b);
    for(let j=0;j<6;j++)for(let k=0;k<10;k++)
     draw(-3.94+j*.437,.006,-2.028+k*.45,.43,.012,.442,k<5?0xbccbc4:0xb9aa95);
    part(-3.53,.389,-2.045,.48,.778,.22,cream,'thing');
    draw(-3.53,.212,-1.624,.474,.424,.66,cream,stone,0,0,post);
    draw(-3.53,.432,-1.624,.33,.023,.47,0x87918c,stone,0,0,post);
    block(-3.53,-1.624,.474,.66,0,.445,'thing');
    part(-1.89,.418,-1.326,.57,.836,.803,oak,'thing');
    draw(-1.89,.869,-1.326,.612,.076,.847,cream);
    draw(-1.91,.918,-1.326,.436,.025,.604,slate,stone,0,0,post);
    draw(-1.65,1.033,-1.32,.042,.233,.042,ink);
    draw(-1.76,1.14,-1.32,.246,.036,.036,ink);
    draw(-1.54,1.553,-1.32,.028,.72,.75,0x93afb0);
    part(-3.84,.426,1.32,.57,.852,1.77,wood,'thing');
    draw(-3.84,.886,1.32,.616,.068,1.814,cream);
    draw(-3.84,.934,1.66,.408,.025,.628,slate);
    draw(-4.069,1.045,1.65,.036,.276,.036,ink);
    draw(-3.99,1.166,1.65,.18,.033,.036,ink);
    draw(-3.84,.939,.792,.385,.038,.385,ink,stone,0,0,post);
    for(let j=0;j<3;j++)draw(-3.534,.422,.75+j*.57,.029,.661,.526,oak);
    table(.692,-1.792,1.12);
    chair(.692,-.868,1);
    part(2.938,.241,-1.446,2.062,.482,1.255,wood,'thing');
    draw(2.938,.525,-1.446,2.065,.099,1.26,cream);
    draw(2.672,.604,-1.446,1.49,.068,1.26,0x50736e);
    draw(3.73,.641,-1.446,.37,.146,.91,0xf6edd6);
    part(3.62,.397,1.857,.984,.794,.59,wood,'thing');
    draw(3.62,.828,1.857,1.02,.077,.634,oak);
    for(let j=0;j<3;j++){
     draw(3.62,.176+.227*j,1.546,.908,.201,.024,ink);
     draw(3.62,.176+.227*j,1.518,.111,.041,.031,0xb38546);
    }
   }else if(wide){
    // Front common room, two table groups, cooker and sink. Leave a
    // clear lateral route at z=3.2 to the returning stair.
    for(const x of [-2.88,3.64]){
     table(x,.16,1.38);
     chair(x,-.87,-1);
     chair(x,1.19,1,true);
    }
    part(-3.71,y+.437,4.75,3.28,.874,.66,wood,'thing');
    draw(-3.71,y+.905,4.75,3.34,.072,.69,cream);
    draw(-4.57,y+.947,4.72,.78,.025,.46,slate);
    draw(-4.57,y+1.094,4.96,.039,.31,.04,ink);
    draw(-4.57,y+1.24,4.85,.039,.04,.24,ink);
    for(const x of [-3.17,-2.64])draw(x,y+.96,4.73,.33,.036,.33,ink,stone,0,0,post);
    for(let j=0;j<6;j++)draw(-5.06+j*.54,y+.47,4.409,.51,.714,.023,oak);
    if(court){
     // Supplement the middle span without bridging the 1.98 m stair cut.
     for(let j=0;j<5;j++){
      draw(-7.72+j*.577,y+.004,1.394,.57,.008,7.634,l?0xb98b65:0xb6aa90);
      draw(7.14+j*.582,y+.004,1.394,.575,.008,7.634,l?0xbaa080:0xbdaf99);
     }
     // Long sideboard and fitted storage under the high front windows.
     for(const x of [-7.14,7.64]){
      part(x,y+.386,4.732,2.32,.772,.69,wood,'thing');
      draw(x,y+.803,4.732,2.37,.063,.73,oak);
      for(let j=-1;j<=1;j++){
       draw(x+j*.75,y+.41,4.372,.71,.58,.038,ink);
       draw(x+j*.75,y+.52,4.333,.096,.038,.045,0xbf9b59);
      }
     }
     // Mat and reading set in the east bay, outside the rear doorway.
     draw(7.6,y+.015,.16,2.55,.019,3.43,cloth[(l+3)%5]);
     table(7.6,.16,1.38);
     chair(7.6,-.87,-1);
     chair(7.6,1.19,1,true);
    }
    // Board edges inset from the west stair cut x=-5.12.
    for(let j=0;j<20;j++)draw(-4.814+j*.598,y+.004,1.394,.592,.008,7.634,
     l?[0xb78b6c,0xc79a72,0xad7d55][j%3]:0xc1b59d);
    for(let j=0;j<4;j++)draw(stairX,y+.004,2.79+j*.69,1.65,.008,.68,0x9b8973);
    for(const x of [-2.88,3.64]){
     draw(x,y+.015,.16,2.13,.018,3.23,cloth[(l+2)%5]);
     for(const k of [-1,1])draw(x,y+.027,.16+1.51*k,2,.009,.032,cream);
    }
    // A low tea chest stays under the front sill and opens to the room.
    part(4.57,y+.321,4.83,2.12,.642,.55,wood,'thing');
    draw(4.57,y+.674,4.83,2.18,.062,.58,oak);
    for(const x of [3.87,4.57,5.27]){
     draw(x,y+.33,4.542,.635,.497,.023,ink);
     draw(x,y+.39,4.514,.105,.042,.042,0xbc9454);
    }
   }else{
   table(roomX,0);
   chair(roomX,.92,1,flat&&w>6);
   if(!school)chair(roomX,-.92,-1);
   // Rear storage stays out of the stair landing and entrance aisle.
   if(!paired)shelf(rear&&!l?W-1.19:roomX,-D+.49,Math.min(2.23,W-(rear&&!l?1.7:.75)));
   if(flat&&long){
    const left=n===1?-W+.53:-W+2.45;
    draw(roomX,y+.015,0,2.06,.029,3.19,accent);
    for(const a of [-1,1])draw(roomX,y+.035,1.44*a,1.91,.016,.039,cream);
    // Kitchen, tiled splashback, basin and two hotplates.
    const run=Math.min(2.24,W-1.09);
    if(n===1||D>4.59){
    part(-W+.39+run/2,y+.44,D-.68,run,.88,.66,wood,'thing');
    draw(-W+.39+run/2,y+.91,D-.68,run+.09,.078,.73,cream);
    draw(-W+.91,y+.955,D-.68,.62,.026,.44,slate);
    draw(-W+.91,y+1.11,D-.44,.046,.31,.044,slate);
    for(const a of [-1,1])draw(-W+run-.08,y+.963,D-.68+a*.144,.21,.026,.21,ink,stone,0,0,post);
    }
    if(W>5.1&&(!rear||l||W>6.32)){
     // Sleeping alcove behind a half-screen, with a seat at the foot.
     const bx=left+1.21,bz=-D+1.57;
     part(bx,y+.25,bz,1.9,.5,2.21,cream,'thing');
     draw(bx,y+.51,bz+.32,1.91,.075,1.37,accent);
     draw(bx,y+.59,bz-.74,1.34,.14,.41,0xffedd8);
     part(bx+1.07,y+.88,bz,.105,1.76,2.56,oak);
     seats.push([bx,y,bz+.84,-1,1.57]);
    }
   }else if(school){
    draw(.55,y+1.68,-D+.28,Math.min(4,w-1.5),1.44,.11,0x315044);
    for(let r=0;r<4;r++)draw(.25,y+1.95-r*.19,-D+.343,1.64-r*.21,.021,.018,cream);
    for(let x=-W+3.35;x<roomX-1.9;x+=2.12)for(const z of [-1.42,1.42]){
     if(Math.abs(x)<.96&&z>0)continue;
     table(x,z);chair(x,z+.86,1);
    }
   }else if(museum){
    if(brush&&!l)porcelainBrush(draw,block,d/4,stone,post);
    for(let j=0;j<5;j++){
     const x=-W+3.34+j*1.54;
     draw(x,y+1.64,-D+.38,1.23,2.43,.11,wood);
     draw(x,y+1.65,-D+.466,.98,2.12,.055,0xffffff,art.silk);
     part(x,y+.43,-D+1.41,1.49,.86,.75,wood,'thing');
     if(brush&&!l){
      // Hanging brush forms on the existing history cases, not replicas.
      const wallZ=-D+.57;
      draw(x,y+2.59,wallZ,1.26,.065,.083,ink);
      for(let pen=-2;pen<=2;pen++){
       const u=x+.224*pen,len=.82+.094*((j+pen+5)%4);
       const top=y+2.45,foot=top-len;
       draw(u,top+.062,wallZ,.014,.143,.014,wood);
       draw(u,top-len/2,wallZ,.056,len,.056,pen%2?oak:wood,stone,0,0,post);
       for(const v of [top-.065,foot+.04])draw(u,v,wallZ,.065,.043,.065,ink,stone,0,0,post);
       draw(u,foot-.08,wallZ,.075,.16,.075,cream,stone,0,0,post);
       for(let r=0;r<4;r++)draw(u,foot-.175-r*.031,wallZ,.066-.015*r,.034,.066-.015*r,r<2?cream:ink,stone,0,0,post);
      }
     }else for(const t of [-1,0,1]){
      draw(x+t*.32,y+1.37,-D+1.41,.041,1,.041,oak);
      draw(x+t*.32,y+1.98,-D+1.41,.082,.23,.082,ink);
     }
    }
   }else if(!tea&&!garden&&long){
    const z=-D+1.41;
    part(.46,y+.47,z,2.29,.94,.68,wood,'thing');
    draw(.46,y+.97,z,2.46,.09,.82,oak);
    draw(.14,y+1.12,z,.36,.22,.32,ink);
    if(w>=11&&d>=11){table(W-1.35,-2.8);chair(W-1.35,-1.88,1)}
   }
   if(!flat&&!garden&&!school&&W>=3.7&&long){
    // Individual shop displays set into the front window.
    const u=W-1.32,v=D-.74;
    part(u,y+.37,v,1.78,.74,.5,wood,'thing');
    draw(u,y+.77,v,1.86,.069,.55,oak);
    for(let j=-2;j<=2;j++){
     const x=u+j*.315,h=.21+.09*(j%2===0);
     if(use==='silk'){
      for(let k=0;k<4;k++){
       const shade=cloth[(j+5+k)%5];
       draw(x,y+.823+k*.091,v,.29,.086,.48,shade);
       draw(x,y+.825+k*.091,v+.243,.055,.088,.012,cream);
      }
     }else if(use==='bakery'){
      draw(x,y+.818,v,.305,.063,.41,oak);
      for(const side of [-1,1]){
       draw(x,y+.891,v+.103*side,.235,.122,.19,0xd68f45,stone,0,0,post);
       draw(x,y+.954,v+.103*side,.082,.012,.079,0x91431e,stone,0,0,post);
      }
     }else if(use==='books'){
      for(let k=0;k<4;k++)draw(x,y+.83+k*.065,v,.274,.059,.39,cloth[(k+j+5)%5]);
     }else if(use==='pottery'||museum){
      draw(x,y+.8+h*.5,v,.26,h,.26,0x739792,stone,0,0,post);
      draw(x,y+.83+h,v,.15,.15,.15,cream,stone,0,0,post);
     }else if(use==='noodles'||use==='bakery'){
      draw(x,y+.851,v,.28,.102,.28,cream,stone,0,0,post);
      draw(x,y+.93,v,.211,.083,.211,0xc88742,stone,0,0,post);
     }else{
      draw(x,y+.94,v,.214,.276,.214,0x46675c,stone,0,0,post);
      draw(x,y+1.08,v,.23,.036,.23,0xba935b,stone,0,0,post);
     }
    }
   }
   if(w>=12&&!school){
    for(let x=-W+3.63;x<-1.1;x+=3.06){
     table(x,0);chair(x,.92,1);chair(x,-.92,-1);
    }
    if(flat){
     part(W-.41,y+.44,D-1.62,.52,.88,2.21,wood,'thing');
     draw(W-.72,y+1.52,D-1.62,.082,1.11,1.91,ink);
    }
   }
   // A usable wall cupboard with sliding panels. The opening stays within
   // its footprint even when the user stands directly in front of it.
   const depth=Math.min(1.55,D*.46),cabX=W-.57,cabZ=tea?2.98:long?D-1.73:0;
   if(long&&(!flat||w<12)){
    part(cabX,y+.96,cabZ,.53,1.92,depth,wood,'thing');
    for(let t=0;t<4;t++){
     draw(cabX-.26,y+.25+t*.49,cabZ,.39,.051,depth,oak);
     for(let m=-1;m<=1;m++){
      draw(cabX-.35,y+.414+t*.49,cabZ+m*.33,.17,.26,.21,(m+t)%2?cream:accent,stone,0,0,post);
      draw(cabX-.35,y+.56+t*.49,cabZ+m*.33,.19,.038,.23,oak);
     }
    }
    const slide=moving(cabX-.49,y+1,cabZ-depth*.25,.054,1.92,depth*.5,wood);
    draw(cabX-.445,y+1,cabZ+depth*.25,.053,1.92,depth*.5,oak);
    const opened=()=>settings.has(i+'-'+l+'-door');
    const position=()=>slide(0,opened()?depth*.5:0);
    position();
    actions.push({x:cabX-.56,z:cabZ,y,label:t('huzhou.cupboard','Cupboard'),toggle(){
     const id=i+'-'+l+'-door';if(opened())settings.delete(id);else settings.add(id);position();
    },prompt:()=>opened()?t('huzhou.close','Close'):t('huzhou.open','Open')});
   }
   }
   const rearLights=small?[[-2.88,-1.08],[-2.64,1.32],[2.87,0]].map(([x,z])=>
    moving(x,2.971,z,.35,.074,.35,0xffe9c7,light,post)):paired?(court?[-8.57,-5.7,-2.84,0,2.57,5.68,8.57]:wide?[-5.72,-2.84,0,2.84,5.68]:[-.25,2.57]).map(x=>moving(x,y+2.95,-3.79,.37,.066,.37,0xffe9c7,light,post)):null;
   // The rocker beside the entrance operates this floor only.
   if(!garden){
    const px=1.18,pz=D-.316;
    draw(px,y+1.23,pz,.156,.23,.049,cream);
    draw(px,y+1.23,pz-.04,.09,.136,.054,slate);
    const lamp=moving(0,y+2.63,0,.48,.24,.48,0xffcd81,light,post);
    const id=i+'-'+l+'-lamp',off=()=>settings.has(id);
    const set=()=>{
     lamp(0,0,off()?0x493424:0xffcd81);
     rearLights?.forEach(f=>f(0,0,off()?0x493424:0xffe9c7));
    };
    set();
    actions.push({x:px,z:pz-.24,y,label:t('huzhou.light','Light'),toggle(){
     if(off())settings.delete(id);else settings.add(id);set();
    },prompt:()=>off()?t('huzhou.on','Turn on'):t('huzhou.off','Turn off')});
   }
   if(!garden)for(const a of [-1,1]){
    draw(a*(W-.25),y+.1,0,.065,.19,d-.5,wood);
    draw(a*(W-.25),y+2.86,0,.08,.12,d-.5,frame);
    if(d>7)for(let j=-1;j<=1;j++){
     const z=j*1.4;
     draw(a*(W-.27),y+1.73,z,.07,1.79,.92,ink);
     draw(a*(W-.312),y+1.73,z,.036,1.67,.82,0xffffff,art.silk,0,0,scroll);
    }
   }
   if(!paired&&!garden&&flat&&(W<=5.1||rear&&!l&&W<=6.32)&&long){
    const bx=rear&&!l?W-1.11:Math.min(W-1.19,1.52);
    part(bx,y+.23,-D+2.02,1.55,.46,1.89,cream,'thing');
    draw(bx,y+.475,-D+2.36,1.59,.074,1.21,accent);
    draw(bx,y+.535,-D+1.36,1.1,.16,.38,cream);
    seats.push([bx,y,-D+2.79,-1,1.43]);
   }
   if(!garden&&shop&&!flat&&long){
    for(let r=0;r<7;r++)draw(0,y+2.93,(r-3)*d/8,w-.43,.13,.105,wood);
    if(!tea)for(let r=0;r<8;r++)draw(.46+(r-3.5)*.25,y+.507,-D+1.77,.195,.68,.055,oak);
    if(type==='books'&&D>=5.1)shelf(-W+1.85,-D+.49,2.59);
   }
   // Mount the light under the slab so the landing and doorway stay clear.
   draw(0,y+2.87,0,.04,.35,.04,ink);
   if(garden)draw(0,y+2.63,0,.48,.24,.48,traditional?0xffac61:0xffebbe,light,0,0,post);
   const id=String(l+1),features=[];
   if(small){
    const bath=t('floor.wc','Restroom');
    const rooms=[
     {id:'main',kind:'room',name:'起居室',x:-1.47,z:-D,w:2.94,d},
     {id:'wash',kind:'room',name:bath,x:-W,z:-D,w:W-1.47,d:D-.021},
     {id:'cook',kind:'room',name:'厨房',x:-W,z:-.021,w:W-1.47,d:D+.021},
     {id:'sleep',kind:'room',name:'卧室',x:1.47,z:-D,w:W-1.47,d}];
    features.push({id:'wash',kind:'restroom',name:bath,x:-2.87,z:-1.28,to:[]});
    const doors=[[0,cottageSill,2.24,0],[-1.47,1.145,0,2.223],[-3.35,-.021,1.1,0],[1.47,.173,0,1.1]];
    plans.push({building:'qiusong-lane-409',id,floorLabel:q.name+' · '+id,revision:2,y,
     rooms,doors,features,links:[],glazingLines:glassLines[l],trainingEligible:false,
     metadata:{confidence:'inferred',source:'Qiusong lots 409'},
     furniture:bounds.slice(first).filter(p=>p[6]==='thing').map(p=>p.slice(0,4))});
   }else if(wide){
    // Back bays divide at the existing window mullions. Upper stair landings
    // return through the west passage. No overhead lip across the flight.
    const split=-2.43,edge=court?(l?30/7:25/6):(l?4.26:4.175);
    const middle=court?(l?10/7:1.34):(l?1.42:1.34);
    const outer=court?(l?50/7:85/12):edge;
    const back=-D+.26,ceiling=top?step-.13:step-.184;
    const wc=t('floor.wc','Restroom');
    const rooms=[{id:'main',kind:'room',name:l?'起居室与厨房':'餐厅与厨房',x:-W,z:split,w,d:D-split}];
    const xs=court?[-W,-outer,-edge,-middle,middle,edge,outer,W]:[-W,-edge,-middle,middle,edge,W];
    const labels=['楼梯厅',l?'西卧室':'洗衣间',l?'书房':'后厅',wc,l?'东卧室':'储藏室'];
    if(court){
     labels.splice(1,0,l?'家务间':'工具间');
     labels.push(l?'衣帽间':'备品间');
    }
    for(let k=0;k<labels.length;k++)rooms.push({id:'bay-'+k,kind:'room',name:labels[k],
     x:xs[k],z:-D,w:xs[k+1]-xs[k],d:D+split});
    const doors=[[stairX,split,1.68,0],[-outer,-3.18,0,1.32]];
    for(const x of (court?[-edge,-middle,middle,edge,outer]:[-middle,middle,edge]))
     part(x,y+ceiling/2,(split+back)/2,.1,ceiling,split-back,cream);
    part(-outer,y+ceiling/2,(back-3.84)/2,.1,ceiling,-3.84-back,cream);
    part(-outer,y+1.52,-2.475,.1,3.04,.09,cream);
    part(-outer,y+(ceiling+2.3)/2,-3.18,.1,ceiling-2.3,1.32,wood);
    let from=court?-8.02:-5.12;
    const portals=[[-2.84,1.32,false],[0,1.44,false],[2.19,1.1,true],[5,1.1,true]];
    if(court){
     portals.unshift([-5.7,1.36,false]);
     portals.push([7.86,1.1,true]);
     // Workbench and shallow linen storage face the two open bays.
     part(-5.65,y+.432,-4.814,2.18,.864,.646,wood,'thing');
     draw(-5.65,y+.899,-4.814,2.23,.07,.68,cream);
     for(let k=0;k<4;k++){
      draw(-6.46+k*.54,y+.49,-4.475,.486,.585,.03,oak);
      draw(-6.46+k*.54,y+.626,-4.44,.13,.024,.04,ink);
     }
     draw(-5.57,y+.958,-4.73,.725,.045,.36,cloth[l%5]);
     draw(-5.58,y+1.012,-4.73,.7,.059,.345,cream);
     part(8.39,y+.361,-4.783,2.04,.722,.68,wood,'thing');
     draw(8.39,y+.755,-4.783,2.08,.067,.71,oak);
     for(let j=0;j<3;j++){
      draw(7.71+j*.68,y+.373,-4.419,.62,.566,.042,0x61412e);
      draw(7.71+j*.68,y+.443,-4.387,.061,.049,.034,0xba9753);
     }
     draw(8.49,y+.852,-4.764,.984,.12,.394,cloth[(l+1)%5]);
     for(const x of [-5.7,8.42])draw(x,y+.014,-3.69,1.88,.025,1.34,cloth[(l+2)%5]);
    }
    for(const [x,width,slide] of portals){
     const left=x-width/2;
     part((left+from)/2,y+ceiling/2,split,left-from,ceiling,.11,cream);
     draw((left+from)/2,y+.155,split+.066,left-from,.31,.032,wood);
     part(x,y+(ceiling+2.3)/2,split,width,ceiling-2.3,.11,wood);
     for(const k of [-1,1])draw(x+k*(width/2+.03),y+1.15,split,.06,2.3,.14,ink);
     doors.push([x,split,width,0]);
     from=x+width/2;
     if(!slide)continue;
     const z=split-.115;
     track={id:'hz-'+i+'-'+id+'-'+x,center:x,level:y,z,face:1,batches:[],slide:0};
     const move=[moving(x,y+1.136,z,1.12,2.27,.064,wood)];
     for(const k of [-1,1]){
      for(let j=0;j<3;j++)move.push(moving(x,y+.42+j*.712,z+k*.038,.96,.62,.015,j===1?oak:0x865537));
      move.push(moving(x-.428,y+1.075,z+k*.061,.041,.22,.037,0xba9059));
     }
     track.parts=[{sign:1,move}];insideDoors.push(track);track=null;
    }
    part((from+W-.24)/2,y+ceiling/2,split,W-.24-from,ceiling,.11,cream);
    // Rear bays. Keep clear of door pockets and the stair return.
    if(l){
     for(const x of [-2.84,5.55]){
      part(x,y+.24,-4.55,2.03,.48,1.14,wood,'thing');
      draw(x,y+.523,-4.55,2.04,.089,1.15,cream);
      draw(x-.27,y+.604,-4.55,1.5,.083,1.16,cloth[(l+1)%5]);
      draw(x+.74,y+.635,-4.55,.39,.145,.83,0xf3ebdc);
     }
     part(0,y+.72,-4.69,1.94,.094,.72,wood,'thing');
     for(const k of [-1,1])draw(k*.85,y+.34,-4.69,.08,.68,.64,ink);
     draw(.21,y+.78,-4.69,.59,.024,.38,cream);
     draw(.52,y+.805,-4.64,.021,.019,.31,slate);
     chair(0,-3.74,1);
    }else{
     part(-2.84,y+.44,-4.77,2.15,.88,.72,wood,'thing');
     draw(-2.84,y+.899,-4.77,2.18,.061,.76,cream);
     draw(-3.22,y+.937,-4.77,.79,.02,.53,slate);
     draw(-3.22,y+1.101,-5,.043,.32,.043,ink);
     draw(-3.22,y+1.24,-4.88,.043,.044,.27,ink);
     draw(-2.24,y+.47,-4.389,.64,.78,.045,0xd6d2c6);
     draw(-2.24,y+.44,-4.343,.41,.042,.41,slate,stone,Math.PI/2,0,post);
     part(5.56,y+.39,-4.83,2.02,.78,.58,wood,'thing');
     for(let j=0;j<4;j++){
      draw(4.86+j*.46,y+.93,-4.83,.42,.3,.39,cloth[j]);
      draw(4.86+j*.46,y+1.1,-4.83,.44,.045,.41,oak);
     }
    }
    for(let j=0;j<5;j++)for(let k=0;k<6;k++)
     draw(1.735+j*.54,y+.008,-2.69-k*.45,.533,.016,.442,(j+k)%2?0xbbc6bf:0xcccfc6);
    part(3.77,y+.42,-3.72,.54,.84,.86,0x778c85,'thing');
    draw(3.74,y+.88,-3.72,.62,.087,.89,cream);
    draw(3.72,y+.935,-3.72,.42,.03,.59,slate,stone,0,0,post);
    draw(3.97,y+1.076,-3.72,.035,.31,.035,ink);
    draw(3.87,y+1.22,-3.72,.23,.035,.035,ink);
    draw(court?edge-.068:4.113,y+1.617,-3.72,.034,.74,.79,0xa2b5bb);
    part(2.24,y+.417,-4.99,.49,.834,.24,cream,'thing');
    draw(2.24,y+.217,-4.56,.466,.435,.68,cream,stone,0,0,post);
    draw(2.24,y+.443,-4.56,.324,.025,.48,0x989e99,stone,0,0,post);
    block(2.24,-4.56,.466,.68,y,y+.46,'thing');
    features.push({id:'bath-'+id,kind:'restroom',name:wc,x:2.73,z:-3.91,to:[]});
    const entryZ=court?courtSill:longSill;
    if(!l)doors.unshift([0,entryZ,2.24,0],[0,-entryZ,2.24,0]);
    plans.push({building:'qiusong-lane-'+i,id,floorLabel:q.name+' · '+id,revision:2,y,
     rooms,doors,features,links:[],glazingLines:glassLines[l],trainingEligible:false,
     metadata:{confidence:'inferred',source:'Qiusong lots '+i+', Jianshe Road'},
     furniture:bounds.slice(first).filter(p=>p[6]==='thing'&&p[4]>=y-.001&&p[5]>y+.08).map(p=>p.slice(0,4))});
   }else if(paired){
    // Rear work / sleep room includes the stair landing. Open passage
    // at center, separate sliding bathroom door inside the partition.
    const split=-2.43,end=step-.19;
    for(const [a,b] of [[-1.95,-.7],[.7,1.48],[2.58,W-.24]]){
     part((a+b)/2,y+end/2,split,b-a,end,.11,cream);
     draw((a+b)/2,y+.22,split+.066,b-a,.42,.038,wood);
    }
    for(const [x,width] of [[0,1.4],[2.03,1.1]]){
     part(x,y+(end+2.28)/2,split,width,end-2.28,.11,wood);
     for(const k of [-1,1])draw(x+k*(width/2+.027),y+1.14,split,.055,2.28,.167,ink);
    }
    const back=homeWest?-D+.15:-5.59;
    part(1.31,y+end/2,(back+split)/2,.105,end,split-back,cream);
    track={id:'hz-'+i+'-bath-'+id,center:2.03,level:y,z:-2.545,face:1,batches:[],slide:0};
    const moves=[moving(2.03,y+1.135,-2.545,1.12,2.27,.065,wood)];
    for(const k of [-1,1]){
     moves.push(moving(2.03,y+1.19,-2.545+k*.038,.94,1.93,.017,0x795038));
     moves.push(moving(1.61,y+1.06,-2.545+k*.063,.035,.23,.04,0xd5ac65));
    }
    track.parts=[{sign:1,move:moves}];
    insideDoors.push(track);track=null;
    const bath=t('floor.wc','Restroom');
    features.push({id:'bath-'+id,kind:'restroom',name:bath,x:2.55,z:-4,to:[]});
    // Glazed ceramic basin, tap, mirror, cistern and bowl.
    for(let j=0;j<5;j++)for(let k=0;k<(homeWest?5:6);k++)
     draw(1.595+j*.46,y+.009,-2.71-k*(homeWest ? .455 : .49),.454,.017,homeWest ? .448 : .484,(j+k)%2?0xbbc8c4:0xcdd3cc);
    part(3.37,y+.427,-3.66,.56,.854,.87,0x789088,'thing');
    draw(3.36,y+.88,-3.66,.61,.078,.87,0xf3eee4);
    draw(3.33,y+.924,-3.66,.34,.015,.58,0x94acb1,stone,0,0,post);
    draw(3.55,y+1.016,-3.66,.04,.23,.04,slate);
    draw(3.47,y+1.12,-3.66,.19,.04,.04,slate);
    draw(3.658,y+1.57,-3.66,.042,.76,.74,0x98b2b5);
    const cistern=homeWest?-4.58:-5.16,bowl=homeWest?-4.24:-4.82;
    part(1.99,y+.395,cistern,.49,.79,.205,0xf0efe3,'thing');
    draw(1.99,y+.224,bowl,.46,.43,.64,0xeeeae2,stone,0,0,post);
    draw(1.99,y+.45,bowl,.33,.023,.47,0x929da0,stone,0,0,post);
    block(1.99,bowl,.46,.64,y,y+.46,'thing');
    if(homeWest){
     // Leave the stacked flight and its entire rear landing clear.
     // Service wall ends at the open return to the stairs.
     part(-1.31,y+end/2,-4.24,.105,end,1.23,cream);
     part(-1.31,y+2.68,-3.027,.105,.74,1.195,wood);
     for(let j=0;j<8;j++){
      // Retain the right seam at -1.3785, clear the slab cut at -1.97.
      const x=j===0?-1.6725:-1.725+j*.7;
      draw(x,y+.005,1.16,j===0 ? .588 : .693,.01,7.165,l?0xb8855a:0xb1a28b);
     }
     for(let j=0;j<4;j++)draw(-2.82,y+.005,2.72+j*.58,1.66,.01,.574,0x948573);
     if(l){
      part(-.04,y+.235,-4.18,2.08,.47,1.07,wood,'thing');
      draw(-.04,y+.51,-4.18,2.08,.091,1.07,cream);
      draw(-.36,y+.591,-4.18,1.43,.075,1.075,l===1?0x587477:0x975a40);
      draw(.71,y+.616,-4.18,.39,.14,.77,0xf3ebd8);
      seats.push([-.04,y,-3.70,-1,1.42]);
      // Small writing surface against the side wall, away from the landing.
      part(-3.38,y+.73,-4.08,.51,.08,1.08,wood,'thing');
      for(const k of [-1,1])draw(-3.38,y+.344,-4.08+k*.46,.29,.69,.06,ink);
      draw(-3.37,y+.78,-4.08,.32,.021,.51,cream);
      draw(-3.42,y+.8,-4.15,.023,.022,.28,ink);
     }else{
      // Rear service lobby. Storage runs down the left outside wall,
      // leaving the central lane sill and lower staircase free.
      part(-3.41,y+.44,-3.99,.51,.88,1.32,wood,'thing');
      draw(-3.41,y+.91,-3.99,.55,.062,1.36,0xb6b1a4);
      draw(-3.41,y+.955,-3.99,.34,.032,.73,slate);
      draw(-3.57,y+1.08,-4.11,.046,.27,.046,slate);
      draw(-3.49,y+1.2,-4.11,.19,.04,.046,slate);
      for(let j=0;j<3;j++)draw(-3.52,y+1.42+j*.28,-4,.34,.055,1.27,oak);
     }
    }else if(l){
     part(-.16,y+.25,-4.51,2.06,.5,1.31,wood,'thing');
     draw(-.16,y+.53,-4.51,2.06,.12,1.31,cream);
     draw(-.53,y+.623,-4.51,1.32,.079,1.32,0x547570);
     draw(.62,y+.65,-4.51,.38,.118,.85,0xf1e7cf);
     seats.push([-.16,y,-3.91,-1,1.45]);
    }else{
     part(-.12,y+.43,-4.92,2.42,.86,.72,wood,'thing');
     draw(-.12,y+.898,-4.92,2.47,.072,.77,0x81776b);
     draw(-.78,y+.942,-4.92,.72,.024,.52,0x465453);
     draw(-.78,y+1.077,-5.14,.04,.29,.04,slate);
     draw(-.78,y+1.21,-5.04,.04,.036,.24,slate);
     for(let j=0;j<4;j++){
      const x=.01+j*.26;
      draw(x,y+1.08,-4.92,.209,.3,.209,j%2?0x5b7972:0x915733,stone,0,0,post);
      draw(x,y+1.246,-4.92,.22,.041,.22,oak,stone,0,0,post);
     }
    }
    const rooms=[
     {id:'main',kind:'room',name:homeWest?(l?'起居室':'餐厅与厨房'):l?'起居室':display.tea,x:-W,z:split,w,d:D-split},
     {id:'rear',kind:'room',name:l?'卧室':homeWest?'后厅':'备茶间',x:homeWest?-1.31:-W,z:-D,w:homeWest?2.62:W+1.31,d:D+split},
     {id:'wc',kind:'room',name:bath,x:1.31,z:-D,w:W-1.31,d:D+split}];
    const doors=[[0,split,1.4,0],[2.03,split,1.1,0],[stairX,split,1.68,0]];
    if(homeWest){
     rooms.push({id:'landing',kind:'room',name:l?'楼梯厅':'洗涤间',x:-W,z:-D,w:W-1.31,d:D+split});
     doors.push([-1.31,-3.027,0,1.195]);
     if(!l)doors.unshift([0,houseSill,2.24,0],[0,-houseSill,2.24,0]);
    }else if(!l)doors.unshift([0,westSill,2.24,0]);
    plans.push({building:'qiusong-lane-'+i,id,floorLabel:q.name+' · '+id,revision:2,y,
     rooms,doors,features,links:[],glazingLines:glassLines[l],trainingEligible:false,
     metadata:{confidence:'inferred',source:'Qiusong lots '+i+', street context https://www.sohu.com/a/984158625_121106832'},
     furniture:bounds.slice(first).filter(p=>p[6]==='thing'&&p[4]>=y-.001&&p[5]>y+.08).map(p=>p.slice(0,4))});
   }
   if(!l)features.push({id:'street',kind:'exit',name:t('floor.exit','Exit'),x:0,z:small?cottageSill:court?courtSill:wide?longSill:homeWest?houseSill:tea?westSill:brush?sill:q===blocks[14]?leaves[0].z:D,publicEntry:true,outdoors:true,to:[]});
   if(!l&&rear)features.push({id:'lane',kind:'exit',name:t('floor.exit','Exit'),x:0,z:court?-courtSill:wide?-longSill:homeWest?-houseSill:-D,publicEntry:true,outdoors:true,to:[]});
   if(!top)features.push({kind:'stairs',id:'up',name:t('floor.stairs','Stairs'),x:stairX,z:2.64,to:[String(l+2)]});
   if(l)features.push({kind:'stairs',id:'down',name:t('floor.stairs','Stairs'),x:stairX,z:-2.64,to:[String(l)]});
   if(!paired)plans.push({building:'qiusong-lane-'+i,id,floorLabel:q.name+' · '+id,revision:brush?3:1,
    ...(brush?{glazingLines:glassLines[l],source:'https://www.ezhejiang.gov.cn/2021-11/02/c_676550.htm'}:{}),y,partial:true,estimated:true,trainingEligible:false,
    rooms:[{id:'main',kind:'room',name:brush?(l?'书画作品':'湖笔发展史'):display[use],x:-W,z:-D,w,d}],doors:l?[]:leaves.map(leaf=>[0,leaf.z,2.24,0]),features,links:[],
    furniture:bounds.slice(first).filter(p=>p[6]==='thing'&&p[5]>y+.08&&(!brush||p[4]>=y-.001)).map(p=>p.slice(0,4))});
  }
  if(paired)leaves.push(...insideDoors);
  return {q,bounds,seats,leaves,plans,actions};
 }
 function mount(store,origin,cx,cz,floor,batch){
  ref=[origin.x+cx,origin.y+floor,origin.z+cz];
  bind=({q,bounds,seats,leaves})=>{
   const angle=yaw+q.a;
   for(const [x,z,w,d,lo,hi,kind] of bounds){
    const [u,v]=world(...q.at(x,z)),Y=ref[1]+q.y;
    store.add(box(ref[0]+u,ref[2]+v,w/2,d/2,angle,Y+lo,Y+hi,kind==='tread'?'thing':kind,
      kind==='tread'?{stair:true,noGrip:true}:{noGrip:true}));
   }
   if(q===hub){
    const Y=ref[1]+q.y;
    const point=(x,v)=>world(...q.at(x,q.D+v));
    const [dx,dz]=point(leader.x,leader.v);
    // One collector-bearing wall. The native climb survey follows this
    // same solid and can release at the fork without a second collider.
    store.add(round(ref[0]+dx,ref[2]+dz,leader.r,Y-drop(leader.x,leader.v)-.045,Y+leader.top,'wall',
     {tree:'Conifer',form:'tree',base:Y-drop(leader.x,leader.v)}));
    // Foliage supports descending feet only. No extra discovery labels.
    const [hx,hz]=point(-5.04,2.64);
    store.add(box(ref[0]+hx,ref[2]+hz,2.31,.63,angle,Y-.36,Y+.64,'plant',{low:true}));
    for(let j=0;j<5;j++){
     const [u,v]=point(5.68+j*.73,1.91+.14*Math.sin(j));
     store.add(round(ref[0]+u,ref[2]+v,.55,Y-.28,Y+2.17-.06*j,'plant',{low:true}));
    }
   }
   if(q===west||q===house||q===longHouse||q===courtHome||q===cottage)for(const door of leaves){
    // A fresh origin or store must validate even a previously open pair.
    door.store=store;door.ready=false;
    for(const [mesh] of door.batches)mesh.count=0;
    for(const p of door.parts)p.collider=null;
    westMotion(door,0,q);
   }
   else for(const door of leaves)for(const part of door.parts){
    const [u,v]=world(...q.at(part.sign*(.55+door.slide),door.z));
    const Y=ref[1]+q.y;
    const next=box(ref[0]+u,ref[2]+v,.545,.05,angle,Y,Y+2.42,'smooth',{noGrip:true,sweepRadius:2.2});
    if(part.collider)Object.assign(part.collider,next);
    else part.collider=next;
    store.add(part.collider);
   }
   for(const [x,y,z,side,width,access] of seats){
    const [u,v]=world(...q.at(x,z));
    const pose=new T.Matrix4().makeRotationY(angle+(side>0?Math.PI:0))
     .scale(new T.Vector3(width/2.78,.48/.52,.18)).setPosition(cx+u,floor+q.y+y,cz+v);
    addBench(batch,pose,origin,access||{inside:true});
   }
  };
  for(const h of built.values())bind(h);
 }
 // West lot only. Use the actual body, independent of the streaming camera.
 function westMotion(d,dt,lot){
  const pos=G.player?.pos;
  if(!ref||!d.store||!pos||!Number.isFinite(pos.x+pos.y+pos.z))return;
  const [cx,cz]=world(lot.x,lot.z),a=yaw+lot.a;
  const dx=pos.x-ref[0]-cx,dz=pos.z-ref[2]-cz;
  const localU=dx*Math.cos(a)-dz*Math.sin(a),localV=dx*Math.sin(a)+dz*Math.cos(a);
  const x=d.cross?localV:localU,z=(d.cross?localU:localV)-d.z;
  const Y=ref[1]+lot.y+(d.level??0),bath=d.center!=null;
  const half=bath ? .56 : .548,thick=bath ? .084 : .16;
  const height=bath?2.27:2.42,travel=bath?1.1:1.18;
  const onLevel=pos.y<Y+height+.04&&pos.y+Math.max(2,G.player.shape?.h||0)>Y-.04;
  const pad=onLevel?Math.max(.4,G.player.shape?.r||0)+.015:0;
  const center=(p,f)=>(bath?d.center:p.sign*.55)+p.sign*f;
  function free(from,to){
   if(!pad)return true;
   for(const p of d.parts){
    const lo=center(p,from),hi=center(p,to);
    const along=Math.max(0,Math.min(lo,hi)-half-x,x-Math.max(lo,hi)-half);
    if(Math.hypot(along,Math.max(0,Math.abs(z)-thick))>=pad)continue;
    // Contact may separate, never tunnel over a body or drag it sideways.
    if(hi>lo&&x<=lo-half||hi<lo&&x>=lo+half)continue;
    return false;
   }
   return true;
  }
  function pose(f){
   d.slide=f;
   for(const p of d.parts){
    const [u,v]=world(...(d.cross?lot.at(d.z,center(p,f)):lot.at(center(p,f),d.z)));
    for(const move of p.move)move(d.cross?0:p.sign*f,d.cross?p.sign*f:0);
    if(!p.collider)p.collider=d.store.add(box(ref[0]+u,ref[2]+v,d.cross ? .05 : half,d.cross ? half : .05,a,Y,Y+height,'smooth',
      {noGrip:true,sweepRadius:2.2}));
    else {p.collider.x=ref[0]+u;p.collider.z=ref[2]+v}
   }
  }
  if(!d.ready){
   let f=d.slide;
   if(!free(f,f)){
    if(d.wasMounted)return;
    f=travel;
    if(!free(f,f))return;
   }
   pose(f);
   d.ready=d.wasMounted=true;
   for(const [mesh,count] of d.batches)mesh.count=count;
   return;
  }
  const margin=d.held ? .38 : 0;
  d.held=onLevel&&Math.abs(x-(d.center??0))<(bath?1.03:3.1)+margin&&
    Math.abs(z)<(bath?1.52:4.6)+margin;
  const end=d.held?travel:0;
  if(!(dt>0)||end===d.slide||!free(d.slide,end))return;
  const next=T.MathUtils.damp(d.slide,end,17,Math.min(.08,dt));
  pose(Math.abs(next-end)<.00001?end:next);
 }
 function tick(x,z,dt){
  // Stream whole street cells together. Never substitute opaque shells.
  if(Math.hypot(x-lastSortX,z-lastSortZ)>9){
   lastSortX=x;lastSortZ=z;
   for(const row of cells.values()){
    row.range=Math.min(...row.map(q=>Math.hypot(q.x-x,q.z-z)-q.r));
    if(row.meshes)for(const mesh of row.meshes){
     mesh.visible=row.range<155;
     mesh.castShadow=mesh.material===stone&&row.range<54;
    }
   }
   queue.sort((a,b)=>b.range-a.range);
  }
  const until=performance.now()+3;
  while(queue.length&&queue.at(-1).range<181&&(queue.at(-1).range<46||performance.now()<until)){
   const cell=queue.pop();makeCell(cell);
   for(const mesh of cell.meshes)mesh.visible=cell.range<155;
  }
  const hall=built.get(hub);
  if(hall&&ref){
   const u=(x-hub.x)*hub.c-(z-hub.z)*hub.s;
   const v=(x-hub.x)*hub.s+(z-hub.z)*hub.c;
   for(const [,,,side,,access] of hall.seats){
    if(access)access.inside=Math.abs(u)<hub.W&&Math.abs(v)<hub.D&&v*side>0;
   }
  }
  for(const lot of [longHouse,courtHome]){
  const residence=built.get(lot);
  if(residence&&ref){
   const u=x-lot.x,v=z-lot.z;
   for(const [,floor,seatZ,side,,access] of residence.seats){
    if(!access)continue;
    const level=Math.abs(G.player.pos.y-ref[1]-lot.y-floor)<.56;
    access.inside=level&&(seatZ< -2.43?
      Math.abs(u)<1.37&&v< -2.485&&v> -4.27:
      Math.abs(u)<lot.W-.24&&v> -2.375&&v<5.24&&(v-.16)*side>.365);
   }
  }
  }
  const single=built.get(cottage);
  if(single&&ref){
   const u=(x-cottage.x)*cottage.c-(z-cottage.z)*cottage.s;
   const v=(x-cottage.x)*cottage.s+(z-cottage.z)*cottage.c;
   for(const [,,,,,access] of single.seats)if(access)
    access.inside=Math.abs(u)<1.405&&v> -1.373&&v<2.25&&Math.abs(G.player.pos.y-ref[1]-cottage.y)<.55;
  }
  residents(x,z,ref);
  interact.enabled=false;
  pool.intensity=0;
  for(const cell of active)if(cell.range<32)for(const lot of cell){
   const {q,leaves,actions}=built.get(lot);
   if(Math.abs(x-q.x)>q.r+10||Math.abs(z-q.z)>q.r+10)continue;
   if(ref&&q.inside(x,z)){
    const l=Math.floor((G.player.pos.y-ref[1]-q.y+.15)/step);
    if(l>=0&&l<q.n&&!settings.has(q.i+'-'+l+'-lamp')){
     pool.position.set(q.x,q.y+l*step+2.43,q.z);
     pool.intensity=4.5;
    }
    let best=1.45;
    for(const a of actions){
     const [xx,zz]=q.at(a.x,a.z),distance=Math.hypot(x-xx,z-zz);
     const h=ref[1]+q.y+a.y;
     if(distance>=best||Math.abs(G.player.pos.y-h)>.54)continue;
     const [dx,dz]=world(xx,zz);
     best=distance;
     if(!G.interactables.includes(interact))G.interactables.push(interact);
     Object.assign(interact,{enabled:true,action:a,x:ref[0]+dx,z:ref[2]+dz,y:h,prompt:a.prompt(),label:a.label});
    }
   }
   if(q===west||q===house||q===longHouse||q===courtHome||q===cottage){for(const door of leaves)westMotion(door,dt,q);continue}
   if(!leaves.length)continue;
   const u=(x-q.x)*q.c-(z-q.z)*q.s,v=(x-q.x)*q.s+(z-q.z)*q.c;
   for(const door of leaves){
    const side=door.face*(v-door.z),ax=Math.abs(u);
    const margin=q===hub&&door.held ? .38 : 0;
    // Walking over the foyer upstairs must not actuate the street leaves.
    const atEntry=q!==hub||!ref||Math.abs(G.player.pos.y-ref[1]-q.y)<step*.65;
    const open=atEntry&&ax<3.1+margin&&Math.abs(side)<4.6+margin;
    if(q===hub)door.held=open;
    const next=T.MathUtils.damp(door.slide,open?1.18:0,17,dt);
    if(Math.abs(next-door.slide)>.00001){
     door.slide=next;
     for(const p of door.parts){
      for(const move of p.move)move(p.sign*next,0);
      if(p.collider){
       const [dx,dz]=world(...q.at(p.sign*(.55+next),door.z));
       p.collider.x=ref[0]+dx;p.collider.z=ref[2]+dz;
      }
     }
    }
   }
  }
 }
 function mapAt(x,z,y){
  for(const {q,plans} of built.values()){
   if(!q.inside(x,z)||y<q.y-.6||y>q.y+q.n*step-.14)continue;
   const l=Math.max(0,Math.min(q.n-1,Math.floor((y-q.y+.16)/step)));
   if(q===west||q===house||q===longHouse||q===courtHome||q===cottage){
    const u=(x-q.x)*q.c-(z-q.z)*q.s,v=(x-q.x)*q.s+(z-q.z)*q.c;
    const room=plans[l].rooms.find(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d);
    return {name:q.name,plans,id:plans[l].id,room:(room||plans[l].rooms[0]).name,
      x:u,z:v,planAngle:-yaw-q.a,obstacles:[]};
   }
   return {name:q.name,plans,id:plans[l].id,room:plans[l].rooms[0].name,x:(x-q.x)*q.c-(z-q.z)*q.s,
    z:(x-q.x)*q.s+(z-q.z)*q.c,planAngle:-yaw-q.a,obstacles:[]};
  }
 }
 return {mount,tick,mapAt};
}
