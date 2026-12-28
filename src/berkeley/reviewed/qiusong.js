// Qiusong Hall, 127 Jianshe Road, Huzhou. Site study, 2026-12-28.
// https://www.sohu.com/a/984158625_121106832 (2026-02-05, three views)
// Street bearing from OpenStreetMap contributors via OpenFreeMap 14/13658/6714.
// Approximate block opposite No. 134. No surveyed parcel, stair or room plan.
// Bay rhythm, art display, tea settings, adjoining street frontage inferred.
// Local +Z points out through the gate. All dimensions in metres.
import * as T from 'three';
import {box} from '../../climb/solids.js';
import {t} from '../../i18n.js';

const yaw=-Math.atan2(53,56),c=Math.cos(yaw),s=Math.sin(yaw);
const local=(x,z)=>[x*c-z*s,x*s+z*c];
const world=(x,z)=>[x*c+z*s,z*c-x*s];
const footprint=[[-8,-8],[8,-8],[8,10],[-8,10]].map(p=>world(...p));
export default {footprint,yaw};
// Supplemental footprints can have their centre outside the compound.
// Clip each actual edge against the new walls and keep the street unmasked.
export function covers(h,cx,cz){
 const ring=h.rim?.[0];
 if(!ring?.length||Math.abs(h.x-cx)>150||Math.abs(h.z-cz)>150)return false;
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
 return overlaps(-8.1,8.1,-8.1,10.4)||overlaps(-34,34,-3,9.25);
}
export function paved(a,b){
 const [x,z]=local(a,b);
 return Math.abs(x)<36&&z>=-9&&z<14;
}
export function surface(a,b,y){
 const [x,z]=local(a,b);
 if(Math.abs(x)<36&&z>=-9&&z<14)return y;
}
export function contacts(node,store,origin,cx,cz,floor){
 const X=origin.x+cx,Z=origin.z+cz,Y=origin.y+floor;
 for(const [x,z,w,d,lo,hi,kind] of node.userData.bounds){
  const [u,v]=world(x,z);
  store.add(box(X+u,Z+v,w/2,d/2,yaw,Y+lo,Y+hi,kind==='tread'?'thing':kind,
    kind==='tread'?{stair:true,noGrip:true}:hi<6.8?{noGrip:true}:null));
 }
 const leaves=[-1,1].map(k=>store.add(box(X+k*.96*c+10.12*s,Z-k*.96*s+10.12*c,.48,.05,yaw,Y,Y+2.72,'smooth',{noGrip:true,sweepRadius:2})));
 node.userData.bindLeaves((i,x,z,theta)=>{
  const [u,v]=world(x,z),q=leaves[i];
  q.x=X+u;q.z=Z+v;q.c=Math.cos(yaw+theta);q.s=Math.sin(yaw+theta);
 });
}
export function sculpt(){
 const S=new T.Group(),bounds=[];
 S.rotation.y=yaw;
 S.userData.bounds=bounds;
 const solid=(x,z,w,d,lo=0,hi=3.3,kind='wall')=>bounds.push([x,z,w,d,lo,hi,kind]);
let seed=45,rand=()=>((seed=seed*16807%2147483647)/2147483647),groups={},cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(.5,.5,1,9),leaf=new T.IcosahedronGeometry(.5),o=new T.Object3D(),wood=0x613622,dark=0x35251e,wall=0xf1e7d6,tile=0x393d40,stone=0xac9180
function b(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,g=cube){o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();let a=groups[g.id]??={g,m:[],c:[]};a.m.push(o.matrix.clone());a.c.push(new T.Color(c).multiplyScalar(.83+rand()*.26))}
function label(t,x,y,z,w,h,bg,fg){let a=document.createElement('canvas');a.width=512;a.height=512*h/w;let ctx=a.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,512,a.height);ctx.fillStyle=fg;ctx.font='bold '+Math.min(512/t.length,a.height*.86)+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,256,a.height/2);let m=new T.CanvasTexture(a);m.colorSpace=T.SRGBColorSpace;let p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:m}));p.position.set(x,y,z);S.add(p)}
b(0,-.51,2.5,72,1,23,0x817a6f)
for(let i=-12;i<12;i++)for(let j=-9;j<14;j++)b(i+.5,-.05,j+.5,.991,.1,.991,0xb3afa3)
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
for(let k of [-1,1]){
b(k*8,3.55,1, .32,7.1,18,wall)
b(k*4.62,3.45,10,6.8,6.9,.43,wall)
b(k*4.62,.32,10.24,6.8,.64,.1,0x837a70)
for(let i of [2.7,5.8])for(let y of [1.95,5.2]){
let x=i*k;b(x,y,10.25,1.13,1.97,.16,dark);b(x,y,10.35,.91,1.73,.06,0x30302e)
for(let j=-2;j<=2;j++)b(x+j*.16,y,10.4,.045,1.8,.05,wood)
for(let j of [-1,1])b(x,y+j*.93,10.4,1.39,.13,.27,stone)
for(let j=0;j<3;j++)b(x,y+1.07+j*.105,10.4,1.42+j*.13,.115,.32+j*.14,tile)}
b(k*1.1,1.8,10.24,.28,3.6,.4,stone)
for(let i=0;i<17;i++){let x=k*(3+rand()*4.6),z=10.8+rand()*.65,h=1.4+rand()*2.4;b(x,h/2,z,.038,h,.038,0x697042);for(let j=0;j<18;j++)b(x+rand()*.6-.3,h-rand()*1.4,z+rand()*.44,.16,.52,.09,rand()>.4?0x667531:0x89944c,rand(),rand(),rand()*2-1,leaf)}
}
b(0,5.18,10,2.46,3.45,.43,wall);b(0,3.18,10.25,2.42,.94,.4,stone);label('堂 松 虬',0,3.21,10.46,2.05,.69,'#715848','#241e19')
b(0,6.94,10,16.35,.16,.65,tile);for(let i=-8;i<8;i+=.18)b(i,7.06,10,.13,.7,.13,tile,Math.PI/2,0,0,tube)
let doors=[]
for(let k of [-1,1]){let g=new T.Group();S.add(g);g.position.set(k*.96,0,10.12);doors.push(g)
function add(geo,x,y,z,c){let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);m.castShadow=true;g.add(m)}
for(let j=0;j<6;j++)add(new T.BoxGeometry(.158,2.72,.1),-k*(j+.5)*.16,1.36,0,0x241c19)
add(new T.TorusGeometry(.088,.019,8,24),-k*.81,1.21,.116,0xb18b54);add(new T.SphereGeometry(.064),-k*.81,1.3,.085,0xbf995a)}
b(0,3.5,-8,16,7,.32,wall)
for(let dir of [-1,1]){roof(0,7.5,dir*7+1,17,5.8);roof(dir*6.85,7.33,1,11,4.36,true)
for(let side of [true,false]){
let p=(u,y,v,w,h,d,c,g)=>b(side?dir*v:u,y,side?1+u:1+dir*v,side?d:w,h,side?w:d,c,0,0,0,g)
if(side&&dir===-1){
 // Cut the stairwell in the gallery deck and its contact together.
 for(const [x,z,w,d] of [[-6.85,-3.95,4.3,1.1],[-6.85,4.25,4.3,4.5],[-5.45,-.7,1.5,5.4]]){
  b(x,3.42,z,w,.21,d,wood);solid(x,z,w,d,3.315,3.525,'thing');
 }
}else p(0,3.42,7,side?11:16,.21,4.3,wood)
for(let j=0;j<2;j++){
let y=j*3.38
p(0,y+3.21,4.96,11,.3,.27,dark)
for(let i=-3;i<=3;i++){
let u=i*1.74;if(j===0&&(i===0||side&&dir===-1&&i===1))continue;p(u,y+1.61,4.97,.2,3.22,.2,wood,tube);p(u,y+.13,4.97,.32,.26,.32,0x807970,tube)
if(i===3||(Math.abs(u+.87)<1&&j===0))continue
u+=.87;p(u,y+1.56,5.69,1.75,3.18,.1,wood);p(u,y+1.96,5.6,1.56,1.97,.11,0x362c25)
for(let q=-4;q<=4;q++)p(u+q*.174,y+1.94,5.52,.043,2,.07,0x97552c)
for(let q of [1,1.16,1.5,2.37,2.73,2.9])p(u,y+q,5.51,1.6,.044,.08,0xa3673c)
for(let q of [-1,1])p(u+q*.44,y+.52,5.58,.69,.71,.15,0x754529)
if(j){p(u,y+.84,4.94,1.75,.09,.12,wood);for(let q=-4;q<=4;q++)p(u+q*.18,y+.43,4.94,.05,.82,.05,wood)}
}}}}
for(let k of [-1,1]){
b(k*3.6,1.45,-6.95,.18,2.9,2.1,wood);b(k*3.45,1.5,-7.72,2.7,3,.28,wood)
b(k*2.9,.4,-2,.86,.8,.86,0x596866,0,0,0,tube)
for(let j=0;j<10;j++){let x=k*2.9+rand()*.46-.23,h=2+rand()*2;b(x,h/2,-2,.04,h,.04,0x697544)
for(let q=0;q<26;q++)b(x+rand()*.98-.49,h-rand()*1.7,-2+rand()*.72-.36,.21,.48,.14,rand()>.5?0x54743b:0x8b9a45,rand(),rand(),rand()*3,leaf)}
b(k*1.28,.42,-6.92,.105,.84,.105,dark);b(k*1.28,.42,-6.22,.105,.84,.105,dark)}
b(0,.87,-6.58,2.95,.12,1.07,wood);b(0,.94,-6.55,1.44,.012,.53,wall)
for(let i=-1;i<=1;i++){b(i*1.12,1.94,-7.79,.87,2.17,.05,wood);b(i*1.12,1.94,-7.74,.72,1.95,.025,wall);for(let q=0;q<22;q++)b(i*1.12+rand()*.46-.23,1.51+rand()*.8,-7.71,.19,.27,.01,0x646555,0,0,rand()*3,leaf)}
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
 if(k>0)solid(k*6.85,1,4.3,11,3.315,3.525,'thing');
 solid(0,1+k*7,16,4.3,3.315,3.525,'thing');
 solid(0,1+k*7,17,5.8,6.26,6.6,'roof');
 solid(k*6.85,1,4.36,11,6.43,6.73,'roof');
 // Tea tables and porcelain cups, accessible on the court side.
 for(const z of k>0?[-1.4,3.4]:[]){
  const x=k*6.91;
  b(x,.72,z,1.14,.09,.78,wood);
  solid(x,z,1.14,.78,0,.77,'thing');
  for(const side of [-1,1]){
   for(const edge of [-1,1])b(x+.46*edge,.35,z+.31*side,.068,.7,.068,dark);
   b(x,.24,z+.87*side,.42,.48,.42,wood,0,0,0,tube);
   solid(x,z+.87*side,.42,.42,0,.48,'thing');
   b(x,.82,z+.22*side,.115,.11,.115,0xcee0ce,0,0,0,tube);
  }
  b(x,.87,z,.23,.21,.23,0x925335,0,0,0,tube);
 }
 // Display cases either side of the entry and hanging silk lanterns.
 for(let n=0;n<3;n++){
  const x=k*(2.2+1.58*n);
  b(x,1.15,9.49,1.45,2.3,.4,wood);
  solid(x,9.49,1.45,.4,0,2.3);
  for(let j=0;j<4;j++){
   b(x,.3+j*.55,9.21,1.47,.07,.23,dark);
   for(let r=0;r<9;r++)b(x-.57+r*.14,.5+j*.55,9.22,.115,.29+.1*rand(),.19,[0x385462,0xa97143,0x94463c][(r+j)%3]);
  }
 }
 for(const z of [-3,1,5,8.5]){
  const x=k*(z>6?1.48:4.6);
  b(x,2.95,z,.026,.55,.026,dark);
  b(x,2.59,z,.36,.49,.36,0xcc4d28,0,0,0,tube);
  for(const h of [2.34,2.84])b(x,h,z,.29,.07,.29,0xb28743,0,0,0,tube);
 }
 for(let i=0;i<3;i++){
  const x=k*(14+8*i),h=5.8+i*.54,front=9.3-i*.58;
  b(x,h/2,front-6,7.85,h,12,i===1?0xb6a99a:wall);
  solid(x,front-6,7.85,12,-.6,h);
  roof(x,h+1.15,front-6,7.94,12.38);
  for(const u of [-2.5,0,2.5]){
   b(x+u,1.39,front+.08,2.18,2.78,.17,wood);
   b(x+u,1.66,front+.19,1.97,1.88,.06,0x3c4742);
   b(x+u,h-1.46,front+.09,1.51,1.97,.15,dark);
   for(let j=-2;j<=2;j++){
    b(x+u+j*.32,1.66,front+.24,.046,1.91,.07,wood);
    b(x+u+j*.25,h-1.46,front+.18,.055,1.98,.07,wood);
   }
   b(x+u,h-.4,front+.19,1.8,.13,.58,tile);
  }
  b(x,3.14,front+.42,7.82,.17,1.32,tile,.19);
  solid(x,front-6,7.94,12.38,h,h+1.1,'roof');
  const a=x+2.6;
  b(a,2,12,.26,4,.26,0x604837,0,0,0,tube);
  solid(a,12,.26,.26,0,4,'plant');
  for(let j=0;j<20;j++)b(a+rand()*2.8-1.4,3.3+rand()*1.7,12+rand()*2-1,2.2,1.95,2.1,j%2?0x687f42:0x83944a,rand(),rand(),0,leaf);
 }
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
let angle=0,last=performance.now(),move;
function rotate(){
 doors.forEach((g,i)=>{
  const k=i?1:-1,a=-k*angle;
  g.rotation.y=a;
  move?.(i,g.position.x-k*.48*Math.cos(a),g.position.z+k*.48*Math.sin(a),a);
 });
}
S.userData.bindLeaves=fn=>{move=fn;rotate()};
S.userData.animateHall=(a,b)=>{
 const [x,z]=local(a-S.position.x,b-S.position.z);
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 const target=Math.abs(x)<2.5&&Math.abs(z-10.12)<3.6?1.56:0;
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
const exit={id:'qiusong-gate',kind:'exit',name:t('floor.exit','Exit'),x:0,z:10,publicEntry:true,outdoors:true,to:[]};
const plans=[{building:'huzhou-qiusong',id,floorLabel:name,revision:1,y:0,partial:true,estimated:true,trainingEligible:false,
 source:'https://www.sohu.com/a/984158625_121106832',rooms,features:[exit],links:[],
 doors:[[0,10,1.92,0],[0,6.69,3.48,0],[0,-4.69,3.48,0],[-5.69,1.87,5.22,Math.PI/2],[5.69,1,3.48,Math.PI/2]],
 furniture:bounds.filter(q=>q[6]==='thing'&&q[4]===0).map(q=>q.slice(0,4))}];
const gallery=t('wellesley.gallery','Gallery');
const stair={kind:'stairs',id:'west-stairs',name:labels.west,x:-7,z:2.65,to:['2']};
plans[0].features.push(stair);
plans.push({...plans[0],id:'2',floorLabel:gallery,y:3.525,rooms:rooms.filter(r=>r.id!=='court').map(r=>({...r,name:gallery})),doors:[],furniture:[],features:[{...stair,z:-3.5,to:['1']}]});
S.userData.mapAt=(a,b,y)=>{
 const [x,z]=local(a,b);
 const room=rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
 if(y>=-.4&&y<6.4&&room){
  const upstairs=y>3.3;
  return {name,plans,id:upstairs?'2':id,room:upstairs?gallery:room.name,x,z,planAngle:-yaw,obstacles:[]};
 }
};
for(const {g,m,c:colors} of Object.values(groups)){
 const batch=new T.InstancedMesh(g,new T.MeshStandardMaterial(),m.length);
 m.forEach((matrix,i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,colors[i])});
 batch.castShadow=batch.receiveShadow=true;
 S.add(batch);
}
return S;
}
