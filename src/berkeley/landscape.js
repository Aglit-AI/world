import {G} from '../core.js';
import {miniature} from './miniatures.js';
import {box as railBox,createStore} from '../climb/solids.js';
import {surveySlabs} from './terrain.js';
import {belowFloor,floorCutout} from './campusFloorMask.js';
import {northCampusWalks} from './northCampusWalks.js';
import {esplanadeWalk} from './esplanadeWalk.js';
import {physicsAccess,physicsGrounds} from './physicsGrounds.js';
import {sodaAccess,sodaGrounds} from './sodaGrounds.js';
import {maskCorySteps,onCorySteps} from './corySteps.js';
import {durantGarden} from './durantGarden.js';
import {doeLeafLitter} from './doeTerracePlanting.js';
import {havilandPath} from './havilandPath.js';
import {campusTrees,plantingMasks} from './campusTrees.js';
import {groundChunks} from './groundChunks.js';
import {memorialPool} from './memorialPool.js';
import {previewPool,mountPoolSeats} from './poolPreview.js';
import {poolSeats} from './poolSeats.js';
import {unionX,unionZ,unionYaw,unionRim,unionSite} from './sproulFootprints.js';
import {channel,streams,creekSection,insideCreekSurvey,sectionDepth} from './creeks.js';
import * as T from 'three';
import { bakeGround, bakeGroundAsync, grassField, terrainMat } from '../anime/look/cohesion.js';
import { busyFrames } from '../quality/index.js';
import { pavingMesh, pavingRows } from '../anime/env/paving.js';
import {pave as drape} from './pavement.js';

// Metres along the Sather Gate walk, west and east edges measured from
// that axis. Widen at the café, student tables and Sproul Hall steps.
const plaza=[[-21,0,-8.93,8.93],[0,12,-10,10],[12,21,-13.5,13.6],
  [21,62,-19,16],[62,68,-22,24],[68,89,-22,30],[89,95,-17,24],
  [95,131,-14,15],[131,146,-13.5,13.5],[146,151.8,-13.5,13.5]];
const gateAngle=Math.atan2(2.1,12.3),ca=Math.cos(gateAngle),sa=Math.sin(gateAngle);
// The lower court reaches from Zellerbach to the MLK arcade, then travels
// east between Chávez and MLK. Meet the brick walk exactly at its west edge.
const westWalk=(u,v)=>[-147.6+ca*u+sa*v,202-sa*u+ca*v];
const lowerPlaza=[[-245,281],[-241,303.5],[-233.9,302.3],[-225.6,355],
  [-182,355],[-193.2,297.3],[-172,295],[-172,296.5],
  westWalk(-17,95),westWalk(-17,89),westWalk(-22,89),westWalk(-22,62),westWalk(-19,62),
  westWalk(-19,58),[-181,265.5],[-223,272.9],[-224,278.2]];

function lowerSproulPaving(city,heightAt){
  // One mipmapped swatch of lightly exposed aggregate. The fine joints fade
  // with distance and the whole court uses a single UV grid parallel to MLK.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#90877b';ctx.fillRect(0,0,256,256);
  const slab=['#d9d0c1','#d2cabb','#d8cfbf','#d4caba','#d6cec0'];
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=i*32,y=j*32;
    ctx.fillStyle=slab[(i*3+j*7+i*j)%slab.length];ctx.fillRect(x+1,y+1,31,31);
    ctx.fillStyle='#fff8e96b';ctx.fillRect(x+1,y+1,31,1);ctx.fillRect(x+1,y+2,1,30);
    ctx.fillStyle='#74695a2b';ctx.fillRect(x+1,y+31,31,1);
  }
  let seed=73;
  for(let i=0;i<3200;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    ctx.fillStyle=i%2?'#fffbe440':'#655d492b';ctx.fillRect(seed>>>24,seed>>>16&255,1,1);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const pos=[],uv=[],lift=.041,c=Math.cos(unionYaw),s=Math.sin(unionYaw);
  const points=lowerPlaza.map(([x,z])=>[x,heightAt(x,z)+lift,z]);
  function face(a,b,d){
    for(const [x,y,z] of [a,b,d]){
      pos.push(x,y,z);
      uv.push((c*(x-unionX)-s*(z-unionZ))/6.4,(s*(x-unionX)+c*(z-unionZ))/6.4);
    }
  }
  const rim=lowerPlaza.map(([x,z])=>new T.Vector2(x,z));
  for(const [a,b,d] of T.ShapeUtils.triangulateShape(rim,[])){
    drape([points[a],points[d],points[b]],lift,null,heightAt,face,0,2.5);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map}));
  mesh.name='Lower Sproul • concrete square';mesh.receiveShadow=true;city.add(mesh);
}
function onBridge(x,z){
  const u=ca*(x+147.6)-sa*(z-202),v=sa*(x+147.6)+ca*(z-202);
  return Math.abs(u)<8.93&&v>=-21&&v<=0;
}
function sproulBricks(city,heightAt){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#775f56';ctx.fillRect(0,0,512,512);
  const brick=['#975345','#ae6150','#a45b4e','#96584d','#ac6855','#914a3d','#b76b55'];
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const x=i*32+j%2*16,y=j*16;
    ctx.fillStyle=brick[(i*53+j*17+i*j+84)%brick.length];
    ctx.fillRect(x+1,y+1,31,15);
    ctx.fillStyle='#fff3d236';ctx.fillRect(x+1,y+1,31,1);ctx.fillRect(x+1,y+2,1,13);
    ctx.fillStyle='#63291233';ctx.fillRect(x+2,y+15,30,1);
  }
  // Straight pale stone inlays run through the brick panels, independent
  // of the staggered brick courses. Keep one UV origin through all sections.
  for(let i=0;i<2;i++){
    ctx.fillStyle='#736962';ctx.fillRect(0,0,36,512);
    ctx.fillStyle='#b3aaa0';ctx.fillRect(2,0,32,512);
    ctx.fillStyle='#c9beb0';ctx.fillRect(2,0,2,512);
    ctx.transform(0,1,1,0,0,0);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const pos=[],uv=[],lift=.041;
  function pt(u,v){
    const x=-147.6+ca*u+sa*v,z=202-sa*u+ca*v;
    return [x,heightAt(x,z)+lift,z,(u+1.42)/3.84,(v-12)/3.84];
  }
  function face(a,b,c){
    for(const p of [a,b,c]){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
  }
  for(const [a,b,l,r] of plaza){
    drape([pt(l,a),pt(l,b),pt(r,b),pt(r,a)],lift,null,heightAt,face,0,2.5);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const material=new T.MeshLambertMaterial({map});
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 plazaXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nplazaXZ=position.xz;');
    shader.fragmentShader='varying vec2 plazaXZ;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 axis=plazaXZ-vec2(-147.6,202.);
      float along=dot(axis,vec2(.16830,.98574));
      if(along<12. || along>146.){
        vec2 slab=vec2(dot(axis,vec2(.98574,-.16830)),along)/vec2(1.48,1.12);
        vec2 joint=abs(fract(slab)-.5);
        float h=fract(dot(floor(slab),vec2(.26,.41)));
        float line=smoothstep(.477,.498,max(joint.x,joint.y));
        diffuseColor.rgb=vec3(.325,.31,.283)*(.94+.12*h-.29*line);
      }
      float rim=length(plazaXZ-vec2(-145.5,276.7));
      if(rim<5.64){
        vec2 p=plazaXZ*6.7;
        p.x+=.5*mod(floor(p.y),2.);
        float shade=fract(dot(floor(p),vec2(.42,.27)));
        vec2 q=fract(p)-.5;
        diffuseColor.rgb=vec3(.38,.338,.28)*(.86+.38*shade-.5*smoothstep(.10,.27,dot(q,q)));
        if(rim>5.44)diffuseColor.rgb=vec3(.175,.095,.065);
      }
    `);
  };
  const mesh=new T.Mesh(geo,material);
  mesh.name='Upper Sproul • brick walk';mesh.receiveShadow=true;city.add(mesh);
}

// One repeating set of cedar boards. Recessed end bolts and joints stay
// in the mipmapped colour, so they fade gently at grazing angles.
function cedar(){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  rect(0,0,256,256,'#594239');
  for(let k=0;k<8;k++){
    const y=k*32;
    rect(0,y+1,256,30,['#ae7957','#b9855d','#a87252','#b48055','#bb8a62'][k%5]);
    rect(0,y+1,256,2,'#d4a773');rect(0,y+29,256,2,'#926047');
    for(let i=0;i<6;i++){
      const u=(k*47+i*13)%97,v=y+5+i*4;
      ctx.strokeStyle='rgba(78,44,35,.23)';ctx.beginPath();ctx.moveTo(u,v);
      ctx.bezierCurveTo(u+38,v+2,u+56,v-3,214+u*.35,v);ctx.stroke();
    }
    for(const x of [12,244]){
      rect(x-2,y+15,4,4,'#d4a773');rect(x-2,y+14,4,4,'#5e4a41');
    }
  }
  const texture=new T.CanvasTexture(canvas);
  texture.wrapT=T.RepeatWrapping;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  return texture;
}

function crossings(city,paths,creeks,ground,wet,offset){
  const pos=[],uv=[],centres=[];
  function face(...points){
    for(const p of points){pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4])}
  }
  function deck(x,z,dx,dz,half,span){
    if(onBridge(x,z))return; // the broad stone bridge at Sather Gate
    // Survey polylines often meet at a shared vertex in the middle of the creek.
    if(centres.some(([u,v])=>(u-x)**2+(v-z)**2<4))return;
    centres.push([x,z,dx,dz,half,span]);
    const repeats=Math.round(span*2/.27)/8;
    const pt=(s,t)=>{
      const a=x+dx*t*span+dz*s*half,b=z+dz*t*span-dx*s*half;
      return [a,ground(a,b)+.07+.21*(1-t*t),b,(s+1)/2,(t+1)/2*repeats];
    };
    // Dwinelle–Alumni House footway, campus.json path across the South
    // Fork. Timber rails inferred from campus creek crossings, not a
    // measured railing survey. Retain the mapped width and arched lift.
    // https://www.sfgate.com/file/100/68/10068-UC-Berkeley-Campus-Master-Plan_2022.pdf#page=41
    if(Math.hypot(x+260,z-221.8)<1.6){
      const art=miniature(),yaw=Math.atan2(dx,dz),n=Math.ceil(span*2/1.55);
      const store=offset&&(city.userData.climb??=createStore());
      for(const side of [-1,1]){
        let prev;
        for(let i=0;i<=n;i++){
          const [u,y,v]=pt(side,2*i/n-1);
          art.box('#72492f',u,y+.43,v,.14,1.34,.14,0,yaw);
          art.box('#ac8053',u,y+1.11,v,.17,.045,.17,0,yaw);
          if(prev){
            const [a,b,c]=prev,len=Math.hypot(u-a,v-c);
            for(const h of [.16,.55,1.02]){
              const col=h===1.02?'#b18255':'#835a39';
              art.rod(col,[a,b+h,c],[u,y+h,v],h===1.02?.075:.05);
            }
            if(store)store.add(railBox(offset.x+(a+u)/2,offset.z+(c+v)/2,.073,len/2+.01,
              yaw,offset.y+Math.min(y,b)-.12,offset.y+b+1.1,'wall',{tilt:y-b,thick:1.26}));
          }
          prev=[u,y,v];
        }
      }
      art.mesh(city).name='Strawberry Creek · Dwinelle footbridge';
    }
    // A shallow arch with a continuous walkable top. Keep the two ends at
    // path grade and extend the fascia down past the water on both sides.
    const drop=p=>[p[0],p[1]-.34,p[2],p[3],p[4]-.16];
    const strip=(a,b,c,d)=>{face(a,b,c);face(a,c,d)};
    let a=pt(-1,-1),b=pt(1,-1);
    for(let j=1,n=Math.ceil(span*3);j<=n;j++){
      const t=2*j/n-1,c=pt(-1,t),d=pt(1,t);
      strip(a,c,d,b);strip(a,drop(a),drop(c),c);strip(b,d,drop(d),drop(b));
      a=c;b=d;
    }
  }
  for(const [width,path] of paths)if(width>0&&width<5)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    if(len<.05||len>370)continue;
    // Reject dry paths cheaply before looking for a centreline intersection.
    let j=0,n=Math.ceil(len);
    while(j<=n&&!wet(x+dx*j/n,z+dz*j/n))j++;
    if(j>n)continue;
    for(const q of creeks){
      const [a,b]=q.a,ex=q.b[0]-a,ez=q.b[1]-b,det=dx*ez-dz*ex;
      if(Math.abs(det)<.001)continue;
      const t=((a-x)*ez-(b-z)*ex)/det,r=((a-x)*dz-(b-z)*dx)/det;
      if(t<0||t>1||r<0||r>1)continue;
      const sin=Math.abs(det)/(len*Math.hypot(ex,ez)),half=width*.5+.1;
      if(sin<.5)continue;
      const span=(q.width*.5+half*Math.sqrt(Math.max(0,1-sin*sin)))/sin+.65;
      deck(x+dx*t,z+dz*t,dx/len,dz/len,half,span);
    }
  }
  const stone=(x,z)=>onBridge(x,z)?.041:0;
  if(!pos.length)return stone;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({map:cedar(),side:T.DoubleSide}));
  mesh.receiveShadow=true;city.add(mesh);
  return (x,z)=>{
    if(onBridge(x,z))return .041;
    for(const [a,b,dx,dz,half,span] of centres){
      const u=x-a,v=z-b,t=(u*dx+v*dz)/span;
      if(Math.abs(t)<=1&&Math.abs(u*dz-v*dx)<=half)return .07+.21*(1-t*t);
    }
    return 0;
  };
}

// A single signed distance field lets flagstones, the dirt margin and the
// grass cutoff share a boundary even where several survey paths intersect.
export async function landscape(city,data,heightAt,kit,rand,offset,stream,lighting){
  const W=1701,H=1601;
  const lanes=new Float32Array(W*H).fill(-3);
  // Reuse the creek mask for the static road fallback. The detailed paint
  // arrives with the streamed road network, never as a second set of stripes.
  const creeks=[],surface=new Uint8Array(W*H);
  const colors=['','#71967d','#397b80','#d1bea6','#928e96','#606c7e','#4f5b70','#bc846a','#d6cdbf'];
  for(const [width,raw] of data.paths){
    const path=width?raw:channel(raw,3.7,q=>creekSection(q,true,p=>creeks.push(p)));
    for(let k=1;k<path.length;k++){
      const [x,z]=path[k-1],[a,b]=path[k],dx=a-x,dz=b-z,len=dx*dx+dz*dz;
      if(!len||len>370*370)continue;
      const radius=width?width/2:1.85,pad=radius+2;
      const i0=Math.max(0,Math.floor((Math.min(x,a)+510-pad)*2)),i1=Math.min(W-1,(Math.max(x,a)+510+pad)*2);
      const j0=Math.max(0,Math.floor((Math.min(z,b)+445-pad)*2)),j1=Math.min(H-1,(Math.max(z,b)+445+pad)*2);
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
        const u=i/2-510-x,v=j/2-445-z,t=Math.max(0,Math.min(1,(u*dx+v*dz)/len));
        const depth=radius-Math.hypot(u-t*dx,v-t*dz);
        const k=j*W+i;
        if(width)lanes[k]=Math.max(lanes[k],depth);
        if(width>=5&&depth>=-(width>=7?1.22:.45)){
          const type=depth<-.25?3:depth<.28?4:width>=9?6:5;
          surface[k]=Math.max(surface[k],type);
        }else if(!width&&depth>-.8&&insideCreekSurvey(i/2-510,j/2-445))surface[k]=Math.max(surface[k],depth>0?2:1);
      }
    }
  }
  // Share the footprint between grass, low-detail colour and the ordinary
  // flagstone cutout. Leave the bridge and the road at Bancroft intact.
  // Fill runs between edge crossings rather than querying the polygon at
  // every terrain sample during startup.
  for(let z=261;z<=355;z+=.5){
    const cuts=[],base=(z+445)*2*W+1020;
    for(let i=0,j=lowerPlaza.length-1;i<lowerPlaza.length;j=i++){
      const [x,a]=lowerPlaza[j],[u,b]=lowerPlaza[i];
      if((a<z)!==(b<z))cuts.push(x+(u-x)*(z-a)/(b-a));
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2){
      const start=base+Math.floor(cuts[i]*2),end=base+Math.ceil(cuts[i+1]*2)+1;
      surface.fill(8,start,end);lanes.fill(1,start,end);
    }
  }
  for(let z=178;z<=355;z+=.5)for(let x=-170;x<=-90;x+=.5){
    const u=ca*(x+147.6)-sa*(z-202),v=sa*(x+147.6)+ca*(z-202);
    for(const [a,b,l,r] of plaza)if(v>=a-.45&&v<=b+.45&&u>=l-.45&&u<=r+.45){
      const k=(z+445)*2*W+(x+510)*2;
      if(surface[k]<3){surface[k]=v>=12&&v<=146?7:4;lanes[k]=1}
      break;
    }
  }
  let lastX,lastZ,lastRev,lastHeight,nextMask=0,hasGrass=false;
  const preview=offset&&globalThis.worldPreview;
  const invalidate=()=>{lastRev=undefined;nextMask=0};
  mountPoolSeats(preview,poolSeats,city,heightAt,offset,surface,W,colors,invalidate);
  const pool=preview?previewPool(preview,memorialPool,city,heightAt,surface,W,colors,invalidate)
    :memorialPool(city,heightAt,surface,W,colors);
  streams(city,creeks,heightAt,2.5);
  const wet=(x,z)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i>=0&&i<W&&j>=0&&j<H&&surface[j*W+i]===2;
  };
  const lift=crossings(city,data.paths,creeks,heightAt,wet,offset);
  // Probe the small fixed survey only after the half-metre mask hits.
  // Never let the underlying channel wet a footbridge or paved crossing.
  function depth(x,z){
    if(!wet(x,z)||lift(x,z))return 0;
    let d=0;
    for(const q of creeks)d=Math.max(d,sectionDepth(q,x,z));
    return d;
  }
  city.userData.creek={wet,lift,depth,sections:creeks};
  // Adapt the landing to the width and heading of the actual entrance.
  for(const {a,c,nx,nz,l} of data.entries){
    const half=Math.min(10,l*.4),depth=Math.min(9,half+2);
    for(let j=Math.max(0,Math.floor(2*(c+421)));j<Math.min(H,2*(c+469));j++)
    for(let i=Math.max(0,Math.floor(2*(a+486)));i<Math.min(W,2*(a+534));i++){
      const dx=i*.5-510-a,dz=j*.5-445-c,f=dx*nx+dz*nz;
      const side=Math.abs(dx*nz-dz*nx);
      const dist=Math.max(Math.min(half-side,depth-f,f+1),Math.min(2.35-side,22-f,f+1));
      if(dist>-2&&!surface[j*W+i])lanes[j*W+i]=Math.max(lanes[j*W+i],dist);
    }
  }
  const inside=(x,z,stones=false)=>{
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    return i<0||i>=W||j<0||j>=H||stones&&surface[j*W+i]>=2?-3:lanes[j*W+i];
  };
  // Gardner Level A. The terrace supplies solid stone above circulation.
  // A second path draped on the buried survey cuts the lifts and desk.
  // Cull only decorative stones under this continuous part of the slab.
  const flagstones=(x,z)=>{
    if(x>-109&&x< -85&&z> -73&&z< -50){
      const dx=x+116.6,dz=z+84.6,u=.96*dx-.28*dz,v=.28*dx+.96*dz;
      if(u>=3.56&&u<=21&&v>=19.8&&v<=34)return -3;
    }
    return onCorySteps(x,z)||belowFloor(x,z)?-3:inside(x,z,true);
  };
  northCampusWalks(lanes,surface,W,colors.push('#b9b7b1')-1);
  const soil=(x,z,pad=0)=>{
    if(city.userData.gymPools?.(x,z)||belowFloor(x,z))return false;
    // Mining Circle basin and its coping, Alameda County 2021 returns.
    if((x-75.01)**2+(z+180.55)**2<(9.15+pad)**2)return false;
    // Class of 1877 sundial in esplanade.js. Cover the rotated slab and rounded ends.
    if((x-8.48861)**2+(z-28.05246)**2<(1.08+pad)**2)return false;
    const i=Math.round((x+510)*2),j=Math.round((z+445)*2);
    if(i<0||i>=W||j<0||j>=H)return true;
    const k=j*W+i;
    return !surface[k]&&lanes[k]<-pad&&!data.onSteps?.(x,z);
  };
  if(data.buildings.some(b=>b.name==='Cory Hall'))maskCorySteps(lanes,W);
  sodaAccess(data,lanes,W);
  const physics=physicsAccess(data,lanes,W);
  const esplanade=esplanadeWalk(city,heightAt,lanes,surface,colors,W);
  plantingMasks.set(data.treeFits,soil);
  const occluders=campusTrees(data,kit,rand,heightAt,inside,soil,city,offset);
  durantGarden(city,data,kit,heightAt,soil,occluders);
  sodaGrounds(data,kit,heightAt,soil,occluders,{surface,colors,W});
  if(physics)city.userData.physicsGrounds=physicsGrounds(data,kit,heightAt,soil,occluders);
  doeLeafLitter(data,soil,surface,colors,W);
  havilandPath(city,data,heightAt,offset,lighting,lanes,surface,colors,W);
  // The Memorial Pool walk, its approaches and the Glade paths share the
  // survey's lane mask. Mark only bare pedestrian samples as hard paving
  // so pavingRows cannot lay village flagstones over them. Preserve the
  // pool, seat wall, roads, creek and other explicitly painted surfaces.
  const gladeWalk=colors.push('#afb0b1')-1;
  for(let z=-167;z<=-68;z+=.5){
    const row=(z+445)*2*W;
    for(let x=-238;x<=-76;x+=.5){
      const k=row+(x+510)*2;
      if(!surface[k]&&lanes[k]>=0)surface[k]=gladeWalk;
    }
  }
  // Survey walks 172 and 730–733 meet the Main Stacks switchback.
  // Continue the same paved surface around the corner to the lamp and
  // lower rail. Preserve the grass notch and every non-path sample.
  for(let z=-67.5;z<=-58;z+=.5)for(let x=-126.5;x<=-106;x+=.5){
    const k=(z+445)*2*W+(x+510)*2;
    if(!surface[k]&&lanes[k]>=0)surface[k]=gladeWalk;
  }
  // Continue the same bare-path treatment to the north entrance of Doe.
  for(let z=-67.5;z<=-48;z+=.5)for(let x=-181;x<=-127;x+=.5){
    const k=(z+445)*2*W+(x+510)*2;
    if(!surface[k]&&lanes[k]>=0)surface[k]=gladeWalk;
  }
  const res=offset?768:1024,ground=await bakeGroundAsync({center:[-85,-45],size:[850,800],res,heightAt,
    colorAt:(x,z)=>{
      const d=inside(x,z),kind=surface[Math.round((z+445)*2)*W+Math.round((x+510)*2)];
      if(kind>=3||kind&&d<-.2)return colors[kind];
      if(d>=0)return d<.3?colors[4]:colors[3];
      if(d>=-.75)return {path:.48+d*.55,grass:d<-.38?1:0};
      // Shade the creek banks and steep hillside cuts as exposed stone.
      const slope=Math.abs(heightAt(x+1,z)-heightAt(x-1,z))+Math.abs(heightAt(x,z+1)-heightAt(x,z-1));
      if(slope>1.05)return {rock:Math.min(1,slope*.53),grass:0};
      return null;
    },
    occluders});
  // A literal terrain swatch keeps the meadow's grass tint at distance. Clear
  // just that alpha on the same samples used by bakeGround for paved ground.
  const alpha=ground.shade.image.data;
  for(let j=0;j<res;j++){
    const base=Math.round((j+.5)*(H-1)/res)*W;
    for(let i=0;i<res;i++){
      const k=base+Math.round((i+.5)*(W-1)/res);
      if(surface[k]||lanes[k]>=0||belowFloor((i+.5)*850/res-510,(j+.5)*800/res-445))alpha[(j*res+i)*4+3]=0;
    }
  }
  const geo=new T.PlaneGeometry(850,800,340,320);geo.rotateX(-Math.PI/2);geo.translate(-85,0,-45);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,heightAt(p.getX(i),p.getZ(i)));
  if(offset){ground.rect.x+=offset.x;ground.rect.y+=offset.z}
  geo.computeVertexNormals();
  const slabs=surveySlabs(heightAt);
  let lastSlabs;
  // The 768-pixel terrain bake spans 850 m. Recover the surveyed
  // half-metre path distances at pixel scale without extra geometry.
  // Leave other surveyed materials, roads, water and plazas untouched.
  const walkBytes=new Uint8Array(W*H);
  for(let k=0;k<walkBytes.length;k++){
    if(!surface[k]||surface[k]===gladeWalk)
      walkBytes[k]=Math.max(0,Math.min(255,Math.round(128+lanes[k]*112)));
  }
  const walkMap=new T.DataTexture(walkBytes,W,H,G.three.renderer?.capabilities.isWebGL2===false?T.LuminanceFormat:T.RedFormat);
  walkMap.minFilter=walkMap.magFilter=T.LinearFilter;walkMap.needsUpdate=true;
  const turf=terrainMat(ground);
  turf.addEventListener('dispose',()=>walkMap.dispose());
  const shade=turf.onBeforeCompile,program=turf.customProgramCacheKey();
  turf.customProgramCacheKey=()=>program+(slabs?'-floor-cut-slabs':'-floor-cut');
  turf.onBeforeCompile=shader=>{
    shade(shader);
    shader.uniforms.surveyWalk={value:walkMap};
    shader.fragmentShader='uniform sampler2D surveyWalk;\n'+shader.fragmentShader.replace('glow = g.glow;',`
      glow = g.glow;
      {
        vec2 metres=vWP.xz-uGR.xy;
        float depth=(texture2D(surveyWalk,(metres*2.+.5)/vec2(1701.,1601.)).r*255.-128.)/112.;
        float aa=clamp(fwidth(depth)*.65,.015,.24);
        float mask=smoothstep(-aa,aa,depth)*(1.-smoothstep(38.,86.,dist));
        float lip=smoothstep(.12-aa,.12+aa,depth);
        vec2 joints=abs(fract(metres/1.75)-.5)*1.75;
        float seam=1.-smoothstep(.009,.009+max(.008,fwidth(metres.x)+fwidth(metres.y)),min(joints.x,joints.y));
        float grain=lkNoise(metres*7.)-.5;
        vec3 finish=mix(vec3(.24,.232,.21),vec3(.53,.505,.459),lip);
        finish*=1.+grain*.09-.18*seam*(1.-smoothstep(4.,18.,dist));
        lit=mix(lit,finish,mask);
        shd=mix(shd,finish*vec3(.55,.58,.75),mask);
        g.gr*=1.-mask;
      }
    `);
    const point='vWP.xz-uGR.xy-vec2(510.,445.)';
    const campusCut=floorCutout(point,shader);
    const slabCut=slabs?.cutout(point,shader)??'';
    shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      ${campusCut}
      ${slabCut}
    `);
  };
  if(offset){
    // Composite just the survey margin over the mapped land. Stay in the
    // opaque pass so paths, players, water and glass still use the turf depth.
    const m=turf,compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.blending=T.CustomBlending;m.blendSrc=T.SrcAlphaFactor;m.blendDst=T.OneMinusSrcAlphaFactor;
    m.customProgramCacheKey=()=>key+'-survey-margin';
    m.onBeforeCompile=shader=>{
      compile(shader);
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        #include <opaque_fragment>
        vec2 insideSurvey=vWP.xz-uGR.xy;
        vec2 margin=min(insideSurvey,uGR.zw-insideSurvey);
        gl_FragColor.a=smoothstep(0.,30.,min(margin.x,margin.y));
      `);
    };
  }
  if(offset)lighting?.receive(turf);
  city.add(groundChunks(geo,turf,offset?-1:0).root);
  // One rolling 100 m grass patch covers both surveyed and live tile terrain.
  // Keep the height grid aligned with both the 2.5 m and the 10 m triangles.
  const lawn=bakeGround({size:100,res:128});
  const heights=new Float32Array(41*41);
  // The 128² mask samples 40² cells. Only grade changes alter a cell's
  // slope. Keep JS number precision for terrain and turf thresholds.
  const cellSlope=new Float64Array(heights.length);
  const pavingEdge=new Uint8Array(128*128);
  // WebGL1 needs LUMINANCE for scalar floats. Keep CPU slopes on the
  // original samples even when lkHeight reads network-order RGBA bytes.
  const renderer=G.three.renderer;
  const legacy=renderer && !renderer.capabilities.isWebGL2;
  const packed=legacy && !renderer.extensions.has('OES_texture_float');
  const bytes=packed?new Uint8Array(heights.byteLength):null;
  const view=packed?new DataView(bytes.buffer):null;
  const grid=packed?new T.DataTexture(bytes,41,41,T.RGBAFormat,T.UnsignedByteType)
    :new T.DataTexture(heights,41,41,legacy?T.LuminanceFormat:T.RedFormat,T.FloatType);
  if(packed)lawn.heightBytes=true;
  lawn.uniforms.uHT={value:grid};
  lawn.uniforms.uHG={value:new T.Vector3(50,2.5,40)};
  let grassRadius=38;
  const grass=grassField({ground:lawn,density:.94,radius:grassRadius});
  for(const ring of grass.group.children){
    const blade=ring.material.userData.look.u.uBlade.value;
    blade.x*=1.52;blade.y*=.79;
  }
  city.add(grass.group);
  // Memorial Glade and the lawn toward Doe. Trace the surrounding walk
  // and road centrelines in model.json (© OpenStreetMap contributors).
  // Keep the interior diagonal paths under the ordinary soil exclusions.
  const glade=new Path2D();
  glade.moveTo(-201.2,-80.5);
  for(const [x,z] of [
    [-196.3,-95.3],[-193.7,-108.6],[-191.2,-117.2],[-188.3,-126.3],
    [-186.2,-131.2],[-183,-139.8],[-182.6,-140.9],[-182.2,-144.9],
    [-177.4,-147.7],[-168.4,-153.7],[-154.4,-159.8],[-138.6,-163.3],
    [-126,-162.1],[-113.8,-158.5],[-100.3,-149.6],[-90.5,-138.3],
    [-84.7,-123.7],[-78,-101.2],[-81.3,-100.3],[-82.2,-100.1],
    [-85,-99.4],[-100.1,-97.2],[-124.8,-89.4],[-138.7,-88.9],
    [-144,-82.2],[-152.4,-77.4],[-154,-77.4],[-158.7,-77.4],
    [-164.4,-76.8],[-169,-75],[-174.3,-70.5],[-174.7,-70.1],
    [-177.5,-69.5],[-184,-70.2],[-190.9,-73]
  ])glade.lineTo(x,z);
  glade.closePath();
  const mask=document.createElement('canvas');mask.width=mask.height=128;
  const ctx=mask.getContext('2d',{willReadFrequently:true});
  // MLK is built separately in mlk.js and absent from data.buildings.
  // Use its permanent shell, including the Bancroft notch beyond the
  // survey edge. Keep the full grass mask separate from the smaller F1 terrain cut.
  const mlkMask=new Path2D();
  unionRim.forEach(([u,v],i)=>{
    const [x,z]=unionSite(u,v);
    if(i)mlkMask.lineTo(x,z);else mlkMask.moveTo(x,z);
  });
  mlkMask.closePath();
  // Edge halls (including Haas) are mounted separately. Some rims extend
  // beyond the survey bounds. Use their actual rings on both sides of the seam.
  const edgeGrassHalls=data.edgeGrassHalls||[];
  const grassHalls=data.buildings.concat(edgeGrassHalls);
  function moveGrass(x,z){
    const a=Math.round(x/20)*20-50,b=Math.round(z/20)*20-50;
    const {roads,outer}=stream();
    const outside=a< -510||b< -445||a+100>340||b+100>355;
    const rev=roads.habitatVersion()+(outside?roads.coverVersion+outer.revision:0);
    const moved=a!==lastX||b!==lastZ;
    const regrade=moved||lastHeight!==outer.revision;
    const now=performance.now();
    if(!regrade&&lastSlabs===slabs?.revision&&(rev===lastRev||now<nextMask))return;
    lastSlabs=slabs?.revision;
    lastX=a;lastZ=b;lastRev=rev;nextMask=now+200;lastHeight=outer.revision;
    lawn.rect.set(a+(offset?.x||0),b+(offset?.z||0),100,100);
    if(regrade)for(let j=0;j<=40;j++)for(let i=0;i<=40;i++){
      heights[j*41+i]=outer.height(a+i*2.5,b+j*2.5)+(offset?.y||0);
    }
    if(regrade){
      if(view)for(let i=0;i<heights.length;i++)view.setFloat32(i*4,heights[i],false);
      cellSlope.fill(-1);
      grid.needsUpdate=true;
    }
    ctx.setTransform(1.28,0,0,1.28,-a*1.28,-b*1.28);ctx.clearRect(a,b,100,100);ctx.lineCap='round';
    // Red marks shorter turf in the existing mask. Black footprints
    // and roads drawn afterwards still veto blades, including at edges.
    if(a<=12&&a+100>=-33&&b<=-6&&b+100>=-70){
      ctx.fillStyle='#f00';ctx.fill(esplanade.plaza);
      ctx.fillStyle='#000';ctx.fill(esplanade.pads);
    }
    if(a<=-78&&a+100>=-201.2&&b<=-69.5&&b+100>=-163.3){
      ctx.fillStyle='#f00';ctx.fill(glade);ctx.fillStyle='#000';
    }
    // The sloping shield lawn inside Mining Circle. Approximate the
    // 2.1 m loop by its inscribed ellipse. Soil still cuts out the basin.
    // https://capitalstrategies.berkeley.edu/sites/default/files/2004_-_landscape_master_plan.pdf#page=43
    if(a<=103&&a+100>=44&&b<=-151&&b+100>=-210){
      ctx.beginPath();ctx.ellipse(73.4,-180.8,29.1,28.9,0,0,Math.PI*2);
      ctx.fillStyle='#f00';ctx.fill();ctx.fillStyle='#000';
    }
    if(a<=-205&&a+100>=-214&&b<=-108&&b+100>=-117){
      const path=preview?pool():pool;
      ctx.fillStyle='#000';
      ctx.fill(path);ctx.lineWidth=1.2;ctx.stroke(path);
    }
    // The streamed road mask excludes the campus. Rasterize the survey
    // footprints once per patch, retaining courtyard holes and a wall margin.
    const halls=(a<=340&&a+100>=-510&&b<=355&&b+100>=-445)?grassHalls:edgeGrassHalls;
    if(halls.length){
      ctx.fillStyle=ctx.strokeStyle='#000';
      ctx.lineWidth=1.2;
      for(const h of halls){
        if(h.x+h.radius<a-1||h.x-h.radius>a+101||h.z+h.radius<b-1||h.z-h.radius>b+101)continue;
        ctx.beginPath();
        for(const ring of h.rim||[]){
          if(!ring.length)continue;
          ctx.moveTo(...ring[0]);
          for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);
          ctx.closePath();
        }
        ctx.fill('evenodd');ctx.stroke();
      }
    }
    if(outside){
      // Keep blades out of plinths, including tall monuments with reliefs
      // near ground level. Only use the mounted anchors in this mask pass.
      // Cap the cutout so a large landmark cannot erase a whole lawn.
      ctx.fillStyle=ctx.strokeStyle='#000';
      for(const {work,x,z,radius} of roads.artPoints?.()??[]){
        if(!work?.pose||!(radius>0)||x<a-6||x>a+106||z<b-6||z>b+106)continue;
        ctx.beginPath();ctx.arc(x,z,Math.min(radius,4)+.55,0,Math.PI*2);ctx.fill();
        // For low eye lines clear the near foreground too. A camera
        // looking over the grass at a tower needs only the base cleared.
        if(radius>2.5||!((work.height??work.estimatedHeight)<=3.6))continue;
        const [dx,eye,dz]=work.pose[0];
        const length=Math.hypot(dx,dz);
        if(eye>2.1||length>7.5||length<.01)continue;
        const reach=Math.min(1,4.5/length);
        ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+dx*reach,z+dz*reach);
        ctx.lineWidth=Math.min(3,radius*1.5+.8);ctx.stroke();
      }
      roads.draw((points,width,rail,plaza)=>{
        if(plaza){
          ctx.beginPath();
          for(const ring of plaza){if(!ring.length)continue;ctx.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i]);ctx.closePath()}
          ctx.fill('evenodd');return;
        }
        const [x,z]=points[0];
        if(width&&(x<a-16||x>a+116||z<b-16||z>b+116))return;
        ctx.beginPath();for(const [u,v] of points)ctx.lineTo(u,v);
        if(width){ctx.lineWidth=width+(width>=7?3.4:1.3);ctx.stroke()}else ctx.fill();
      },a-18,b-18,a+118,b+118);
    }
    // Same half-wall margin as the survey pass, in district metres.
    ctx.fillStyle=ctx.strokeStyle='#000';
    ctx.lineWidth=1.2;
    ctx.fill(mlkMask);ctx.stroke(mlkMask);
    slabs?.paint(ctx);
    const cover=ctx.getImageData(0,0,128,128).data;
    const rgba=lawn.shade.image.data;
    pavingEdge.fill(0);
    hasGrass=false;
    for(let k=0;k<16384;k++){
      const u=a+((k%128)+.5)/1.28,v=b+(Math.floor(k/128)+.5)/1.28;
      const h=Math.floor((k>>7)*40/128)*41+Math.floor(k%128*40/128);
      const shortTurf=cover[k*4]===255;
      if((cover[k*4+3]&&!shortTurf)||heights[h]<=(offset?.y||0)-95.9||!soil(u,v,.68)){
        rgba[k*4+3]=0;continue;
      }
      let slope=cellSlope[h];
      if(slope<0)cellSlope[h]=slope=Math.hypot(heights[h]-heights[h+1],heights[h]-heights[h+41])/2.5;
      const surveyed=u>=-510&&u<=340&&v>=-445&&v<=355;
      const material=surveyed?'':outer.material(u,v,slope);
      const hard=surveyed?slope>.47:!['grass','woods','scrub','field'].includes(material);
      // A blade can lean across one 78 cm texel. Expand only paved samples,
      // once, without growing the exclusion into the rest of the lawn.
      if(material==='hard'){
        if(k%128)pavingEdge[k-1]=1;
        if(k%128<127)pavingEdge[k+1]=1;
        if(k>=128)pavingEdge[k-128]=1;
        if(k<16256)pavingEdge[k+128]=1;
      }
      // VERT_GRASS reads shade alpha as the blade height mask. Keep
      // roots above its .35 cutoff while trimming flowering spikes too.
      if(!hard&&roads.indoorHabitat(u,v,heights[h]-(offset?.y||0),.68,true)){rgba[k*4+3]=0;continue}
      rgba[k*4+3]=hard?0:shortTurf?122:255;
      if(!hard)hasGrass=true;
    }
    for(let k=0;k<pavingEdge.length;k++)if(pavingEdge[k])rgba[k*4+3]=0;
    lawn.shade.needsUpdate=true;
  }
  const paving=new T.Group(), patches=new Map();
  // 100 paving steps per patch. Keep the joints aligned across patch boundaries.
  let laying, finished, skipped=0;
  function pave(x,z,otherBuild){
    const a=Math.round(x/70),b=Math.round(z/70);
    if(finished && finished.a===a && finished.b===b)return;
    finished=null;
    // Keep the nearest patch progressing even on a long stream of blocks.
    if(otherBuild && skipped++<3)return;
    skipped=0;
    const until=performance.now()+(otherBuild ? .6 : busyFrames() ? 1 : 2.5);
    if(laying&&(Math.abs(laying.i-a)>1||Math.abs(laying.j-b)>1))laying=null;
    for(const [key,p] of patches){
      if(Math.abs(p.i-a)<=1&&Math.abs(p.j-b)<=1)continue;
      paving.remove(p.mesh);p.mesh.geometry.dispose();patches.delete(key);
    }
    for(const di of [0,-1,1])for(const dj of [0,-1,1]){
      const i=a+di,j=b+dj,u=i*70-35,v=j*70-35,key=i+','+j;
      if(u>340||u+70< -510||v>355||v+70< -445||patches.has(key))continue;
      if(!laying)laying={i,j,key,job:pavingRows({matte:true,ground,heightAt,inside:flagstones,box:[u,v,u+70,v+70]})};
      let part;
      do { part=laying.job.next(); } while(!part.done && performance.now()<until);
      if(part.done){
        const mesh=part.value;
        lighting?.receive(mesh.material);
        paving.add(mesh);
        patches.set(laying.key,{i:laying.i,j:laying.j,mesh});
        laying=null;
        // A room can be open before this patch arrives. Use the mesh as the
        // event root so paving.remove restores its material ahead of disposal.
        city.dispatchEvent({type:'street:mounted',group:mesh});
      }
      return;
    }
    finished={a,b};
  }
  if(!offset)paving.add(pavingMesh({matte:true,ground,heightAt,inside:flagstones,box:[-510,-445,340,355]}));
  city.add(paving);
  kit.flush(city);
  let blades=true,stones=true,bricks=false,concrete=false;
  return (cam,walking,altitude=0,otherBuild=false)=>{
    if(preview?.pendingSeats&&!otherBuild&&!document.hidden)otherBuild=preview.applySeats();
    kit.follow(cam.position);
    if(!otherBuild&&!bricks&&(cam.position.x+137)**2+(cam.position.z-264)**2<195**2){
      sproulBricks(city,heightAt);bricks=true;otherBuild=true;
    }
    if(!otherBuild&&!concrete&&(cam.position.x+202)**2+(cam.position.z-306)**2<155**2){
      lowerSproulPaving(city,heightAt);concrete=true;otherBuild=true;
    }
    // Terrain already carries the path and vegetation colours. Above the
    // canopy, skip rebuilding thousands of grass cells and individual slabs.
    // Keep the last patches so descending in place needs no extra bake.
    blades=altitude<(blades?34:26);
    stones=altitude<(stones?68:52);
    const radius=Math.min(38,cam.grassRadius??38);
    if(radius!==grassRadius){grassRadius=radius;grass.setRadius(radius)}
    if(walking&&blades)moveGrass(cam.position.x,cam.position.z);
    // Kumnung's underground road passes directly below a planted bank.
    // Restore both surface batches on the first frame outside the bore.
    const inKumnung=walking&&stream().outer?.belowKumnung;
    grass.group.visible=walking&&blades&&hasGrass&&!inKumnung;
    if(offset&&walking&&stones)pave(cam.position.x,cam.position.z,otherBuild);
    paving.visible=walking?stones&&!inKumnung:cam.position.y-heightAt(cam.position.x,cam.position.z)<100;
  };
}
