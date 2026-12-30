import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';

// OpenFreeMap 14/2616/6335. Simplified outer rims of 56959983 and
// 56959103 with a small setback on the land side. Rail style inferred.
// https://www.sfzoo.org/daily-animal-experiences/
const otterRim=[[3197,843],[3200,839],[3214,843],[3215,851],[3220,854],
  [3220,861],[3217,866],[3211,867],[3206,863],[3207,854],[3204,850],[3197,846]];
// OpenFreeMap 3828184342 beside the historical Hippo marker 3828184322.
// https://cincinnatizoo.org/wp-content/uploads/2023/01/CZBG_AnnualReport_2021-22.pdf#page=11
const hippoRim=[[3381,1007],[3389,1008],[3401,1012],[3402,1023],[3395,1042],
  [3388,1043],[3377,1030],[3370,1025],[3375,1010]];
const pools=[
  hippoRim,
  otterRim,
  [[3241,831],[3361,796],[3368,822],[3248,857]],
  [[3016,566],[3038,558],[3061,568],[3059,581],[3050,586],
    [3049,599],[3032,593],[3020,593],[3025,580],[3016,576]]
];
export function exhibitWater(u,v){
  const x=(u-2616)*4096,z=(v-6335)*4096;
  // Lower Lake around Eagle Island, OpenFreeMap water 56959993.
  if(x>=3757&&x<=3836&&z>=685&&z<=809)return true;
  return (x>=3370&&x<=3402&&z>=1007&&z<=1043)||(x>=3197&&x<=3220&&z>=839&&z<=867)||(x>=3240&&x<=3369&&z>=795&&z<=858)||(x>=3015&&x<=3062&&z>=557&&z<=600);
}
export function zooRails(frame,key,k,sites){
  const x0=2616-frame.ox,z0=6335-frame.oz;
  const scale=frame.span/4096;
  for(const [lat,lon,type,draw] of [
    [37.73273,-122.499128,'islandPerch',islandPerch],
    [37.732669,-122.499367,'pelicanSeat',pelicanSeat]
  ]){
    const [x,z]=frame.position(lat,lon);
    if(key(x,z)===k)sites.push({kind:'monument',type,x,z,draw});
  }
  const [a,b]=frame.position(37.731526,-122.501374);
  if(key(a,b)===k)sites.push({kind:'monument',type:'hippoHistory',x:a,z:b,draw:lookout});
  for(const ring of pools){
    const x=x0*frame.span+ring[0][0]*scale,z=z0*frame.span+ring[0][1]*scale;
    if(key(x,z)!==k)continue;
    const points=ring.map(([u,v])=>[x0*frame.span+u*scale,z0*frame.span+v*scale]);
    sites.push({kind:'monument',type:'zooRail',x,z,points,draw:rail});
  }
}
// Interpretive display and seating are illustrative.
function lookout({x,z},ground,{box,parent,addBench},store,offset){
  viewingSeat(x+10,z-10,-Math.PI/2,ground,box,parent,addBench,store,offset);
  const green='#244b41',oak='#93603b';
  const u=x+2.6,v=z+.1,y=ground(u,v);
  for(const d of [-.97,.97])box(u+d,y+.5,v,.12,1.39,.12,0,oak);
  box(u,y+1.16,v,2.62,.98,.13,0,green);
  if(store)store.add(solid(u+offset.x,v+offset.z,1.31,.074,0,y+offset.y-.2,y+offset.y+1.65,'thing'));
  if(!parent)return;
  const canvas=document.createElement('canvas');canvas.width=1300;canvas.height=480;
  const c=canvas.getContext('2d');
  c.fillStyle=green;c.fillRect(0,0,1300,480);
  c.fillStyle='#eed49b';c.font='bold 46px sans-serif';c.fillText('ZOO HISTORY',48,75);
  c.fillStyle='#fff7dc';c.font='bold 92px Georgia,serif';c.fillText('Bruce the hippo',45,190,835);
  c.font='50px sans-serif';
  c.fillText('Known here as Bruce, Tucker',47,289,796);
  c.fillText('moved to Cincinnati Zoo in 2021.',47,363,820);
  const oval=(l,n,w,r,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(l,n,w,r,0,0,Math.PI*2);c.fill();
  };
  oval(1060,244,161,128,'#998b94');
  for(const d of [-1,1]){
    oval(1060+d*122,137,32,39,'#b39e9e');
    oval(1060+d*80,188,44,51,'#b39e9e');
    oval(1060+d*80,183,13,16,'#33282b');
  }
  oval(1060,303,176,95,'#d4a59a');
  for(const d of [-1,1])oval(1060+d*77,267,20,14,'#573d3a');
  c.fillStyle='#71b9b2';c.fillRect(896,375,339,9);c.fillRect(930,404,260,8);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(2.6,.96),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const sign=new T.Mesh(geo,mat);sign.position.set(u,y+1.16,v+.069);parent.add(sign);
}
function rail({points},ground,{box},store,offset){
  const iron='#365450',wood='#936343';
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[a,b]=points[(i+1)%points.length];
    const length=Math.hypot(a-x,b-z),count=Math.ceil(length/2.3);
    const dx=(a-x)/count,dz=(b-z)/count,yaw=Math.atan2(-dz,dx);
    for(let j=0;j<count;j++){
      const u=x+j*dx,v=z+j*dz,y=ground(u,v);
      const mid=(y+ground(u+dx,v+dz))/2;
      box(u,y+.5,v,.105,1.24,.105,yaw,iron);
      box(u,y+1.14,v,.14,.06,.14,yaw,wood);
      const m=u+dx/2,n=v+dz/2,w=length/count;
      for(const h of [.14,.43,.74])box(m,mid+h,n,w,.035,.035,yaw,iron);
      box(m,mid+1.06,n,w+.045,.09,.115,yaw,wood);
      if(store)store.add(solid(m+offset.x,n+offset.z,w/2+.025,.065,yaw,
        mid+offset.y-.22,mid+offset.y+1.11,'smooth',{noTraversal:true}));
    }
  }
}

// Otter River. OpenFreeMap 3828030712, POI 3828030732.
// https://www.sfzoo.org/about-the-zoo/history/ (1994)
// Positions in tile pixels, dimensions in metres. Estimated stocking and rockwork.
export function zooPoolMask(frame,line,left,top,right,bottom){
  const k=frame.span/4096,x=(2616-frame.ox)*frame.span,z=(6335-frame.oz)*frame.span;
  if(x+3370*k<=right&&x+3402*k>=left&&z+1007*k<=bottom&&z+1043*k>=top)
    line(hippoRim.map(([a,b])=>[x+a*k,z+b*k]),0);
  if(x+3196*k>right||x+3222*k<left||z+838*k>bottom||z+868*k<top)return;
  line(otterRim.map(([a,b])=>[x+a*k,z+b*k]),0);
}
export function otterRiver(frame,ground,root){
  const pose=new T.Object3D(),tint=new T.Color();
  let mesh,last=-1;
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const k=frame.span/4096,x=(2616-frame.ox)*frame.span+3213*k,z=(6335-frame.oz)*frame.span+859*k;
    if(Math.hypot(px-x,pz-z)>75){reset();return}
    const level=ground(x,z);
    if(!Number.isFinite(level))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({roughness:.78}),192);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name='Otter River';root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.045)return;
    last=t;
    let count=0;
    function oval(u,h,v,w,r,d,color,yaw=0,pitch=0){
      pose.position.set(x+u,level+h,z+v);
      pose.rotation.set(pitch,yaw,0,'YXZ');pose.scale.set(w,r,d);
      pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
    }
    for(const [u,v,h,r] of [[-2.28,-2.4,.31,.78],[-2.41,-3.43,.65,.94],[-2.52,-4.32,.39,.84],
      [-2.33,-3.52,1.19,.69],[-1.91,-3.5,.92,.55],[-1.65,-3.5,1.33,.48],[.21,-2.99,.17,.64],[.47,-1.87,.32,.61],
      [-1.92,.87,.28,.51],[-1.69,1.68,.2,.55],[-5.65,-7.53,.24,.74],[-4.9,-7.89,.45,.64]]){
      oval(u,h,v,r,r*.74,r*.9,'#756b60',v);
      oval(u,h+r*.38,v,r*.91,r*.43,r*.73,'#948779',u);
    }
    // A sheet breaks into drops on the way down the ledge.
    for(let i=0;i<7;i++){
      const v=-3.55+.105*(i-3),p=(t*1.35+i*.37)%1;
      oval(-1.33,.79,v,.093,.67,.089,i%2?'#84bbbd':'#a6d5d1',0,0);
      oval(-1.29+.27*p,1.37-1.22*p*p,v,.055,.15,.064,'#deeeeb');
      oval(-1.17+.14*Math.sin(i*4),.11+.048*Math.sin(t*9+i),v,.19,.09,.15,'#dbefeb');
    }
    for(let i=0;i<2;i++){
      const a=t*(i?.61:.77)+i*3,rx=i?.68:1.35,rz=i?.45:1.84;
      const u=(i?-2.35:0)+rx*Math.sin(a),v=(i?-6.12:.24)+rz*Math.cos(a);
      const yaw=Math.atan2(rx*Math.cos(a),-rz*Math.sin(a)),s=Math.sin(yaw),c=Math.cos(yaw);
      const bob=.066+.038*Math.cos(t*3+i),fur=i?'#72472e':'#563424',black='#181719';
      function body(l,h,n,w,r,d,color){
        oval(u+l*c+n*s,h,v+n*c-l*s,w,r,d,color,yaw);
      }
      body(0,bob,0,.16,.14,.39,fur);
      const head=bob+.14+.047*Math.sin(t*1.7+i);
      body(0,head,.35,.146,.123,.141,fur);
      body(0,head-.04,.445,.116,.078,.083,'#d3ab83');
      body(0,head+.002,.521,.043,.028,.025,black);
      for(const side of [-1,1]){
        body(.121*side,head+.063,.291,.034,.039,.032,fur);
        body(.077*side,head+.037,.459,.019,.019,.017,black);
        body(.075*side,head+.044,.475,.006,.006,.006,'#ffffff');
        body(.153*side,bob-.04,-.19+.077*Math.sin(t*5),.054,.036,.105,fur);
        for(let j=0;j<9;j++)body(side*(.17+j*.031),.064+.012*Math.sin(j+t*5),.17-j*.103,.027,.011,.066,'#c6e5de');
      }
      for(let j=0;j<9;j++){
        const r=.081-j*.007;
        body(.018*j*Math.sin(t*4-j*.44),bob-.024,-.31-.054*j,r,r,.073,fur);
      }
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}

// Eagle Island, OpenFreeMap 3828050572. Tree perch reported in 2016.
// https://www.whereiscookie.com/post/yahoo-san-francisco-s-zoo-lets-you-walk-talk-learn-from-the-animals
// Branches and viewing area are interpretive. Keep the bridge landing clear.
function islandPerch({x,z},ground,{tri},store,offset){
  const y=ground(x,z);
  function branch(a,b,r,s){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const axis=end.clone().sub(start).normalize();
    const u=new T.Vector3(0,0,1).cross(axis).normalize(),v=axis.clone().cross(u);
    function ring(p,w,i){
      const t=i*Math.PI/4;
      const q=p.clone().addScaledVector(u,w*Math.cos(t)).addScaledVector(v,w*Math.sin(t));
      return [x+q.x,y+q.y,z+q.z];
    }
    for(let i=0;i<8;i++){
      const color=['#775942','#91755a','#654e40','#87674c'][i%4];
      const l=ring(start,r,i),m=ring(start,r,i+1),n=ring(end,s,i+1),o=ring(end,s,i);
      tri(l,m,n,color);tri(l,n,o,color);
      tri(o,n,[x+b[0],y+b[1],z+b[2]],'#c39867');
    }
  }
  const fork=[.12,1.8,.16],top=[-.42,3.9,-.24];
  branch([0,-.45,0],fork,.43,.31);
  branch(fork,top,.33,.2);
  branch(top,[.03,5.65,.36],.22,.1);
  branch(top,[-.64,4.5,-1.65],.17,.09);
  branch([-.64,4.5,-1.65],[-.56,4.54,-2.6],.1,.052);
  branch(fork,[-.55,2.45,1.58],.25,.16);
  branch([-.55,2.45,1.58],[-.85,2.55,3],.17,.085);
  branch([-.55,2.45,1.58],[-1.1,3.26,1.97],.14,.05);
  for(let j=0;j<6;j++){
    const a=j*1.047;
    branch([0,.56,0],[1.25*Math.sin(a),-.12,1.25*Math.cos(a)],.25,.092);
  }
  if(store)store.add(solid(x+offset.x,z+offset.z,.38,.38,0,y+offset.y-.3,y+offset.y+2,'thing'));
}

function pelicanSeat({x,z},ground,{box,parent,addBench},store,offset){
  viewingSeat(x,z,Math.PI/2,ground,box,parent,addBench,store,offset);
}
function viewingSeat(a,b,yaw,ground,box,parent,addBench,store,offset){
  const green='#244b41',oak='#93603b';
  const h=ground(a,b);
  for(const d of [-.2,0,.2])box(a+d,h+.45,b,2.18,.09,.17,yaw,oak);
  for(const d of [-.81,.81])box(a,h+.15,b+d,.16,.59,.49,yaw,green);
  if(store)store.add(solid(a+offset.x,b+offset.z,1.09,.29,yaw,h+offset.y-.18,h+offset.y+.5,'thing'));
  if(parent)addBench(parent,new T.Matrix4().makeRotationY(yaw).setPosition(a,h,b),offset,{inside:true});
}
