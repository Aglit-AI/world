import {surveyGrounds} from './surveyGrounds.js';
import * as T from 'three';
import {miniature} from './miniatures.js';
import {box,round,createStore} from '../../../mechanics/climb/solids.js';
import {crownRadius,treeHeight} from './crown.js';

// Mar 2025 views gKIZjXjjeyQvFkYHo-xG4g and 87yV7bzdJXUUpihoLuwLKA.
// The wall follows the same lifted profile as the walking surface.
export function stoneParapets(city,offset,pt,dx,dz,half,span){
 const m=miniature(),yaw=Math.atan2(dx,dz),n=Math.ceil(2*span/.64);
 const store=offset&&(city.userData.climb??=createStore());
 const shades=[0x756d60,0x706b63,0x85796a,0x5d5b55,0x746d65,0x978977];
 for(const side of [-1,1]){
  const edge=side*(1+.135/half);
  for(let row=0;row<4;row++){
   const shift=row%2?.48:0;
   for(let j=0;j<n+(shift?1:0);j++){
    const t0=Math.max(0,j-shift)/n,t1=Math.min(n,j+1-shift)/n;
    const [a,b,c]=pt(edge,2*t0-1),[u,v,w]=pt(edge,2*t1-1);
    const len=Math.hypot(a-u,c-w),x=(a+u)/2,z=(c+w)/2,h=(b+v)/2;
    const slope=-Math.atan2(v-b,len),top=row===3;
    const color=top?0x9b9284:shades[(j*7+row*3+side+1)%6];
    m.box(color,x,h+(top?.804:.11+row*.252),z,top?.44:.38+.025*Math.sin(7*j+row),
      top?.118:.247,Math.hypot(len,v-b)-.008,slope,yaw);
    if(!row){
     m.box(0x504c46,x,h+.325,z,.326,.906,len+.015,slope,yaw);
     store?.add(box(x+offset.x,z+offset.z,.22,len/2+.005,yaw,offset.y+Math.min(b,v)-.12,
       offset.y+Math.max(b,v)+.865,'wall'));
    }
   }
  }
 }
 m.mesh(city).name='Dwinelle bridge · stone parapets';
}

// Conservative canopy peaks from scan.bin, in the campus metric frame.
// Existing model and OSM stems, streets and building buffers excluded.
// Indicative heights only. No species inference from the point cloud.
const canopy=[[204.3,-170.9,37.7],[-418,182.3,37.7],[-450.7,164.9,36.7],[-384.4,192.1,36.2],[57.7,96.4,35.9],[171.4,208.4,35.6],[97.4,-313,34.9],[-255,-309.3,34.5],[71.2,65.1,34.2],[-159.5,202.9,34],[312.3,-389.4,33.2],[-490.8,126.5,32.4],[47.3,51,31.6],[-16.1,-126.2,30.5],[22.7,-221.1,27.9],[-274.1,-424,27.7],[-138.5,-395.3,27.6],[-141.2,-410.8,27.2],[-164.9,213.5,26.5],[-136,-379.2,26.3],[100.2,13.7,25.6],[-221.9,-298.5,25.6],[-143.1,-423.3,25.5],[-277.1,-306.4,24.8],[-119.3,-364.4,23.8],[-95.7,184.3,23.8],[92.9,18.7,23.6],[-489.6,105,22.5],[-95.6,-390.4,22.5],[152.6,-3.7,22.3],[291.9,-87.7,21.8],[-294.3,-243.4,21.2],[73.5,54,21.1],[112.3,8.3,21.1],[-161.7,195,21],[259.8,221.3,20.7],[208.3,16.6,19.7],[-318.4,-236.3,19],[252.7,-130.2,18.7],[-58.4,60.4,18.3],[-288.9,-270.6,17.8],[-26.9,-123.4,17.3],[56.8,40.6,16.9],[-439.8,-208.9,16.7],[122.3,-7.1,16.6],[-381.3,-293.6,16],[-49.8,176.5,15.3],[115.5,-11.8,15.2],[-61.6,129.1,15],[8.2,-131.9,14.9],[-4.3,17.1,14.8],[-162.4,182.3,14.5],[235.4,122,14.2],[274.1,-415.2,14.2],[-353.9,-298.2,13.9],[-97.8,297.5,13.6],[-244.7,-108.3,13.5],[-83.1,13,13.3],[290.8,-144.6,13.3],[-26.7,-382.5,13.2],[-246.9,-252.5,13.1],[-78.1,133.6,12.8],[-188,-250.3,12.7],[-411.2,249.2,12.2],[-473,-34.5,11.7],[-237.4,-276,11.3],[-478.3,-149.8,11.2],[281.1,-100.1,11.1],[154.1,234.5,11],[-288.6,-293,10.9],[238.7,-148.9,10.7],[201.3,-14.4,10.6],[83.7,-198.7,10.5],[-235.7,106.1,10.2],[216.3,-416,10.2],[111.8,-27.1,10],[-270.4,-248.7,9.9],[-50.1,-376.4,9.9],[-246.5,-230.8,9.8],[-132.5,53.5,9.7],[-250.6,269.7,9.3],[17.8,2.7,8.6],[-100.5,145.6,7.7],[-79.8,-313.8,7.6]];
export function creekLandscape(city,data,ground,kit,soil,shade,offset){
 const m=miniature(false),store=offset&&(city.userData.climb??=createStore());
 const sprays=[];
 const stats=city.userData.creekPlanting={grove:0,canopy:0,rocks:0};
 // Tree groups visible from the bridge, the Grinnell oak walk and the
 // Brutus Hamilton grove. Positions within groups are estimates.
 const grove=[[-254,231,20],[-251.2,228.7,23],[-238.5,230.3,23.8],[-235,231.9,22],
 [-231,230,26],[-224.6,232.2,27],[-218,229.2,25],[68.3,89.7,22],[70.7,92.8,24],
 [73.1,95.6,20],[68.8,97.5,23],[74,90.1,19]];
 const near=(x,z,r)=>data.trees.some(([u,v])=>(x-u)**2+(z-v)**2<r*r);
 const clear=(x,z,r)=>soil(x,z,.68)&&data.treeFits(x,z,r)&&
  !data.entries?.some(({a,c,nx,nz})=>{
   const u=x-a,v=z-c,t=u*nx+v*nz;
   return t>0&&t<15&&Math.abs(u*nz-v*nx)<3.3;
  });
 for(const [x,z,h] of grove){
  if(near(x,z,2.7)||!clear(x,z,3.1))continue;
  const y=ground(x,z),r=h*.018;
  // Long clear bole, fluted foot and radial sprays. Keep canopy above the path.
  m.rod(0x674432,[x,y-.24,z],[x,y+h*.76,z],r,true);
  m.rod(0x704437,[x,y+h*.64,z],[x,y+h*.976,z],r*.68,true);
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6,ux=Math.cos(a)*r,uz=Math.sin(a)*r;
   m.rod(j%2?0x58392c:0x805138,[x+ux*.967,y,z+uz*.967],
    [x+ux*.71,y+h*.55,z+uz*.71],.034+.014*Math.cos(a*3),true);
  }
  for(let i=0;i<8;i++){
   const a=i*.7854;
   m.rod(i%2?0x55392b:0x754834,[x+Math.sin(a)*r,y-.12,z+Math.cos(a)*r],
    [x+Math.sin(a)*.12,y+2.7,z+Math.cos(a)*.12],r*.44,true);
  }
  for(let i=0;i<61;i++){
   const t=i/61,a=i*2.4+x,d=(1.7+.5*Math.sin(11*a))*(1-.84*t),u=Math.cos(a)*d,v=Math.sin(a)*d;
   const b=y+h*(.32+.65*t);
   m.rod(0x594132,[x,b+.18,z],[x+u,b,z+v],.065,true);
   sprays.push([x,b+.18,z,a,d,i]);
  }
  kit.trunk(x,y,z,r,h*.75,'Coast redwood','pine');
  data.trees.push([x,z,h]);shade.push({x,z,r:2.8,s:.65});stats.grove++;
 }
 towerGrounds(m,ground,kit,data,shade,sprays,store,offset);
 birgePines(city,m,ground,kit,data,shade);
 collegeFountain(m,ground,store,offset);
 // Macchi Bears garden. Keep the north side open for viewing.
 const az=.30,c=Math.cos(az),sn=Math.sin(az),base=ground(-80,-218.4);
 for(let i=0;i<20;i++){
  const a=(i-9.5)*.34,x=-80+a*c,z=-218.4-a*sn;
  m.box(i%2?0xa8a8a0:0xb8b8b1,x,base-.083,z,.336,.18,2.66,0,az);
  const u=x+1.57*sn,v=z+1.57*c;
  m.box(0x425827,u,base+.49,v,.36,1,.63,0,az);
  for(let j=0;j<7;j++)m.bead([0x60753a,0x526b32,0x768746][j%3],u+.12*Math.sin(j),base+.86+.07*Math.sin(i*3+j),v+.21*Math.cos(j),.215,.205,.19,j);
  store?.add(box(offset.x+u,offset.z+v,.17,.33,az,offset.y+base-.14,offset.y+base+1.02,'wall'));
 }
 surveyGrounds(city,data,ground,kit,shade,m,store,offset,near,clear,soil);
 for(const [x,z,h] of [[-435.4,143.4,11],[-417.1,142.5,16.5],[-422.4,158.5,23],[-423.2,131.9,14],...canopy]){
  if(near(x,z,5.3))continue;
  const key=h>14?'tree_twisted_b':'tree_round_b',scale=Math.min(1.72,h/treeHeight[key]);
  const radius=Math.min(5.6,scale*crownRadius[key]),w=radius/crownRadius[key];
  if(!clear(x,z,radius+.85))continue;
  kit.put(key,x,ground(x,z)-.15,z,x*2.17,w,scale,w,x%2>0?'#749d52':'#588354');
  data.trees.push([x,z,scale*treeHeight[key]]);shade.push({x,z,r:radius,s:.62});stats.canopy++;
 }
 // Grinnell approach boulders and the edge of the creek path. No temporary
 // construction barriers. Keep the sculpture approach and path clear.
 for(const [x,z,r] of [[-439.4,140.1,.53],[-438.1,140.6,.48],[-436.9,141.5,.6],
  [-435.6,142,.44],[-235.5,233.6,.42],[-250,231.7,.39],[-252.5,230.6,.31]]){
  if(!soil(x,z,r+.16)||near(x,z,r+.64))continue;
  const y=ground(x,z);
  m.bead(0x837b70,x,y+.11,z,r,.65*r,r*.81,x);
  store?.add(round(x+offset.x,z+offset.z,r*.85,y+offset.y-.2,y+offset.y+.11+.59*r,'wall'));stats.rocks++;
 }
 // Low evergreen sprays behind Waldorf and the planted edge beside Anthony.
 for(const [x,z,length,yaw] of [[69.6,85.8,4.3,.1],[71,88,3,1.25],[-24.4,161,3,1.24],[-249,234.4,5,1.58]]){
  for(let i=0;i<length*2;i++){
   const t=i*.5-length/2,u=x+t*Math.sin(yaw),v=z+t*Math.cos(yaw);
   if(!soil(u,v,.38)||near(u,v,.9))continue;
   const y=ground(u,v);
   for(let j=0;j<9;j++){
    const a=j*2.4+i,d=.18+.24*Math.sin(a*4)**2;
    m.bead([0x406336,0x557838,0x6b8944][j%3],u+d*Math.sin(a),y+.22+.13*Math.cos(a*2),v+d*Math.cos(a),.235,.26,.37,a);
   }
  }
 }
 addBoughs(city,sprays);
 m.mesh(city).name='Strawberry Creek · redwood groves and trail boulders';
}

// One shared, folded spray for the whole stand. The central blade dips
// under its own weight, with irregular lateral fans and rising tips.
function addBoughs(city,rows){
 if(!rows.length)return;
 const pos=[],colors=[],idx=[],tint=new T.Color();
 function point(x,y,z,c){
  pos.push(x,y,z);tint.set(c);colors.push(tint.r,tint.g,tint.b);
 }
 function fan(x,y,z,dx,dy,dz,w,lift){
  const n=pos.length/3;
  for(let j=0;j<=5;j++){
   const t=j/5,k=w*Math.sin(Math.PI*t)**.57*(j%2?.79:1);
   const u=x+t*dx,h=y+dy*t-lift*Math.sin(Math.PI*t),v=z+t*dz;
   point(u-dz*k,h-.09*k,v+dx*k,0x76998b);
   point(u,h+.04,v,0xe3ead1);
   point(u+dz*k,h-.13*k,v-dx*k,0x9db897);
   if(j)for(let a=n+j*3-3;a<n+j*3-1;a++)idx.push(a,a+1,a+3,a+3,a+1,a+4);
  }
 }
 fan(0,0,0,1.25,.03,0,.18,.18);
 for(let i=0;i<6;i++)for(const s of [-1,1]){
  const t=.08+i*.164+(s>0?.028:0),l=(1-t*.66)*(.56+.09*Math.sin(i*7+s));
  fan(t,-.12*Math.sin(t*2.7),0,.31,-.14+.21*Math.sin(i*1.8+s),s*l,.34,.13);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const sprays=new T.InstancedMesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),rows.length);
 const transform=new T.Object3D();
 rows.forEach(([x,y,z,a,d,i,kind],j)=>{
  transform.position.set(x,y,z);transform.rotation.set(.21*Math.sin(i),-a,kind===3?.36:kind===2?-.12:.19*Math.cos(i*2),'YXZ');
  transform.scale.set(d,kind?.54:.92+.42*Math.sin(i*4),d);transform.updateMatrix();
  sprays.setMatrixAt(j,transform.matrix);
  sprays.setColorAt(j,tint.set([0x38705a,0x56804c,0x48735a,0x3b674e][i%4]));
 });
 sprays.name='Campus conifers · evergreen sprays';sprays.receiveShadow=true;city.add(sprays);
}

// Tower inventory from Berkleaf. Branch envelopes estimated from the
// esplanade views. Narrow evergreen fans and high open pine scaffolds.
function towerGrounds(m,ground,kit,data,shade,sprays,store,offset){
 const inventory=[[-0.3, 17.54, 13.72, "American Arborvitae"], [-10.35, 11.59, 7.62, "Western Red Cedar"], [-10.35, -12.19, 13.72, "American Arborvitae"], [0.37, 32.82, 25.91, "Canary Island Pine"], [14.46, 13.71, 13.72, "American Arborvitae"], [6.41, -17.71, 13.72, "American Arborvitae"], [19.15, 2.67, 12.19, "Western Red Cedar"], [11.77, -11.76, 12.19, "Western Red Cedar"], [-8.34, 19.23, 13.72, "Western Red Cedar"], [-7.67, 27.73, 21.95, "Canary Island Pine"], [-1.63, 29.85, 7.32, "Canary Island Pine"], [21.16, 25.6, 24.38, "Canary Island Pine"], [-7.0, 30.28, 21.95, "Canary Island Pine"], [16.46, 26.88, 26.82, "Canary Island Pine"], [-17.06, -9.22, 7.62, "Western Red Cedar"], [-14.38, -2.0, 7.92, "Western Red Cedar"], [21.16, 12.02, 9.14, "Western Red Cedar"], [18.47, 18.39, 22.86, "Canary Island Pine"], [17.8, 21.78, 30.48, "Canary Island Pine"], [11.1, -19.41, 10.06, "Western Red Cedar"], [23.16, 19.66, 24.38, "Canary Island Pine"], [21.16, 16.26, 30.48, "Canary Island Pine"]];
 for(const [x,z,h,name] of inventory){
  const pine=name==='Canary Island Pine',west=name==='Western Red Cedar';
  const y=ground(x,z),r=pine?.37:.19,base=pine?.57:west?.18:.085;
  if(data.onSteps?.(x,z)||!data.treeFits(x,z,.85))continue;
  m.rod(0x674135,[x,y-.25,z],[x,y+h*.78,z],r,true);
  m.rod(0x714a38,[x,y+h*.72,z],[x,y+h*.986,z],r*.61,true);
  for(let j=0;j<9;j++){
   const a=j*6.283/9,u=r*Math.cos(a),v=r*Math.sin(a);
   m.rod(j%2?0x583c32:0x90684d,[x+u,y-.14,z+v],[x+.7*u,y+h*.54,z+.7*v],r*.125,true);
  }
  const count=pine?42:58;
  for(let j=0;j<count;j++){
   const t=j/count,a=x+2.39996*j+.14*Math.sin(z*j),du=Math.cos(a),dv=Math.sin(a);
   const l=(pine?3.45:west?1.85:1.45)*(.83+.17*Math.sin(j*4))*(pine?.48+.62*Math.sin(t*3.14):Math.pow(1-t,.58));
   const b=y+h*(base+t*(.982-base)),rise=pine?.91+.5*Math.sin(j*8):west?-.21:.34;
   const q=[x+du*l*.73,b+rise,z+dv*l*.73];
   m.rod(0x674839,[x,b,z],q,(pine?.102:.052)*(1-.55*t),true);
   for(const s of [-1,1]){
    const angle=a+s*.39,dist=l*(pine?.54:.69);
    sprays.push([x+du*l*.38,b+rise*.54,z+dv*l*.38,angle,dist,j,pine?1:west?2:3]);
   }
   if(pine)m.bead(j%2?0x486740:0x547347,...q,l*.44,.64,l*.36,-a);
  }
  kit.trunk(x,y,z,r,.73*h,name,'pine');
  data.trees.push([x,z,h]);shade.push({x,z,r:pine?4.2:2.1,s:.59});
 }
 // Long hedge against the downhill stone curb, March 2025 KLpFUIC4YVQAm8jAYsDxcQ.
 for(const side of [-1,1])for(let i=0;i<15;i++){
  const t=4+i*.72,x=-22.4+side*t*.296,z=6.3+side*t*.955,y=ground(x,z);
  if(data.onSteps?.(x,z))continue;
  m.box(0xbcb4a3,x,y+.13,z,.42,.68,.73,0,.3);
  store?.add(box(x+offset.x,z+offset.z,.21,.365,.3,y+offset.y-.25,y+offset.y+.47,'wall'));
  for(let j=0;j<7;j++){
   const u=x+.42+.48*Math.sin(j*4+i),v=z+.39*Math.cos(j*7+i);
   m.bead([0x365c41,0x446846,0x55794b][j%3],u,y+.58+.21*Math.sin(i+j),v,.56,.45,.41,j);
  }
 }
}
// March 2025, College and Bancroft, KvNFzGGVXkKrDKWanBJRaw.
// Splayed apron over the sloping lawn and a continuous circular coping.
function collegeFountain(m,ground,store,offset){
 const x=279.4,z=284.5,y=ground(x,z),tau=2*Math.PI;
 const ring=(r,s,a,b,color)=>m.surface(72,1,(u,v)=>{
  if(b>a)v=1-v;
  const d=r+(s-r)*v;
  return [x+Math.cos(-u*tau)*d,y+a+(b-a)*v,z+Math.sin(-u*tau)*d,color];
 });
 for(let j=0;j<3;j++){
  const r=4.87-.32*j,h=.115+j*.115;
  ring(r,r,j?h-.119:-.98,h,0x9c8c7d);
  ring(r-.335,r,h,h,0xcbbca6);
  store?.add(round(offset.x+x,offset.z+z,r,offset.y+y-1,offset.y+y+h,'wall'));
 }
 ring(0,4.0,.345,.345,0xc6b69d);
 ring(3.12,3.12,.345,.897,0x938675);
 ring(3.12,3.09,.897,.94,0xcbbda7);
 ring(2.62,3.09,.94,.94,0xdbccb5);
 ring(2.62,2.62,.94,.55,0x796e60);
 ring(0,2.62,.68,.68,0x52777a);
 store?.add(round(offset.x+x,offset.z+z,3.12,offset.y+y-.3,offset.y+y+.94,'wall'));
 for(let i=0;i<12;i++){
  const a=i*tau/12,u=x+.65*Math.cos(a),v=z+.65*Math.sin(a);
  m.rod(0x49534e,[u,y+.65,v],[u,y+.84,v],.047);
  for(let k=0;k<7;k++){
   const t=k/7,l=(k+1)/7,p=s=>[u+.15*s*Math.cos(a),y+.8+(1.06+.19*Math.sin(i*2))*s-.23*s*s,v+.15*s*Math.sin(a)];
   m.rod(k%2?0x9ccecf:0xc8e3e2,p(t),p(l),.024,true);
  }
  for(let j=0;j<3;j++)m.bead(0xc7e2e2,u+.14*Math.sin(i+j),y+1.55+.19*Math.sin(j*7+i),v+.15*Math.cos(i+j),.028,.064,.028);
 }
}
// Birge Hall, beside South Hall Road. Street views 8DoZ2zl_80a15l-NEMc8SQ
// and CIABIhAI-_psSMO7lDlwSRQ5VSIF. Berkleaf DBH inches and stem points.
// The third stem had fallen outside the 34 m tower selection circle.
// Survey returns peak near 31 m, with a wide shoulder at 18–24 m.
function birgePines(city,m,ground,kit,data,shade){
 const tips=[];
 for(const [x,z,h,dbh,lean,drift,start] of [
  [25.85,-24.5,30.8,21,-.94,.37,4.4],
  [23.84,-21.53,31.35,28,-1.64,-.85,2.85],
  [26.52,-18.98,28.94,24,-1.08,.85,5.3]
 ]){
  const y=ground(x,z),r=dbh*.0127;
  const rnd=i=>.5+.5*Math.sin(i*73.17+z*17.5+Math.cos(i*8.34)*8);
  const axis=t=>[x+lean*t+.33*Math.sin(7*t)*t,y+h*t,z+drift*t+.23*Math.sin(11*t)*t];
  const radius=t=>r*(1.06-.59*t-.43*t*t+.28*Math.exp(-47*t));
  m.surface(32,62,(u,t)=>{
   const [px,py,pz]=axis(t),a=6.283185*u+.08*Math.sin(11*t+x);
   const groove=.55*Math.sin(a*11+4*t)+.35*Math.cos(7*a+14*t)+.1*Math.sin(41*t+a);
   const d=radius(t)*(1+.084*groove+.29*Math.exp(-84*t));
   const bark=[0x443228,0x594335,0x745444,0x876552];
   return [px+d*Math.cos(a),py-(t===0?.21:0),pz+d*Math.sin(a),bark[Math.min(3,Math.floor((1+groove)*2))]];
  });
  tips.push([axis(.982),x,.79,.7],[axis(.969),z,.88,.58]);
  for(let i=0;i<58;i++){
   const t=(start+(h-start-1.24)*(i+.33*rnd(i))/58)/h;
   const [u,b,v]=axis(t),a=i*2.399+z+.5*rnd(i+8),c=Math.cos(a),s=Math.sin(a);
   const width=1.1+4.1*Math.sin(Math.PI*Math.pow(t,1.57));
   let len=width*(.56+.52*rnd(i*3));
   // Keep the outer sprays off the slanted west facade.
   if(c-.285*s>0)len=Math.min(len,(27.5+.285*(v+26.4)-u)/(c-.285*s));
   const lift=t<.47?rnd(i+15)*1.4-.55:(.36+1.46*rnd(i+8))*Math.min(1,(1-t)*5);
   const point=(d,side=0,up=0)=>[u+c*d*len-s*side,b+lift*d-.36*Math.sin(d*Math.PI)+up,v+s*d*len+c*side];
   const elbow=point(.48,.18*Math.sin(i)),end=point(.91);
   const w=(.075+.058*rnd(i+41))*(1-.54*t);
   m.rod(0x543e32,[u,b,v],elbow,w,true);
   m.rod(0x624637,elbow,end,w*.68,true);
   const density=t<.45?3:t<.68?5:8;
   for(let j=0;j<density;j++){
    const n=i*29+j,dir=j%2?1:-1,d=.53+.49*rnd(n+11);
    const side=dir*(.14+.76*rnd(n))*Math.min(1,len*.38);
    const p=point(d,side,.94*rnd(n+7)-.17);
    m.rod(0x5e4737,j%3?elbow:end,p,.029,true);
    const scale=(.53+.56*rnd(n+14))*(t<.4?.81:1);
    tips.push([p,a+j*2.4,scale,rnd(n+2)]);
   }
  }
  kit.trunk(x,y,z,r,h*.76,'Canary Island Pine','pine');
  data.trees.push([x,z,h]);shade.push({x,z,r:5,s:.61});
 }
 // Bent, tapered needle clusters. Shared geometry, varied per branch.
 const pos=[],idx=[],colors=[];
 for(let i=0;i<94;i++){
  const a=i*2.4,c=Math.cos(a),s=Math.sin(a),y=1.44*i/94-.56,l=Math.sqrt(1-y*y)*(.85+.15*Math.sin(i*7));
  const first=pos.length/3;
  for(let j=0;j<4;j++){
   const d=j/3,w=[.045,.094,.056,.001][j],k=l*d*(.83+.18*Math.sin(i*7.32));
   for(const sign of [-1,1]){
    pos.push(c*k-sign*w*s,y*d-.32*d*d+.05*sign*d,s*k+sign*w*c);
    colors.push(.53+.36*d,.62+.37*d,.51+.28*d);
   }
   if(j){const n=first+j*2;idx.push(n-2,n-1,n,n,n-1,n+1)}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 const needles=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),tips.length);
 const o=new T.Object3D(),color=new T.Color();
 tips.forEach(([p,a,d,f],i)=>{
  o.position.set(...p);o.rotation.set(.23*Math.sin(a),a,.38*(f-.5));
  o.scale.set(d,d*1.18,d*.86);o.updateMatrix();needles.setMatrixAt(i,o.matrix);
  needles.setColorAt(i,color.set([0x557640,0x759448,0x436639,0x618444,0x48633c][i%5]));
 });
 needles.name='Birge Hall · Canary Island pine needles';needles.receiveShadow=true;city.add(needles);
}
