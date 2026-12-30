// Qiusong Hall, 127 Jianshe Road, Huzhou. Site study, 2026-12-28.
// https://www.sohu.com/a/984158625_121106832 (2026-02-05, gate, street and galleries)
// Street bearing from OpenStreetMap contributors via OpenFreeMap 14/13658/6714.
// Approximate block opposite No. 134. No surveyed parcel, stair or room plan.
// Bay rhythm, art display, tea settings, adjoining street frontage inferred.
// Local +Z points out through the gate. All dimensions in metres.
import * as T from 'three';
import {finishes} from './qiusongFabric.js';
import {trees} from './qiusongLots.js';
import {neighborhood,outlines,insideLot,pathAt,intersects,houseGates,longGates,courtGates,courtSlope,returnCourt,returnPaving,westGate,brushGate,brushApron} from './qiusongQuarter.js';
import {addBench} from '../../benches.js';
import {entryMark} from '../../../../maps/submaps/entryMark.js';
import {box,round} from '../../../../mechanics/climb/solids.js';
import {t} from '../../../../i18n.js';

const yaw=-Math.atan2(53,56),c=Math.cos(yaw),s=Math.sin(yaw);
const local=(x,z)=>[x*c-z*s,x*s+z*c];
const world=(x,z)=>[x*c+z*s,z*c-x*s];
const grade=(x,z)=>Math.min(5.25,.014*Math.max(0,Math.hypot(x,z)-70));
// OSM via OpenFreeMap. Three bends along Yishang Street. Stone reference
// https://travelnews.qunar.com/ugc/huzhou-yishangstreet-halfday-walk
// Named road centre lines from OpenStreetMap via OpenFreeMap.
// Sidewalk widths and resting places are design estimates.
const gardenRoads=[[[-179.4,54.6],[-150.6,117.8],[-133.5,185],[-167.4,345.2],[-206,403.6],[-213.5,441.9],[-206.7,486.3],[-186.8,517.7],[-216.5,558.6],[-364.5,707.5],[-384.2,726.2]],[[131.9,24.4],[131.9,52.6],[123.8,86.5],[113,109.5],[82.4,168.9],[52.3,251.9],[27.3,318.7],[-39.7,495.4],[-66.7,516.1],[-116.7,541.6],[-186.8,517.7]],[[-39.7,495.4],[156,600.3],[247.7,658.2]]];
const rests=[[-187.8,389.25,-2.15484],[-203.59,458.59,-1.41882],[-197.37,544.63,-2.19887],[-238.13,590.68,-2.35316],[-287.48,640.32,-2.35316],[-329.78,682.88,-2.35316],[6.44,394.21,-1.93322],[-14.83,450.31,-1.93322],[-49.56,512.12,-2.48751],[-103.85,526.89,-2.66998],[23.67,521.12,-0.49205],[76.55,549.46,-0.49205],[138.25,582.53,-0.49205],[192.01,614.44,-0.56319]];
const verges=[];
for(const line of gardenRoads)for(let i=1;i<line.length;i++){
 const [x,z]=line[i-1],[a,b]=line[i],len=Math.hypot(a-x,b-z);
 if(Math.max(b,z)<355)continue;
 verges.push({x,z,len,c:(a-x)/len,s:(b-z)/len});
}
function onWalk(x,z){
 if(z<352)return false;
 return verges.some(q=>{
  const along=(x-q.x)*q.c+(z-q.z)*q.s,off=(z-q.z)*q.c-(x-q.x)*q.s;
  return along>-.5&&along<q.len+.5&&Math.abs(Math.abs(off)-6.3)<1.9;
 });
}
const route=[[-840.9,202.4],[-828.2,172.6],[-818.3,140.6],[-817.9,125.3],[-769.6,165.8],[-722.1,168.1],[-681.2,182.2],[-604.0,135.0],[-511.0,121.0],[-430.0,103.0],[-366.8,90.4],[-333.8,105.7],[-294.8,113.3],[-272.2,106.6],[-206.2,79.3],[-179.4,54.6],[-164.0,44.5],[-99.0,28.0],[-23.0,18.0],[16.0,18.0],[132.0,24.0],[230.0,27.0],[324.0,38.0],[346.0,41.0],[377.0,50.0],[611.0,135.0],[691.0,159.0],[942.0,251.0]];
// Keep the native arched footbridge and Jianshe Road bridge clear.
const spans=[[-537,124.9,-496,117.7,8]].map(([a,b,c,d,width])=>({
 x:(a+c)/2,z:(b+d)/2,length:Math.hypot(c-a,d-b),width,theta:Math.atan2(b-d,c-a)
}));
function crossing(x,z){
 return spans.some(q=>{
  const u=x-q.x,v=z-q.z,c=Math.cos(q.theta),s=Math.sin(q.theta);
  return Math.abs(u*c-v*s)<=q.length/2&&Math.abs(u*s+v*c)<=q.width/2;
 });
}
const footprint=[[-8,-8],[8,-8],[8,10],[-8,10]].map(p=>world(...p));
// Share the physical hinge line with both floor views and the street cache.
const sillZ=10.12,halfGate=.96;
function walkMap(ctx,cx,cz){
 const [x,z]=world(0,sillZ);
 entryMark(ctx,cx+x,cz+z,-yaw);
 for(const at of [...houseGates,...longGates,...courtGates]){
  const [hx,hz]=world(...at);
  entryMark(ctx,cx+hx,cz+hz,-yaw);
 }
 const [rx,rz]=world(...returnCourt.gate);
 entryMark(ctx,cx+rx,cz+rz,-yaw-returnCourt.angle);
 const [wx,wz]=world(...westGate);
 entryMark(ctx,cx+wx,cz+wz,-yaw);
 const [u,v]=world(...brushGate.at);
 entryMark(ctx,cx+u,cz+v,-yaw-brushGate.angle);
}
export default {footprint,yaw,walkMap,rings:[footprint,...outlines.map(r=>r.map(p=>world(...p)))]};
// Supplemental footprints can have their centre outside the compound.
// Clip each actual edge against the new walls and keep the street unmasked.
export function covers(h,cx,cz){
 const ring=h.rim?.[0];
 if(!ring?.length||Math.abs(h.x-cx)>1150||Math.abs(h.z-cz)>1150)return false;
 const points=ring.map(([x,z])=>local(x-cx,z-cz));
 const overlaps=(left,right,back,front)=>{
  let inside=false;
  const x=(left+right)/2,z=(back+front)/2;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
   const [a,b]=points[j],[u,v]=points[i];
   if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside;
   let lo=0,hi=1;
   for(const [p,d,min,max] of [[a,u-a,left,right],[b,v-b,back,front]]){
    if(!d){if(p<min||p>max)lo=2;continue}
    const t=(min-p)/d,r=(max-p)/d;
    lo=Math.max(lo,Math.min(t,r));hi=Math.min(hi,Math.max(t,r));
   }
   if(lo<=hi)return true;
  }
  return inside;
 };
 return intersects(points,overlaps)||overlaps(-8.1,8.1,-8.1,10.4)||[-1,1].some(k=>
   overlaps(14*k-4,14*k+4,-2.3,9.15)||overlaps(22*k-4,22*k+4,-1.4,8.75)||
   overlaps(35*k-7.1,35*k+7.1,-3.46,7.54)||overlaps(29*k-10,29*k+10,-19.34,-8.34)
  )||overlaps(-12.5,14.5,-20.79,-11.59)||overlaps(23.5,40.5,32,46)||
  overlaps(-40,-24,34,47)||overlaps(-23,23,29.5,48.5);
}
export function paved(a,b){
 const [x,z]=local(a,b);
 const u=(x+258)*.70385-(z-675)*.71035,v=(x+258)*.71035+(z-675)*.70385;
 return Math.hypot(Math.max(0,Math.abs(u)-37),v)<42||onWalk(x,z)||crossing(x,z)||returnPaving(x,z)||pathAt(x,z)||Math.abs(x)<43&&((z>=-21&&z<14)||(z>27&&z<49));
}
export function surface(a,b,y){
 const [x,z]=local(a,b);
 if(crossing(x,z))return y+5.185;
 const porch=courtSlope(x,z)??brushApron(x,z);
 if(porch!==undefined)return y+porch;
 if(returnPaving(x,z))return y;
 const lot=insideLot(x,z);
 if(lot)return y+lot.y;
 if(Math.abs(x)<43&&z>=-21&&z<14)return y;
 if(Math.abs(x)<23&&z>=29.5&&z<=48.5)return y+.015;
}
export function contacts(node,store,origin,cx,cz,floor){
 const X=origin.x+cx,Z=origin.z+cz,Y=origin.y+floor;
 for(const [x,z,w,d,lo,hi,kind,turn] of node.userData.bounds){
  const [u,v]=world(x,z);
  store.add(box(X+u,Z+v,w/2,d/2,yaw+turn,Y+lo,Y+hi,kind==='tread'?'thing':kind,
    kind==='tread'?{stair:true,noGrip:true}:hi<6.8?{noGrip:true}:null));
 }
 for(const avenue of [node.userData.westTree,...(node.userData.longTrees||[])])if(avenue){
  const [u,v]=world(avenue.x,avenue.z);
  store.add(round(X+u,Z+v,.17,Y+avenue.lo,Y+avenue.top,'wall',
    {base:Y,tree:'Broadleaf tree',form:'tree'}));
 }
 for(const tree of node.userData.returnTrees||[]){
  const [u,v]=world(tree.x,tree.z),base=Y+tree.g;
  store.add(round(X+u,Z+v,.122,base-.18,base+tree.h,'wall',
    {base,tree:'Broadleaf tree',form:'tree'}));
 }
 // A terrain regrade replaces the contacts. Retire just this hall's old seats.
 node.userData.seatBatch?.removeFromParent();
 const batch=node.userData.seatBatch=new T.Group();
 node.add(batch);
 for(const [x,z,side,access] of node.userData.teaSeats){
  const [u,v]=world(x,z);
  const pose=new T.Matrix4().makeRotationY(yaw+(side>0?Math.PI:0))
    .scale(new T.Vector3(.18,.48/.52,.18)).setPosition(cx+u,floor,cz+v);
  addBench(batch,pose,origin,access);
 }
 for(const [x,z,a] of rests){
  const [u,v]=world(x,z);
  const pose=new T.Matrix4().makeRotationY(yaw+a).scale(new T.Vector3(2.06/2.78,.48/.52,1))
   .setPosition(cx+u,floor+grade(x,z)-.095,cz+v);
  addBench(batch,pose,origin);
 }
 node.userData.quarter.mount(store,origin,cx,cz,floor,batch);

 const leaves=[-1,1].map(k=>store.add(box(X+k*halfGate*c+sillZ*s,Z-k*halfGate*s+sillZ*c,halfGate/2,.05,yaw,Y,Y+2.71,'smooth',{noGrip:true,sweepRadius:2})));
 node.userData.bindLeaves((i,x,z,theta)=>{
  const [u,v]=world(x,z),q=leaves[i];
  q.x=X+u;q.z=Z+v;q.c=Math.cos(yaw+theta);q.s=Math.sin(yaw+theta);
 });
}
export function sculpt(){
 const S=new T.Group(),bounds=[];
 S.rotation.y=yaw;
 S.userData.bounds=bounds;
 S.userData.teaSeats=[];
 const cabinets=[],glassByFloor=[[],[]];
 S.addEventListener('removed',()=>S.userData.seatBatch?.removeFromParent());
 const solid=(x,z,w,d,lo=0,hi=3.3,kind='wall',turn=0)=>bounds.push([x,z,w,d,lo,hi,kind,turn]);
let seed=45,rand=()=>((seed=seed*16807%2147483647)/2147483647),groups={},cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,9),leaf=new T.IcosahedronGeometry(.5),o=new T.Object3D(),wood=0x613622,dark=0x35251e,wall=0xf1e7d6,tile=0x393d40,stone=0xac9180
function b(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,g=cube){o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();let a=groups[g.id]??={g,m:[],c:[]};a.m.push(o.matrix.clone());a.c.push(new T.Color(c).multiplyScalar(.83+rand()*.26))}
function label(t,x,y,z,w,h,bg,fg){let a=document.createElement('canvas');a.width=512;a.height=512*h/w;let ctx=a.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,a.height);ctx.fillStyle=fg;ctx.font='bold '+Math.min(512/t.length,a.height*.86)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,256,a.height/2);let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:m}));p.position.set(x,y,z);S.add(p)}
// The street and gallery photographs show separate opening leaves, carved
// waist boards and pierced screens. Draw repeatable details once per batch.
const materials=new Map();
materials.set(cube,finishes());
function finish(w,h,draw,opts={},geo=cube.clone()){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 draw(canvas.getContext('2d'));
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.anisotropy=4;
 materials.set(geo,new T.MeshStandardMaterial({map,...opts}));
 return geo;
}
function grain(ctx,w,h){
 for(let i=0;i<950;i++){
  ctx.fillStyle=rand()<.5?'#29121019':'#ffd39017';
  ctx.fillRect(rand()*w,rand()*h,rand()*w*.65,.3+rand()*1.5);
 }
}
const timber=finish(384,192,ctx=>{
 ctx.fillStyle='#efdbc9';ctx.fillRect(0,0,384,192);grain(ctx,384,192);
});
const lime=finish(256,512,ctx=>{
 ctx.fillStyle='#faf7f1';ctx.fillRect(0,0,256,512);
 for(let i=0;i<3500;i++){
  ctx.fillStyle='#695d4807';ctx.fillRect(rand()*256,rand()*512,rand()*8,rand()*18);
 }
 for(let i=0;i<240;i++){
  ctx.fillStyle='#6b604c0c';ctx.fillRect(rand()*256,512,rand()*8,-(rand()**3)*72);
 }
});
const silk=finish(256,640,ctx=>{
 ctx.fillStyle='#efe1bc';ctx.fillRect(0,0,256,640);
 const horizon=[360,288,340];
 for(let j=0;j<3;j++){
  ctx.beginPath();ctx.moveTo(0,565);
  for(let x=0;x<=256;x+=2)ctx.lineTo(x,horizon[j]+j*45+Math.cos(x/37+j*2)*87+Math.sin(x/13)*19+rand()*12);
  const wash=ctx.createLinearGradient(0,190+j*80,0,540+j*30);
  wash.addColorStop(0,'#243b37');wash.addColorStop(1,'#e0d5b6');
  ctx.fillStyle=wash;ctx.fill();
 }
 ctx.fillStyle='#b74b2a';ctx.beginPath();ctx.arc(160,140,25,0,7);ctx.fill();
 ctx.fillRect(32,58,13,19);
 for(let j=0;j<38;j++){
  const x=rand()*256,y=495+rand()*74,h=rand()*95;
  ctx.fillStyle='#233130b0';ctx.fillRect(x,y,2,-h);
  for(let i=0;i<10;i++)ctx.fillRect(x-i*1.3,y-h+i*h/14,2.6*i,3);
 }
});
const carved=finish(512,224,ctx=>{
 ctx.fillStyle='#793f29';ctx.fillRect(0,0,512,224);grain(ctx,512,224);
 function relief(path){
  for(const [dy,color,width] of [[2,'#c68654',4],[-1,'#36150f',4],[0,'#813520',2]]){
   ctx.save();ctx.translate(0,dy);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke(path);ctx.restore();
  }
 }
 const ring=new Path2D();ring.arc(256,112,99,0,7);ctx.fillStyle='#562015';ctx.fill(ring);relief(ring);
 for(let j=0;j<12;j++){
  ctx.save();ctx.translate(256,112);ctx.rotate(Math.PI*j/6);
  relief(new Path2D('M0 4 Q-35 41 0 87 Q35 41 0 4 M0 24 Q-9 45 0 65 Q9 45 0 24'));ctx.restore();
 }
 for(const x of [0,512])for(const y of [0,224]){
  ctx.save();ctx.translate(x,y);ctx.scale(x?-1:1,y?-1:1);
  relief(new Path2D('M7 106 V7 H247 M19 90 V19 H132 C112 65 48 12 52 62 S6 86 31 48 Q41 37 41 57 M69 45 Q82 64 105 50 Q65 90 69 45'));
  ctx.restore();
 }
});
// A pierced geometric fret, with real sightlines into the galleries.
const fret=finish(192,448,ctx=>{
 for(let j=0;j<4;j++)for(let i=0;i<2;i++){
  ctx.save();ctx.translate(48+i*96,56+j*112);ctx.rotate((i+j)%2*Math.PI);
  for(const [color,width] of [['#311f17',10],['#8e5033',6]]){
   ctx.strokeStyle=color;ctx.lineWidth=width;
   ctx.stroke(new Path2D('M-48 -56 H48 V56 H-48 Z M-48 -32 H26 V34 H-24 V-10 H0 V56 M-24 -56 V-32 M26 8 H48'));
  }ctx.restore();
 }
},{alphaTest:.4,side:T.DoubleSide},new T.PlaneGeometry());
const pane=new T.PlaneGeometry();
materials.set(pane,new T.MeshStandardMaterial({color:0x9ab1b6,roughness:.19,metalness:.17,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}));
const glow=new T.SphereGeometry(.5,16,12);
materials.set(glow,new T.MeshBasicMaterial());
const rib=new T.TorusGeometry(.5,.011,4,22).rotateX(Math.PI/2);
function lantern(x,y,z){
 b(x,y+.36,z,.025,.47,.025,dark);
 b(x,y,z,.43,.58,.43,0xff6939,0,0,0,glow);
 for(let i=-4;i<=4;i++){
  const w=.435*Math.sqrt(1-(i*.21)**2);
  b(x,y+.061*i,z,w,.44,w,0x954020,0,0,0,rib);
 }
 for(const k of [-1,1])b(x,y+.27*k,z,.23,.075,.23,0xb58940,0,0,0,tube);
 b(x,y-.41,z,.036,.2,.036,0xb33619,0,0,0,tube);
}
const blade=new T.OctahedronGeometry(.5);
// Bambusa multiplex, clipped courtyard and gate clumps.
function bamboo(x,z,h,base=0,street=false){
 const tilt=rand()*.18-.09;
 // Use the existing stem at walking height. Leave the fine leaves permeable.
 if(street)solid(x-tilt*Math.min(.75,h/2),z,.027,.027,base,base+h,'plant');
 b(x-tilt*h/2,base+h/2,z,.027,h,.027,0x81804b,0,0,tilt,tube);
 for(let j=1;j<=7;j++){
  const y=h*j/7,xx=x-tilt*y,sign=j%2?1:-1;
  b(xx,base+y,z,.038,.028,.038,0x515931,0,0,0,tube);
  if(j<4)continue;
  b(xx+sign*.14,base+y+.07,z,.014,.33,.014,0x777e48,0,0,-sign*1.11);
  for(let i=0;i<7;i++)b(xx+sign*(.09+rand()*.32),base+y+rand()*.19,z+rand()*.33-.16,
    .029,.115+rand()*.085,.012,[0x637436,0x8c963a,0xa3a453,0x44592b][i%4],rand()*.43,rand()*3,sign*(.93+rand()*.94),blade);
 }
}
// Offset every member from its hinge so both faces and edges read in the opening.
function sash(x,y,z,w,h,theta,screen=false){
 // Trace the same two-sided pane actually mounted on this floor.
 const halfPane=(w-.09)/2,dx=halfPane*Math.cos(theta),dz=-halfPane*Math.sin(theta);
 glassByFloor[y<3.525?0:1].push([x-dx,z-dz,x+dx,z+dz]);
 function part(u,v,t,W,H,D,color,g){
  b(x+u*Math.cos(theta)+t*Math.sin(theta),y+v,z-u*Math.sin(theta)+t*Math.cos(theta),W,H,D,color,0,theta,0,g);
 }
 for(const k of [-1,1]){
  part(k*(w-.06)/2,0,0,.06,h,.088,wood);
  part(0,k*(h-.075)/2,0,w,.075,.09,wood,timber);
 }
 part(0,0,0,w-.09,h-.11,1,0xffffff,pane);
 if(screen)part(0,0,.015,w-.09,h-.11,1,0xffffff,fret);
 else part(0,.27*h,0,w,.042,.074,wood);
 part(w*.35,-.16,0,.022,.12,.125,0xbe9862);
}
b(0,-.51,-3.5,86,1,35,0x817a6f);
for(let i=-43;i<43;i++)for(let j=9;j<14;j++){
 if(i>=-12&&i<12||i>=-42&&i<-12&&j<12)continue;
 b(i+.5,-.05,j+.5,.993,.1,.992,0xb6b0a3);
}
for(let i=-43;i<43;i++)b(i+.5,-.07,13.92,.991,.16,.16,0x8d887e);
for(let i=-12;i<12;i++)for(let j=-9;j<14;j++){
 if(i<-10&&j>=9&&j<12)continue;
 b(i+.5,-.05,j+.5,.991,.1,.991,0xb3afa3);
}
// Staggered dressed flags between the hall path and the low shop sill.
for(let j=0;j<6;j++){
 const offset=j%2*.5;
 for(let i=0;i<7+(j%2);i++){
  const left=Math.max(0,i-offset),right=Math.min(7,i+1-offset);
  b(-17+(left+right)/2,-.05,9.25+j*.5,right-left-.007,.1,.494,
   [0xb4afa6,0xaaa59c,0xbdb7ac][(i+2*j)%3]);
 }
}
// First dwelling west of the tea room. Front return and back wash yard.
for(let j=0;j<6;j++){
 const shift=.5*(j%2);
 for(let k=0;k<9+(j%2);k++){
  const l=Math.max(0,k-shift),r=Math.min(9,k+1-shift);
  b(-26+(l+r)/2,-.05,9.25+j*.5,r-l-.007,.1,.494,
    [0xb4afa6,0xaaa59c,0xbdb7ac][(k+2*j)%3]);
 }
}
for(let j=0;j<8;j++)b(-25.5+j,-.047,8.87,.991,.094,.254,0x888175);
for(let j=0;j<5;j++)for(let k=0;k<6;k++)
 b(-24.5+k,-.05,-1.61-j*.5,.99,.1,.492,(j+k)%2?0x938d83:0xa29a90);
// Continue the 625 paving courses, leaving the tree and curb strip intact.
for(let j=0;j<6;j++){
 const shift=.5*(j%2);
 for(let k=0;k<16+(j%2);k++){
  const l=Math.max(0,k-shift),r=Math.min(16,k+1-shift);
  b(-42+(l+r)/2,-.05,9.25+j*.5,r-l-.007,.1,.494,
    [0xb4afa6,0xaaa59c,0xbdb7ac][(k+2*j)%3]);
 }
}
for(let j=0;j<3;j++)for(let k=0;k<14;k++)
 b(-41.5+k,-.05,7.54+(j+.5)*1.46/3,.993,.1,1.46/3-.007,j===1?0xb5aea2:0xa59e94);
for(let j=0;j<5;j++)for(let k=0;k<8;k++)
 b(-38.5+k,-.05,-3.71-j*.5,.991,.1,.493,(j+k)%2?0x948e83:0xa79e94);
function roof(x,y,z,w,d,side=false){
 for(let k of [-1,1]){let a=.39*k,l=d*.54
 function part(u,v,h,W,H,D,c,g){b(x+(side?v:u),y+h,z+(side?-u:v),W,H,D,c,a,0,0,g);if(side){let m=groups[(g||cube).id].m.at(-1);m.premultiply(new T.Matrix4().makeRotationY(Math.PI/2));m.setPosition(x+v,y+h,z-u)}}
 part(0,k*l*.46,-l*.19,w,.16,l,tile)
 for(let u=-w/2;u<=w/2;u+=.19)part(u,k*l*.46,.088-l*.19,.16,.16,l,0x484949,tubeTilt())
 part(0,k*l*.92,-l*.38,w,.19,.13,dark)
 }
 b(x,y+.15,z,side?.24:w+.3,.26,side?w+.3:.24,tile)
}
let tilted=tube.clone().rotateX(Math.PI/2);function tubeTilt(){return tilted}
for(const k of [-1,1]){
 b(k*8,3.55,1,.32,7.1,18,wall,0,0,0,lime);
 const stucco=(a,d,lo,hi)=>b(k*(a+d)/2,(lo+hi)/2,10,d-a,hi-lo,.43,wall,0,0,0,lime);
 for(const [a,d] of [[1.22,2.1],[3.3,5.2],[6.4,8.02]])stucco(a,d,0,6.9);
 for(const i of [2.7,5.8]){
  for(const [lo,hi] of [[0,.99],[2.91,4.24],[6.16,6.9]])stucco(i-.6,i+.6,lo,hi);
  for(const y of [1.95,5.2]){
   const x=i*k;
   for(const sign of [-1,1]){
    b(x+sign*.585,y,10,.085,1.97,.46,stone);
    b(x,y+sign*.951,10.06,1.36,.106,.56,0xc3af96);
    const angle=-sign*(y<3?.91:sign===k&&i<5?.64:0);
    sash(x+sign*(.54-.27*Math.cos(angle)),y,10.19+sign*.27*Math.sin(angle),.54,1.8,angle);
   }
   for(let j=0;j<4;j++)b(x,y+1.06+j*.086,10.33,1.35+j*.15,.09,.31+j*.14,j===2?dark:tile);
   for(let j=-5;j<=5;j++)b(x+j*.173,y+1.43,10.34,.128,.77,.128,tile,1.46,0,0,tube);
  }
 }
 for(let i=0;i<8;i++)b(k*(1.65+i*.85),.32,10.24,.842,.64,.1,0x938a81);
 const jamb=k*1.1;
 b(jamb,1.8,10.24,.28,3.6,.4,stone);
 // The wall stops short of the projecting stone surround.
 solid(jamb,10.24,.28,.4,0,3.6,'smooth');
 b(k*1.236,1.86,10.24,.035,3.72,.43,dark);
 const bedX=k*5.18,bedZ=10.91,bedW=5.5,bedD=.84,bedH=.21;
 b(bedX,bedH/2,bedZ,bedW,bedH,bedD,0x686456);
 solid(bedX,bedZ,bedW,bedD,0,bedH,'smooth');
 for(let i=0;i<22;i++)bamboo(k*(2.65+rand()*4.95),10.78+rand()*.32,1.45+rand()*2.08,.2,true);
 // Rising party walls with overhanging grey tile caps.
 for(let j=0;j<3;j++){
  const x=k*(7.52-j*.72),h=7.93-j*.39;
  b(x,(6.9+h)/2,10,.73,h-6.9,.43,wall,0,0,0,lime);
  b(x,h,10,.81,.145,.64,tile);
 }
}
b(0,5.18,10,2.46,3.45,.43,wall,0,0,0,lime);
b(0,3.18,10.25,2.42,.94,.4,stone);
for(let j=-1;j<=1;j++){
 b(.686*j,3.27,10.47,.684,.69,.075,0x655345);
 label('堂松虬'[j+1],.686*j,3.27,10.513,.615,.61,'#8b7160','#211915');
}
b(1.75,1.76,10.29,.45,2.36,.12,0x55261b);
for(let j=0;j<6;j++)label('湖州诗盟商会'[j],1.75,2.66-j*.36,10.356,.374,.36,'#741b12','#e8b754');
b(0,6.94,10,16.35,.16,.65,tile);
for(let i=-8;i<8;i+=.18)b(i,7.06,10,.13,.7,.13,tile,Math.PI/2,0,0,tube);
b(0,3.8,10.41,3,.11,.94,dark);
for(let i=-8;i<=8;i++)b(i*.184,3.91,10.43,.17,.96,.17,tile,1.47,0,0,tube);
let doors=[]
for(let k of [-1,1]){let g=new T.Group();S.add(g);g.position.set(k*halfGate,0,sillZ);doors.push(g)
function add(geo,x,y,z,c){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.castShadow=true;g.add(m)}
for(let j=0;j<6;j++)add(new T.BoxGeometry(.158,2.71,.1),-k*(j+.5)*.16,1.355,0,0x241c19)
add(new T.BoxGeometry(.16,.23,.02),-k*.81,1.29,.06,0x514539);
add(new T.TorusGeometry(.088,.019,8,24),-k*.81,1.21,.116,0xb18b54);add(new T.SphereGeometry(.064),-k*.81,1.3,.085,0xbf995a)}
b(0,3.5,-8,16,7,.32,wall)
for(let dir of [-1,1]){roof(0,7.5,dir*7+1,17,5.8);roof(dir*6.85,7.33,1,11,4.36,true)
for(let side of [true,false]){
let p=(u,y,v,w,h,d,c,g)=>b(side?dir*v:u,y,side?1+u:1+dir*v,side?d:w,h,side?w:d,c,0,0,0,g)
if(side&&dir===-1){
 // Cut the stairwell in the gallery deck and its contact together.
 for(const [x,z,w,d] of [[-6.35,-3.95,3.3,1.1],[-6.35,4.25,3.3,4.5],[-5.45,-.7,1.5,5.4]]){
  b(x,3.42,z,w,.21,d,wood);solid(x,z,w,d,3.315,3.525,'thing');
 }
}else if(side)p(0,3.42,6.35,11,.21,3.3,wood);
else p(0,3.42,6.925,16,.21,4.15,wood);
for(let j=0;j<2;j++){
let y=j*3.38
p(0,y+3.21,4.96,11,.3,.27,dark)
for(let i=-3;i<=3;i++){
let u=i*1.74;if(j===0&&(i===0||side&&dir===-1&&i===1))continue;p(u,y+1.61,4.97,.2,3.22,.2,wood,tube);p(u,y+.13,4.97,.32,.26,.32,0x807970,tube)
if(i===3||(Math.abs(u+.87)<1&&j===0))continue
u+=.87;
const base=side?Math.PI/2:0;
const panel=(u,y,v,w,h,d,g)=>b(side?dir*v:u,y,side?1+u:1+dir*v,w,h,d,0xffffff,0,base,0,g);
p(u,y+.48,5.69,1.75,.96,.12,wood);
p(u,y+3.05,5.69,1.75,.32,.14,dark);
for(const sign of [-1,1]){
 const swing=j&&((i+dir+Number(side))%3===0)?sign*1.11:0;
 const offset=u+sign*(.84-.42*Math.cos(swing)),depth=5.69+.42*sign*Math.sin(swing);
 sash(side?dir*depth:offset,y+1.93,side?1+offset:1+dir*depth,.84,1.97,base+(side?dir:-dir)*swing,true);
 p(u+sign*.42,y+.48,5.6,.72,.68,.09,0x82432a);
}
if(j){
 p(u,3.48,4.94,1.74,.25,.29,dark);
 panel(u,3.965,4.94,1.64,.71,.135,carved);
 for(const h of [3.59,3.66,4.32])p(u,h,4.94,1.75,.055,.21,wood);
 for(let n=-5;n<=5;n++)p(u+n*.14,3.407,4.94,.09,.07,.31,0x915732);
}
}}}}
for(let k of [-1,1]){
b(k*3.6,1.45,-6.95,.18,2.9,2.1,wood);b(k*3.45,1.5,-7.72,2.7,3,.28,wood)
b(k*2.9,.4,-2,.86,.8,.86,0x596866,0,0,0,tube)
for(let j=0;j<8;j++)bamboo(k*2.9+rand()*.45-.225,-2+rand()*.3,1.38+rand()*1.82,.8);
b(k*1.28,.42,-6.92,.105,.84,.105,dark);b(k*1.28,.42,-6.22,.105,.84,.105,dark)}
b(0,.87,-6.58,2.95,.12,1.07,wood);b(0,.94,-6.55,1.44,.012,.53,wall)
for(let i=-1;i<=1;i++){
 const x=i*1.12;
 b(x,1.94,-7.79,.87,2.17,.05,0x5f614c);
 b(x,1.94,-7.74,.72,1.95,.025,0xffffff,0,0,0,silk);
 for(const dy of [-1,1])b(x,1.94+dy*1.09,-7.75,.045,.98,.045,dark,0,0,Math.PI/2,tube);
}
b(.9,.97,-6.57,.32,.08,.24,0x383636);
for(let n=0;n<5;n++)b(-.94+n*.035,1.18,-6.59,.018,.48,.018,wood,0,0,(2-n)*.15,tube);
b(-.87,1.034,-6.59,.21,.22,.21,0x576f67,0,0,0,tube);
b(-1.72,1.63,10.26,.49,.69,.08,0x533523);label('王履模故居',-1.72,1.63,10.31,.45,.6,'#bf9867','#46311b')
// Finalize the shared instance buffers after furnishing the entire block.
// Joined street edge and paved forecourt. Keep the mapped road clear.
for(const k of [-1,1]){
 solid(k*8,1,.32,18,0,7.1);
 solid(k*4.48,10,7.04,.54,0,6.9);
 solid(k*2.9,-2,.86,.86,0,.8,'thing');
 solid(k*3.6,-6.95,.18,2.1);
 for(const dir of [-1,1]){
  solid(k*3.48,1+dir*5.69,3.48,.17);
  if(k<0&&dir>0)solid(-5.69,5.35,.17,1.74);
  else solid(k*5.69,1+dir*3.48,.17,3.48);
  for(let q=1;q<=3;q++){
   solid(k*q*1.74,1+dir*4.97,.2,.2);
   if(k>0||dir<0||q!==1)solid(k*4.97,1+dir*q*1.74,.2,.2);
  }
  // Lattice gallery flanking the court. Each leaf frames the central passage.
  solid(k*5.69,1+dir*2.61,.16,1.74,3.38,6.6);
  solid(k*5.69,1+dir*4.35,.16,1.74,3.38,6.6);
 }
 // The central bay stays open on both sides of the court.
 if(k>0)solid(k*6.35,1,3.3,11,3.315,3.525,'thing');
 solid(0,1+k*6.925,16,4.15,3.315,3.525,'thing');
 solid(0,1+k*7,17,5.8,6.26,6.6,'roof');
 solid(k*6.85,1,4.36,11,6.43,6.73,'roof');
 // Tea tables and porcelain cups, accessible on the court side.
 for(const z of k>0?[-1.4,3.4]:[]){
  const x=k*6.91;
  b(x,.72,z,1.14,.09,.78,wood);
  solid(x,z,1.14,.78,0,.77,'thing');
  for(const side of [-1,1]){
   for(const edge of [-1,1])b(x+.46*edge,.35,z+.31*side,.068,.7,.068,dark);
   const seatZ=z+.87*side;
   S.userData.teaSeats.push([x,seatZ,side,{inside:false,tableZ:z}]);
   b(x,.44,seatZ,.46,.08,.46,wood,0,0,0,tube);
   b(x,.39,seatZ,.4,.04,.4,dark,0,0,0,tube);
   for(const dx of [-.13,.13])for(const dz of [-.13,.13])
    b(x+dx,.19,seatZ+dz,.055,.38,.055,wood);
   solid(x,seatZ,.46,.46,0,.48,'thing');
   b(x,.82,z+.22*side,.115,.11,.115,0xcee0ce,0,0,0,tube);
  }
  b(x,.87,z,.23,.21,.23,0x925335,0,0,0,tube);
 }
 // Display cases either side of the entry and hanging silk lanterns.
 for(let n=0;n<3;n++){
  const x=k*(2.2+1.58*n);
  b(x,1.15,9.49,1.45,2.3,.4,wood);
  const caseBase=[x,9.49,1.45,.4];
  solid(...caseBase,0,2.3);
  cabinets.push(caseBase);
  for(let j=0;j<4;j++){
   b(x,.3+j*.55,9.21,1.47,.07,.23,dark);
   for(let r=0;r<9;r++)b(x-.57+r*.14,.5+j*.55,9.22,.115,.29+.1*rand(),.19,[0x385462,0xa97143,0x94463c][(r+j)%3]);
  }
 }
 for(const z of [-3,1,5,8.5]){
  const x=k*(z>6?1.48:4.6);
  lantern(x,2.59,z);
 }
// Paired wing dadoes, exposed joists, silk panels and a recessed tea cabinet.

 for(let n=-8;n<=8;n++){
  const z=1+n*.58,cut=k<0&&z>=-3.4&&z<=2;
  b(k*(cut?5.48:6.33),3.205,z,cut?1.32:3.02,.19,.103,dark);
 }
 for(const level of [0,3.525]){
  b(k*7.79,level+.43,1,.09,.86,16.9,wood);
  for(const h of [.12,.86,2.86])b(k*7.72,level+h,1,.15,.11,16.9,dark);
  for(let n=-4;n<=4;n++){
   b(k*7.72,level+1.44,1+n*1.8,.16,2.88,.14,wood);
   if(n===4)continue;
   const z=1.9+n*1.8;
   b(k*7.7,level+.46,z,1.56,.56,.12,0xffffff,0,Math.PI/2,0,carved);
   if(n%2===0||level)b(k*7.78,level+1.85,z,.77,1.66,.04,0xffffff,0,-k*Math.PI/2,0,silk);
  }
 }
 for(let n=-9;n<=9;n++)b(n*.54,3.205,1+k*6.47,.105,.18,3.15,dark);
 for(const z of k>0?[-3.88,5.92]:[]){
  b(k*6.82,1.53,z,1.94,3.06,.14,wood,0,0,0,timber);
  for(let j=0;j<=4;j++){
   b(k*6.82,.27+j*.57,z+(z<0?1:-1)*.15,1.96,.067,.42,dark);
   for(let q=-2;q<=2&&j<4;q++){
    const x=k*6.82+q*.355,y=.43+j*.57,v=z+(z<0?1:-1)*.2;
    b(x,y,v,.22,.27,.22,(q+j)%2?0x99b4a6:0xe3d6ba,0,0,0,tube);
    b(x,y+.14,v,.24,.034,.24,0x3b5857,0,0,0,tube);
    b(x,y+.18,v,.074,.065,.074,0xaa7441,0,0,0,tube);
   }
  }
  const teaBase=[k*6.82,z,2,.62];
  solid(...teaBase);
  cabinets.push(teaBase);
  lantern(k*6.82,2.56,z+(z<0?1:-1)*.89);
 }
}
// Inferred street elevations. Mixed grey-tile storefronts, apartment lanes
// and the school perimeter follow the street and landuse layer, not a survey.
const quarter=S.userData.quarter=neighborhood(S,yaw,world,{silk:materials.get(silk)});
// Keep the road carriageway and intersections clear. Grade every slab
// independently at the transition from park paths to residential streets.
for(const {x,z,len,c,s} of verges){
 const angle=Math.atan2(-s,c),count=Math.ceil(len/1.36),span=len/count;
 for(let j=0;j<count;j++)for(const side of [-1,1]){
  const u=(j+.5)*span,X=x+c*u-side*6.32*s,Z=z+s*u+side*6.32*c;
  if(Z<355||insideLot(X,Z))continue;
  const y=grade(X,Z)-.095;
  b(X,y-.079,Z,span-.009,.158,2.66,j%4?0xb5b4ac:0xafa99d,0,angle);
  if(u>6&&len-u>6)b(X+side*1.27*s,y-.063,Z-side*1.27*c,span-.014,.158,.16,0x999891,0,angle);
 }
}
for(const [x,z,a] of rests){
 const y=grade(x,z)-.095;
 for(let j=-2;j<=2;j++)b(x+j*.1*Math.sin(a),y+.439,z+j*.1*Math.cos(a),2.06,.081,.086,0x885337,0,a);
 for(const side of [-1,1])b(x+side*.75*Math.cos(a),y+.18,z-side*.75*Math.sin(a),.21,.46,.47,0x454444,0,a);
 solid(x,z,2.06,.48,y-.09,y+.47,'thing',a);
}
// Xingzhi Middle School, OSM way 360127690. Sports ground documented at
// https://finance.sina.com.cn/roll/2026-07-28/doc-inikiewh8100297.shtml
// Estimated orientation, lane count and equipment within the clear envelope.
function athletics(){
 const a=.79,c=Math.cos(a),s=Math.sin(a),base=5.11;
 const at=(u,v)=>[-258+c*u+s*v,675-s*u+c*v];
 const mark=(u,v,w,d,color,h=.095,r=0,thick=.015)=>{
  const [x,z]=at(u,v);
  b(x,base+h-thick/2,z,w,thick,d,color,0,a+r);
 };
 const lime=0xeee5d8,red=0xae5042;
 // A single oval surface with concentric inked lanes, no overlapping
 // track sections or raised curb across the two approach gaps.
 const path=new T.Shape();
 path.moveTo(-37,-42);path.lineTo(37,-42);path.absarc(37,0,42,-Math.PI/2,Math.PI/2,false);
 path.lineTo(-37,42);path.absarc(-37,0,42,Math.PI/2,1.5*Math.PI,false);
 const oval=new T.ShapeGeometry(path,48).rotateX(-Math.PI/2);
 b(-258,base+.054,675,1,1,1,red,0,a,0,oval);
 for(const k of [-1,1]){
  for(let j=0;j<=6;j++)mark(0,k*(34.5+j*1.22),74,.09,lime,.079);
  for(let j=0;j<72;j++){
   const t=(j+.5)*Math.PI/72,u=k*Math.cos(t),v=Math.sin(t);
   for(let l=0;l<=6;l++){
    const r=34.5+1.22*l;
    mark(k*37+r*v*k,r*u*k,r*Math.PI/72+.005,.085,lime,.078,Math.atan2(v,u));
   }
  }
  mark(25,k*38.1,.16,7.3,lime,.087);
  mark(0,k*29,98,.14,lime);
  mark(k*49,0,.14,58,lime);
  mark(k*32.5,0,.15,40,lime);
  for(const end of [-1,1])mark(k*40.75,end*20,16.5,.14,lime);
  for(const end of [-1,1]){
   const [x,z]=at(k*49,end*3.66);
   b(x,base+1.27,z,.117,2.54,.117,lime,0,a,0,tube);
   solid(x,z,.12,.12,base,base+2.54,'thing',a);
  }
  mark(k*49,0,.12,7.43,lime,2.58,0,.12);
  for(let j=-18;j<=18;j++)mark(k*50.3,j*.2,.025,.017,0xd6d8bd,2.35,0,2.3);
  for(let j=0;j<12;j++)mark(k*50.3,0,.023,7.3,0xc9cbb0,.12+j*.2);
 }
 for(let j=0;j<16;j++)mark((j-7.5)*6.5,0,6.502,63,j%2?0x548658:0x618f59,.068);
 mark(0,0,.13,58,lime);
 for(let j=0;j<80;j++){
  const t=j*Math.PI/40;
  mark(9.15*Math.sin(t),9.15*Math.cos(t),.73,.125,lime,.096,t);
 }
 // Boundary railing follows the adjacent street and leaves two breaks.
 for(let i=-26;i<=26;i++){
  if(Math.abs(i+13)<=1||Math.abs(i-17)<=1)continue;
  const u=i*3;
  mark(u,-44.4,.15,.15,0x43494b,1.56,0,1.58);
  mark(u+1.5,-44.4,3,.22,0x88857b,.32,0,.34);
  for(let j=1;j<=12;j++)mark(u+j*.25,-44.4,.042,.042,0x394d4b,1.45,0,1.14);
  mark(u+1.5,-44.4,3,.084,0x3c4c48,1.51,0,.085);
  const [x,z]=at(u+1.5,-44.4);
  solid(x,z,3,.2,base,base+1.51,'wall',a);
 }
}
athletics();
// Local canopy proxy: camphor is especially common along nearby Lianhuazhuang Rd.
// https://epmap.zjol.com.cn/jsb0523/201901/t20190107_9182405.shtml
// Connect gaps between the mapped streets. Widths, walks, piers and rails
// are inferred. The water intersections are from OpenFreeMap z14.
for(const [j,[x,z]] of route.entries()){
 if(!j||j===6||j===26||j>10&&j<25)continue;
 const [a,c]=route[j-1],len=Math.hypot(x-a,z-c),theta=Math.atan2(c-z,x-a);
 const u=(x-a)/len,v=(z-c)/len,n=Math.ceil(len/1.5);
 for(let i=0;i<n;i++){
  const t=(i+.5)*len/n;
  for(const off of j<=10?[0]:[-6,6]){
   const X=a+u*t-v*off,Z=c+v*t+u*off,Y=grade(X,Z);
   if(j<=3){
    for(let k=-2;k<=2;k++){
     b(X-v*k*.91,Y-.137,Z+u*k*.91,len/n-.011,.175,.897,[0x7a8281,0x808685,0x858b89][Math.abs(i*k+i+5)%3],0,theta);
    }
   }else b(X,Y-.185,Z,len/n-.009,.18,j<=10?4.75:2.05,0xb1aa9d,0,theta);
  }
 }
}
for(const {x,z,length,width,theta} of spans){
 const u=Math.cos(theta),v=-Math.sin(theta);
 b(x,5.025,z,length,.32,width,0x918a80,0,theta);
 solid(x,z,length,width,4.865,5.185,'thing',theta);
 for(const k of [-1,1]){
  const l=k*(width/2-.16),X=x-v*l,Z=z+u*l;
  solid(X,Z,length,.28,5.17,6.18,'wall',theta);
  for(const y of [5.29,5.65,6.09])b(X,y,Z,length,.13,.18,0xb3b0a6,0,theta);
  const n=Math.ceil(length/1.82);
  for(let i=0;i<=n;i++){
   const t=length*(i/n-.5);
   b(X+u*t,5.65,Z+v*t,.23,1.17,.23,0xaaa598,0,theta);
   b(X+u*t,6.26,Z+v*t,.29,.12,.29,0xd7ceba,0,theta);
  }
 }
}
// Camphor-inspired branch fans and low lake-edge planting. Individual
// plants are estimates. Lianhuazhuang peony trials documented in 2021.
// https://zjnews.zjol.com.cn/zjnews/huzhounews/202105/t20210510_22506313.shtml
// A representative pair from the April 2021 introduction of six managed
// birds. https://www.sohu.com/a/459848728_120206275 . Current count unknown.
function lakePair(){
 const sphere=new T.SphereGeometry(1,15,10),ink=new T.MeshStandardMaterial({roughness:.69});
 const birds=new T.InstancedMesh(sphere,ink,48),pose=new T.Object3D();
 let index=0;
 function part(x,y,z,w,h,d,color,tilt=0){
  pose.position.set(x,y,z);pose.rotation.set(tilt,0,0);pose.scale.set(w,h,d);pose.updateMatrix();
  birds.setMatrixAt(index,pose.matrix);birds.setColorAt(index++,new T.Color(color));
 }
 part(0,.1,0,.242,.226,.518,0x25242a);
 for(const k of [-1,1]){
  part(k*.168,.175,-.06,.127,.164,.373,0x36353b,.16);
  for(let i=0;i<3;i++)part(k*(.21-.045*i),.251+i*.018,-.27,.079,.071,.27,0x48464c,.32+i*.11);
  part(k*.13,.15,-.336,.077,.04,.164,0xe4e2d9,.13);
 }
 part(0,.187,-.426,.12,.069,.196,0x292830,.27);
 const neck=new T.CatmullRomCurve3([[0,.17,.3],[0,.39,.446],[0,.63,.31],[0,.81,.355],[0,.85,.488]].map(v=>new T.Vector3(...v)));
 for(let j=0;j<=27;j++){
  const v=neck.getPointAt(j/27),r=.072-.03*j/27;
  part(0,v.y,v.z,r,r,r,0x28262b);
 }
 part(0,.854,.506,.063,.071,.096,0x201e24);
 for(const k of [-1,1])part(k*.06,.868,.528,.009,.012,.012,0xb86547);
 part(0,.833,.63,.042,.036,.097,0xcf382d,.18);
 part(0,.822,.67,.041,.032,.016,0xffdac7,.18);
 birds.count=index;
 const pair=[birds,birds.clone()];
 for(const bird of pair)S.add(bird);
 return (x,z,time)=>{
  for(const [i,bird] of pair.entries()){
   bird.visible=Math.hypot(x+48,z-210)<103;
   if(!bird.visible)continue;
   const a=time*.000091+i*.46,X=-48+5.7*Math.sin(a),Z=210-2.9*Math.sin(a)+2*Math.cos(a)+i*1.32;
   bird.position.set(X,grade(X,Z)-.122+.015*Math.sin(3*a+i+time*.002),Z);
   bird.rotation.y=Math.atan2(5.7*Math.cos(a),-2.9*Math.cos(a)-2*Math.sin(a));
  }
 };
}
const glide=lakePair();

// Park-level old tree list, not a tagged specimen map.
// https://m.thepaper.cn/newsDetail_forward_34015320
// Visual species assignments only. Keep the anchors and contacts independent
// of journal records. Sources and uncertainty in the private Qiusong receipt.
const month=new Date().getMonth()+1,fall=month===11||month===10;
const models=new Map(),foliage=new Set();
function frond(species,habit,green,autumn,aspect){
 const dormant=autumn&&(month===12||month<4);
 const geo=new T.PlaneGeometry(),canvas=document.createElement('canvas');
 canvas.width=canvas.height=384;
 const p=canvas.getContext('2d');
 let state=753;
 const r=()=>((state=state*16807%2147483647)/2147483647);
 function bladeAt(x,y,a,l,w){
  p.save();p.translate(x,y);p.rotate(a);
  const t=Math.floor(146+r()*103);
  p.fillStyle='rgb('+t+','+t+','+t+')';p.beginPath();p.moveTo(0,0);
  if(habit==='maple'){
   for(const [u,v] of [[.36,.43],[.24,1],[.58,.48],[1,0],[.58,-.48],[.24,-1],[.36,-.43]])p.lineTo(l*u,w*v);
  }else{
   p.bezierCurveTo(l*.28,-w,l*.75,-w,l,0);
   p.bezierCurveTo(l*.7,w,l*.3,w*.78,0,0);
  }
  p.fill();p.restore();
 }
 const needle=habit==='fir',compound=habit==='pinnate'||habit==='locust';
 for(let i=0;i<(dormant?22:64);i++){
  const a=i*2.4,l=42+r()*110,x=192+l*Math.cos(a),y=192+l*Math.sin(a)*.82;
  p.strokeStyle='#745b44';p.lineWidth=1.25;p.beginPath();p.moveTo(192,214);
  p.quadraticCurveTo(x,210,x,y);p.stroke();
  if(dormant)continue;
  for(let j=0;j<5;j++){
   const u=x+r()*38-19,v=y+r()*38-19,t=a+r()*2-1;
   if(needle||compound||habit==='strap'){
    const n=needle?10:habit==='locust'?7:4;
    for(let k=0;k<n;k++)for(const sign of [-1,1]){
     const f=30*k/n;
     bladeAt(u+f*Math.cos(t),v+f*Math.sin(t),t+sign*(habit==='strap'?.55:1.16),needle?11:habit==='strap'?27:14,needle?1.4:habit==='strap'?2.5:habit==='locust'?3:5);
    }
   }else for(let k=-2;k<=2;k++)bladeAt(u,v,t+k*.81,13+r()*aspect,habit==='maple'?12:habit==='nanmu'?5:7);
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 materials.set(geo,new T.MeshStandardMaterial({map,alphaTest:.4,side:T.DoubleSide,roughness:.86}));
 foliage.add(geo);models.set(species,{geo,habit,dormant,color:dormant?0xd0bfa8:fall&&autumn?autumn:green});
}
frond('Cinnamomum camphora','camphor',0x59804a,0,12);
frond('Metasequoia glyptostroboides','fir',0x76a450,0xb55c32,8);
frond('Acer buergerianum','maple',0x80a344,0xc24c2b,9);
frond('Podocarpus macrophyllus','strap',0x335e43,0,14);
frond('Gleditsia sinensis','locust',0x7c9945,0xc69a39,8);
frond('Sapindus mukorossi','pinnate',0x679244,0xd7b439,9);
frond('Celtis sinensis','hackberry',0x638643,0xc29642,8);
frond('Phoebe sheareri','nanmu',0x386943,0,20);
frond('Prunus mume','plum',0x769744,0xbb8139,6);
frond('Osmanthus fragrans','osmanthus',0x496738,0,7);
function candidate(x,z){
 if(x>=-120&&x<48&&z>=150&&z<295){
  if(z<182)return x<-85?'Phoebe sheareri':'Prunus mume';
  if(x<-92)return z<224?'Metasequoia glyptostroboides':'Gleditsia sinensis';
  if(z>252)return x<0?'Sapindus mukorossi':'Celtis sinensis';
  if(z>224)return 'Celtis sinensis';
  if(x<-55)return 'Podocarpus macrophyllus';
  return 'Acer buergerianum';
 }
 return 'Cinnamomum camphora';
}
function avenueTree(x,z,species=candidate(x,z)){
 const {geo,habit,color,dormant}=models.get(species);
 const fir=habit==='fir',tier=habit==='strap',plum=habit==='plum';
 const avenue=z>370&&x<-155, confined=z<40&&Math.abs(x)<45;
 const y=grade(x,z)-.14,h=3.2+rand()*1.67+(avenue?1:0),r=.8+rand()*.54;
 const height=fir?17+r*2:tier?6:plum?4.8:confined?h+2.6:avenue?11+r*2:habit==='maple'?8:9+r*1.5;
 const top=fir?height-.6:tier?height-.8:plum?2.2:h;
 const width=plum?.19:tier?.25:avenue?.49:.34;
 b(x,y+top/2-.11,z,width,top+.3,width,fir?0x8a5038:0x594535,0,0,0,tube);
 if(x===-19&&z===12.97){
  // The existing avenue trunk ends .04 above y+h. No species inventory.
  S.userData.westTree={x,z,lo:y-.21,top:y+h+.04};
 }else if((x===-29||x===-39)&&z===12.97){
  (S.userData.longTrees??=[]).push({x,z,lo:y-.26,top:y+h+.04});
 }else solid(x,z,width,width,y-.21,y+top,'plant');

 const saved=seed;
 const n=fir?22:tier?10:7;
 for(let i=0;i<n;i++){
  const f=i/(n-1),a=2.4*i+x,u=Math.cos(a),v=Math.sin(a);
  const breadth=fir?3.1*(1-f)+.24:tier?1.26:plum?1.45:confined?1.58:avenue?3.85:habit==='locust'?3.34:2.74;
  const d=fir||tier?breadth*r:i===0?.22:breadth*r*(1-.32*f);
  const start=fir||tier?top*(.2+.78*f):top*(.66+f*.31);
  const end=fir||tier?start+.23:i===0?height-.85:height*(.57+.31*f);
  const X=x+u*d,Z=z+v*d,Y=y+end,rise=end-start;
  b(x+u*d/2,Y-rise/2,z+v*d/2,.13,Math.hypot(d,rise),.13,0x594739,0,-a,-Math.atan2(d,rise),tube);
  const w=fir?breadth*1.22+.75:tier?2.1:plum?2.15:confined?3.55:avenue?5.75:4.31;
  const depth=fir?.99:tier?1.16:plum?1.79:habit==='locust'?2.8:confined?3.27:4.88;
  for(let j=0;j<(fir?2:4);j++)b(X,Y,Z,w*r,depth*r,1,color,j===3?1.41:j*.59-.4,a+j*1.07,.24*Math.sin(i),geo);
  if(plum&&(month===2||month===3))for(let j=0;j<14;j++){
   const t=j*2.4;
   b(X+.43*Math.cos(t),Y+.29*Math.sin(j),Z+.42*Math.sin(t),.091,.073,.096,j%3?0xfff2db:0xeba8ac,0,t,0,leaf);
  }
 }
 // Preserve downstream seeded street details across seasons.
 seed=saved;for(let j=0;j<62;j++)rand();
}
for(const [x,z] of trees)if(!insideLot(x,z))avenueTree(x,z);
// Herbaceous peonies, dormant in winter. Each stem bears divided foliage.
for(const [x,z] of [[-80,213],[-65,205],[-49,194],[-31,188],[-13,180],[8,172]]){
 if(insideLot(x,z))continue;
 avenueTree(x,z);
 for(let i=0;i<19;i++){
  const X=x+i*.33-3,Z=z+2-i*.14+rand(),Y=grade(X,Z)-.12;
  if(insideLot(X,Z))continue;
  b(X,Y,Z,.56,.39,.55,0x817c71,.4,i,.2,leaf);
  const saved=seed;
  if(month>=3&&month<=10){
   const h=month===3?.28:.62+.12*Math.sin(i);
   b(X,Y+h/2,Z,.014,h,.014,0x587440,0,0,0,tube);
   for(let j=0;j<5;j++)for(const k of [-1,0,1]){
    const t=j*2.4+k*.39;
    b(X+.113*Math.cos(t),Y+h*(.34+j*.116),Z+.113*Math.sin(t),.07,.228,.03,month===10?0x977043:0x487337,0,-t,-1.07,blade);
   }
   if(i%3&&(month===4||month===5))for(let j=0;j<12;j++){
    const a=j*2.4;
    b(X+.056*Math.cos(a),Y+h+j*.005,Z+.056*Math.sin(a),.107,.058,.092,i%2?0xd75c74:0xffd5cd,.5,a,0,leaf);
   }
  }
  seed=saved;rand();
 }
}
for(const k of [-1,1])for(const u of [9,19,29,39]){
 avenueTree(k*u,12.97);
 b(k*u,.02,12.97,1.39,.052,1.31,0x595549);
 if(u%20===9){
  const poleX=k*u+1.48;
  b(poleX,2.23,13,.095,4.5,.095,0x36403a,0,0,0,tube);
  if(u===9||u===29&&k===-1)solid(poleX,13,.095,.095,-.02,4.48,'smooth');
  b(k*u+1.48,4.52,13.51,.12,.11,1.16,0x36403a);
  b(k*u+1.48,4.44,14,.41,.14,.69,0xffe7ba,0,0,0,glow);
 }
}
// Dongfeng school. Fence follows the mapped bends at (-18,24).
for(let i=-13;i<=13;i++){
 const x=3*i,z=24+(x<-18?(-18-x)*.169:(x+18)/18);
 b(x,1.07,z,.42,2.64,.46,0xc5b59d);
 b(x,2.42,z,.56,.14,.61,tile);
 if([-12,-11,9,10,11].includes(i))continue;
 b(x+1.5,.14,z,3,.77,.32,0x928b7e);
 b(x+1.5,2.04,z,3,.07,.1,0x3d4946);
 for(let j=1;j<13;j++)b(x+j*.231,1.28,z,.044,1.62,.044,0x37443f);
 solid(x+1.5,z,3,.45,-.4,2.41);
 if(i%3===0)avenueTree(x,z+1.81);
}
// The two school wings share the street's interior generator.
b(0,-.25,39,46,.45,19,0xab5141);
b(0,-.009,41,29,.048,15.4,0x498475);
for(let j=0;j<4;j++)b(0,.003,30+j,46,.02,.064,0xe6ddc5);
for(const x of [-14,0,14])b(x,.031,41,.065,.03,15,wall);
for(const z of [33.5,48.5])b(0,.031,z,28,.03,.065,wall);
b(0,.045,41,3.58,.6,3.58,wall,0,0,0,rib);
for(const k of [-1,1]){
 b(k*14.9,1.65,41,.12,3.36,.12,0xf7f1db);
 b(k*14.1,3.22,41,1.75,.1,.1,wall);
 b(k*13.29,3.49,41,.12,1.12,1.84,0xb1c5c9);
 b(k*13,3.05,41,.46,.46,.46,0xbc471e,0,0,0,rib);
 solid(k*14.9,41,.16,.16,0,3.34);
}
// Timber stairs in the west wing, inferred. Floor at step 20 meets the deck.
for(let i=0;i<20;i++){
 const z=2-(i+.5)*.27,h=(i+1)*3.525/20;
 b(-7.02,h/2,z,1.64,h,.27,wood);
 solid(-7.02,z,1.64,.27,0,h,'tread');
 b(-6.24,h+.41,z,.06,.82,.055,dark);
 b(-6.24,h+.83,z,.095,.09,.34,wood,.578);
 solid(-6.24,z,.075,.27,h,h+.88);
}
for(const k of [-1,1]){
 solid(k*4.94,1,.13,10.5,3.52,4.27);
 solid(0,1+k*4.94,10.5,.13,3.52,4.27);
 solid(k*5.69,1,.17,3.48,3.52,6.6);
 solid(0,1+k*5.69,10.5,.17,3.52,6.6);
}
solid(0,-8,16,.32,0,7);
solid(0,10,2.46,.45,2.71,6.9);
solid(0,-6.58,2.95,1.07,0,.93,'thing');
let angle=0,last=performance.now(),move,gateHeld=false;
function rotate(){
 doors.forEach((g,i)=>{
  const k=i?1:-1,a=-k*angle;
  g.rotation.y=a;
  move?.(i,g.position.x-k*halfGate/2*Math.cos(a),g.position.z+k*halfGate/2*Math.sin(a),a);
 });
}
S.userData.bindLeaves=fn=>{move=fn;rotate()};
S.userData.animateHall=(a,b)=>{
 const [x,z]=local(a-S.position.x,b-S.position.z);
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 // Keep Sit on the lounge side of the lattice and the same side
 // of the table as the stool. The bench service checks height and reach.
 for(const [,,side,access] of S.userData.teaSeats){
  access.inside=x>5.69&&x<7.84&&z>-3.57&&z<5.61&&(z-access.tableZ)*side>0;
 }
 glide(x,z,now);
 quarter.tick(x,z,dt);
 // Retain the original two-sided approach, but let a walker pause
 // or reverse at its edge without repeatedly restarting the hinge.
 const margin=gateHeld ? .45 : 0;
 gateHeld=Math.abs(x)<2.5+margin&&Math.abs(z-sillZ)<3.6+margin;
 const target=gateHeld?1.56:0;
 const next=T.MathUtils.damp(angle,target,9,dt);
 if(next!==angle){angle=next;rotate()}
};
const name='Qiusong Hall · 虬松堂',id='1';
const labels={entry:t('usc.vestibule','Vestibule'),court:'虬松堂',west:t('davis.maps.westStair','West stairs'),east:t('usc.lobby','Lounge'),hall:t('usc.study','Study')};
const rooms=[
 ['entry',-7.8,6.7,15.6,3.1],['court',-5.6,-4.65,11.2,11.35],
 ['west',-7.8,-4.65,2.2,11.35],['east',5.6,-4.65,2.2,11.35],
 ['hall',-7.8,-7.8,15.6,3.15]
].map(([key,x,z,w,d])=>({id:key,name:labels[key],kind:'room',x,z,w,d}));
const exit={id:'qiusong-gate',kind:'exit',name:t('floor.exit','Exit'),x:0,z:sillZ,publicEntry:true,outdoors:true,to:[]};
const plans=[{building:'huzhou-qiusong',id,floorLabel:name,revision:3,y:0,partial:true,estimated:true,trainingEligible:false,
 source:'https://www.sohu.com/a/984158625_121106832',rooms,features:[exit],links:[],
 // Plan tuples are x,z,dx,dz. West opening spans -.74 to 4.48.
 glazingLines:glassByFloor[0],
 doors:[[0,sillZ,2*halfGate,0],[0,6.69,3.48,0],[0,-4.69,3.48,0],[-5.69,1.87,0,5.22],[5.69,1,0,3.48]],
 furniture:cabinets.concat(bounds.filter(q=>q[6]==='thing'&&q[4]===0&&Math.abs(q[0])<8&&q[1]>-8&&q[1]<10).map(q=>q.slice(0,4)))}];
const gallery=t('wellesley.gallery','Gallery');
const stair={kind:'stairs',id:'west-stairs',name:labels.west,x:-7,z:2.65,to:['2']};
plans[0].features.push(stair);
plans.push({...plans[0],id:'2',floorLabel:gallery,y:3.525,glazingLines:glassByFloor[1],rooms:rooms.filter(r=>r.id!=='court').map(r=>({...r,name:gallery})),doors:[],furniture:[],features:[{...stair,z:-3.5,to:['1']}]});
S.userData.mapAt=(a,b,y)=>{
 const [x,z]=local(a,b);
 const lane=quarter.mapAt(x,z,y);
 if(lane)return lane;
 const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
 if(y>=-.4&&y<6.4&&room){
  const upstairs=y>3.3;
  return {name,plans,id:upstairs?'2':id,room:upstairs?gallery:room.name,x,z,planAngle:-yaw,obstacles:[]};
 }
};
// Beyond the end of lot 2's flags (z -5.96), keeping the random
// sequence for existing trees and furniture unchanged.
for(let j=0;j<5;j++)for(let k=0;k<20;k++){
 const pitch=2.38/5;
 b(-38.5+k,-.05,-5.96-(j+.5)*pitch,.991,.1,pitch-.008,
   (j+2*k)%4===0?0xada492:0x999489);
}
for(let j=0;j<5;j++)for(let k=0;k<3;k++)
 b(-30.25+j*.625,-.05,-19.6-.52*k,.617,.1,.512,k===2?0x827c74:0xab9e8b);
// Low planted troughs against the court wall, outside both return paths.
for(const x of [-37.54,-20.46]){
 b(x,.171,-7.62,1.85,.342,.68,0x70695b);
 b(x,.358,-7.62,1.91,.046,.74,0xa09a87);
 b(x,.384,-7.62,1.79,.014,.59,0x504436);
 solid(x,-7.62,1.91,.74,0,.391,'smooth');
 for(let j=-2;j<=2;j++)bamboo(x+j*.33,-7.62,1.16+.19*((j+3)%3),.39,true);
}
// Stitch the diagonal threshold to the court's west return. Keep each
// course clipped against the shared z seam so no steps or overlapping caps.
for(let j=0;j<5;j++)for(let k=0;k<9;k++)
 b(-46.65+k*.9,-.05,-5.96-(j+.5)*.476,.893,.1,.469,(k+j)%3?0xaaa394:0x918c80);
{
 const vertices=[];
 const xyz=(x,z)=>{const [X,Z]=returnCourt.at(x,z);return [X,0,Z]};
 for(let i=0;i<8;i++){
  const l=-3+i*.75+.004,r=l+.742;
  const start=returnCourt.face,el=returnCourt.end(l),er=returnCourt.end(r);
  const n=Math.ceil(((el+er)*.5-start)/.59);
  for(let j=0;j<n;j++){
   const point=(u,end,t,g)=>xyz(u,start+(end-start)*t/n+g);
   const a=point(l,el,j,.004),b=point(r,er,j,.004);
   const c=point(l,el,j+1,-.004),d=point(r,er,j+1,-.004);
   vertices.push(...a,...c,...b,...b,...c,...d);
  }
 }
 const paving=new T.BufferGeometry();
 paving.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 paving.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
 paving.computeVertexNormals();
 materials.set(paving,materials.get(cube));
 b(0,0,0,1,1,1,0xb6afa2,0,0,0,paving);
}
// Two pruned sweet osmanthus standards, clear of the older eaves and route.
for(const [x,z,g,h] of [[-41.22,-11.37,0,2.83],[-47.73,-6.92,0,2.6]]){
 b(x,g-.115,z,.71,.23,.71,0x60533f);
 solid(x,z,.71,.71,g-.23,g,'thing');
 b(x,g+h/2-.09,z,.244,h+.18,.244,0x624936,0,0,0,tube);
 (S.userData.returnTrees??=[]).push({x,z,g,h});
 for(let i=0;i<8;i++){
  const a=i*2.4,dx=.66*Math.cos(a),dz=.66*Math.sin(a),rise=.69+.1*(i%4);
  b(x+dx/2,g+h-.67+rise/2,z+dz/2,.082,Math.hypot(.66,rise),.082,0x70513c,0,-a,-Math.atan2(.66,rise),tube);
  for(let k=0;k<3;k++)b(x+dx,g+h-.67+rise,z+dz,1.56,1.25,1,
   [0x476634,0x5d7b41,0x73924b][k],.22+k*.59,a+.55*k,.13*i,models.get('Osmanthus fragrans').geo);
 }
}
for(const {g,m,c:colors} of Object.values(groups)){
 const batch=new T.InstancedMesh(g,materials.get(g)??new T.MeshStandardMaterial(),m.length);
 m.forEach((matrix,i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,colors[i])});
 batch.castShadow=g!==pane&&!foliage.has(g);batch.receiveShadow=true;
 S.add(batch);
}
return S;
}
